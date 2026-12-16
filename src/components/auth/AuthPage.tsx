import { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ro } from '../../i18n/ro';
import { Logo } from '../layout/Icon';
import { Tabs } from '../layout/SidePanel';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { navigate, type AuthRoute } from './route';

const TABS = [
  { id: 'login' as const, label: ro.auth.pilot },
  { id: 'admin' as const, label: ro.auth.admin },
];

/** Pagina de autentificare: pilotii se pot inregistra, administratorii doar se conecteaza. */
export default function AuthPage({ route }: { route: AuthRoute }) {
  const { user } = useAuth();
  const submitting = useRef(false);

  // Cine este deja conectat nu are ce cauta aici. In timpul trimiterii, formularul decide singur,
  // pentru ca un cont fara rol de administrator este deconectat imediat.
  useEffect(() => {
    if (user && !submitting.current) navigate('');
  }, [user]);

  async function submit(action: () => Promise<void>) {
    submitting.current = true;
    try {
      await action();
      navigate('');
    } finally {
      submitting.current = false;
    }
  }

  return (
    <div className="auth-page">
      <a className="brand" href="#"><Logo /> {ro.appName}</a>
      <main className="auth-card">
        <Tabs tabs={TABS} active={route === 'admin' ? 'admin' : 'login'} onSelect={navigate} />
        <div className="auth-body">
          {route === 'register' ? (
            <RegisterForm onSubmit={submit} />
          ) : (
            <LoginForm key={route} admin={route === 'admin'} onSubmit={submit} />
          )}
        </div>
      </main>
      <a className="link" href="#">{ro.auth.backToMap}</a>
    </div>
  );
}
