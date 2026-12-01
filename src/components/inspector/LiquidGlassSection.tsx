import { useStore } from '@nanostores/react';
import { CaretDown, SlidersHorizontal, Drop, Sparkle, DotsNine, Waves, Rectangle, SelectionBackground, Stack } from '@phosphor-icons/react';
import { $layers, setLayerValue } from '../../store/iconStore';
import { $showAdvancedGlass } from '../../store/uiStore';
import { DEFAULT_EFFECTS } from '../../engine/IconRenderer';
import { MATERIAL } from '../../engine/glassContract';
import type { Layer, LayerEffects, LiquidGlassConfig } from '../../types/index';
import { Toggle } from '../ui/Toggle';
import { Slider } from '../ui/Slider';
import { Select } from '../ui/Select';
import { RefractionPad } from './RefractionPad';
import { Section, Setting, MathField } from './Settings';

type Adjustment = { enabled: boolean; value: number };
type Shadow = LiquidGlassConfig['shadow'];
const SPECULAR = [
  { value: 'off', label: 'Off' },
  { value: 'automatic', label: 'Automatic' },
  { value: 'inside', label: 'Inside' },
  { value: 'outside', label: 'Outside' },
];
const toHeight = (bevel: number) => Math.round(Math.min(100, Math.max(0, (bevel * 1024 / 100 - MATERIAL.heightMin) / MATERIAL.heightRange * 100)) * 10) / 10;
const toBevel = (height: number) => (MATERIAL.heightMin + MATERIAL.heightRange * height / 100) / 1024 * 100;

const SwitchAmount = ({ label, v, set, off, max = 100 }: { label: string; v: Adjustment; set: (a: Adjustment) => void; off: boolean; max?: number }) => (
  <>
    <Toggle ariaLabel={label} checked={v.enabled} disabled={off} onChange={(e) => set({ ...v, enabled: e })} />
    <MathField ariaLabel={`${label} amount`} value={v.value} onChange={(x) => set({ ...v, value: x, enabled: true })} min={0} max={max} unit="%" disabled={off || !v.enabled} />
  </>
);

/**
 * Icon Composer keeps Liquid Glass on the group: Mode, Specular, Blur, Refraction, Translucency and Shadow.
 * A layer inside a group has only the Effects switch. A layer at the top level stands in for its own group.
 */
