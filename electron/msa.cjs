const { BrowserWindow } = require('electron');

const CLIENT_ID = '00000000402b5328';
const REDIRECT = 'https://login.live.com/oauth20_desktop.srf';
const AUTH_URL =
  'https://login.live.com/oauth20_authorize.srf?' +
  new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT,
    scope: 'service::user.auth.xboxlive.com::MBI_SSL',
    prompt: 'select_account',
  }).toString();

function dashUuid(id) {
  const h = String(id).replace(/-/g, '');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

async function exchangeCode(code) {
  const tokenRes = await fetch('https://login.live.com/oauth20_token.srf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      code,
      grant_type: 'authorization_code',
      redirect_uri: REDIRECT,
    }),
  });
  const tokenJson = await tokenRes.json();
  if (!tokenJson.access_token) throw new Error('MSA_TOKEN');

  const xblRes = await fetch('https://user.auth.xboxlive.com/user/authenticate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      Properties: {
        AuthMethod: 'RPS',
        SiteName: 'user.auth.xboxlive.com',
        RpsTicket: 'd=' + tokenJson.access_token,
      },
      RelyingParty: 'http://auth.xboxlive.com',
      TokenType: 'JWT',
    }),
  });
  const xbl = await xblRes.json();
  if (!xbl.Token) throw new Error('XBL');
  const uhs = xbl.DisplayClaims?.xui?.[0]?.uhs;
  if (!uhs) throw new Error('XBL');

  const xstsRes = await fetch('https://xsts.authm.xboxlive.com/xsts/authorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      Properties: { SandboxId: 'RETAIL', UserTokens: [xbl.Token] },
      RelyingParty: 'rp://api.minecraftservices.com/',
      TokenType: 'JWT',
    }),
  });
  const xsts = await xstsRes.json();
  if (xsts.XErr === 2148916233) throw new Error('NO_XBOX');
  if (xsts.XErr === 2148916238) throw new Error('CHILD');
  if (!xsts.Token) throw new Error('XSTS');

  const mcRes = await fetch('https://api.minecraftservices.com/authentication/login_with_xbox', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identityToken: `XBL3.0 x=${uhs};${xsts.Token}` }),
  });
  const mc = await mcRes.json();
  if (!mc.access_token) throw new Error('MC_TOKEN');

  const profileRes = await fetch('https://api.minecraftservices.com/minecraft/profile', {
    headers: { Authorization: 'Bearer ' + mc.access_token },
  });
  if (profileRes.status === 404) throw new Error('NO_MINECRAFT');
  const profile = await profileRes.json();
  if (!profile.id || !profile.name) throw new Error('NO_MINECRAFT');

  return { name: profile.name, uuid: dashUuid(profile.id) };
}

function loginMicrosoft(parent) {
  return new Promise((resolve, reject) => {
    const win = new BrowserWindow({
      width: 508,
      height: 740,
      parent: parent || undefined,
      modal: Boolean(parent),
      title: 'Microsoft — Looser',
      autoHideMenuBar: true,
      backgroundColor: '#ffffff',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
      },
    });

    let done = false;
    const finish = (err, data) => {
      if (done) return;
      done = true;
      if (!win.isDestroyed()) win.close();
      if (err) reject(err);
      else resolve(data);
    };

    const handleUrl = (url) => {
      if (!url || !url.startsWith(REDIRECT)) return false;
      try {
        const u = new URL(url);
        const code = u.searchParams.get('code');
        const error = u.searchParams.get('error');
        if (error || u.searchParams.get('removed')) {
          finish(new Error('CANCELLED'));
          return true;
        }
        if (code) {
          exchangeCode(code)
            .then((p) => finish(null, p))
            .catch((e) => finish(e instanceof Error ? e : new Error('UNKNOWN')));
          return true;
        }
      } catch {
        finish(new Error('UNKNOWN'));
        return true;
      }
      return false;
    };

    win.webContents.on('will-redirect', (e, url) => {
      if (handleUrl(url)) e.preventDefault();
    });
    win.webContents.on('will-navigate', (e, url) => {
      if (handleUrl(url)) e.preventDefault();
    });
    win.webContents.on('did-navigate', (_e, url) => {
      handleUrl(url);
    });
    win.webContents.on('did-redirect-navigation', (_e, url) => {
      handleUrl(url);
    });
    win.on('closed', () => finish(new Error('CANCELLED')));
    win.loadURL(AUTH_URL);
  });
}

module.exports = { loginMicrosoft };
