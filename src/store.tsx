import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  Account,
  AppSettings,
  Instance,
  InstalledMod,
  LaunchState,
  Toast,
} from './types';
import { translate, type I18nKey, type Lang } from './i18n';
import { uid } from './api/uuid';
import { defaultLoaderVersion } from './data/versions';
import type { LoaderId } from './types';

const KEY = 'looser.v3';
let launchGen = 0;

interface Persist {
  accounts: Account[];
  activeAccountId: string | null;
  instances: Instance[];
  activeInstanceId: string | null;
  settings: AppSettings;
}

const DEFAULT_SETTINGS: AppSettings = {
  ramMb: 4096,
  javaPath: '',
  gameDir: '.looser',
  language: 'ru',
  closeOnLaunch: false,
  fullscreen: false,
  width: 854,
  height: 480,
  jvmArgs: '-XX:+UseG1GC -XX:+UnlockExperimentalVMOptions',
  curseforgeKey: '',
  theme: 'dark',
  syncTheme: false,
  advancedRendering: true,
  systemWindowFrame: false,
  showQuickplay: true,
  showFilesTab: true,
  showScreenshotsTab: false,
  showScreenshotsSidebar: true,
  showSkinSelector: true,
  quickInstances: 20,
  showJumpIn: true,
  refocusOnClose: false,
  hideRightSidebar: false,
  compactMode: false,
  showPlayTime: true,
  hideNametag: false,
  warnUnknownPacks: true,
  skipWarnings: false,
  discordRpc: true,
  telemetry: false,
  installId: crypto.randomUUID(),
  java25: '',
  java21: '',
  java17: '',
  java8: '',
  envVars: '',
  preLaunchHook: '',
  wrapperHook: '',
  postExitHook: '',
  syncGameSettings: true,
  syncServers: true,
  syncResourcePacks: false,
  syncCommands: true,
  syncHotbars: true,
  keepUnusedGb: 5,
  maxDownloads: 10,
  maxWrites: 10,
  sandbox: false,
};

function seedInstance(): Instance {
  return {
    id: crypto.randomUUID(),
    name: 'Основной',
    version: '1.21.4',
    loader: 'fabric' as LoaderId,
    loaderVersion: '0.16.10',
    mods: [],
    createdAt: Date.now(),
    playTimeMin: 0,
  };
}

function load(): Persist {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) throw new Error('empty');
    const p = JSON.parse(raw) as Persist;
    return {
      accounts: p.accounts ?? [],
      activeAccountId: p.activeAccountId ?? null,
      instances: p.instances ?? [],
      activeInstanceId: p.activeInstanceId ?? null,
      settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
    };
  } catch {
    const inst = seedInstance();
    return {
      accounts: [],
      activeAccountId: null,
      instances: [inst],
      activeInstanceId: inst.id,
      settings: DEFAULT_SETTINGS,
    };
  }
}

