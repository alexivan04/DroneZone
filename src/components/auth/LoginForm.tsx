import { useState, type FormEvent } from 'react';
import { errorMessage, ro } from '../../i18n/ro';
import { login } from '../../services/auth';

interface Props {
  admin: boolean;
  onSubmit: (action: () => Promise<void>) => Promise<void>;
}

export default function LoginForm({ admin, onSubmit }: Props) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await onSubmit(() => login(String(data.get('email')).trim(), String(data.get('password')), admin));
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h1>{admin ? ro.auth.adminTitle : ro.auth.login}</h1>
      <p className="hint">{admin ? ro.auth.adminPrompt : ro.auth.prompt}</p>
      <label>{ro.auth.email}<input name="email" type="email" autoComplete="email" required /></label>
      <label>{ro.auth.password}<input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="button primary" disabled={busy}>{ro.auth.submit}</button>
      {!admin && <p className="hint">{ro.auth.noAccount} <a href="#/inregistrare">{ro.auth.toRegister}</a></p>}
    </form>
  );
}
