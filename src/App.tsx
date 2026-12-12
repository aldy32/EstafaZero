import {useEffect, useState} from 'react';
import {AnalyzeView} from './components/AnalyzeView';
import {GuideView} from './components/GuideView';
import {HistoryView} from './components/HistoryView';
import {BottomNavBar, TopAppBar} from './components/NavigationChrome';
import {ResultsView} from './components/ResultsView';
import {TrustModal} from './components/TrustModal';
import {INITIAL_HISTORY} from './data/initialData';
import {
  analyzeImageEvidence,
  analyzeTextEvidence,
  analyzeUrlEvidence,
} from './services/api';
import type {
  AnalysisResult,
  AnalyzePayload,
  AppRoute,
  EvidenceType,
} from './types';

const STORAGE_KEY = 'estafa_zero_history_v1';
const VALID_EVIDENCE_TYPES: EvidenceType[] = ['yape', 'mensaje', 'enlace'];

export default function App() {
  const [route, setRoute] = useState<AppRoute>('analyze');
  const [activeEvidenceTab, setActiveEvidenceTab] =
    useState<EvidenceType>('yape');
  const [historyItems, setHistoryItems] = useState<AnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validItems = parsed.filter((item) =>
            VALID_EVIDENCE_TYPES.includes(item?.evidenceType),
          );
          if (validItems.length > 0) {
            return validItems;
          }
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

  const handleAnalyze = async (payload: AnalyzePayload) => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      let newResult: AnalysisResult;

      if (payload.evidenceType === 'yape') {
        if (!payload.file) {
          throw new Error('Selecciona una captura de Yape o Plin.');
        }
        newResult = await analyzeImageEvidence(payload.file, payload.note);
      } else if (payload.evidenceType === 'mensaje') {
        if (!payload.text) {
          throw new Error('Ingresa el mensaje que deseas analizar.');
        }
        newResult = await analyzeTextEvidence(
          payload.text,
          payload.channel || 'whatsapp',
        );
      } else {
        if (!payload.url) {
          throw new Error('Ingresa el enlace que deseas verificar.');
        }
        newResult = await analyzeUrlEvidence(payload.url, payload.context);
      }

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