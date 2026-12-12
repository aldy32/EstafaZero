import asyncio
import logging
import re
import time
from urllib.parse import urlparse

from google.api_core.exceptions import GoogleAPICallError
from google.cloud import firestore, webrisk_v1

from app.core.config import settings
from app.models.schemas import OfficialSource, UrlVerificationResult

logger = logging.getLogger("estafazero.verification")

URL_REGEX = re.compile(r"https?://[^\s<>\"'\)\]]+", flags=re.IGNORECASE)

SHORTENER_DOMAINS: set[str] = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly",
    "is.gd", "cutt.ly", "rb.gy", "shorturl.at", "acortar.link",
}

SUSPICIOUS_TLDS: set[str] = {
    ".xyz", ".top", ".club", ".online", ".site", ".icu",
    ".vip", ".click", ".link", ".tk", ".ml", ".ga", ".cf",
}

PERU_ENTITY_KEYWORDS: dict[str, tuple[str, ...]] = {
    "BCP": ("viabcp.com", "bcp.com.pe"),
    "Yape": ("yape.com.pe",),
    "Plin": ("plin.pe",),
    "Interbank": ("interbank.pe",),
    "BBVA": ("bbva.pe",),
    "Scotiabank": ("scotiabank.com.pe",),
    "Banco de la Nación": ("bn.com.pe", "gob.pe"),
    "SUNAT": ("sunat.gob.pe", "gob.pe"),
    "RENIEC": ("reniec.gob.pe", "gob.pe"),
    "OSIPTEL": ("osiptel.gob.pe", "gob.pe"),
}

OFFICIAL_SOURCES_CATALOG: dict[str, OfficialSource] = {
    "BCP": OfficialSource(
        entity="Banco de Crédito del Perú (BCP)",
        url="https://www.viabcp.com",
        note="Canal web oficial del BCP. Nunca solicita clave de internet ni token por enlace SMS.",
    ),
    "Yape": OfficialSource(
        entity="Yape Oficial",
        url="https://www.yape.com.pe",
        note="Verifica siempre el abono directamente en los movimientos dentro de tu app Yape.",
    ),
    "Plin": OfficialSource(
        entity="Plin Perú",
        url="https://plin.pe",
        note="Confirma la recepción del dinero directamente en la app de tu banco afiliado.",
    ),
    "Interbank": OfficialSource(
        entity="Interbank Perú",
        url="https://interbank.pe",
        note="Verifica alertas únicamente desde la app oficial Interbank o banca por internet.",
    ),
    "BBVA": OfficialSource(
        entity="BBVA Perú",
        url="https://www.bbva.pe",
        note="Consulta tus operaciones directamente en la App BBVA Perú.",
    ),
    "Scotiabank": OfficialSource(
        entity="Scotiabank Perú",
        url="https://www.scotiabank.com.pe",
        note="Usa exclusivamente la app oficial o el portal institucional.",
    ),
    "Banco de la Nación": OfficialSource(
        entity="Banco de la Nación",
        url="https://www.bn.com.pe",
        note="Portal oficial del Banco de la Nación del Perú.",
    ),
    "SUNAT": OfficialSource(
        entity="SUNAT Perú",
        url="https://www.sunat.gob.pe",
        note="Toda comunicación oficial de SUNAT se consulta mediante Buzón Electrónico SOL.",
    ),
    "PNP": OfficialSource(
        entity="Policía Nacional del Perú - División de Estafas / Ciberdelincuencia",
        url="https://www.gob.pe/pnp",
        note="Puedes reportar intentos de fraude o delitos informáticos en la comisaría o DIVINDAT.",
    ),
}


