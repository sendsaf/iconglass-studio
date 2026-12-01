import { CircleHalfTilt, Intersect, PaintBucket, ArrowsDownUp } from '@phosphor-icons/react';
import type { BlendMode, FillConfig, Layer } from '../../types/index';
import { Select } from '../ui/Select';
import { ColorPicker } from '../ui/ColorPicker';
import { Section, Setting, MathField } from './Settings';

export const BLEND_MODES: { value: BlendMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'screen', label: 'Screen' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'darken', label: 'Darken' },
  { value: 'lighten', label: 'Lighten' },
  { value: 'color-dodge', label: 'Color Dodge' },
  { value: 'color-burn', label: 'Color Burn' },
  { value: 'soft-light', label: 'Soft Light' },
  { value: 'hard-light', label: 'Hard Light' },
  { value: 'difference', label: 'Difference' },
  { value: 'exclusion', label: 'Exclusion' },
  { value: 'hue', label: 'Hue' },
  { value: 'saturation', label: 'Saturation' },
  { value: 'color', label: 'Color' },
  { value: 'luminosity', label: 'Luminosity' },
  { value: 'plus-lighter', label: 'Plus Lighter' },
];

const FILL_TYPES = [
  { value: 'none', label: 'Automatic' },
  { value: 'clear', label: 'None' },
  { value: 'solid', label: 'Solid' },
  { value: 'gradient', label: 'Gradient' },
];

const HEX = /^#[0-9a-f]{6}$/i;

function Hex({ value, onChange, label, disabled }: { value: string; onChange: (v: string) => void; label: string; disabled?: boolean }) {
  return (
    <input type="text" aria-label={label} defaultValue={value} key={value} disabled={disabled} spellCheck={false} className="ic-hex"
      onBlur={(e) => { const v = e.target.value.trim(); const hex = v.startsWith('#') ? v : `#${v}`; if (HEX.test(hex)) onChange(hex.toLowerCase()); else e.target.value = value; }}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); e.stopPropagation(); }} />
  );
}

/** Fill: Automatic (the artwork's own colours), None, Solid or Gradient (From and To, swappable). */
export function FillControl({ fill, onChange, disabled }: { fill: FillConfig; onChange: (f: FillConfig) => void; disabled: boolean }) {
  const setType = (t: string) => {
    if (t === fill.type) return;
    if (t === 'none' || t === 'clear') onChange({ type: t });
    else if (t === 'solid') onChange({ type: 'solid', color: fill.type === 'gradient' ? fill.stops[0].color : '#ffffff' });
    else onChange({ type: 'gradient', stops: [{ offset: 0, color: fill.type === 'solid' ? fill.color : '#ffffff' }, { offset: 1, color: '#000000' }], angle: 90 });
  };
  return (
    <span className="ic-fill">
      <Select ariaLabel="Fill" value={fill.type} onChange={setType} options={FILL_TYPES} className="ic-select" disabled={disabled} />
      {fill.type === 'solid' && (
        <span className="ic-fill-colors">
          <ColorPicker label="Fill colour" value={fill.color} onChange={(c) => onChange({ type: 'solid', color: c })} />
          <Hex label="Fill hex colour" value={fill.color} onChange={(c) => onChange({ type: 'solid', color: c })} disabled={disabled} />
        </span>
      )}
      {fill.type === 'gradient' && (
        <span className="ic-fill-colors ic-gradient">
          <button type="button" className="ic-swap" title="Swap colours" aria-label="Swap gradient colours" disabled={disabled}
            onClick={() => onChange({ ...fill, stops: [{ offset: 0, color: fill.stops[1].color }, { offset: 1, color: fill.stops[0].color }] })}>
            <ArrowsDownUp size={11} />
          </button>
          {[0, 1].map((i) => (
            <span key={i} className="ic-stop">
              <span className="ic-stop-label">{i === 0 ? 'From' : 'To'}</span>
              <ColorPicker label={i === 0 ? 'Gradient from' : 'Gradient to'} value={fill.stops[i].color}
                onChange={(c) => { const stops = fill.stops.map((s, j) => (j === i ? { ...s, color: c } : s)); onChange({ ...fill, stops }); }} />
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

export function ColorSection({ layer }: { layer: Layer }) {
  const isGroup = layer.type === 'group';
  return (
    <Section title="Color" layer={layer} axis="appearance" paths={[['opacity'], ['blendMode'], ...(isGroup ? [] : [['fill']])]}>
      <Setting<number> icon={CircleHalfTilt} label="Opacity" path={['opacity']}
        render={(v, set, off) => <MathField ariaLabel="Opacity" value={v} onChange={set} min={0} max={100} unit="%" disabled={off} />} />
      <Setting<BlendMode> icon={Intersect} label="Blend Mode" path={['blendMode']}
        render={(v, set, off) => <Select ariaLabel="Blend Mode" value={v} onChange={(x) => set(x as BlendMode)} options={BLEND_MODES} className="ic-select" disabled={off} />} />
      {!isGroup && (
        <Setting<FillConfig> icon={PaintBucket} label="Fill" path={['fill']} tall
          render={(v, set, off) => <FillControl fill={v} onChange={set} disabled={off} />} />
      )}
    </Section>
  );
}
