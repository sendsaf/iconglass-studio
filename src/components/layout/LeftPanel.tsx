import { useRef } from 'react';
import { useStore } from '@nanostores/react';
import { Minus, Plus, SidebarSimple } from '@phosphor-icons/react';
import { LayerTree } from '../layers/LayerTree';
import { addImageFiles, imageFiles } from '../useFileDrop';
import { removeLayer } from '../../store/iconStore';
import { $selectedLayerId, $sidebarOpen, CANVAS_SELECTION_ID, selectLayer } from '../../store/uiStore';
import { WindowControls } from './WindowControls';

export function LeftPanel() {
  const selected = useStore($selectedLayerId);
  const inputRef = useRef<HTMLInputElement>(null);
  const canRemove = !!selected && selected !== CANVAS_SELECTION_ID;
  return (
    <aside aria-label="Layers" className="layer-sidebar ic-sidebar flex flex-col min-h-0 shrink-0">
      <div className="ic-titlebar ic-drag">
        <WindowControls />
        <button type="button" className="ic-icon-btn ic-no-drag ml-auto" aria-label="Hide sidebar" title="Hide sidebar" onClick={() => $sidebarOpen.set(false)}>
          <SidebarSimple size={17} />
        </button>
      </div>
      <div className="flex-1 min-h-0">
        <LayerTree />
      </div>
      <div className="ic-sidebar-foot">
        <button type="button" className="ic-icon-btn" aria-label="Add artwork" title="Add artwork (SVG, PNG or JPEG)" onClick={() => inputRef.current?.click()}>
          <Plus size={14} weight="bold" />
        </button>
        <button type="button" className="ic-icon-btn" aria-label="Remove selected" title="Remove selected" disabled={!canRemove} onClick={() => { if (canRemove) { removeLayer(selected!); selectLayer(null); } }}>
          <Minus size={14} weight="bold" />
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/svg+xml,image/png,image/jpeg"
          multiple
          hidden
          onChange={(e) => {
            const files = imageFiles(e.target.files ?? []);
            if (files.length) addImageFiles(files).catch(console.error);
            e.target.value = '';
          }}
        />
      </div>
    </aside>
  );
}
