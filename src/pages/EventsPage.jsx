import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import EnrollmentModal from '../components/EnrollmentModal';
import EventCard from '../components/EventCard';
import EventForm from '../components/EventForm';
import Loader from '../components/Loader';
import SearchFilterBar from '../components/SearchFilterBar';
import enrollmentService from '../services/enrollmentService';
import eventService from '../services/eventService';
import participantService from '../services/participantService';
import {
  calculateAvailableSeats,
  canEnrollParticipant,
  filterEvents,
  formatDate,
  getCapacityStatus,
  getEnrolledCount,
  getEventTypeBadgeClass,
} from '../utils/eventHelpers';

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Filtros y vista
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('Todos');
  const [viewMode, setViewMode] = useState('cards');

  // Modales y estado de guardado
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [enrollingEvent, setEnrollingEvent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eventsData, participantsData, enrollmentsData] = await Promise.all([
        eventService.getEvents(),
        participantService.getParticipants(),
        enrollmentService.getEnrollments(),
      ]);
      setEvents(eventsData);
      setParticipants(participantsData);
      setEnrollments(enrollmentsData);
    } catch (err) {
      setError(err.message || 'Error al cargar los eventos académicos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredEvents = useMemo(
    () => filterEvents(events, { searchTerm, type: selectedType }),
    [events, searchTerm, selectedType]
  );

  const stats = useMemo(() => {
    const totalAvailableSeats = events.reduce((acc, event) => {
      const enrolled = getEnrolledCount(event.id, enrollments);
      return acc + calculateAvailableSeats(event.maxCapacity, enrolled);
    }, 0);

    return {
      totalEvents: events.length,
      totalAvailableSeats,
      totalEnrollments: enrollments.length,
      totalParticipants: participants.length,
    };
  }, [events, enrollments, participants]);

  const handleOpenCreateModal = () => {
    setEditingEvent(null);
    setShowEventModal(true);
  };

  const handleOpenEditModal = (event) => {
    setEditingEvent(event);
    setShowEventModal(true);
  };

  const handleCloseEventModal = () => {
    if (!isSubmitting) {
      setShowEventModal(false);
      setEditingEvent(null);
    }
  };

  const handleSaveEvent = async (formData) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (editingEvent) {
        const updated = await eventService.updateEvent(editingEvent.id, formData);
        setEvents((prev) =>
          prev.map((item) => (String(item.id) === String(updated.id) ? updated : item))
        );
        setFeedback({
          type: 'success',
          message: `El evento "${updated.title}" fue actualizado correctamente.`,
        });
      } else {
        const created = await eventService.createEvent(formData);
        setEvents((prev) => [created, ...prev]);
        setFeedback({
          type: 'success',
          message: `El evento "${created.title}" fue registrado correctamente.`,
        });
      }
      setShowEventModal(false);
      setEditingEvent(null);
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'No se pudo guardar el evento.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDeleteEvent = async () => {
    if (!deletingEvent) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await enrollmentService.deleteEnrollmentsByEvent(deletingEvent.id);
      await eventService.deleteEvent(deletingEvent.id);
      setEvents((prev) => prev.filter((item) => String(item.id) !== String(deletingEvent.id)));
      setEnrollments((prev) =>
        prev.filter((item) => String(item.eventId) !== String(deletingEvent.id))
      );
      setFeedback({
        type: 'success',
        message: `El evento "${deletingEvent.title}" fue eliminado correctamente.`,
      });
      setDeletingEvent(null);
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'No se pudo eliminar el evento.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEnrollExisting = async (event, participantId) => {
    const check = canEnrollParticipant(event, participantId, enrollments);
    if (!check.valid) {
      throw new Error(check.reason);
    }

    setIsSubmitting(true);
    try {
      const createdEnrollment = await enrollmentService.createEnrollment({
        eventId: event.id,
        participantId,
      });
      setEnrollments((prev) => [...prev, createdEnrollment]);
      const participant = participants.find((p) => String(p.id) === String(participantId));
      setFeedback({
        type: 'success',
        message: `${participant?.fullName || 'El participante'} fue inscrito en "${event.title}".`,
      });
      setEnrollingEvent(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAndEnroll = async (event, participantData) => {
    setIsSubmitting(true);
    try {
      const newParticipant = await participantService.createParticipant(participantData);
      const createdEnrollment = await enrollmentService.createEnrollment({
        eventId: event.id,
        participantId: newParticipant.id,
      });
      setParticipants((prev) => [...prev, newParticipant]);
      setEnrollments((prev) => [...prev, createdEnrollment]);
      setFeedback({
        type: 'success',
        message: `${newParticipant.fullName} fue registrado e inscrito en "${event.title}".`,
      });
      setEnrollingEvent(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedType('Todos');
  };

  return (
    <div>
      <header className="uc-page-header shadow-sm mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <span className="badge rounded-pill badge-type-conferencia px-3 py-1 mb-2">
              Facultad de Ingeniería · Gestión de Eventos
            </span>
            <h1 className="h3 fw-bold mb-1 text-dark">Eventos Académicos Universitarios</h1>
            <p className="text-muted mb-0">
              Administra conferencias, talleres y seminarios, controla cupos en tiempo real y gestiona inscripciones de estudiantes y docentes.
            </p>
          </div>
          <div className="d-flex gap-2 flex-shrink-0">
            <Link to="/participants" className="btn btn-uc-outline">
              <i className="bi bi-people me-2" aria-hidden="true" />
              Directorio
            </Link>
            <button
              type="button"
              className="btn btn-uc-primary"
              onClick={handleOpenCreateModal}
            >
              <i className="bi bi-plus-circle me-2" aria-hidden="true" />
              Registrar Evento
            </button>
          </div>
        </div>
      </header>

      {/* Indicadores clave */}
      <section className="row g-3 mb-4" aria-label="Resumen de eventos">
        <div className="col-6 col-lg-3">
          <div className="uc-stat-card d-flex align-items-center gap-3">
            <div className="uc-stat-icon" style={{ backgroundColor: '#ede9fe', color: '#6d28d9' }}>
              <i className="bi bi-calendar2-week" aria-hidden="true" />
            </div>
            <div>
              <div className="small text-muted">Eventos activos</div>
              <div className="uc-stat-value">{stats.totalEvents}</div>
            </div>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="uc-stat-card d-flex align-items-center gap-3">
            <div className="uc-stat-icon" style={{ backgroundColor: '#d1fae5', color: '#059669' }}>
              <i className="bi bi-ticket-perforated" aria-hidden="true" />
            </div>
            <div>
              <div className="small text-muted">Cupos disponibles</div>
              <div className="uc-stat-value">{stats.totalAvailableSeats}</div>
            </div>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="uc-stat-card d-flex align-items-center gap-3">
            <div className="uc-stat-icon" style={{ backgroundColor: '#dbeafe', color: '#1d4ed8' }}>
              <i className="bi bi-person-check" aria-hidden="true" />
            </div>
            <div>
              <div className="small text-muted">Inscripciones</div>
              <div className="uc-stat-value">{stats.totalEnrollments}</div>
            </div>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="uc-stat-card d-flex align-items-center gap-3">
            <div className="uc-stat-icon" style={{ backgroundColor: '#fef3c7', color: '#b45309' }}>
              <i className="bi bi-people" aria-hidden="true" />
            </div>
            <div>
              <div className="small text-muted">Participantes</div>
              <div className="uc-stat-value">{stats.totalParticipants}</div>
            </div>
          </div>
        </div>
      </section>

      {feedback && (
        <AlertMessage
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
          className="mb-4"
        />
      )}

      {error && (
        <AlertMessage
          type="danger"
          title="Error de conexión"
          message={error}
          onClose={() => setError('')}
          className="mb-4"
        />
      )}

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalResults={filteredEvents.length}
        totalEvents={events.length}
        onResetFilters={handleResetFilters}
        onCreateClick={handleOpenCreateModal}
      />

      {loading ? (
        <Loader message="Cargando eventos académicos..." />
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon="bi-calendar-x"
          title={
            events.length === 0
              ? 'No hay eventos académicos registrados'
              : 'No se encontraron eventos con esos criterios'
          }
          description={
            events.length === 0
              ? 'Comienza registrando la primera conferencia, taller o seminario de la universidad.'
              : 'Prueba buscando otro término o restablece el filtro de tipo de evento.'
          }
          actionLabel={events.length === 0 ? 'Registrar primer evento' : 'Limpiar filtros'}
          onAction={events.length === 0 ? handleOpenCreateModal : handleResetFilters}
        />
      ) : viewMode === 'cards' ? (
        <section className="row g-4" aria-label="Listado de eventos en tarjetas">
          {filteredEvents.map((event) => (
            <div key={event.id} className="col-12 col-md-6 col-xl-4">
              <EventCard
                event={event}
                enrolledCount={getEnrolledCount(event.id, enrollments)}
                onEdit={handleOpenEditModal}
                onDelete={setDeletingEvent}
                onEnroll={setEnrollingEvent}
              />
            </div>
          ))}
        </section>
      ) : (
        <section className="uc-table-card shadow-sm" aria-label="Listado de eventos en tabla">
          <div className="table-responsive">
            <table className="table uc-table mb-0">
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Tipo</th>
                  <th>Fecha y hora</th>
                  <th>Ponente</th>
                  <th>Cupos</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => {
                  const enrolledCount = getEnrolledCount(event.id, enrollments);
                  const capacity = getCapacityStatus(event.maxCapacity, enrolledCount);
                  return (
                    <tr key={event.id}>
                      <td>
                        <Link
                          to={`/events/${event.id}`}
                          className="fw-semibold text-dark text-decoration-none d-block"
                        >
                          {event.title}
                        </Link>
                        <small className="text-muted">{event.location}</small>
                      </td>
                      <td>
                        <span
                          className={`badge rounded-pill px-3 py-1 ${getEventTypeBadgeClass(
                            event.type
                          )}`}
                        >
                          {event.type}
                        </span>
                      </td>
                      <td className="small text-nowrap">
                        <div>{formatDate(event.date)}</div>
                        <div className="text-muted">{event.time} hrs</div>
                      </td>
                      <td className="small">{event.speaker}</td>
                      <td>
                        <span
                          className={`badge rounded-pill bg-${capacity.variant} ${
                            capacity.variant === 'warning' ? 'text-dark' : 'text-white'
                          }`}
                        >
                          {capacity.label}
                        </span>
                        <div className="small text-muted mt-1">
                          {capacity.occupied} / {capacity.max} inscritos
                        </div>
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="btn-group btn-group-sm">
                          <Link
                            to={`/events/${event.id}`}
                            className="btn btn-uc-outline"
                            title="Ver detalle"
                          >
                            <i className="bi bi-eye" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-uc-primary"
                            disabled={capacity.isFull}
                            onClick={() => setEnrollingEvent(event)}
                            title="Inscribir participante"
                          >
                            <i className="bi bi-person-plus" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => handleOpenEditModal(event)}
                            aria-label={`Editar ${event.title}`}
                          >
                            <i className="bi bi-pencil-square" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => setDeletingEvent(event)}
                            aria-label={`Eliminar ${event.title}`}
                          >
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal de creación / edición de evento */}
      {showEventModal && (
        <div
          className="uc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
        >
          <div className="uc-modal-dialog">
            <div className="uc-modal-content">
              <div className="px-4 py-3 border-bottom d-flex justify-content-between align-items-center bg-light">
                <h5 id="event-modal-title" className="fw-bold mb-0">
                  {editingEvent ? 'Editar Evento Académico' : 'Registrar Nuevo Evento'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar formulario de evento"
                  onClick={handleCloseEventModal}
                  disabled={isSubmitting}
                />
              </div>
              <div className="p-4">
                <EventForm
                  initialData={editingEvent}
                  minCapacity={
                    editingEvent ? Math.max(1, getEnrolledCount(editingEvent.id, enrollments)) : 1
                  }
                  onSubmit={handleSaveEvent}
                  onCancel={handleCloseEventModal}
                  isSubmitting={isSubmitting}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de inscripción de participante */}
      <EnrollmentModal
        show={Boolean(enrollingEvent)}
        event={enrollingEvent}
        participants={participants}
        enrollments={enrollments}
        onEnroll={handleEnrollExisting}
        onCreateAndEnroll={handleCreateAndEnroll}
        onClose={() => setEnrollingEvent(null)}
        isSubmitting={isSubmitting}
      />

      {/* Modal de confirmación de eliminación */}
      <ConfirmModal
        show={Boolean(deletingEvent)}
        title="Eliminar evento académico"
        message={
          deletingEvent
            ? `¿Estás seguro de eliminar "${deletingEvent.title}"? También se eliminarán sus inscripciones asociadas. Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Sí, eliminar evento"
        variant="danger"
        loading={isSubmitting}
        onConfirm={handleConfirmDeleteEvent}
        onCancel={() => setDeletingEvent(null)}
      />
    </div>
  );
}

export default EventsPage;
