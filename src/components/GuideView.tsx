import {useMemo, useState} from 'react';
import {SCAM_GUIDE_ITEMS} from '../data/initialData';
import type {EvidenceType} from '../types';

interface GuideViewProps {
  onQuickAnalyze: (tab: EvidenceType) => void;
}

export function GuideView({onQuickAnalyze}: GuideViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SCAM_GUIDE_ITEMS;
    return SCAM_GUIDE_ITEMS.filter((item) => {
      const haystack = `${item.title} ${item.description} ${item.keywords} ${item.tips
        .map((t) => `${t.prefix}${t.highlight}${t.suffix}`)
        .join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery]);

  const getBadgeClasses = (variant: 'error' | 'secondary' | 'neutral') => {
    if (variant === 'error') {
      return 'bg-error-container text-on-error-container';
    }
    if (variant === 'secondary') {
      return 'bg-secondary-container text-on-secondary-container';
    }
    return 'bg-surface-container-high text-on-surface-variant';
  };

  const getTargetTab = (id: string): EvidenceType => {
    if (id === 'fake-yape-plin') return 'yape';
    if (id === 'phishing-bancos') return 'enlace';
    return 'mensaje';
  };

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-28 md:pb-12 space-y-6 md:space-y-8">
      {/* Page Header */}
      <section className="space-y-1.5">
        <h1 className="font-display text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] tracking-[-0.02em] font-bold text-on-surface">
          Guía antiestafas
        </h1>
        <p className="text-[16px] leading-[24px] text-on-surface-variant">
          Aprende a identificar fraudes comunes en Perú
        </p>
      </section>

      {/* Quick Search Bar */}
      <section aria-label="Buscador de modalidades">
        <div className="relative flex items-center w-full bg-surface-container-lowest rounded-xl border border-outline-variant/60 focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/20 transition-all duration-200 ambient-card">
          <span className="material-symbols-outlined text-on-surface-variant pl-4 pr-2 pointer-events-none">
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar tema o modalidad..."
            className="w-full py-3.5 pr-4 bg-transparent border-none focus:ring-0 focus:outline-none text-[14px] leading-[20px] text-on-surface placeholder:text-outline"
          />
        </div>
      </section>

      {/* Featured Section: Modalidades frecuentes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
            Modalidades frecuentes
          </h2>
          <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold whitespace-nowrap">
            {filteredGuides.length} alertas clave
          </span>
        </div>

        {filteredGuides.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredGuides.map((card) => (
              <article
                key={card.id}
                className="bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/40 ambient-card flex flex-col justify-between space-y-4 transition-all duration-200 hover:border-primary-container/40"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.iconBgClass} ${card.iconTextClass}`}
                    >
                      <span className="material-symbols-outlined">
                        {card.icon}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold whitespace-nowrap ${getBadgeClasses(
                        card.badgeVariant,
                      )}`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="font-display text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
                    {card.title}
                  </h3>

                  <p className="text-[14px] leading-[20px] text-on-surface-variant">
                    {card.description}
                  </p>

                  <ul className="space-y-2 pt-1">
                    {card.tips.map((tip, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-[12px] leading-[16px] text-on-surface"
                      >
                        <span className="material-symbols-outlined text-tertiary text-[18px] shrink-0">
                          check_circle
                        </span>
                        <span>
                          {tip.prefix}
                          <strong>{tip.highlight}</strong>
                          {tip.suffix}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickAnalyze(getTargetTab(card.id))}
                  className="w-full py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-primary-fixed text-primary font-display text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 min-h-[40px]"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    fact_check
                  </span>
                  <span>Analizar este tipo de prueba</span>
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-xl p-6 text-center border border-outline-variant/40">
            <p className="text-[14px] leading-[20px] text-on-surface-variant">
              No encontramos modalidades con ese término. Intenta con
              &quot;Yape&quot;, &quot;BCP&quot; o &quot;WhatsApp&quot;.
            </p>
          </div>
        )}
      </section>

      {/* Section: ¿Qué hacer si ya fuiste víctima? */}
      <section className="bg-surface-container-lowest rounded-xl p-5 md:p-6 border border-outline-variant/40 ambient-card space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-error-container flex items-center justify-center text-error shrink-0">
            <span className="material-symbols-outlined material-symbols-filled">
              emergency_home
            </span>
          </div>
          <div>
            <h2 className="font-display text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
              ¿Qué hacer si ya fuiste víctima?
            </h2>
            <p className="text-[14px] leading-[20px] text-on-surface-variant">
              Actúa rápido para proteger tus cuentas y reportar el incidente en
              Perú.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5">
            <div className="flex items-center gap-2 text-primary font-display text-[15px] leading-[20px] font-semibold">
              <span className="material-symbols-outlined text-[20px]">
                credit_card_off
              </span>
              <span>1. Bloqueo inmediato</span>
            </div>
            <p className="text-[12px] leading-[16px] text-on-surface-variant">
              Bloquea tus tarjetas y cuentas desde la app de tu banco o llama a
              su central de emergencias.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5">
            <div className="flex items-center gap-2 text-primary font-display text-[15px] leading-[20px] font-semibold">
              <span className="material-symbols-outlined text-[20px]">
                phone_in_talk
              </span>
              <span>2. Línea 1818 / PNP</span>
            </div>
            <p className="text-[12px] leading-[16px] text-on-surface-variant">
              Comunícate con la División de Estafas de la PNP o llama al 1818
              para registrar tu denuncia.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5">
            <div className="flex items-center gap-2 text-primary font-display text-[15px] leading-[20px] font-semibold">
              <span className="material-symbols-outlined text-[20px]">
                fact_check
              </span>
              <span>3. Guarda evidencias</span>
            </div>
            <p className="text-[12px] leading-[16px] text-on-surface-variant">
              Toma capturas de pantalla de los chats, números de teléfono,
              enlaces y comprobantes falsos.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <a
            href="tel:1818"
            className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-primary-container text-on-primary font-display text-[15px] font-semibold ambient-cta hover:bg-primary transition-all duration-200 active:scale-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px]">
              phone_in_talk
            </span>
            <span>Llamar a Línea 1818</span>
          </a>
          <a
            href="tel:105"
            className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-surface-container text-on-surface font-display text-[15px] font-semibold hover:bg-surface-container-high transition-all duration-200 active:scale-95 whitespace-nowrap"
          >
            <span>Emergencias PNP (105)</span>
          </a>
        </div>
      </section>
    </main>
  );
}