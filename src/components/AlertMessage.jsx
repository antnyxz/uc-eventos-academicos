import React from 'react';

const ALERT_META = {
  success: {
    alertClass: 'alert-success',
    icon: 'bi-check-circle-fill',
  },
  danger: {
    alertClass: 'alert-danger',
    icon: 'bi-exclamation-triangle-fill',
  },
  warning: {
    alertClass: 'alert-warning',
    icon: 'bi-exclamation-circle-fill',
  },
  info: {
    alertClass: 'alert-info',
    icon: 'bi-info-circle-fill',
  },
};

function AlertMessage({ type = 'info', title, message, onClose, className = '' }) {
  if (!message) {
    return null;
  }

  const meta = ALERT_META[type] || ALERT_META.info;

  return (
    <div
      className={`alert ${meta.alertClass} d-flex align-items-start justify-content-between gap-3 shadow-sm border-0 ${className}`}
      role="alert"
    >
      <div className="d-flex align-items-start gap-2">
        <i className={`bi ${meta.icon} fs-5 mt-0`} aria-hidden="true" />
        <div>
          {title && <div className="fw-semibold">{title}</div>}
          <div>{message}</div>
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          className="btn-close"
          aria-label="Cerrar alerta"
          onClick={onClose}
        />
      )}
    </div>
  );
}

export default AlertMessage;
