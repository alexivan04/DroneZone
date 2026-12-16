import { formatPeriod, limitsOf, ro } from '../../i18n/ro';
import type { FlightCheck } from '../../types';
import { daysFromToday } from './dates';

interface Props {
  check: FlightCheck;
  maxAltitudeM: number;
  day: Date;
  notamsReady: boolean;
}

export default function VerdictCard({ check, maxAltitudeM, day, notamsReady }: Props) {
  return (
    <section className={`verdict ${check.verdict}`} aria-live="polite">
      <h3>{ro.verdict[check.verdict]}</h3>
      {check.conflicts.length === 0 && <p>{ro.flight.noConflicts}</p>}
      {check.conflicts.length > 0 && (
        <>
          <p>{ro.flight.conflicts}: {check.conflicts.length}</p>
          <div className="conflicts">
            {check.conflicts.map((z) => (
              <details key={z.id}>
                <summary>{z.name} <small>{limitsOf(z)}</small></summary>
                <p>{ro.kind[z.kind]} · {ro.category[z.category]}</p>
                {z.validFrom && <p>{formatPeriod(z)}</p>}
                <p>{z.message ?? z.authority}</p>
              </details>
            ))}
          </div>
        </>
      )}
      {check.dormant.length > 0 && <p>{ro.flight.dormant(check.dormant.length)}</p>}
      {!notamsReady && <p className="error">{ro.flight.noNotams}</p>}
      {daysFromToday(day) > 0 && <p>{ro.flight.recheck}</p>}
      {maxAltitudeM > 120 && <p>{ro.flight.above120}</p>}
      <p className="disclaimer">{ro.disclaimer}</p>
    </section>
  );
}
