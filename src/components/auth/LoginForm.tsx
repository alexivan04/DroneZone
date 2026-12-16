import { useState, type FormEvent } from 'react';
import { errorMessage, ro } from '../../i18n/ro';
import { login } from '../../services/auth';

export default function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await login(String(data.get('email')).trim(), String(data.get('password')));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h2>{ro.auth.login}</h2>
      <p>{ro.auth.prompt}</p>
      <label>{ro.auth.email}<input name="email" type="email" autoComplete="email" required /></label>
      <label>{ro.auth.password}<input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="primary" disabled={busy}>{ro.auth.login}</button>
      <button type="button" className="link" onClick={onSwitch}>{ro.auth.toRegister}</button>
    </form>
  );
}
