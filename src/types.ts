export type AppRoute = 'analyze' | 'results' | 'history' | 'guide';

export type EvidenceType = 'yape' | 'mensaje' | 'audio';

export type RiskLevel = 'safe' | 'suspicious' | 'high';

export type FindingSeverity = 'high' | 'medium' | 'low';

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
