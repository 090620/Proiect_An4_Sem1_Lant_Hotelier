// Afiseaza nota ca stele pline si goale; textul ascuns ajuta cititoarele de ecran.
export default function Stars({ value }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" role="img" aria-label={`${value} din 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rounded ? 'star on' : 'star'} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}
