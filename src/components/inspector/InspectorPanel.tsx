import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { PencilSimple, PaintBrush, FileText, PaintBucket, DeviceMobile, Watch } from '@phosphor-icons/react';
import { Section as PlainSection, Row } from '../ui/Rows';
import { $selectedLayerId, $appearanceMode, $inspectorTab, $platforms, CANVAS_SELECTION_ID, markEditing } from '../../store/uiStore';
import { $layers, $background, updateLayer, updateBackground } from '../../store/iconStore';
import { bucketOf, BUCKET_LABEL } from '../../engine/appearance';
import { ColorSection } from './ColorSection';
import { LiquidGlassSection } from './LiquidGlassSection';
import { CompositionSection } from './CompositionSection';
import { BackgroundControls } from './BackgroundControls';
import { Select } from '../ui/Select';
import { Toggle } from '../ui/Toggle';
import { ColorPicker } from '../ui/ColorPicker';
import type { Layer } from '../../types/index';

function LayerNameField({ layer }: { layer: Layer }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const buttonRef = useRef<HTMLButtonElement>(null);
  const refocusRef = useRef(false);
  const kind = layer.type === 'group' ? 'Group' : 'Layer';

  useEffect(() => {
    if (editing || !refocusRef.current) return;
    refocusRef.current = false;
    buttonRef.current?.focus();
  }, [editing]);

  const edit = () => { setValue(layer.name); setEditing(true); };
  const finish = (save: boolean, refocus: boolean) => {
    const trimmed = value.trim();
    if (save && trimmed && trimmed !== layer.name) updateLayer(layer.id, { name: trimmed });
    refocusRef.current = refocus;
    setEditing(false);
  };

  if (editing) {
    return (
      <input autoFocus type="text" aria-label={`${kind} name`} value={value} title={layer.sourceFile}
        onFocus={(e) => e.currentTarget.select()} onChange={(e) => setValue(e.target.value)} onBlur={() => finish(true, false)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); finish(true, true); } if (e.key === 'Escape') finish(false, true); e.stopPropagation(); }}
        className="inspector-title-input" />
    );
  }
  return (
    <button ref={buttonRef} type="button" aria-label={`Rename ${kind.toLowerCase()} ${layer.name}`} title="Rename" onClick={edit}
      onKeyDown={(e) => { if (e.key !== 'F2') return; e.preventDefault(); edit(); }} className="inspector-title">
      <span className="truncate">{layer.name}</span>
      <PencilSimple size={12} weight="bold" aria-hidden="true" />
    </button>
  );
}

/** The icon itself (root row): its background fill, per appearance like any Color setting. */
function IconBackgroundSection() {
  const mode = useStore($appearanceMode);
  const bg = useStore($background);
  const bucket = bucketOf(mode);
  const [scope, setScope] = useState<'current' | 'all'>('current');
  const editVariant = scope === 'current' && bucket;
  const variant = bucket ? bg.appearances?.[bucket] : undefined;
  const setVariant = (b: 'dark' | 'mono', v: { stops: { offset: number; color: string }[] } | undefined) => {
    const next = { ...(bg.appearances ?? {}) };
    if (v) next[b] = v; else delete next[b];
    updateBackground({ appearances: Object.keys(next).length ? next : undefined });
  };
  const VariantFill = ({ b, disabled }: { b: 'dark' | 'mono'; disabled?: boolean }) => {
    const v = bg.appearances?.[b];
    const kind = v ? (v.stops[0].color === v.stops[1].color ? 'solid' : 'gradient') : 'automatic';
    return (
      <span className="ic-fill">
        <Select ariaLabel={`${BUCKET_LABEL[b]} background`} className="ic-select" disabled={disabled} value={kind}
          options={[{ value: 'automatic', label: 'Automatic' }, { value: 'solid', label: 'Solid' }, { value: 'gradient', label: 'Gradient' }]}
          onChange={(k) => setVariant(b, k === 'automatic' ? undefined : k === 'solid'
            ? { stops: [{ offset: 0, color: v?.stops[0].color ?? '#1f1f1f' }, { offset: 1, color: v?.stops[0].color ?? '#1f1f1f' }] }
            : { stops: [{ offset: 0, color: v?.stops[0].color ?? '#2a2a2a' }, { offset: 1, color: '#0f0f0f' }] })} />
        {v && (
          <span className="ic-fill-colors">
            {(kind === 'solid' ? [0] : [0, 1]).map((i) => (
              <ColorPicker key={i} label={`${BUCKET_LABEL[b]} background ${i ? 'to' : 'from'}`} value={v.stops[i].color}
                onChange={(c) => setVariant(b, { stops: kind === 'solid' ? [{ offset: 0, color: c }, { offset: 1, color: c }] : v.stops.map((s, j) => (j === i ? { ...s, color: c } : s)) })} />
            ))}
          </span>
        )}
      </span>
    );
  };
  return (
    <section className="ic-section">
      <header className="ic-section-head">
        <h3>Color</h3>
        <span className="ic-section-scope">
          <Select ariaLabel="Background applies to" className="ic-select ic-scope-select" value={scope} onChange={(v) => setScope(v as 'current' | 'all')}
            options={[{ value: 'current', label: bucket ? BUCKET_LABEL[bucket] : 'Default' }, { value: 'all', label: 'All' }]} />
        </span>
      </header>
      <div className="ic-card">
        {editVariant ? (
          <Row icon={PaintBucket} label="Fill"><VariantFill b={bucket} /></Row>
        ) : (
          <>
            <div className="ic-row ic-row-tall"><span className="ic-row-label"><PaintBucket size={15} aria-hidden="true" /><span>Fill</span></span></div>
            <div className="ic-card-pad"><BackgroundControls /></div>
            {scope === 'all' && (['dark', 'mono'] as const).filter((b) => bg.appearances?.[b]).map((b) => (
              <Row key={b} label={BUCKET_LABEL[b]} sub><VariantFill b={b} disabled={b !== bucket} /></Row>
            ))}
          </>
        )}
      </div>
      {!variant && bucket === 'dark' && editVariant && <p className="ic-note">Automatic uses the system dark background.</p>}
      {bucket === 'mono' && editVariant && <p className="ic-note">Clear and Tinted draw their own plate; a Mono background is saved in the .icon for Xcode.</p>}
    </section>
  );
}

