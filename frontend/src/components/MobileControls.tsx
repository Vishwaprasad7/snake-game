import React, { useState } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Settings2 } from 'lucide-react';
import { Direction } from '../types';

type Layout = 'cross' | 'twoRows' | 'horizontal';
type Preferences = { size: number; layout: Layout };
const defaults: Preferences = { size: 64, layout: 'cross' };
const layouts: Layout[] = ['cross', 'twoRows', 'horizontal'];

function readPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem('snakeMobileControls') || 'null');
    return {
      size: typeof saved?.size === 'number' ? Math.max(48, Math.min(96, saved.size)) : defaults.size,
      layout: layouts.includes(saved?.layout) ? saved.layout : defaults.layout,
    };
  } catch {
    return defaults;
  }
}

const icons = { up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight };

export default function MobileControls({ onDirection }: { onDirection: (direction: Direction) => void }) {
  const [preferences, setPreferences] = useState<Preferences>(readPreferences);
  const [showSettings, setShowSettings] = useState(false);

  const update = (next: Preferences) => {
    setPreferences(next);
    try { localStorage.setItem('snakeMobileControls', JSON.stringify(next)); } catch { /* Storage may be unavailable. */ }
  };

  const button = (direction: Direction) => {
    const Icon = icons[direction];
    return (
      <button key={direction} type="button" aria-label={`Move ${direction}`} onClick={() => onDirection(direction)}
        className="glass flex items-center justify-center active:bg-white/20 select-none"
        style={{ width: 'var(--control-size)', height: 'var(--control-size)', touchAction: 'manipulation' }}>
        <Icon size="45%" strokeWidth={2.5} />
      </button>
    );
  };

  return (
    <section className="mobile-direction-controls mt-4 flex flex-col items-center gap-3 w-full"
      style={{ '--control-size': `${preferences.size}px` } as React.CSSProperties} aria-label="Mobile game controls">
      <button type="button" className="flex items-center gap-2 text-sm text-[#94a3b8] px-3 py-2 glass"
        aria-expanded={showSettings} onClick={() => setShowSettings(v => !v)}>
        <Settings2 size={16} /> Control settings
      </button>
      {showSettings && (
        <div className="glass p-4 w-full max-w-sm flex flex-col gap-3">
          <label className="text-sm">Button size · {preferences.size}px
            <input className="block w-full mt-2 accent-[#6C63FF]" type="range" min="48" max="96" step="4"
              value={preferences.size} onChange={e => update({ ...preferences, size: Number(e.target.value) })} />
          </label>
          <label className="text-sm">Layout
            <select className="block w-full mt-2 p-2 rounded-lg bg-[#202a40]" value={preferences.layout}
              onChange={e => update({ ...preferences, layout: e.target.value as Layout })}>
              <option value="cross">Cross</option>
              <option value="twoRows">Two rows</option>
              <option value="horizontal">Horizontal</option>
            </select>
          </label>
          <button type="button" className="text-sm text-[#94a3b8]" onClick={() => update(defaults)}>Reset defaults</button>
        </div>
      )}
      {preferences.layout === 'cross' && <>
        {button('up')}
        <div className="flex justify-center gap-2">{button('left')}{button('down')}{button('right')}</div>
      </>}
      {preferences.layout === 'twoRows' && <>
        <div className="flex justify-center gap-2">{button('up')}{button('down')}</div>
        <div className="flex justify-center gap-2">{button('left')}{button('right')}</div>
      </>}
      {preferences.layout === 'horizontal' && <div className="flex flex-wrap justify-center gap-2">
        {button('left')}{button('up')}{button('down')}{button('right')}
      </div>}
    </section>
  );
}
