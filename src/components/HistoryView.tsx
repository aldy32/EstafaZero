import {useMemo, useState} from 'react';
import type {AnalysisResult, RiskLevel} from '../types';

interface HistoryViewProps {
  items: AnalysisResult[];
  onSelectResult: (item: AnalysisResult) => void;
  onDeleteResult: (id: string) => void;
  onStartAnalyze: () => void;
}

function historyLevel(item: AnalysisResult): RiskLevel {
  return item.backendRiskLevel === 'INCONCLUSIVE' ? 'uncertain' : item.riskLevel;
}

type HistoryFilter = 'all' | RiskLevel;

export function HistoryView({
  items,
  onSelectResult,
  onDeleteResult,
  onStartAnalyze,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesFilter = filter === 'all' || historyLevel(item) === filter;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.verdictLabel.toLowerCase().includes(q) ||
        (item.fraudType || '').toLowerCase().includes(q) ||
        (item.extractedText || '').toLowerCase().includes(q) ||
        (item.previewMeta || '').toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [items, filter, searchQuery]);

  const filterChips: Array<{key: HistoryFilter; label: string}> = [
    {key: 'all', label: 'Todos'},
    {key: 'high', label: 'Alto riesgo'},
    {key: 'uncertain', label: 'No concluyente'},
    {key: 'suspicious', label: 'Sospechoso'},
    {key: 'safe', label: 'Seguro'},
  ];

  const getEvidenceIcon = (type: AnalysisResult['evidenceType']) => {
    if (type === 'yape') return 'receipt_long';
    if (type === 'mensaje') return 'sms';
    return 'link';
  };

  const getIconContainerStyle = (riskLevel: RiskLevel) => {
    if (riskLevel === 'uncertain') return 'bg-slate-100 text-slate-800';
    if (riskLevel === 'high') {
      return 'bg-error-container/50 text-on-error-container';
    }
    if (riskLevel === 'suspicious') {
      return 'bg-amber-100 text-amber-900';
    }
    return 'bg-tertiary-fixed/60 text-on-tertiary-fixed-variant';
  };

  const getRiskBadgeStyle = (riskLevel: RiskLevel) => {
    if (riskLevel === 'uncertain') return 'bg-slate-100 text-slate-800';
    if (riskLevel === 'high') {
      return 'bg-error-container text-on-error-container';
    }
    if (riskLevel === 'suspicious') {
      return 'bg-amber-100 text-amber-900';
    }
    return 'bg-tertiary-fixed text-on-tertiary-fixed-variant';
  };

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-6 pb-28 md:pb-12 flex flex-col gap-5">
      {/* Page Header */}
      <section className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] tracking-[-0.02em] font-bold text-on-surface">
            Historial de análisis
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            Revisa tus verificaciones recientes
          </p>
        </div>
        <button
          type="button"
          onClick={onStartAnalyze}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary-container text-on-primary font-display text-[13px] font-semibold hover:bg-primary transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Nuevo</span>
        </button>
      </section>

      {/* Compact Search Bar */}
      <section className="relative">
        <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px] pointer-events-none">
          search
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar en tu historial..."
          className="w-full h-12 pl-11 pr-4 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 text-[14px] leading-[20px] border border-outline-variant/60 focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 focus:outline-none shadow-sm transition-all"
        />
      </section>

      {/* Horizontal Filter Chips */}
      <section
        aria-label="Filtros de riesgo"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
      >
        {filterChips.map((chip) => {
          const isActive = filter === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              className={`shrink-0 px-4 py-2 rounded-full font-display text-[13px] leading-[18px] font-semibold whitespace-nowrap active:scale-95 transition-all duration-200 min-h-[40px] ${
                isActive
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/50 hover:bg-surface-container'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </section>

      {/* Vertical List of Recent Analysis Cards */}
      {filteredItems.length > 0 ? (
        <section className="flex flex-col gap-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              onClick={() => onSelectResult(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectResult(item);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Ver resultado: ${item.title}, ${item.verdictLabel}`}
              className="group bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/40 shadow-sm hover:shadow-md hover:bg-surface-bright active:scale-[0.99] transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${getIconContainerStyle(
                    historyLevel(item),
                  )}`}
                >
                  <span className="material-symbols-outlined">
                    {getEvidenceIcon(item.evidenceType)}
                  </span>
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <h2 className="font-display text-[15px] leading-[20px] font-semibold text-on-surface truncate">
                    {item.title}
                  </h2>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[12px] leading-[16px] text-on-surface-variant">
                      {item.timestampLabel}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold tabular-nums ${getRiskBadgeStyle(
                        historyLevel(item),
                      )}`}
                    >
                      {item.verdictLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Eliminar ${item.title} del historial`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteResult(item.id);
                  }}
                  className="p-2 rounded-lg text-on-surface-variant/50 hover:text-error hover:bg-error-container/30 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    delete_outline
                  </span>
                </button>
                <span className="material-symbols-outlined text-on-surface-variant/60 group-hover:text-on-surface transition-colors">
                  chevron_right
                </span>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center gap-2 bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-6">
          <span className="material-symbols-outlined text-on-surface-variant/50 text-[40px]">
            manage_search
          </span>
          <p className="font-display text-[15px] font-semibold text-on-surface">
            Sin resultados
          </p>
          <p className="text-[12px] leading-[16px] text-on-surface-variant">
            No encontramos análisis que coincidan con tu búsqueda.
          </p>
        </div>
      )}
    </main>
  );
}