import { Logo } from './Logo';
import { AccountMenu } from './AccountMenu';

export function TitleBar() {
  return (
    <header className="titlebar">
      <Logo size={22} />
      <span className="word">LOOSER</span>
      <span className="ver">0.2.0</span>
      <div className="spacer" />
      <AccountMenu />
      <div className="win-btns">
        <button
          type="button"
          className="win-min"
          title="Свернуть"
          onClick={() => window.looser?.minimize()}
        />
        <button
          type="button"
          className="win-max"
          title="Развернуть"
          onClick={() => window.looser?.maximize()}
        />
        <button
          type="button"
          className="win-close"
          title="Закрыть"
          onClick={() => window.looser?.close()}
        />
      </div>
    </header>
  );
}
