import { useState, type FormEvent } from 'react';
import { errorMessage, ro } from '../../i18n/ro';
import { register } from '../../services/auth';

interface Props {
  onSubmit: (action: () => Promise<void>) => Promise<void>;
}

export default function RegisterForm({ onSubmit }: Props) {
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
      await onSubmit(() => register(name, String(data.get('email')).trim(), String(data.get('password'))));
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h1>{ro.auth.registerTitle}</h1>
      <p className="hint">{ro.auth.registerPrompt}</p>
      <label>{ro.auth.name}<input name="name" autoComplete="name" required /></label>
      <label>{ro.auth.email}<input name="email" type="email" autoComplete="email" required /></label>
      <label>{ro.auth.password}<input name="password" type="password" autoComplete="new-password" minLength={6} required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="button primary" disabled={busy}>{ro.auth.create}</button>
      <p className="hint">{ro.auth.hasAccount} <a href="#/autentificare">{ro.auth.login}</a></p>
    </form>
  );
}
