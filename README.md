<div align="center">

<img src="docs/images/logo.jpeg" alt="Logo EstafaZero" width="160" height="160" />
<h1>EstafaZero</h1>
<h3>Identifica señales de fraude digital antes de actuar</h3>

<p>
  <strong>Inteligencia artificial multimodal y verificación estructural para una vida digital más segura en Perú 🇵🇪</strong>
</p>

<p>
  <img src="https://img.shields.io/badge/Estado-En_Producción-22C55E?style=for-the-badge" alt="Estado" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Python_FastAPI-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini" />
  <img src="https://img.shields.io/badge/Gemma-8B5CF6?style=for-the-badge" alt="Gemma" />
  <img src="https://img.shields.io/badge/Google_Cloud_Run-4285F4?style=for-the-badge&logo=googlecloud&logoColor=white" alt="Google Cloud" />
</p>

<p>
  <a href="https://estafazero-web-273165384028.us-central1.run.app/"><strong>🚀 Explorar aplicación web</strong></a>
  &nbsp;·&nbsp;
  <a href="https://estafazero-api-273165384028.us-central1.run.app/docs"><strong>⚙️ Documentación API</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/aldy32/EstafaZero"><strong>💻 Repositorio</strong></a>
</p>
</div>


<div align="center">
  <img src="docs/images/qrcode.png" alt="QR de EstafaZero" width="300" height="300" />

  <p>
    <strong>PROBAR:</strong>
    <a href="https://estafazero-web-273165384028.us-central1.run.app/">
      Abrir EstafaZero
    </a>
  </p>

  
<br />

<img src="docs/images/hero-preview.jpeg" alt="Vista general de EstafaZero" width="880" />

</div>

## 🌎 Sobre EstafaZero

**EstafaZero** es una aplicación web preventiva que analiza mensajes sospechosos, enlaces y capturas de supuestos comprobantes de pago (**Yape y Plin**) mediante inteligencia artificial multimodal y verificación estructural.

Nuestra misión es acercar la seguridad digital a ciudadanos y pequeños comercios, explicando las señales de riesgo en lenguaje claro y guiando al usuario hacia canales oficiales antes de realizar una operación riesgosa.

> *"No se trata únicamente de identificar una posible estafa, sino de ayudar a las personas a tomar decisiones más informadas."*

---

## El problema vs. Nuestra solución

<table>
  <thead>
    <tr>
      <th width="50%">🚨 El problema en Perú</th>
      <th width="50%">💡 Cómo lo resuelve EstafaZero</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>
        El crecimiento de las billeteras digitales y la mensajería instantánea ha multiplicado las modalidades de fraude contra usuarios y emprendedores:
        <ul>
          <li>Comprobantes manipulados de <strong>Yape y Plin</strong>.</li>
          <li>Mensajes de suplantación bancaria y falsa urgencia.</li>
          <li>Enlaces maliciosos y ataques de <em>phishing</em>.</li>
          <li>Ingeniería social bajo presión para actuar sin verificar.</li>
        </ul>
      </td>
      <td>
        Una plataforma accesible para auditar evidencias antes de transferir dinero o abrir un enlace:
        <ul>
          <li>Detección de anomalías visuales y estructurales en capturas.</li>
          <li>Inspección de reputación de URLs y dominios suplantadores.</li>
          <li>Explicación transparente de cada señal de alerta detectada.</li>
          <li>Pasos accionables y directorio de canales oficiales (bancos y PNP).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

---

## ✨ Funcionalidades principales