interface Store extends Persist {
  hydrated: boolean;
  toasts: Toast[];
  launch: LaunchState;
  t: (key: I18nKey) => string;
  lang: Lang;
  activeAccount: Account | null;
  activeInstance: Instance | null;
  addAccount: (a: Omit<Account, 'id' | 'createdAt'>) => Account;
  removeAccount: (id: string) => void;
  setActiveAccount: (id: string) => void;
  addInstance: (i: Omit<Instance, 'id' | 'createdAt' | 'mods' | 'playTimeMin'>) => Instance;
  updateInstance: (id: string, patch: Partial<Instance>) => void;
  removeInstance: (id: string) => void;
  setActiveInstance: (id: string) => void;
  addMod: (instanceId: string, mod: InstalledMod) => void;
  toggleMod: (instanceId: string, modId: string) => void;
  removeMod: (instanceId: string, modId: string) => void;
  patchSettings: (patch: Partial<AppSettings>) => void;
  toast: (text: string, type?: Toast['type']) => void;
  startLaunch: (instanceId: string) => void;
  cancelLaunch: () => void;
  accountOpen: boolean;
  openAccount: () => void;
  closeAccount: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const init = useMemo(() => load(), []);
  const [accounts, setAccounts] = useState(init.accounts);
  const [activeAccountId, setActiveAccountId] = useState(init.activeAccountId);
  const [instances, setInstances] = useState(init.instances);
  const [activeInstanceId, setActiveInstanceId] = useState(init.activeInstanceId);
  const [settings, setSettings] = useState(init.settings);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [launch, setLaunch] = useState<LaunchState>({
    active: false,
    instanceId: null,
    progress: 0,
    stage: '',
    logs: [],
  });
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHydrated(true), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const data: Persist = {
      accounts,
      activeAccountId,
      instances,
      activeInstanceId,
      settings,
    };
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [accounts, activeAccountId, instances, activeInstanceId, settings]);

  const lang = settings.language;
  const t = useCallback((key: I18nKey) => translate(lang, key), [lang]);

  const toast = useCallback((text: string, type: Toast['type'] = 'info') => {
    const id = uid();
    setToasts((s) => [...s, { id, text, type }]);
    setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 2800);
  }, []);

  const addAccount: Store['addAccount'] = (a) => {
    const acc: Account = { ...a, id: uid(), createdAt: Date.now() };
    setAccounts((s) => [...s, acc]);
    setActiveAccountId(acc.id);
    return acc;
  };

  const removeAccount: Store['removeAccount'] = (id) => {
    setAccounts((s) => s.filter((a) => a.id !== id));
    setActiveAccountId((cur) => {
      if (cur !== id) return cur;
      const rest = accounts.filter((a) => a.id !== id);
      return rest[0]?.id ?? null;
    });
  };

  const addInstance: Store['addInstance'] = (i) => {
    const inst: Instance = {
      ...i,
      id: uid(),
      createdAt: Date.now(),
      mods: [],
      playTimeMin: 0,
      loaderVersion: i.loaderVersion || defaultLoaderVersion(i.loader, i.version),
    };
    setInstances((s) => [...s, inst]);
    setActiveInstanceId(inst.id);
    return inst;
  };

  const updateInstance: Store['updateInstance'] = (id, patch) => {
    setInstances((s) => s.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  };

  const removeInstance: Store['removeInstance'] = (id) => {
    setInstances((s) => s.filter((i) => i.id !== id));
    setActiveInstanceId((cur) => {
      if (cur !== id) return cur;
      const rest = instances.filter((i) => i.id !== id);
      return rest[0]?.id ?? null;
    });
  };

  const addMod: Store['addMod'] = (instanceId, mod) => {
    setInstances((s) =>
      s.map((i) => {
        if (i.id !== instanceId) return i;
        if (i.mods.some((m) => m.id === mod.id || m.fileName === mod.fileName)) return i;
        return { ...i, mods: [...i.mods, mod] };
      }),
    );
  };

  const toggleMod: Store['toggleMod'] = (instanceId, modId) => {
    setInstances((s) =>
      s.map((i) =>
        i.id !== instanceId
          ? i
          : { ...i, mods: i.mods.map((m) => (m.id === modId ? { ...m, enabled: !m.enabled } : m)) },
      ),
    );
  };

  const removeMod: Store['removeMod'] = (instanceId, modId) => {
    setInstances((s) =>
      s.map((i) => (i.id !== instanceId ? i : { ...i, mods: i.mods.filter((m) => m.id !== modId) })),
    );
  };

  const patchSettings: Store['patchSettings'] = (patch) => {
    setSettings((s) => ({ ...s, ...patch }));
  };

  const cancelLaunch = () => {
    launchGen += 1;
    setLaunch({ active: false, instanceId: null, progress: 0, stage: '', logs: [] });
  };

  const startLaunch: Store['startLaunch'] = (instanceId) => {
    const inst = instances.find((i) => i.id === instanceId);
    const acc = accounts.find((a) => a.id === activeAccountId);
    if (!inst || !acc) return;
    const gen = ++launchGen;

    const steps: { p: number; stage: string; log: string; wait: number }[] = [
      { p: 4, stage: 'java', log: 'Проверка Java…', wait: 400 },
      {
        p: 10,
        stage: 'java',
        log: settings.javaPath ? `Java: ${settings.javaPath}` : 'Java: системная (PATH)',
        wait: 350,
      },
      { p: 16, stage: 'meta', log: `Манифест ${inst.version}`, wait: 500 },
      { p: 28, stage: 'client', log: `Клиент minecraft-${inst.version}.jar`, wait: 700 },
      { p: 42, stage: 'libs', log: 'Библиотеки 18/47', wait: 450 },
      { p: 55, stage: 'libs', log: 'Библиотеки 47/47', wait: 400 },
      { p: 64, stage: 'assets', log: 'Ассеты 1200/4120', wait: 500 },
      { p: 74, stage: 'assets', log: 'Ассеты 4120/4120', wait: 400 },
    ];

    if (inst.loader !== 'vanilla') {
      steps.push({
        p: 82,
        stage: 'loader',
        log: `${inst.loader} ${inst.loaderVersion}`,
        wait: 550,
      });
    }
    const enabled = inst.mods.filter((m) => m.enabled);
    if (enabled.length) {
      steps.push({
        p: 90,
        stage: 'mods',
        log: `Моды ${enabled.length}: ${enabled
          .slice(0, 3)
          .map((m) => m.name)
          .join(', ')}${enabled.length > 3 ? '…' : ''}`,
        wait: 450,
      });
    }
    steps.push({
      p: 96,
      stage: 'auth',
      log:
        acc.type === 'microsoft'
          ? `Сессия Xbox · ${acc.username}`
          : `Офлайн · ${acc.username} · ${acc.uuid.slice(0, 8)}`,
      wait: 400,
    });
    steps.push({
      p: 100,
      stage: 'run',
      log: `java -Xmx${inst.ramMb ?? settings.ramMb}M net.minecraft.client.main.Main`,
      wait: 600,
    });

    setLaunch({
      active: true,
      instanceId,
      progress: 0,
      stage: 'init',
      logs: [
        `[looser] экземпляр «${inst.name}»`,
        `[looser] ${inst.loader} ${inst.version}`,
        `[looser] ${acc.type === 'microsoft' ? 'лицензия' : 'офлайн'} · ${acc.username}`,
      ],
    });

    let accWait = 0;
    steps.forEach((step) => {
      accWait += step.wait;
      window.setTimeout(() => {
        if (gen !== launchGen) return;
        setLaunch((cur) => {
          if (!cur.active) return cur;
          return {
            ...cur,
            progress: step.p,
            stage: step.stage,
            logs: [...cur.logs, `[looser] ${step.log}`],
          };
        });
      }, accWait);
    });

    window.setTimeout(() => {
      if (gen !== launchGen) return;
      setInstances((s) =>
        s.map((i) =>
          i.id === instanceId
            ? { ...i, lastPlayed: Date.now(), playTimeMin: i.playTimeMin + 1 }
            : i,
        ),
      );
    }, accWait + 200);
  };

  const value: Store = {
    hydrated,
    accounts,
    activeAccountId,
    instances,
    activeInstanceId,
    settings,
    toasts,
    launch,
    t,
    lang,
    activeAccount: accounts.find((a) => a.id === activeAccountId) ?? null,
    activeInstance: instances.find((i) => i.id === activeInstanceId) ?? null,
    addAccount,
    removeAccount,
    setActiveAccount: (id) => setActiveAccountId(id),
    addInstance,
    updateInstance,
    removeInstance,
    setActiveInstance: (id) => setActiveInstanceId(id),
    addMod,
    toggleMod,
    removeMod,
    patchSettings,
    toast,
    startLaunch,
    cancelLaunch,
    accountOpen,
    openAccount: () => setAccountOpen(true),
    closeAccount: () => setAccountOpen(false),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('Store');
  return s;
}
