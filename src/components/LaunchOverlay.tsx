import { Logo } from './Logo';
import { useStore } from '../store';
import { useEffect, useRef } from 'react';

export function LaunchOverlay() {
  const { launch, t, cancelLaunch, instances } = useStore();
  const term = useRef<HTMLDivElement>(null);
  const inst = instances.find((i) => i.id === launch.instanceId);

  useEffect(() => {
    term.current?.scrollTo({ top: term.current.scrollHeight });
  }, [launch.logs]);

  if (!launch.active) return null;

  const done = launch.progress >= 100;

  return (
    <div className="launch">
      <div className="login-stripe" />
      <div className="launch-body">
        <Logo size={72} />
        <div>
          <div className="kicker">LOOSER</div>
          <h2>{done ? t('launchDone') : t('launchTitle')}</h2>
          <p className="page-sub" style={{ marginBottom: 0 }}>
            {inst ? `${inst.name} · ${inst.loader} ${inst.version}` : ''}
          </p>
        </div>
        <div className="progress">
          <i style={{ width: `${launch.progress}%` }} />
        </div>
        <div className="term" ref={term}>
          {launch.logs.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
        <p className="note">{t('demoNote')}</p>
        <div>
          <button className="btn ghost" onClick={cancelLaunch}>
            {done ? t('close') : t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}
