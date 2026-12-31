function hex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function offlineUuid(username: string): Promise<string> {
  const data = new TextEncoder().encode('OfflinePlayer:' + username);
  const buf = await crypto.subtle.digest('MD5', data);
  const bytes = new Uint8Array(buf);
  bytes[6] = (bytes[6] & 0x0f) | 0x30;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = hex(bytes);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function uid(): string {
  return crypto.randomUUID();
}

export const NICK_RE = /^[A-Za-z0-9_]{3,16}$/;

export function avatarUrl(username: string, size = 64): string {
  return `https://mc-heads.net/avatar/${encodeURIComponent(username)}/${size}`;
}

export function headUrl(username: string): string {
  return `https://mc-heads.net/avatar/${encodeURIComponent(username)}/8`;
}
