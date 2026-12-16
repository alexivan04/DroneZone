import type { ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ro } from '../../i18n/ro';
import { logout } from '../../services/auth';

export default function TopBar({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <header className="topbar">
      <strong>{ro.appName}</strong>
      <span>{ro.tagline}</span>
      {children}
      {user && (
        <div className="account">
          <span>{user.displayName} ({ro.role[user.role]})</span>
          <button type="button" onClick={() => logout().catch(console.error)}>{ro.auth.logout}</button>
        </div>
      )}
    </header>
  );
}
