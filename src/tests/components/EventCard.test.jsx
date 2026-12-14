import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import EventCard from '../../components/EventCard';

describe('EventCard Component', () => {
  const sampleEvent = {
    id: 1,
    title: 'Arquitectura de Microservicios y Cloud Native',
    type: 'Conferencia',
    description: 'Exploración de patrones distribuidos para sistemas universitarios.',
    date: '2026-12-18',
    time: '18:00',
    location: 'Auditorio Principal - Campus Huancayo',
    speaker: 'Mg. Carlos Mendoza Quispe',
    maxCapacity: 10,
  };

  test('renderiza información del evento y cupos disponibles correctamente', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <EventCard event={sampleEvent} enrolledCount={3} />
      </MemoryRouter>
    );

    expect(
      screen.getByText('Arquitectura de Microservicios y Cloud Native')
    ).toBeInTheDocument();
    expect(screen.getByText('Conferencia')).toBeInTheDocument();
    expect(screen.getByText('Mg. Carlos Mendoza Quispe')).toBeInTheDocument();
    expect(screen.getByText('Auditorio Principal - Campus Huancayo')).toBeInTheDocument();
    expect(screen.getByText('7 cupos disponibles')).toBeInTheDocument();
    expect(screen.getByText('3 / 10 inscritos')).toBeInTheDocument();
  });

  test('deshabilita botón de inscripción cuando el evento alcanza cupo lleno', () => {
    const onEnroll = jest.fn();

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <EventCard event={sampleEvent} enrolledCount={10} onEnroll={onEnroll} />
      </MemoryRouter>
    );

    expect(screen.getByText('Cupo lleno')).toBeInTheDocument();
    const enrollBtn = screen.getByRole('button', { name: /sin cupos/i });
    expect(enrollBtn).toBeDisabled();
  });

  test('dispara callbacks al hacer clic en Inscribir, Editar y Eliminar', async () => {
    const user = userEvent.setup();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onEnroll = jest.fn();

    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <EventCard
          event={sampleEvent}
          enrolledCount={2}
          onEdit={onEdit}
          onDelete={onDelete}
          onEnroll={onEnroll}
        />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /^inscribir$/i }));
    expect(onEnroll).toHaveBeenCalledWith(sampleEvent);

    await user.click(screen.getByRole('button', { name: /editar arquitectura/i }));
    expect(onEdit).toHaveBeenCalledWith(sampleEvent);

    await user.click(screen.getByRole('button', { name: /eliminar arquitectura/i }));
    expect(onDelete).toHaveBeenCalledWith(sampleEvent);
  });
});
