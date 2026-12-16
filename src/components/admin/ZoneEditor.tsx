import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Polygon } from 'geojson';
import { CATEGORY_COLORS, zoneColor } from '../../config/constants';
import { errorMessage, ro } from '../../i18n/ro';
import { deleteZone, saveZone } from '../../services/zones';
import { ZONE_CATEGORIES, type Zone, type ZoneCategory } from '../../types';
import Icon from '../layout/Icon';

interface Props {
  uid: string;
  zones: Zone[];
  /** undefined = lista, null = zona noua */
  editing: Zone | null | undefined;
  area: Polygon | null;
  onEdit: (zone: Zone | null | undefined) => void;
}

export default function ZoneEditor({ uid, zones, editing, area, onEdit }: Props) {
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const matches = zones.filter((z) => z.name.toLowerCase().includes(term));
  return (
    <>
      {editing !== undefined && (
        <ZoneForm key={editing?.id ?? 'new'} uid={uid} zone={editing} area={area} onClose={() => onEdit(undefined)} />
      )}
      {editing !== null && (
        <button type="button" className="button outline" onClick={() => onEdit(null)}><Icon name="plus" /> {ro.zone.add}</button>
      )}
      <h3>{ro.zone.list}</h3>
      <p className="hint">{ro.zone.intro}</p>
      {zones.length === 0 ? (
        <p>{ro.zone.empty}</p>
      ) : (
        <>
          <div className="search">
            <Icon name="search" />
            <input type="search" aria-label={ro.zone.search} placeholder={ro.zone.search} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {matches.length === 0 && <p>{ro.zone.noMatch}</p>}
          <ul className="zone-list">
            {matches.map((z) => (
              <li key={z.id}>
                <button type="button" aria-pressed={z.id === editing?.id} onClick={() => onEdit(z)}>
                  <span className="dot" style={{ background: zoneColor(z) }} /> {z.name}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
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
  const [category, setCategory] = useState<ZoneCategory>(zone?.category ?? 'restricted');

  // Daca administratorul a deschis intre timp alta zona, salvarea nu trebuie sa o inchida pe aceea.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await action();
      if (mounted.current) onClose();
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
          category,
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
      <h2>{zone ? ro.zone.edit : ro.zone.newLabel}</h2>
      <p className="hint">{ro.zone.hint}</p>
      <fieldset disabled={busy}>
        <label>{ro.zone.name}<input name="name" defaultValue={zone?.name} /></label>
        <label>
          {ro.zone.category}
          <span className="select">
            <span className="dot" style={{ background: CATEGORY_COLORS[category] }} />
            <select value={category} onChange={(e) => setCategory(e.target.value as ZoneCategory)}>
              {ZONE_CATEGORIES.map((c) => <option key={c} value={c}>{ro.category[c]}</option>)}
            </select>
          </span>
        </label>
        <label>{ro.zone.authority}<textarea name="authority" rows={2} defaultValue={zone?.authority} /></label>
        <div className="row">
          <label>{ro.zone.lower}<input name="lower" type="number" min="0" step="any" defaultValue={zone?.lowerLimitM ?? 0} /></label>
          <label>{ro.zone.upper}<input name="upper" type="number" min="0" step="any" defaultValue={zone?.upperLimitM ?? ''} /></label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button type="submit" className="button primary">{ro.zone.save}</button>
          {zone && <button type="button" className="button danger" onClick={remove}><Icon name="trash" /> {ro.zone.remove}</button>}
        </div>
        <button type="button" className="link" onClick={onClose}>{ro.zone.back}</button>
      </fieldset>
    </form>
  );
}
