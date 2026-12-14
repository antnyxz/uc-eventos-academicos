import React from 'react';
import { EVENT_TYPES } from '../utils/eventHelpers';

function SearchFilterBar({
  searchTerm = '',
  onSearchChange,
  selectedType = 'Todos',
  onTypeChange,
  viewMode = 'cards',
  onViewModeChange,
  totalResults,
  totalEvents,
  onResetFilters,
  onCreateClick,
}) {
  const hasActiveFilters = Boolean(searchTerm.trim()) || (selectedType && selectedType !== 'Todos');

  return (
    <div className="bg-white border rounded-4 p-3 mb-4 shadow-sm">
      <div className="row g-3 align-items-center">
        <div className="col-12 col-md-5 col-lg-5">
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0 text-muted">
              <i className="bi bi-search" aria-hidden="true" />
            </span>
            <input
              type="search"
              className="form-control border-start-0"
              placeholder="Buscar por título, ponente o lugar..."
              aria-label="Buscar eventos"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        <div className="col-12 col-sm-6 col-md-3 col-lg-3">
          <select
            className="form-select"
            aria-label="Filtrar por tipo de evento"
            value={selectedType}
            onChange={(e) => onTypeChange(e.target.value)}
          >
            <option value="Todos">Todos los tipos</option>
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-sm-6 col-md-4 col-lg-4 d-flex justify-content-md-end align-items-center gap-2 flex-wrap">
          {onViewModeChange && (
            <div className="btn-group" role="group" aria-label="Modo de visualización">
              <button
                type="button"
                className={`btn btn-sm ${
                  viewMode === 'cards' ? 'btn-dark' : 'btn-uc-outline'
                }`}
                onClick={() => onViewModeChange('cards')}
                aria-label="Vista en tarjetas"
                title="Vista en tarjetas"
              >
                <i className="bi bi-grid-3x3-gap" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`btn btn-sm ${
                  viewMode === 'table' ? 'btn-dark' : 'btn-uc-outline'
                }`}
                onClick={() => onViewModeChange('table')}
                aria-label="Vista en tabla"
                title="Vista en tabla"
              >
                <i className="bi bi-table" aria-hidden="true" />
              </button>
            </div>
          )}

          {hasActiveFilters && onResetFilters && (
            <button
              type="button"
              className="btn btn-sm btn-uc-outline"
              onClick={onResetFilters}
            >
              <i className="bi bi-x-circle me-1" aria-hidden="true" />
              Limpiar
            </button>
          )}

          {onCreateClick && (
            <button
              type="button"
              className="btn btn-uc-primary"
              onClick={onCreateClick}
            >
              <i className="bi bi-plus-lg me-1" aria-hidden="true" />
              Nuevo Evento
            </button>
          )}
        </div>
      </div>

      {typeof totalResults === 'number' && typeof totalEvents === 'number' && (
        <div className="mt-2 pt-2 border-top d-flex justify-content-between align-items-center small text-muted">
          <span>
            Mostrando <strong>{totalResults}</strong> de <strong>{totalEvents}</strong>{' '}
            {totalEvents === 1 ? 'evento académico' : 'eventos académicos'}
          </span>
          {hasActiveFilters && (
            <span className="badge rounded-pill text-bg-light border">
              Filtros activos
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchFilterBar;
