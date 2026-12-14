import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AlertMessage from '../../components/AlertMessage';
import EmptyState from '../../components/EmptyState';
import InscribedList from '../../components/InscribedList';
import Loader from '../../components/Loader';

describe('Componentes de feedback visual y listado de inscritos', () => {
  test('Loader muestra el estado de carga accesible', () => {
    render(<Loader message="Cargando eventos académicos..." />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Cargando eventos académicos...')).toBeInTheDocument();
  });

  test('AlertMessage renderiza alerta de error y ejecuta onClose al cerrarla', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();

    render(
      <AlertMessage
        type="danger"
        title="Error de servidor"
        message="No se pudo conectar con la API."
        onClose={onClose}
      />
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Error de servidor')).toBeInTheDocument();
    expect(screen.getByText('No se pudo conectar con la API.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cerrar alerta/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('EmptyState muestra mensaje vacío y botón de acción', async () => {
    const user = userEvent.setup();
    const onAction = jest.fn();

    render(
      <EmptyState
        title="Sin resultados"
        description="No existen registros disponibles."
        actionLabel="Crear nuevo"
        onAction={onAction}
      />
    );

    expect(screen.getByText('Sin resultados')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /crear nuevo/i }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('InscribedList filtra participantes inscritos y dispara cancelación', async () => {
    const user = userEvent.setup();
    const onCancel = jest.fn();

    const enrolled = [
      {
        id: 1,
        enrollmentId: 101,
        fullName: 'Jarel Antony Sullcapuma Luna',
        documentCode: '74829103',
        email: '74829103@continental.edu.pe',
        role: 'Estudiante',
        enrolledAt: '2026-12-10T15:00:00.000Z',
      },
      {
        id: 2,
        enrollmentId: 102,
        fullName: 'Mg. Luis Fernández',
        documentCode: '41258963',
        email: 'lfernandez@continental.edu.pe',
        role: 'Docente',
        enrolledAt: '2026-12-10T16:00:00.000Z',
      },
    ];

    render(<InscribedList enrolledParticipants={enrolled} onCancelEnrollment={onCancel} />);

    expect(screen.getByText('Jarel Antony Sullcapuma Luna')).toBeInTheDocument();
    expect(screen.getByText('Mg. Luis Fernández')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/filtrar inscritos por tipo/i), 'Docente');
    expect(screen.queryByText('Jarel Antony Sullcapuma Luna')).not.toBeInTheDocument();
    expect(screen.getByText('Mg. Luis Fernández')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cancelar inscripción de mg\. luis/i }));
    expect(onCancel).toHaveBeenCalledWith(enrolled[1]);
  });
});
