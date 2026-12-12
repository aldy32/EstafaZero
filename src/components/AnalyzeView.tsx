import {useEffect, useRef, useState} from 'react';
import {SAMPLE_SUSPICIOUS_SMS} from '../data/initialData';
import type {AnalyzePayload, EvidenceType, MessageChannel} from '../types';

interface AnalyzeViewProps {
  activeTab: EvidenceType;
  onTabChange: (tab: EvidenceType) => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onAnalyze: (payload: AnalyzePayload) => Promise<void>;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const SAMPLE_SUSPICIOUS_URL =
  'https://bcp-validacion-segura-pe.xyz/desbloqueo-yape';

const CHANNEL_OPTIONS: Array<{
  value: MessageChannel;
  label: string;
  icon: string;
}> = [
  {value: 'whatsapp', label: 'WhatsApp', icon: 'chat'},
  {value: 'sms', label: 'SMS', icon: 'sms'},
  {value: 'email', label: 'Correo', icon: 'mail'},
];

export function AnalyzeView({
  activeTab,
  onTabChange,
  isAnalyzing,
  errorMessage,
  onClearError,
  onAnalyze,
}: AnalyzeViewProps) {
  const [yapeFile, setYapeFile] = useState<File | null>(null);
  const [yapePreviewUrl, setYapePreviewUrl] = useState<string | null>(null);
  const [imageNote, setImageNote] = useState('');

  const [messageText, setMessageText] = useState('');
  const [messageChannel, setMessageChannel] =
    useState<MessageChannel>('whatsapp');

  const [urlInput, setUrlInput] = useState('');
  const [urlContext, setUrlContext] = useState('');

  const [localValidationError, setLocalValidationError] = useState<
    string | null
  >(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const yapeInputRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const urlRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!yapeFile) {
      setYapePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(yapeFile);
    setYapePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [yapeFile]);

  const displayedError = localValidationError || errorMessage;

  const handleTabSelect = (tab: EvidenceType) => {
    setLocalValidationError(null);
    onClearError();
    onTabChange(tab);
  };

  const handleImageSelected = (file: File | null | undefined) => {
    setLocalValidationError(null);
    onClearError();
    if (!file) return;
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
      setLocalValidationError(
        'Formato no soportado. Sube una imagen JPEG, PNG o WEBP.',
      );
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setLocalValidationError(
        'La imagen supera el límite máximo permitido de 5 MB.',
      );
      return;
    }
    setYapeFile(file);
  };

