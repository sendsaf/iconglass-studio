// Close, minimise and zoom buttons, drawn only in the desktop app (the window has no system frame there).
// The desktop shell exposes window.iconglass from its preload script.
declare global {
  interface Window {
    iconglass?: {
      platform: string;
      window: (action: 'close' | 'minimize' | 'maximize') => void;
      onMenu: (fn: (command: string) => void) => void;
      wallpaper: () => Promise<string | null>;
    };
  }
}

export function WindowControls() {
  const shell = typeof window !== 'undefined' ? window.iconglass : undefined;
  if (!shell) return null;
  return (
    <div className="ic-traffic ic-no-drag" role="group" aria-label="Window">
      <button type="button" className="ic-light ic-light-close" aria-label="Close window" onClick={() => shell.window('close')} />
      <button type="button" className="ic-light ic-light-min" aria-label="Minimize window" onClick={() => shell.window('minimize')} />
      <button type="button" className="ic-light ic-light-max" aria-label="Zoom window" onClick={() => shell.window('maximize')} />
    </div>
  );
}
