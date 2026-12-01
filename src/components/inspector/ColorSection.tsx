import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { $layers, updateLayer, updateLayerFill, updateLayerAppearance } from '../../store/iconStore';
import { layerForAppearance } from '../../engine/appearance';
import { $selectedLayerId } from '../../store/uiStore';
import { CircleHalfTilt, Intersect, PaintBucket } from '@phosphor-icons/react';
import { Section, Row, Field } from '../ui/Rows';
import { $appearanceMode } from '../../store/uiStore';
import { Select } from '../ui/Select';
import { ColorPicker } from '../ui/ColorPicker';
import type { BlendMode, FillConfig } from '../../types/index';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const BLEND_MODES: { value: BlendMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'screen', label: 'Screen' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'darken', label: 'Darken' },
  { value: 'lighten', label: 'Lighten' },
  { value: 'color-dodge', label: 'Color Dodge' },
  { value: 'color-burn', label: 'Color Burn' },
  { value: 'hard-light', label: 'Hard Light' },
  { value: 'soft-light', label: 'Soft Light' },
  { value: 'difference', label: 'Difference' },
  { value: 'exclusion', label: 'Exclusion' },
  { value: 'plus-lighter', label: 'Plus Lighter' },
];

const FILL_TYPES = [
  { value: 'none', label: 'Automatic' },
  { value: 'solid', label: 'Solid' },
  { value: 'gradient', label: 'Gradient' },
];

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function ColorSection() {
  const selectedId = useStore($selectedLayerId);
  const layers = useStore($layers);
  const mode = useStore($appearanceMode);
  const layer = layers.find((l) => l.id === selectedId);
  // Icon Composer edits the appearance on screen: in Dark, changes go to Dark only unless the scope says All.
  const [scopeAll, setScopeAll] = useState(false);
  useEffect(() => setScopeAll(false), [mode]);
  const perMode = mode !== 'default' && !scopeAll ? mode : null;
  const eff = layer ? layerForAppearance(layer, mode) : undefined;
  const writeFill = (f: FillConfig) => { if (!layer) return; if (perMode) updateLayerAppearance(layer.id, perMode, { fill: f }); else writeFill(f); };
  const writeOpacity = (v: number) => { if (!layer) return; if (perMode) updateLayerAppearance(layer.id, perMode, { opacity: v }); else updateLayer(layer.id, { opacity: v }); };

  const [localSolidColor, setLocalSolidColor] = useState<string>('#ffffff');
  const debouncedSolidColor = useDebounce(localSolidColor, 10);

  const [localStops, setLocalStops] = useState<{offset: number, color: string}[]>([]);
  const debouncedStops = useDebounce(localStops, 10);

  const skipSolidSync = useRef(true);
  const skipStopsSync = useRef(true);

  useLayoutEffect(() => {
    if (eff?.fill.type === 'solid') {
      const color = eff!.fill.color ?? '#ffffff';
      if (color !== localSolidColor && color !== debouncedSolidColor) {
        skipSolidSync.current = true;
        setLocalSolidColor(color);
      }
    } else if (eff?.fill.type === 'gradient' && 'stops' in eff!.fill) {
      const stops = JSON.stringify(eff!.fill.stops);
      if (stops !== JSON.stringify(localStops) && stops !== JSON.stringify(debouncedStops)) {
        skipStopsSync.current = true;
        setLocalStops(eff!.fill.stops as typeof localStops);
      }
    }
  }, [layer?.id, eff?.fill]);

  useEffect(() => {
    if (!layer) return;
    if (skipSolidSync.current) { skipSolidSync.current = false; return; }
    if (eff!.fill.type === 'solid' && debouncedSolidColor !== eff!.fill.color && HEX_RE.test(debouncedSolidColor)) {
      writeFill({ type: 'solid', color: debouncedSolidColor });
    }
  }, [debouncedSolidColor]);

  useEffect(() => {
    if (!layer || eff!.fill.type !== 'gradient' || !('stops' in eff!.fill)) return;
    if (skipStopsSync.current) { skipStopsSync.current = false; return; }
    if (debouncedStops.length > 0 && debouncedStops.every((s) => HEX_RE.test(s.color)) && JSON.stringify(debouncedStops) !== JSON.stringify(eff!.fill.stops)) {
      writeFill({ type: 'gradient', stops: debouncedStops, angle: eff!.fill.angle });
    }
  }, [debouncedStops]);

  if (!layer) return null;

  const fill = eff!.fill;
  const hasOverride = !!(mode !== 'default' && layer.appearances?.[mode]);

  const hexInput = (value: string, onChange: (v: string) => void, label: string) => (
    <input type="text" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="ic-hex" spellCheck={false} />
  );
  const setFillType = (v: string) => {
    if (v === 'none') writeFill({ type: 'none' });
    else if (v === 'solid') { setLocalSolidColor('#ffffff'); writeFill({ type: 'solid', color: '#ffffff' }); }
    else {
      const initialStops = [{ offset: 0, color: '#ffffff' }, { offset: 1, color: '#000000' }];
      setLocalStops(initialStops);
      writeFill({ type: 'gradient', stops: initialStops, angle: 90 });
    }
  };

  return (
    <Section
      title="Color"
      scope={mode === 'default' ? 'Default' : (
        <Select ariaLabel="Apply color changes to" className="ic-select ic-scope-select"
          value={scopeAll ? 'all' : 'mode'}
          options={[{ value: 'mode', label: `${MODE_LABEL[mode]}${hasOverride ? ' •' : ''}` }, { value: 'all', label: 'All Appearances' }, ...(hasOverride ? [{ value: 'reset', label: `Clear ${MODE_LABEL[mode]} Changes` }] : [])]}
          onChange={(v) => { if (v === 'reset') updateLayerAppearance(layer.id, mode as 'dark', null); else setScopeAll(v === 'all'); }} />
      )}
    >
      <Row icon={CircleHalfTilt} label="Opacity">
        <Field ariaLabel="Opacity" value={eff!.opacity} onChange={writeOpacity} min={0} max={100} unit="%" />
      </Row>
      <Row icon={Intersect} label="Blend Mode">
        <Select ariaLabel="Layer blend mode" value={layer.blendMode} onChange={(v) => updateLayer(layer.id, { blendMode: v as BlendMode })} options={BLEND_MODES} className="ic-select" />
      </Row>
      <Row icon={PaintBucket} label="Fill">
        <Select ariaLabel="Fill type" value={fill.type} onChange={setFillType} options={FILL_TYPES} className="ic-select" />
      </Row>
      {fill.type === 'solid' && (
        <Row label="Color" sub>
          <ColorPicker label="Fill color" value={localSolidColor} onChange={setLocalSolidColor} />
          {hexInput(localSolidColor, setLocalSolidColor, 'Fill hex color')}
        </Row>
      )}
      {fill.type === 'gradient' && 'stops' in fill && [0, 1].map((i) => {
        const stop = localStops[i] ?? { offset: i, color: i === 0 ? '#ffffff' : '#000000' };
        const set = (hex: string) => { const next = [...localStops]; next[i] = { ...next[i], color: hex }; setLocalStops(next); };
        return (
          <Row key={i} label={i === 0 ? 'Start' : 'End'} sub>
            <ColorPicker label={`Gradient color ${i + 1}`} value={stop.color} onChange={set} />
            {hexInput(stop.color, set, `Gradient hex color ${i + 1}`)}
          </Row>
        );
      })}
    </Section>
  );
}

const MODE_LABEL: Record<string, string> = { default: 'Default', dark: 'Dark', clear: 'Clear Light', clearDark: 'Clear Dark' };
