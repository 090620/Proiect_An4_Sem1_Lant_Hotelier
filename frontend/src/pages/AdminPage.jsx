import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import { RESOURCES } from '../admin/resources.js';

const DESCRIPTIONS = {
  chains: 'Lanțurile hoteliere.',
  hotels: 'Hotelurile fiecărui lanț.',
  rooms: 'Tipurile de camere și prețurile.',
  services: 'Serviciile și hotelurile care le oferă.',
  offers: 'Reduceri și coduri promoționale.',
  events: 'Evenimentele lanțurilor.',
  gallery: 'Imaginile hotelurilor.',
};

export default function AdminPage() {
  return (
    <section>
      <PageHeader title="Administrare" subtitle="Adaugă, modifică sau șterge datele aplicației." />
      <div className="shortcut-grid">
        {Object.entries(RESOURCES).map(([key, resource]) => (
          <Link key={key} to={`/admin/${key}`} className="card shortcut">
            <h2>{resource.title}</h2>
            <p>{DESCRIPTIONS[key]}</p>
          </Link>
        ))}
        <Link to="/reservations" className="card shortcut">
          <h2>Rezervări</h2>
          <p>Confirmă sau respinge rezervările.</p>
        </Link>
      </div>
    </section>
  );
}
