import { useState, type FormEvent } from 'react';
import { errorMessage, ro } from '../../i18n/ro';
import { register } from '../../services/auth';

export default function RegisterForm({ onSwitch }: { onSwitch: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name')).trim();
    if (!name) {
      setError(ro.error.name);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register(name, String(data.get('email')).trim(), String(data.get('password')));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h2>{ro.auth.register}</h2>
      <label>{ro.auth.name}<input name="name" autoComplete="name" required /></label>
      <label>{ro.auth.email}<input name="email" type="email" autoComplete="email" required /></label>
      <label>{ro.auth.password}<input name="password" type="password" autoComplete="new-password" minLength={6} required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="primary" disabled={busy}>{ro.auth.register}</button>
      <button type="button" className="link" onClick={onSwitch}>{ro.auth.toLogin}</button>
    </form>
  );
}
