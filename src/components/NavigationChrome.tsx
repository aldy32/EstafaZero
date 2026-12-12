import type {AppRoute} from '../types';

interface NavigationChromeProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenTrustModal: () => void;
}

export function TopAppBar({
  activeRoute,
  onNavigate,
  onOpenTrustModal,
}: NavigationChromeProps) {
  const isAnalyzeActive = activeRoute === 'analyze' || activeRoute === 'results';

  return (
    <header className="bg-surface shadow-sm sticky top-0 z-50 w-full">
      <div className="flex justify-between items-center w-full px-4 md:px-8 max-w-6xl mx-auto h-16 gap-8">
        <button
          type="button"
          onClick={() => onNavigate('analyze')}
          className="flex items-center gap-2.5 group text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded-xl pr-1"
        >
          <div className="w-9 h-9 rounded-xl bg-primary-fixed flex items-center justify-center text-primary transition-transform duration-200 group-active:scale-95">
            <span className="material-symbols-outlined material-symbols-filled text-[22px]">
              shield
            </span>
          </div>
          <span className="font-display text-[22px] leading-[28px] tracking-[-0.015em] text-on-surface font-extrabold">
            Estafa Zero
          </span>
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => onNavigate('analyze')}
            aria-current={isAnalyzeActive ? 'page' : undefined}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] leading-[18px] tracking-[0.01em] whitespace-nowrap shrink-0 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
              isAnalyzeActive
                ? 'bg-secondary-container text-primary font-bold'
                : 'text-on-surface-variant font-semibold hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                isAnalyzeActive ? 'material-symbols-filled' : ''
              }`}
            >
              fact_check
            </span>
            <span>Analizar</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            aria-current={activeRoute === 'history' ? 'page' : undefined}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] leading-[18px] tracking-[0.01em] whitespace-nowrap shrink-0 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
              activeRoute === 'history'
                ? 'bg-secondary-container text-primary font-bold'
                : 'text-on-surface-variant font-semibold hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                activeRoute === 'history' ? 'material-symbols-filled' : ''
              }`}
            >
              history
            </span>
            <span>Historial</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('guide')}
            aria-current={activeRoute === 'guide' ? 'page' : undefined}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] leading-[18px] tracking-[0.01em] whitespace-nowrap shrink-0 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
              activeRoute === 'guide'
                ? 'bg-secondary-container text-primary font-bold'
                : 'text-on-surface-variant font-semibold hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${
                activeRoute === 'guide' ? 'material-symbols-filled' : ''
              }`}
            >
              help
            </span>
            <span>Guía</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenTrustModal}
            aria-label="Información de privacidad y verificación segura"
            title="Verificación privada y segura"
            className="w-10 h-10 rounded-full flex items-center justify-center text-tertiary bg-tertiary-fixed/40 hover:bg-tertiary-fixed/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            <span className="material-symbols-outlined text-[20px]">
              verified_user
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function BottomNavBar({
  activeRoute,
  onNavigate,
}: Pick<NavigationChromeProps, 'activeRoute' | 'onNavigate'>) {
  const isAnalyzeActive = activeRoute === 'analyze' || activeRoute === 'results';

  return (
    <nav
      aria-label="Navegación inferior"
      className="md:hidden bg-surface-container-lowest shadow-md rounded-t-xl fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-2 border-t border-outline-variant/30"
    >
      <button
        type="button"
        onClick={() => onNavigate('analyze')}
        aria-current={isAnalyzeActive ? 'page' : undefined}
        className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 min-w-[76px] min-h-[44px] transition-all duration-200 active:scale-95 ${
          isAnalyzeActive
            ? 'bg-secondary-container text-primary'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] mb-0.5 ${
            isAnalyzeActive ? 'material-symbols-filled' : ''
          }`}
        >
          fact_check
        </span>
        <span className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold">
          Analizar
        </span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('history')}
        aria-current={activeRoute === 'history' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 min-w-[76px] min-h-[44px] transition-all duration-200 active:scale-95 ${
          activeRoute === 'history'
            ? 'bg-secondary-container text-primary'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] mb-0.5 ${
            activeRoute === 'history' ? 'material-symbols-filled' : ''
          }`}
        >
          history
        </span>
        <span className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold">
          Historial
        </span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('guide')}
        aria-current={activeRoute === 'guide' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center rounded-xl px-4 py-1.5 min-w-[76px] min-h-[44px] transition-all duration-200 active:scale-95 ${
          activeRoute === 'guide'
            ? 'bg-secondary-container text-primary'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <span
          className={`material-symbols-outlined text-[22px] mb-0.5 ${
            activeRoute === 'guide' ? 'material-symbols-filled' : ''
          }`}
        >
          help
        </span>
        <span className="font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold">
          Guía
        </span>
      </button>
    </nav>
  );
}
