import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import enrollmentService from '../../services/enrollmentService';
import eventService from '../../services/eventService';
import participantService from '../../services/participantService';

jest.mock('../../services/eventService');
jest.mock('../../services/participantService');
jest.mock('../../services/enrollmentService');

describe('Integración - Flujo CRUD y Búsqueda de Eventos Académicos', () => {
  const initialEvents = [
    {
      id: 1,
      title: 'Arquitectura de Microservicios',
      type: 'Conferencia',
      description: 'Patrones modernos de diseño distribuido para aplicaciones universitarias.',
      date: '2026-12-18',
      time: '18:00',
      location: 'Auditorio Principal - Campus Huancayo',
      speaker: 'Mg. Carlos Mendoza',
      maxCapacity: 20,
    },
    {
      id: 2,
      title: 'Taller de React 18 y Testing',
      type: 'Taller',
      description: 'Desarrollo práctico de interfaces SPA con pruebas automatizadas.',
      date: '2026-12-20',
      time: '15:00',
      location: 'Laboratorio B-302',
      speaker: 'Ing. Lucía Paredes',
      maxCapacity: 15,
    },
  ];

  const initialParticipants = [
    {
      id: 1,
      fullName: 'Jarel Antony Sullcapuma Luna',
      documentCode: '74829103',
      email: '74829103@continental.edu.pe',
      role: 'Estudiante',
    },
  ];

  const initialEnrollments = [
    { id: 1, eventId: 1, participantId: 1, enrolledAt: '2026-12-10T10:00:00.000Z' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    eventService.getEvents.mockResolvedValue([...initialEvents]);
    participantService.getParticipants.mockResolvedValue([...initialParticipants]);
    enrollmentService.getEnrollments.mockResolvedValue([...initialEnrollments]);
  });

  test('muestra loader inicial, carga los eventos y permite buscar/filtrar en tiempo real', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={['/']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/cargando eventos académicos/i)).toBeInTheDocument();

    expect(await screen.findByText('Arquitectura de Microservicios')).toBeInTheDocument();
    expect(screen.getByText('Taller de React 18 y Testing')).toBeInTheDocument();
    expect(screen.getByText('19 cupos disponibles')).toBeInTheDocument();

    // Filtrar por texto (ponente)
    await user.type(screen.getByLabelText(/buscar eventos/i), 'Lucía');
    expect(screen.queryByText('Arquitectura de Microservicios')).not.toBeInTheDocument();
    expect(screen.getByText('Taller de React 18 y Testing')).toBeInTheDocument();

    // Limpiar y filtrar por tipo
    await user.click(screen.getByRole('button', { name: /limpiar/i }));
    await user.selectOptions(
      screen.getByLabelText(/filtrar por tipo de evento/i),
      'Conferencia'
    );
    expect(screen.getByText('Arquitectura de Microservicios')).toBeInTheDocument();
    expect(screen.queryByText('Taller de React 18 y Testing')).not.toBeInTheDocument();
  });

  test('registra un nuevo evento académico y verifica que aparece en el listado', async () => {
    const user = userEvent.setup();
    const newEvent = {
      id: 3,
      title: 'Seminario de Ciberseguridad Web',
      type: 'Seminario',
      description: 'Evaluación de vulnerabilidades OWASP y aseguramiento de APIs REST.',
      date: '2026-12-28',
      time: '19:00',
      location: 'https://zoom.us/j/99887766',
      speaker: 'Dra. Patricia Rojas',
      maxCapacity: 40,
    };
    eventService.createEvent.mockResolvedValueOnce(newEvent);

    render(
      <MemoryRouter
        initialEntries={['/']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    await screen.findByText('Arquitectura de Microservicios');

    await user.click(screen.getByRole('button', { name: /registrar evento/i }));

    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/título del evento/i), newEvent.title);
    await user.selectOptions(within(dialog).getByLabelText(/tipo de evento/i), newEvent.type);
    await user.type(within(dialog).getByLabelText(/ponente/i), newEvent.speaker);
    await user.type(within(dialog).getByLabelText(/fecha/i), newEvent.date);
    await user.type(within(dialog).getByLabelText(/hora/i), newEvent.time);
    await user.type(within(dialog).getByLabelText(/cupo máximo/i), '40');
    await user.type(
      within(dialog).getByLabelText(/lugar o enlace virtual/i),
      newEvent.location
    );
    await user.type(within(dialog).getByLabelText(/descripción/i), newEvent.description);

    await user.click(within(dialog).getByRole('button', { name: /registrar evento/i }));

    expect(await screen.findByText('Seminario de Ciberseguridad Web')).toBeInTheDocument();
    expect(screen.getByText('40 cupos disponibles')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/fue registrado correctamente/i);
  });

  test('edita y elimina un evento existente con confirmación previa', async () => {
    const user = userEvent.setup();
    eventService.updateEvent.mockResolvedValueOnce({
      ...initialEvents[1],
      title: 'Taller Avanzado de React 18',
      maxCapacity: 30,
    });
    enrollmentService.deleteEnrollmentsByEvent.mockResolvedValueOnce(0);
    eventService.deleteEvent.mockResolvedValueOnce(true);

    render(
      <MemoryRouter
        initialEntries={['/']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    await screen.findByText('Taller de React 18 y Testing');

    // Editar evento
    await user.click(screen.getByRole('button', { name: /editar taller de react 18/i }));
    const editDialog = screen.getByRole('dialog');
    const titleInput = within(editDialog).getByLabelText(/título del evento/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Taller Avanzado de React 18');

    const capInput = within(editDialog).getByLabelText(/cupo máximo/i);
    await user.clear(capInput);
    await user.type(capInput, '30');

    await user.click(within(editDialog).getByRole('button', { name: /guardar cambios/i }));

    expect(await screen.findByText('Taller Avanzado de React 18')).toBeInTheDocument();
    expect(screen.getByText('30 cupos disponibles')).toBeInTheDocument();

    // Eliminar evento con modal de confirmación
    await user.click(screen.getByRole('button', { name: /eliminar taller avanzado/i }));
    const confirmDialog = screen.getByRole('dialog');
    expect(within(confirmDialog).getByText(/¿estás seguro de eliminar/i)).toBeInTheDocument();

    await user.click(
      within(confirmDialog).getByRole('button', { name: /sí, eliminar evento/i })
    );

    await waitFor(() => {
      expect(screen.queryByText('Taller Avanzado de React 18')).not.toBeInTheDocument();
    });
    expect(enrollmentService.deleteEnrollmentsByEvent).toHaveBeenCalledWith(2);
    expect(eventService.deleteEvent).toHaveBeenCalledWith(2);
  });

  test('muestra alerta de error cuando falla la comunicación con la API', async () => {
    eventService.getEvents.mockRejectedValueOnce(
      new Error('No se pudo conectar con la API REST.')
    );

    render(
      <MemoryRouter
        initialEntries={['/']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /no se pudo conectar con la api rest/i
    );
  });
});
