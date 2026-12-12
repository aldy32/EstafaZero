import type {AnalysisResult, ScamGuideItem} from '../types';

export const INITIAL_HISTORY: AnalysisResult[] = [
  {
    id: 'seed-yape-450',
    evidenceType: 'yape',
    title: 'Comprobante Yape S/ 450.00',
    timestampLabel: 'Hoy, 14:32',
    createdAt: Date.now() - 2 * 60 * 60 * 1000,
    riskScore: 84,
    riskLevel: 'high',
    backendRiskLevel: 'HIGH',
    fraudType: 'Falso comprobante de transferencia Yape',
    verdictLabel: 'Riesgo alto · Probable estafa',
    summary:
      'Este mensaje o comprobante presenta múltiples indicios de falsificación. No entregues productos ni devuelvas dinero.',
    findings: [
      {
        title: 'Tipografía alterada en el monto de Yape',
        description:
          'El grosor y espaciado de los dígitos no corresponde a la app oficial.',
        severity: 'high',
      },
      {
        title: 'Número de operación no coincide con el formato oficial',
        description:
          'La secuencia numérica presenta una longitud inválida para transferencias recientes.',
        severity: 'high',
      },
      {
        title: 'Patrón de urgencia típico de estafa',
        description:
          'El remitente presiona para confirmar la entrega inmediata sin esperar verificación.',
        severity: 'medium',
      },
    ],
    protectionSteps: [
      'No realices ninguna transferencia ni devolución',
      'Verifica tu saldo directamente en tu app bancaria',
      'Bloquea y reporta el contacto en WhatsApp',
    ],
    officialSources: [
      {
        entity: 'Yape Oficial (BCP)',
        url: 'https://www.yape.com.pe',
        note: 'Verifica tus movimientos únicamente dentro de la aplicación oficial de Yape o Banca Móvil BCP.',
      },
    ],
    limitations: [
      'El análisis visual detecta alteraciones gráficas, pero no consulta saldos bancarios en tiempo real.',
    ],
    paymentVerified: false,
    whatsappAlert:
      '⚠️ *ALERTA DE ESTAFA (EstafaZero)*\n\nSe detectó un comprobante con *Riesgo alto*:\n• Tipografía alterada en el monto de Yape\n• Número de operación inválido\n• Patrón de urgencia típico de estafa\n\nNo realices entregas ni devoluciones sin verificar tu saldo directamente en tu app bancaria.',
    previewMeta: 'Captura Yape/Plin',
  },
  {
    id: 'seed-sms-bcp',
    evidenceType: 'mensaje',
    title: 'SMS: Enlace verificación BCP',
    timestampLabel: 'Ayer, 19:15',
    createdAt: Date.now() - 24 * 60 * 60 * 1000,
    riskScore: 96,
    riskLevel: 'high',
    backendRiskLevel: 'CRITICAL',
    fraudType: 'Smishing bancario (suplantación BCP)',
    verdictLabel: 'Riesgo crítico · Alerta de estafa',
    summary:
      'El mensaje suplanta la identidad de una entidad bancaria peruana mediante un enlace acortado externo para robar credenciales.',
    findings: [
      {
        title: 'Dominio fraudulento no perteneciente a BCP',
        description:
          'El enlace redirige a un dominio externo y acortado distinto a viabcp.com.',
        severity: 'high',
      },
      {
        title: 'Amenaza de bloqueo inmediato de cuenta',
        description:
          'Utiliza miedo y urgencia falsa ("tienes 2 horas") para forzar el clic sin pensar.',
        severity: 'high',
      },
      {
        title: 'Solicitud indebida de validación por enlace SMS',
        description:
          'Los bancos en Perú nunca envían links por SMS para validar tu clave o token digital.',
        severity: 'high',
      },
    ],
    protectionSteps: [
      'No abras el enlace ni ingreses tu tarjeta o clave web',
      'Elimina el SMS y bloquea el número remitente',
      'Si ya ingresaste datos, llama de inmediato a tu banco para bloquear tus tarjetas',
    ],
    officialSources: [
      {
        entity: 'Banco de Crédito del Perú (BCP)',
        url: 'https://www.viabcp.com',
        note: 'Canal web oficial. El BCP nunca solicita claves ni desbloqueos mediante enlaces enviados por SMS.',
      },
      {
        entity: 'SBS Perú - Alertas de Fraude',
        url: 'https://www.sbs.gob.pe',
        note: 'Superintendencia de Banca, Seguros y AFP del Perú.',
      },
    ],
    limitations: [
      'Evaluación preventiva basada en patrones lingüísticos y reputación del enlace.',
    ],
    paymentVerified: null,
    whatsappAlert:
      '⚠️ *ALERTA DE PHISHING (EstafaZero)*\n\nSe detectó un SMS falso suplantando al BCP (*Riesgo crítico*). Los bancos nunca envían enlaces por SMS para desbloquear cuentas. No hagas clic.',
    extractedText:
      'BCP Alerta: Tu cuenta fue restringida por seguridad. Valida tu identidad en las próximas 2 horas aquí: http://bit.ly/bcp-valida-pe',
    previewMeta: 'Mensaje · SMS',
  },
  {
    id: 'seed-url-serpost',
    evidenceType: 'enlace',
    title: 'Enlace sospechoso de paquetería',
    timestampLabel: '14 Oct, 16:40',
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
    riskScore: 58,
    riskLevel: 'suspicious',
    backendRiskLevel: 'MEDIUM',
    fraudType: 'Phishing de envío postal / aduanas',
    verdictLabel: 'Sospechoso · Riesgo medio',
    summary:
      'El enlace utiliza un dominio no oficial que imita notificaciones de entrega de paquetes para solicitar pagos mínimos o datos de tarjeta.',
    findings: [
      {
        title: 'Dominio distinto al portal oficial de Serpost',
        description:
          'La dirección web no termina en serpost.com.pe y usa una extensión genérica.',
        severity: 'medium',
      },
      {
        title: 'Pretexto habitual de paquete retenido',
        description:
          'Suele pedir un pago pequeño por reprogramación para capturar los datos de tu tarjeta.',
        severity: 'medium',
      },
    ],
    protectionSteps: [
      'No ingreses datos de tarjeta ni direcciones personales en ese enlace',
      'Consulta el estado de tu envío directamente en serpost.com.pe con tu código de seguimiento',
      'Bloquea el remitente si recibiste el enlace sin haber pedido ningún paquete',
    ],
    officialSources: [
      {
        entity: 'Serpost Perú',
        url: 'https://www.serpost.com.pe',
        note: 'Portal oficial para rastreo de envíos postales en el Perú.',
      },
    ],
    limitations: [
      'El contenido dinámico de la página destino puede variar según la ubicación o dispositivo.',
    ],
    paymentVerified: null,
    whatsappAlert:
      '⚠️ *AVISO PREVENTIVO (EstafaZero)*\n\nCuidado con enlaces falsos de paquetes retenidos (*Sospechoso*). Verifica tus envíos únicamente en serpost.com.pe.',
    extractedText: 'https://serpost-entrega-pe.info/reprogramar',
    previewMeta: 'Enlace · https://serpost-entrega-pe.info/reprogramar',
  },
  {
    id: 'seed-plin-85',
    evidenceType: 'yape',
    title: 'Comprobante Plin S/ 85.00',
    timestampLabel: '12 Oct, 10:05',
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
    riskScore: 15,
    riskLevel: 'safe',
    backendRiskLevel: 'LOW',
    fraudType: 'Sin indicios evidentes de alteración',
    verdictLabel: 'Riesgo bajo',
    summary:
      'El comprobante Plin mantiene coherencia visual, tipografía oficial y estructura consistente. Recuerda confirmar siempre el abono en tu app.',
    findings: [
      {
        title: 'Tipografía y jerarquía visual consistentes',
        description:
          'Los montos, fecha y nombre del destinatario respetan la proporción oficial de Plin.',
        severity: 'low',
      },
      {
        title: 'Sin signos evidentes de edición o montaje',
        description:
          'No se observan parches de color, bordes pixelados ni superposición de texto.',
        severity: 'low',
      },
    ],
    protectionSteps: [
      'Confirma igualmente que los S/ 85.00 figuren en los movimientos de tu banco',
      'Conserva el código de operación para tu control de ventas',
    ],
    officialSources: [
      {
        entity: 'Plin Perú',
        url: 'https://plin.pe',
        note: 'Verifica siempre la recepción del dinero directamente en tu billetera o app bancaria.',
      },
    ],
    limitations: [
      'Una captura consistente no garantiza el abono hasta que lo compruebes en tu cuenta.',
    ],
    paymentVerified: false,
    whatsappAlert:
      '✅ *VERIFICACIÓN (EstafaZero)*\n\nComprobante Plin S/ 85.00 sin señales visuales de alteración (*Riesgo bajo*). Confirma siempre el movimiento en tu app bancaria.',
    previewMeta: 'Captura Yape/Plin',
  },
];

