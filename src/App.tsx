import {useEffect, useState} from 'react';
import {AnalyzeView} from './components/AnalyzeView';
import {GuideView} from './components/GuideView';
import {HistoryView} from './components/HistoryView';
import {BottomNavBar, TopAppBar} from './components/NavigationChrome';
import {ResultsView} from './components/ResultsView';
import {TrustModal} from './components/TrustModal';
import {INITIAL_HISTORY} from './data/initialData';
import type {AnalysisResult, AppRoute, EvidenceType} from './types';

const STORAGE_KEY = 'estafa_zero_history_v1';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer el archivo seleccionado.'));
      }
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

function formatCurrentTimeLabel(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `Hoy, ${hours}:${minutes}`;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('analyze');
  const [activeEvidenceTab, setActiveEvidenceTab] =
    useState<EvidenceType>('yape');
  const [historyItems, setHistoryItems] = useState<AnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial history
    }
    return INITIAL_HISTORY;
  });
  const [activeResult, setActiveResult] = useState<AnalysisResult>(
    () => historyItems[0] || INITIAL_HISTORY[0],
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTrustModalOpen, setIsTrustModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(historyItems));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [historyItems]);

  const handleNavigate = (nextRoute: AppRoute) => {
    setErrorMessage(null);
    setRoute(nextRoute);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleAnalyze = async (payload: {
    evidenceType: EvidenceType;
    text?: string;
    file?: File;
  }) => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      let fileData: string | undefined;
      let mimeType: string | undefined;
      let fileName: string | undefined;

      if (payload.file) {
        fileData = await fileToBase64(payload.file);
        mimeType = payload.file.type || undefined;
        fileName = payload.file.name;
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          evidenceType: payload.evidenceType,
          text: payload.text,
          fileData,
          mimeType,
          fileName,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : 'No pudimos completar el análisis. Intenta nuevamente.',
        );
      }

      const now = new Date();
      const newResult: AnalysisResult = {
        id: `az-${now.getTime()}`,
        evidenceType: payload.evidenceType,
        title: String(data.title || 'Resultado del análisis'),
        timestampLabel: formatCurrentTimeLabel(now),
        createdAt: now.getTime(),
        riskScore: Number(data.riskScore ?? 50),
        riskLevel: data.riskLevel || 'suspicious',
        verdictLabel: String(data.verdictLabel || 'Sospechoso'),
        summary: String(data.summary || ''),
        findings: Array.isArray(data.findings) ? data.findings : [],
        protectionSteps: Array.isArray(data.protectionSteps)
          ? data.protectionSteps
          : [],
        whatsappAlert: String(data.whatsappAlert || ''),
        extractedText: data.extractedText
          ? String(data.extractedText)
          : payload.text,
        previewMeta:
          payload.evidenceType === 'yape'
            ? 'Captura Yape/Plin'
            : payload.evidenceType === 'mensaje'
              ? 'Mensaje/Link'
              : 'Audio de WhatsApp',
      };

      setHistoryItems((prev) => [newResult, ...prev]);
      setActiveResult(newResult);
      setRoute('results');
      window.scrollTo({top: 0, behavior: 'smooth'});
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al analizar la evidencia.';
      setErrorMessage(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectHistoryItem = (item: AnalysisResult) => {
    setActiveResult(item);
    setRoute('results');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistoryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleQuickAnalyzeFromGuide = (tab: EvidenceType) => {
    setActiveEvidenceTab(tab);
    setErrorMessage(null);
    setRoute('analyze');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <TopAppBar
        activeRoute={route}
        onNavigate={handleNavigate}
        onOpenTrustModal={() => setIsTrustModalOpen(true)}
      />

      {route === 'analyze' && (
        <AnalyzeView
          activeTab={activeEvidenceTab}
          onTabChange={setActiveEvidenceTab}
          isAnalyzing={isAnalyzing}
          errorMessage={errorMessage}
          onClearError={() => setErrorMessage(null)}
          onAnalyze={handleAnalyze}
        />
      )}

      {route === 'results' && (
        <ResultsView
          result={activeResult}
          onStartNew={() => handleNavigate('analyze')}
          onOpenHistory={() => handleNavigate('history')}
        />
      )}

      {route === 'history' && (
        <HistoryView
          items={historyItems}
          onSelectResult={handleSelectHistoryItem}
          onDeleteResult={handleDeleteHistoryItem}
          onStartAnalyze={() => handleNavigate('analyze')}
        />
      )}

      {route === 'guide' && (
        <GuideView onQuickAnalyze={handleQuickAnalyzeFromGuide} />
      )}

      <BottomNavBar activeRoute={route} onNavigate={handleNavigate} />

      <TrustModal
        open={isTrustModalOpen}
        onClose={() => setIsTrustModalOpen(false)}
      />
    </div>
  );
}
