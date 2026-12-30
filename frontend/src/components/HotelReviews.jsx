import { useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { formatDate } from '../lib/format.js';
import Avatar from './Avatar.jsx';
import FormError from './FormError.jsx';
import { EmptyState, Loading } from './StateMessage.jsx';
import Stars from './Stars.jsx';

// Formular pentru o recenzie noua sau pentru modificarea celei existente.
function ReviewForm({ initial, onSubmit, onCancel, submitLabel }) {
  const [rating, setRating] = useState(initial?.rating ?? 5);
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({ rating, comment });
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <label>
        Nota
        <select
          className="field"
          value={rating}
          onChange={(event) => setRating(Number(event.target.value))}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} {value === 1 ? 'stea' : 'stele'}
            </option>
          ))}
        </select>
      </label>
      <label>
        Comentariu
        <textarea
          className="field"
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          required
        />
      </label>
      <FormError error={error} />
      <div className="form-actions">
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Se salvează...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="button button-outline" onClick={onCancel}>
            Renunță
          </button>
        )}
      </div>
    </form>
  );
}

export default function HotelReviews({ hotelId }) {
  const { user } = useAuth();
  const reviewsApi = useApi(`/reviews?hotelId=${hotelId}`);
  const [editingId, setEditingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const reviews = reviewsApi.data?.reviews ?? [];
  const average = reviewsApi.data?.average;
  const count = reviewsApi.data?.count ?? 0;
  const ownReview = reviews.find((review) => review.user.id === user.id);

  async function createReview(values) {
    await api('/reviews', { method: 'POST', body: { hotelId: Number(hotelId), ...values } });
    reviewsApi.reload();
  }

  async function updateReview(id, values) {
    await api(`/reviews/${id}`, { method: 'PUT', body: values });
    setEditingId(null);
    reviewsApi.reload();
  }

  async function deleteReview(id) {
    if (!window.confirm('Sigur vrei să ștergi această recenzie?')) {
      return;
    }
    setActionError(null);
    try {
      await api(`/reviews/${id}`, { method: 'DELETE' });
      reviewsApi.reload();
    } catch (err) {
      setActionError(err);
    }
  }

  return (
    <div className="section">
      <h2>Recenzii</h2>
      <FormError error={reviewsApi.error} />
      <FormError error={actionError} />
      {reviewsApi.loading && <Loading label="Se încarcă recenziile..." />}

      {!reviewsApi.loading && !reviewsApi.error && (
        <>
          <div className="review-summary">
            {count > 0 ? (
              <>
                <span className="review-average">{average.toFixed(1)}</span>
                <Stars value={average} />
                <span className="muted">
                  {count} {count === 1 ? 'recenzie' : 'recenzii'}
                </span>
              </>
            ) : (
              <span className="muted">Nicio recenzie încă.</span>
            )}
          </div>

          {!ownReview && (
            <div className="card review-new">
              <h3>Lasă o recenzie</h3>
              <ReviewForm onSubmit={createReview} submitLabel="Trimite recenzia" />
            </div>
          )}

          {count === 0 && <EmptyState>Fii primul care lasă o recenzie.</EmptyState>}

          <div className="review-list">
            {reviews.map((review) => {
              const isOwn = review.user.id === user.id;
              const canDelete = isOwn || user.role === 'ADMIN';
              return (
                <article key={review.id} className="card review-card">
                  <div className="review-head">
                    <Avatar user={review.user} />
                    <div>
                      <strong>{review.user.fullName}</strong>
                      <div className="muted review-date">{formatDate(review.createdAt)}</div>
                    </div>
                    <Stars value={review.rating} />
                  </div>
                  {editingId === review.id ? (
                    <ReviewForm
                      initial={review}
                      submitLabel="Salvează"
                      onSubmit={(values) => updateReview(review.id, values)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <p className="review-comment">{review.comment}</p>
                  )}
                  {editingId !== review.id && (isOwn || canDelete) && (
                    <div className="form-actions">
                      {isOwn && (
                        <button
                          type="button"
                          className="button button-outline"
                          onClick={() => setEditingId(review.id)}
                        >
                          Modifică
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="button button-danger"
                          onClick={() => deleteReview(review.id)}
                        >
                          Șterge
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
