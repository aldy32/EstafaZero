interface TrustModalProps {
  open: boolean;
  onClose: () => void;
}

export function TrustModal({open, onClose}: TrustModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trust-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest rounded-2xl p-6 shadow-xl border border-outline-variant/40 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-fixed/60 text-on-tertiary-fixed-variant flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                verified_user
              </span>
            </div>
            <div>
              <h2
                id="trust-modal-title"
                className="font-display text-[18px] leading-[24px] font-bold text-on-surface"
              >
                Análisis privado y seguro
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Protección digital en Perú
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar ventana"
            onClick={onClose}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <ul className="space-y-3 text-[13px] leading-[18px] text-on-surface-variant">
          <li className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-tertiary text-[18px] shrink-0 mt-0.5">
              lock
            </span>
            <span>
              Tus capturas, mensajes y audios se procesan únicamente para evaluar señales de estafa y no se publican ni comparten con terceros.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">
              history
            </span>
            <span>
              Tu historial de verificaciones se guarda localmente en este navegador para que puedas consultarlo o eliminarlo cuando quieras.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">
              account_balance
            </span>
            <span>
              Ante cualquier duda sobre un pago por Yape, Plin o transferencia, confirma siempre tu saldo ingresando directamente a la app oficial de tu banco.
            </span>
          </li>
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-xl bg-primary-container hover:bg-primary text-on-primary font-display text-[14px] font-semibold transition-colors"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
