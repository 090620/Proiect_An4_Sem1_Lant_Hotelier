import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

// Se foloseste in interiorul ProtectedRoute: utilizatorii fara rol ADMIN primesc un mesaj, nu pagina.
// (Protectia reala este pe server: API-ul raspunde 403 la orice scriere fara rol ADMIN.)
export default function AdminRoute() {
  const { user } = useAuth();
  if (user.role !== 'ADMIN') {
    return (
      <section className="card auth-card">
        <h1>Acces interzis</h1>
        <p className="auth-subtitle">Această pagină este doar pentru administratori.</p>
        <Link to="/" className="button">
          Înapoi acasă
        </Link>
      </section>
    );
  }
  return <Outlet />;
}
