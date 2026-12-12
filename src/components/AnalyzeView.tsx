import {useEffect, useRef, useState} from 'react';
import {SAMPLE_SUSPICIOUS_SMS} from '../data/initialData';
import type {EvidenceType} from '../types';

interface AnalyzeViewProps {
  activeTab: EvidenceType;
  onTabChange: (tab: EvidenceType) => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onClearError: () => void;
  onAnalyze: (payload: {
    evidenceType: EvidenceType;
    text?: string;
    file?: File;
  }) => Promise<void>;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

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
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [localValidationError, setLocalValidationError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const yapeInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!yapeFile) {
      setYapePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(yapeFile);
    setYapePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [yapeFile]);

  useEffect(() => {
    if (!audioFile) {
      setAudioPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(audioFile);
    setAudioPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audioFile]);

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
    if (!file.type.startsWith('image/')) {
      setLocalValidationError('Por favor selecciona una imagen válida (PNG, JPG o JPEG).');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setLocalValidationError('La imagen supera el límite de 10 MB.');
      return;
    }
    setYapeFile(file);
  };

  const handleAudioSelected = (file: File | null | undefined) => {
    setLocalValidationError(null);
    onClearError();
    if (!file) return;
    const isAudioMime = file.type.startsWith('audio/');
    const hasAudioExt = /\.(ogg|mp3|m4a|wav|opus|aac|webm)$/i.test(file.name);
    if (!isAudioMime && !hasAudioExt) {
      setLocalValidationError('Por favor selecciona un archivo de audio (OGG, MP3, M4A o WAV).');
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setLocalValidationError('El audio supera el límite de 15 MB.');
      return;
    }
    setAudioFile(file);
  };

  const handlePasteClipboard = async () => {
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

  const handleLoadSampleMessage = () => {
    setLocalValidationError(null);
    onClearError();
    setMessageText(SAMPLE_SUSPICIOUS_SMS);
    messageRef.current?.focus();
  };

  const handleSubmit = async () => {
    setLocalValidationError(null);
    onClearError();

    if (activeTab === 'yape') {
      if (!yapeFile) {
        setLocalValidationError('Sube una captura de Yape o Plin antes de analizar.');
        return;
      }
      await onAnalyze({evidenceType: 'yape', file: yapeFile});
    } else if (activeTab === 'mensaje') {
      if (!messageText.trim()) {
        setLocalValidationError('Pega un mensaje de texto, SMS o enlace sospechoso.');
        messageRef.current?.focus();
        return;
      }
      await onAnalyze({evidenceType: 'mensaje', text: messageText.trim()});
    } else {
      if (!audioFile) {
        setLocalValidationError('Sube un audio o nota de voz de WhatsApp antes de analizar.');
        return;
      }
      await onAnalyze({evidenceType: 'audio', file: audioFile});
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
          Sube una prueba sospechosa y la analizamos al instante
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

          {/* Tab 2: Mensaje/Link */}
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
              <span className="material-symbols-outlined text-[22px]">link</span>
            </div>
            <span
              className={`font-display text-[13px] leading-tight font-semibold ${
                activeTab === 'mensaje' ? 'text-primary' : ''
              }`}
            >
              Mensaje/Link
            </span>
          </button>

          {/* Tab 3: Audio de WhatsApp */}
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'audio'}
            onClick={() => handleTabSelect('audio')}
            className={`flex flex-col items-center justify-center text-center p-3.5 sm:p-4 rounded-xl border-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
              activeTab === 'audio'
                ? 'bg-surface-container-lowest border-primary-container shadow-sm'
                : 'bg-surface-container-low border-transparent hover:bg-surface-container text-on-surface-variant'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                activeTab === 'audio'
                  ? 'bg-primary-fixed text-primary'
                  : 'bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                graphic_eq
              </span>
            </div>
            <span
              className={`font-display text-[13px] leading-tight font-semibold ${
                activeTab === 'audio' ? 'text-primary' : ''
              }`}
            >
              Audio de WhatsApp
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
                    PNG, JPG o JPEG (máx. 10 MB)
                  </p>
                </>
              )}
              <input
                ref={yapeInputRef}
                id="file-upload-yape"
                type="file"
                accept="image/png, image/jpeg, image/jpg, image/webp"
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
          </div>
        )}

        {/* Panel 2: Mensaje/Link */}
        {activeTab === 'mensaje' && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="input-mensaje"
                className="block font-display text-[13px] leading-[18px] font-semibold text-on-surface"
              >
                Pega el mensaje de texto, SMS o enlace sospechoso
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
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  if (localValidationError) setLocalValidationError(null);
                  if (errorMessage) onClearError();
                }}
                placeholder="Pega aquí el mensaje sospechoso (SMS, WhatsApp) o el enlace (URL) que recibiste..."
                className="w-full rounded-xl border border-outline-variant bg-surface-container-low/50 p-4 pb-12 text-[14px] leading-[20px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-primary-container/20 focus:bg-surface-container-lowest focus:outline-none transition-all resize-none"
              />
              <button
                type="button"
                onClick={handlePasteClipboard}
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

        {/* Panel 3: Audio de WhatsApp */}
        {activeTab === 'audio' && (
          <div>
            <label
              htmlFor="file-upload-audio"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
                handleAudioSelected(e.dataTransfer.files?.[0]);
              }}
              className={`flex flex-col items-center justify-center w-full min-h-[210px] rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer p-6 text-center group ${
                isDraggingOver
                  ? 'border-primary-container bg-primary-fixed/25'
                  : 'border-outline-variant bg-surface-container-low/60 hover:bg-primary-fixed/20 hover:border-primary-container'
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[28px]">
                  audio_file
                </span>
              </div>
              <p className="font-display text-[15px] leading-[20px] font-semibold text-on-surface mb-1">
                Toca para subir audio o nota de voz de WhatsApp
              </p>
              <p className="text-[12px] leading-[16px] text-on-surface-variant">
                MP3, OGG, M4A o WAV (máx. 15 MB)
              </p>
              <input
                ref={audioInputRef}
                id="file-upload-audio"
                type="file"
                accept="audio/*,.ogg,.opus,.m4a,.mp3,.wav"
                className="hidden"
                onChange={(e) => handleAudioSelected(e.target.files?.[0])}
              />
            </label>

            {audioFile && (
              <div className="mt-3 flex flex-col gap-2.5 bg-surface-container-low px-4 py-3 rounded-xl">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="material-symbols-outlined text-primary text-[22px]">
                      mic
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] leading-[20px] text-on-surface truncate font-medium">
                        {audioFile.name}
                      </p>
                      <p className="text-[12px] text-on-surface-variant tabular-nums">
                        {(audioFile.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Eliminar audio"
                    onClick={() => {
                      setAudioFile(null);
                      if (audioInputRef.current) audioInputRef.current.value = '';
                    }}
                    className="text-on-surface-variant hover:text-error p-2 rounded-lg transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      close
                    </span>
                  </button>
                </div>
                {audioPreviewUrl && (
                  <audio controls src={audioPreviewUrl} className="w-full h-10" />
                )}
              </div>
            )}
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
              <span>Analizando evidencia...</span>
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
