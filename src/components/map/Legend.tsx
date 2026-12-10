import { CATEGORY_COLORS } from '../../config/constants';
import { ro } from '../../i18n/ro';
import { ZONE_CATEGORIES } from '../../types';

export default function Legend() {
  return (
    <div className="legend">
      {ZONE_CATEGORIES.map((c) => (
        <div key={c}>
          <span style={{ background: CATEGORY_COLORS[c] }} /> {ro.category[c]}
        </div>
      ))}
    </div>
  );
}
