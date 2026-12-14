import apiClient, { normalizeApiError } from '../../services/api';
import enrollmentService from '../../services/enrollmentService';
import eventService from '../../services/eventService';
import participantService from '../../services/participantService';

jest.mock('../../services/api', () => {
  const actual = jest.requireActual('../../services/api');
  return {
    __esModule: true,
    ...actual,
    default: {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    },
  };
});

describe('Servicios REST (Axios mocks) y normalización de errores', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('eventService', () => {
    test('getEvents realiza GET /events y retorna la lista', async () => {
      const mockEvents = [{ id: 1, title: 'Conferencia Cloud' }];
      apiClient.get.mockResolvedValueOnce({ data: mockEvents });

      const result = await eventService.getEvents();

      expect(apiClient.get).toHaveBeenCalledWith('/events', { params: {} });
      expect(result).toEqual(mockEvents);
    });

    test('createEvent realiza POST /events normalizando campos y cupo numérico', async () => {
      const input = {
        title: '  Taller DevOps  ',
        type: 'Taller',
        description: '  Automatización CI/CD con contenedores.  ',
        date: '2026-12-25',
        time: '16:00',
        location: '  Lab A-101  ',
        speaker: '  Ing. Mario Salas  ',
        maxCapacity: '30',
      };
      const created = { id: 10, ...input, maxCapacity: 30 };
      apiClient.post.mockResolvedValueOnce({ data: created });

      const result = await eventService.createEvent(input);

      expect(apiClient.post).toHaveBeenCalledWith('/events', {
        title: 'Taller DevOps',
        type: 'Taller',
        description: 'Automatización CI/CD con contenedores.',
        date: '2026-12-25',
        time: '16:00',
        location: 'Lab A-101',
        speaker: 'Ing. Mario Salas',
        maxCapacity: 30,
      });
      expect(result).toEqual(created);
    });

    test('updateEvent realiza PUT /events/:id y deleteEvent realiza DELETE /events/:id', async () => {
      const updated = {
        id: 1,
        title: 'Evento Editado',
        type: 'Seminario',
        description: 'Descripción actualizada del seminario.',
        date: '2026-12-29',
        time: '19:00',
        location: 'Campus Lima',
        speaker: 'Dr. Pérez',
        maxCapacity: 45,
      };
      apiClient.put.mockResolvedValueOnce({ data: updated });
      apiClient.delete.mockResolvedValueOnce({ data: {} });

      const putRes = await eventService.updateEvent(1, updated);
      expect(apiClient.put).toHaveBeenCalledWith('/events/1', updated);
      expect(putRes).toEqual(updated);

      const delRes = await eventService.deleteEvent(1);
      expect(apiClient.delete).toHaveBeenCalledWith('/events/1');
      expect(delRes).toBe(true);
    });
  });

  describe('participantService', () => {
    test('getParticipants y createParticipant consumen /participants correctamente', async () => {
      const list = [{ id: 1, fullName: 'Ana Torres' }];
      apiClient.get.mockResolvedValueOnce({ data: list });

      const fetched = await participantService.getParticipants();
      expect(apiClient.get).toHaveBeenCalledWith('/participants', { params: {} });
      expect(fetched).toEqual(list);

      const payload = {
        fullName: '  Pedro Quispe  ',
        documentCode: ' 77889900 ',
        email: '  PEDRO@CONTINENTAL.EDU.PE  ',
        role: 'Estudiante',
      };
      apiClient.post.mockResolvedValueOnce({
        data: { id: 2, fullName: 'Pedro Quispe', documentCode: '77889900', email: 'pedro@continental.edu.pe', role: 'Estudiante' },
      });

      const created = await participantService.createParticipant(payload);
      expect(apiClient.post).toHaveBeenCalledWith('/participants', {
        fullName: 'Pedro Quispe',
        documentCode: '77889900',
        email: 'pedro@continental.edu.pe',
        role: 'Estudiante',
      });
      expect(created.id).toBe(2);
    });
  });

  describe('enrollmentService', () => {
    test('createEnrollment envía POST /enrollments con eventId, participantId y enrolledAt', async () => {
      apiClient.post.mockResolvedValueOnce({
        data: { id: 50, eventId: 2, participantId: 5, enrolledAt: '2026-12-13T20:00:00.000Z' },
      });

      const created = await enrollmentService.createEnrollment({
        eventId: '2',
        participantId: '5',
      });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/enrollments',
        expect.objectContaining({
          eventId: 2,
          participantId: 5,
          enrolledAt: expect.any(String),
        })
      );
      expect(created.id).toBe(50);
    });

    test('deleteEnrollmentsByEvent elimina todas las inscripciones asociadas a un evento', async () => {
      apiClient.get.mockResolvedValueOnce({
        data: [
          { id: 1, eventId: 3, participantId: 1 },
          { id: 2, eventId: 3, participantId: 2 },
        ],
      });
      apiClient.delete.mockResolvedValue({ data: {} });

      const count = await enrollmentService.deleteEnrollmentsByEvent(3);

      expect(apiClient.get).toHaveBeenCalledWith('/enrollments', { params: { eventId: 3 } });
      expect(apiClient.delete).toHaveBeenCalledTimes(2);
      expect(count).toBe(2);
    });
  });

  describe('normalizeApiError (manejo centralizado de errores HTTP)', () => {
    test('traduce códigos HTTP 400, 404, 500, timeout y error de red', () => {
      expect(normalizeApiError({ response: { status: 400, data: {} } }).message).toMatch(
        /solicitud inválida/i
      );
      expect(normalizeApiError({ response: { status: 404, data: {} } }).message).toMatch(
        /no fue encontrado/i
      );
      expect(normalizeApiError({ response: { status: 500, data: {} } }).message).toMatch(
        /error interno en el servidor/i
      );
      expect(normalizeApiError({ code: 'ECONNABORTED' }).message).toMatch(
        /tiempo de espera agotado/i
      );
      expect(normalizeApiError({ request: {} }).message).toMatch(/no se pudo conectar/i);
    });
  });
});