| Canal / Módulo | Capacidad |
|---|---|
| 💳 **Comprobantes Yape / Plin** | Extracción visual e identificación de inconsistencias tipográficas o estructurales en capturas de pantalla. |
| 💬 **Mensajes y SMS** | Evaluación de textos sospechosos, patrones de urgencia falsa y técnicas de ingeniería social. |
| 🔗 **Enlaces y URLs** | Verificación automatizada de indicadores de *phishing*, acortadores y dominios potencialmente maliciosos. |
| 📊 **Semáforo de riesgo** | Clasificación visual clara (**Seguro**, **Sospechoso**, **Alto riesgo**) con puntaje porcentual y hallazgos detallados. |
| 🛡️ **Checklist y alerta rápida** | Lista interactiva de protección y botón para copiar una alerta lista para compartir por WhatsApp. |

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="docs/images/analisis-evidencia.png" alt="Pantalla de carga de evidencia" width="100%" />
        <br />
        <sub><strong>1. Carga de evidencia</strong> (Captura Yape/Plin, mensaje o enlace)</sub>
      </td>
      <td align="center" width="50%">
        <img src="docs/images/resultado-riesgo.png" alt="Pantalla de resultado y alertas" width="100%" />
        <br />
        <sub><strong>2. Diagnóstico preventivo</strong> (Medidor de riesgo, señales y pasos)</sub>
      </td>
    </tr>
  </table>
</div>

---

## ⚡ ¿Cómo funciona?

1. **Ingreso de evidencia:** El usuario pega un mensaje, ingresa un enlace o sube una captura de pantalla sospechosa.
2. **Extracción multimodal:** **Gemini API** interpreta la imagen o texto y extrae los elementos clave de la evidencia.
3. **Verificación estructural:** El backend contrasta URLs con **Google Web Risk** y consulta un catálogo dinámico en **Cloud Firestore**.
4. **Razonamiento y síntesis:** **Gemma** consolida las señales técnicas y genera una explicación comprensible con recomendaciones prácticas.
5. **Decisión informada:** El frontend presenta el nivel de riesgo, las evidencias encontradas, las limitaciones del análisis y los canales oficiales.

## 🏗️ Arquitectura

