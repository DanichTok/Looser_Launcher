/**
 * Browser Microsoft login, same idea as Modrinth App / Prism:
 * open the official Microsoft window, never ask for a password in the launcher.
 *
 * Client id — публичный id Minecraft Launcher (Xbox Live).
 */
export const MS_AUTH_URL =
  'https://login.live.com/oauth20_authorize.srf?' +
  new URLSearchParams({
    client_id: '00000000402b5328',
    response_type: 'code',
    scope: 'service::user.auth.xboxlive.com::MBI_SSL',
    redirect_uri: 'https://login.live.com/oauth20_desktop.srf',
    display: 'touch',
    prompt: 'select_account',
    locale: 'ru-RU',
  }).toString();

export function openMicrosoftWindow(): Window | null {
  const w = 520;
  const h = 740;
  const left = Math.round(window.screenX + (window.outerWidth - w) / 2);
  const top = Math.round(window.screenY + (window.outerHeight - h) / 2);
  return window.open(
    MS_AUTH_URL,
    'looser-microsoft',
    `popup=yes,width=${w},height=${h},left=${left},top=${top},noopener=no`,
  );
}