export function LiquidGlassSection({ layer }: { layer: Layer }) {
  const showAdvanced = useStore($showAdvancedGlass);
  useStore($layers);
  const inGroup = layer.type === 'layer' && layer.parentId !== null;
  const isGroup = layer.type === 'group';
  const glass = layer.liquidGlass;
  const fx = { ...DEFAULT_EFFECTS, ...glass.effects };

  const paths: string[][] = inGroup ? [['liquidGlass', 'enabled']] : [
    ...(isGroup ? [] : [['liquidGlass', 'enabled']]), ...(isGroup ? [['liquidGlass', 'lighting']] : []),
    ['liquidGlass', 'specular'], ['liquidGlass', 'blur'], ['liquidGlass', 'refraction'], ['liquidGlass', 'effects'], ['liquidGlass', 'translucency'], ['liquidGlass', 'shadow'],
  ];

  return (
    <>
      <Section title="Liquid Glass" layer={layer} axis="appearance" paths={paths}>
        {!isGroup && (
          <Setting<boolean> icon={Drop} label="Effects" path={['liquidGlass', 'enabled']}
            render={(v, set, off) => <Toggle ariaLabel="Liquid Glass effects" checked={v} disabled={off} onChange={set} />} />
        )}
        {inGroup && <p className="ic-row-note">Glass settings live on the group. Select the group to change them.</p>}
        {!inGroup && (
          <>
            {isGroup && (
              <Setting<string> icon={Stack} label="Mode" path={['liquidGlass', 'lighting']} fallback="individual"
                render={(v, set, off) => <Select ariaLabel="Mode" className="ic-select" value={v} disabled={off} onChange={set}
                  options={[{ value: 'individual', label: 'Individual' }, { value: 'combined', label: 'Combined' }]} />} />
            )}
            <Setting<boolean | 'inside' | 'outside'> icon={Sparkle} label="Specular" path={['liquidGlass', 'specular']}
              render={(v, set, off) => <Select ariaLabel="Specular" className="ic-select" disabled={off}
                value={v === false ? 'off' : v === true ? 'automatic' : v} options={SPECULAR}
                onChange={(x) => set(x === 'off' ? false : x === 'automatic' ? true : (x as 'inside' | 'outside'))} />} />
            <Setting<Adjustment> icon={DotsNine} label="Blur" path={['liquidGlass', 'blur']}
              render={(v, set, off) => <SwitchAmount label="Blur" v={v} set={set} off={off} />} />
            <Setting<{ enabled: boolean }> icon={Waves} label="Refraction" path={['liquidGlass', 'refraction']} fallback={{ enabled: false }}
              render={(v, set, off) => <Toggle ariaLabel="Refraction" checked={v?.enabled !== false} disabled={off} onChange={(e) => set({ enabled: e })} />} />
            <Setting<Partial<LayerEffects>> label="" path={['liquidGlass', 'effects']} fallback={{}} tall
              render={(v, set, off, write) => {
                const e = { ...DEFAULT_EFFECTS, ...v };
                return (
                  <span className="ic-pad-wrap">
                    <RefractionPad strength={e.refraction} height={toHeight(e.bevel)} dimmed={off || glass.refraction?.enabled === false}
                      onChange={({ strength, height }) => {
                        const next: Partial<LayerEffects> = { ...v };
                        if (strength !== undefined) next.refraction = strength;
                        if (height !== undefined) next.bevel = toBevel(height);
                        set(next);
                        write(['liquidGlass', 'refraction'], { enabled: true });
                      }} />
                  </span>
                );
              }} />
            <Setting<Adjustment> icon={Rectangle} label="Translucency" path={['liquidGlass', 'translucency']}
              render={(v, set, off) => <SwitchAmount label="Translucency" v={v} set={set} off={off} />} />
            <Setting<Shadow> icon={SelectionBackground} label="Shadow" path={['liquidGlass', 'shadow']}
              render={(v, set, off) => (
                <>
                  <Select ariaLabel="Shadow" className="ic-select" disabled={off} value={!v.enabled ? 'off' : v.type ?? 'neutral'}
                    options={[{ value: 'off', label: 'Off' }, { value: 'neutral', label: 'Neutral' }, { value: 'chromatic', label: 'Chromatic' }]}
                    onChange={(x) => set(x === 'off' ? { ...v, enabled: false } : { ...v, enabled: true, type: x as 'neutral' | 'chromatic' })} />
                  <MathField ariaLabel="Shadow amount" value={v.value} onChange={(x) => set({ ...v, value: x, enabled: true })} min={0} max={200} unit="%" disabled={off || !v.enabled} />
                </>
              )} />
          </>
        )}
      </Section>

      {!inGroup && glass.enabled && (
        <div className="glass-settings ic-advanced">
          <div className="glass-advanced-header">
            <button type="button" onClick={() => $showAdvancedGlass.set(!showAdvanced)} aria-expanded={showAdvanced}
              className="flex flex-1 items-center gap-2 min-h-9 text-xs font-semibold">
              <SlidersHorizontal size={16} className="text-[var(--accent)]" aria-hidden="true" />
              Advanced (Iconglass extra)
              <CaretDown size={10} weight="bold" aria-hidden="true" className={`ml-auto ${showAdvanced ? '' : '-rotate-90'}`} />
            </button>
          </div>
          {showAdvanced && (
            <div className="space-y-2 pt-1">
              <Slider layout="stacked" label="Dispersion" value={glass.aberration ?? 0} onChange={(v) => setLayerValue(layer.id, ['liquidGlass', 'aberration'], v)} min={0} max={100} />
              <Slider layout="stacked" label="Light intensity" value={glass.specularIntensity ?? 100} onChange={(v) => setLayerValue(layer.id, ['liquidGlass', 'specularIntensity'], v)} min={0} max={100} />
              {([['keyHighlight', 'Top highlight'], ['fillHighlight', 'Bottom highlight'], ['darklight', 'Edge definition'], ['frostiness', 'Frostiness']] as const).map(([k, l]) => (
                <Slider key={k} layout="stacked" label={l} value={fx[k]} onChange={(v) => setLayerValue(layer.id, ['liquidGlass', 'effects', k], v)} min={0} max={100} />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
