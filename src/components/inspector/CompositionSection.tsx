import { useStore } from '@nanostores/react';
import { Eye, ImageSquare, ArrowsOutCardinal } from '@phosphor-icons/react';
import { $layers, updateLayer } from '../../store/iconStore';
import { $selectedLayerId } from '../../store/uiStore';
import { Toggle } from '../ui/Toggle';
import { Section, Row, Field } from '../ui/Rows';

// Composition, as in Icon Composer: Visible, the artwork file, then Layout (x and y in points, scale in percent).
export function CompositionSection() {
  const selectedId = useStore($selectedLayerId);
  const layers = useStore($layers);
  const layer = layers.find((l) => l.id === selectedId);
  if (!layer) return null;

  const { layout, visible } = layer;
  const isGroup = layer.type === 'group';
  const setLayout = (patch: Partial<typeof layout>) => updateLayer(layer.id, { layout: { ...layout, ...patch } });

  return (
    <Section title="Composition" scope="All">
      <Row icon={Eye} label="Visible">
        <Toggle ariaLabel="Layer visibility" checked={visible} onChange={(v) => updateLayer(layer.id, { visible: v })} />
      </Row>
      {!isGroup && (
        <>
          <Row icon={ImageSquare} label="Image">
            <span className="ic-file" title={layer.sourceFile}>{layer.sourceFile ?? layer.name}</span>
          </Row>
          <Row icon={ArrowsOutCardinal} label="Layout" tall>
            <span className="ic-layout-grid">
              <Field ariaLabel="Position X" prefix="x" value={Math.round(layout.x * 10) / 10} onChange={(v) => setLayout({ x: v })} min={-512} max={512} step={0.1} unit="pt" />
              <Field ariaLabel="Position Y" prefix="y" value={Math.round(layout.y * 10) / 10} onChange={(v) => setLayout({ y: v })} min={-512} max={512} step={0.1} unit="pt" />
              <span />
              <Field ariaLabel="Scale" prefix="⤢" value={layout.scale} onChange={(v) => setLayout({ scale: v })} min={1} max={400} unit="%" />
            </span>
          </Row>
        </>
      )}
    </Section>
  );
}
