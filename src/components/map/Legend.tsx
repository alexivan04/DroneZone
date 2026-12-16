import { CATEGORY_COLORS, NOTAM_COLOR, SKETCH_COLOR } from '../../config/constants';
import { ro } from '../../i18n/ro';
import type { ZonesState } from '../../services/useZones';
import SyncStatus from '../layout/SyncStatus';

const ROWS = [
  [CATEGORY_COLORS.prohibited, ro.category.prohibited],
  [CATEGORY_COLORS.restricted, ro.category.restricted],
  [CATEGORY_COLORS.authorization, ro.category.authorization],
  [NOTAM_COLOR, ro.legend.notam],
];

interface Props {
  zones: ZonesState;
  /** Pilotul isi vede si propria arie pe harta. */
  showFlight: boolean;
}

export default function Legend({ zones, showFlight }: Props) {
  const rows = showFlight ? [...ROWS, [SKETCH_COLOR, ro.legend.flight]] : ROWS;
  return (
    <section className="legend card">
      <h2>{ro.legend.title}</h2>
      <ul>
        {rows.map(([color, label]) => (
          <li key={label}><span className="swatch" style={{ background: color }} /> {label}</li>
        ))}
      </ul>
      <SyncStatus state={zones} />
    </section>
  );
}
