// Icon Composer's inspector model.
// Each section (Color, Liquid Glass, Composition) has a scope pop-up: the variant shown in the canvas, or All.
// - Current scope: controls show and edit the variant on screen (Default and iOS·macOS edit the layer itself).
// - All: the main row edits the layer itself, and every customised variant appears as a sub-row with an ✕.
// A setting varies by appearance (Default, Dark, Mono) or by platform (iOS·macOS, watchOS).
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '@nanostores/react';
import { Plus, X, type Icon } from '@phosphor-icons/react';
import { $appearanceMode, $platform } from '../../store/uiStore';
import { getPath, setLayerValue, setLayerVariant, type VariantKey } from '../../store/iconStore';
import { bucketOf, BUCKET_LABEL } from '../../engine/appearance';
import type { Layer } from '../../types/index';
import { Select } from '../ui/Select';

export type Axis = 'appearance' | 'platform';
type Scope = 'current' | 'all';

interface SectionCtx { layer: Layer; axis: Axis; scope: Scope; current: VariantKey | null; currentLabel: string }
const Ctx = createContext<SectionCtx | null>(null);

const VARIANTS: Record<Axis, VariantKey[]> = { appearance: ['dark', 'mono'], platform: ['watchOS'] };
const variantLabel = (v: VariantKey) => (v === 'watchOS' ? 'watchOS' : BUCKET_LABEL[v]);
const variantStore = (layer: Layer, v: VariantKey): unknown => (v === 'watchOS' ? layer.platforms?.watchOS : layer.appearances?.[v]);
/** Platform-varied paths read from the platform override; layout and image live at the top level there. */
const variantValue = (layer: Layer, v: VariantKey, path: string[]) => getPath(variantStore(layer, v), path);

// ── Clipboard for Copy and Paste setting or section (right-click) ──
let clipboard: { kind: 'setting' | 'section'; values: Record<string, unknown> } | null = null;

export function useCurrentVariant(axis: Axis) {
  const mode = useStore($appearanceMode);
  const platform = useStore($platform);
  if (axis === 'appearance') {
    const b = bucketOf(mode);
    return { current: b as VariantKey | null, label: b ? BUCKET_LABEL[b] : 'Default' };
  }
  return { current: platform === 'watchOS' ? ('watchOS' as VariantKey) : null, label: platform === 'watchOS' ? 'watchOS' : 'iOS, macOS' };
}

/** Context menu at the pointer, closes on outside click or Escape. */
function ContextMenu({ at, items, onClose }: { at: { x: number; y: number }; items: { label: string; disabled?: boolean; run: () => void }[]; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [onClose]);
  return createPortal(
    <div ref={ref} role="menu" className="editor-popover editor-menu ic-context" style={{ position: 'fixed', left: at.x, top: at.y, zIndex: 1000 }}>
      {items.map((it) => (
        <button key={it.label} role="menuitem" type="button" className="editor-menu-item" disabled={it.disabled} onClick={() => { it.run(); onClose(); }}>
          <span>{it.label}</span>
        </button>
      ))}
    </div>,
    document.body,
  );
}

export function Section({ title, layer, axis, paths, children }: { title: string; layer: Layer; axis: Axis; paths: string[][]; children: ReactNode }) {
  const { current, label } = useCurrentVariant(axis);
  const [scope, setScope] = useState<Scope>('current');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const read = (p: string[]) => (scope === 'current' && current ? variantValue(layer, current, p) ?? getPath(layer, p) : getPath(layer, p));
  const write = (p: string[], v: unknown) => (scope === 'current' && current ? setLayerVariant(layer.id, current, p, v) : setLayerValue(layer.id, p, v));
  return (
    <Ctx.Provider value={{ layer, axis, scope, current, currentLabel: label }}>
      <section className="ic-section">
        <header
          className="ic-section-head"
          onContextMenu={(e) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY }); }}
        >
          <h3>{title}</h3>
          <span className="ic-section-scope">
            <Select
              ariaLabel={`${title} applies to`}
              className="ic-select ic-scope-select"
              value={scope}
              options={[{ value: 'current', label }, { value: 'all', label: 'All' }]}
              onChange={(v) => setScope(v as Scope)}
            />
          </span>
        </header>
        <div className="ic-card">{children}</div>
        {menu && (
          <ContextMenu at={menu} onClose={() => setMenu(null)} items={[
            { label: 'Copy Section', run: () => { clipboard = { kind: 'section', values: Object.fromEntries(paths.map((p) => [p.join('.'), read(p)])) }; } },
            { label: 'Paste Section', disabled: clipboard?.kind !== 'section', run: () => { if (!clipboard) return; for (const p of paths) { const v = clipboard.values[p.join('.')]; if (v !== undefined) write(p, structuredClone(v)); } } },
          ]} />
        )}
      </section>
    </Ctx.Provider>
  );
}

/** write(path, value) sets another value in the same place the control edits (the layer, or the variant on screen). */
type Render<T> = (value: T, onChange: (v: T) => void, disabled: boolean, write: (path: string[], v: unknown) => void) => ReactNode;

