import { useEffect, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { $appearanceMode, $lightAngle, setAppearanceMode } from '../../store/uiStore';
import { $layers, $background } from '../../store/iconStore';
import { renderIconToCanvas } from '../../engine/IconRenderer';
import type { AppearanceMode } from '../../types/index';

const MODES: { value: AppearanceMode; label: string }[] = [
  { value: 'default',   label: 'Default'     },
  { value: 'dark',      label: 'Dark'        },
  { value: 'clear',     label: 'Clear Light' },
  { value: 'clearDark', label: 'Clear Dark'  },
];
const THUMB = 96;

// Appearance picker as live icon thumbnails, bottom right of the canvas, as in Icon Composer.
// The name of the current appearance sits in a small pill above the row.
export function BottomBar() {
  const mode = useStore($appearanceMode);
  const layers = useStore($layers);
  const background = useStore($background);
  const lightAngle = useStore($lightAngle);
  const refs = useRef<Record<string, HTMLCanvasElement | null>>({});

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      for (const m of MODES) {
        const c = refs.current[m.value];
        if (!c || cancelled) continue;
        await renderIconToCanvas(c, { layers, background, lightAngle, appearanceMode: m.value, size: THUMB * 2 }).catch(() => {});
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(t); };
  }, [layers, background, lightAngle]);

  const current = MODES.find((m) => m.value === mode)?.label ?? 'Default';
  return (
    <div className="ic-appearances">
      <span className="ic-pill" aria-live="polite">{current}</span>
      <div className="ic-thumbs" role="radiogroup" aria-label="Icon appearance">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={mode === m.value}
            aria-label={m.label}
            title={m.label}
            className="ic-thumb"
            onClick={() => setAppearanceMode(m.value)}
          >
            <canvas ref={(el) => { refs.current[m.value] = el; }} width={THUMB * 2} height={THUMB * 2} />
          </button>
        ))}
      </div>
    </div>
  );
}
