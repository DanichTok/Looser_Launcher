import { NavLink } from 'react-router-dom';
import { Gamepad2, Puzzle, Boxes, Settings, LogIn } from 'lucide-react';
import { useStore } from '../store';
import { PlayerHead } from './PlayerHead';

export function Sidebar() {
  const { t, openAccount, activeAccount } = useStore();
  const items = [
    { to: '/', label: t('navGame'), icon: Gamepad2, end: true },
    { to: '/mods', label: t('navMods'), icon: Puzzle },
    { to: '/packs', label: t('navPacks'), icon: Boxes },
  ];

  return (
    <aside className="sidebar">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
        >
          <it.icon />
          {it.label}
        </NavLink>
      ))}
      <div className="grow" />
      <div className="sidebar-foot">
        <NavLink to="/settings" className={({ isActive }) => 'side-foot-btn' + (isActive ? ' active' : '')}>
          <span className="side-circle">
            <Settings size={16} />
          </span>
          {t('navSettings')}
        </NavLink>
        <button type="button" className="side-foot-btn" onClick={openAccount}>
          <span className="side-circle head">
            {activeAccount ? (
              <PlayerHead username={activeAccount.username} size={28} />
            ) : (
              <LogIn size={16} />
            )}
          </span>
          <span className="grow">
            <span className="side-foot-name">{activeAccount?.username ?? t('enter')}</span>
            <span className="side-foot-sub">
              {activeAccount
                ? activeAccount.type === 'microsoft'
                  ? t('licensed')
                  : t('offlineBadge')
                : t('notSignedIn')}
            </span>
          </span>
        </button>
      </div>
    </aside>
  );
}
