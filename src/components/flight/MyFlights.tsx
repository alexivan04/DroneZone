import { useEffect, useMemo, useState } from 'react';
import { verifyFlight } from '../../gis/verification';
import { errorMessage, ro } from '../../i18n/ro';
import { deleteFlight, watchFlights } from '../../services/flights';
import type { ZonesState } from '../../services/useZones';
import type { Flight } from '../../types';
import Icon from '../layout/Icon';
import { daysFromToday } from './dates';

interface Props {
  uid: string;
  openId?: string;
  zones: ZonesState;
  onOpen: (flight: Flight) => void;
  onDeleted: (id: string) => void;
}

export default function MyFlights({ uid, openId, zones, onOpen, onDeleted }: Props) {
  const [flights, setFlights] = useState<Flight[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => watchFlights(uid, setFlights, (e) => setError(errorMessage(e))), [uid]);

  // Zborurile viitoare sunt reverificate cu zonele curente; cele trecute pastreaza verdictul salvat.
  const rows = useMemo(
    () =>
      flights?.map((flight) => {
        const upcoming = zones.ready && daysFromToday(flight.plannedDate) >= 0;
        const verdict = upcoming
          ? verifyFlight({ ...flight, day: flight.plannedDate }, zones.zones, zones.notamsReady).verdict
          : flight.verdict;
        return { flight, verdict };
      }),
    [flights, zones],
  );

  async function remove(flight: Flight) {
    if (!window.confirm(ro.flights.confirmRemove(flight.name))) return;
    setError('');
    try {
      await deleteFlight(flight.id);
      onDeleted(flight.id);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <>
      <h2>{ro.flights.tab}{flights && ` (${flights.length})`}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {!rows && !error && <p>{ro.flights.loading}</p>}
      {rows?.length === 0 && <p>{ro.flights.empty}</p>}
      <ul className="flights">
        {rows?.map(({ flight, verdict }) => (
          <li key={flight.id} className={flight.id === openId ? 'selected' : undefined}>
            <div className="flight-title">
              <strong>{flight.name}</strong>
              <span className={`badge ${verdict}`}>{ro.verdict[verdict]}</span>
            </div>
            <p>{flight.plannedDate.toLocaleDateString('ro-RO')}</p>
            <p>{ro.flights.altitude(flight.maxAltitudeM)}</p>
            {verdict !== flight.verdict && <p className="error">{ro.flight.changed}</p>}
            <div className="flight-actions">
              <button type="button" className="button small" onClick={() => onOpen(flight)}><Icon name="eye" size={16} /> {ro.flights.open}</button>
              <button type="button" className="button small plain" onClick={() => remove(flight)}><Icon name="trash" size={16} /> {ro.flights.remove}</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
