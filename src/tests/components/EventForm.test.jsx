import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventForm from '../../components/EventForm';

describe('EventForm Component', () => {
  test('muestra mensajes de validación cuando se envía con campos vacíos', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(<EventForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /registrar evento/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/el título es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/el nombre del ponente es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/la fecha del evento es obligatoria/i)).toBeInTheDocument();
    expect(screen.getByText(/el cupo máximo es obligatorio/i)).toBeInTheDocument();
  });

  test('envía el evento correctamente cuando todos los campos son válidos', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    render(<EventForm onSubmit={onSubmit} />);

    await user.type(
      screen.getByLabelText(/título del evento/i),
      'Taller de Node.js y APIs REST'
    );
    await user.selectOptions(screen.getByLabelText(/tipo de evento/i), 'Taller');
    await user.type(screen.getByLabelText(/ponente/i), 'Ing. Marcos Gutiérrez');
    await user.type(screen.getByLabelText(/fecha/i), '2026-12-27');
    await user.type(screen.getByLabelText(/hora/i), '17:00');
    await user.type(screen.getByLabelText(/cupo máximo/i), '35');
    await user.type(
      screen.getByLabelText(/lugar o enlace virtual/i),
      'Laboratorio C-201'
    );
    await user.type(
      screen.getByLabelText(/descripción/i),
      'Sesión práctica sobre diseño de endpoints RESTful y pruebas unitarias.'
    );

    await user.click(screen.getByRole('button', { name: /registrar evento/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Taller de Node.js y APIs REST',
      type: 'Taller',
      speaker: 'Ing. Marcos Gutiérrez',
      date: '2026-12-27',
      time: '17:00',
      maxCapacity: 35,
      location: 'Laboratorio C-201',
      description: 'Sesión práctica sobre diseño de endpoints RESTful y pruebas unitarias.',
    });
  });

  test('impide reducir el cupo máximo por debajo de los inscritos actuales en modo edición', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(
      <EventForm
        initialData={{
          id: 5,
          title: 'Taller de Cypress',
          type: 'Taller',
          description: 'Automatización de pruebas funcionales E2E en aplicaciones web.',
          date: '2026-12-28',
          time: '16:00',
          location: 'Laboratorio A-204',
          speaker: 'Mg. Christian Vega',
          maxCapacity: 10,
        }}
        minCapacity={4}
        onSubmit={onSubmit}
      />
    );

    const capacityInput = screen.getByLabelText(/cupo máximo/i);
    await user.clear(capacityInput);
    await user.type(capacityInput, '2');

    await user.click(screen.getByRole('button', { name: /guardar cambios/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.getByText(/no puede ser menor a los 4 participantes ya inscritos/i)
    ).toBeInTheDocument();
  });

  test('muestra indicador de carga y deshabilita botones cuando isSubmitting es true', () => {
    render(<EventForm onSubmit={jest.fn()} onCancel={jest.fn()} isSubmitting />);

    expect(screen.getByRole('button', { name: /guardando/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /cancelar/i })).toBeDisabled();
  });
});
