import { useState } from 'react';
import { ro } from '../../i18n/ro';
import type { ZoneKind } from '../../types';
import Icon from '../layout/Icon';

export const ALL_KINDS: ZoneKind[] = ['permanent', 'notam', 'conditional', 'custom'];

interface Props {
  counts: Record<ZoneKind, number>;
  visible: ZoneKind[];
  day: Date;
  onToggle: (kind: ZoneKind) => void;
}

/** Alege ce zone apar pe harta. Nu influenteaza verdictul. */
export default function LayerFilter({ counts, visible, day, onToggle }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="layers">
      <button type="button" className="map-button" aria-expanded={open} aria-label={ro.layers.button} title={ro.layers.button} onClick={() => setOpen((o) => !o)}>
        <Icon name="layers" size={20} />
      </button>
      {open && (
        <fieldset className="card">
          <legend>{ro.layers.title(day)}</legend>
          {ALL_KINDS.map((kind) => (
            <label key={kind}>
              <input type="checkbox" checked={visible.includes(kind)} onChange={() => onToggle(kind)} />
              {ro.kinds[kind]} <small>{counts[kind]}</small>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}
