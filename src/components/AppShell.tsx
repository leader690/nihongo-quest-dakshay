import { Link, useLocation } from "@tanstack/react-router";
import { BarChart3, BookOpen, RefreshCw, Settings } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Kumo } from "@/components/Kumo";
import { dueItems } from "@/game/engine";
import { actions, initStore, useGame, useNow } from "@/game/store";
import { initInstallCapture } from "@/lib/install";
import { registerPwa } from "@/lib/pwa";
import { startDailyReminder, stopDailyReminder } from "@/lib/daily-reminder";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Learn", icon: BookOpen },
  { to: "/review", label: "Review", icon: RefreshCw },
  { to: "/stats", label: "Progress", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

let immersiveCount = 0;
const immersiveListeners = new Set<() => void>();
const subscribeImmersive = (l: () => void) => {
  immersiveListeners.add(l);
  return () => {
    immersiveListeners.delete(l);
  };
};

/** Hides the bottom navigation while an exercise session is on screen. */
export function useImmersive(active: boolean) {
  useEffect(() => {
    if (!active) return;
    immersiveCount += 1;
    immersiveListeners.forEach((l) => l());
    return () => {
      immersiveCount -= 1;
      immersiveListeners.forEach((l) => l());
    };
  }, [active]);
}

function BottomNav() {
  const game = useGame();
  const now = useNow(15000);
  const due = dueItems(game, now).length;
  return (
    <nav
      aria-label="Main"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-card/95 pt-2 backdrop-blur-sm"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 px-2">
        {TABS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: true }}
              className="group relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-bold text-muted-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring data-[status=active]:bg-secondary data-[status=active]:text-primary"
            >
              <Icon className="size-6" aria-hidden />
              {label}
              {to === "/review" && due > 0 && (
                <span
                  className="absolute right-4 top-1 min-w-5 rounded-full bg-heart px-1 text-center text-[11px] leading-5 text-primary-foreground"
                  aria-label={`${due} due`}
                >
                  {due}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Splash() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Kumo mood="happy" size={132} float />
      <h1 className="text-3xl font-semibold">Nihongo Quest</h1>
      <p className="text-muted-foreground">Learn beginner Japanese with Kumo the cloud.</p>
    </div>
  );
}

/** Loads saved progress, keeps hearts and streak current, and frames every screen. */
export function AppShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const game = useGame();
  const { pathname } = useLocation();
  const sessionOpen = useSyncExternalStore(
    subscribeImmersive,
    () => immersiveCount > 0,
    () => false,
  );
  const immersive = pathname.startsWith("/lesson") || sessionOpen;

  useEffect(() => {
    initStore();
    setReady(true);
    initInstallCapture();
    void registerPwa();
    const tick = () => actions.sync();
    const id = window.setInterval(tick, 15000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", tick);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    startDailyReminder(() => game);
    return stopDailyReminder;
  }, [ready, game]);

  if (!ready) return <Splash />;

  return (
    <>
      <div className={cn("mx-auto min-h-dvh w-full max-w-md", !immersive && "pb-28")}>
        {children}
      </div>
      {!immersive && <BottomNav />}
      <Toaster position="top-center" />
    </>
  );
}
