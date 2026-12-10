import { ro } from '../../i18n/ro';

export default function TopBar() {
  return (
    <header className="topbar">
      <strong>{ro.appName}</strong>
      <span>{ro.tagline}</span>
    </header>
  );
}
