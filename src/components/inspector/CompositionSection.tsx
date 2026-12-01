import { useRef } from 'react';
import { Eye, ImageSquare, ArrowsOutCardinal } from '@phosphor-icons/react';
import type { Layer, LayerLayout } from '../../types/index';
import { Toggle } from '../ui/Toggle';
import { Select } from '../ui/Select';
import { Section, Setting, MathField } from './Settings';

// Composition varies by platform (iOS·macOS or watchOS): Visible, Image (with Replace…), Layout.
// Layout x and y are stored in % of the icon and shown in points on the 1024 pt canvas.
const PT = 1024 / 100;

function ImageControl({ value, onChange, disabled, name }: { value: string | undefined; onChange: (v: { url: string; name: string }) => void; disabled: boolean; name: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Select ariaLabel="Image" className="ic-select ic-image-select" disabled={disabled} value="current"
        options={[{ value: 'current', label: name || 'None' }, { value: 'replace', label: 'Replace…' }]}
        onChange={(v) => { if (v === 'replace') input.current?.click(); }} />
      <input ref={input} type="file" accept="image/svg+xml,image/png,image/jpeg" hidden
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onChange({ url: URL.createObjectURL(f), name: f.name }); void value; }} />
    </>
  );
}

export function CompositionSection({ layer }: { layer: Layer }) {
  const isGroup = layer.type === 'group';
  return (
    <Section title="Composition" layer={layer} axis="platform" paths={[['visible'], ['layout'], ...(isGroup ? [] : [['blobUrl']])]}>
      <Setting<boolean> icon={Eye} label="Visible" path={['visible']}
        render={(v, set, off) => <Toggle ariaLabel="Visible" checked={v} disabled={off} onChange={set} />} />
      {!isGroup && (
        <Setting<string | undefined> icon={ImageSquare} label="Image" path={['blobUrl']}
          render={(v, set, off, write) => (
            <ImageControl value={v} disabled={off} name={v === layer.blobUrl ? layer.sourceFile ?? layer.name : 'Replaced image'}
              onChange={({ url, name }) => { set(url); write(['sourceFile'], name); }} />
          )} />
      )}
      <Setting<LayerLayout> icon={ArrowsOutCardinal} label="Layout" path={['layout']} tall
        render={(v, set, off) => (
          <span className="ic-layout-grid">
            <MathField ariaLabel="Position x" prefix="x" value={v.x} scale={PT} onChange={(x) => set({ ...v, x })} min={-100} max={100} unit="pt" disabled={off} />
            <MathField ariaLabel="Position y" prefix="y" value={v.y} scale={PT} onChange={(y) => set({ ...v, y })} min={-100} max={100} unit="pt" disabled={off} />
            <span />
            <MathField ariaLabel="Scale" prefix="⤢" value={v.scale} onChange={(scale) => set({ ...v, scale })} min={1} max={800} unit="%" disabled={off} />
          </span>
        )} />
    </Section>
  );
}
