import { atom } from 'nanostores';
import type { AppearanceMode } from '../types/index';

export const ZOOM_LEVELS = [25, 50, 75, 100, 150, 200, 300, 400] as const;

export const LIGHT_ANGLE_LEVELS = [90, 45, 0, 315, 270, 225, 180, 135] as const;
export type LightAngleLevel = typeof LIGHT_ANGLE_LEVELS[number];

export const LIGHT_ANGLE_LABELS: Record<number, string> = {
   '90': 'Top',
   '45': 'Top Right',
    '0': 'Right',
  '315': 'Bottom Right',
  '270': 'Bottom',
  '225': 'Bottom Left',
  '180': 'Left',
  '135': 'Top Left',
};

export const MOBILE_QUERY = '(max-width: 767px)';
export type MobilePane = 'canvas' | 'layers' | 'inspector';
export const $mobilePane = atom<MobilePane>('canvas');

export const CANVAS_SELECTION_ID = '__canvas__';
export const $selectedLayerId = atom<string | null>(null);
export const $hoveredLayerId = atom<string | null>(null);
export const $appearanceMode = atom<AppearanceMode>('default');
/** Mono preview options (Icon Composer: Mono > Options). Preview only; not saved in the icon. */
export const $platform = atom<import('../types/index').Platform>('ios');
/** Which platforms the document supports (Document inspector). */
export const $platforms = atom<{ ios: 'both' | 'ios' | 'macos'; watchOS: boolean }>({ ios: 'both', watchOS: true });
export const $monoDark = atom<boolean>(false);
export const $monoTinted = atom<boolean>(false);
export const $tintHue = atom<number>(212);
export const $tintSat = atom<number>(80);
export const monoModeFor = (dark: boolean, tinted: boolean): AppearanceMode => tinted ? (dark ? 'tintedDark' : 'tinted') : (dark ? 'clearDark' : 'clear');
export const $lightAngle = atom<number>(90);
export const $zoom = atom<number>(100);
export const $inspectorTab = atom<'brush' | 'document'>('brush');
export const $isDragOver = atom<boolean>(false);
export const $showBackgroundPicker = atom<boolean>(false);
export const $persistenceEnabled = atom<boolean>(true);
export const $showAdvancedGlass = atom<boolean>(false);
export const $sidebarOpen = atom<boolean>(true);
/** True while a value is being changed in the inspector; the canvas hides the selection line so the edit reads clean. */
export const $editingValue = atom<boolean>(false);
let editingTimer = 0;
export function markEditing() {
  $editingValue.set(true);
  clearTimeout(editingTimer);
  editingTimer = window.setTimeout(() => $editingValue.set(false), 700);
}
/** Canvas backdrop behind the icon, like Icon Composer's light, dark and wallpaper toggle. */
export type CanvasBackdrop = 'light' | 'dark' | 'wallpaper' | 'desktop' | 'image';
export const $canvasBackdrop = atom<CanvasBackdrop>(typeof window !== 'undefined' && window.iconglass ? 'desktop' : 'wallpaper');
/** Picture behind the icon for the desktop and own-image backdrops (data or blob URL). Preview only. */
export const $backdropImage = atom<string | null>(null);
export const $desktopImage = atom<string | null>(null);
if (typeof window !== 'undefined' && window.iconglass?.wallpaper) window.iconglass.wallpaper().then((u) => { if (u) $desktopImage.set(u); else if ($canvasBackdrop.get() === 'desktop') $canvasBackdrop.set('wallpaper'); }).catch(() => {});
export const $showGrid = atom<boolean>(false);
export const $gridStyle = atom<'light' | 'dark'>('light');
export type Webgl2Status = 'inactive' | 'active' | 'error';
export const $webgl2Status = atom<Webgl2Status>('inactive');
export const $webgl2Error = atom<string>('');
export const $webgl2Restores = atom<number>(0);

export function selectLayer(id: string | null) {
  $selectedLayerId.set(id);
}

export function setMobilePane(pane: MobilePane) {
  $hoveredLayerId.set(null);
  $mobilePane.set(pane);
}

export function inspectLayer(id: string) {
  selectLayer(id);
  if (window.matchMedia(MOBILE_QUERY).matches) setMobilePane('inspector');
}

export function setAppearanceMode(mode: AppearanceMode) {
  $appearanceMode.set(mode);
}

export function setLightAngle(angle: number) {
  $lightAngle.set(angle);
}

export function setZoom(zoom: number) {
  $zoom.set(Math.min(400, Math.max(10, zoom)));
}

export function stepZoom(direction: number) {
  const current = $zoom.get();
  if (direction > 0) {
    const next = ZOOM_LEVELS.find((z) => z > current);
    if (next !== undefined) $zoom.set(next);
  } else {
    const prev = [...ZOOM_LEVELS].reverse().find((z) => z < current);
    if (prev !== undefined) $zoom.set(prev);
  }
}

export function setWebgl2Status(status: Webgl2Status) {
  $webgl2Status.set(status);
  if (status !== 'error') $webgl2Error.set('');
}

export function setWebgl2Error(message: string) {
  $webgl2Error.set(message);
  $webgl2Status.set('error');
}

export function setWebgl2Active(active: boolean) {
  setWebgl2Status(active ? 'active' : 'inactive');
}
