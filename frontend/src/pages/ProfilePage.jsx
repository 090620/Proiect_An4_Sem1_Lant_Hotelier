import { useRef, useState } from 'react';
import { api } from '../api/client.js';
import Avatar from '../components/Avatar.jsx';
import FormError from '../components/FormError.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { formatDate } from '../lib/format.js';

const MAX_PICTURE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function PictureCard({ user, onChange }) {
  const inputRef = useRef(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    // Verificarile de aici doar economisesc o cerere; serverul le face oricum din nou.
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(new Error('Poza trebuie să fie JPG, PNG sau WebP'));
      return;
    }
    if (file.size > MAX_PICTURE_BYTES) {
      setError(new Error('Poza este prea mare (maxim 2 MB)'));
      return;
    }

    const form = new FormData();
    form.append('picture', file);
    await run(() => api('/profile/picture', { method: 'POST', body: form }));
  }

  async function run(action) {
    setError(null);
    setBusy(true);
    try {
      const data = await action();
      onChange(data.user);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card profile-card">
      <h2>Poza de profil</h2>
      <div className="picture-row">
        <Avatar user={user} size="large" />
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="visually-hidden"
            aria-label="Alege poza"
            onChange={handleFile}
          />
          <div className="form-actions">
            <button
              type="button"
              className="button"
              disabled={busy}
              onClick={() => inputRef.current.click()}
            >
              {busy ? 'Se încarcă...' : 'Alege o poză'}
            </button>
            {user.profilePicture && (
              <button
                type="button"
                className="button button-outline"
                disabled={busy}
                onClick={() => run(() => api('/profile/picture', { method: 'DELETE' }))}
              >
                Șterge poza
              </button>
            )}
          </div>
          <p className="muted hint">JPG, PNG sau WebP, maxim 2 MB.</p>
        </div>
      </div>
      <FormError error={error} />
    </div>
  );
}

function NameCard({ user, onChange }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      const data = await api('/profile', { method: 'PUT', body: { fullName } });
      onChange(data.user);
      setFullName(data.user.fullName);
      setSaved(true);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card profile-card" onSubmit={handleSubmit}>
      <h2>Date personale</h2>
      <label>
        Nume complet
        <input value={fullName} onChange={(event) => setFullName(event.target.value)} required />
      </label>
      <label>
        Email
        <input value={user.email} disabled />
      </label>
      <p className="muted hint">
        Cont creat pe {formatDate(user.createdAt)}
        {user.role === 'ADMIN' && ' · administrator'}
      </p>
      <FormError error={error} />
      {saved && <p className="form-success">Datele au fost salvate.</p>}
      <button type="submit" className="button" disabled={busy}>
        {busy ? 'Se salvează...' : 'Salvează'}
      </button>
    </form>
  );
}

function PasswordCard() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setBusy(true);
    try {
      await api('/profile/password', { method: 'PUT', body: { currentPassword, newPassword } });
      setCurrentPassword('');
      setNewPassword('');
      setSaved(true);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card profile-card" onSubmit={handleSubmit}>
      <h2>Schimbă parola</h2>
      <label>
        Parola curentă
        <input
          type="password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      <label>
        Parola nouă
        <input
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <FormError error={error} />
      {saved && <p className="form-success">Parola a fost schimbată.</p>}
      <button type="submit" className="button" disabled={busy}>
        {busy ? 'Se salvează...' : 'Schimbă parola'}
      </button>
    </form>
  );
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  return (
    <section>
      <PageHeader title="Profilul meu" subtitle="Datele contului, poza și parola." />
      <div className="profile-grid">
        <PictureCard user={user} onChange={updateUser} />
        <NameCard user={user} onChange={updateUser} />
        <PasswordCard />
      </div>
    </section>
  );
}
