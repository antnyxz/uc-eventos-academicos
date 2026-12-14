import React from 'react';

function ConfirmModal({
  show,
  title = 'Confirmar acción',
  message = '¿Estás seguro de que deseas continuar?',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!show) {
    return null;
  }

  return (
    <div
      className="uc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="uc-modal-dialog uc-modal-dialog-sm">
        <div className="uc-modal-content">
          <div className="p-4">
            <div className="d-flex align-items-start gap-3">
              <div
                className={`rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0 ${
                  variant === 'danger'
                    ? 'bg-danger bg-opacity-10 text-danger'
                    : 'bg-warning bg-opacity-10 text-warning'
                }`}
                style={{ width: '44px', height: '44px' }}
                aria-hidden="true"
              >
                <i className="bi bi-exclamation-triangle-fill fs-5" />
              </div>
              <div className="flex-grow-1">
                <h5 id="confirm-modal-title" className="fw-bold mb-2">
                  {title}
                </h5>
                <p className="text-muted mb-0">{message}</p>
              </div>
            </div>
          </div>

          <div className="bg-light px-4 py-3 d-flex justify-content-end gap-2 border-top">
            <button
              type="button"
              className="btn btn-uc-outline"
              onClick={onCancel}
              disabled={loading}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              className={`btn btn-${variant}`}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                  Procesando...
                </>
              ) : (
                confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
