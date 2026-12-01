import type { ReactNode } from 'react';
import type { Icon } from '@phosphor-icons/react';
import { NumberInput } from './NumberInput';

/** Inspector section: small grey title on the left, an optional scope on the right, then a rounded card of rows. */
export function Section({ title, scope, children }: { title: string; scope?: ReactNode; children: ReactNode }) {
  return (
    <section className="ic-section">
      <header className="ic-section-head">
        <h3>{title}</h3>
        {scope && <span className="ic-section-scope">{scope}</span>}
      </header>
      <div className="ic-card">{children}</div>
    </section>
  );
}

/** One inspector row. A row with no icon is a sub-row, indented under the row above it (as the Dark and Mono lines in Icon Composer). */
export function Row({ icon: RowIcon, label, children, sub, tall }: { icon?: Icon; label: string; children?: ReactNode; sub?: boolean; tall?: boolean }) {
  return (
    <div className={`ic-row ${sub ? 'ic-row-sub' : ''} ${tall ? 'ic-row-tall' : ''}`}>
      <span className="ic-row-label">
        {RowIcon && <RowIcon size={15} aria-hidden="true" />}
        <span>{label}</span>
      </span>
      <span className="ic-row-value">{children}</span>
    </div>
  );
}

/** Right-aligned numeric field with a small unit after the number (100 %, 0 pt). */
export function Field({ value, onChange, unit, min, max, step = 1, ariaLabel, prefix, disabled }: {
  value: number; onChange: (v: number) => void; unit: string; min?: number; max?: number; step?: number; ariaLabel: string; prefix?: string; disabled?: boolean;
}) {
  return (
    <span className={`ic-field ${disabled ? 'is-disabled' : ''}`}>
      {prefix && <span className="ic-field-prefix" aria-hidden="true">{prefix}</span>}
      <NumberInput ariaLabel={ariaLabel} value={value} onChange={onChange} min={min} max={max} step={step} className="ic-field-input" />
      <span className="ic-field-unit" aria-hidden="true">{unit}</span>
    </span>
  );
}
