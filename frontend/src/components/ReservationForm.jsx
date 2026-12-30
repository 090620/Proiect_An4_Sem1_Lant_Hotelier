import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { formatPrice } from '../lib/format.js';
import { estimateTotal, nightsBetween, todayIso } from '../lib/pricing.js';
import FormError from './FormError.jsx';

// Formularul de rezervare pentru o camera. `offers` sunt ofertele lantului hotelului.
export default function ReservationForm({ room, offers, onClose }) {
  const [today] = useState(todayIso);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [offerId, setOfferId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);

  const nights = nightsBetween(startDate, endDate);
  const offer = offers.find((item) => item.id === Number(offerId));
  const estimate =
    nights > 0 ? estimateTotal(room.price, nights, offer?.discountPercent ?? 0) : null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const data = await api('/reservations', {
        method: 'POST',
        body: {
          roomId: room.id,
          startDate,
          endDate,
          ...(offerId && { offerId: Number(offerId) }),
          ...(notes.trim() && { notes: notes.trim() }),
        },
      });
      setCreated(data.reservation);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <div className="card reservation-form" role="status">
        <h3>Rezervare trimisă</h3>
        <p>
          {created.nights} {created.nights === 1 ? 'noapte' : 'nopți'}, total{' '}
          <strong>{formatPrice(created.totalPrice)}</strong>. Rezervarea este în așteptare, până o
          confirmă un administrator.
        </p>
        <div className="form-actions">
          <Link to="/reservations" className="button">
            Rezervările mele
          </Link>
          <button type="button" className="button button-outline" onClick={onClose}>
            Închide
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="card reservation-form" onSubmit={handleSubmit}>
      <h3>Rezervă camera „{room.type}”</h3>
      <div className="form-row">
        <label>
          Check-in
          <input
            type="date"
            value={startDate}
            min={today}
            onChange={(event) => setStartDate(event.target.value)}
            required
          />
        </label>
        <label>
          Check-out
          <input
            type="date"
            value={endDate}
            min={startDate || today}
            onChange={(event) => setEndDate(event.target.value)}
            required
          />
        </label>
      </div>
      {offers.length > 0 && (
        <label>
          Ofertă
          <select
            className="field"
            value={offerId}
            onChange={(event) => setOfferId(event.target.value)}
          >
            <option value="">Fără ofertă</option>
            {offers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} (-{item.discountPercent}%)
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Observații (opțional)
        <textarea
          className="field"
          rows={2}
          maxLength={500}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>
      {estimate !== null && (
        <p className="estimate">
          {nights} {nights === 1 ? 'noapte' : 'nopți'} · total estimat{' '}
          <strong>{formatPrice(estimate)}</strong>
        </p>
      )}
      <FormError error={error} />
      <div className="form-actions">
        <button type="submit" className="button button-accent" disabled={submitting}>
          {submitting ? 'Se trimite...' : 'Trimite rezervarea'}
        </button>
        <button type="button" className="button button-outline" onClick={onClose}>
          Renunță
        </button>
      </div>
    </form>
  );
}
