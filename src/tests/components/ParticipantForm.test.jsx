import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ParticipantForm from '../../components/ParticipantForm';

describe('ParticipantForm Component', () => {
  test('valida campos vacíos y formato de correo institucional', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(<ParticipantForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /registrar participante/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/ingresa los nombres y apellidos completos/i)).toBeInTheDocument();
    expect(screen.getByText(/el código universitario o dni es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/el correo institucional es obligatorio/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/correo institucional/i), 'correo-invalido');
    await user.click(screen.getByRole('button', { name: /registrar participante/i }));

    expect(screen.getByText(/correo electrónico con formato válido/i)).toBeInTheDocument();
  });

  test('detecta participantes duplicados por código/DNI y correo', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(
      <ParticipantForm
        existingParticipants={[
          {
            id: 1,
            fullName: 'Jarel Sullcapuma',
            documentCode: '74829103',
            email: '74829103@continental.edu.pe',
            role: 'Estudiante',
          },
        ]}
        onSubmit={onSubmit}
      />
    );

    await user.type(screen.getByLabelText(/nombres y apellidos/i), 'Sofía Rojas Paredes');
    await user.type(screen.getByLabelText(/código \/ dni/i), '74829103');
    await user.type(
      screen.getByLabelText(/correo institucional/i),
      '74829103@continental.edu.pe'
    );

    await user.click(screen.getByRole('button', { name: /registrar participante/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/ya existe un participante registrado con este código/i)).toBeInTheDocument();
    expect(screen.getByText(/ya existe un participante registrado con este correo/i)).toBeInTheDocument();
  });

  test('registra un participante válido y reinicia el formulario', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValue(true);

    render(<ParticipantForm onSubmit={onSubmit} />);

    const nameInput = screen.getByLabelText(/nombres y apellidos/i);
    await user.type(nameInput, 'Andrea Lucía Campos Vargas');
    await user.type(screen.getByLabelText(/código \/ dni/i), '76543210');
    await user.selectOptions(screen.getByLabelText(/tipo de participante/i), 'Docente');
    await user.type(
      screen.getByLabelText(/correo institucional/i),
      'ACAMPOS@continental.edu.pe'
    );

    await user.click(screen.getByRole('button', { name: /registrar participante/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      fullName: 'Andrea Lucía Campos Vargas',
      documentCode: '76543210',
      email: 'acampos@continental.edu.pe',
      role: 'Docente',
    });
    expect(nameInput).toHaveValue('');
  });
});
