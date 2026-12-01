import { useStore } from '@nanostores/react';
import { ArrowsDownUp } from '@phosphor-icons/react';
import { $background, updateBackground, automaticGradient } from '../../store/iconStore';
import { ColorPicker } from '../ui/ColorPicker';
import { Select } from '../ui/Select';
import type { BackgroundConfig } from '../../types/index';

// Icon background fill, as in Icon Composer:
// - Automatic: one colour; a gentle gradient is derived from it (.icon "automatic-gradient"). The default.
// - Solid: one flat colour (.icon "solid").
// - Gradient: From and To colours, top to bottom (.icon "linear-gradient").
export type BgKind = 'automatic' | 'solid' | 'gradient';

/** Older files saved Automatic as a plain two-stop gradient; recognise it by its derived second colour. */
const looksAutomatic = (bg: BackgroundConfig) => {
  const st = bg.stops; if (!st || st.length !== 2) return false;
  const [a, b] = [st[0].color.toLowerCase(), st[1].color.toLowerCase()];
  const fromB = automaticGradient(b).map((c) => c.toLowerCase()), fromA = automaticGradient(a).map((c) => c.toLowerCase());
  return (fromB[0] === a && fromB[1] === b) || (fromA[0] === a && fromA[1] === b);
};

export function bgKind(bg: BackgroundConfig): BgKind {
  if (bg.type === 'solid') return 'solid';
  if (bg.bgType === 'automatic' || (bg.bgType === 'custom' && looksAutomatic(bg))) return 'automatic';
  return 'gradient';
}
const firstColor = (bg: BackgroundConfig): string =>
  bg.type === 'solid' ? bg.color ?? '#00c3d0' : bg.base ?? bg.stops?.[bg.bgType === 'automatic' ? 1 : 0]?.color ?? bg.colors?.[0] ?? '#00c3d0';
const HEX = /^#[0-9a-f]{6}$/i;
const toHex = (c: string) => (HEX.test(c) ? c : '#00c3d0');

/** The colour mixed toward black by k, so a new gradient starts with a clear From and To. */
const shade = (hex: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');

export function automaticBackground(base: string): BackgroundConfig {
  const [top, bottom] = automaticGradient(toHex(base));
  return { type: 'gradient', bgType: 'automatic', base: toHex(base), stops: [{ offset: 0, color: top }, { offset: 1, color: bottom }], angle: 90 };
}

export function BackgroundControls() {
  const bg = useStore($background);
  const kind = bgKind(bg);
  const base = toHex(firstColor(bg));
  const stops = bg.stops ?? [{ offset: 0, color: base }, { offset: 1, color: '#000000' }];

  const set = (k: BgKind, color = base) => {
    if (k === 'automatic') updateBackground(automaticBackground(color));
    else if (k === 'solid') updateBackground({ type: 'solid', color, bgType: undefined, stops: undefined, base: undefined });
    else updateBackground({ type: 'gradient', bgType: 'custom', base: undefined, stops: kind === 'gradient' ? stops : [{ offset: 0, color }, { offset: 1, color: shade(color, 0.45) }], angle: 90 });
  };
  const setStop = (i: number, c: string) => updateBackground({ type: 'gradient', bgType: 'custom', stops: stops.map((s, j) => (j === i ? { ...s, color: c } : s)), angle: 90 });

  return (
    <div className="ic-bg">
      <div className="ic-bg-row">
        <Select ariaLabel="Background fill" className="ic-select" value={kind} onChange={(v) => set(v as BgKind)}
          options={[{ value: 'automatic', label: 'Automatic' }, { value: 'solid', label: 'Solid' }, { value: 'gradient', label: 'Gradient' }]} />
      </div>
      {kind !== 'gradient' ? (
        <div className="ic-bg-row">
          <span className="ic-bg-label">{kind === 'automatic' ? 'Colour' : 'Colour'}</span>
          <ColorPicker label="Background colour" value={base} onChange={(c) => set(kind, c)} />
          <input className="ic-hex" aria-label="Background hex colour" defaultValue={base} key={base} spellCheck={false}
            onBlur={(e) => { const v = e.target.value.trim(); const h = v.startsWith('#') ? v : `#${v}`; if (HEX.test(h)) set(kind, h.toLowerCase()); else e.target.value = base; }}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); e.stopPropagation(); }} />
        </div>
      ) : (
        <div className="ic-bg-row ic-gradient">
          <button type="button" className="ic-swap" title="Swap colours" aria-label="Swap background colours"
            onClick={() => updateBackground({ type: 'gradient', bgType: 'custom', stops: [{ offset: 0, color: stops[1].color }, { offset: 1, color: stops[0].color }], angle: 90 })}>
            <ArrowsDownUp size={11} />
          </button>
          {[0, 1].map((i) => (
            <span key={i} className="ic-stop">
              <span className="ic-stop-label">{i ? 'To' : 'From'}</span>
              <ColorPicker label={`Background ${i ? 'to' : 'from'}`} value={stops[i].color} onChange={(c) => setStop(i, c)} />
            </span>
          ))}
        </div>
      )}
      <div className="ic-bg-preview" aria-hidden="true"
        style={{ background: kind === 'solid' ? base : `linear-gradient(180deg, ${stops[0].color}, ${stops[1].color})` }} />
    </div>
  );
}
