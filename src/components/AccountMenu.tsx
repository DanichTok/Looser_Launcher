import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { NICK_RE, offlineUuid } from '../api/uuid';
import { MS_AUTH_URL, openMicrosoftWindow } from '../api/microsoft';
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
  const popupRef = useRef<Window | null>(null);
  const pollRef = useRef<number | null>(null);

  useEffect(() => {
    if (!accountOpen) {
      setView('home');
      setErr('');
      setMsError('');
      stopPoll();
    }
  }, [accountOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAccount();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeAccount]);

  const stopPoll = () => {
    if (pollRef.current) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const startMicrosoft = () => {
    setMsError('');
    setView('microsoft');
    if (window.looser?.isElectron) {
      window.looser.openExternal(MS_AUTH_URL);
      return;
    }
    const w = openMicrosoftWindow();
    popupRef.current = w;
    if (!w) {
      setMsError(t('msPopupBlocked'));
      return;
    }
    stopPoll();
    pollRef.current = window.setInterval(() => {
      const pop = popupRef.current;
      if (!pop || pop.closed) {
        stopPoll();
        setMsError(t('msNoProfile'));
      }
    }, 600);
  };

  const submitOffline = async () => {
    const n = nick.trim();
    if (!NICK_RE.test(n)) {
      setErr(t('nickInvalid'));
      return;
    }
    setErr('');
    const uuid = await offlineUuid(n);
    addAccount({ type: 'offline', username: n, uuid });
    toast(t('toastAccount'), 'ok');
    setNick('');
    setView('home');
    closeAccount();
  };

  const previewNick = NICK_RE.test(nick.trim()) ? nick.trim() : null;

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

      {accountOpen && (
        <>
          <button type="button" className="acc-backdrop" aria-label={t('close')} onClick={closeAccount} />
          <div className="account-pop dock-left" role="dialog" aria-label={t('account')}>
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
                          onClick={(e) => {
                            e.stopPropagation();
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
              <>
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
                    onKeyDown={(e) => e.key === 'Enter' && submitOffline()}
                  />
                  {err && <span className="err">{err}</span>}
                </div>
                <button type="button" className="btn primary block" onClick={submitOffline} style={{ marginTop: 12 }}>
                  {t('enter')}
                </button>
              </>
            )}

            {view === 'microsoft' && (
              <>
                <button
                  type="button"
                  className="acc-back"
                  onClick={() => {
                    stopPoll();
                    setView('home');
                  }}
                >
                  ← {t('back')}
                </button>
                <div className="acc-preview">
                  <div className="ms-spin" />
                  <h4>{t('msWaiting')}</h4>
                  <p className="note">{t('msWaitingHint')}</p>
                </div>
                {msError && <p className="err" style={{ margin: '8px 0' }}>{msError}</p>}
                <button type="button" className="btn primary block" onClick={startMicrosoft}>
                  {t('msOpenAgain')}
                </button>
                <a className="btn ghost block" href={MS_AUTH_URL} target="_blank" rel="noreferrer" style={{ marginTop: 8 }}>
                  Microsoft.com
                </a>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
