import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';
import EnrollmentModal from '../components/EnrollmentModal';
import EventForm from '../components/EventForm';
import InscribedList from '../components/InscribedList';
import Loader from '../components/Loader';
import enrollmentService from '../services/enrollmentService';
import eventService from '../services/eventService';
import participantService from '../services/participantService';
import {
  canEnrollParticipant,
  formatDate,
  getCapacityStatus,
  getEventTypeBadgeClass,
  isValidUrl,
} from '../utils/eventHelpers';

function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteEventModal, setShowDeleteEventModal] = useState(false);
  const [cancelingEnrollment, setCancelingEnrollment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadEventDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eventData, participantsData, enrollmentsData] = await Promise.all([
        eventService.getEventById(id),
        participantService.getParticipants(),
        enrollmentService.getEnrollmentsByEvent(id),
      ]);
      setEvent(eventData);
      setParticipants(participantsData);
      setEnrollments(enrollmentsData);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el detalle del evento.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEventDetail();
  }, [loadEventDetail]);

  const enrolledParticipants = useMemo(() => {
    return enrollments
      .map((enrollment) => {
        const participant = participants.find(
          (p) => String(p.id) === String(enrollment.participantId)
        );
        if (!participant) return null;
        return {
          ...participant,
          enrollmentId: enrollment.id,
          enrolledAt: enrollment.enrolledAt,
        };
      })
      .filter(Boolean);
  }, [enrollments, participants]);

  const capacity = useMemo(() => {
    if (!event) return null;
    return getCapacityStatus(event.maxCapacity, enrollments.length);
  }, [event, enrollments.length]);

  const handleEnrollExisting = async (targetEvent, participantId) => {
    const check = canEnrollParticipant(targetEvent, participantId, enrollments);
    if (!check.valid) {
      throw new Error(check.reason);
    }

    setIsSubmitting(true);
    try {
      const created = await enrollmentService.createEnrollment({
        eventId: targetEvent.id,
        participantId,
      });
      setEnrollments((prev) => [...prev, created]);
      const participant = participants.find((p) => String(p.id) === String(participantId));
      setFeedback({
        type: 'success',
        message: `${participant?.fullName || 'El participante'} fue inscrito correctamente.`,
      });
      setShowEnrollModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAndEnroll = async (targetEvent, participantData) => {
    setIsSubmitting(true);
    try {
      const newParticipant = await participantService.createParticipant(participantData);
      const createdEnrollment = await enrollmentService.createEnrollment({
        eventId: targetEvent.id,
        participantId: newParticipant.id,
      });
      setParticipants((prev) => [...prev, newParticipant]);
      setEnrollments((prev) => [...prev, createdEnrollment]);
      setFeedback({
        type: 'success',
        message: `${newParticipant.fullName} fue registrado e inscrito en el evento.`,
      });
      setShowEnrollModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmCancelEnrollment = async () => {
    if (!cancelingEnrollment) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await enrollmentService.deleteEnrollment(cancelingEnrollment.enrollmentId);
      setEnrollments((prev) =>
        prev.filter((item) => String(item.id) !== String(cancelingEnrollment.enrollmentId))
      );
      setFeedback({
        type: 'success',
        message: `Se canceló la inscripción de ${cancelingEnrollment.fullName}. El cupo volvió a estar disponible.`,
      });
      setCancelingEnrollment(null);
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'No se pudo cancelar la inscripción.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateEvent = async (formData) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const updated = await eventService.updateEvent(event.id, formData);
      setEvent(updated);
      setShowEditModal(false);
      setFeedback({
        type: 'success',
        message: 'Los datos del evento fueron actualizados correctamente.',
      });
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'No se pudo actualizar el evento.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = async () => {
    setIsSubmitting(true);
    try {
      await enrollmentService.deleteEnrollmentsByEvent(event.id);
      await eventService.deleteEvent(event.id);
      navigate('/', { replace: true });
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'No se pudo eliminar el evento.',
      });
      setShowDeleteEventModal(false);
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <Loader message="Cargando detalle del evento académico..." />;
  }

  if (error || !event) {
    return (
      <div className="py-4">
        <AlertMessage
          type="danger"
          title="No se pudo mostrar el evento"
          message={error || 'El evento solicitado no existe.'}
        />
        <Link to="/" className="btn btn-uc-outline mt-3">
          <i className="bi bi-arrow-left me-2" aria-hidden="true" />
          Volver al listado de eventos
        </Link>
      </div>
    );
  }

  const isVirtual = isValidUrl(event.location);

  return (
    <div>
      <nav aria-label="Ruta de navegación" className="mb-3">
        <ol className="breadcrumb small mb-0">
          <li className="breadcrumb-item">
            <Link to="/" className="text-decoration-none">
              Eventos
            </Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {event.title}
          </li>
        </ol>
      </nav>

      {feedback && (
        <AlertMessage
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
          className="mb-4"
        />
      )}

      <section className="uc-page-header shadow-sm mb-4">
        <div className="row g-4 align-items-start">
          <div className="col-12 col-lg-8">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span
                className={`badge rounded-pill px-3 py-2 fw-semibold ${getEventTypeBadgeClass(
                  event.type
                )}`}
              >
                {event.type}
              </span>
              <span
                className={`badge rounded-pill px-3 py-2 bg-${capacity.variant} ${
                  capacity.variant === 'warning' ? 'text-dark' : 'text-white'
                }`}
              >
                {capacity.label}
              </span>
            </div>

            <h1 className="h2 fw-bold text-dark mb-3">{event.title}</h1>
            <p className="text-secondary mb-4">{event.description}</p>

            <div className="row g-3 small">
              <div className="col-12 col-sm-6">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-calendar3 text-primary fs-5" aria-hidden="true" />
                  <div>
                    <div className="text-muted">Fecha y hora</div>
                    <div className="fw-semibold text-dark">
                      {formatDate(event.date)} · {event.time} hrs
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-sm-6">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-person-badge text-primary fs-5" aria-hidden="true" />
                  <div>
                    <div className="text-muted">Ponente</div>
                    <div className="fw-semibold text-dark">{event.speaker}</div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="d-flex align-items-center gap-2">
                  <i
                    className={`bi ${
                      isVirtual ? 'bi-camera-video' : 'bi-geo-alt'
                    } text-primary fs-5`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-muted">
                      {isVirtual ? 'Enlace de acceso virtual' : 'Ubicación presencial'}
                    </div>
                    {isVirtual ? (
                      <a
                        href={event.location}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fw-semibold text-decoration-none"
                      >
                        {event.location}
                      </a>
                    ) : (
                      <div className="fw-semibold text-dark">{event.location}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="bg-light rounded-4 p-4 border">
              <h2 className="h6 fw-bold text-uppercase text-muted mb-3">
                Control de Cupos
              </h2>
              <div className="d-flex justify-content-between align-items-baseline mb-2">
                <span className="display-6 fw-bold text-dark" data-testid="available-seats-count">
                  {capacity.available}
                </span>
                <span className="text-muted small">
                  {capacity.occupied} / {capacity.max} inscritos
                </span>
              </div>
              <div className="small text-muted mb-2">
                {capacity.available === 1 ? 'Cupo disponible' : 'Cupos disponibles'}
              </div>

              <div
                className="uc-capacity-progress mb-4"
                role="progressbar"
                aria-valuenow={capacity.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`progress-bar bg-${capacity.variant}`}
                  style={{ width: `${capacity.percentage}%`, height: '100%' }}
                />
              </div>

              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-uc-primary"
                  disabled={capacity.isFull}
                  onClick={() => setShowEnrollModal(true)}
                >
                  <i className="bi bi-person-plus me-2" aria-hidden="true" />
                  {capacity.isFull ? 'Cupo lleno' : 'Inscribir Participante'}
                </button>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-uc-outline btn-sm flex-grow-1"
                    onClick={() => setShowEditModal(true)}
                  >
                    <i className="bi bi-pencil-square me-1" aria-hidden="true" />
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm flex-grow-1"
                    onClick={() => setShowDeleteEventModal(true)}
                  >
                    <i className="bi bi-trash me-1" aria-hidden="true" />
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <InscribedList
        enrolledParticipants={enrolledParticipants}
        onCancelEnrollment={setCancelingEnrollment}
        onEnrollClick={() => setShowEnrollModal(true)}
        canEnrollMore={!capacity.isFull}
      />

      <EnrollmentModal
        show={showEnrollModal}
        event={event}
        participants={participants}
        enrollments={enrollments}
        onEnroll={handleEnrollExisting}
        onCreateAndEnroll={handleCreateAndEnroll}
        onClose={() => setShowEnrollModal(false)}
        isSubmitting={isSubmitting}
      />

      {showEditModal && (
        <div
          className="uc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-detail-modal-title"
        >
          <div className="uc-modal-dialog">
            <div className="uc-modal-content">
              <div className="px-4 py-3 border-bottom d-flex justify-content-between align-items-center bg-light">
                <h5 id="edit-detail-modal-title" className="fw-bold mb-0">
                  Editar Evento Académico
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar modal de edición"
                  onClick={() => setShowEditModal(false)}
                  disabled={isSubmitting}
                />
              </div>
              <div className="p-4">
                <EventForm
                  initialData={event}
                  minCapacity={Math.max(1, enrollments.length)}
                  onSubmit={handleUpdateEvent}
                  onCancel={() => setShowEditModal(false)}
                  isSubmitting={isSubmitting}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(cancelingEnrollment)}
        title="Cancelar inscripción"
        message={
          cancelingEnrollment
            ? `¿Deseas cancelar la inscripción de ${cancelingEnrollment.fullName} en "${event.title}"?`
            : ''
        }
        confirmLabel="Sí, cancelar inscripción"
        variant="danger"
        loading={isSubmitting}
        onConfirm={handleConfirmCancelEnrollment}
        onCancel={() => setCancelingEnrollment(null)}
      />

      <ConfirmModal
        show={showDeleteEventModal}
        title="Eliminar evento académico"
        message={`¿Estás seguro de eliminar "${event.title}" y todas sus inscripciones?`}
        confirmLabel="Sí, eliminar evento"
        variant="danger"
        loading={isSubmitting}
        onConfirm={handleDeleteEvent}
        onCancel={() => setShowDeleteEventModal(false)}
      />
    </div>
  );
}

export default EventDetailPage;
