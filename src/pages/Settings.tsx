import { useState, type ReactNode } from 'react';
import {
  Palette,
  Lightbulb,
  SlidersHorizontal,
  Languages,
  User,
  Shield,
  Cpu,
  AppWindow,
  Terminal,
  RefreshCw,
  HardDrive,
  Wrench,
} from 'lucide-react';
import { useStore } from '../store';
import type { AppSettings, ThemeId } from '../types';

type Tab =
  | 'appearance'
  | 'features'
  | 'behavior'
  | 'language'
  | 'profile'
  | 'privacy'
  | 'java'
  | 'window'
  | 'hooks'
  | 'sync'
  | 'resources'
  | 'trouble';

function Toggle({
  on,
  set,
}: {
  on: boolean;
  set: () => void;
}) {
  return (
    <button className={'switch' + (on ? ' on' : '')} onClick={set} type="button">
      <i />
    </button>
  );
}

function Row({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="set-row">
      <div>
        <div className="set-row-t">{title}</div>
        {hint && <div className="set-row-h">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

export function Settings() {
  const { t, lang, settings: s, patchSettings, toast, openAccount, activeAccount } = useStore();
  const [tab, setTab] = useState<Tab>('appearance');
  const p = (patch: Partial<AppSettings>) => patchSettings(patch);

  const tabs: { id: Tab; label: string; icon: typeof Palette; group: string }[] = [
    { id: 'appearance', label: lang === 'ru' ? 'Внешний вид' : 'Appearance', icon: Palette, group: 'ui' },
    { id: 'features', label: lang === 'ru' ? 'Функции' : 'Features', icon: Lightbulb, group: 'ui' },
    { id: 'behavior', label: lang === 'ru' ? 'Поведение' : 'Behavior', icon: SlidersHorizontal, group: 'ui' },
    { id: 'language', label: t('language'), icon: Languages, group: 'ui' },
    { id: 'profile', label: lang === 'ru' ? 'Профиль' : 'Profile', icon: User, group: 'acc' },
    { id: 'privacy', label: lang === 'ru' ? 'Приватность' : 'Privacy', icon: Shield, group: 'acc' },
    { id: 'java', label: lang === 'ru' ? 'Java и память' : 'Java and memory', icon: Cpu, group: 'inst' },
    { id: 'window', label: lang === 'ru' ? 'Окно' : 'Window', icon: AppWindow, group: 'inst' },
    { id: 'hooks', label: lang === 'ru' ? 'Хуки запуска' : 'Launch hooks', icon: Terminal, group: 'inst' },
    { id: 'sync', label: lang === 'ru' ? 'Синхронизация' : 'Syncing', icon: RefreshCw, group: 'inst' },
    { id: 'resources', label: lang === 'ru' ? 'Ресурсы' : 'Resources', icon: HardDrive, group: 'sys' },
    { id: 'trouble', label: lang === 'ru' ? 'Диагностика' : 'Troubleshooting', icon: Wrench, group: 'sys' },
  ];

  return (
    <div className="settings-shell">
      <aside className="set-nav">
        <div className="set-nav-g">{lang === 'ru' ? 'ИНТЕРФЕЙС' : 'DISPLAY'}</div>
        {tabs
          .filter((x) => x.group === 'ui')
          .map((x) => (
            <button key={x.id} className={'set-nav-i' + (tab === x.id ? ' on' : '')} onClick={() => setTab(x.id)}>
              <x.icon size={15} /> {x.label}
            </button>
          ))}
        <div className="set-nav-g">{lang === 'ru' ? 'АККАУНТ' : 'ACCOUNT'}</div>
        {tabs
          .filter((x) => x.group === 'acc')
          .map((x) => (
            <button key={x.id} className={'set-nav-i' + (tab === x.id ? ' on' : '')} onClick={() => setTab(x.id)}>
              <x.icon size={15} /> {x.label}
            </button>
          ))}
        <div className="set-nav-g">{lang === 'ru' ? 'ЭКЗЕМПЛЯРЫ' : 'INSTANCE DEFAULTS'}</div>
        {tabs
          .filter((x) => x.group === 'inst')
          .map((x) => (
            <button key={x.id} className={'set-nav-i' + (tab === x.id ? ' on' : '')} onClick={() => setTab(x.id)}>
              <x.icon size={15} /> {x.label}
            </button>
          ))}
        <div className="set-nav-g">{lang === 'ru' ? 'СИСТЕМА' : 'SYSTEM'}</div>
        {tabs
          .filter((x) => x.group === 'sys')
          .map((x) => (
            <button key={x.id} className={'set-nav-i' + (tab === x.id ? ' on' : '')} onClick={() => setTab(x.id)}>
              <x.icon size={15} /> {x.label}
            </button>
          ))}
        <p className="note" style={{ marginTop: 16 }}>
          Looser 0.3.0
        </p>
      </aside>
      <div className="set-body">
        {tab === 'appearance' && (
          <>
            <h2>{lang === 'ru' ? 'Тема' : 'Color theme'}</h2>
            <p className="page-sub">{lang === 'ru' ? 'Цвета лаунчера. Стиль Looser — чёрный и белый.' : 'Launcher colors.'}</p>
            <div className="theme-grid">
              {(['dark', 'light', 'oled', 'system'] as ThemeId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  className={'theme-card' + (s.theme === id ? ' on' : '')}
                  onClick={() => p({ theme: id })}
                >
                  <div className={'theme-preview t-' + id} />
                  <span>
                    {id === 'dark' ? (lang === 'ru' ? 'Тёмная' : 'Dark') : ''}
                    {id === 'light' ? (lang === 'ru' ? 'Светлая' : 'Light') : ''}
                    {id === 'oled' ? 'OLED' : ''}
                    {id === 'system' ? (lang === 'ru' ? 'Как в системе' : 'System') : ''}
                  </span>
                </button>
              ))}
            </div>
            <Row title={lang === 'ru' ? 'Синхронизация темы' : 'Sync theme'} hint={lang === 'ru' ? 'Одна тема на всех устройствах.' : 'Same theme everywhere.'}>
              <Toggle on={s.syncTheme} set={() => p({ syncTheme: !s.syncTheme })} />
            </Row>
            <Row title={lang === 'ru' ? 'Продвинутый рендер' : 'Advanced rendering'} hint={lang === 'ru' ? 'Размытие и эффекты.' : 'Blur effects.'}>
              <Toggle on={s.advancedRendering} set={() => p({ advancedRendering: !s.advancedRendering })} />
            </Row>
            <Row title={lang === 'ru' ? 'Системная рамка окна' : 'System window frame'} hint={lang === 'ru' ? 'Кнопки Windows вместо своих. Нужен перезапуск.' : 'OS title bar. Restart required.'}>
              <Toggle on={s.systemWindowFrame} set={() => p({ systemWindowFrame: !s.systemWindowFrame })} />
            </Row>
          </>
        )}

        {tab === 'features' && (
          <>
            <h2>{lang === 'ru' ? 'Функции' : 'Features'}</h2>
            <h3 className="set-h">{lang === 'ru' ? 'Экземпляры' : 'Instances'}</h3>
            <Row title={lang === 'ru' ? 'Вкладка Quickplay' : 'Show Quickplay tab'}>
              <Toggle on={s.showQuickplay} set={() => p({ showQuickplay: !s.showQuickplay })} />
            </Row>
            <Row title={lang === 'ru' ? 'Вкладка файлов' : 'Show Files tab'}>
              <Toggle on={s.showFilesTab} set={() => p({ showFilesTab: !s.showFilesTab })} />
            </Row>
            <Row title={lang === 'ru' ? 'Вкладка скриншотов' : 'Show Screenshots tab'}>
              <Toggle on={s.showScreenshotsTab} set={() => p({ showScreenshotsTab: !s.showScreenshotsTab })} />
            </Row>
            <h3 className="set-h">{lang === 'ru' ? 'Сайдбар' : 'Sidebar'}</h3>
            <Row title={lang === 'ru' ? 'Все скриншоты в сайдбаре' : 'Screenshots in sidebar'}>
              <Toggle on={s.showScreenshotsSidebar} set={() => p({ showScreenshotsSidebar: !s.showScreenshotsSidebar })} />
            </Row>
            <Row title={lang === 'ru' ? 'Выбор скина в сайдбаре' : 'Skin selector in sidebar'}>
              <Toggle on={s.showSkinSelector} set={() => p({ showSkinSelector: !s.showSkinSelector })} />
            </Row>
            <Row title={lang === 'ru' ? 'Быстрые экземпляры' : 'Quick instances'} hint="0–20">
              <div className="set-slider">
                <input
                  className="slider"
                  type="range"
                  min={0}
                  max={20}
                  value={s.quickInstances}
                  onChange={(e) => p({ quickInstances: Number(e.target.value) })}
                />
                <span>{s.quickInstances}</span>
              </div>
            </Row>
            <h3 className="set-h">{lang === 'ru' ? 'Игра' : 'Play page'}</h3>
            <Row title={lang === 'ru' ? 'Блок «Продолжить»' : 'Show Jump in'}>
              <Toggle on={s.showJumpIn} set={() => p({ showJumpIn: !s.showJumpIn })} />
            </Row>
          </>
        )}

        {tab === 'behavior' && (
          <>
            <h2>{lang === 'ru' ? 'Поведение' : 'Behavior'}</h2>
            <h3 className="set-h">{lang === 'ru' ? 'Запуск' : 'Startup'}</h3>
            <Row title={lang === 'ru' ? 'Сворачивать лаунчер' : 'Minimize app'} hint={t('closeOnLaunch')}>
              <Toggle on={s.closeOnLaunch} set={() => p({ closeOnLaunch: !s.closeOnLaunch })} />
            </Row>
            <Row title={lang === 'ru' ? 'Вернуть фокус после игры' : 'Refocus when Minecraft closes'}>
              <Toggle on={s.refocusOnClose} set={() => p({ refocusOnClose: !s.refocusOnClose })} />
            </Row>
            <Row title={lang === 'ru' ? 'Скрыть правую панель' : 'Hide right sidebar'}>
              <Toggle on={s.hideRightSidebar} set={() => p({ hideRightSidebar: !s.hideRightSidebar })} />
            </Row>
            <h3 className="set-h">{lang === 'ru' ? 'Главная' : 'Home'}</h3>
            <Row title={lang === 'ru' ? 'Компактный режим' : 'Compact mode'}>
              <Toggle on={s.compactMode} set={() => p({ compactMode: !s.compactMode })} />
            </Row>
            <Row title={lang === 'ru' ? 'Показывать время в игре' : 'Show play time'}>
              <Toggle on={s.showPlayTime} set={() => p({ showPlayTime: !s.showPlayTime })} />
            </Row>
            <Row title={lang === 'ru' ? 'Скрыть ник над скином' : 'Hide nametag'}>
              <Toggle on={s.hideNametag} set={() => p({ hideNametag: !s.hideNametag })} />
            </Row>
            <h3 className="set-h">{lang === 'ru' ? 'Подтверждения' : 'Confirmations'}</h3>
            <Row title={lang === 'ru' ? 'Предупреждать о чужих сборках' : 'Warn on unknown modpacks'}>
              <Toggle on={s.warnUnknownPacks} set={() => p({ warnUnknownPacks: !s.warnUnknownPacks })} />
            </Row>
            <Row title={lang === 'ru' ? 'Пропускать мелкие предупреждения' : 'Skip non-essential warnings'}>
              <Toggle on={s.skipWarnings} set={() => p({ skipWarnings: !s.skipWarnings })} />
            </Row>
          </>
        )}

        {tab === 'language' && (
          <>
            <h2>{t('language')}</h2>
            <div className="lang-warn">
              {lang === 'ru'
                ? 'Некоторые строки могут остаться на русском/английском, если перевода нет.'
                : 'Some strings may stay in English if a translation is missing.'}
            </div>
            <div className="lang-list">
              <button className={'lang-i' + (s.language === 'ru' ? ' on' : '')} onClick={() => p({ language: 'ru' })}>
                <span>🇷🇺</span> Русский {s.language === 'ru' && '✓'}
              </button>
              <button className={'lang-i' + (s.language === 'en' ? ' on' : '')} onClick={() => p({ language: 'en' })}>
                <span>🇺🇸</span> English (US) {s.language === 'en' && '✓'}
              </button>
            </div>
          </>
        )}

        {tab === 'profile' && (
          <div className="set-empty">
            <User size={48} />
            <h2>{activeAccount ? activeAccount.username : t('notSignedIn')}</h2>
            <p className="page-sub">{t('microsoftNote')}</p>
            <button className="btn primary" onClick={openAccount}>
              {activeAccount ? t('account') : t('enter')}
            </button>
          </div>
        )}

        {tab === 'privacy' && (
          <>
            <h2>{lang === 'ru' ? 'Приватность' : 'Privacy'}</h2>
            <Row title="Discord Rich Presence" hint={lang === 'ru' ? 'Показывать Looser в статусе Discord.' : 'Show Looser as Discord activity.'}>
              <Toggle on={s.discordRpc} set={() => p({ discordRpc: !s.discordRpc })} />
            </Row>
            <Row title={lang === 'ru' ? 'Телеметрия' : 'Telemetry'} hint={lang === 'ru' ? 'Выкл по умолчанию. Ник и почта не собираются.' : 'Off by default.'}>
              <Toggle on={s.telemetry} set={() => p({ telemetry: !s.telemetry })} />
            </Row>
            <div className="field" style={{ marginTop: 16 }}>
              <label>Installation ID</label>
              <input readOnly value={s.installId} />
              <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => p({ installId: crypto.randomUUID() })}>
                {lang === 'ru' ? 'Сбросить ID' : 'Reset installation ID'}
              </button>
            </div>
          </>
        )}

        {tab === 'java' && (
          <>
            <h2>{lang === 'ru' ? 'Java и память' : 'Java and memory'}</h2>
            {[
              ['java25', 'Java 25'],
              ['java21', 'Java 21'],
              ['java17', 'Java 17'],
              ['java8', 'Java 8'],
            ].map(([key, label]) => (
              <div key={key} className="field" style={{ marginBottom: 14 }}>
                <label>{label}</label>
                <input
                  value={(s as unknown as Record<string, string>)[key] ?? ''}
                  placeholder={lang === 'ru' ? 'Не выбрано' : 'No Java selected'}
                  onChange={(e) => p({ [key]: e.target.value } as Partial<AppSettings>)}
                />
              </div>
            ))}
            <div className="field">
              <label>
                {t('ram')} — {s.ramMb} MB
              </label>
              <input
                className="slider"
                type="range"
                min={512}
                max={16384}
                step={256}
                value={s.ramMb}
                onChange={(e) => p({ ramMb: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>{t('jvmArgs')}</label>
              <input value={s.jvmArgs} onChange={(e) => p({ jvmArgs: e.target.value })} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Переменные окружения' : 'Environment variables'}</label>
              <input value={s.envVars} onChange={(e) => p({ envVars: e.target.value })} />
            </div>
          </>
        )}

        {tab === 'window' && (
          <>
            <h2>{lang === 'ru' ? 'Окно игры' : 'Window'}</h2>
            <Row title={t('fullscreen')}>
              <Toggle on={s.fullscreen} set={() => p({ fullscreen: !s.fullscreen })} />
            </Row>
            <div className="row-2" style={{ marginTop: 16 }}>
              <div className="field">
                <label>{lang === 'ru' ? 'Ширина' : 'Width'}</label>
                <input type="number" value={s.width} onChange={(e) => p({ width: Number(e.target.value) })} />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Высота' : 'Height'}</label>
                <input type="number" value={s.height} onChange={(e) => p({ height: Number(e.target.value) })} />
              </div>
            </div>
          </>
        )}

        {tab === 'hooks' && (
          <>
            <h2>{lang === 'ru' ? 'Хуки запуска' : 'Launch hooks'}</h2>
            <div className="field">
              <label>Pre-launch</label>
              <input
                value={s.preLaunchHook}
                placeholder={lang === 'ru' ? 'Команда до запуска' : 'Command before start'}
                onChange={(e) => p({ preLaunchHook: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Wrapper</label>
              <input
                value={s.wrapperHook}
                placeholder={lang === 'ru' ? 'Обёртка процесса' : 'Wrapper command'}
                onChange={(e) => p({ wrapperHook: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Post-exit</label>
              <input
                value={s.postExitHook}
                placeholder={lang === 'ru' ? 'После выхода из игры' : 'After the game closes'}
                onChange={(e) => p({ postExitHook: e.target.value })}
              />
            </div>
            <p className="note">
              $INST_NAME $INST_ID $INST_DIR $INST_MC_DIR $INST_JAVA $INST_JAVA_ARGS
            </p>
          </>
        )}

        {tab === 'sync' && (
          <>
            <h2>{lang === 'ru' ? 'Синхронизация' : 'Syncing'}</h2>
            <Row title={lang === 'ru' ? 'Настройки игры' : 'Game settings'}>
              <Toggle on={s.syncGameSettings} set={() => p({ syncGameSettings: !s.syncGameSettings })} />
            </Row>
            <Row title={lang === 'ru' ? 'Сервера' : 'Multiplayer servers'}>
              <Toggle on={s.syncServers} set={() => p({ syncServers: !s.syncServers })} />
            </Row>
            <Row title={lang === 'ru' ? 'Ресурспаки' : 'Resource packs'}>
              <Toggle on={s.syncResourcePacks} set={() => p({ syncResourcePacks: !s.syncResourcePacks })} />
            </Row>
            <Row title={lang === 'ru' ? 'История команд' : 'Command history'}>
              <Toggle on={s.syncCommands} set={() => p({ syncCommands: !s.syncCommands })} />
            </Row>
            <Row title={lang === 'ru' ? 'Хотбары креатива' : 'Creative hotbars'}>
              <Toggle on={s.syncHotbars} set={() => p({ syncHotbars: !s.syncHotbars })} />
            </Row>
          </>
        )}

        {tab === 'resources' && (
          <>
            <h2>{lang === 'ru' ? 'Ресурсы' : 'Resources'}</h2>
            <div className="field">
              <label>{t('gameDir')}</label>
              <input value={s.gameDir} onChange={(e) => p({ gameDir: e.target.value })} />
            </div>
            <div className="field">
              <label>
                {lang === 'ru' ? 'Хранить неиспользуемое' : 'Keep unused downloads'} — {s.keepUnusedGb} GiB
              </label>
              <input
                className="slider"
                type="range"
                min={0}
                max={50}
                value={s.keepUnusedGb}
                onChange={(e) => p({ keepUnusedGb: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>
                {lang === 'ru' ? 'Параллельные загрузки' : 'Concurrent downloads'} — {s.maxDownloads}
              </label>
              <input
                className="slider"
                type="range"
                min={1}
                max={10}
                value={s.maxDownloads}
                onChange={(e) => p({ maxDownloads: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label>
                {lang === 'ru' ? 'Параллельная запись' : 'Concurrent writes'} — {s.maxWrites}
              </label>
              <input
                className="slider"
                type="range"
                min={1}
                max={50}
                value={s.maxWrites}
                onChange={(e) => p({ maxWrites: Number(e.target.value) })}
              />
            </div>
          </>
        )}

        {tab === 'trouble' && (
          <>
            <h2>{lang === 'ru' ? 'Диагностика' : 'Troubleshooting'}</h2>
            <button
              className="btn ghost"
              onClick={() => {
                localStorage.removeItem('looser.v3');
                toast(t('toastSaved'), 'ok');
              }}
            >
              {lang === 'ru' ? 'Очистить кэш' : 'Clear cache'}
            </button>
            <button
              className="btn ghost"
              style={{ marginLeft: 8 }}
              onClick={() => {
                const blob = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'looser-debug.json';
                a.click();
              }}
            >
              {lang === 'ru' ? 'Экспорт отладки' : 'Export debug info'}
            </button>
            <p className="note" style={{ marginTop: 16 }}>
              {t('cfKeyHint')}
            </p>
            <div className="field">
              <label>{t('cfKey')}</label>
              <input value={s.curseforgeKey} onChange={(e) => p({ curseforgeKey: e.target.value })} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
