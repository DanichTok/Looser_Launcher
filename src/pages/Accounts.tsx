import { useStore } from '../store';
import { PlayerHead } from '../components/PlayerHead';

export function Accounts() {
  const {
    t,
    accounts,
    activeAccountId,
    setActiveAccount,
    removeAccount,
    toast,
    openAccount,
  } = useStore();

  return (
    <div>
      <div className="section-h" style={{ marginTop: 0 }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>
          {t('navAccounts')}
        </h1>
        <button className="btn primary sm" onClick={openAccount}>
          {t('addAccount')}
        </button>
      </div>
      <p className="page-sub">{t('microsoftNote')}</p>
      {accounts.length === 0 && <div className="empty">{t('noAccounts')}</div>}
      <div className="acc-list">
        {accounts.map((a) => (
          <div key={a.id} className="acc-row">
            <PlayerHead username={a.username} size={40} />
            <div className="grow">
              <h4>
                {a.username}{' '}
                <span className="badge" style={{ marginLeft: 6 }}>
                  {a.type === 'microsoft' ? t('licensed') : t('offlineBadge')}
                </span>
                {a.id === activeAccountId && (
                  <span className="badge solid" style={{ marginLeft: 6 }}>
                    {t('active')}
                  </span>
                )}
              </h4>
              <p>{a.uuid}</p>
            </div>
            {a.id !== activeAccountId && (
              <button className="btn ghost sm" onClick={() => setActiveAccount(a.id)}>
                {t('makeActive')}
              </button>
            )}
            <button
              className="btn danger sm"
              onClick={() => {
                if (!confirm(t('confirmDelete'))) return;
                removeAccount(a.id);
                toast(t('toastDeleted'));
              }}
            >
              {t('delete')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
