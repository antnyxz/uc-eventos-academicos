import React from 'react';
import { Link } from 'react-router-dom';
import {
  formatDate,
  getCapacityStatus,
  getEventTypeBadgeClass,
  isValidUrl,
} from '../utils/eventHelpers';

function EventCard({ event, enrolledCount = 0, onEdit, onDelete, onEnroll }) {
  const capacity = getCapacityStatus(event.maxCapacity, enrolledCount);
  const typeBadgeClass = getEventTypeBadgeClass(event.type);
  const isVirtual = isValidUrl(event.location);

  return (
    <article className="card uc-event-card h-100" data-testid={`event-card-${event.id}`}>
      <div className="card-body d-flex flex-column p-4">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          <span className={`badge rounded-pill px-3 py-2 fw-semibold ${typeBadgeClass}`}>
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

        <h3 className="h5 fw-bold mb-2">
          <Link
            to={`/events/${event.id}`}
            className="text-decoration-none text-dark stretched-link-title"
          >
            {event.title}
          </Link>
        </h3>

        <p className="text-muted small uc-line-clamp-2 mb-3">{event.description}</p>

        <ul className="list-unstyled small text-secondary mb-4 d-flex flex-column gap-2">
          <li className="d-flex align-items-center gap-2">
            <i className="bi bi-calendar3 text-primary" aria-hidden="true" />
            <span>
              {formatDate(event.date)} · {event.time} hrs
            </span>
          </li>
          <li className="d-flex align-items-center gap-2">
            <i
              className={`bi ${isVirtual ? 'bi-camera-video' : 'bi-geo-alt'} text-primary`}
              aria-hidden="true"
            />
            {isVirtual ? (
              <a
                href={event.location}
                target="_blank"
                rel="noopener noreferrer"
                className="text-truncate text-decoration-none"
              >
                Enlace virtual
              </a>
            ) : (
              <span className="text-truncate">{event.location}</span>
            )}
          </li>
          <li className="d-flex align-items-center gap-2">
            <i className="bi bi-person-badge text-primary" aria-hidden="true" />
            <span className="text-truncate">{event.speaker}</span>
          </li>
        </ul>

        <div className="mt-auto">
          <div className="d-flex justify-content-between align-items-center small mb-1">
            <span className="text-muted">Ocupación de cupos</span>
            <span className="fw-semibold text-dark">
              {capacity.occupied} / {capacity.max} inscritos
            </span>
          </div>
          <div
            className="uc-capacity-progress mb-3"
            role="progressbar"
            aria-valuenow={capacity.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Ocupación del evento ${event.title}`}
          >
            <div
              className={`progress-bar bg-${capacity.variant}`}
              style={{ width: `${capacity.percentage}%`, height: '100%' }}
            />
          </div>

          <div className="d-flex flex-wrap gap-2 pt-2 border-top">
            <Link
              to={`/events/${event.id}`}
              className="btn btn-sm btn-uc-outline flex-grow-1"
            >
              <i className="bi bi-eye me-1" aria-hidden="true" />
              Ver detalle
            </Link>

            {onEnroll && (
              <button
                type="button"
                className="btn btn-sm btn-uc-primary flex-grow-1"
                disabled={capacity.isFull}
                onClick={() => onEnroll(event)}
              >
                <i className="bi bi-person-plus me-1" aria-hidden="true" />
                {capacity.isFull ? 'Sin cupos' : 'Inscribir'}
              </button>
            )}

            {onEdit && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                aria-label={`Editar ${event.title}`}
                title="Editar evento"
                onClick={() => onEdit(event)}
              >
                <i className="bi bi-pencil-square" aria-hidden="true" />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                aria-label={`Eliminar ${event.title}`}
                title="Eliminar evento"
                onClick={() => onDelete(event)}
              >
                <i className="bi bi-trash" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default EventCard;
