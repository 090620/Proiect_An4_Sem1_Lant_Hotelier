import { useState } from 'react';
import FormError from '../components/FormError.jsx';
import GalleryImage from '../components/GalleryImage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { EmptyState, Loading } from '../components/StateMessage.jsx';
import { useApi } from '../hooks/useApi.js';

export default function GalleryPage() {
  const [hotelId, setHotelId] = useState('');
  const hotelsApi = useApi('/hotels');
  const galleryApi = useApi(hotelId ? `/gallery?hotelId=${hotelId}` : '/gallery');

  const hotels = hotelsApi.data?.hotels ?? [];
  const images = galleryApi.data?.images ?? [];
  const error = hotelsApi.error || galleryApi.error;

  return (
    <section>
      <PageHeader title="Galerie" subtitle="Imagini din hotelurile noastre." />
      <div className="toolbar">
        <select
          className="field"
          aria-label="Filtrează după hotel"
          value={hotelId}
          onChange={(event) => setHotelId(event.target.value)}
        >
          <option value="">Toate hotelurile</option>
          {hotels.map((hotel) => (
            <option key={hotel.id} value={hotel.id}>
              {hotel.name}
            </option>
          ))}
        </select>
      </div>
      <FormError error={error} />
      {galleryApi.loading && !error && <Loading label="Se încarcă imaginile..." />}
      {!galleryApi.loading && !error && images.length === 0 && (
        <EmptyState>Nu există imagini în galerie.</EmptyState>
      )}
      <div className="gallery-grid">
        {images.map((image) => (
          <GalleryImage key={image.id} image={image} />
        ))}
      </div>
    </section>
  );
}
