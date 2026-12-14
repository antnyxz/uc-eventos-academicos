import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchFilterBar from '../../components/SearchFilterBar';

describe('SearchFilterBar Component', () => {
  test('notifica cambios en la búsqueda y en el filtro de tipo de evento', async () => {
    const user = userEvent.setup();
    const onSearchChange = jest.fn();
    const onTypeChange = jest.fn();
    const onCreateClick = jest.fn();

    render(
      <SearchFilterBar
        searchTerm=""
        onSearchChange={onSearchChange}
        selectedType="Todos"
        onTypeChange={onTypeChange}
        totalResults={6}
        totalEvents={6}
        onCreateClick={onCreateClick}
      />
    );

    const searchInput = screen.getByLabelText(/buscar eventos/i);
    fireEvent.change(searchInput, { target: { value: 'React' } });
    expect(onSearchChange).toHaveBeenCalledWith('React');

    const typeSelect = screen.getByLabelText(/filtrar por tipo de evento/i);
    await user.selectOptions(typeSelect, 'Taller');
    expect(onTypeChange).toHaveBeenCalledWith('Taller');

    await user.click(screen.getByRole('button', { name: /nuevo evento/i }));
    expect(onCreateClick).toHaveBeenCalledTimes(1);
  });

  test('muestra botón Limpiar cuando existen filtros activos y permite alternar vista', async () => {
    const user = userEvent.setup();
    const onResetFilters = jest.fn();
    const onViewModeChange = jest.fn();

    render(
      <SearchFilterBar
        searchTerm="Cloud"
        onSearchChange={jest.fn()}
        selectedType="Conferencia"
        onTypeChange={jest.fn()}
        viewMode="cards"
        onViewModeChange={onViewModeChange}
        totalResults={1}
        totalEvents={6}
        onResetFilters={onResetFilters}
      />
    );

    expect(screen.getByText(/filtros activos/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /limpiar/i }));
    expect(onResetFilters).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /vista en tabla/i }));
    expect(onViewModeChange).toHaveBeenCalledWith('table');
  });
});
