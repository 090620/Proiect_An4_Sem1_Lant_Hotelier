import { useState } from 'react';
import FormError from './FormError.jsx';

// Un camp al formularului, in functie de tipul lui din configuratia resursei.
function Field({ field, value, values, options, onChange }) {
  if (field.type === 'textarea') {
    return (
      <label>
        {field.label}
        <textarea
          className="field"
          rows={3}
          maxLength={field.maxLength}
          value={value}
          onChange={(event) => onChange(field.name, event.target.value)}
        />
      </label>
    );
  }

  if (field.type === 'select') {
    return (
      <label>
        {field.label}
        <select
          className="field"
          value={value}
          required={field.required}
          onChange={(event) => onChange(field.name, event.target.value)}
        >
          <option value="">Alege...</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (field.type === 'hotels') {
    // Hotelurile se aleg doar din lantul selectat.
    const chainId = values[field.dependsOn];
    const hotels = options.filter((hotel) => String(hotel.chainId) === String(chainId));
    return (
      <fieldset className="check-group">
        <legend>{field.label}</legend>
        {!chainId && <p className="muted hint">Alege mai întâi lanțul.</p>}
        {chainId && hotels.length === 0 && <p className="muted hint">Lanțul nu are hoteluri.</p>}
        {hotels.map((hotel) => (
          <label key={hotel.id} className="check">
            <input
              type="checkbox"
              checked={value.includes(hotel.id)}
              onChange={(event) =>
                onChange(
                  field.name,
                  event.target.checked
                    ? [...value, hotel.id]
                    : value.filter((id) => id !== hotel.id),
                )
              }
            />
            {hotel.name}
          </label>
        ))}
      </fieldset>
    );
  }

  return (
    <label>
      {field.label}
      <input
        type={field.type === 'datetime' ? 'datetime-local' : field.type}
        value={value}
        required={field.required}
        maxLength={field.maxLength}
        step={field.step}
        min={field.min}
        max={field.max}
        placeholder={field.placeholder}
        onChange={(event) => onChange(field.name, event.target.value)}
      />
    </label>
  );
}

// Formular generic de adaugare / modificare, construit din lista de campuri a resursei.
export default function AdminForm({
  resource,
  initialValues,
  references,
  editing,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(name, value) {
    setValues((current) => {
      const next = { ...current, [name]: value };
      // Cand se schimba lantul, hotelurile alese pentru lantul vechi nu mai sunt valabile.
      for (const field of resource.fields) {
        if (field.dependsOn === name) {
          next[field.name] = [];
        }
      }
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(resource.toPayload(values));
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  }

  return (
    <form className="card admin-form" onSubmit={handleSubmit}>
      <h2>{editing ? `Modifică ${resource.definite}` : `Adaugă ${resource.singular}`}</h2>
      {resource.hint && <p className="muted hint">{resource.hint}</p>}
      <div className="admin-fields">
        {resource.fields.map((field) => (
          <Field
            key={field.name}
            field={field}
            value={values[field.name]}
            values={values}
            options={
              field.optionsFrom ? (references[field.optionsFrom] ?? []) : (references.hotels ?? [])
            }
            onChange={handleChange}
          />
        ))}
      </div>
      <FormError error={error} />
      <div className="form-actions">
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Se salvează...' : 'Salvează'}
        </button>
        <button type="button" className="button button-outline" onClick={onCancel}>
          Renunță
        </button>
      </div>
    </form>
  );
}