class VerificationService:
    def __init__(self) -> None:
        self._webrisk_client: webrisk_v1.WebRiskServiceClient | None = None
        self._firestore_client: firestore.Client | None = None
        self._catalog_cache_ts: float = 0.0

    def _get_webrisk_client(self) -> webrisk_v1.WebRiskServiceClient:
        if self._webrisk_client is None:
            self._webrisk_client = webrisk_v1.WebRiskServiceClient()
        return self._webrisk_client

    def _get_firestore_client(self) -> firestore.Client | None:
        if self._firestore_client is None:
            try:
                project_id = getattr(settings, "firebase_project_id", None) or "estafazero"
                self._firestore_client = firestore.Client(project=project_id)
            except Exception as exc:
                logger.info("Firestore no inicializado localmente, usando catálogo base: %s", type(exc).__name__)
                return None
        return self._firestore_client

    def _refresh_dynamic_catalog_sync(self) -> None:
        if time.time() - self._catalog_cache_ts < 300:
            return
        db = self._get_firestore_client()
        if db is None:
            self._catalog_cache_ts = time.time()
            return

        try:
            for doc in db.collection("catalog_entities").stream():
                data = doc.to_dict() or {}
                name = str(data.get("name") or doc.id).strip()
                domains = tuple(str(d).lower().strip() for d in (data.get("official_domains") or []) if d)
                if name and domains:
                    PERU_ENTITY_KEYWORDS[name] = domains
                if name and data.get("official_url"):
                    OFFICIAL_SOURCES_CATALOG[name] = OfficialSource(
                        entity=str(data.get("full_name") or name),
                        url=str(data["official_url"]),
                        note=str(data.get("note") or "Verifica siempre en el canal oficial."),
                    )

            ind_doc = db.collection("catalog_config").document("indicators").get()
            if ind_doc.exists:
                ind_data = ind_doc.to_dict() or {}
                if ind_data.get("shorteners"):
                    SHORTENER_DOMAINS.update(str(s).lower().strip() for s in ind_data["shorteners"])
                if ind_data.get("suspicious_tlds"):
                    SUSPICIOUS_TLDS.update(str(t).lower().strip() for t in ind_data["suspicious_tlds"])

            self._catalog_cache_ts = time.time()
            logger.info("Catálogo dinámico de Firestore sincronizado (%d entidades).", len(PERU_ENTITY_KEYWORDS))
        except Exception as exc:
            logger.warning("No se pudo sincronizar catálogo desde Firestore: %s", type(exc).__name__)
            self._catalog_cache_ts = time.time()

    @staticmethod
    def normalize_url(raw_url: str) -> str:
        cleaned = raw_url.strip()
        if not cleaned.lower().startswith(("http://", "https://")):
            cleaned = f"http://{cleaned}"
        return cleaned

    @staticmethod
    def extract_urls_from_text(text: str) -> list[str]:
        found = URL_REGEX.findall(text)
        unique: list[str] = []
        for item in found:
            cleaned = item.rstrip(".,;:!?")
            if cleaned not in unique:
                unique.append(cleaned)
        return unique[:5]

    def _analyze_structure(self, normalized_url: str, *, scheme_visible: bool = True) -> tuple[str, list[str], list[str]]:
        parsed = urlparse(normalized_url)
        host = (parsed.hostname or "").lower()
        flags: list[str] = []
        detected_brands: list[str] = []

        if not host:
            flags.append("La URL no contiene un nombre de dominio válido.")
            return host, flags, detected_brands
        if scheme_visible and parsed.scheme == "http":
            flags.append("Usa conexión sin cifrar (HTTP) en lugar de HTTPS.")
        if re.fullmatch(r"\d{1,3}(\.\d{1,3}){3}", host):
            flags.append("El enlace apunta directamente a una dirección IP.")
        if "xn--" in host:
            flags.append("El dominio utiliza codificación Punycode.")
        if "@" in parsed.netloc:
            flags.append("Contiene '@' en la URL para ocultar el destino real.")
        if host in SHORTENER_DOMAINS or any(host.endswith(f".{s}") for s in SHORTENER_DOMAINS):
            flags.append(f"Utiliza un acortador de enlaces ({host}) que oculta el destino final.")
        for tld in SUSPICIOUS_TLDS:
            if host.endswith(tld):
                flags.append(f"Usa una extensión ({tld}) frecuente en campañas temporales de phishing.")
                break
        # www.entidad.com.pe tiene tres puntos por su sufijo peruano.
        base_host = host.removeprefix("www.")
        suffix_depth = 2 if base_host.endswith((".com.pe", ".gob.pe", ".edu.pe", ".org.pe", ".net.pe")) else 1
        if host.count("-") >= 2 or base_host.count(".") - suffix_depth >= 2:
            flags.append("Estructura de subdominios o guiones inusual en el dominio.")

        for brand, official_domains in PERU_ENTITY_KEYWORDS.items():
            keyword = brand.lower().replace(" ", "").replace("ó", "o")
            if keyword in host:
                detected_brands.append(brand)
                is_official = any(host == dom or host.endswith(f".{dom}") for dom in official_domains)
                if not is_official:
                    flags.append(
                        f"El dominio menciona '{brand}' pero NO pertenece a sus dominios oficiales ({', '.join(official_domains)})."
                    )
        return host, flags, detected_brands

    def _query_webrisk_sync(self, normalized_url: str) -> list[str]:
        client = self._get_webrisk_client()
        request = webrisk_v1.SearchUrisRequest(
            uri=normalized_url,
            threat_types=[
                webrisk_v1.ThreatType.SOCIAL_ENGINEERING,
                webrisk_v1.ThreatType.MALWARE,
                webrisk_v1.ThreatType.UNWANTED_SOFTWARE,
            ],
        )
        response = client.search_uris(request=request)
        if response.threat and response.threat.threat_types:
            return [webrisk_v1.ThreatType(t).name for t in response.threat.threat_types]
        return []

    async def verify_url(self, raw_url: str) -> UrlVerificationResult:
        await asyncio.to_thread(self._refresh_dynamic_catalog_sync)
        normalized = self.normalize_url(raw_url)
        domain, heuristic_flags, detected_brands = self._analyze_structure(
            normalized, scheme_visible=raw_url.strip().lower().startswith(("http://", "https://"))
        )
        webrisk_checked = False
        webrisk_threats: list[str] = []

        try:
            webrisk_threats = await asyncio.to_thread(self._query_webrisk_sync, normalized)
            webrisk_checked = True
            if webrisk_threats:
                note = f"Google Web Risk reportó amenazas activas: {', '.join(webrisk_threats)}."
            else:
                note = "Sin coincidencias en las listas actuales de Google Web Risk (no garantiza legitimidad)."
        except (GoogleAPICallError, Exception) as exc:
            logger.warning("No se pudo consultar Google Web Risk: %s", type(exc).__name__)
            note = "Consulta a Google Web Risk no disponible temporalmente; se aplicó inspección estructural."

        return UrlVerificationResult(
            normalized_url=normalized,
            domain=domain,
            webrisk_checked=webrisk_checked,
            webrisk_threats=webrisk_threats,
            heuristic_flags=heuristic_flags,
            detected_brands=detected_brands,
            verification_note=note,
        )

    @staticmethod
    def get_official_sources(entities: list[str], high_risk: bool = False) -> list[OfficialSource]:
        sources: list[OfficialSource] = []
        seen: set[str] = set()
        for entity in entities:
            for key, src in OFFICIAL_SOURCES_CATALOG.items():
                if key.lower() in entity.lower() and key not in seen:
                    sources.append(src)
                    seen.add(key)
        if high_risk and "PNP" not in seen:
            sources.append(OFFICIAL_SOURCES_CATALOG["PNP"])
        return sources[:4]
