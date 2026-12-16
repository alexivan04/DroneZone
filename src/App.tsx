import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Polygon } from 'geojson';
import ZoneEditor from './components/admin/ZoneEditor';
import FlightForm from './components/flight/FlightForm';
import MyFlights from './components/flight/MyFlights';
import { fromDateInput, toDateInput, today } from './components/flight/dates';
import SidePanel, { Tabs, VisitorPanel } from './components/layout/SidePanel';
import SyncStatus from './components/layout/SyncStatus';
import TopBar from './components/layout/TopBar';
import Legend, { ALL_KINDS } from './components/map/Legend';
import MapCanvas from './components/map/MapCanvas';
import SketchTool from './components/map/SketchTool';
import { useAuth } from './context/AuthContext';
import { isValidOn, verifyFlight } from './gis/verification';
import { ro } from './i18n/ro';
import { useZones } from './services/useZones';
import type { Flight, FlightDraft, Zone, ZoneKind } from './types';

const EMPTY_DRAFT: FlightDraft = { name: '', maxAltitudeM: '', plannedDate: '' };
const PILOT_TABS = [
  { id: 'check' as const, label: ro.flight.tab },
  { id: 'flights' as const, label: ro.flights.tab },
];

export default function App() {
  const { user, loading } = useAuth();
  const zones = useZones();
  const { zones: allZones, ready, notamsReady } = zones;
  const [visible, setVisible] = useState<ZoneKind[]>(['permanent', 'notam', 'custom']);
  const [area, setArea] = useState<Polygon | null>(null);
  const [sketch, setSketch] = useState<{ id: number; initial: Polygon | null }>({ id: 0, initial: null });
  const [tab, setTab] = useState<'check' | 'flights'>('check');
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [verified, setVerified] = useState(false);
  const [editing, setEditing] = useState<Zone | null | undefined>(undefined);

  /** Porneste desenul de la alt poligon sau de la zero. */
  const startSketch = useCallback((initial: Polygon | null) => {
    setArea(initial);
    setSketch((s) => ({ id: s.id + 1, initial }));
  }, []);

  const resetFlight = useCallback(() => {
    setDraft(EMPTY_DRAFT);
    setVerified(false);
    startSketch(null);
  }, [startSketch]);

  // La schimbarea contului sau a rolului nu pastram nimic de la utilizatorul anterior.
  useEffect(() => {
    resetFlight();
    setTab('check');
    setEditing(undefined);
  }, [user?.uid, user?.role, resetFlight]);

  function openFlight(flight: Flight) {
    setDraft({
      id: flight.id,
      name: flight.name,
      maxAltitudeM: String(flight.maxAltitudeM),
      plannedDate: toDateInput(flight.plannedDate),
    });
    setVerified(true);
    startSketch(flight.geometry);
    setTab('check');
  }

  function editZone(zone: Zone | null | undefined) {
    setEditing(zone);
    startSketch(zone?.geometry ?? null);
  }

  // Verdictul este derivat din date, deci se actualizeaza singur cand se schimba zonele.
  const check = useMemo(() => {
    if (!verified || !area || !ready) return null;
    const flight = { geometry: area, maxAltitudeM: Number(draft.maxAltitudeM), day: fromDateInput(draft.plannedDate) };
    return verifyFlight(flight, allZones, notamsReady);
  }, [verified, area, draft.maxAltitudeM, draft.plannedDate, allZones, ready, notamsReady]);

  // Harta arata situatia din ziua zborului, sau de azi daca pilotul nu a ales o data.
  const day = draft.plannedDate || today();
  const dayZones = useMemo(() => allZones.filter((z) => isValidOn(z, fromDateInput(day))), [allZones, day]);
  // Zona editata este desenata de SketchTool, deci nu o mai afisam si in stratul de zone.
  const shownZones = useMemo(
    () => dayZones.filter((z) => visible.includes(z.kind) && z.id !== editing?.id),
    [dayZones, visible, editing],
  );
  const counts = useMemo(() => {
    const entries = ALL_KINDS.map((kind) => [kind, dayZones.filter((z) => z.kind === kind).length]);
    return Object.fromEntries(entries) as Record<ZoneKind, number>;
  }, [dayZones]);
  const toggleKind = (kind: ZoneKind) =>
    setVisible((list) => (list.includes(kind) ? list.filter((k) => k !== kind) : [...list, kind]));

  const canSketch = user?.role === 'pilot' || (user?.role === 'admin' && editing !== undefined);

  return (
    <div className="app">
      <TopBar>
        <SyncStatus state={zones} />
      </TopBar>
      <main className="main">
        <div className="map-area">
          <MapCanvas zones={shownZones} conflicts={check?.conflicts ?? null}>
            {(view) =>
              canSketch && (
                <SketchTool
                  key={sketch.id}
                  view={view}
                  initial={sketch.initial}
                  onChange={(next) => {
                    setArea(next);
                    setVerified(false);
                  }}
                />
              )
            }
          </MapCanvas>
          <Legend counts={counts} visible={visible} day={fromDateInput(day)} onToggle={toggleKind} />
        </div>
        <SidePanel>
          {!loading && !user && <VisitorPanel />}
          {user?.role === 'pilot' && (
            <>
              <Tabs tabs={PILOT_TABS} active={tab} onSelect={setTab} />
              {tab === 'check' ? (
                <FlightForm
                  key={sketch.id}
                  uid={user.uid}
                  zones={zones}
                  area={area}
                  draft={draft}
                  check={check}
                  onDraft={setDraft}
                  onVerify={setVerified}
                  onReset={resetFlight}
                />
              ) : (
                <MyFlights
                  uid={user.uid}
                  zones={zones}
                  onOpen={openFlight}
                  onDeleted={(id) => id === draft.id && resetFlight()}
                />
              )}
            </>
          )}
          {user?.role === 'admin' && (
            <ZoneEditor
              uid={user.uid}
              zones={zones.custom}
              editing={editing}
              area={area}
              onEdit={editZone}
            />
          )}
        </SidePanel>
      </main>
    </div>
  );
}
