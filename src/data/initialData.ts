import type {AnalysisResult, ScamGuideItem} from '../types';

export const INITIAL_HISTORY: AnalysisResult[] = [
  {
    id: 'seed-yape-450',
    evidenceType: 'yape',
    title: 'Comprobante Yape S/ 450.00',
    timestampLabel: 'Hoy, 14:32',
    createdAt: Date.now() - 2 * 60 * 60 * 1000,
    riskScore: 87,
    riskLevel: 'high',
    verdictLabel: 'Alto riesgo',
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
    whatsappAlert:
      '⚠️ *ALERTA DE ESTAFA (Estafa Zero)*\n\nSe detectó un comprobante con *Alto riesgo (87%)*:\n• Tipografía alterada en el monto de Yape\n• Número de operación inválido\n• Patrón de urgencia típico de estafa\n\nNo realices entregas ni devoluciones sin verificar tu saldo directamente en tu app bancaria.',
    previewMeta: 'Captura Yape/Plin',
  },
  {
    id: 'seed-sms-bcp',
    evidenceType: 'mensaje',
    title: 'SMS: Enlace verificación BCP',
    timestampLabel: 'Ayer, 19:15',
    createdAt: Date.now() - 24 * 60 * 60 * 1000,
    riskScore: 92,
    riskLevel: 'high',
    verdictLabel: 'Alto riesgo',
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
    whatsappAlert:
      '⚠️ *ALERTA DE PHISHING (Estafa Zero)*\n\nSe detectó un SMS falso suplantando al BCP (*Alto riesgo 92%*). Los bancos nunca envían enlaces por SMS para desbloquear cuentas. No hagas clic.',
    extractedText:
      'BCP Alerta: Tu cuenta fue restringida por seguridad. Valida tu identidad en las próximas 2 horas aquí: http://bit.ly/bcp-valida-pe',
    previewMeta: 'Mensaje/Link',
  },
  {
    id: 'seed-audio-familiar',
    evidenceType: 'audio',
    title: 'Nota de voz: Supuesto familiar',
    timestampLabel: '14 Oct, 16:40',
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
    riskScore: 58,
    riskLevel: 'suspicious',
    verdictLabel: 'Sospechoso',
    summary:
      'La nota de voz presenta señales de ingeniería social desde un número desconocido pidiendo dinero con urgencia. Confirma por otra vía.',
    findings: [
      {
        title: 'Pedido urgente de transferencia desde número nuevo',
        description:
          'Alega haber cambiado de celular o estar en una emergencia sin permitir llamada directa.',
        severity: 'medium',
      },
      {
        title: 'Audio breve con ruido de fondo y cortes abruptos',
        description:
          'Formato habitual en notas reenviadas o manipuladas para evitar que reconozcas la voz real.',
        severity: 'medium',
      },
    ],
    protectionSteps: [
      'Corta la conversación y llama al número habitual de tu familiar',
      'No yapees ni transfieras dinero a cuentas de terceros desconocidos',
      'Pide una videollamada o usa una palabra clave familiar',
    ],
    whatsappAlert:
      '⚠️ *AVISO PREVENTIVO (Estafa Zero)*\n\nCuidado con audios de supuestos familiares desde números nuevos pidiendo dinero urgente (*58% Sospechoso*). Llama siempre a su número anterior antes de transferir.',
    extractedText:
      'Hola primo, cambié de número porque se me malogró el celular, porfa yapéame 300 soles al número de mi amigo que estoy en una emergencia y luego te devuelvo.',
    previewMeta: 'Audio de WhatsApp',
  },
  {
    id: 'seed-plin-85',
    evidenceType: 'yape',
    title: 'Comprobante Plin S/ 85.00',
    timestampLabel: '12 Oct, 10:05',
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
    riskScore: 8,
    riskLevel: 'safe',
    verdictLabel: 'Seguro',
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
    whatsappAlert:
      '✅ *VERIFICACIÓN (Estafa Zero)*\n\nComprobante Plin S/ 85.00 sin señales visuales de alteración (*8% Seguro*). Confirma siempre el movimiento en tu app bancaria.',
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
    icon: 'sms',
    iconBgClass: 'bg-secondary-container',
    iconTextClass: 'text-primary',
    description:
      'Mensajes alarmantes suplantando a BCP, Interbank o BBVA sobre cuentas bloqueadas.',
    tips: [
      {
        prefix: 'Los bancos ',
        highlight: 'nunca envían enlaces',
        suffix: ' para validar claves.',
      },
      {
        prefix: 'Desconfía de ',
        highlight: 'dominios acortados',
        suffix: ' o con errores de ortografía.',
      },
      {
        prefix: 'Ingresa siempre desde la ',
        highlight: 'app oficial',
        suffix: ' del banco.',
      },
    ],
    keywords:
      'sms enlaces falsos bancos bcp interbank bbva scotiabank phishing link url bono',
  },
  {
    id: 'audio-whatsapp',
    title: 'Suplantación por audio o WhatsApp',
    badge: 'Ingeniería social',
    badgeVariant: 'neutral',
    icon: 'graphic_eq',
    iconBgClass: 'bg-tertiary-fixed',
    iconTextClass: 'text-on-tertiary-fixed-variant',
    description:
      'Audios clonados o mensajes de supuestos familiares pidiendo dinero urgente.',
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
      'suplantacion audio whatsapp clonado familiar dinero urgente llamada voz nota',
  },
];

export const SAMPLE_SUSPICIOUS_SMS =
  'BCP Alerta: Detectamos un movimiento inusual. Tu cuenta sera suspendida en 2 horas. Verifica tus datos aqui: http://bit.ly/bcp-seguridad-pe';
