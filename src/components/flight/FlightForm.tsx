import { useState, type FormEvent } from 'react';
import type { Polygon } from 'geojson';
import { centroidOf } from '../../gis/serialization';
import { errorMessage, ro } from '../../i18n/ro';
import { saveFlight } from '../../services/flights';
import type { ZonesState } from '../../services/useZones';
import type { FlightCheck, FlightDraft, Verdict } from '../../types';
import { fromDateInput, today } from './dates';
import VerdictCard from './VerdictCard';

interface Props {
  uid: string;
  zones: ZonesState;
  area: Polygon | null;
  draft: FlightDraft;
  /** Verdictul curent; se recalculeaza singur cand se schimba zonele. */
  check: FlightCheck | null;
  onDraft: (draft: FlightDraft) => void;
  onVerify: (verified: boolean) => void;
  onReset: () => void;
}

function validate(draft: FlightDraft, area: Polygon | null) {
  if (!area) return ro.error.area;
  if (!draft.name.trim()) return ro.error.name;
  if (!(Number(draft.maxAltitudeM) > 0)) return ro.error.altitude;
  if (!draft.plannedDate || draft.plannedDate < today()) return ro.error.date;
  return '';
}

export default function FlightForm({ uid, zones, area, draft, check, onDraft, onVerify, onReset }: Props) {
  const [error, setError] = useState('');
  const [savedVerdict, setSavedVerdict] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(false);
  const saved = savedVerdict !== null && savedVerdict === check?.verdict;

  /** Orice modificare a datelor anuleaza verdictul vechi. */
  function change(patch: Partial<FlightDraft>) {
    onDraft({ ...draft, ...patch });
    onVerify(false);
    setSavedVerdict(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const problem = validate(draft, area);
    setError(problem);
    setSavedVerdict(null);
    onVerify(!problem);
  }

  async function save() {
    const problem = validate(draft, area);
    setError(problem);
    if (problem || !area || !check) return;
    setBusy(true);
    try {
      const id = await saveFlight({
        id: draft.id,
        uid,
        name: draft.name.trim(),
        geometry: area,
        maxAltitudeM: Number(draft.maxAltitudeM),
        plannedDate: fromDateInput(draft.plannedDate),
        verdict: check.verdict,
        conflictingZones: check.conflicts.map((z) => z.id),
        centroid: centroidOf(area),
      });
      onDraft({ ...draft, id });
      setSavedVerdict(check.verdict);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="form" onSubmit={submit} noValidate>
        <p className="hint">{area ? ro.flight.areaReady : ro.flight.drawHint}</p>
        <fieldset disabled={busy}>
          <label>{ro.flight.name}<input value={draft.name} onChange={(e) => change({ name: e.target.value })} /></label>
          <div className="row">
            <label>{ro.flight.altitude}<input type="number" min="1" step="any" value={draft.maxAltitudeM} onChange={(e) => change({ maxAltitudeM: e.target.value })} /></label>
            <label>{ro.flight.date}<input type="date" min={today()} value={draft.plannedDate} onChange={(e) => change({ plannedDate: e.target.value })} /></label>
          </div>
          <button type="submit" className="primary" disabled={!zones.ready}>{ro.flight.check}</button>
        </fieldset>
        {!zones.ready && <p className="hint">{ro.flight.waiting}</p>}
        {error && <p className="error" role="alert">{error}</p>}
      </form>
      {check && (
        <>
          <VerdictCard
            check={check}
            maxAltitudeM={Number(draft.maxAltitudeM)}
            day={fromDateInput(draft.plannedDate)}
            notamsReady={zones.notamsReady}
          />
          {savedVerdict && !saved && <p className="error" role="status">{ro.flight.changed}</p>}
          {saved ? (
            <p className="success" role="status">{ro.flight.saved}</p>
          ) : (
            <button type="button" className="primary" disabled={busy} onClick={save}>
              {draft.id ? ro.flight.update : ro.flight.save}
            </button>
          )}
        </>
      )}
      <button type="button" className="link" disabled={busy} onClick={onReset}>{ro.flight.reset}</button>
    </>
  );
}
