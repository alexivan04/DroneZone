import type { ReactNode } from 'react';
import { ro } from '../../i18n/ro';
import Icon from './Icon';

export function Disclaimer() {
  return <p className="disclaimer"><Icon name="info" size={16} /> {ro.disclaimer}</p>;
}

/** Panoul vizitatorului: ce poate face fara cont si ce primeste cu un cont. */
export function VisitorPanel() {
  return (
    <SidePanel>
      <h2>{ro.visitor.title}</h2>
      <p>{ro.visitor.intro}</p>
      <p>{ro.visitor.account}</p>
      <a className="button primary" href="#/autentificare">{ro.auth.login}</a>
      <a className="button outline" href="#/inregistrare">{ro.auth.toRegister}</a>
      <Disclaimer />
    </SidePanel>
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

export default function SidePanel({ tabs, children }: { tabs?: ReactNode; children: ReactNode }) {
  return (
    <aside className="panel">
      {tabs}
      <div className="panel-body">{children}</div>
    </aside>
  );
}
