const pad = (value) => String(value).padStart(2, '0');

// ISO (UTC) -> valoarea pentru <input type="datetime-local">, in ora locala a browserului.
export function toLocalInput(iso) {
  const date = new Date(iso);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

// Valoarea din <input type="datetime-local"> (ora locala) -> ISO 8601 cu "Z", cum cere API-ul.
export function fromLocalInput(value) {
  return new Date(value).toISOString();
}