```mermaid
%% Generated by https://gitdiagram.com/aldy32/estafazero
flowchart TD

subgraph group_frontend_ui["Frontend experience"]
  node_app_shell["App shell and routing<br/>[App.tsx]"]
  node_analyze_view["Evidence submission<br/>[AnalyzeView.tsx]"]
  node_results_view["Analysis results<br/>[ResultsView.tsx]"]
  node_history_view["Analysis history<br/>[HistoryView.tsx]"]
  node_guide_view["Fraud prevention guide<br/>[GuideView.tsx]"]
  node_navigation_chrome["Navigation chrome"]
  node_trust_modal["Trust disclaimer<br/>[TrustModal.tsx]"]
  node_api_client["Frontend API client<br/>[api.ts]"]
  node_initial_data["Seed data and samples<br/>[initialData.ts]"]
  node_frontend_types["Frontend types<br/>[types.ts]"]
end

subgraph group_backend_api["Backend API"]
  node_backend_main["FastAPI application<br/>[main.py]"]
  node_api_routes["Analysis API routes<br/>[routes.py]"]
  node_backend_config["Backend configuration<br/>[config.py]"]
  node_backend_schemas["API schemas<br/>[schemas.py]"]
end

subgraph group_analysis_services["Analysis services"]
  node_risk_service["Risk orchestration<br/>[risk_service.py]"]
  node_multimodal_service["Multimodal extraction"]
  node_verification_service["URL verification"]
  node_gemma_service["Gemma risk reasoning<br/>[gemma_service.py]"]
  node_gemma_prompt["Fraud analysis prompt<br/>[fraud_analysis.txt]"]
end

subgraph group_external_services["External AI services"]
  node_gemini_api{{"Gemini multimodal API"}}
  node_gemma_model{{"Gemma reasoning model"}}
  node_web_risk{{"Google Web Risk"}}
  node_firestore[("Cloud Firestore catalog")]
end

node_user(("User"))

node_user -->|"submits evidence"| node_analyze_view
node_analyze_view -->|"calls onAnalyze"| node_app_shell
node_app_shell -->|"renders"| node_analyze_view
node_app_shell -->|"renders"| node_results_view
node_app_shell -->|"renders"| node_history_view
node_app_shell -->|"renders"| node_guide_view
node_app_shell -->|"renders"| node_navigation_chrome
node_app_shell -->|"renders"| node_trust_modal
node_app_shell -->|"calls analyze functions"| node_api_client
node_app_shell -->|"loads seed history"| node_initial_data
node_analyze_view -->|"loads sample SMS"| node_initial_data
node_api_client -->|"POST analysis endpoints"| node_api_routes
node_api_client -->|"maps response types"| node_frontend_types
node_backend_main -->|"mounts routes"| node_api_routes
node_backend_main -->|"reads settings"| node_backend_config
node_api_routes -->|"calls analysis methods"| node_risk_service
node_api_routes -->|"reads settings"| node_backend_config
node_api_routes -->|"validates payloads"| node_backend_schemas
node_risk_service -->|"extracts image evidence"| node_multimodal_service
node_risk_service -->|"verifies URLs"| node_verification_service
node_risk_service -->|"requests risk reasoning"| node_gemma_service
node_risk_service -->|"returns typed response"| node_backend_schemas
node_multimodal_service -->|"generates extraction"| node_gemini_api
node_multimodal_service -->|"reads model settings"| node_backend_config
node_multimodal_service -->|"returns extraction type"| node_backend_schemas
node_verification_service -->|"queries threats"| node_web_risk
node_verification_service -->|"returns verification type"| node_backend_schemas
node_verification_service -.->|"reads dynamic catalog"| node_firestore
node_gemma_service -->|"generates reasoning"| node_gemma_model
node_gemma_service -->|"reads system prompt"| node_gemma_prompt
node_gemma_service -->|"reads model settings"| node_backend_config
node_gemma_service -->|"returns fraud response"| node_backend_schemas
node_app_shell -->|"shows new result"| node_results_view

click node_app_shell "https://github.com/aldy32/estafazero/blob/main/src/App.tsx"
click node_analyze_view "https://github.com/aldy32/estafazero/blob/main/src/components/AnalyzeView.tsx"
click node_results_view "https://github.com/aldy32/estafazero/blob/main/src/components/ResultsView.tsx"
click node_history_view "https://github.com/aldy32/estafazero/blob/main/src/components/HistoryView.tsx"
click node_guide_view "https://github.com/aldy32/estafazero/blob/main/src/components/GuideView.tsx"
click node_navigation_chrome "https://github.com/aldy32/estafazero/blob/main/src/components/NavigationChrome.tsx"
click node_trust_modal "https://github.com/aldy32/estafazero/blob/main/src/components/TrustModal.tsx"
click node_api_client "https://github.com/aldy32/estafazero/blob/main/src/services/api.ts"
click node_initial_data "https://github.com/aldy32/estafazero/blob/main/src/data/initialData.ts"
click node_frontend_types "https://github.com/aldy32/estafazero/blob/main/src/types.ts"
click node_backend_main "https://github.com/aldy32/estafazero/blob/main/backend/app/main.py"
click node_api_routes "https://github.com/aldy32/estafazero/blob/main/backend/app/api/routes.py"
click node_backend_config "https://github.com/aldy32/estafazero/blob/main/backend/app/core/config.py"
click node_backend_schemas "https://github.com/aldy32/estafazero/blob/main/backend/app/models/schemas.py"
click node_risk_service "https://github.com/aldy32/estafazero/blob/main/backend/app/services/risk_service.py"
click node_multimodal_service "https://github.com/aldy32/estafazero/blob/main/backend/app/services/multimodal_service.py"
click node_verification_service "https://github.com/aldy32/estafazero/blob/main/backend/app/services/verification_service.py"
click node_gemma_service "https://github.com/aldy32/estafazero/blob/main/backend/app/services/gemma_service.py"
click node_gemma_prompt "https://github.com/aldy32/estafazero/blob/main/backend/app/prompts/fraud_analysis.txt"

classDef toneNeutral fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef toneTeal fill:#ccfbf1,stroke:#0f766e,stroke-width:1.5px,color:#134e4a
class node_app_shell,node_analyze_view,node_results_view,node_history_view,node_guide_view,node_navigation_chrome,node_trust_modal,node_api_client,node_initial_data,node_frontend_types,node_user toneBlue
class node_backend_main,node_api_routes,node_backend_config,node_backend_schemas toneAmber
class node_risk_service,node_multimodal_service,node_verification_service,node_gemma_service,node_gemma_prompt toneMint
class node_gemini_api,node_gemma_model,node_web_risk,node_firestore toneRose
```

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/aldy32/estafazero?utm_source=readme&utm_medium=badge)


