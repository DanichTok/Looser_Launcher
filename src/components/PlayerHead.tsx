import { useEffect, useState } from 'react';
import { avatarUrl } from '../api/uuid';

const STEVE: string[][] = [
  ['#2c221a', '#2c221a', '#3b2a20', '#2c221a', '#2c221a', '#3b2a20', '#2c221a', '#2c221a'],
  ['#2c221a', '#3b2a20', '#2c221a', '#3b2a20', '#3b2a20', '#2c221a', '#3b2a20', '#2c221a'],
  ['#b57b4a', '#c68654', '#b57b4a', '#c68654', '#c68654', '#b57b4a', '#c68654', '#b57b4a'],
  ['#c68654', '#f4f4f4', '#51351f', '#c68654', '#c68654', '#51351f', '#f4f4f4', '#c68654'],
  ['#b57b4a', '#ffffff', '#3b2215', '#b57b4a', '#b57b4a', '#3b2215', '#ffffff', '#b57b4a'],
  ['#b57b4a', '#c68654', '#b57b4a', '#8a5a3a', '#8a5a3a', '#b57b4a', '#c68654', '#b57b4a'],
  ['#a86b3c', '#b57b4a', '#6b4424', '#6b4424', '#6b4424', '#6b4424', '#b57b4a', '#a86b3c'],
  ['#a86b3c', '#6b4424', '#b57b4a', '#6b4424', '#6b4424', '#b57b4a', '#6b4424', '#a86b3c'],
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
