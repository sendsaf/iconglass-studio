import { useEffect, useRef, useState } from 'react';
import { artBoundsOf, type Bounds } from '../../engine/artBounds';
import type { Layer } from '../../types/index';
import { setLayerValue, setHistoryGesture } from '../../store/iconStore';
import { markEditing } from '../../store/uiStore';

// Icon Composer: "For layers, you can use the dots in the canvas that appear on the layer to change the
// From and To locations of the gradient." From and To are fractions of the layer's own frame.
type Pt = [number, number];

export function GradientHandles({ layer, drawn, iconSize }: { layer: Layer; drawn: Layer; iconSize: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  // The artwork's visible box inside the layer's square, as fractions (the fill is measured on it).
  const [box, setBox] = useState<Bounds>({ x: 0, y: 0, w: 1, h: 1 });
  useEffect(() => {
    if (!layer.blobUrl) return;
    let live = true;
    artBoundsOf(layer.blobUrl).then(({ bounds, iw, ih }) => {
      if (!live) return;
      const k = Math.min(1 / iw, 1 / ih), w = iw * k, h = ih * k; // image contained in the unit square
      setBox({ x: (1 - w) / 2 + bounds.x * w, y: (1 - h) / 2 + bounds.y * h, w: bounds.w * w, h: bounds.h * h });
    }).catch(() => {});
    return () => { live = false; };
  }, [layer.blobUrl]);
  if (layer.fill.type !== 'gradient') return null;
  const fill = layer.fill;
  const from: Pt = fill.from ?? [0.5, 0];
  const to: Pt = fill.to ?? [0.5, 1];
  const { x, y, scale } = drawn.layout;
  const toScreen = ([fx, fy]: Pt): Pt => { const u = box.x + fx * box.w, v = box.y + fy * box.h; return [iconSize * (0.5 + x / 100 + (u - 0.5) * scale / 100), iconSize * (0.5 + y / 100 + (v - 0.5) * scale / 100)]; };
  const fromScreen = (sx: number, sy: number): Pt => { const u = 0.5 + (sx / iconSize - 0.5 - x / 100) * 100 / scale, v = 0.5 + (sy / iconSize - 0.5 - y / 100) * 100 / scale; return [(u - box.x) / box.w, (v - box.y) / box.h]; };
  const a = toScreen(from), b = toScreen(to);

  const drag = (which: 'from' | 'to') => (e: React.PointerEvent<SVGCircleElement>) => {
    e.stopPropagation(); e.preventDefault();
    const el = e.currentTarget; el.setPointerCapture(e.pointerId);
    setHistoryGesture(true);
    let raf = 0;
    const move = (ev: PointerEvent) => {
      const r = svgRef.current!.getBoundingClientRect();
      let p = fromScreen(ev.clientX - r.left, ev.clientY - r.top);
      if (ev.shiftKey) { // keep the line straight up-down or side to side
        const other = which === 'from' ? to : from;
        p = Math.abs(p[0] - other[0]) > Math.abs(p[1] - other[1]) ? [p[0], other[1]] : [other[0], p[1]];
      }
      p = [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
      markEditing();
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; setLayerValue(layer.id, ['fill'], { ...fill, from: which === 'from' ? p : from, to: which === 'to' ? p : to }); });
    };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); setHistoryGesture(false); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };

  const dot = (p: Pt, color: string, label: string, which: 'from' | 'to') => (
    <g>
      <circle cx={p[0]} cy={p[1]} r={9} fill="#fff" stroke="rgba(0,0,0,.25)" strokeWidth={0.5} style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,.35))' }} />
      <circle cx={p[0]} cy={p[1]} r={6} fill={color} />
      <circle cx={p[0]} cy={p[1]} r={14} fill="transparent" style={{ cursor: 'grab', pointerEvents: 'all' }} onPointerDown={drag(which)}>
        <title>{label} (Shift keeps it straight)</title>
      </circle>
    </g>
  );

  return (
    <svg ref={svgRef} className="ic-grad-handles" width={iconSize} height={iconSize} style={{ position: 'absolute', inset: 0, zIndex: 3, overflow: 'visible', pointerEvents: 'none' }} aria-hidden="true">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#fff" strokeWidth={2} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 1.5px rgba(0,0,0,.5))' }} />
      {dot(a, fill.stops[0].color, 'Gradient From', 'from')}
      {dot(b, fill.stops[1].color, 'Gradient To', 'to')}
    </svg>
  );
}
