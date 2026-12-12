export type AppRoute = 'analyze' | 'results' | 'history' | 'guide';

export type EvidenceType = 'yape' | 'mensaje' | 'enlace';

export type MessageChannel = 'whatsapp' | 'sms' | 'email';

export type RiskLevel = 'safe' | 'suspicious' | 'high';

export type BackendRiskLevel =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'CRITICAL'
  | 'INCONCLUSIVE';

export type FindingSeverity = 'high' | 'medium' | 'low';

export interface OfficialSource {
  entity: string;
  url: string;
  note: string;
}

export interface FraudAnalysisResponse {
  risk_level: BackendRiskLevel;
  fraud_type: string;
  summary: string;
  evidence: string[];
  recommendations: string[];
  official_sources: OfficialSource[];
  limitations: string[];
  payment_verified: boolean | null;
}

export interface AnalyzePayload {
  evidenceType: EvidenceType;
  file?: File;
  note?: string;
  text?: string;
  channel?: MessageChannel;
  url?: string;
  context?: string;
}

export interface AnalysisFinding {
  title: string;
  description: string;
  severity: FindingSeverity;
}

export interface AnalysisResult {
  id: string;
  evidenceType: EvidenceType;
  title: string;
  timestampLabel: string;
  createdAt: number;
  riskScore: number;
  riskLevel: RiskLevel;
  verdictLabel: string;
  summary: string;
  findings: AnalysisFinding[];
  protectionSteps: string[];
  whatsappAlert: string;
  extractedText?: string;
  previewMeta?: string;
  backendRiskLevel?: BackendRiskLevel;
  fraudType?: string;
  officialSources?: OfficialSource[];
  limitations?: string[];
  paymentVerified?: boolean | null;
}

export interface ScamGuideItem {
  id: string;
  title: string;
  badge: string;
  badgeVariant: 'error' | 'secondary' | 'neutral';
  icon: string;
  iconBgClass: string;
  iconTextClass: string;
  description: string;
  tips: Array<{
    prefix: string;
    highlight: string;
    suffix: string;
  }>;
  keywords: string;
}