/** One setting. `path` is where the value lives on the layer (and inside a variant). */
export function Setting<T>({ icon, label, path, render, fallback, tall }: { icon?: Icon; label: string; path: string[]; render: Render<T>; fallback?: T; tall?: boolean }) {
  const ctx = useContext(Ctx)!;
  const { layer, axis, scope, current, currentLabel } = ctx;
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const base = (getPath(layer, path) ?? fallback) as T;
  const varied = VARIANTS[axis].filter((v) => variantValue(layer, v, path) !== undefined);
  const showsCurrent = scope === 'current' && current;
  const value = (showsCurrent ? variantValue(layer, current, path) ?? base : base) as T;
  const set = (v: T) => (showsCurrent ? setLayerVariant(layer.id, current, path, v) : setLayerValue(layer.id, path, v));
  const canVary = scope === 'all' && current && !varied.includes(current);

  const contextItems = [
    { label: 'Copy Setting', run: () => { clipboard = { kind: 'setting', values: { [path.join('.')]: value } }; } },
    { label: 'Paste Setting', disabled: clipboard?.kind !== 'setting' || !(path.join('.') in (clipboard?.values ?? {})), run: () => { const v = clipboard?.values[path.join('.')]; if (v !== undefined) set(structuredClone(v) as T); } },
    ...(current ? [{ label: `Vary for ${currentLabel}`, disabled: varied.includes(current), run: () => setLayerVariant(layer.id, current, path, structuredClone(base)) }] : []),
  ];

  return (
    <>
      <div className={`ic-row ${tall ? 'ic-row-tall' : ''}`} onContextMenu={(e) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY }); }}>
        <span className="ic-row-label">
          {icon && (() => { const I = icon; return <I size={15} aria-hidden="true" />; })()}
          <span>{label}</span>
          {canVary && (
            <button type="button" className="ic-vary" title={`Vary for ${currentLabel}`} aria-label={`Vary ${label} for ${currentLabel}`}
              onClick={() => setLayerVariant(layer.id, current!, path, structuredClone(base))}>
              <Plus size={10} weight="bold" />
            </button>
          )}
          {showsCurrent && varied.includes(current!) && <span className="ic-varied" title={`Customised for ${currentLabel}`} aria-label={`Customised for ${currentLabel}`} />}
        </span>
        <span className="ic-row-value">{render(value, set, false, (p, v) => (showsCurrent ? setLayerVariant(layer.id, current, p, v) : setLayerValue(layer.id, p, v)))}</span>
      </div>
      {scope === 'all' && varied.map((v) => {
        const enabled = v === current;
        const vv = variantValue(layer, v, path) as T;
        return (
          <div key={v} className={`ic-row ic-row-sub ${enabled ? '' : 'is-disabled'}`}>
            <span className="ic-row-label">
              <span>{variantLabel(v)}</span>
              <button type="button" className="ic-remove" aria-label={`Remove ${variantLabel(v)} ${label}`} title={`Remove ${variantLabel(v)} setting`}
                onClick={() => setLayerVariant(layer.id, v, path, undefined)}>
                <X size={9} weight="bold" />
              </button>
            </span>
            <span className="ic-row-value">{render(vv, (nv) => setLayerVariant(layer.id, v, path, nv), !enabled, (p, x) => setLayerVariant(layer.id, v, p, x))}</span>
          </div>
        );
      })}
      {menu && <ContextMenu at={menu} onClose={() => setMenu(null)} items={contextItems} />}
    </>
  );
}

/** Evaluates simple maths typed into a number field: "35*3", or "*2" to double the current value. */
export function evalNumber(text: string, current: number): number | null {
  let t = text.replace(/,/g, '.').replace(/%|pt/gi, '').trim();
  if (!t) return null;
  if (/^[*/+]/.test(t)) t = `${current}${t}`;
  if (!/^[\d\s.+\-*/()]+$/.test(t)) return null;
  try {
    // Only digits, operators, dots, spaces and brackets reach this point.
    const v = Function(`"use strict"; return (${t});`)() as unknown;
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  } catch { return null; }
}

/** Number field with unit, right aligned; accepts maths, arrow keys step it (Shift ×10). */
export function MathField({ value, onChange, unit, min, max, step = 1, ariaLabel, prefix, disabled, scale = 1 }: {
  value: number; onChange: (v: number) => void; unit: string; min?: number; max?: number; step?: number; ariaLabel: string; prefix?: string; disabled?: boolean; scale?: number;
}) {
  const shown = Math.round(value * scale * 10) / 10;
  const [text, setText] = useState(String(shown));
  const [focused, setFocused] = useState(false);
  useEffect(() => { if (!focused) setText(String(shown)); }, [shown, focused]);
  const clamp = (v: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, v));
  const commit = (raw: string) => {
    const v = evalNumber(raw, shown);
    if (v === null) { setText(String(shown)); return; }
    onChange(clamp(v / scale));
    setText(String(Math.round(clamp(v / scale) * scale * 10) / 10));
  };
  return (
    <span className={`ic-field ${disabled ? 'is-disabled' : ''}`}>
      {prefix && <span className="ic-field-prefix" aria-hidden="true">{prefix}</span>}
      <input
        type="text"
        inputMode="decimal"
        aria-label={ariaLabel}
        disabled={disabled}
        value={text}
        onFocus={(e) => { setFocused(true); e.currentTarget.select(); }}
        onBlur={(e) => { setFocused(false); commit(e.currentTarget.value); }}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { commit(e.currentTarget.value); e.currentTarget.blur(); }
          else if (e.key === 'Escape') { setText(String(shown)); e.currentTarget.blur(); }
          else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const d = (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1);
            const nv = clamp(value + d / scale);
            onChange(nv); setText(String(Math.round(nv * scale * 10) / 10));
          }
          e.stopPropagation();
        }}
        className="ic-field-text"
      />
      <span className="ic-field-unit" aria-hidden="true">{unit}</span>
    </span>
  );
}
