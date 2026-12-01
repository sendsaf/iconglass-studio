import { useStore } from '@nanostores/react';
import { CaretDown, SlidersHorizontal, Drop, Sparkle, DotsNine, Waves, Rectangle, SelectionBackground } from '@phosphor-icons/react';
import { Section, Row, Field } from '../ui/Rows';
import { $layers, updateLayerLiquidGlass, updateAllLayersLiquidGlass } from '../../store/iconStore';
import { $selectedLayerId, $showAdvancedGlass } from '../../store/uiStore';
import { DEFAULT_EFFECTS } from '../../engine/IconRenderer';
import { MATERIAL } from '../../engine/glassContract';
import type { LayerEffects } from '../../types/index';
import { Toggle } from '../ui/Toggle';
import { Slider } from '../ui/Slider';
import { Select } from '../ui/Select';
import { RefractionPad } from './RefractionPad';

type Adjustment = { enabled: boolean; value: number };

const SPECULAR_OPTIONS = [
  { value: 'off', label: 'Off' },
  { value: 'automatic', label: 'Automatic' },
  { value: 'inside', label: 'Inside' },
  { value: 'outside', label: 'Outside' },
];

type EffectControl = { key: keyof LayerEffects; label: string };
const EFFECT_GROUPS: { title: string; description: string; controls: EffectControl[] }[] = [
  { title: 'Highlights', description: 'Light and dark edges along the glass.', controls: [
    { key: 'keyHighlight', label: 'Top' },
    { key: 'fillHighlight', label: 'Bottom' },
    { key: 'darklight', label: 'Edge definition' },
  ] },
  { title: 'Surface', description: 'Softness within the glass.', controls: [
    { key: 'frostiness', label: 'Frostiness' },
  ] },
];
const ADVANCED_RESET: Partial<LayerEffects> = { keyHighlight: 100, fillHighlight: 100, darklight: 100, frostiness: 0 };

const toHeight = (bevel: number) => Math.round(Math.min(100, Math.max(0, (bevel * 1024 / 100 - MATERIAL.heightMin) / MATERIAL.heightRange * 100)) * 10) / 10;
const toBevel = (height: number) => (MATERIAL.heightMin + MATERIAL.heightRange * height / 100) / 1024 * 100;

function AdjustmentRow({ label, adjustment, onChange, max = 100 }: { label: string; adjustment: Adjustment; onChange: (a: Adjustment) => void; max?: number }) {
  return (
    <div className="glass-setting-row">
      <div className="flex items-center justify-between gap-3 min-h-8">
        <span className="text-xs text-[var(--ink)]">{label}</span>
        <Toggle ariaLabel={label} checked={adjustment.enabled} onChange={(v) => onChange({ ...adjustment, enabled: v })} />
      </div>
      {adjustment.enabled && (
        <Slider ariaLabel={label} layout="stacked" value={adjustment.value} onChange={(v) => onChange({ ...adjustment, value: v })} min={0} max={max} />
      )}
    </div>
  );
}

