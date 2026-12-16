import { useState, type ReactNode } from 'react';
import { ro } from '../../i18n/ro';
import LoginForm from '../auth/LoginForm';
import RegisterForm from '../auth/RegisterForm';

/** Panoul vizitatorului: autentificare sau inregistrare. */
export function VisitorPanel() {
  const [registering, setRegistering] = useState(false);
  const toggle = () => setRegistering((r) => !r);
  return (
    <>
      {registering ? <RegisterForm onSwitch={toggle} /> : <LoginForm onSwitch={toggle} />}
      <p className="disclaimer">{ro.disclaimer}</p>
    </>
  );
}

interface TabsProps<T extends string> {
  tabs: { id: T; label: string }[];
  active: T;
  onSelect: (id: T) => void;
}

export function Tabs<T extends string>({ tabs, active, onSelect }: TabsProps<T>) {
  return (
    <nav className="tabs">
      {tabs.map((t) => (
        <button key={t.id} type="button" aria-pressed={t.id === active} onClick={() => onSelect(t.id)}>
          {t.label}
        </button>
      ))}
    </nav>
  );
}

export default function SidePanel({ children }: { children: ReactNode }) {
  return <aside className="panel">{children}</aside>;
}