export const SCAM_GUIDE_ITEMS: ScamGuideItem[] = [
  {
    id: 'fake-yape-plin',
    title: 'Falso comprobante Yape/Plin',
    badge: 'Muy frecuente',
    badgeVariant: 'error',
    icon: 'receipt_long',
    iconBgClass: 'bg-primary-fixed',
    iconTextClass: 'text-primary',
    description:
      'Capturas editadas o apps falsas que simulan un pago exitoso en segundos.',
    tips: [
      {prefix: 'Revisa la ', highlight: 'tipografía', suffix: ' y alineación del monto.'},
      {
        prefix: 'Verifica el ',
        highlight: 'número de operación',
        suffix: ' y la hora exacta.',
      },
      {
        prefix: 'Confirma siempre tu ',
        highlight: 'saldo real',
        suffix: ' entrando a tu app.',
      },
    ],
    keywords:
      'yape plin comprobante falso tipografia numero operacion saldo real captura pago',
  },
  {
    id: 'phishing-bancos',
    title: 'SMS o enlaces falsos de bancos',
    badge: 'Phishing',
    badgeVariant: 'secondary',
    icon: 'link',
    iconBgClass: 'bg-secondary-container',
    iconTextClass: 'text-primary',
    description:
      'Mensajes alarmantes suplantando a BCP, Interbank, BBVA o Serpost con links falsos.',
    tips: [
      {
        prefix: 'Los bancos ',
        highlight: 'nunca envían enlaces',
        suffix: ' para validar claves.',
      },
      {
        prefix: 'Desconfía de ',
        highlight: 'dominios acortados',
        suffix: ' o con extensiones raras.',
      },
      {
        prefix: 'Ingresa siempre desde la ',
        highlight: 'app oficial',
        suffix: ' o escribe la web tú mismo.',
      },
    ],
    keywords:
      'sms enlaces falsos bancos bcp interbank bbva scotiabank serpost phishing link url bono',
  },
  {
    id: 'suplantacion-whatsapp',
    title: 'Suplantación de familiares por WhatsApp',
    badge: 'Ingeniería social',
    badgeVariant: 'neutral',
    icon: 'sms',
    iconBgClass: 'bg-tertiary-fixed',
    iconTextClass: 'text-on-tertiary-fixed-variant',
    description:
      'Mensajes desde números desconocidos fingiendo ser un familiar en apuros que pide dinero urgente.',
    tips: [
      {
        prefix: 'Desconfía si escriben desde un ',
        highlight: 'número nuevo',
        suffix: ' por emergencia.',
      },
      {
        prefix: 'Corta y ',
        highlight: 'llama al número habitual',
        suffix: ' de tu familiar.',
      },
      {
        prefix: 'Acuerda una ',
        highlight: 'palabra clave familiar',
        suffix: ' para emergencias reales.',
      },
    ],
    keywords:
      'suplantacion whatsapp familiar dinero urgente llamada mensaje numero nuevo emergencia',
  },
];

export const SAMPLE_SUSPICIOUS_SMS =
  'BCP Alerta: Detectamos un movimiento inusual. Tu cuenta sera suspendida en 2 horas. Verifica tus datos aqui: http://bit.ly/bcp-seguridad-pe';