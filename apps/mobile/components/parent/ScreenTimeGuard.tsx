import { useEffect, useRef, type ReactNode } from 'react';
import { useChildStore } from '../../stores/childStore';
import { useParentControlStore } from '../../stores/parentControlStore';
import { useScreenTimeStore } from '../../stores/screenTimeStore';
import { useChildModeActions } from '../ChildModeActions';
import { ScreenTimeSoftExit } from './ScreenTimeSoftExit';

const TICK_MS = 10_000;

/** Wraps child mode — tracks screen time and shows soft exit when limit reached */
export function ScreenTimeGuard({ children }: { children: ReactNode }) {
  const { activeChild } = useChildStore();
  const { loadForChild } = useParentControlStore();
  const { startSession, tickSession, endSession, sessionExpired, clearExpired } = useScreenTimeStore();
  const { exitChildMode } = useChildModeActions();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const childIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeChild) return;

    childIdRef.current = activeChild.id;
    let cancelled = false;

    void loadForChild(activeChild.id).then((settings) => {
      if (cancelled || !settings.screenTimeEnabled) return;
      const limit = activeChild.screen_time_limit ?? settings.screenTimeLimitMinutes;
      return startSession(activeChild.id, limit);
    });

    tickSession();
    intervalRef.current = setInterval(() => tickSession(), TICK_MS);

    return () => {
      cancelled = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      const childId = childIdRef.current;
      if (childId) void endSession(childId);
    };
  }, [activeChild?.id]);

  const handleExit = async () => {
    if (activeChild) await endSession(activeChild.id);
    clearExpired();
    exitChildMode();
  };

  if (sessionExpired && activeChild) {
    const mascot = (activeChild.mascot as 'panda' | 'fox' | 'owl' | 'rabbit') ?? 'panda';
    return (
      <ScreenTimeSoftExit
        mascot={mascot}
        childName={activeChild.full_name.split(' ')[0]}
        onExit={handleExit}
      />
    );
  }

  return <>{children}</>;
}
