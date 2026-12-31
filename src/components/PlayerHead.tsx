import { useEffect, useState } from 'react';
import { avatarUrl } from '../api/uuid';

/** Классический Стив (светлая кожа, тёмные волосы) — не тянем mc-heads/Steve, там чужой скин. */
const STEVE: string[][] = [
  ['#2a1a10', '#2a1a10', '#3b2416', '#2a1a10', '#2a1a10', '#3b2416', '#2a1a10', '#2a1a10'],
  ['#2a1a10', '#3b2416', '#2a1a10', '#3b2416', '#3b2416', '#2a1a10', '#3b2416', '#2a1a10'],
  ['#e0b184', '#efc49a', '#e0b184', '#efc49a', '#efc49a', '#e0b184', '#efc49a', '#e0b184'],
  ['#efc49a', '#ffffff', '#3b2416', '#efc49a', '#efc49a', '#3b2416', '#ffffff', '#efc49a'],
  ['#e0b184', '#ffffff', '#2a1a10', '#e0b184', '#e0b184', '#2a1a10', '#ffffff', '#e0b184'],
  ['#e0b184', '#efc49a', '#e0b184', '#c48a62', '#c48a62', '#e0b184', '#efc49a', '#e0b184'],
  ['#d4a070', '#e0b184', '#c48a62', '#c48a62', '#c48a62', '#c48a62', '#e0b184', '#d4a070'],
  ['#d4a070', '#c48a62', '#e0b184', '#c48a62', '#c48a62', '#e0b184', '#c48a62', '#d4a070'],
];

export function SteveHead({ size = 32 }: { size?: number }) {
  return (
    <svg
      className="steve-head"
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {STEVE.map((row, y) =>
        row.map((c, x) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={c} />),
      )}
    </svg>
  );
}

export function PlayerHead({
  username,
  size = 32,
}: {
  username?: string | null;
  size?: number;
}) {
  const [ok, setOk] = useState(true);

  useEffect(() => {
    setOk(true);
  }, [username]);

  if (!username || !ok) return <SteveHead size={size} />;

  return (
    <img
      className="player-head"
      src={avatarUrl(username, Math.max(64, size * 2))}
      alt={username}
      width={size}
      height={size}
      onError={() => setOk(false)}
    />
  );
}
