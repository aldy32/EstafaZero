# EstafaZero — Identifica señales de fraude antes de actuar

Aplicación web preventiva que analiza mensajes sospechosos, enlaces y capturas de supuestos comprobantes de pago (Yape y Plin) mediante inteligencia artificial multimodal y verificación estructural, alertando sobre indicadores de riesgo y guiando al usuario con pasos de verificación oficiales.

* **API Desplegada (Google Cloud Run):** `https://estafazero-api-273165384028.us-central1.run.app`

> **Aviso importante:** EstafaZero es una herramienta educativa y de orientación preventiva. **No certifica transacciones financieras ni garantiza la seguridad absoluta de una operación (`payment_verified: null`).** El usuario siempre debe verificar los abonos directamente en los canales oficiales de su entidad financiera.

---

## Tracks y Alineación
* **Aplicaciones de IA Multimodal:** Extracción y análisis combinado de texto e imágenes (capturas de pantalla) mediante Gemini API.
* **Agentes de IA y Automatización:** Verificación automatizada de URLs y entidades mediante Google Web Risk, análisis estructural y catálogo dinámico en Firestore.
* **IA para Impacto Social (ODS 16 — Metas 16.4 y 16.a):** Prevención ciudadana frente a redes de fraude y delitos digitales mediante alertas tempranas, respaldo preventivo y orientación verificada hacia canales oficiales (bancos y PNP/DIVINDAT).

---

## Arquitectura del Sistema

```mermaid
flowchart LR
    U[Usuario / Frontend] -->|Texto, URL o Captura| B[Backend FastAPI - Cloud Run]
    B -->|1. Extracción Multimodal| G1[Gemini API]
    B -->|2. Inspección URL + Web Risk| V[Verification Service + Google Web Risk]
    V <-->|Catálogo Dinámico| FB[(Cloud Firestore)]
    G1 & V -->|Señales + Contexto| G2[Gemma]
    G2 -->|JSON Unificado: Riesgo + Evidencias + Pasos| B
    B --> U
