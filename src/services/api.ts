import type {
  AnalysisFinding,
  AnalysisResult,
  BackendRiskLevel,
  EvidenceType,
  FindingSeverity,
  FraudAnalysisResponse,
  MessageChannel,
  RiskLevel,
} from '../types';

const DEFAULT_API_URL =
  'https://estafazero-api-273165384028.us-central1.run.app';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || DEFAULT_API_URL
).replace(/\/$/, '');

const RISK_META: Record<
  BackendRiskLevel,
  {
    riskLevel: RiskLevel;
    riskScore: number;
    verdictLabel: string;
    severity: FindingSeverity;
  }
> = {
  LOW: {
    riskLevel: 'safe',
    riskScore: 15,
    verdictLabel: 'Riesgo bajo',
    severity: 'low',
  },
  INCONCLUSIVE: {
    riskLevel: 'suspicious',
    riskScore: 45,
    verdictLabel: 'No concluyente · Verificar',
    severity: 'medium',
  },
  MEDIUM: {
    riskLevel: 'suspicious',
    riskScore: 58,
    verdictLabel: 'Sospechoso · Riesgo medio',
    severity: 'medium',
  },
  HIGH: {
    riskLevel: 'high',
    riskScore: 84,
    verdictLabel: 'Riesgo alto · Probable estafa',
    severity: 'high',
  },
  CRITICAL: {
    riskLevel: 'high',
    riskScore: 96,
    verdictLabel: 'Riesgo crítico · Alerta de estafa',
    severity: 'high',
  },
};

const CHANNEL_LABELS: Record<MessageChannel, string> = {
  whatsapp: 'WhatsApp',
  sms: 'SMS',
  email: 'Correo',
};

function formatCurrentTimeLabel(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `Hoy, ${hours}:${minutes}`;
}

function parseEvidenceItem(
  raw: string,
  index: number,
  severity: FindingSeverity,
): AnalysisFinding {
  const colonIdx = raw.indexOf(':');
  if (colonIdx > 0 && colonIdx < 55) {
    return {
      title: raw.slice(0, colonIdx).trim(),
      description: raw.slice(colonIdx + 1).trim(),
      severity,
    };
  }
  return {
    title: `Señal detectada ${index + 1}`,
    description: raw.trim(),
    severity,
  };
}

function buildWhatsappAlert(
  data: FraudAnalysisResponse,
  verdictLabel: string,
): string {
  const firstStep = data.recommendations[0]
    ? `\nQué hacer: ${data.recommendations[0]}`
    : '';
  return `⚠️ Alerta EstafaZero (${verdictLabel})\nTipo: ${data.fraud_type}\nResumen: ${data.summary}${firstStep}`;
}

function mapResponseToResult(
  data: FraudAnalysisResponse,
  meta: {
    evidenceType: EvidenceType;
    fallbackTitle: string;
    previewMeta: string;
    extractedText?: string;
  },
): AnalysisResult {
  const mapped = RISK_META[data.risk_level] ?? RISK_META.INCONCLUSIVE;
  const now = new Date();

  return {
    id: `az-${now.getTime()}`,
    evidenceType: meta.evidenceType,
    title: data.fraud_type?.trim() || meta.fallbackTitle,
    timestampLabel: formatCurrentTimeLabel(now),
    createdAt: now.getTime(),
    riskScore: mapped.riskScore,
    riskLevel: mapped.riskLevel,
    verdictLabel: mapped.verdictLabel,
    summary: data.summary || '',
    findings: (data.evidence || []).map((item, idx) =>
      parseEvidenceItem(item, idx, mapped.severity),
    ),
    protectionSteps: data.recommendations || [],
    whatsappAlert: buildWhatsappAlert(data, mapped.verdictLabel),
    extractedText: meta.extractedText,
    previewMeta: meta.previewMeta,
    backendRiskLevel: data.risk_level,
    fraudType: data.fraud_type,
    officialSources: data.official_sources || [],
    limitations: data.limitations || [],
    paymentVerified: data.payment_verified ?? null,
  };
}

async function handleApiResponse(
  response: Response,
): Promise<FraudAnalysisResponse> {
  if (!response.ok) {
    let message = 'No pudimos completar el análisis. Intenta nuevamente.';
    try {
      const errorData = await response.json();
      if (typeof errorData.detail === 'string') {
        message = errorData.detail;
      } else if (Array.isArray(errorData.detail) && errorData.detail[0]?.msg) {
        message = errorData.detail[0].msg;
      }
    } catch {
      // Mantiene el mensaje genérico si la respuesta no es JSON
    }
    throw new Error(message);
  }
  return (await response.json()) as FraudAnalysisResponse;
}

export async function analyzeImageEvidence(
  file: File,
  note?: string,
): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append('file', file);
  if (note?.trim()) {
    formData.append('note', note.trim());
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/analyze/image`, {
    method: 'POST',
    body: formData,
  });

  const data = await handleApiResponse(response);
  return mapResponseToResult(data, {
    evidenceType: 'yape',
    fallbackTitle: 'Análisis de captura Yape/Plin',
    previewMeta: `Captura Yape/Plin · ${file.name}`,
  });
}

export async function analyzeTextEvidence(
  text: string,
  channel: MessageChannel = 'whatsapp',
): Promise<AnalysisResult> {
  const cleanText = text.trim();
  const response = await fetch(`${API_BASE_URL}/api/v1/analyze/text`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({text: cleanText, channel}),
  });

  const data = await handleApiResponse(response);
  return mapResponseToResult(data, {
    evidenceType: 'mensaje',
    fallbackTitle: `Mensaje sospechoso (${CHANNEL_LABELS[channel]})`,
    previewMeta: `Mensaje · ${CHANNEL_LABELS[channel]}`,
    extractedText: cleanText,
  });
}

export async function analyzeUrlEvidence(
  url: string,
  context?: string,
): Promise<AnalysisResult> {
  const cleanUrl = url.trim();
  const response = await fetch(`${API_BASE_URL}/api/v1/analyze/url`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      url: cleanUrl,
      context: context?.trim() || null,
    }),
  });

  const data = await handleApiResponse(response);
  return mapResponseToResult(data, {
    evidenceType: 'enlace',
    fallbackTitle: 'Verificación de enlace',
    previewMeta: `Enlace · ${cleanUrl}`,
    extractedText: cleanUrl,
  });
}