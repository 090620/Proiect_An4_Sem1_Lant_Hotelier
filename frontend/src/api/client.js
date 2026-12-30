export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

// Toate cererile merg la /api (trimise de Vite catre backend) si includ cookie-ul sesiunii.
// `body` poate fi un obiect (trimis ca JSON) sau un FormData (pentru incarcarea de fisiere).
export async function api(path, { method = 'GET', body } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  let headers;
  let payload;
  if (body !== undefined) {
    // La FormData browserul seteaza singur Content-Type, impreuna cu delimitatorul.
    headers = isForm ? undefined : { 'Content-Type': 'application/json' };
    payload = isForm ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers,
      body: payload,
    });
  } catch {
    throw new ApiError(0, 'Serverul nu raspunde. Verifica daca backend-ul ruleaza.');
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, data?.error ?? 'Eroare necunoscuta', data?.details);
  }
  return data;
}
