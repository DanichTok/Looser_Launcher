import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store';
import { NICK_RE, offlineUuid } from '../api/uuid';
import { PlayerHead } from './PlayerHead';

type View = 'home' | 'offline' | 'microsoft';

function MsLogo() {
  return (
    <svg width="14" height="14" viewBox="0 0 21 21" aria-hidden>
      <rect fill="#f25022" x="1" y="1" width="9" height="9" />
      <rect fill="#7fba00" x="11" y="1" width="9" height="9" />
      <rect fill="#00a4ef" x="1" y="11" width="9" height="9" />
      <rect fill="#ffb900" x="11" y="11" width="9" height="9" />
    </svg>
  );
}

export function AccountMenu() {
  const {
    t,
    accounts,
    activeAccount,
    activeAccountId,
    setActiveAccount,
    addAccount,
    removeAccount,
    accountOpen,
    openAccount,
    closeAccount,
    toast,
  } = useStore();

  const [view, setView] = useState<View>('home');
  const [nick, setNick] = useState('');
  const [err, setErr] = useState('');
  const [msError, setMsError] = useState('');
  const [msBusy, setMsBusy] = useState(false);

  useEffect(() => {
    if (!accountOpen) {
      setView('home');
      setErr('');
      setMsError('');
      setMsBusy(false);
    }
  }, [accountOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAccount();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeAccount]);

  const msText = (code: string) => {
    const map: Record<string, string> = {
      CANCELLED: t('msCancelled'),
      NO_XBOX: t('msNoXbox'),
      CHILD: t('msChild'),
      NO_MINECRAFT: t('msNoMinecraft'),
      MSA_TOKEN: t('msTokenFail'),
      XBL: t('msTokenFail'),
      XSTS: t('msTokenFail'),
      MC_TOKEN: t('msTokenFail'),
    };
    return map[code] || t('msTokenFail');
  };

  const startMicrosoft = async () => {
    setMsError('');
    setView('microsoft');
    if (!window.looser?.loginMicrosoft) {
      setMsError(t('msDesktopOnly'));
      return;
    }
    setMsBusy(true);
    try {
      const res = await window.looser.loginMicrosoft();
      if (!res.ok || !res.name || !res.uuid) {
        const base = msText(res.error || 'UNKNOWN');
        setMsError(res.detail ? `${base} (${res.detail})` : base);
        return;
      }
      addAccount({ type: 'microsoft', username: res.name, uuid: res.uuid });
      toast(t('toastAccount'), 'ok');
      closeAccount();
    } catch {
      setMsError(t('msTokenFail'));
    } finally {
      setMsBusy(false);
    }
  };

  const submitOffline = async (e?: FormEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    const n = nick.trim();
    if (!NICK_RE.test(n)) {
      setErr(t('nickInvalid'));
      return;
    }
    setErr('');
    try {
      const uuid = await offlineUuid(n);
      addAccount({ type: 'offline', username: n, uuid });
      toast(t('toastAccount'), 'ok');
      setNick('');
      setView('home');
      closeAccount();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : t('nickInvalid'));
    }
  };

  const previewNick = NICK_RE.test(nick.trim()) ? nick.trim() : null;

  const pop = accountOpen
    ? createPortal(
        <>
          <button type="button" className="acc-backdrop" aria-label={t('close')} onClick={closeAccount} />
          <div
            className="account-pop dock-left"
            role="dialog"
            aria-label={t('account')}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {view === 'home' && (
              <>
                <div className="acc-current">
                  <PlayerHead username={activeAccount?.username} size={48} />
                  <div className="grow">
                    <div className="name">{activeAccount?.username ?? t('guest')}</div>
                    <div className="kind">
                      {activeAccount
                        ? activeAccount.type === 'microsoft'
                          ? t('licensed')
                          : t('offlineBadge')
                        : t('notSignedIn')}
                    </div>
                  </div>
                </div>

                {accounts.length > 0 && (
                  <div className="acc-switch">
                    {accounts.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className={'acc-switch-row' + (a.id === activeAccountId ? ' on' : '')}
                        onClick={() => setActiveAccount(a.id)}
                      >
                        <PlayerHead username={a.username} size={24} />
                        <span className="grow">{a.username}</span>
                        <span className="kind">
                          {a.type === 'microsoft' ? t('licensed') : t('offlineBadge')}
                        </span>
                        <span
                          className="acc-x"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            if (!confirm(t('confirmDelete'))) return;
                            removeAccount(a.id);
                            toast(t('toastDeleted'));
                          }}
                        >
                          ×
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <p className="acc-label">{t('chooseLogin')}</p>
                <button type="button" className="btn primary block acc-ms" onClick={startMicrosoft}>
                  <MsLogo />
                  {t('microsoftBtn')}
                </button>
                <p className="note" style={{ marginTop: 6 }}>
                  {t('msBrowserHint')}
                </p>
                <button type="button" className="btn ghost block" onClick={() => setView('offline')}>
                  {t('offlineBtn')}
                </button>
              </>
            )}

            {view === 'offline' && (
              <form onSubmit={submitOffline}>
                <button type="button" className="acc-back" onClick={() => setView('home')}>
                  ← {t('back')}
                </button>
                <div className="acc-preview">
                  <PlayerHead username={previewNick} size={64} />
                  <p className="note">{t('liveSkin')}</p>
                </div>
                <p className="hint" style={{ color: 'var(--muted)', fontSize: 13 }}>
                  {t('offlineHint')}
                </p>
                <div className="field" style={{ marginTop: 10 }}>
                  <label>{t('nickname')}</label>
                  <input
                    autoFocus
                    value={nick}
                    maxLength={16}
                    placeholder="Steve"
                    onChange={(e) => setNick(e.target.value)}
                  />
                  {err && <span className="err">{err}</span>}
                </div>
                <button type="submit" className="btn primary block" style={{ marginTop: 12 }}>
                  {t('enter')}
                </button>
              </form>
            )}

            {view === 'microsoft' && (
              <>
                <button
                  type="button"
                  className="acc-back"
                  onClick={() => {
                    setView('home');
                    setMsBusy(false);
                  }}
                >
                  ← {t('back')}
                </button>
                <div className="acc-preview">
                  {msBusy && <div className="ms-spin" />}
                  <h4>{msBusy ? t('msWaiting') : t('microsoft')}</h4>
                  <p className="note">{msBusy ? t('msWaitingHint') : t('msBrowserHint')}</p>
                </div>
                {msError && (
                  <p className="err" style={{ margin: '8px 0' }}>
                    {msError}
                  </p>
                )}
                <button type="button" className="btn primary block" onClick={startMicrosoft} disabled={msBusy}>
                  {msBusy ? t('msWaiting') : t('msOpenAgain')}
                </button>
              </>
            )}
          </div>
        </>,
        document.body,
      )
    : null;

  return (
    <div className="account-wrap sidebar-acc">
      <button
        type="button"
        className="side-face-btn"
        onClick={() => (accountOpen ? closeAccount() : openAccount())}
        title={activeAccount?.username ?? t('notSignedIn')}
      >
        <PlayerHead username={activeAccount?.username ?? null} size={40} />
        {activeAccount && (
          <span className="grow">
            <span className="side-foot-name">{activeAccount.username}</span>
            <span className="side-foot-sub">
              {activeAccount.type === 'microsoft' ? t('licensed') : t('offlineBadge')}
            </span>
          </span>
        )}
      </button>
      {pop}
    </div>
  );
}
