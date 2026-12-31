const { BrowserWindow } = require('electron');

const CLIENT_ID = '00000000402b5328';
const REDIRECT = 'https://login.live.com/oauth20_desktop.srf';
const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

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

function err(code, detail) {
  const e = new Error(code);
  e.detail = detail ? String(detail).slice(0, 180) : '';
  return e;
}

async function readJson(res) {
  const text = await res.text();
  try {
    return { status: res.status, json: JSON.parse(text) };
  } catch {
    return { status: res.status, json: { raw: text.slice(0, 120) } };
  }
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
      scope: 'service::user.auth.xboxlive.com::MBI_SSL',
    }),
  });
  const token = await readJson(tokenRes);
  const access = token.json.access_token;
  if (!access) {
    throw err('MSA_TOKEN', token.json.error || token.json.error_description || token.status);
  }

  const tickets = access.startsWith('d=') ? [access] : ['d=' + access, access];
  let xbl = null;
  let xblLast = null;
  for (const RpsTicket of tickets) {
    const xblRes = await fetch('https://user.auth.xboxlive.com/user/authenticate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-xbl-contract-version': '1',
      },
      body: JSON.stringify({
        Properties: {
          AuthMethod: 'RPS',
          SiteName: 'user.auth.xboxlive.com',
          RpsTicket,
        },
        RelyingParty: 'http://auth.xboxlive.com',
        TokenType: 'JWT',
      }),
    });
    xblLast = await readJson(xblRes);
    if (xblLast.json.Token) {
      xbl = xblLast.json;
      break;
    }
  }
  if (!xbl?.Token) {
    throw err('XBL', xblLast?.json?.XErr || xblLast?.json?.Message || xblLast?.status);
  }
  const uhs = xbl.DisplayClaims?.xui?.[0]?.uhs;
  if (!uhs) throw err('XBL', 'no uhs');

  const xstsRes = await fetch('https://xsts.authm.xboxlive.com/xsts/authorize', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'x-xbl-contract-version': '1',
    },
    body: JSON.stringify({
      Properties: { SandboxId: 'RETAIL', UserTokens: [xbl.Token] },
      RelyingParty: 'rp://api.minecraftservices.com/',
      TokenType: 'JWT',
    }),
  });
  const xstsBody = await readJson(xstsRes);
  const xerr = Number(xstsBody.json.XErr || 0);
  if (xerr === 2148916233) throw err('NO_XBOX');
  if (xerr === 2148916238) throw err('CHILD');
  if (!xstsBody.json.Token) throw err('XSTS', xerr || xstsBody.status);

  const mcRes = await fetch('https://api.minecraftservices.com/authentication/login_with_xbox', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      identityToken: `XBL3.0 x=${uhs};${xstsBody.json.Token}`,
      ensureLegacyEnabled: true,
    }),
  });
  const mc = await readJson(mcRes);
  if (!mc.json.access_token) {
    throw err('MC_TOKEN', mc.json.error || mc.json.errorMessage || mc.status);
  }

  const profileRes = await fetch('https://api.minecraftservices.com/minecraft/profile', {
    headers: { Authorization: 'Bearer ' + mc.json.access_token, Accept: 'application/json' },
  });
  if (profileRes.status === 404) throw err('NO_MINECRAFT');
  const profile = await readJson(profileRes);
  if (!profile.json.id || !profile.json.name) {
    throw err('NO_MINECRAFT', profile.status);
  }

  return { name: profile.json.name, uuid: dashUuid(profile.json.id) };
}

function loginMicrosoft(parent) {
  return new Promise((resolve, reject) => {
    const win = new BrowserWindow({
      width: 520,
      height: 760,
      parent: parent || undefined,
      modal: Boolean(parent),
      title: 'Microsoft — Looser',
      autoHideMenuBar: true,
      backgroundColor: '#ffffff',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        partition: 'persist:looser-msa',
      },
    });

    win.webContents.setUserAgent(CHROME_UA);

    let settled = false;
    let gotCode = false;

    const finish = (e, data) => {
      if (settled) return;
      settled = true;
      try {
        win.webContents.session.webRequest.onBeforeRequest(null);
      } catch {
        /* ignore */
      }
      if (!win.isDestroyed()) win.close();
      if (e) {
        e.detail = e.detail || '';
        reject(e);
      } else resolve(data);
    };

    const handleUrl = (raw) => {
      if (!raw || raw.indexOf('oauth20_desktop.srf') === -1) return false;
      let u;
      try {
        u = new URL(raw);
      } catch {
        return false;
      }
      const code = u.searchParams.get('code');
      const hash = raw.includes('#') ? new URLSearchParams(raw.split('#')[1]) : null;
      const hashCode = hash?.get('code');
      const finalCode = code || hashCode;
      if (finalCode) {
        if (gotCode) return true;
        gotCode = true;
        win.hide();
        exchangeCode(finalCode)
          .then((p) => finish(null, p))
          .catch((ex) => finish(ex instanceof Error ? ex : err('UNKNOWN')));
        return true;
      }
      if (u.searchParams.get('error') || u.searchParams.get('removed')) {
        if (!gotCode) finish(err('CANCELLED'));
        return true;
      }
      return false;
    };

    try {
      win.webContents.session.webRequest.onBeforeRequest(
        { urls: ['https://login.live.com/oauth20_desktop.srf*'] },
        (details, callback) => {
          const hit = handleUrl(details.url);
          callback({ cancel: hit });
        },
      );
    } catch {
      /* older electron */
    }

    win.webContents.on('will-redirect', (e, url) => {
      if (handleUrl(url)) e.preventDefault();
    });
    win.webContents.on('will-navigate', (e, url) => {
      if (handleUrl(url)) e.preventDefault();
    });
    win.webContents.on('did-navigate', (_e, url) => handleUrl(url));
    win.webContents.on('did-redirect-navigation', (_e, url) => handleUrl(url));
    win.on('closed', () => {
      if (!gotCode) finish(err('CANCELLED'));
    });
    win.loadURL(AUTH_URL);
  });
}

module.exports = { loginMicrosoft };
