import React from 'react';

function EmptyState({
  icon = 'bi-calendar-x',
  title = 'No se encontraron registros',
  description = 'Intenta ajustar los filtros o registra un nuevo elemento.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="uc-empty-state text-center my-3" data-testid="empty-state">
      <div className="uc-empty-icon mb-3" aria-hidden="true">
        <i className={`bi ${icon}`} />
      </div>
      <h5 className="fw-semibold text-dark mb-2">{title}</h5>
      <p className="text-muted mx-auto mb-3" style={{ maxWidth: '460px' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-uc-primary px-4" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
