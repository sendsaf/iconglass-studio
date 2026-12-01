import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { PencilSimple, PaintBrush, FileText, CircleHalfTilt, Intersect } from '@phosphor-icons/react';
import { Section, Row, Field } from '../ui/Rows';
import { $selectedLayerId, $appearanceMode, $inspectorTab, CANVAS_SELECTION_ID } from '../../store/uiStore';
import { $layers, updateLayer } from '../../store/iconStore';
import { ColorSection } from './ColorSection';
import { LiquidGlassSection } from './LiquidGlassSection';
import { CompositionSection } from './CompositionSection';
import { BackgroundControls } from './BackgroundControls';
import { Select } from '../ui/Select';
import type { BlendMode, Layer } from '../../types/index';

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

function GroupColorSection() {
  const selectedId = useStore($selectedLayerId);
  const layers = useStore($layers);
  const layer = layers.find((l) => l.id === selectedId);
  if (!layer) return null;

  const childCount = layers.filter((l) => l.parentId === layer.id).length;

  return (
    <Section title="Color" scope={`${childCount} ${childCount === 1 ? 'layer' : 'layers'}`}>
      <Row icon={CircleHalfTilt} label="Opacity">
        <Field ariaLabel="Group opacity" value={layer.opacity} onChange={(v) => updateLayer(layer.id, { opacity: v })} min={0} max={100} unit="%" />
      </Row>
      <Row icon={Intersect} label="Blend Mode">
        <Select ariaLabel="Group blend mode" value={layer.blendMode} onChange={(v) => updateLayer(layer.id, { blendMode: v as BlendMode })} options={BLEND_MODES} className="ic-select" />
      </Row>
    </Section>
  );
}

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

  const edit = () => {
    setValue(layer.name);
    setEditing(true);
  };

  const finish = (save: boolean, refocus: boolean) => {
    const trimmed = value.trim();
    if (save && trimmed && trimmed !== layer.name) updateLayer(layer.id, { name: trimmed });
    refocusRef.current = refocus;
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        autoFocus
        type="text"
        aria-label={`${kind} name`}
        value={value}
        title={layer.sourceFile}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => finish(true, false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            finish(true, true);
          }
          if (e.key === 'Escape') finish(false, true);
          e.stopPropagation();
        }}
        className="inspector-title-input"
      />
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={`Rename ${kind.toLowerCase()} ${layer.name}`}
      title="Rename"
      onClick={edit}
      onKeyDown={(e) => {
        if (e.key !== 'F2') return;
        e.preventDefault();
        edit();
      }}
      className="inspector-title"
    >
      <span className="truncate">{layer.name}</span>
      <PencilSimple size={12} weight="bold" aria-hidden="true" />
    </button>
  );
}

export function InspectorPanel() {
  const selectedId = useStore($selectedLayerId);
  const appearanceMode = useStore($appearanceMode);
  const tab = useStore($inspectorTab);
  const layers = useStore($layers);
  const layer = layers.find((l) => l.id === selectedId);
  const showDocument = tab === 'document' || selectedId === CANVAS_SELECTION_ID;

  return (
    <aside aria-label="Inspector" className="inspector-panel ic-inspector shrink-0 min-h-0 flex flex-col">
      <div className="editor-panel-header ic-titlebar ic-drag">
        <span className="ic-inspector-title ic-no-drag">
          {!showDocument && layer ? <LayerNameField key={layer.id} layer={layer} /> : <span className="font-semibold truncate">{showDocument ? 'Document' : ''}</span>}
        </span>
        <div className="ic-tabs ic-no-drag" role="tablist" aria-label="Inspector">
          <button type="button" role="tab" aria-selected={!showDocument} title="Layer" aria-label="Layer" onClick={() => { $inspectorTab.set('brush'); if (selectedId === CANVAS_SELECTION_ID) $selectedLayerId.set(null); }}><PaintBrush size={16} /></button>
          <button type="button" role="tab" aria-selected={showDocument} title="Document" aria-label="Document" onClick={() => $inspectorTab.set('document')}><FileText size={16} /></button>
        </div>
      </div>

      {showDocument ? (
        <div className="flex-1 min-h-0 overflow-y-auto ic-inspector-body">
          <Section title="Background" scope={appearanceMode === 'default' ? 'Default' : 'Default only'}>
            <div className="ic-card-pad"><BackgroundControls /></div>
          </Section>
          {appearanceMode !== 'default' && (
            <p className="ic-note">Background colours apply to the Default appearance. Dark and Clear use the system backgrounds, as in Icon Composer.</p>
          )}
        </div>
      ) : !layer ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="ic-empty">No Selection</p>
        </div>
      ) : (
        <div key={layer.id} className="flex-1 min-h-0 overflow-y-auto ic-inspector-body">
          {layer.type === 'group' ? <GroupColorSection /> : (<><ColorSection /><LiquidGlassSection /></>)}
          <CompositionSection />
        </div>
      )}
    </aside>
  );
}
