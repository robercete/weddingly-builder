import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

export type GuestLanguage = 'en' | 'es';

export const guestCopy = {
  en: {
    language: 'Invitation language',
    loading: 'Loading...',
    errorTitle: 'Oops!',
    notFound: 'Wedding site not found',
    notPublished: 'This wedding site is not published yet',
    loadError: 'Failed to load wedding site',
    incorrectPassword: 'Incorrect password',
    passwordVerificationFailed: 'Failed to verify password',
    dear: 'Dear',
    invitationHeading: 'We warmly invite you to our wedding!',
    coupleLogoAlt: 'Intertwined wedding rings with Cris and Roberto’s names',
    openInvitation: 'Open Invitation',
    openHint: 'Click to view the wedding details',
    invitedToWedding: 'We warmly invite you to our wedding',
    whenWhere: 'When & Where',
    ourStory: 'Our Story',
    ourGallery: 'Our Gallery',
    giftRegistry: 'Gift Registry',
    forTravelers: 'For travelers',
    travelGuideLink: 'Explore Puebla and Mexico',
    backToInvitation: 'Back to the invitation',
    guideNoContent: 'The travel guide is not available yet.',
    downloadGuidePdf: 'Download PDF',
    generatingGuidePdf: 'Preparing PDF...',
    guidePdfDownloadSuccess: 'The travel guide PDF has been downloaded.',
    guidePdfDownloadError: 'Could not generate the travel guide PDF.',
    galleryImage: 'Gallery image',
    close: 'Close',
    fullSize: 'Full size',
    rsvp: 'RSVP',
    fullName: 'Full Name',
    yourFullName: 'Your full name',
    firstName: 'First name',
    firstSurname: 'First surname',
    findGuest: 'Find my invitation',
    findingGuest: 'Searching...',
    guestNotFound:
      'We could not find your invitation. Please check your name and try again, or contact the couple.',
    guestNameAmbiguous:
      'We found more than one invitation with that name. Please contact the couple.',
    guestFound: 'Invitation found',
    adults: 'Adults',
    children: 'Children',
    chooseNumber: 'Select a number',
    updateResponse: 'Your previous response is shown. You can update it below.',
    searchAgain: 'Search another name',
    emailOptional: 'Email (Optional)',
    invalidEmail: 'Invalid email',
    willAttend: 'Will you be attending?',
    required: 'This field is required',
    attendingYes: "Yes, I'll be there!",
    attendingNo: "Sorry, can't make it",
    selectAttendance: 'Select an option',
    selectAtLeastOneGuest:
      'Please select at least 1 guest (or choose that you cannot attend).',
    dietaryRestrictions: 'Dietary Restrictions (Optional)',
    dietaryPlaceholder: 'Any allergies or dietary needs?',
    messageForCouple: 'Message for the Couple (Optional)',
    messagePlaceholder: 'Share your warm wishes...',
    submitRsvp: 'Submit RSVP',
    submitting: 'Submitting...',
    rsvpSubmitSuccess: 'RSVP submitted successfully!',
    rsvpSubmitError: 'Failed to submit RSVP',
    dietarySaved: 'Allergies or dietary restrictions (optional)',
    thankYou: 'Thank You!',
    rsvpReceived:
      "We've received your RSVP. We can't wait to celebrate with you!",
    rsvpDeclinedReceived:
      "We've received your response. We're sorry you can't make it!",
    passwordProtected: 'Password Protected',
    passwordInstructions:
      'Please enter the password to view this wedding website',
    enterPassword: 'Enter password',
    enter: 'Enter',
    weddingMusic: 'Wedding Music',
    play: 'Play',
    pause: 'Pause',
    mute: 'Mute',
    unmute: 'Unmute',
    closePlayer: 'Close player',
    countdownLabel: 'Countdown to the wedding',
    countdownDays: 'Days',
    countdownHours: 'Hours',
    countdownMinutes: 'Minutes',
    countdownSeconds: 'Seconds',
    addToCalendar: 'Add to calendar',
    calendarDownloadError: 'Could not create the calendar event.',
    weddingCalendarTitle: 'Our wedding',
    weddingCalendarDescription: 'Wedding celebration',
    footerCredit: 'Created with care by',
  },
  es: {
    language: 'Idioma de la invitación',
    loading: 'Cargando...',
    errorTitle: '¡Vaya!',
    notFound: 'No se encontró la página de la boda',
    notPublished: 'Esta página de boda todavía no está publicada',
    loadError: 'No se pudo cargar la invitación',
    incorrectPassword: 'Contraseña incorrecta',
    passwordVerificationFailed: 'No se pudo verificar la contraseña',
    dear: 'Querido/a',
    invitationHeading: 'Te invitamos con mucho cariño a nuestra boda',
    coupleLogoAlt: 'Alianzas entrelazadas con los nombres de Cris y Roberto',
    openInvitation: 'Abrir invitación',
    openHint: 'Pulsa para ver los detalles de la boda',
    invitedToWedding: 'Te invitamos con mucho cariño a nuestra boda',
    forTravelers: 'Para los viajeros',
    whenWhere: 'Cuándo y dónde',
    ourStory: 'Nuestra historia',
    ourGallery: 'Nuestra galería',
    giftRegistry: 'Mesa de regalos',
    travelGuideLink: 'Descubrir Puebla y México',
    backToInvitation: 'Volver a la invitación',
    guideNoContent: 'La guía de viaje todavía no está disponible.',
    downloadGuidePdf: 'Descargar PDF',
    generatingGuidePdf: 'Preparando PDF...',
    guidePdfDownloadSuccess: 'Se ha descargado el PDF de la guía de viaje.',
    guidePdfDownloadError: 'No se pudo generar el PDF de la guía de viaje.',
    galleryImage: 'Imagen de la galería',
    close: 'Cerrar',
    fullSize: 'Tamaño completo',
    rsvp: 'Confirmación de asistencia',
    fullName: 'Nombre completo',
    yourFullName: 'Tu nombre completo',
    firstName: 'Nombre',
    firstSurname: 'Primer apellido',
    findGuest: 'Buscar mi invitación',
    findingGuest: 'Buscando...',
    guestNotFound:
      'No encontramos tu invitación. Comprueba el nombre e inténtalo de nuevo o contacta con los novios.',
    guestNameAmbiguous:
      'Hemos encontrado más de una invitación con ese nombre. Contacta con los novios.',
    guestFound: 'Invitación encontrada',
    adults: 'Adultos',
    children: 'Niños',
    chooseNumber: 'Selecciona una cantidad',
    updateResponse:
      'Aquí aparece tu respuesta anterior. Puedes modificarla a continuación.',
    searchAgain: 'Buscar otro nombre',
    emailOptional: 'Correo electrónico (opcional)',
    invalidEmail: 'Correo electrónico no válido',
    willAttend: '¿Asistirás?',
    required: 'Este campo es obligatorio',
    attendingYes: '¡Sí, allí estaré!',
    attendingNo: 'Lo siento, no podré asistir',
    selectAttendance: 'Selecciona una opción',
    selectAtLeastOneGuest:
      'Selecciona al menos 1 asistente (o indica que no podrás asistir).',
    dietaryRestrictions: 'Restricciones alimentarias (opcional)',
    dietaryPlaceholder: '¿Alguna alergia o preferencia alimentaria?',
    messageForCouple: 'Mensaje para la pareja (opcional)',
    messagePlaceholder: 'Comparte tus buenos deseos...',
    submitRsvp: 'Enviar respuesta',
    submitting: 'Enviando...',
    rsvpSubmitSuccess: '¡Respuesta enviada correctamente!',
    rsvpSubmitError: 'No se pudo enviar la respuesta',
    dietarySaved: 'Alergias o restricciones alimentarias (opcional)',
    thankYou: '¡Muchas gracias!',
    rsvpReceived:
      'Hemos recibido tu respuesta. ¡Tenemos muchas ganas de celebrarlo contigo!',
    rsvpDeclinedReceived:
      'Hemos recibido tu respuesta. ¡Sentimos mucho que no puedas acompañarnos!',
    passwordProtected: 'Invitación protegida',
    passwordInstructions:
      'Introduce la contraseña para ver esta página de boda',
    enterPassword: 'Introduce la contraseña',
    enter: 'Entrar',
    weddingMusic: 'Música de la boda',
    play: 'Reproducir',
    pause: 'Pausar',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    closePlayer: 'Cerrar reproductor',
    countdownLabel: 'Cuenta atrás para la boda',
    countdownDays: 'Días',
    countdownHours: 'Horas',
    countdownMinutes: 'Minutos',
    countdownSeconds: 'Segundos',
    addToCalendar: 'Añadir al calendario',
    calendarDownloadError: 'No se pudo crear el evento de calendario.',
    weddingCalendarTitle: 'Nuestra boda',
    weddingCalendarDescription: 'Celebración de la boda',
    footerCredit: 'Creado con cariño por',
  },
} as const;

interface GuestLanguageContextValue {
  language: GuestLanguage;
  copy: (typeof guestCopy)[GuestLanguage];
}

const GuestLanguageContext = createContext<GuestLanguageContextValue>({
  language: 'es',
  copy: guestCopy.es,
});

export function GuestLanguageProvider({
  language,
  children,
}: {
  language: GuestLanguage;
  children: ReactNode;
}) {
  return (
    <GuestLanguageContext.Provider
      value={{ language, copy: guestCopy[language] }}
    >
      {children}
    </GuestLanguageContext.Provider>
  );
}

export function useGuestLanguage() {
  return useContext(GuestLanguageContext);
}
