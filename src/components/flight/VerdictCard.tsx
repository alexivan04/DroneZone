import { zoneColor } from '../../config/constants';
import { formatPeriod, limitsOf, ro } from '../../i18n/ro';
import type { FlightCheck } from '../../types';
import Icon from '../layout/Icon';
import { Disclaimer } from '../layout/SidePanel';
import { daysFromToday } from './dates';

interface Props {
  check: FlightCheck;
  maxAltitudeM: number;
  day: Date;
  notamsReady: boolean;
}

export default function VerdictCard({ check, maxAltitudeM, day, notamsReady }: Props) {
  return (
    <section className="result" aria-live="polite">
      <div className={`banner ${check.verdict}`}>
        <div>
          <h3>{ro.verdict[check.verdict]}</h3>
          <p>{ro.verdictInfo[check.verdict]}</p>
        </div>
        <Icon name={check.verdict} size={30} />
      </div>
      {check.conflicts.length > 0 && (
        <details className="conflicts" open>
          <summary>{ro.flight.conflicts} ({check.conflicts.length})</summary>
          <div className="conflict-list">
            {check.conflicts.map((z) => (
              <details key={z.id}>
                <summary>
                  <span className="swatch" style={{ background: zoneColor(z) }} />
                  <span>{z.name} <small>{limitsOf(z)}</small></span>
                </summary>
                <p>{ro.kind[z.kind]} · {ro.category[z.category]}</p>
                {z.validFrom && <p>{formatPeriod(z)}</p>}
                <p>{z.message ?? z.authority}</p>
              </details>
            ))}
          </div>
        </details>
      )}
      {check.dormant.length > 0 && <p className="hint">{ro.flight.dormant(check.dormant.length)}</p>}
      {!notamsReady && <p className="error">{ro.flight.noNotams}</p>}
      {daysFromToday(day) > 0 && <p className="hint">{ro.flight.recheck}</p>}
      {maxAltitudeM > 120 && <p className="hint">{ro.flight.above120}</p>}
      <Disclaimer />
    </section>
  );
}
