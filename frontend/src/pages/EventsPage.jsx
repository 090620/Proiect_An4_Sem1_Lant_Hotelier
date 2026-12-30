import { useState } from 'react';
import FormError from '../components/FormError.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { EmptyState, Loading } from '../components/StateMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { formatDateTime } from '../lib/format.js';

const MONTHS = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export default function EventsPage() {
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  // Momentul se fixeaza o singura data, ca sa nu se schimbe in timpul randarii.
  const [now] = useState(() => Date.now());
  const eventsApi = useApi(upcomingOnly ? '/events?upcoming=true' : '/events');
  const events = eventsApi.data?.events ?? [];

  return (
    <section>
      <PageHeader title="Evenimente" subtitle="Evenimentele organizate de lanțurile hoteliere." />
      <div className="toolbar">
        <label className="check">
          <input
            type="checkbox"
            checked={upcomingOnly}
            onChange={(event) => setUpcomingOnly(event.target.checked)}
          />
          Doar evenimentele viitoare
        </label>
      </div>
      <FormError error={eventsApi.error} />
      {eventsApi.loading && <Loading label="Se încarcă evenimentele..." />}
      {!eventsApi.loading && !eventsApi.error && events.length === 0 && (
        <EmptyState>Nu există evenimente.</EmptyState>
      )}
      <div className="event-list">
        {events.map((event) => {
          const start = new Date(event.startsAt);
          const past = start.getTime() < now;
          return (
            <article key={event.id} className={past ? 'card event-card past' : 'card event-card'}>
              <div className="event-date" aria-hidden="true">
                <strong>{start.getDate()}</strong>
                <span>{MONTHS[start.getMonth()]}</span>
              </div>
              <div className="event-body">
                <h2>
                  {event.title}
                  {past && <span className="badge">Încheiat</span>}
                </h2>
                <p className="muted">
                  {formatDateTime(event.startsAt)}
                  {event.location && ` · ${event.location}`}
                </p>
                {event.description && <p>{event.description}</p>}
                <span className="badge badge-accent">{event.chain?.name ?? 'Lanț hotelier'}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
