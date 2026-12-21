import { goalMetToday } from "@/game/engine";
import type { GameState } from "@/game/engine";

const KEY = "nihongo-quest:daily-reminder:v1";
const DEFAULT_TIME = "19:00";

export interface ReminderPreferences {
  enabled: boolean;
  time: string;
}

export function getReminderPreferences(): ReminderPreferences {
  if (typeof window === "undefined") return { enabled: false, time: DEFAULT_TIME };
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Partial<ReminderPreferences> | null;
    return {
      enabled: value?.enabled === true,
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(value?.time ?? "") ? value!.time! : DEFAULT_TIME,
    };
  } catch {
    return { enabled: false, time: DEFAULT_TIME };
  }
}

export function saveReminderPreferences(value: ReminderPreferences) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Storage may be blocked; the setting remains active for this page session only.
  }
}

let timer: number | undefined;
let lastShownKey = "";

function todayKey(now: Date) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function stopDailyReminder() {
  if (timer !== undefined) window.clearInterval(timer);
  timer = undefined;
}

export function startDailyReminder(getGame: () => GameState) {
  stopDailyReminder();
  const check = async () => {
    const prefs = getReminderPreferences();
    if (!prefs.enabled || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const now = new Date();
    const [hours, minutes] = prefs.time.split(":").map(Number);
    if (now.getHours() !== hours || now.getMinutes() !== minutes) return;
    const key = todayKey(now);
    if (lastShownKey === key || goalMetToday(getGame(), now.getTime())) return;
    lastShownKey = key;
    try {
      const registration = await navigator.serviceWorker?.getRegistration("/");
      if (registration?.showNotification) {
        await registration.showNotification("Your Japanese streak is waiting! 🇯🇵", {
          body: "A quick lesson today keeps your Nihongo Quest streak going.",
          icon: "/favicon.svg",
          badge: "/favicon.svg",
          tag: "nihongo-daily-streak",
          data: { url: "/" },
        });
      } else {
        new Notification("Your Japanese streak is waiting! 🇯🇵", {
          body: "A quick lesson today keeps your Nihongo Quest streak going.",
          icon: "/favicon.svg",
          tag: "nihongo-daily-streak",
        });
      }
    } catch {
      // Permission may be revoked or notifications blocked by the device.
    }
  };
  void check();
  timer = window.setInterval(() => void check(), 15000);
}