---

## 🛠️ Stack tecnológico y ejecución local

* **Frontend:** React 19, TypeScript, Vite, Tailwind CSS.
* **Backend e IA:** Python, FastAPI, Gemini API, Gemma, Google Web Risk, Cloud Firestore.
* **Infraestructura:** Google Cloud Run.

### Levantar el frontend en local

```bash
# 1. Clonar el repositorio
git clone https://github.com/aldy32/EstafaZero.git
cd EstafaZero

# 2. Instalar dependencias
npm install

# 3. Configurar la URL del backend en producción
echo "VITE_API_URL=https://estafazero-api-273165384028.us-central1.run.app" > .env.local

# 4. Iniciar servidor de desarrollo
npm run dev
```

---

## 🎯 Tracks e impacto social (ODS 16)

### Tracks del proyecto
* **Aplicaciones de IA Multimodal:** Extracción y análisis combinado de texto e imágenes (capturas de pantalla) mediante Gemini API.
* **Agentes de IA y Automatización:** Verificación automatizada de URLs y entidades mediante Google Web Risk, análisis estructural y catálogo dinámico en Firestore.
* **IA para Impacto Social (ODS 16 — Metas 16.4 y 16.a):** Prevención ciudadana frente a redes de fraude y delitos digitales mediante alertas tempranas y orientación verificada hacia canales oficiales.

### Contribución al ODS 16 — Paz, justicia e instituciones sólidas
* Fortalece la educación ciudadana en seguridad digital de forma gratuita y accesible.
* Reduce la exposición a estafas digitales en pequeños comercios y usuarios cotidianos.
* Canaliza reportes e incidentes hacia entidades oficiales (bancos y **PNP / DIVINDAT — Línea 1818**).

---

## 🔒 Privacidad e inteligencia artificial responsable

> [!IMPORTANT]
> **Alcance y limitaciones del análisis:** EstafaZero es una herramienta educativa y de orientación preventiva. **No certifica transacciones financieras, no confirma la recepción efectiva de dinero en tu cuenta ni sustituye los canales oficiales de tu entidad financiera.** Verifica siempre tus abonos directamente dentro de tu app bancaria o billetera digital.

* Los resultados generados por inteligencia artificial son orientativos y pueden contener falsos positivos o falsos negativos.
* **Protección de datos:** Evita subir contraseñas, códigos de verificación (OTP), números completos de tarjeta o información bancaria confidencial.

---

## 🌐 Servicios desplegados

| Componente | Plataforma | Enlace |
|---|---|---|
| **Aplicación Web (Frontend)** | Google Cloud Run | [estafazero-web-273165384028.us-central1.run.app](https://estafazero-web-273165384028.us-central1.run.app/) |
| **API REST (Backend)** | Google Cloud Run | [estafazero-api-273165384028.us-central1.run.app](https://estafazero-api-273165384028.us-central1.run.app) |
| **Código Fuente** | GitHub | [github.com/aldy32/EstafaZero](https://github.com/aldy32/EstafaZero) |

---

## 👥 Equipo de desarrollo

| Integrante | Contacto |
|---|---|
| **Astrid Maciel Apaza Farfan** | [amapazafarfan@gmail.com](mailto:amapazafarfan@gmail.com) |
| **Harold Dair Avilez Salinas** | [haroldavilezsalinas@gmail.com](mailto:haroldavilezsalinas@gmail.com) |
| **Aldair Alexander Chavez Aliaga** | [aldairalexanderchavezaliaga@gmail.com](mailto:aldairalexanderchavezaliaga@gmail.com) |
| **Jherson David Cortez Domíngues** | [david.cortezd7@gmail.com](mailto:david.cortezd7@gmail.com) |
| **Mickele Carlos Torres Velazco** | [mickelecarlos2007@gmail.com](mailto:mickelecarlos2007@gmail.com) |

<div align="center">
  <br />
  <strong>EstafaZero: La mejor defensa comienza con una decisión informada.</strong>
</div>
