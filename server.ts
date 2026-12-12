import 'dotenv/config';
import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ANALYSIS_SYSTEM_INSTRUCTION = `Eres un especialista senior en ciberseguridad y prevención de fraudes digitales en Perú (Estafa Zero).
Tu tarea es analizar evidencias sospechosas enviadas por ciudadanos y comercios peruanos y devolver un diagnóstico claro, honesto, preciso y accionable en español de Perú.

Reglas de evaluación por tipo de evidencia:
1. Captura Yape/Plin (imagen):
   - Evalúa cuidadosamente la tipografía, alineación, grosor de dígitos del monto ("S/"), código de seguridad de 3 dígitos (en Yape), número de operación (longitud y formato), fecha y hora, colores oficiales (morado Yape o gradiente/formato Plin), artefactos de edición o superposición de texto, y signos de aplicaciones generadoras de comprobantes falsos.
   - Si la imagen NO corresponde a un comprobante de pago ni tiene señales de fraude claras, o si parece un comprobante legítimo sin inconsistencias visuales evidentes, indícalo con honestidad (riesgo bajo "safe" o moderado "suspicious" si está borrosa o incompleta, recomendando siempre verificar el saldo directamente en la app bancaria).
2. Mensaje o Enlace (texto/SMS/WhatsApp/URL):
   - Analiza suplantación de entidades peruanas (BCP, Interbank, BBVA, Scotiabank, Banco de la Nación, Yape, Plin, SUNAT, Serpost, OSIPTEL, Claro, Movistar, Entel).
   - Detecta dominios acortados (bit.ly, cutt.ly, tinyurl, etc.), URLs con errores tipográficos o dominios no oficiales, ingeniería social de urgencia ("cuenta bloqueada", "bono", "premio", "paquete retenido"), y solicitud de claves, token digital, CVV o datos personales.
   - Si el mensaje es benigno o legítimo (ej. recordatorio normal sin enlaces sospechosos ni pedidos de dinero/claves), clasifícalo como "safe" con riesgo bajo.
3. Audio o nota de voz de WhatsApp (transcripción / audio):
   - Detecta tácticas de ingeniería social: suplantación de familiares con número nuevo pidiendo dinero urgente, falsos accidentes o emergencias, falsos asesores bancarios pidiendo códigos OTP/token o transferencias de "verificación", extorsión, falsos premios o encomiendas.
   - Si el audio es cotidiano y sin indicios de engaño, clasifícalo como "safe" con riesgo bajo.

Consistencia de niveles:
- riskScore 0 a 29 -> riskLevel: "safe", verdictLabel: "Seguro"
- riskScore 30 a 64 -> riskLevel: "suspicious", verdictLabel: "Sospechoso"
- riskScore 65 a 100 -> riskLevel: "high", verdictLabel: "Alto riesgo"

Sé específico con lo que realmente observas en la evidencia proporcionada. Nunca inventes hallazgos que no estén respaldados por la prueba. Incluye entre 2 y 4 hallazgos concretos y entre 3 y 4 pasos prácticos de protección.`;

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Título breve y descriptivo del elemento analizado (ej. "Comprobante Yape S/ 450.00", "SMS: Enlace verificación BCP", "Nota de voz: Supuesto familiar").',
    },
    riskScore: {
      type: Type.INTEGER,
      description: 'Porcentaje de riesgo de 0 a 100.',
    },
    riskLevel: {
      type: Type.STRING,
      description: 'Debe ser exactamente "safe", "suspicious" o "high".',
    },
    verdictLabel: {
      type: Type.STRING,
      description: 'Etiqueta en español: "Seguro", "Sospechoso" o "Alto riesgo".',
    },
    summary: {
      type: Type.STRING,
      description: 'Resumen breve (1 a 2 oraciones) explicando el veredicto y la recomendación principal.',
    },
    findings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Título corto del hallazgo o señal detectada.',
          },
          description: {
            type: Type.STRING,
            description: 'Explicación concreta de lo observado en la evidencia.',
          },
          severity: {
            type: Type.STRING,
            description: 'Nivel de gravedad del hallazgo: "high", "medium" o "low".',
          },
        },
        required: ['title', 'description', 'severity'],
      },
    },
    protectionSteps: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: 'Lista de 3 a 4 pasos concretos y accionables para protegerse.',
    },
    whatsappAlert: {
      type: Type.STRING,
      description: 'Texto breve y claro listo para copiar y compartir por WhatsApp alertando sobre este análisis.',
    },
    extractedText: {
      type: Type.STRING,
      description: 'Transcripción breve del audio o extracto clave detectado (opcional).',
    },
  },
  required: [
    'title',
    'riskScore',
    'riskLevel',
    'verdictLabel',
    'summary',
    'findings',
    'protectionSteps',
    'whatsappAlert',
  ],
};