  const handlePasteToMessage = async () => {
    setLocalValidationError(null);
    onClearError();
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const clipText = await navigator.clipboard.readText();
        if (clipText) {
          setMessageText(clipText);
        }
      }
      messageRef.current?.focus();
    } catch {
      messageRef.current?.focus();
    }
  };

  const handlePasteToUrl = async () => {
    setLocalValidationError(null);
    onClearError();
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const clipText = await navigator.clipboard.readText();
        if (clipText) {
          setUrlInput(clipText.trim());
        }
      }
      urlRef.current?.focus();
    } catch {
      urlRef.current?.focus();
    }
  };

  const handleLoadSampleMessage = () => {
    setLocalValidationError(null);
    onClearError();
    setMessageChannel('sms');
    setMessageText(SAMPLE_SUSPICIOUS_SMS);
    messageRef.current?.focus();
  };

  const handleLoadSampleUrl = () => {
    setLocalValidationError(null);
    onClearError();
    setUrlInput(SAMPLE_SUSPICIOUS_URL);
    setUrlContext(
      'Me llegó por SMS diciendo que mi cuenta fue bloqueada y debo ingresar hoy.',
    );
    urlRef.current?.focus();
  };

  const handleSubmit = async () => {
    setLocalValidationError(null);
    onClearError();

    if (activeTab === 'yape') {
      if (!yapeFile) {
        setLocalValidationError(
          'Sube una captura de Yape o Plin antes de analizar.',
        );
        return;
      }
      await onAnalyze({
        evidenceType: 'yape',
        file: yapeFile,
        note: imageNote.trim() || undefined,
      });
    } else if (activeTab === 'mensaje') {
      const cleanText = messageText.trim();
      if (cleanText.length < 5) {
        setLocalValidationError(
          'Escribe o pega un mensaje de al menos 5 caracteres.',
        );
        messageRef.current?.focus();
        return;
      }
      if (cleanText.length > 4000) {
        setLocalValidationError(
          'El mensaje supera el máximo permitido de 4000 caracteres.',
        );
        return;
      }
      await onAnalyze({
        evidenceType: 'mensaje',
        text: cleanText,
        channel: messageChannel,
      });
    } else {
      const cleanUrl = urlInput.trim();
      if (cleanUrl.length < 4) {
        setLocalValidationError('Pega un enlace o URL válida para verificar.');
        urlRef.current?.focus();
        return;
      }
      if (cleanUrl.length > 2048) {
        setLocalValidationError(
          'El enlace supera el máximo permitido de 2048 caracteres.',
        );
        return;
      }
      await onAnalyze({
        evidenceType: 'enlace',
        url: cleanUrl,
        context: urlContext.trim() || undefined,
      });
    }
  };

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 md:px-6 pt-6 pb-28 md:pb-12 flex flex-col">
      {/* Hero / Header Section */}
      <section className="mb-6 text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed/60 text-on-primary-fixed-variant font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold mb-3">
          <span className="material-symbols-outlined text-[14px]">security</span>
          <span>Protección digital en Perú</span>
        </div>
        <h1
          className="font-display text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] tracking-[-0.02em] font-bold text-on-surface mb-2"
          style={{textWrap: 'balance'}}
        >
          Verifica antes de confiar
        </h1>
        <p className="text-[16px] leading-[24px] text-on-surface-variant">
          Sube una captura, mensaje o enlace sospechoso y lo analizamos al
          instante
        </p>
      </section>

      {/* Evidence Type Selector (3 Large Card/Segment Tabs) */}
      <section aria-label="Tipo de evidencia" className="mb-5">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="tablist">
          {/* Tab 1: Captura Yape/Plin */}
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'yape'}
            onClick={() => handleTabSelect('yape')}
            className={`flex flex-col items-center justify-center text-center p-3.5 sm:p-4 rounded-xl border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
              activeTab === 'yape'
                ? 'bg-surface-container-lowest border-primary-container shadow-sm'
                : 'bg-surface-container-low border-transparent hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                activeTab === 'yape'
                  ? 'bg-primary-fixed text-primary'
                  : 'bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                receipt_long
              </span>
            </div>
            <span
              className={`font-display text-[13px] leading-tight font-semibold ${
                activeTab === 'yape' ? 'text-primary' : ''
              }`}
            >
              Captura Yape/Plin
            </span>
          </button>

          {/* Tab 2: Mensaje / SMS */}
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mensaje'}
            onClick={() => handleTabSelect('mensaje')}
            className={`flex flex-col items-center justify-center text-center p-3.5 sm:p-4 rounded-xl border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
              activeTab === 'mensaje'
                ? 'bg-surface-container-lowest border-primary-container shadow-sm'
                : 'bg-surface-container-low border-transparent hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                activeTab === 'mensaje'
                  ? 'bg-primary-fixed text-primary'
                  : 'bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">sms</span>
            </div>
            <span
              className={`font-display text-[13px] leading-tight font-semibold ${
                activeTab === 'mensaje' ? 'text-primary' : ''
              }`}
            >
              Mensaje / SMS
            </span>
          </button>

          {/* Tab 3: Enlace / Link */}
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'enlace'}
            onClick={() => handleTabSelect('enlace')}
            className={`flex flex-col items-center justify-center text-center p-3.5 sm:p-4 rounded-xl border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
              activeTab === 'enlace'
                ? 'bg-surface-container-lowest border-primary-container shadow-sm'
                : 'bg-surface-container-low border-transparent hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                activeTab === 'enlace'
                  ? 'bg-primary-fixed text-primary'
                  : 'bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">link</span>
            </div>
            <span
              className={`font-display text-[13px] leading-tight font-semibold ${
                activeTab === 'enlace' ? 'text-primary' : ''
              }`}
            >
              Enlace / Link
            </span>
          </button>
        </div>
      </section>

      {/* Upload / Input Card */}
      <section className="bg-surface-container-lowest rounded-xl p-4 sm:p-6 shadow-sm border border-outline-variant/40 mb-6">
        {/* Panel 1: Captura Yape/Plin */}
        {activeTab === 'yape' && (
          <div>
            <label
              htmlFor="file-upload-yape"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
                handleImageSelected(e.dataTransfer.files?.[0]);
              }}
              className={`flex flex-col items-center justify-center w-full min-h-[210px] rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer p-6 text-center group ${
                isDraggingOver
                  ? 'border-primary-container bg-primary-fixed/25'
                  : 'border-outline-variant bg-surface-container-low/60 hover:bg-primary-fixed/20 hover:border-primary-container'
              }`}
            >
              {yapePreviewUrl ? (
                <div className="flex flex-col items-center gap-3 w-full">
                  <img
                    src={yapePreviewUrl}
                    alt="Vista previa del comprobante cargado"
                    referrerPolicy="no-referrer"
                    className="max-h-48 w-auto rounded-lg object-contain border border-outline-variant/40 shadow-sm"
                  />
                  <p className="font-display text-[13px] font-semibold text-primary">
                    Toca para cambiar de captura
                  </p>
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-[28px]">
                      add_photo_alternate
                    </span>
                  </div>
                  <p className="font-display text-[15px] leading-[20px] font-semibold text-on-surface mb-1">
                    Toca para subir captura de Yape o Plin
                  </p>
                  <p className="text-[12px] leading-[16px] text-on-surface-variant">
                    JPEG, PNG o WEBP (máx. 5 MB)
                  </p>
                </>
              )}
              <input
                ref={yapeInputRef}
                id="file-upload-yape"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleImageSelected(e.target.files?.[0])}
              />
            </label>

            {yapeFile && (
              <div className="mt-3 flex items-center justify-between bg-surface-container-low px-4 py-3 rounded-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    image
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] leading-[20px] text-on-surface truncate font-medium">
                      {yapeFile.name}
                    </p>
                    <p className="text-[12px] text-on-surface-variant tabular-nums">
                      {(yapeFile.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Eliminar archivo"
                  onClick={() => {
                    setYapeFile(null);
                    if (yapeInputRef.current) yapeInputRef.current.value = '';
                  }}
                  className="text-on-surface-variant hover:text-error p-2 rounded-lg transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    close
                  </span>
                </button>
              </div>
            )}

            <div className="mt-4">
              <label
                htmlFor="input-image-note"
                className="block font-display text-[12px] leading-[16px] font-semibold text-on-surface-variant mb-1.5"
              >
                Nota adicional (opcional)
              </label>
              <input
                id="input-image-note"
                type="text"
                maxLength={1000}
                value={imageNote}
                onChange={(e) => setImageNote(e.target.value)}
                placeholder="Ej. Un cliente me envió esta captura pero no me llega la notificación"
                className="w-full rounded-xl border border-outline-variant bg-surface-container-low/50 px-4 py-2.5 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 focus:bg-surface-container-lowest focus:outline-none transition-all"
              />
            </div>
          </div>
        )}

        {/* Panel 2: Mensaje / SMS */}
        {activeTab === 'mensaje' && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-display text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                ¿Por dónde lo recibiste?
              </span>
              <div className="flex items-center gap-1.5">
                {CHANNEL_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMessageChannel(opt.value)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-display text-[11px] font-semibold transition-colors ${
                      messageChannel === opt.value
                        ? 'bg-primary-fixed text-primary'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {opt.icon}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="input-mensaje"
                className="block font-display text-[13px] leading-[18px] font-semibold text-on-surface"
              >
                Pega el mensaje sospechoso
              </label>
              <button
                type="button"
                onClick={handleLoadSampleMessage}
                className="text-[12px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                Probar ejemplo
              </button>
            </div>
            <div className="relative">
              <textarea
                ref={messageRef}
                id="input-mensaje"
                rows={5}
                maxLength={4000}
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  if (localValidationError) setLocalValidationError(null);
                  if (errorMessage) onClearError();
                }}
                placeholder="Pega aquí el mensaje de WhatsApp, SMS o correo sospechoso que recibiste..."
                className="w-full rounded-xl border border-outline-variant bg-surface-container-low/50 p-4 pb-12 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 focus:bg-surface-container-lowest focus:outline-none transition-all resize-none"
              />
              <button
                type="button"
                onClick={handlePasteToMessage}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold hover:bg-primary-fixed hover:text-primary transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[15px]">
                  content_paste
                </span>
                <span>Pegar del portapapeles</span>
              </button>
            </div>
          </div>
        )}

        {/* Panel 3: Enlace / Link */}
        {activeTab === 'enlace' && (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="input-url"
                  className="block font-display text-[13px] leading-[18px] font-semibold text-on-surface"
                >
                  Pega el enlace (URL) que quieres verificar
                </label>
                <button
                  type="button"
                  onClick={handleLoadSampleUrl}
                  className="text-[12px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
                >
                  Probar ejemplo
                </button>
              </div>
              <div className="relative">
                <input
                  ref={urlRef}
                  id="input-url"
                  type="url"
                  maxLength={2048}
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (localValidationError) setLocalValidationError(null);
                    if (errorMessage) onClearError();
                  }}
                  placeholder="https://ejemplo-sospechoso.com/verificar"
                  className="w-full rounded-xl border border-outline-variant bg-surface-container-low/50 pl-4 pr-28 py-3.5 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 focus:bg-surface-container-lowest focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={handlePasteToUrl}
                  className="absolute top-1/2 -translate-y-1/2 right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-display text-[11px] leading-[14px] tracking-[0.04em] font-bold hover:bg-primary-fixed hover:text-primary transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    content_paste
                  </span>
                  <span>Pegar</span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="input-url-context"
                className="block font-display text-[12px] leading-[16px] font-semibold text-on-surface-variant mb-1.5"
              >
                Contexto adicional (opcional)
              </label>
              <textarea
                id="input-url-context"
                rows={3}
                maxLength={1000}
                value={urlContext}
                onChange={(e) => setUrlContext(e.target.value)}
                placeholder="Ej. Me llegó en un SMS supuestamente de Serpost o del BCP pidiendo confirmar mis datos"
                className="w-full rounded-xl border border-outline-variant bg-surface-container-low/50 p-3.5 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 focus:bg-surface-container-lowest focus:outline-none transition-all resize-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* Error / Validation Alert */}
      {displayedError && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-xl bg-error-container text-on-error-container px-4 py-3 text-[13px] leading-[18px]"
        >
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined material-symbols-filled text-[20px] shrink-0 mt-0.5">
              error
            </span>
            <p className="font-medium">{displayedError}</p>
          </div>
          <button
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => {
              setLocalValidationError(null);
              onClearError();
            }}
            className="p-1 rounded-lg hover:bg-black/5 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* Primary CTA & Privacy Note */}
      <section className="flex flex-col items-center">
        <button
          type="button"
          disabled={isAnalyzing}
          onClick={handleSubmit}
          className="w-full h-14 rounded-xl bg-primary-container hover:bg-primary disabled:opacity-75 disabled:cursor-wait text-on-primary font-display text-[15px] leading-[20px] tracking-[0.01em] font-semibold shadow-lg shadow-primary-container/25 flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:ring-offset-2"
        >
          {isAnalyzing ? (
            <>
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analizando evidencia con IA...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[22px]">
                fact_check
              </span>
              <span>Analizar riesgo</span>
            </>
          )}
        </button>

        <div className="mt-3.5 flex items-center justify-center gap-1.5 text-on-surface-variant">
          <span className="material-symbols-outlined text-[15px]">lock</span>
          <p className="text-[12px] leading-[16px]">
            Tus archivos se analizan de forma privada
          </p>
        </div>
      </section>
    </main>
  );
}