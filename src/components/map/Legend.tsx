import { CATEGORY_COLORS, CONDITIONAL_COLOR, NOTAM_COLOR } from '../../config/constants';
import { ro } from '../../i18n/ro';
import type { ZoneKind } from '../../types';

export const ALL_KINDS: ZoneKind[] = ['permanent', 'notam', 'conditional', 'custom'];

const COLORS: Record<ZoneKind, string> = {
  permanent: CATEGORY_COLORS.restricted,
  notam: NOTAM_COLOR,
  conditional: CONDITIONAL_COLOR,
  custom: CATEGORY_COLORS.prohibited,
};

interface Props {
  counts: Record<ZoneKind, number>;
  visible: ZoneKind[];
  day: Date;
  onToggle: (kind: ZoneKind) => void;
}

/** Legenda este si filtrul straturilor de pe harta. Nu influenteaza verdictul. */
export default function Legend({ counts, visible, day, onToggle }: Props) {
  return (
    <fieldset className="legend">
      <legend>{ro.legend.title(day)}</legend>
      {ALL_KINDS.map((kind) => (
        <label key={kind}>
          <input type="checkbox" checked={visible.includes(kind)} onChange={() => onToggle(kind)} />
          <span style={{ background: COLORS[kind] }} />
          {ro.kinds[kind]} <small>{counts[kind]}</small>
        </label>
      ))}
    </fieldset>
  );
}
