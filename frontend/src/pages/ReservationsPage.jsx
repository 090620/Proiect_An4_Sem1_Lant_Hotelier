import { useState } from 'react';
import { api } from '../api/client.js';
import FormError from '../components/FormError.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { EmptyState, Loading } from '../components/StateMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { formatDay, formatPrice } from '../lib/format.js';

const STATUS = {
  PENDING: { label: 'În așteptare', className: 'badge status-pending' },
  CONFIRMED: { label: 'Confirmată', className: 'badge status-confirmed' },
  REJECTED: { label: 'Respinsă', className: 'badge status-rejected' },
};

export default function ReservationsPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'ADMIN';
  const reservationsApi = useApi('/reservations');
  const [actionError, setActionError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const reservations = reservationsApi.data?.reservations ?? [];

  async function run(id, action) {
    setActionError(null);
    setBusyId(id);
    try {
      await action();
      reservationsApi.reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setBusyId(null);
    }
  }

  function cancel(reservation) {
    const question = isAdmin
      ? 'Sigur vrei să ștergi această rezervare?'
      : 'Sigur vrei să anulezi această rezervare?';
    if (window.confirm(question)) {
      run(reservation.id, () => api(`/reservations/${reservation.id}`, { method: 'DELETE' }));
    }
  }

  function setStatus(reservation, status) {
    run(reservation.id, () =>
      api(`/reservations/${reservation.id}/status`, { method: 'PATCH', body: { status } }),
    );
  }

  return (
    <section>
      <PageHeader
        title={isAdmin ? 'Toate rezervările' : 'Rezervările mele'}
        subtitle={
          isAdmin
            ? 'Confirmă sau respinge rezervările în așteptare.'
            : 'Rezervările tale. Poți anula doar o rezervare aflată în așteptare.'
        }
      />
      <FormError error={reservationsApi.error} />
      <FormError error={actionError} />
      {reservationsApi.loading && <Loading label="Se încarcă rezervările..." />}
      {!reservationsApi.loading && !reservationsApi.error && reservations.length === 0 && (
        <EmptyState>Nu ai nicio rezervare. Alege un hotel și rezervă o cameră.</EmptyState>
      )}
      <div className="reservation-list">
        {reservations.map((reservation) => {
          const status = STATUS[reservation.status];
          const busy = busyId === reservation.id;
          return (
            <article key={reservation.id} className="card reservation-card">
              <div className="reservation-main">
                <h2>
                  {reservation.hotel.name}
                  <span className={status.className}>{status.label}</span>
                </h2>
                <p className="muted">
                  Camera {reservation.room.type} · {reservation.hotel.city}
                  {isAdmin && ` · ${reservation.user.fullName} (${reservation.user.email})`}
                </p>
                <p>
                  {formatDay(reservation.startDate)} → {formatDay(reservation.endDate)} ·{' '}
                  {reservation.nights} {reservation.nights === 1 ? 'noapte' : 'nopți'}
                </p>
                {reservation.offer && (
                  <p className="muted">
                    Ofertă: {reservation.offer.title} (-{reservation.offer.discountPercent}%)
                  </p>
                )}
                {reservation.notes && <p className="muted">Observații: {reservation.notes}</p>}
              </div>
              <div className="reservation-side">
                <div className="price">{formatPrice(reservation.totalPrice)}</div>
                <div className="form-actions">
                  {isAdmin && reservation.status === 'PENDING' && (
                    <>
                      <button
                        type="button"
                        className="button"
                        disabled={busy}
                        onClick={() => setStatus(reservation, 'CONFIRMED')}
                      >
                        Confirmă
                      </button>
                      <button
                        type="button"
                        className="button button-outline"
                        disabled={busy}
                        onClick={() => setStatus(reservation, 'REJECTED')}
                      >
                        Respinge
                      </button>
                    </>
                  )}
                  {(isAdmin || reservation.status === 'PENDING') && (
                    <button
                      type="button"
                      className="button button-danger"
                      disabled={busy}
                      onClick={() => cancel(reservation)}
                    >
                      {isAdmin ? 'Șterge' : 'Anulează'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
