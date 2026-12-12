# EstafaZero — Identifica señales de fraude antes de actuar

Aplicación web preventiva que analiza mensajes sospechosos y capturas de supuestos comprobantes de pago (Yape y Plin) mediante inteligencia artificial multimodal, alertando sobre indicadores de riesgo y guiando al usuario con pasos de verificación oficiales.

> **Aviso importante:** EstafaZero es una herramienta educativa y de orientación preventiva. **No certifica transacciones financieras ni garantiza la seguridad absoluta de una operación.** El usuario siempre debe verificar los abonos directamente en los canales oficiales de su entidad financiera.

---

## Tracks y Alineación
* **Aplicaciones de IA Multimodal:** Extracción y análisis combinado de texto e imágenes (capturas de pantalla).
* **Agentes de IA y Automatización:** Consulta estructurada de recomendaciones y fuentes verificadas mediante herramientas.
* **IA para Impacto Social (ODS 16 — Metas 16.4 y 16.a):** Prevención ciudadana frente a redes de fraude y delitos digitales mediante alertas tempranas, respaldo preventivo y orientación verificada, apoyada en Datos Abiertos del Perú (`datosabiertos.gob.pe`).

---

## Arquitectura del Sistema

```mermaid
flowchart LR
    U[Usuario / Interfaz Web] -->|Texto o Captura| B[Backend Python]
    B -->|1. Extracción Multimodal| G1[Gemini API]
    G1 -->|Datos Estructurados JSON| B
    B -->|2. Consulta de Patrones y Fuentes| FB[(Firebase / Datos Abiertos)]
    B -->|3. Análisis y Explicación| G2[Gemma]
    G2 -->|Nivel de Riesgo + Evidencias + Pasos| B
    B --> U
