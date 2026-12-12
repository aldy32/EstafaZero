import {useEffect, useState} from 'react';
import type {AnalysisResult} from '../types';

interface ResultsViewProps {
  result: AnalysisResult;
  onStartNew: () => void;
  onOpenHistory: () => void;
}

const ARC_CIRCUMFERENCE = 282.74;

export function ResultsView({
  result,
  onStartNew,
  onOpenHistory,
}: ResultsViewProps) {
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [animatedOffset, setAnimatedOffset] = useState(ARC_CIRCUMFERENCE);

  const targetOffset =
    ARC_CIRCUMFERENCE - (ARC_CIRCUMFERENCE * result.riskScore) / 100;

  useEffect(() => {
    setCheckedMap({});
    setCopied(false);
    setAnimatedOffset(ARC_CIRCUMFERENCE);
    const frame = requestAnimationFrame(() => {
      setAnimatedOffset(targetOffset);
    });
    return () => cancelAnimationFrame(frame);
  }, [result.id, targetOffset]);

  const checkedCount = result.protectionSteps.filter(
    (_, idx) => Boolean(checkedMap[idx]),
  ).length;

  const toggleStep = (idx: number) => {
    setCheckedMap((prev) => ({...prev, [idx]: !prev[idx]}));
  };

  const handleCopyAlert = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(result.whatsappAlert);
      }
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const strokeClass =
    result.riskLevel === 'high'
      ? 'stroke-error'
      : result.riskLevel === 'suspicious'
        ? 'stroke-amber-600'
        : 'stroke-tertiary';

  const badgeStyle =
    result.riskLevel === 'high'
      ? 'bg-error-container text-on-error-container'
      : result.riskLevel === 'suspicious'
        ? 'bg-amber-100 text-amber-900'
        : 'bg-tertiary-fixed text-on-tertiary-fixed-variant';

  const badgeIcon =
    result.riskLevel === 'high'
      ? 'gpp_bad'
      : result.riskLevel === 'suspicious'
        ? 'warning'
        : 'verified_user';

  const officialSources = result.officialSources || [];
  const limitations = result.limitations || [];

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 pb-28 md:pb-12">
      {/* Context Header */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="min-w-0">
          <p className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold text-on-surface-variant">
            RESULTADO DEL ANÁLISIS
          </p>
          <h1
            className="font-display text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] tracking-[-0.02em] font-bold text-on-surface mt-0.5 truncate"
            style={{textWrap: 'balance'}}
          >
            {result.title}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHistory}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container-lowest border border-outline-variant/50 text-on-surface-variant font-display text-[13px] font-semibold hover:bg-surface-container transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">
              history
            </span>
            <span>Historial</span>
          </button>
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container text-on-surface-variant font-display text-[13px] font-semibold hover:bg-surface-container-high transition-colors whitespace-nowrap min-h-[40px]"
          >
            <span className="material-symbols-outlined text-[18px]">
              refresh
            </span>
            <span>Nuevo</span>
          </button>
        </div>
      </div>

      {/* Bento / Asymmetric Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Main Risk Verdict Card (5 cols on desktop) */}
        <section className="lg:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/40 flex flex-col items-center text-center">
          {/* Semicircular Risk Gauge */}
          <div className="relative w-64 h-36 flex items-end justify-center mb-4">
            <svg
              aria-label={`Medidor de riesgo: ${result.riskScore}\%`} className="w-full h-full overflow-visible" viewBox="0 0 220 120" > <path className="stroke-surface-container-high" d="M 20 110 A 90 90 0 0 1 200 110" fill="none" strokeLinecap="round" strokeWidth="18" /> <path className={`${strokeClass} gauge-arc`}
                d="M 20 110 A 90 90 0 0 1 200 110"
                fill="none"
                strokeDasharray={ARC_CIRCUMFERENCE}
                strokeDashoffset={animatedOffset}
                strokeLinecap="round"
                strokeWidth="18"
              />
            </svg>
            <div className="absolute bottom-1 flex flex-col items-center">
              <span className="font-display text-[32px] leading-none font-bold text-on-surface tabular-nums">
                {result.riskScore}%
              </span>
              <span className="text-[12px] leading-[16px] text-on-surface-variant mt-1">
                Nivel de riesgo
              </span>
            </div>
          </div>

          {/* Prominent Verdict Badge */}
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 ${badgeStyle}`}
          >
            <span className="material-symbols-outlined material-symbols-filled text-[18px]">
              {badgeIcon}
            </span>
            <span className="font-display text-[15px] leading-[20px] font-semibold">
              {result.verdictLabel}
            </span>
          </div>

          <p className="text-[14px] leading-[20px] text-on-surface-variant max-w-sm mb-6">
            {result.summary}
          </p>

          {/* Scale Reference: Seguro / Sospechoso / Alto riesgo */}
          <div className="w-full pt-4 border-t border-outline-variant/30">
            <div className="flex items-center justify-between gap-2 text-center">
              <div
                className={`flex-1 flex flex-col items-center gap-1 ${
                  result.riskLevel === 'safe' ? '' : 'opacity-50'
                }`}
              >
                <span
                  className={`w-full rounded-full bg-tertiary ${
                    result.riskLevel === 'safe' ? 'h-2' : 'h-1.5'
                  }`}
                />
                <span className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold text-tertiary">
                  Seguro
                </span>
              </div>

              <div
                className={`flex-1 flex flex-col items-center gap-1 ${
                  result.riskLevel === 'suspicious' ? '' : 'opacity-50'
                }`}
              >
                <span
                  className={`w-full rounded-full bg-amber-600 ${
                    result.riskLevel === 'suspicious' ? 'h-2' : 'h-1.5'
                  }`}
                />
                <span className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold text-amber-700">
                  Sospechoso
                </span>
              </div>

              <div
                className={`flex-1 flex flex-col items-center gap-1 ${
                  result.riskLevel === 'high' ? '' : 'opacity-50'
                }`}
              >
                <span
                  className={`w-full rounded-full bg-error ${
                    result.riskLevel === 'high' ? 'h-2' : 'h-1.5'
                  }`}
                />
                <span className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold text-error">
                  Alto riesgo
                </span>
              </div>
            </div>
          </div>

          {/* Payment Verification Notice (when backend returns payment_verified === false) */}
          {result.paymentVerified === false && (
            <div className="w-full mt-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-left flex items-start gap-2.5">
              <span className="material-symbols-outlined text-amber-700 text-[20px] shrink-0 mt-0.5">
                account_balance_wallet
              </span>
              <div>
                <p className="font-display text-[12px] leading-[16px] font-bold text-amber-900">
                  Abono no verificado automáticamente
                </p>
                <p className="text-[12px] leading-[16px] text-amber-800 mt-0.5">
                  Una captura por sí sola no confirma el dinero. Revisa tu
                  saldo directamente en tu app de Yape, Plin o banco.
                </p>
              </div>
            </div>
          )}

          {result.extractedText && (
            <div className="w-full mt-5 pt-4 border-t border-outline-variant/30 text-left">
              <p className="font-display text-[11px] tracking-[0.04em] font-bold text-on-surface-variant mb-1.5">
                {result.evidenceType === 'enlace'
                  ? 'ENLACE ANALIZADO'
                  : 'TEXTO ANALIZADO'}
              </p>
              <p className="text-[13px] leading-[18px] text-on-surface bg-surface-container-low rounded-xl p-3 break-words">
                “{result.extractedText}”
              </p>
            </div>
          )}

          {/* Analysis Limitations / Transparency */}
          {limitations.length > 0 && (
            <div className="w-full mt-5 pt-4 border-t border-outline-variant/30 text-left">
              <p className="font-display text-[11px] tracking-[0.04em] font-bold text-on-surface-variant mb-1.5">
                ALCANCE DEL ANÁLISIS
              </p>
              <ul className="space-y-1 text-[12px] leading-[16px] text-on-surface-variant">
                {limitations.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="material-symbols-outlined text-[15px] shrink-0 mt-0.5">
                      info
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Right Column: Red Flags, Protection Checklist & Official Sources (7 cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Señales de alerta detectadas */}
          <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/40">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    result.riskLevel === 'safe'
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                      : 'bg-error-container text-on-error-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {result.riskLevel === 'safe' ? 'fact_check' : 'warning'}
                  </span>
                </div>
                <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
                  {result.riskLevel === 'safe'
                    ? 'Hallazgos del análisis'
                    : 'Señales de alerta detectadas'}
                </h2>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold whitespace-nowrap tabular-nums ${
                  result.riskLevel === 'safe'
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                    : result.riskLevel === 'suspicious'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-error-container text-on-error-container'
                }`}
              >
                {result.findings.length}{' '}
                {result.findings.length === 1 ? 'hallazgo' : 'hallazgos'}
              </span>
            </div>

            {result.findings.length > 0 ? (
              <ul className="divide-y divide-outline-variant/30">
                {result.findings.map((finding, index) => {
                  const iconColor =
                    finding.severity === 'high'
                      ? 'text-error'
                      : finding.severity === 'medium'
                        ? 'text-amber-600'
                        : 'text-tertiary';
                  const iconName =
                    finding.severity === 'high'
                      ? 'error'
                      : finding.severity === 'medium'
                        ? 'warning'
                        : 'check_circle';

                  return (
                    <li
                      key={`${finding.title}-${index}`}
                      className={`flex items-start gap-3 ${
                        index === 0
                          ? 'pb-3.5'
                          : index === result.findings.length - 1
                            ? 'pt-3.5'
                            : 'py-3.5'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined material-symbols-filled ${iconColor} mt-0.5 shrink-0`}
                      >
                        {iconName}
                      </span>
                      <div>
                        <p className="text-[14px] leading-[20px] text-on-surface font-medium">
                          {finding.title}
                        </p>
                        {finding.description && (
                          <p className="text-[12px] leading-[16px] text-on-surface-variant mt-0.5">
                            {finding.description}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-[13px] leading-[18px] text-on-surface-variant">
                No se registraron señales específicas adicionales para esta
                evidencia.
              </p>
            )}
          </section>

          {/* Pasos para protegerte (Interactive Checklist) */}
          <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/40">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary-fixed text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">
                    checklist
                  </span>
                </div>
                <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
                  Pasos para protegerte
                </h2>
              </div>
              <span className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold text-on-surface-variant tabular-nums">
                {checkedCount} de {result.protectionSteps.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {result.protectionSteps.map((step, index) => {
                const isChecked = Boolean(checkedMap[index]);
                return (
                  <label
                    key={`${step}-${index}`}
                    className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low hover:bg-surface-container cursor-pointer transition-colors min-h-[44px]"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleStep(index)}
                      className="mt-0.5 w-5 h-5 rounded border-outline text-primary-container focus:ring-primary-container cursor-pointer shrink-0"
                    />
                    <span
                      className={`text-[14px] leading-[20px] select-none transition-colors ${
                        isChecked
                          ? 'line-through text-on-surface-variant'
                          : 'text-on-surface'
                      }`}
                    >
                      {step}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Canales y fuentes oficiales */}
          {officialSources.length > 0 && (
            <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/40">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-secondary-container text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">
                    verified
                  </span>
                </div>
                <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
                  Canales oficiales recomendados
                </h2>
              </div>

              <div className="space-y-2.5">
                {officialSources.map((source, idx) => (
                  <a
                    key={`${source.entity}-${idx}`}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3.5 rounded-xl bg-surface-container-low hover:bg-primary-fixed/40 border border-outline-variant/40 transition-colors group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[14px] leading-[20px] font-semibold text-primary group-hover:underline">
                        {source.entity}
                      </span>
                      <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                        open_in_new
                      </span>
                    </div>
                    {source.note && (
                      <p className="text-[12px] leading-[16px] text-on-surface-variant mt-1">
                        {source.note}
                      </p>
                    )}
                    <p className="text-[11px] leading-[14px] text-outline truncate mt-1.5">
                      {source.url}
                    </p>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Primary Action Button */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleCopyAlert}
              className="w-full h-12 md:h-14 rounded-xl bg-primary-container text-on-primary font-display text-[15px] leading-[20px] font-semibold shadow-md hover:bg-primary active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:ring-offset-2"
            >
              <span className="material-symbols-outlined text-[20px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>
                {copied ? '¡Alerta copiada!' : 'Copiar alerta para WhatsApp'}
              </span>
            </button>
            <p className="text-center text-[12px] leading-[16px] text-on-surface-variant mt-2.5">
              Comparte este aviso con tu equipo o familiares para evitar caer en
              la estafa.
            </p>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 transition-opacity duration-300 ${
          copied ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined material-symbols-filled text-tertiary-fixed-dim text-[18px]">
          check_circle
        </span>
        <span className="font-display text-[13px] font-semibold whitespace-nowrap">
          Alerta copiada al portapapeles
        </span>
      </div>
    </main>
  );
}