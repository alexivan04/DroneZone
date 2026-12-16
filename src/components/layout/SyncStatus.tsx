import { ro } from '../../i18n/ro';
import type { ZonesState } from '../../services/useZones';

export default function SyncStatus({ state }: { state: ZonesState }) {
  const time = state.checkedAt?.toLocaleString('ro-RO', { dateStyle: 'short', timeStyle: 'short' });
  let text = ro.sync.loading;
  if (state.failed) text = time ? ro.sync.stale(time) : ro.sync.unavailable;
  else if (time) text = ro.sync.live(time);
  return (
    <span className={state.failed ? 'sync failed' : 'sync'} role="status">
      {text}
    </span>
  );
}
