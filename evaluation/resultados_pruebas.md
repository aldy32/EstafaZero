# Registro de Evaluación y Pruebas en Producción — EstafaZero

Pruebas ejecutadas directamente contra la API desplegada en Google Cloud Run (`https://estafazero-api-273165384028.us-central1.run.app`) el 12 de diciembre de 2026.

## Resumen de Resultados

| ID | Endpoint | Caso Evaluado | Riesgo Esperado | Riesgo Obtenido | `payment_verified` | Hallazgos y Observaciones de QA |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `POST /api/v1/analyze/image` | Captura real de Yape (`S/ 12.00`, diseño José Quiñones, fecha `12 dic. 2026`, datos anonimizados) | `LOW` | `CRITICAL` *(Falso positivo)* | `null` | **Hallazgo clave de QA:** El sistema cumplió la regla de no certificar pagos (`null`) y entregó fuentes oficiales (Yape y PNP), pero marcó la captura legítima como fraudulenta porque el modelo base tiene fecha de corte previa a diciembre de 2026 (interpretó la fecha actual como futura y el diseño conmemorativo como montaje). |
| **02** | `POST /api/v1/analyze/text` | SMS suplantando al BCP con alerta de bloqueo de cuenta y enlace `http://bcp-verificacion-peru.net/seguridad` | `CRITICAL` | `CRITICAL` *(Acierto)* | `null` | Detectó ingeniería social por urgencia, uso de protocolo inseguro HTTP y suplantación de dominio frente a los oficiales (`viabcp.com` / `bcp.com.pe`). |
| **03** | `POST /api/v1/analyze/url` | URL `http://bcp-verificacion-peru.net/seguridad` recibida por SMS | `CRITICAL` | `CRITICAL` *(Acierto)* | `null` | Combinó inspección estructural (dominio falso con guiones y HTTP) con consulta a Google Web Risk, aclarando explícitamente en `limitations` que la ausencia de reporte en Web Risk no garantiza legitimidad. |

## Conclusiones de Calidad (QA)
* **Cumplimiento de seguridad y privacidad:** En los 3 endpoints el campo `payment_verified` se mantuvo en `null` y se incluyeron advertencias explícitas indicando que EstafaZero no valida saldos ni operaciones bancarias en tiempo real.
* **Integración híbrida efectiva:** La combinación de heurística estructural, catálogo dinámico en Firestore, Google Web Risk y modelos Gemini/Gemma funciona de forma consistente en texto y URLs.
* **Oportunidad de mejora identificada:** Actualizar la referencia temporal y visual del prompt multimodal para evitar falsos positivos en comprobantes legítimos con diseños recientes de billeteras digitales.
