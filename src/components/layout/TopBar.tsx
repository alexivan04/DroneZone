import { useAuth } from '../../context/AuthContext';
import { ro } from '../../i18n/ro';
import { logout } from '../../services/auth';
import Icon, { Logo } from './Icon';

const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join('');

export default function TopBar() {
  const { user, loading } = useAuth();
  return (
    <header className="topbar">
      <span className="brand"><Logo /> {ro.appName}</span>
      {!loading && !user && <a className="button" href="#/autentificare">{ro.auth.login}</a>}
      {user && (
        <div className="account">
          <span className="user-name">{user.displayName}</span>
          {user.role === 'admin' && <span className="badge admin">{ro.adminBadge}</span>}
          <span className="avatar" aria-hidden="true">{initials(user.displayName)}</span>
          <button type="button" className="button" onClick={() => logout().catch(console.error)}>
            {ro.auth.logout} <Icon name="logout" />
          </button>
        </div>
      )}
    </header>
  );
}