function sanitizeBase64Payload(raw: string): {data: string; detectedMime?: string} {
  const match = raw.match(/^data:([^;]+);base64,(.+)$/);
  if (match) {
    return {detectedMime: match[1], data: match[2]};
  }
  return {data: raw};
}

function normalizeAnalysisResult(parsed: Record<string, unknown>, fallbackTitle: string) {
  const rawScore = Number(parsed.riskScore);
  const riskScore = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 50;

  let riskLevel: 'safe' | 'suspicious' | 'high';
  let verdictLabel: string;
  if (riskScore >= 65) {
    riskLevel = 'high';
    verdictLabel = 'Alto riesgo';
  } else if (riskScore >= 30) {
    riskLevel = 'suspicious';
    verdictLabel = 'Sospechoso';
  } else {
    riskLevel = 'safe';
    verdictLabel = 'Seguro';
  }

  const findings = Array.isArray(parsed.findings)
    ? parsed.findings
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 5)
        .map((item) => ({
          title: String(item.title || 'Señal analizada'),
          description: String(item.description || ''),
          severity:
            item.severity === 'high' || item.severity === 'medium' || item.severity === 'low'
              ? item.severity
              : riskLevel === 'high'
                ? 'high'
                : riskLevel === 'suspicious'
                  ? 'medium'
                  : 'low',
        }))
    : [];

  const protectionSteps = Array.isArray(parsed.protectionSteps)
    ? parsed.protectionSteps.map((s) => String(s)).filter(Boolean).slice(0, 5)
    : [];

  return {
    title: String(parsed.title || fallbackTitle),
    riskScore,
    riskLevel,
    verdictLabel,
    summary: String(parsed.summary || 'Revisa los hallazgos antes de realizar cualquier operación.'),
    findings,
    protectionSteps,
    whatsappAlert: String(
      parsed.whatsappAlert ||
        `ALERTA DE ESTAFA (Estafa Zero): Se analizó "${String(parsed.title || fallbackTitle)}" con resultado ${verdictLabel} (${riskScore}%). Verifica siempre en tu app bancaria oficial antes de transferir o entregar productos.`,
    ),
    extractedText: parsed.extractedText ? String(parsed.extractedText) : undefined,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '25mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            'No se encontró la clave de API en el servidor. Configura GEMINI_API_KEY en el panel Settings > Secrets.',
        });
      }

      const {evidenceType, text, fileData, mimeType, fileName} = req.body as {
        evidenceType?: 'yape' | 'mensaje' | 'audio';
        text?: string;
        fileData?: string;
        mimeType?: string;
        fileName?: string;
      };

      if (!evidenceType || !['yape', 'mensaje', 'audio'].includes(evidenceType)) {
        return res.status(400).json({error: 'Tipo de evidencia no válido.'});
      }

      let contents: unknown;
      let fallbackTitle = 'Análisis de evidencia';
      let transcriptText: string | undefined;

      if (evidenceType === 'yape') {
        if (!fileData || typeof fileData !== 'string') {
          return res.status(400).json({error: 'Sube una captura de Yape o Plin para analizar.'});
        }
        const {data, detectedMime} = sanitizeBase64Payload(fileData);
        const finalMime = mimeType || detectedMime || 'image/png';
        fallbackTitle = fileName ? `Comprobante: ${fileName}` : 'Comprobante Yape/Plin';

        contents = {
          parts: [
            {
              inlineData: {
                mimeType: finalMime,
                data,
              },
            },
            {
              text: `Analiza esta captura de pantalla de supuesto pago (Yape, Plin o transferencia bancaria en Perú). Archivo: ${fileName || 'captura'}. Evalúa autenticidad visual, tipografía, código de seguridad, número de operación, coherencia de datos y riesgo de estafa.`,
            },
          ],
        };
      } else if (evidenceType === 'mensaje') {
        const cleanText = typeof text === 'string' ? text.trim() : '';
        if (!cleanText) {
          return res.status(400).json({error: 'Pega un mensaje de texto, SMS o enlace para analizar.'});
        }
        fallbackTitle = cleanText.length > 45 ? `Mensaje: ${cleanText.slice(0, 42)}...` : `Mensaje: ${cleanText}`;
        contents = `Analiza el siguiente mensaje de texto, SMS, WhatsApp o enlace recibido en Perú y determina su nivel de riesgo de estafa o phishing:\n\n"""\n${cleanText.slice(0, 8000)}\n"""`;
      } else {
        if (!fileData || typeof fileData !== 'string') {
          return res.status(400).json({error: 'Sube un audio o nota de voz de WhatsApp para analizar.'});
        }
        const {data, detectedMime} = sanitizeBase64Payload(fileData);
        const finalMime = mimeType || detectedMime || 'audio/ogg';
        fallbackTitle = fileName ? `Audio: ${fileName}` : 'Nota de voz de WhatsApp';

        // Step 1: Transcribe audio using gemini-3.5-transcribe
        const transcriptionResponse = await ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: finalMime,
                  data,
                },
              },
              {
                text: 'Transcribe fielmente este audio o nota de voz en español. Si hay silencios o ruido sin voz clara, indícalo brevemente.',
              },
            ],
          },
        });

        transcriptText = (transcriptionResponse.text ?? '').trim();

        // Step 2: Analyze both audio and transcript for social engineering / scam signals
        contents = {
          parts: [
            {
              inlineData: {
                mimeType: finalMime,
                data,
              },
            },
            {
              text: `Analiza esta nota de voz o audio de WhatsApp en Perú para detectar estafas (suplantación de familiar, falsos bancos, urgencia artificial, pedido de dinero o códigos OTP, extorsión, voz sintética).\n\nArchivo: ${fileName || 'nota_de_voz'}\nTranscripción obtenida:\n"""\n${transcriptText || '(Sin transcripción textual clara)'}\n"""`,
            },
          ],
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: contents as Parameters<typeof ai.models.generateContent>[0]['contents'],
        config: {
          systemInstruction: ANALYSIS_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: analysisResponseSchema,
          thinkingConfig: {thinkingLevel: ThinkingLevel.MEDIUM},
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      const normalized = normalizeAnalysisResult(parsed, fallbackTitle);

      if (transcriptText && !normalized.extractedText) {
        normalized.extractedText = transcriptText;
      }

      return res.json(normalized);
    } catch (err: unknown) {
      console.error('Error en /api/analyze:', err);
      const message = err instanceof Error ? err.message : 'Error desconocido al analizar la evidencia.';
      const status =
        typeof err === 'object' && err !== null && 'status' in err && typeof (err as {status?: unknown}).status === 'number'
          ? (err as {status: number}).status
          : 500;

      if (status === 400 || status === 403 || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        return res.status(status >= 400 && status < 500 ? status : 403).json({
          error: 'La clave de API de Gemini no es válida o no tiene permisos. Verifica GEMINI_API_KEY en Settings > Secrets.',
        });
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'Se alcanzó el límite temporal de consultas a la API. Intenta nuevamente en unos segundos.',
        });
      }

      return res.status(500).json({
        error: 'No pudimos completar el análisis en este momento. Verifica tu conexión o el formato del archivo e inténtalo de nuevo.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Estafa Zero server listening on http://localhost:${PORT}`);
  });
}

startServer();
