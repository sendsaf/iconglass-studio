import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import {
  $appearanceMode, $lightAngle, $platform, $platforms, $monoDark, $monoTinted, $tintHue, $tintSat, $editingValue,
  setAppearanceMode, monoModeFor,
} from '../../store/uiStore';
import { $layers, $background } from '../../store/iconStore';
import { renderIconToCanvas } from '../../engine/IconRenderer';
import { downscaleInto } from '../canvas/IconCanvas';
import { isMono } from '../../engine/appearance';
import type { AppearanceMode, Platform } from '../../types/index';
import { Toggle } from '../ui/Toggle';

const THUMB = 34;
type Kind = 'default' | 'dark' | 'mono';
const KINDS: { value: Kind; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'dark', label: 'Dark' },
  { value: 'mono', label: 'Mono' },
];
const kindOf = (m: AppearanceMode): Kind => (m === 'default' ? 'default' : m === 'dark' ? 'dark' : 'mono');
const MONO_LABEL: Record<string, string> = { clear: 'Clear Light', clearDark: 'Clear Dark', tinted: 'Tinted Light', tintedDark: 'Tinted Dark' };

const off = document.createElement('canvas');

function Thumb({ mode, platform, label, selected, onClick }: { mode: AppearanceMode; platform: Platform; label: string; selected: boolean; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const layers = useStore($layers);
  const background = useStore($background);
  const lightAngle = useStore($lightAngle);
  const hue = useStore($tintHue), sat = useStore($tintSat);
  const editing = useStore($editingValue);
  useEffect(() => {
    if (editing) return; // thumbnails catch up once the drag ends
    const t = setTimeout(() => {
      const px = Math.round(THUMB * Math.max(1, Math.min(devicePixelRatio || 1, 3)));
      if (ref.current) { const el = ref.current; renderIconToCanvas(off, { layers, background, lightAngle, appearanceMode: mode, size: 512, platform }).then(() => downscaleInto(off, el, px)).catch(() => {}); }
    }, 300);
    return () => clearTimeout(t);
  }, [layers, background, lightAngle, mode, platform, hue, sat, editing]);
  return (
    <button type="button" role="radio" aria-checked={selected} aria-label={label} title={label} className={`ic-thumb ${platform === 'watchOS' ? 'is-round' : ''}`} onClick={onClick}>
      <canvas ref={ref} width={THUMB * 3} height={THUMB * 3} />
    </button>
  );
}

/** Mono > Options: Light or Dark, Tinted on or off, and the tint colour. Preview only. */
function MonoOptions({ onClose }: { onClose: () => void }) {
  const dark = useStore($monoDark), tinted = useStore($monoTinted), hue = useStore($tintHue), sat = useStore($tintSat);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest('.ic-mono-options-btn')) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [onClose]);
  useEffect(() => { setAppearanceMode(monoModeFor(dark, tinted)); }, [dark, tinted]);
  const tint = `hsl(${hue} ${sat}% 50%)`;
  return (
    <div ref={ref} className="editor-popover ic-mono-pop" role="dialog" aria-label="Mono options">
      <div className="ic-seg" role="radiogroup" aria-label="Mono brightness">
        {(['Light', 'Dark'] as const).map((l) => (
          <button key={l} type="button" role="radio" aria-checked={(l === 'Dark') === dark} onClick={() => $monoDark.set(l === 'Dark')}>{l}</button>
        ))}
      </div>
      <label className="ic-mono-row"><span>Tinted</span><Toggle ariaLabel="Tinted" checked={tinted} onChange={(v) => $monoTinted.set(v)} /></label>
      <div className={`ic-mono-sliders ${tinted ? '' : 'is-off'}`}>
        <label><span>Hue</span><input type="range" min={0} max={360} value={hue} disabled={!tinted} onChange={(e) => $tintHue.set(+e.target.value)} className="ic-hue" /></label>
        <label><span>Saturation</span><input type="range" min={0} max={100} value={sat} disabled={!tinted} onChange={(e) => $tintSat.set(+e.target.value)}
          style={{ background: `linear-gradient(90deg, hsl(${hue} 0% 50%), hsl(${hue} 100% 50%))` }} className="ic-sat" /></label>
        <span className="ic-tint-swatch" style={{ background: tint }} aria-label={`Tint ${tint}`} />
      </div>
    </div>
  );
}

// Bottom of the canvas, as in Icon Composer: platforms on the left, appearances on the right.
export function BottomBar() {
  const mode = useStore($appearanceMode);
  const platform = useStore($platform);
  const platforms = useStore($platforms);
  const dark = useStore($monoDark), tinted = useStore($monoTinted);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const kind = kindOf(mode);
  const watchOnly = platform === 'watchOS';
  useEffect(() => { if (!platforms.watchOS && platform === 'watchOS') $platform.set('ios'); }, [platforms.watchOS, platform]);

  const iosLabel = platforms.ios === 'both' ? 'iOS, macOS' : platforms.ios === 'ios' ? 'iOS' : 'macOS';
  const shown = watchOnly ? 'default' : mode;
  const pill = watchOnly ? 'watchOS' : kind === 'mono' ? `Mono · ${MONO_LABEL[mode]}` : KINDS.find((k) => k.value === kind)!.label;

  return (
    <>
      <div className="ic-picker ic-picker-left">
        <span className="ic-pill">{watchOnly ? 'watchOS' : iosLabel}</span>
        <div className="ic-thumbs" role="radiogroup" aria-label="Platform">
          <Thumb mode={shown} platform="ios" label={iosLabel} selected={platform === 'ios'} onClick={() => $platform.set('ios')} />
          {platforms.watchOS && <Thumb mode="default" platform="watchOS" label="watchOS" selected={platform === 'watchOS'} onClick={() => $platform.set('watchOS')} />}
        </div>
      </div>
      <div className={`ic-picker ic-picker-right ${watchOnly ? 'is-off' : ''}`}>
        <span className="ic-pill" aria-live="polite">{watchOnly ? 'No appearances on watchOS' : pill}</span>
        <div className="ic-thumbs" role="radiogroup" aria-label="Appearance">
          {KINDS.map((k) => (
            <Thumb key={k.value} platform="ios"
              mode={k.value === 'mono' ? monoModeFor(dark, tinted) : k.value}
              label={k.label} selected={!watchOnly && kind === k.value}
              onClick={() => { if (watchOnly) $platform.set('ios'); setAppearanceMode(k.value === 'mono' ? monoModeFor(dark, tinted) : k.value); }} />
          ))}
          <button type="button" className="ic-mono-options-btn" aria-expanded={optionsOpen} disabled={!isMono(mode) || watchOnly}
            title="Mono options" onClick={() => setOptionsOpen((o) => !o)}>Options</button>
        </div>
        {optionsOpen && isMono(mode) && <MonoOptions onClose={() => setOptionsOpen(false)} />}
      </div>
    </>
  );
}
