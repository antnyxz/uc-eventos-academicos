export const EVENT_TYPES = ['Conferencia', 'Taller', 'Seminario'];

export const PARTICIPANT_ROLES = ['Estudiante', 'Docente'];

/**
 * Normaliza texto eliminando diacríticos y pasando a minúsculas para búsquedas tolerantes.
 */
export function normalizeText(text = '') {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Obtiene las inscripciones correspondientes a un evento específico.
 */
export function getEventEnrollments(eventId, enrollments = []) {
  return enrollments.filter((item) => String(item.eventId) === String(eventId));
}

/**
 * Cuenta la cantidad de participantes inscritos en un evento.
 */
export function getEnrolledCount(eventId, enrollments = []) {
  return getEventEnrollments(eventId, enrollments).length;
}

/**
 * Calcula los cupos disponibles asegurando que nunca sea un número negativo.
 */
export function calculateAvailableSeats(maxCapacity, enrolledCount = 0) {
  const max = Number(maxCapacity) || 0;
  const enrolled = Number(enrolledCount) || 0;
  return Math.max(0, max - enrolled);
}

/**
 * Devuelve un resumen visual y semántico de la ocupación de cupos de un evento.
 */
export function getCapacityStatus(maxCapacity, enrolledCount = 0) {
  const max = Math.max(0, Number(maxCapacity) || 0);
  const occupied = Math.max(0, Number(enrolledCount) || 0);
  const available = calculateAvailableSeats(max, occupied);
  const percentage = max > 0 ? Math.min(100, Math.round((occupied / max) * 100)) : 100;
  const isFull = available === 0;
  const isLow = !isFull && (available <= 2 || percentage >= 75);

  let label = `${available} ${available === 1 ? 'cupo disponible' : 'cupos disponibles'}`;
  let variant = 'success';

  if (isFull) {
    label = 'Cupo lleno';
    variant = 'danger';
  } else if (isLow) {
    variant = 'warning';
  }

  return {
    max,
    occupied,
    available,
    percentage,
    isFull,
    isLow,
    label,
    variant,
  };
}

/**
 * Verifica si un participante ya está inscrito en un evento dado.
 */
export function isParticipantEnrolled(eventId, participantId, enrollments = []) {
  return enrollments.some(
    (item) =>
      String(item.eventId) === String(eventId) &&
      String(item.participantId) === String(participantId)
  );
}

/**
 * Evalúa todas las reglas de negocio previas a una inscripción:
 * 1) Evento y participante válidos.
 * 2) El participante no debe estar inscrito dos veces en el mismo evento.
 * 3) Debe existir al menos 1 cupo disponible.
 */
export function canEnrollParticipant(event, participantId, enrollments = []) {
  if (!event || !event.id) {
    return { valid: false, reason: 'El evento seleccionado no es válido.' };
  }

  if (!participantId) {
    return { valid: false, reason: 'Debes seleccionar un participante.' };
  }

  if (isParticipantEnrolled(event.id, participantId, enrollments)) {
    return {
      valid: false,
      reason: 'El participante ya se encuentra inscrito en este evento.',
    };
  }

  const enrolledCount = getEnrolledCount(event.id, enrollments);
  const availableSeats = calculateAvailableSeats(event.maxCapacity, enrolledCount);

  if (availableSeats <= 0) {
    return {
      valid: false,
      reason: 'No existen cupos disponibles para este evento.',
    };
  }

  return { valid: true, reason: null };
}

/**
 * Filtra eventos en tiempo real por título, ponente (o lugar) y tipo de evento.
 */
export function filterEvents(events = [], { searchTerm = '', type = 'Todos' } = {}) {
  const query = normalizeText(searchTerm);

  return events.filter((event) => {
    const matchesType = !type || type === 'Todos' || event.type === type;
    if (!matchesType) {
      return false;
    }

    if (!query) {
      return true;
    }

    const titleMatch = normalizeText(event.title).includes(query);
    const speakerMatch = normalizeText(event.speaker).includes(query);
    const locationMatch = normalizeText(event.location).includes(query);
    const typeMatch = normalizeText(event.type).includes(query);

    return titleMatch || speakerMatch || locationMatch || typeMatch;
  });
}

/**
 * Filtra participantes inscritos (o listado general) por nombre, DNI/código, correo y rol.
 */
export function filterParticipants(participants = [], { searchTerm = '', role = 'Todos' } = {}) {
  const query = normalizeText(searchTerm);

  return participants.filter((participant) => {
    const matchesRole = !role || role === 'Todos' || participant.role === role;
    if (!matchesRole) {
      return false;
    }

    if (!query) {
      return true;
    }

    return (
      normalizeText(participant.fullName).includes(query) ||
      normalizeText(participant.documentCode).includes(query) ||
      normalizeText(participant.email).includes(query)
    );
  });
}

/**
 * Valida el formulario de creación/edición de eventos académicos.
 */
export function validateEventForm(values = {}) {
  const errors = {};

  if (!values.title || values.title.trim().length < 5) {
    errors.title = 'El título es obligatorio y debe tener al menos 5 caracteres.';
  }

  if (!values.type || !EVENT_TYPES.includes(values.type)) {
    errors.type = 'Selecciona un tipo de evento válido (Conferencia, Taller o Seminario).';
  }

  if (!values.description || values.description.trim().length < 15) {
    errors.description = 'La descripción es obligatoria y debe tener al menos 15 caracteres.';
  }

  if (!values.date) {
    errors.date = 'La fecha del evento es obligatoria.';
  }

  if (!values.time) {
    errors.time = 'La hora del evento es obligatoria.';
  }

  if (!values.location || values.location.trim().length < 3) {
    errors.location = 'Ingresa el lugar presencial o enlace virtual del evento.';
  }

  if (!values.speaker || values.speaker.trim().length < 3) {
    errors.speaker = 'El nombre del ponente es obligatorio.';
  }

  const capacity = Number(values.maxCapacity);
  if (!values.maxCapacity && values.maxCapacity !== 0) {
    errors.maxCapacity = 'El cupo máximo es obligatorio.';
  } else if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000) {
    errors.maxCapacity = 'El cupo máximo debe ser un número entero entre 1 y 1000.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida el formulario de creación/edición de participantes.
 */
export function validateParticipantForm(
  values = {},
  existingParticipants = [],
  editingId = null
) {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const codeRegex = /^[A-Za-z0-9-]{6,15}$/;

  if (!values.fullName || values.fullName.trim().length < 4) {
    errors.fullName = 'Ingresa los nombres y apellidos completos (mínimo 4 caracteres).';
  }

  const cleanCode = (values.documentCode || '').trim();
  if (!cleanCode) {
    errors.documentCode = 'El código universitario o DNI es obligatorio.';
  } else if (!codeRegex.test(cleanCode)) {
    errors.documentCode = 'El código o DNI debe tener entre 6 y 15 caracteres alfanuméricos.';
  } else {
    const duplicateCode = existingParticipants.some(
      (p) =>
        String(p.id) !== String(editingId) &&
        normalizeText(p.documentCode) === normalizeText(cleanCode)
    );
    if (duplicateCode) {
      errors.documentCode = 'Ya existe un participante registrado con este código o DNI.';
    }
  }

  const cleanEmail = (values.email || '').trim();
  if (!cleanEmail) {
    errors.email = 'El correo institucional es obligatorio.';
  } else if (!emailRegex.test(cleanEmail)) {
    errors.email = 'Ingresa un correo electrónico con formato válido.';
  } else {
    const duplicateEmail = existingParticipants.some(
      (p) =>
        String(p.id) !== String(editingId) &&
        normalizeText(p.email) === normalizeText(cleanEmail)
    );
    if (duplicateEmail) {
      errors.email = 'Ya existe un participante registrado con este correo institucional.';
    }
  }

  if (!values.role || !PARTICIPANT_ROLES.includes(values.role)) {
    errors.role = 'Selecciona el tipo de participante (Estudiante o Docente).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Formatea una fecha YYYY-MM-DD a formato legible en español sin desfase de zona horaria.
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'Por definir';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;

  const [year, month, day] = parts.map(Number);
  const months = [
    'ene.',
    'feb.',
    'mar.',
    'abr.',
    'may.',
    'jun.',
    'jul.',
    'ago.',
    'sep.',
    'oct.',
    'nov.',
    'dic.',
  ];

  if (!year || !month || !day || month < 1 || month > 12) {
    return dateStr;
  }

  return `${String(day).padStart(2, '0')} ${months[month - 1]} ${year}`;
}

/**
 * Formatea una marca de tiempo ISO a fecha y hora local legible.
 */
export function formatDateTime(isoStr) {
  if (!isoStr) return '—';
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return isoStr;

  return date.toLocaleString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Determina si una ubicación corresponde a un enlace web (evento virtual).
 */
export function isValidUrl(value = '') {
  return /^https?:\/\/.+/i.test(String(value).trim());
}

/**
 * Devuelve la clase CSS de insignia según el tipo de evento.
 */
export function getEventTypeBadgeClass(type) {
  switch (type) {
    case 'Conferencia':
      return 'badge-type-conferencia';
    case 'Taller':
      return 'badge-type-taller';
    case 'Seminario':
      return 'badge-type-seminario';
    default:
      return 'bg-secondary text-white';
  }
}
