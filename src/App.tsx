import { useEffect, useState } from 'react';
import Legend from './components/map/Legend';
import MapCanvas from './components/map/MapCanvas';
import TopBar from './components/layout/TopBar';
import SidePanel from './components/layout/SidePanel';
import { loadZones, type ZonesResult } from './services/zones';

export default function App() {
  const [result, setResult] = useState<ZonesResult | null>(null);

  useEffect(() => {
    let active = true;
    loadZones().then((r) => active && setResult(r));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app">
      <TopBar />
      <main className="main">
        <div className="map-area">
          <MapCanvas zones={result?.zones ?? []} />
          <Legend />
        </div>
        <SidePanel result={result} />
      </main>
    </div>
  );
}
