import { ro } from '../../i18n/ro';
import type { ZonesResult } from '../../services/zones';

export default function SidePanel({ result }: { result: ZonesResult | null }) {
  return (
    <aside className="panel">
      <h2>{ro.zones}</h2>
      {!result && <p>{ro.loading}</p>}
      {result && (
        <>
          <p className="source">{ro.source[result.source]}</p>
          <ul>
            {result.zones.map((z) => (
              <li key={z.id}>
                {z.name} <small>({ro.category[z.category]})</small>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="disclaimer">{ro.disclaimer}</p>
    </aside>
  );
}
