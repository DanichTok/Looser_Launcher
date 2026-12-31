import { useEffect, useState } from 'react';
import { Logo } from './Logo';
import { AccountMenu } from './AccountMenu';

export function TitleBar() {
  const [maxed, setMaxed] = useState(false);

  useEffect(() => {
    const api = window.looser;
    if (!api?.isMaximized) return;
    api.isMaximized().then(setMaxed);
    api.onMaximizeChange?.(setMaxed);
  }, []);

  return (
    <header className="titlebar">
      <Logo size={22} />
      <span className="word">LOOSER</span>
      <span className="ver">0.3.0</span>
      <div className="spacer" />
      <AccountMenu />
      <div className="win-btns">
        <button type="button" className="win-min" title="Свернуть" onClick={() => window.looser?.minimize()}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
            <path d="M2 6h8" stroke="currentColor" strokeWidth="1.2" fill="none" />
          </svg>
        </button>
        <button
          type="button"
          className="win-max"
          title={maxed ? 'Оконный режим' : 'На весь экран'}
          onClick={() => window.looser?.maximize()}
        >
          {maxed ? (
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
              <rect x="3.2" y="1.6" width="6.2" height="6.2" fill="none" stroke="currentColor" strokeWidth="1.1" />
              <rect x="1.6" y="3.4" width="6.2" height="6.2" fill="var(--bg)" stroke="currentColor" strokeWidth="1.1" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
              <rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          )}
        </button>
        <button type="button" className="win-close" title="Закрыть" onClick={() => window.looser?.close()}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
            <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
    </header>
  );
}
