import React, { useEffect, useState } from 'react';
import {
  canEnrollParticipant,
  getCapacityStatus,
  getEnrolledCount,
  isParticipantEnrolled,
} from '../utils/eventHelpers';
import AlertMessage from './AlertMessage';
import ParticipantForm from './ParticipantForm';

function EnrollmentModal({
  show,
  event,
  participants = [],
  enrollments = [],
  onEnroll,
  onCreateAndEnroll,
  onClose,
  isSubmitting = false,
}) {
  const [activeTab, setActiveTab] = useState('existing');
  const [selectedParticipantId, setSelectedParticipantId] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (show) {
      setActiveTab('existing');
      setSelectedParticipantId('');
      setLocalError('');
    }
  }, [show, event?.id]);

  if (!show || !event) {
    return null;
  }

  const enrolledCount = getEnrolledCount(event.id, enrollments);
  const capacity = getCapacityStatus(event.maxCapacity, enrolledCount);

  const handleExistingSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    const check = canEnrollParticipant(event, selectedParticipantId, enrollments);
    if (!check.valid) {
      setLocalError(check.reason);
      return;
    }

    try {
      await onEnroll(event, selectedParticipantId);
      setSelectedParticipantId('');
    } catch (err) {
      setLocalError(err.message || 'No se pudo completar la inscripción.');
    }
  };

  const handleNewParticipantSubmit = async (participantData) => {
    setLocalError('');

    if (capacity.isFull) {
      setLocalError('No existen cupos disponibles para este evento.');
      return false;
    }

    try {
      await onCreateAndEnroll(event, participantData);
      return true;
    } catch (err) {
      setLocalError(err.message || 'No se pudo registrar e inscribir al participante.');
      return false;
    }
  };

  return (
    <div
      className="uc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enrollment-modal-title"
    >
      <div className="uc-modal-dialog">
        <div className="uc-modal-content">
          <div className="px-4 py-3 border-bottom d-flex justify-content-between align-items-center bg-light">
            <div>
              <h5 id="enrollment-modal-title" className="fw-bold mb-0">
                Inscribir Participante
              </h5>
              <small className="text-muted">{event.title}</small>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar modal de inscripción"
              onClick={onClose}
              disabled={isSubmitting}
            />
          </div>

          <div className="p-4">
            <div className="d-flex justify-content-between align-items-center bg-light rounded-3 p-3 mb-3 border">
              <div>
                <div className="small text-muted">Estado de cupos del evento</div>
                <div className="fw-semibold">
                  {capacity.occupied} / {capacity.max} participantes inscritos
                </div>
              </div>
              <span
                className={`badge rounded-pill px-3 py-2 bg-${capacity.variant} ${
                  capacity.variant === 'warning' ? 'text-dark' : 'text-white'
                }`}
              >
                {capacity.label}
              </span>
            </div>

            {localError && (
              <AlertMessage
                type="danger"
                message={localError}
                onClose={() => setLocalError('')}
                className="mb-3"
              />
            )}

            {capacity.isFull && (
              <AlertMessage
                type="warning"
                message="Este evento ha alcanzado su cupo máximo. Cancela una inscripción existente o aumenta el cupo para registrar nuevos asistentes."
                className="mb-3"
              />
            )}

            {onCreateAndEnroll && (
              <ul className="nav nav-pills nav-fill bg-light p-1 rounded-3 mb-4 border">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link py-2 ${activeTab === 'existing' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab('existing');
                      setLocalError('');
                    }}
                  >
                    <i className="bi bi-person-check me-2" aria-hidden="true" />
                    Participante registrado
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link py-2 ${activeTab === 'new' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab('new');
                      setLocalError('');
                    }}
                  >
                    <i className="bi bi-person-plus me-2" aria-hidden="true" />
                    Registrar e inscribir nuevo
                  </button>
                </li>
              </ul>
            )}

            {activeTab === 'existing' ? (
              <form onSubmit={handleExistingSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="enrollment-participant-select" className="form-label fw-medium">
                    Selecciona un participante <span className="text-danger">*</span>
                  </label>
                  <select
                    id="enrollment-participant-select"
                    className="form-select"
                    value={selectedParticipantId}
                    onChange={(e) => {
                      setSelectedParticipantId(e.target.value);
                      setLocalError('');
                    }}
                    disabled={isSubmitting}
                  >
                    <option value="">-- Seleccionar participante --</option>
                    {participants.map((participant) => {
                      const alreadyIn = isParticipantEnrolled(
                        event.id,
                        participant.id,
                        enrollments
                      );
                      return (
                        <option key={participant.id} value={participant.id}>
                          {participant.fullName} ({participant.documentCode} · {participant.role})
                          {alreadyIn ? ' — Ya inscrito' : ''}
                        </option>
                      );
                    })}
                  </select>
                  <div className="form-text">
                    El sistema valida automáticamente cupos disponibles y evita inscripciones duplicadas.
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                  <button
                    type="button"
                    className="btn btn-uc-outline"
                    onClick={onClose}
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-uc-primary px-4"
                    disabled={isSubmitting || capacity.isFull}
                  >
                    {isSubmitting ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          aria-hidden="true"
                        />
                        Inscribiendo...
                      </>
                    ) : (
                      'Confirmar Inscripción'
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <ParticipantForm
                existingParticipants={participants}
                onSubmit={handleNewParticipantSubmit}
                onCancel={onClose}
                isSubmitting={isSubmitting}
                submitLabel="Registrar e Inscribir"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EnrollmentModal;