/** Document inspector: which platforms the icon supports. Hidden platforms drop out of the canvas picker. */
function DocumentSection() {
  const p = useStore($platforms);
  return (
    <PlainSection title="Platforms">
      <Row icon={DeviceMobile} label="iOS, macOS">
        <Select ariaLabel="iOS and macOS" className="ic-select" value={p.ios} onChange={(v) => $platforms.set({ ...p, ios: v as 'both' | 'ios' | 'macos' })}
          options={[{ value: 'both', label: 'iOS, macOS' }, { value: 'ios', label: 'iOS Only' }, { value: 'macos', label: 'macOS Only' }]} />
      </Row>
      <Row icon={Watch} label="watchOS">
        <Toggle ariaLabel="watchOS" checked={p.watchOS} onChange={(v) => $platforms.set({ ...p, watchOS: v })} />
      </Row>
    </PlainSection>
  );
}

export function InspectorPanel() {
  const selectedId = useStore($selectedLayerId);
  const tab = useStore($inspectorTab);
  const layers = useStore($layers);
  const layer = layers.find((l) => l.id === selectedId);
  const isIcon = selectedId === CANVAS_SELECTION_ID;
  const showDocument = tab === 'document';

  return (
    <aside aria-label="Inspector" className="inspector-panel ic-inspector shrink-0 min-h-0 flex flex-col"
      onPointerDown={markEditing} onPointerMove={(e) => { if (e.buttons) markEditing(); }} onKeyDown={markEditing} onInput={markEditing}>
      <div className="editor-panel-header ic-titlebar ic-drag">
        <span className="ic-inspector-title ic-no-drag">
          {showDocument ? <span className="font-semibold">Document</span>
            : layer ? <LayerNameField key={layer.id} layer={layer} />
            : isIcon ? <span className="font-semibold">Icon</span> : null}
        </span>
        <div className="ic-tabs ic-no-drag" role="tablist" aria-label="Inspector">
          <button type="button" role="tab" aria-selected={!showDocument} title="Appearance" aria-label="Appearance" onClick={() => $inspectorTab.set('brush')}><PaintBrush size={16} /></button>
          <button type="button" role="tab" aria-selected={showDocument} title="Document" aria-label="Document" onClick={() => $inspectorTab.set('document')}><FileText size={16} /></button>
        </div>
      </div>

      {showDocument ? (
        <div className="flex-1 min-h-0 overflow-y-auto ic-inspector-body"><DocumentSection /></div>
      ) : isIcon ? (
        <div className="flex-1 min-h-0 overflow-y-auto ic-inspector-body"><IconBackgroundSection /></div>
      ) : !layer ? (
        <div className="flex-1 flex items-center justify-center p-4"><p className="ic-empty">No Selection</p></div>
      ) : (
        <div key={layer.id} className="flex-1 min-h-0 overflow-y-auto ic-inspector-body">
          <ColorSection layer={layer} />
          <LiquidGlassSection layer={layer} />
          <CompositionSection layer={layer} />
        </div>
      )}
    </aside>
  );
}
