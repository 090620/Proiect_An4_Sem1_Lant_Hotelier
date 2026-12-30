import { useState } from 'react';

// Daca fisierul imaginii nu se poate incarca, se afiseaza un cadru cu numele imaginii.
export default function GalleryImage({ image }) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="gallery-item">
      {failed ? (
        <div className="gallery-fallback">{image.imageName}</div>
      ) : (
        <img
          src={image.imagePath}
          alt={image.imageName}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
      <figcaption>{image.imageName}</figcaption>
    </figure>
  );
}
