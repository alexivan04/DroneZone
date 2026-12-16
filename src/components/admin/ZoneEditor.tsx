import { useState, type FormEvent } from 'react';
import type { Polygon } from 'geojson';
import { errorMessage, ro } from '../../i18n/ro';
import { deleteZone, saveZone } from '../../services/zones';
import { ZONE_CATEGORIES, type Zone, type ZoneCategory } from '../../types';

interface Props {
  uid: string;
  zones: Zone[];
  /** undefined = lista, null = zona noua */
  editing: Zone | null | undefined;
  area: Polygon | null;
  onEdit: (zone: Zone | null | undefined) => void;
}

export default function ZoneEditor({ uid, zones, editing, area, onEdit }: Props) {
  if (editing !== undefined) {
    return <ZoneForm key={editing?.id ?? 'new'} uid={uid} zone={editing} area={area} onClose={() => onEdit(undefined)} />;
  }
  return (
    <>
      <p className="hint">{ro.zone.intro}</p>
      <button type="button" className="primary" onClick={() => onEdit(null)}>{ro.zone.add}</button>
      {zones.length === 0 && <p>{ro.zone.empty}</p>}
      <ul className="zone-list">
        {zones.map((z) => (
          <li key={z.id}>
            <button type="button" className="link" onClick={() => onEdit(z)}>{z.name}</button>{' '}
            <small>({ro.category[z.category]})</small>
          </li>
        ))}
      </ul>
    </>
  );
}

interface FormProps {
  uid: string;
  zone: Zone | null;
  area: Polygon | null;
  onClose: () => void;
}

function ZoneForm({ uid, zone, area, onClose }: FormProps) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await action();
      onClose();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (field: string) => String(data.get(field)).trim();
    const lowerLimitM = text('lower') === '' ? NaN : Number(text('lower'));
    const upperLimitM = text('upper') === '' ? NaN : Number(text('upper'));
    if (!area) return setError(ro.error.area);
    if (!text('name')) return setError(ro.error.name);
    if (!text('authority')) return setError(ro.error.authority);
    if (!(lowerLimitM >= 0 && upperLimitM > lowerLimitM)) return setError(ro.error.limits);
    void run(() =>
      saveZone(
        {
          id: zone?.id,
          name: text('name'),
          category: text('category') as ZoneCategory,
          authority: text('authority'),
          lowerLimitM,
          upperLimitM,
          geometry: area,
        },
        uid,
      ),
    );
  }

  function remove() {
    if (zone && window.confirm(ro.zone.confirmRemove(zone.name))) void run(() => deleteZone(zone.id));
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h2>{zone ? ro.zone.edit : ro.zone.add}</h2>
      <p className="hint">{ro.zone.hint}</p>
      <fieldset disabled={busy}>
        <label>{ro.zone.name}<input name="name" defaultValue={zone?.name} /></label>
        <label>
          {ro.zone.category}
          <select name="category" defaultValue={zone?.category ?? 'restricted'}>
            {ZONE_CATEGORIES.map((c) => <option key={c} value={c}>{ro.category[c]}</option>)}
          </select>
        </label>
        <label>{ro.zone.authority}<textarea name="authority" rows={3} defaultValue={zone?.authority} /></label>
        <label>{ro.zone.lower}<input name="lower" type="number" min="0" step="any" defaultValue={zone?.lowerLimitM ?? 0} /></label>
        <label>{ro.zone.upper}<input name="upper" type="number" min="0" step="any" defaultValue={zone?.upperLimitM ?? ''} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="primary">{ro.zone.save}</button>
        {zone && <button type="button" className="danger" onClick={remove}>{ro.zone.remove}</button>}
        <button type="button" className="link" onClick={onClose}>{ro.zone.back}</button>
      </fieldset>
    </form>
  );
}
