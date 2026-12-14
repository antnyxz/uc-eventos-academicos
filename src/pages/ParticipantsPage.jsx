import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import ParticipantForm from '../components/ParticipantForm';
import enrollmentService from '../services/enrollmentService';
import participantService from '../services/participantService';
import { filterParticipants, PARTICIPANT_ROLES } from '../utils/eventHelpers';

function ParticipantsPage() {
  const [participants, setParticipants] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('Todos');
  const [editingParticipant, setEditingParticipant] = useState(null);
  const [deletingParticipant, setDeletingParticipant] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [participantsData, enrollmentsData] = await Promise.all([
        participantService.getParticipants(),
        enrollmentService.getEnrollments(),
      ]);
      setParticipants(participantsData);
      setEnrollments(enrollmentsData);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el directorio de participantes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredParticipants = useMemo(
    () => filterParticipants(participants, { searchTerm, role: roleFilter }),
    [participants, searchTerm, roleFilter]
  );

  const counts = useMemo(() => {
    const students = participants.filter((p) => p.role === 'Estudiante').length;
    const teachers = participants.filter((p) => p.role === 'Docente').length;
    return {
      total: participants.length,
      students,
      teachers,
    };
  }, [participants]);

  const getParticipantEnrollmentCount = (participantId) =>
    enrollments.filter((e) => String(e.participantId) === String(participantId)).length;

  const handleSaveParticipant = async (formData) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (editingParticipant) {
        const updated = await participantService.updateParticipant(
          editingParticipant.id,
          formData
        );
        setParticipants((prev) =>
          prev.map((item) => (String(item.id) === String(updated.id) ? updated : item))
        );
        setEditingParticipant(null);
        setFeedback({
          type: 'success',
          message: `Los datos de ${updated.fullName} fueron actualizados correctamente.`,
        });
      } else {
        const created = await participantService.createParticipant(formData);
        setParticipants((prev) => [created, ...prev]);
        setFeedback({
          type: 'success',
          message: `El participante ${created.fullName} fue registrado correctamente.`,
        });
      }
      return true;
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'No se pudo guardar el participante.',
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingParticipant) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await enrollmentService.deleteEnrollmentsByParticipant(deletingParticipant.id);
      await participantService.deleteParticipant(deletingParticipant.id);
      setParticipants((prev) =>
        prev.filter((item) => String(item.id) !== String(deletingParticipant.id))
      );
      setEnrollments((prev) =>
        prev.filter((item) => String(item.participantId) !== String(deletingParticipant.id))
      );
      if (editingParticipant && String(editingParticipant.id) === String(deletingParticipant.id)) {
        setEditingParticipant(null);
      }
      setFeedback({
        type: 'success',
        message: `El participante ${deletingParticipant.fullName} fue eliminado correctamente.`,
      });
      setDeletingParticipant(null);
    } catch (err) {
      setFeedback({
        type: 'danger',
        message: err.message || 'No se pudo eliminar al participante.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <header className="uc-page-header shadow-sm mb-4">
        <span className="badge rounded-pill badge-role-estudiante px-3 py-1 mb-2">
          Comunidad Universitaria
        </span>
        <h1 className="h3 fw-bold text-dark mb-1">Gestión de Participantes</h1>
        <p className="text-muted mb-0">
          Registra estudiantes y docentes de la Universidad Continental para inscribirlos rápidamente en los eventos académicos.
        </p>
      </header>

      <section className="row g-3 mb-4" aria-label="Indicadores de participantes">
        <div className="col-4">
          <div className="uc-stat-card">
            <div className="small text-muted">Total registrados</div>
            <div className="uc-stat-value">{counts.total}</div>
          </div>
        </div>
        <div className="col-4">
          <div className="uc-stat-card">
            <div className="small text-muted">Estudiantes</div>
            <div className="uc-stat-value">{counts.students}</div>
          </div>
        </div>
        <div className="col-4">
          <div className="uc-stat-card">
            <div className="small text-muted">Docentes</div>
            <div className="uc-stat-value">{counts.teachers}</div>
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
          title="Error al cargar participantes"
          message={error}
          onClose={() => setError('')}
          className="mb-4"
        />
      )}

      <div className="row g-4 align-items-start">
        <div className="col-12 col-lg-4">
          <div className="bg-white border rounded-4 p-4 shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0">
                {editingParticipant ? 'Editar Participante' : 'Registrar Participante'}
              </h2>
              {editingParticipant && (
                <span className="badge text-bg-warning">Editando</span>
              )}
            </div>
            <ParticipantForm
              initialData={editingParticipant}
              existingParticipants={participants}
              onSubmit={handleSaveParticipant}
              onCancel={editingParticipant ? () => setEditingParticipant(null) : undefined}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="uc-table-card shadow-sm">
            <div className="p-3 p-md-4 border-bottom bg-white">
              <div className="row g-2 align-items-center">
                <div className="col-12 col-md-7">
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <i className="bi bi-search" aria-hidden="true" />
                    </span>
                    <input
                      type="search"
                      className="form-control border-start-0"
                      placeholder="Buscar por nombre, DNI/código o correo..."
                      aria-label="Buscar participantes"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-12 col-md-5">
                  <select
                    className="form-select form-select-sm"
                    aria-label="Filtrar participantes por tipo"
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
              </div>
            </div>

            {loading ? (
              <Loader message="Cargando directorio de participantes..." />
            ) : filteredParticipants.length === 0 ? (
              <div className="p-3">
                <EmptyState
                  icon="bi-person-x"
                  title="No se encontraron participantes"
                  description="Registra un nuevo estudiante o docente desde el formulario o ajusta tus filtros."
                />
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table uc-table mb-0">
                  <thead>
                    <tr>
                      <th>Participante</th>
                      <th>Código / DNI</th>
                      <th>Tipo</th>
                      <th>Eventos</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParticipants.map((participant) => (
                      <tr key={participant.id}>
                        <td>
                          <div className="fw-semibold text-dark">{participant.fullName}</div>
                          <small className="text-muted">{participant.email}</small>
                        </td>
                        <td>
                          <code className="text-dark bg-light px-2 py-1 rounded">
                            {participant.documentCode}
                          </code>
                        </td>
                        <td>
                          <span
                            className={`badge rounded-pill px-3 py-1 ${
                              participant.role === 'Docente'
                                ? 'badge-role-docente'
                                : 'badge-role-estudiante'
                            }`}
                          >
                            {participant.role}
                          </span>
                        </td>
                        <td>
                          <span className="badge rounded-pill text-bg-light border">
                            {getParticipantEnrollmentCount(participant.id)}
                          </span>
                        </td>
                        <td className="text-end text-nowrap">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary me-1"
                            aria-label={`Editar a ${participant.fullName}`}
                            onClick={() => setEditingParticipant(participant)}
                          >
                            <i className="bi bi-pencil-square" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            aria-label={`Eliminar a ${participant.fullName}`}
                            onClick={() => setDeletingParticipant(participant)}
                          >
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        show={Boolean(deletingParticipant)}
        title="Eliminar participante"
        message={
          deletingParticipant
            ? `¿Estás seguro de eliminar a ${deletingParticipant.fullName}? También se cancelarán sus inscripciones activas.`
            : ''
        }
        confirmLabel="Sí, eliminar"
        variant="danger"
        loading={isSubmitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingParticipant(null)}
      />
    </div>
  );
}

export default ParticipantsPage;
