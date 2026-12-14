import React, { useMemo, useState } from 'react';
import {
  filterParticipants,
  formatDateTime,
  PARTICIPANT_ROLES,
} from '../utils/eventHelpers';
import EmptyState from './EmptyState';

function InscribedList({
  enrolledParticipants = [],
  onCancelEnrollment,
  onEnrollClick,
  canEnrollMore = true,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('Todos');

  const filteredList = useMemo(
    () => filterParticipants(enrolledParticipants, { searchTerm, role: roleFilter }),
    [enrolledParticipants, searchTerm, roleFilter]
  );

  const hasFilters = Boolean(searchTerm.trim()) || roleFilter !== 'Todos';

  return (
    <section className="uc-table-card shadow-sm" aria-label="Participantes inscritos">
      <div className="p-3 p-md-4 border-bottom bg-white">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
          <div>
            <h2 className="h5 fw-bold mb-1">Participantes Inscritos</h2>
            <p className="text-muted small mb-0">
              {enrolledParticipants.length}{' '}
              {enrolledParticipants.length === 1
                ? 'asistente confirmado en este evento'
                : 'asistentes confirmados en este evento'}
            </p>
          </div>

          {onEnrollClick && (
            <button
              type="button"
              className="btn btn-uc-primary btn-sm px-3"
              onClick={onEnrollClick}
              disabled={!canEnrollMore}
            >
              <i className="bi bi-person-plus me-2" aria-hidden="true" />
              {canEnrollMore ? 'Inscribir Participante' : 'Cupo Completo'}
            </button>
          )}
        </div>

        <div className="row g-2">
          <div className="col-12 col-md-7">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <i className="bi bi-search" aria-hidden="true" />
              </span>
              <input
                type="search"
                className="form-control border-start-0"
                placeholder="Buscar inscrito por nombre, DNI/código o correo..."
                aria-label="Buscar participantes inscritos"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="col-12 col-sm-8 col-md-3">
            <select
              className="form-select form-select-sm"
              aria-label="Filtrar inscritos por tipo"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="Todos">Todos los perfiles</option>
              {PARTICIPANT_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <div className="col-12 col-sm-4 col-md-2 d-grid">
              <button
                type="button"
                className="btn btn-sm btn-uc-outline"
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('Todos');
                }}
              >
                Limpiar
              </button>
            </div>
          )}
        </div>
      </div>

      {filteredList.length === 0 ? (
        <div className="p-3">
          <EmptyState
            icon="bi-people"
            title={
              enrolledParticipants.length === 0
                ? 'Aún no hay participantes inscritos'
                : 'No se encontraron coincidencias'
            }
            description={
              enrolledParticipants.length === 0
                ? 'Inscribe estudiantes o docentes para empezar a gestionar la asistencia de este evento.'
                : 'Prueba modificando el texto de búsqueda o el filtro de perfil.'
            }
            actionLabel={
              enrolledParticipants.length === 0 && onEnrollClick && canEnrollMore
                ? 'Inscribir primer participante'
                : undefined
            }
            onAction={
              enrolledParticipants.length === 0 && onEnrollClick && canEnrollMore
                ? onEnrollClick
                : undefined
            }
          />
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table uc-table mb-0">
            <thead>
              <tr>
                <th>Participante</th>
                <th>Código / DNI</th>
                <th>Correo institucional</th>
                <th>Tipo</th>
                <th>Fecha de inscripción</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((item) => (
                <tr key={item.enrollmentId}>
                  <td className="fw-semibold text-dark">{item.fullName}</td>
                  <td>
                    <code className="text-dark bg-light px-2 py-1 rounded">
                      {item.documentCode}
                    </code>
                  </td>
                  <td className="text-muted">{item.email}</td>
                  <td>
                    <span
                      className={`badge rounded-pill px-3 py-1 ${
                        item.role === 'Docente'
                          ? 'badge-role-docente'
                          : 'badge-role-estudiante'
                      }`}
                    >
                      {item.role}
                    </span>
                  </td>
                  <td className="small text-muted">{formatDateTime(item.enrolledAt)}</td>
                  <td className="text-end">
                    {onCancelEnrollment && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        aria-label={`Cancelar inscripción de ${item.fullName}`}
                        onClick={() => onCancelEnrollment(item)}
                      >
                        <i className="bi bi-x-circle me-1" aria-hidden="true" />
                        Cancelar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default InscribedList;
