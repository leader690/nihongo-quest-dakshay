import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { Card } from "@/components/PageHeader";
import { QButton } from "@/components/QButton";
import { getReminderPreferences, saveReminderPreferences } from "@/lib/daily-reminder";
import { toast } from "sonner";

export function DailyReminderCard() {
  const [prefs, setPrefs] = useState(getReminderPreferences);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission,
  );

  useEffect(() => {
    if (typeof Notification !== "undefined") setPermission(Notification.permission);
  }, []);

  const update = (next: typeof prefs) => {
    setPrefs(next);
    saveReminderPreferences(next);
  };

  const enable = async () => {
    if (typeof Notification === "undefined") {
      toast.error("Notifications aren't supported by this browser.");
      return;
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") {
      update({ ...prefs, enabled: true });
      toast.success("Daily streak reminder enabled.");
      try {
        const registration = await navigator.serviceWorker?.getRegistration("/");
        if (registration?.showNotification) {
          await registration.showNotification("Nihongo Quest reminders are on 🇯🇵", {
            body: "We'll remind you at your chosen time while the app is open.",
            icon: "/favicon.svg",
            tag: "nihongo-reminder-test",
          });
        }
      } catch {
        // Permission was granted; the browser may still suppress the test notification.
      }
    } else {
      update({ ...prefs, enabled: false });
      toast.error("Allow notifications in your browser settings to enable reminders.");
    }
  };

  return (
    <Card>
      <div className="flex items-center gap-2">
        {prefs.enabled ? <Bell className="size-5 text-primary" aria-hidden /> : <BellOff className="size-5 text-muted-foreground" aria-hidden />}
        <h2 className="text-xl font-semibold">Daily streak reminder</h2>
      </div>
      <p className="pb-2 text-sm font-semibold text-muted-foreground">
        Get a gentle nudge if you haven't reached today's XP goal.
      </p>
      <label htmlFor="streak-reminder-time" className="text-sm font-bold">Reminder time</label>
      <input
        id="streak-reminder-time"
        type="time"
        value={prefs.time}
        onChange={(event) => update({ ...prefs, time: event.target.value })}
        className="h-12 w-full rounded-xl border-2 border-input bg-background px-3 text-base font-semibold"
      />
      {permission === "granted" ? (
        <QButton block variant={prefs.enabled ? "soft" : "primary"} onClick={() => update({ ...prefs, enabled: !prefs.enabled })}>
          {prefs.enabled ? "Turn reminders off" : "Turn reminders on"}
        </QButton>
      ) : (
        <QButton block onClick={() => void enable()}>
          <Bell aria-hidden /> Allow notifications
        </QButton>
      )}
      {permission === "denied" && (
        <p role="status" className="rounded-xl bg-muted p-3 text-xs font-semibold text-muted-foreground">
          Notifications are blocked. Open Android Settings → Apps → Chrome → Notifications and allow them, then return here.
        </p>
      )}
      <p className="text-xs font-semibold text-muted-foreground">
        Important: this free version can notify while Nihongo Quest is open. Android may pause it in the background. Reliable reminders when the app is fully closed need a push-notification server, which isn't configured.
      </p>
    </Card>
  );
}
