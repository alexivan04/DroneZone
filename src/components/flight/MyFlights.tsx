import { useEffect, useMemo, useState } from 'react';
import { verifyFlight } from '../../gis/verification';
import { errorMessage, ro } from '../../i18n/ro';
import { deleteFlight, watchFlights } from '../../services/flights';
import type { ZonesState } from '../../services/useZones';
import type { Flight } from '../../types';
import { daysFromToday } from './dates';

interface Props {
  uid: string;
  zones: ZonesState;
  onOpen: (flight: Flight) => void;
  onDeleted: (id: string) => void;
}

export default function MyFlights({ uid, zones, onOpen, onDeleted }: Props) {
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
      {error && <p className="error" role="alert">{error}</p>}
      {!rows && !error && <p>{ro.flights.loading}</p>}
      {rows?.length === 0 && <p>{ro.flights.empty}</p>}
      <ul className="cards">
        {rows?.map(({ flight, verdict }) => (
          <li key={flight.id} className={`verdict ${verdict}`}>
            <strong>{flight.name}</strong>
            <p>{flight.plannedDate.toLocaleDateString('ro-RO')} · max. {flight.maxAltitudeM} m · {ro.verdict[verdict]}</p>
            {verdict !== flight.verdict && <p className="error">{ro.flight.changed}</p>}
            <button type="button" onClick={() => onOpen(flight)}>{ro.flights.open}</button>{' '}
            <button type="button" onClick={() => remove(flight)}>{ro.flights.remove}</button>
          </li>
        ))}
      </ul>
    </>
  );
}
