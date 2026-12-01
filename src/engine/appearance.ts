import type { AppearanceBucket, AppearanceMode, Layer } from '../types/index';

export const MONO_MODES: AppearanceMode[] = ['clear', 'clearDark', 'tinted', 'tintedDark'];
export const isMono = (mode: AppearanceMode) => MONO_MODES.includes(mode);
/** Which saved set of changes an appearance uses: Default uses the base layer, Dark its own, all Mono renders share one. */
export const bucketOf = (mode: AppearanceMode): AppearanceBucket | null => mode === 'dark' ? 'dark' : isMono(mode) ? 'mono' : null;
export const BUCKET_LABEL: Record<AppearanceBucket, string> = { dark: 'Dark', mono: 'Mono' };

/** The layer as it renders in one appearance: the base layer with that appearance's changes on top. */
export function layerForAppearance(layer: Layer, mode: AppearanceMode): Layer {
  const bucket = bucketOf(mode);
  const o = bucket ? layer.appearances?.[bucket] : undefined;
  if (!o) return layer;
  return {
    ...layer,
    opacity: o.opacity ?? layer.opacity,
    blendMode: o.blendMode ?? layer.blendMode,
    fill: o.fill ?? layer.fill,
    visible: o.visible ?? layer.visible,
    liquidGlass: o.liquidGlass ? { ...layer.liquidGlass, ...o.liquidGlass,
      blur: { ...layer.liquidGlass.blur, ...o.liquidGlass.blur },
      translucency: { ...layer.liquidGlass.translucency, ...o.liquidGlass.translucency },
      shadow: { ...layer.liquidGlass.shadow, ...o.liquidGlass.shadow },
      refraction: { enabled: layer.liquidGlass.refraction?.enabled !== false, ...layer.liquidGlass.refraction, ...o.liquidGlass.refraction },
      effects: { ...layer.liquidGlass.effects, ...o.liquidGlass.effects },
    } : layer.liquidGlass,
  };
}

export const forAppearance = (layers: Layer[], mode: AppearanceMode) => layers.map((l) => layerForAppearance(l, mode));
