import { useEffect, useMemo, useState } from 'react';
import type { Zone } from '../types';
import { watchOfficial, type OfficialData } from './official';
import { watchCustomZones } from './zones';

export interface ZonesState {
  zones: Zone[];
  custom: Zone[];
  /** Verdictul se calculeaza doar dupa ce zonele permanente si cele proprii au fost citite. */
  ready: boolean;
  notamsReady: boolean;
  failed: boolean;
  /** Cea mai veche verificare reusita a celor doua surse ROMATSA. */
  checkedAt: Date | null;
}

export function useZones(): ZonesState {
  const [official, setOfficial] = useState<OfficialData>({ zones: null, notams: null, status: null, failed: false });
  const [custom, setCustom] = useState<Zone[] | null>(null);
  const [customFailed, setCustomFailed] = useState(false);

  useEffect(() => watchOfficial(setOfficial), []);
  useEffect(
    () =>
      watchCustomZones(
        (zones) => {
          setCustom(zones);
          setCustomFailed(false);
        },
        () => setCustomFailed(true),
      ),
    [],
  );

  // Lista isi pastreaza identitatea cat timp datele nu s-au schimbat, ca harta sa nu fie redesenata
  // la fiecare verificare.
  const zones = useMemo(
    () => [...(official.zones ?? []), ...(official.notams ?? []), ...(custom ?? [])],
    [official.zones, official.notams, custom],
  );

  return useMemo(() => {
    const times = [official.status?.zones.checkedAt, official.status?.notams.checkedAt];
    return {
      zones,
      custom: custom ?? [],
      ready: official.zones !== null && custom !== null,
      notamsReady: official.notams !== null,
      failed: official.failed || customFailed,
      checkedAt: times.every((t) => !!t) ? new Date(times.sort()[0]!) : null,
    };
  }, [zones, official, custom, customFailed]);
}
