import type { AppearanceMode, Layer } from '../types/index';

/** The layer as it renders in one appearance: the base layer with that appearance's changes on top. */
export function layerForAppearance(layer: Layer, mode: AppearanceMode): Layer {
  const o = mode === 'default' ? undefined : layer.appearances?.[mode];
  if (!o) return layer;
  return {
    ...layer,
    opacity: o.opacity ?? layer.opacity,
    fill: o.fill ?? layer.fill,
    visible: o.visible ?? layer.visible,
    liquidGlass: o.liquidGlass ? { ...layer.liquidGlass, ...o.liquidGlass } : layer.liquidGlass,
  };
}

export const forAppearance = (layers: Layer[], mode: AppearanceMode) => layers.map((l) => layerForAppearance(l, mode));
