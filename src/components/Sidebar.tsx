import { NavLink } from 'react-router-dom';
import { Gamepad2, Puzzle, Boxes, Settings } from 'lucide-react';
import { useStore } from '../store';

export function Sidebar() {
  const { t } = useStore();
  const items = [
    { to: '/', label: t('navGame'), icon: Gamepad2, end: true },
    { to: '/mods', label: t('navMods'), icon: Puzzle },
    { to: '/packs', label: t('navPacks'), icon: Boxes },
    { to: '/settings', label: t('navSettings'), icon: Settings },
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
    </aside>
  );
}
