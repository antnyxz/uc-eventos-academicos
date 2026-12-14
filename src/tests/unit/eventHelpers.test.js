import {
  calculateAvailableSeats,
  canEnrollParticipant,
  filterEvents,
  filterParticipants,
  formatDate,
  getCapacityStatus,
  getEnrolledCount,
  isParticipantEnrolled,
  isValidUrl,
  normalizeText,
  validateEventForm,
  validateParticipantForm,
} from '../../utils/eventHelpers';

describe('eventHelpers - Funciones auxiliares y reglas de negocio', () => {
  const sampleEvents = [
    {
      id: 1,
      title: 'Arquitectura de Microservicios',
      type: 'Conferencia',
      speaker: 'Mg. Carlos Mendoza',
      location: 'Auditorio Huancayo',
      maxCapacity: 10,
    },
    {
      id: 2,
      title: 'Taller de React y Pruebas',
      type: 'Taller',
      speaker: 'Ing. Lucía Paredes',
      location: 'Laboratorio B-302',
      maxCapacity: 2,
    },
    {
      id: 3,
      title: 'Seminario de Inteligencia Artificial',
      type: 'Seminario',
      speaker: 'Dr. Roberto Salazar',
      location: 'https://zoom.us/j/123456',
      maxCapacity: 50,
    },
  ];

  const sampleEnrollments = [
    { id: 10, eventId: 1, participantId: 101 },
    { id: 11, eventId: 2, participantId: 101 },
    { id: 12, eventId: 2, participantId: 102 },
  ];

  describe('Cálculo de cupos y estado de capacidad', () => {
    test('calcula correctamente los cupos disponibles', () => {
      expect(calculateAvailableSeats(40, 12)).toBe(28);
      expect(calculateAvailableSeats(10, 10)).toBe(0);
    });

    test('nunca devuelve cupos negativos si los inscritos superan el máximo', () => {
      expect(calculateAvailableSeats(5, 8)).toBe(0);
    });

    test('cuenta correctamente los inscritos por evento manejando IDs numéricos y string', () => {
      expect(getEnrolledCount(2, sampleEnrollments)).toBe(2);
      expect(getEnrolledCount('1', sampleEnrollments)).toBe(1);
      expect(getEnrolledCount(99, sampleEnrollments)).toBe(0);
    });

    test('devuelve estado visual adecuado para disponible, pocos cupos y cupo lleno', () => {
      const available = getCapacityStatus(40, 10);
      expect(available.available).toBe(30);
      expect(available.variant).toBe('success');
      expect(available.isFull).toBe(false);

      const low = getCapacityStatus(4, 3);
      expect(low.available).toBe(1);
      expect(low.variant).toBe('warning');
      expect(low.label).toBe('1 cupo disponible');

      const full = getCapacityStatus(3, 3);
      expect(full.available).toBe(0);
      expect(full.isFull).toBe(true);
      expect(full.variant).toBe('danger');
      expect(full.label).toBe('Cupo lleno');
    });
  });

  describe('Validación de inscripciones (duplicados y disponibilidad)', () => {
    test('detecta si un participante ya está inscrito en un evento', () => {
      expect(isParticipantEnrolled(1, 101, sampleEnrollments)).toBe(true);
      expect(isParticipantEnrolled('1', '101', sampleEnrollments)).toBe(true);
      expect(isParticipantEnrolled(1, 999, sampleEnrollments)).toBe(false);
    });

    test('bloquea inscripción si el participante ya está inscrito en el mismo evento', () => {
      const result = canEnrollParticipant(sampleEvents[0], 101, sampleEnrollments);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/ya se encuentra inscrito/i);
    });

    test('bloquea inscripción si no existen cupos disponibles', () => {
      const result = canEnrollParticipant(sampleEvents[1], 105, sampleEnrollments);
      expect(result.valid).toBe(false);
      expect(result.reason).toMatch(/no existen cupos disponibles/i);
    });

    test('permite inscripción cuando hay cupos y no existe duplicado', () => {
      const result = canEnrollParticipant(sampleEvents[0], 205, sampleEnrollments);
      expect(result.valid).toBe(true);
      expect(result.reason).toBeNull();
    });
  });

  describe('Búsqueda y filtrado', () => {
    test('filtra eventos por título sin importar tildes ni mayúsculas', () => {
      const result = filterEvents(sampleEvents, { searchTerm: 'microservicios' });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);
    });

    test('filtra eventos por ponente y por tipo de evento simultáneamente', () => {
      const bySpeaker = filterEvents(sampleEvents, { searchTerm: 'lucia' });
      expect(bySpeaker).toHaveLength(1);
      expect(bySpeaker[0].type).toBe('Taller');

      const byType = filterEvents(sampleEvents, { type: 'Seminario' });
      expect(byType).toHaveLength(1);
      expect(byType[0].id).toBe(3);
    });

    test('filtra participantes por nombre, DNI/código, correo y rol', () => {
      const participants = [
        {
          id: 1,
          fullName: 'Jarel Sullcapuma',
          documentCode: '74829103',
          email: '74829103@continental.edu.pe',
          role: 'Estudiante',
        },
        {
          id: 2,
          fullName: 'Mg. Luis Fernández',
          documentCode: '41258963',
          email: 'lfernandez@continental.edu.pe',
          role: 'Docente',
        },
      ];

      expect(filterParticipants(participants, { role: 'Docente' })).toHaveLength(1);
      expect(filterParticipants(participants, { searchTerm: '74829103' })).toHaveLength(1);
      expect(filterParticipants(participants, { searchTerm: 'fernandez' })).toHaveLength(1);
    });
  });

  describe('Validación de formularios y utilidades de formato', () => {
    test('valida correctamente un evento completo y detecta campos inválidos', () => {
      const invalid = validateEventForm({ title: 'Ab', maxCapacity: 0 });
      expect(invalid.isValid).toBe(false);
      expect(invalid.errors.title).toBeDefined();
      expect(invalid.errors.maxCapacity).toBeDefined();
      expect(invalid.errors.description).toBeDefined();

      const valid = validateEventForm({
        title: 'Conferencia de Ingeniería Web',
        type: 'Conferencia',
        description: 'Evento académico enfocado en arquitecturas SPA modernas.',
        date: '2026-12-20',
        time: '18:00',
        location: 'Auditorio Principal',
        speaker: 'Mg. Ana Torres',
        maxCapacity: 50,
      });
      expect(valid.isValid).toBe(true);
      expect(valid.errors).toEqual({});
    });

    test('valida participante y detecta código/DNI y correo duplicados', () => {
      const existing = [
        {
          id: 1,
          fullName: 'Jarel Sullcapuma',
          documentCode: '74829103',
          email: '74829103@continental.edu.pe',
          role: 'Estudiante',
        },
      ];

      const duplicate = validateParticipantForm(
        {
          fullName: 'Otro Estudiante',
          documentCode: '74829103',
          email: '74829103@continental.edu.pe',
          role: 'Estudiante',
        },
        existing
      );

      expect(duplicate.isValid).toBe(false);
      expect(duplicate.errors.documentCode).toMatch(/ya existe/i);
      expect(duplicate.errors.email).toMatch(/ya existe/i);
    });

    test('formatea fechas YYYY-MM-DD, normaliza texto y detecta URLs virtuales', () => {
      expect(formatDate('2026-12-18')).toBe('18 dic. 2026');
      expect(normalizeText('Seminario de Programación')).toBe('seminario de programacion');
      expect(isValidUrl('https://zoom.us/j/12345')).toBe(true);
      expect(isValidUrl('Auditorio Huancayo')).toBe(false);
    });
  });
});
