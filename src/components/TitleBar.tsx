import { Logo } from './Logo';
import { AccountMenu } from './AccountMenu';

export function TitleBar() {
  return (
    <header className="titlebar">
      <Logo size={22} />
      <span className="word">LOOSER</span>
      <span className="ver">0.1.0</span>
      <div className="spacer" />
      <AccountMenu />
      <div className="win-btns" aria-hidden>
        <button type="button" />
        <button type="button" />
        <button type="button" />
      </div>
    </header>
  );
}
