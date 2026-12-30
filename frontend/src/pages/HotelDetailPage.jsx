import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FormError from '../components/FormError.jsx';
import GalleryImage from '../components/GalleryImage.jsx';
import HotelReviews from '../components/HotelReviews.jsx';
import ReservationForm from '../components/ReservationForm.jsx';
import { EmptyState, Loading } from '../components/StateMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { formatDateTime, formatPrice } from '../lib/format.js';

// Imaginile hotelului; sectiunea nu apare daca hotelul nu are imagini.
function HotelGallery({ hotelId }) {
  const galleryApi = useApi(`/gallery?hotelId=${hotelId}`);
  const images = galleryApi.data?.images ?? [];
  if (galleryApi.loading || galleryApi.error || images.length === 0) {
    return null;
  }
  return (
    <div className="section">
      <h2>Galerie</h2>
      <div className="gallery-grid">
        {images.map((image) => (
          <GalleryImage key={image.id} image={image} />
        ))}
      </div>
    </div>
  );
}

// Evenimentele viitoare ale lantului din care face parte hotelul.
function ChainEvents({ chainId }) {
  const eventsApi = useApi(`/events?chainId=${chainId}&upcoming=true`);
  const events = eventsApi.data?.events ?? [];
  if (eventsApi.loading || eventsApi.error || events.length === 0) {
    return null;
  }
  return (
    <div className="section">
      <h2>Evenimente viitoare</h2>
      <ul className="link-list">
        {events.map((event) => (
          <li key={event.id}>
            <Link to="/events">
              {event.title}
              <span>{formatDateTime(event.startsAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HotelDetailPage() {
  const { id } = useParams();
  const hotelApi = useApi(`/hotels/${id}`);
  const roomsApi = useApi(`/rooms?hotelId=${id}`);
  const servicesApi = useApi(`/services?hotelId=${id}`);
  const offersApi = useApi('/offers');
  const [bookingRoomId, setBookingRoomId] = useState(null);

  if (hotelApi.error) {
    return (
      <section>
        <Link to="/hotels" className="back-link">
          ← Toate hotelurile
        </Link>
        <FormError error={hotelApi.error} />
      </section>
    );
  }
  if (hotelApi.loading) {
    return <Loading label="Se încarcă hotelul..." />;
  }

  const hotel = hotelApi.data.hotel;
  const rooms = roomsApi.data?.rooms ?? [];
  const services = servicesApi.data?.services ?? [];
  // Ofertele se aplica la nivel de lant, deci se arata doar cele ale lantului hotelului.
  const chainOffers = (offersApi.data?.offers ?? []).filter(
    (offer) => offer.chainId === hotel.chainId,
  );

  return (
    <section>
      <Link to="/hotels" className="back-link">
        ← Toate hotelurile
      </Link>

      <div className="detail-hero">
        <div className="chip-row">
          {hotel.chain && <span className="badge">{hotel.chain.name}</span>}
          <span className="badge">
            {hotel.city}, {hotel.country}
          </span>
        </div>
        <h1>{hotel.name}</h1>
        <p>{hotel.address}</p>
        {hotel.description && <p>{hotel.description}</p>}
      </div>

      <div className="section">
        <h2>Camere</h2>
        <FormError error={roomsApi.error} />
        {roomsApi.loading && <Loading label="Se încarcă camerele..." />}
        {!roomsApi.loading && !roomsApi.error && rooms.length === 0 && (
          <EmptyState>Hotelul nu are camere adăugate.</EmptyState>
        )}
        <div className="room-grid">
          {rooms.map((room) => (
            <article key={room.id} className="card room-card">
              <h3>{room.type}</h3>
              {room.description && <p>{room.description}</p>}
              <div className="price">
                {formatPrice(room.price)} <small>/ noapte</small>
              </div>
              <button
                type="button"
                className="button button-accent"
                onClick={() => setBookingRoomId(room.id)}
              >
                Rezervă
              </button>
            </article>
          ))}
        </div>
        {rooms
          .filter((room) => room.id === bookingRoomId)
          .map((room) => (
            <ReservationForm
              key={room.id}
              room={room}
              offers={chainOffers}
              onClose={() => setBookingRoomId(null)}
            />
          ))}
      </div>

      <div className="section">
        <h2>Servicii</h2>
        <FormError error={servicesApi.error} />
        {servicesApi.loading && <Loading label="Se încarcă serviciile..." />}
        {!servicesApi.loading && !servicesApi.error && services.length === 0 && (
          <EmptyState>Hotelul nu are servicii adăugate.</EmptyState>
        )}
        <div className="service-chips">
          {services.map((service) => (
            <div key={service.id} className="service-chip">
              {service.name}
              <span>{service.price ? formatPrice(service.price) : 'gratuit'}</span>
            </div>
          ))}
        </div>
      </div>

      <HotelGallery hotelId={id} />
      <ChainEvents chainId={hotel.chainId} />
      <HotelReviews hotelId={id} />
    </section>
  );
}