export function LiquidGlassSection() {
  const selectedId = useStore($selectedLayerId);
  const layers = useStore($layers);
  const showAdvanced = useStore($showAdvancedGlass);
  const layer = layers.find((l) => l.id === selectedId);

  if (!layer) return null;

  const lg = layer.liquidGlass;
  const fx = { ...DEFAULT_EFFECTS, ...lg.effects };
  const update = (partial: Parameters<typeof updateLayerLiquidGlass>[1]) =>
    lg.mode === 'all'
      ? updateAllLayersLiquidGlass(partial)
      : updateLayerLiquidGlass(layer.id, partial);
  const setEffect = (key: keyof LayerEffects, value: number) => update({ effects: { [key]: value } });
  const refractionOn = lg.refraction?.enabled !== false;
  const targets = lg.mode === 'all' ? layers : [layer];
  const canReset = targets.some(({ liquidGlass: glass }) => {
    const effects = { ...DEFAULT_EFFECTS, ...glass.effects };
    return (glass.aberration ?? 0) !== 0 || (glass.specularIntensity ?? 100) !== 100 ||
      Object.entries(ADVANCED_RESET).some(([key, value]) => effects[key as keyof LayerEffects] !== value);
  });

  const shadowKind = !lg.shadow.enabled ? 'off' : (lg.shadow.type ?? 'neutral');
  const toggleField = (label: string, adj: Adjustment, onChange: (a: Adjustment) => void, max = 100) => (
    <>
      <Toggle ariaLabel={label} checked={adj.enabled} onChange={(v) => onChange({ ...adj, enabled: v })} />
      <Field ariaLabel={`${label} amount`} value={adj.value} onChange={(v) => onChange({ ...adj, value: v, enabled: true })} min={0} max={max} unit="%" disabled={!adj.enabled} />
    </>
  );

  return (
    <>
      <Section
        title="Liquid Glass"
        scope={
          <Select ariaLabel="Apply glass changes to" value={lg.mode} onChange={(v) => update({ mode: v as 'individual' | 'all' })}
            options={[{ value: 'individual', label: 'This Layer' }, { value: 'all', label: 'All Layers' }]} className="ic-select ic-scope-select" />
        }
      >
        <Row icon={Drop} label="Liquid Glass">
          <Toggle ariaLabel="Liquid Glass" checked={lg.enabled} onChange={(v) => update({ enabled: v })} />
        </Row>
        {lg.enabled && (
          <>
            <Row icon={Sparkle} label="Specular">
              <Select ariaLabel="Specular" className="ic-select"
                value={lg.specular === false ? 'off' : lg.specular === true ? 'automatic' : lg.specular}
                options={SPECULAR_OPTIONS}
                onChange={(v) => update({ specular: v === 'off' ? false : v === 'automatic' ? true : v as 'inside' | 'outside' })} />
            </Row>
            <Row icon={DotsNine} label="Blur">{toggleField('Blur', lg.blur, (a) => update({ blur: a }))}</Row>
            <Row icon={Waves} label="Refraction">
              <Toggle ariaLabel="Refraction" checked={refractionOn} onChange={(v) => update({ refraction: { enabled: v } })} />
            </Row>
            <div className="ic-row ic-row-pad">
              <RefractionPad
                strength={fx.refraction}
                height={toHeight(fx.bevel)}
                dimmed={!refractionOn}
                onChange={({ strength, height }) => {
                  const effects: Partial<LayerEffects> = {};
                  if (strength !== undefined) effects.refraction = strength;
                  if (height !== undefined) effects.bevel = toBevel(height);
                  update({ refraction: { enabled: true }, effects });
                }}
              />
            </div>
            <Row icon={Rectangle} label="Translucency">{toggleField('Translucency', lg.translucency, (a) => update({ translucency: a }))}</Row>
            <Row icon={SelectionBackground} label="Shadow">
              <Select ariaLabel="Shadow" className="ic-select" value={shadowKind}
                options={[{ value: 'off', label: 'Off' }, { value: 'neutral', label: 'Neutral' }, { value: 'chromatic', label: 'Chromatic' }]}
                onChange={(v) => update({ shadow: v === 'off' ? { ...lg.shadow, enabled: false } : { ...lg.shadow, enabled: true, type: v as 'neutral' | 'chromatic' } })} />
              <Field ariaLabel="Shadow amount" value={lg.shadow.value} onChange={(v) => update({ shadow: { ...lg.shadow, value: v, enabled: true } })} min={0} max={200} unit="%" disabled={!lg.shadow.enabled} />
            </Row>
          </>
        )}
      </Section>

      {lg.enabled && (
        <div className="glass-settings ic-advanced">
          <div className="glass-advanced-header">
            <button
              type="button"
              onClick={() => $showAdvancedGlass.set(!showAdvanced)}
              aria-expanded={showAdvanced}
              aria-controls="advanced-glass-controls"
              className="flex flex-1 items-center gap-2 min-h-9 text-xs font-semibold text-[var(--ink)]"
            >
              <SlidersHorizontal size={16} className="text-[#64a8ff]" aria-hidden="true" />
              Advanced
              <CaretDown size={10} weight="bold" aria-hidden="true" className={`ml-auto text-[var(--ink-2)] ${showAdvanced ? '' : '-rotate-90'}`} />
            </button>
            {showAdvanced && (
              <button
                type="button"
                onClick={() => update({ effects: ADVANCED_RESET, aberration: 0, specularIntensity: 100 })}
                disabled={!canReset}
                aria-label="Reset advanced glass settings"
                title="Reset advanced settings"
                className="glass-reset"
              >
                Reset
              </button>
            )}
          </div>

          {showAdvanced && (
            <div id="advanced-glass-controls" className="space-y-2">
              <details className="glass-setting-group" open>
                <summary className="glass-group-summary">Lens<CaretDown size={11} aria-hidden="true" /></summary>
                <div className="glass-group-controls">
                  <p className="glass-setting-caption">Color split where the glass bends the layers below.</p>
                  <Slider layout="stacked" label="Dispersion" disabled={!refractionOn} value={lg.aberration ?? 0} onChange={(v) => update({ aberration: v })} min={0} max={100} />
                </div>
              </details>

              {EFFECT_GROUPS.map((group) => (
                <details key={group.title} className="glass-setting-group">
                  <summary className="glass-group-summary">{group.title}<CaretDown size={11} aria-hidden="true" /></summary>
                  <div className="glass-group-controls">
                    <p className="glass-setting-caption">{group.description}</p>
                    {group.title === 'Highlights' && (
                      <Slider layout="stacked" label="Light intensity" disabled={!lg.specular} value={lg.specularIntensity ?? 100} onChange={(v) => update({ specularIntensity: v })} />
                    )}
                    {group.controls.map((c) => (
                      <Slider
                        key={c.key}
                        layout="stacked"
                        label={c.label}
                        ariaLabel={`${group.title}: ${c.label}`}
                        disabled={group.title === 'Highlights' && !lg.specular}
                        value={fx[c.key]}
                        onChange={(v) => setEffect(c.key, v)}
                        min={0}
                        max={100}
                      />
                    ))}
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
