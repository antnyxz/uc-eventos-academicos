import React, { useEffect, useState } from 'react';
import { PARTICIPANT_ROLES, validateParticipantForm } from '../utils/eventHelpers';

const EMPTY_PARTICIPANT = {
  fullName: '',
  documentCode: '',
  email: '',
  role: 'Estudiante',
};

function ParticipantForm({
  initialData = null,
  existingParticipants = [],
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel,
}) {
  const [formValues, setFormValues] = useState(EMPTY_PARTICIPANT);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormValues({
        fullName: initialData.fullName || '',
        documentCode: initialData.documentCode || '',
        email: initialData.email || '',
        role: initialData.role || 'Estudiante',
      });
    } else {
      setFormValues(EMPTY_PARTICIPANT);
    }
    setErrors({});
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateParticipantForm(
      formValues,
      existingParticipants,
      initialData?.id || null
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const result = await onSubmit({
      fullName: formValues.fullName.trim(),
      documentCode: formValues.documentCode.trim(),
      email: formValues.email.trim().toLowerCase(),
      role: formValues.role,
    });

    if (result !== false && !initialData?.id) {
      setFormValues(EMPTY_PARTICIPANT);
      setErrors({});
    }
  };

  const isEditing = Boolean(initialData?.id);
  const resolvedSubmitLabel =
    submitLabel || (isEditing ? 'Guardar Cambios' : 'Registrar Participante');

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="participant-fullName" className="form-label fw-medium">
            Nombres y apellidos <span className="text-danger">*</span>
          </label>
          <input
            id="participant-fullName"
            name="fullName"
            type="text"
            className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
            placeholder="Ej. Ana María Pérez Torres"
            value={formValues.fullName}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
        </div>

        <div className="col-12 col-sm-6">
          <label htmlFor="participant-documentCode" className="form-label fw-medium">
            Código / DNI <span className="text-danger">*</span>
          </label>
          <input
            id="participant-documentCode"
            name="documentCode"
            type="text"
            className={`form-control ${errors.documentCode ? 'is-invalid' : ''}`}
            placeholder="Ej. 74829103"
            value={formValues.documentCode}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.documentCode && (
            <div className="invalid-feedback">{errors.documentCode}</div>
          )}
        </div>

        <div className="col-12 col-sm-6">
          <label htmlFor="participant-role" className="form-label fw-medium">
            Tipo de participante <span className="text-danger">*</span>
          </label>
          <select
            id="participant-role"
            name="role"
            className={`form-select ${errors.role ? 'is-invalid' : ''}`}
            value={formValues.role}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {PARTICIPANT_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          {errors.role && <div className="invalid-feedback">{errors.role}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="participant-email" className="form-label fw-medium">
            Correo institucional <span className="text-danger">*</span>
          </label>
          <input
            id="participant-email"
            name="email"
            type="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            placeholder="Ej. codigo@continental.edu.pe"
            value={formValues.email}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
        {onCancel && (
          <button
            type="button"
            className="btn btn-uc-outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="btn btn-uc-primary px-4"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
              Guardando...
            </>
          ) : (
            resolvedSubmitLabel
          )}
        </button>
      </div>
    </form>
  );
}

export default ParticipantForm;
