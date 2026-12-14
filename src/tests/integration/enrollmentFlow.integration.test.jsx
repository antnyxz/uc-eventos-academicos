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

describe('Integración - Gestión de Participantes e Inscripciones en Eventos', () => {
  const sampleEvent = {
    id: 1,
    title: 'Taller de Calidad de Software con Cypress',
    type: 'Taller',
    description: 'Pruebas automatizadas E2E y validación de flujos web críticos.',
    date: '2026-12-28',
    time: '16:00',
    location: 'Laboratorio A-204',
    speaker: 'Mg. Christian Alonso Vega Cervantes',
    maxCapacity: 3,
  };

  const sampleParticipants = [
    {
      id: 1,
      fullName: 'Jarel Antony Sullcapuma Luna',
      documentCode: '74829103',
      email: '74829103@continental.edu.pe',
      role: 'Estudiante',
    },
    {
      id: 2,
      fullName: 'María Fernanda Quispe Chávez',
      documentCode: '72910458',
      email: '72910458@continental.edu.pe',
      role: 'Estudiante',
    },
    {
      id: 3,
      fullName: 'Mg. Luis Alberto Fernández',
      documentCode: '41258963',
      email: 'lfernandez@continental.edu.pe',
      role: 'Docente',
    },
  ];

  const sampleEnrollments = [
    {
      id: 10,
      eventId: 1,
      participantId: 1,
      enrolledAt: '2026-12-10T12:00:00.000Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    eventService.getEventById.mockResolvedValue({ ...sampleEvent });
    participantService.getParticipants.mockResolvedValue([...sampleParticipants]);
    enrollmentService.getEnrollmentsByEvent.mockResolvedValue([...sampleEnrollments]);
    enrollmentService.getEnrollments.mockResolvedValue([...sampleEnrollments]);
  });

  test('inscribe un participante, actualiza lista de inscritos, disminuye cupo y bloquea duplicados', async () => {
    const user = userEvent.setup();
    enrollmentService.createEnrollment.mockResolvedValueOnce({
      id: 11,
      eventId: 1,
      participantId: 2,
      enrolledAt: '2026-12-13T18:00:00.000Z',
    });

    render(
      <MemoryRouter
        initialEntries={['/events/1']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Taller de Calidad de Software con Cypress',
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId('available-seats-count')).toHaveTextContent('2');
    expect(screen.getByText('Jarel Antony Sullcapuma Luna')).toBeInTheDocument();

    // Abrir modal de inscripción e inscribir a María Fernanda Quispe
    const enrollButtons = screen.getAllByRole('button', { name: /inscribir participante/i });
    await user.click(enrollButtons[0]);

    const dialog = screen.getByRole('dialog');
    await user.selectOptions(
      within(dialog).getByLabelText(/selecciona un participante/i),
      '2'
    );
    await user.click(within(dialog).getByRole('button', { name: /confirmar inscripción/i }));

    // Verifica que aparece en la lista de inscritos y el cupo bajó de 2 a 1
    expect(await screen.findByText('María Fernanda Quispe Chávez')).toBeInTheDocument();
    expect(screen.getByTestId('available-seats-count')).toHaveTextContent('1');
    expect(enrollmentService.createEnrollment).toHaveBeenCalledWith({
      eventId: 1,
      participantId: '2',
    });

    // Intentar inscribir nuevamente a María Fernanda (duplicado)
    await user.click(screen.getAllByRole('button', { name: /inscribir participante/i })[0]);
    const secondDialog = screen.getByRole('dialog');
    await user.selectOptions(
      within(secondDialog).getByLabelText(/selecciona un participante/i),
      '2'
    );
    await user.click(
      within(secondDialog).getByRole('button', { name: /confirmar inscripción/i })
    );

    expect(within(secondDialog).getByRole('alert')).toHaveTextContent(
      /ya se encuentra inscrito en este evento/i
    );
    expect(enrollmentService.createEnrollment).toHaveBeenCalledTimes(1);
  });

  test('cancela la inscripción de un participante y recupera el cupo disponible', async () => {
    const user = userEvent.setup();
    enrollmentService.deleteEnrollment.mockResolvedValueOnce(true);

    render(
      <MemoryRouter
        initialEntries={['/events/1']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    await screen.findByText('Jarel Antony Sullcapuma Luna');
    expect(screen.getByTestId('available-seats-count')).toHaveTextContent('2');

    await user.click(
      screen.getByRole('button', { name: /cancelar inscripción de jarel antony/i })
    );

    const confirmDialog = screen.getByRole('dialog');
    await user.click(
      within(confirmDialog).getByRole('button', { name: /sí, cancelar inscripción/i })
    );

    await waitFor(() => {
      expect(screen.queryByText('Jarel Antony Sullcapuma Luna')).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('available-seats-count')).toHaveTextContent('3');
    expect(enrollmentService.deleteEnrollment).toHaveBeenCalledWith(10);
  });

  test('registra un nuevo participante en /participants y lo muestra en el directorio', async () => {
    const user = userEvent.setup();
    participantService.createParticipant.mockResolvedValueOnce({
      id: 4,
      fullName: 'Camila Sofía Rojas Paredes',
      documentCode: '78901234',
      email: '78901234@continental.edu.pe',
      role: 'Estudiante',
    });

    render(
      <MemoryRouter
        initialEntries={['/participants']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    await screen.findByText('Jarel Antony Sullcapuma Luna');

    await user.type(
      screen.getByLabelText(/nombres y apellidos/i),
      'Camila Sofía Rojas Paredes'
    );
    await user.type(screen.getByLabelText(/código \/ dni/i), '78901234');
    await user.type(
      screen.getByLabelText(/correo institucional/i),
      '78901234@continental.edu.pe'
    );

    await user.click(screen.getByRole('button', { name: /registrar participante/i }));

    expect(await screen.findByText('Camila Sofía Rojas Paredes')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/fue registrado correctamente/i);
  });
});
