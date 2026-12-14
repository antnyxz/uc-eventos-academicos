import React, { useEffect, useState } from 'react';
import { EVENT_TYPES, validateEventForm } from '../utils/eventHelpers';

const EMPTY_FORM = {
  title: '',
  type: 'Conferencia',
  description: '',
  date: '',
  time: '',
  location: '',
  speaker: '',
  maxCapacity: '',
};

function EventForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  minCapacity = 1,
}) {
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormValues({
        title: initialData.title || '',
        type: initialData.type || 'Conferencia',
        description: initialData.description || '',
        date: initialData.date || '',
        time: initialData.time || '',
        location: initialData.location || '',
        speaker: initialData.speaker || '',
        maxCapacity:
          initialData.maxCapacity !== undefined && initialData.maxCapacity !== null
            ? String(initialData.maxCapacity)
            : '',
      });
    } else {
      setFormValues(EMPTY_FORM);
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

    const validation = validateEventForm(formValues);
    const nextErrors = { ...validation.errors };

    const numericCapacity = Number(formValues.maxCapacity);
    if (!nextErrors.maxCapacity && numericCapacity < minCapacity) {
      nextErrors.maxCapacity = `El cupo máximo no puede ser menor a los ${minCapacity} participantes ya inscritos.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    await onSubmit({
      ...formValues,
      maxCapacity: numericCapacity,
    });
  };

  const isEditing = Boolean(initialData?.id);

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="event-title" className="form-label fw-medium">
            Título del evento <span className="text-danger">*</span>
          </label>
          <input
            id="event-title"
            name="title"
            type="text"
            className={`form-control ${errors.title ? 'is-invalid' : ''}`}
            placeholder="Ej. Conferencia de Desarrollo Web Moderno"
            value={formValues.title}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.title && <div className="invalid-feedback">{errors.title}</div>}
        </div>

        <div className="col-12 col-md-6">
          <label htmlFor="event-type" className="form-label fw-medium">
            Tipo de evento <span className="text-danger">*</span>
          </label>
          <select
            id="event-type"
            name="type"
            className={`form-select ${errors.type ? 'is-invalid' : ''}`}
            value={formValues.type}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            {EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.type && <div className="invalid-feedback">{errors.type}</div>}
        </div>

        <div className="col-12 col-md-6">
          <label htmlFor="event-speaker" className="form-label fw-medium">
            Ponente <span className="text-danger">*</span>
          </label>
          <input
            id="event-speaker"
            name="speaker"
            type="text"
            className={`form-control ${errors.speaker ? 'is-invalid' : ''}`}
            placeholder="Ej. Mg. Ana Torres Huamán"
            value={formValues.speaker}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.speaker && <div className="invalid-feedback">{errors.speaker}</div>}
        </div>

        <div className="col-12 col-sm-6 col-md-4">
          <label htmlFor="event-date" className="form-label fw-medium">
            Fecha <span className="text-danger">*</span>
          </label>
          <input
            id="event-date"
            name="date"
            type="date"
            className={`form-control ${errors.date ? 'is-invalid' : ''}`}
            value={formValues.date}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.date && <div className="invalid-feedback">{errors.date}</div>}
        </div>

        <div className="col-12 col-sm-6 col-md-4">
          <label htmlFor="event-time" className="form-label fw-medium">
            Hora <span className="text-danger">*</span>
          </label>
          <input
            id="event-time"
            name="time"
            type="time"
            className={`form-control ${errors.time ? 'is-invalid' : ''}`}
            value={formValues.time}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.time && <div className="invalid-feedback">{errors.time}</div>}
        </div>

        <div className="col-12 col-md-4">
          <label htmlFor="event-capacity" className="form-label fw-medium">
            Cupo máximo <span className="text-danger">*</span>
          </label>
          <input
            id="event-capacity"
            name="maxCapacity"
            type="number"
            min={minCapacity}
            max={1000}
            className={`form-control ${errors.maxCapacity ? 'is-invalid' : ''}`}
            placeholder="Ej. 50"
            value={formValues.maxCapacity}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.maxCapacity && (
            <div className="invalid-feedback">{errors.maxCapacity}</div>
          )}
        </div>

        <div className="col-12">
          <label htmlFor="event-location" className="form-label fw-medium">
            Lugar o enlace virtual <span className="text-danger">*</span>
          </label>
          <input
            id="event-location"
            name="location"
            type="text"
            className={`form-control ${errors.location ? 'is-invalid' : ''}`}
            placeholder="Ej. Auditorio Campus Huancayo o https://zoom.us/j/..."
            value={formValues.location}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.location && <div className="invalid-feedback">{errors.location}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="event-description" className="form-label fw-medium">
            Descripción <span className="text-danger">*</span>
          </label>
          <textarea
            id="event-description"
            name="description"
            rows="3"
            className={`form-control ${errors.description ? 'is-invalid' : ''}`}
            placeholder="Describe los objetivos, temática y público objetivo del evento..."
            value={formValues.description}
            onChange={handleChange}
            disabled={isSubmitting}
          />
          {errors.description && (
            <div className="invalid-feedback">{errors.description}</div>
          )}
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
          ) : isEditing ? (
            'Guardar Cambios'
          ) : (
            'Registrar Evento'
          )}
        </button>
      </div>
    </form>
  );
}

export default EventForm;
