import React from 'react';

function Loader({ message = 'Cargando información...', size = 'md', inline = false }) {
  const spinnerSizeClass = size === 'sm' ? 'spinner-border-sm' : '';

  if (inline) {
    return (
      <span className="d-inline-flex align-items-center gap-2" role="status" aria-live="polite">
        <span
          className={`spinner-border ${spinnerSizeClass} text-primary`}
          aria-hidden="true"
        />
        <span>{message}</span>
      </span>
    );
  }

  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center py-5 text-center"
      role="status"
      aria-live="polite"
    >
      <div
        className={`spinner-border ${spinnerSizeClass} mb-3`}
        style={{ color: 'var(--uc-violet)', width: size === 'sm' ? '1.5rem' : '2.75rem', height: size === 'sm' ? '1.5rem' : '2.75rem' }}
        aria-hidden="true"
      />
      <p className="text-muted fw-medium mb-0">{message}</p>
    </div>
  );
}

export default Loader;
