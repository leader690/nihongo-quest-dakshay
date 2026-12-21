import { RecoveryButton } from "@/components/RecoveryButton";
import { DailyReminderCard } from "@/components/DailyReminderCard";
import { createFileRoute } from "@tanstack/react-router";
import {
  CloudOff,
  Download,
  RotateCcw,
  Smartphone,
  Upload,
  Volume2,
  VolumeX,
  Wifi,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { speakWithNotice } from "@/components/Jp";
import { Card, PageHeader } from "@/components/PageHeader";
import { QButton } from "@/components/QButton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { GOAL_OPTIONS, dateKey, parseBackup, serializeBackup, type GameState } from "@/game/engine";
import { useJapaneseVoices, VOICE_MESSAGES } from "@/game/speech";
import { actions, useGame } from "@/game/store";
import { useInstallPrompt } from "@/lib/install";
import { useOfflineStatus } from "@/lib/pwa";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Nihongo Quest" },
      {
        name: "description",
        content:
          "Set your daily XP goal, choose a Japanese voice and speed, and back up or reset your progress.",
      },
      { property: "og:title", content: "Settings — Nihongo Quest" },
      {
        property: "og:description",
        content:
          "Set your daily XP goal, choose a Japanese voice and speed, and back up or reset your progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

const GOAL_LABELS: Record<number, string> = {
  10: "Casual",
  20: "Regular",
  30: "Serious",
  50: "Intense",
};
const SAMPLE = "こんにちは、 わたし は くも です";
const DEFAULT_VOICE = "__default__";

function SettingsPage() {
  const game = useGame();
  const { settings } = game;
  const voiceInfo = useJapaneseVoices();
  const install = useInstallPrompt();
  const offline = useOfflineStatus();
  const fileInput = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<GameState | null>(null);

  const exportBackup = () => {
    const now = Date.now();
    const blob = new Blob([serializeBackup(game, now)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nihongo-quest-backup-${dateKey(now)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Backup saved to your downloads.");
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const parsed = parseBackup(await file.text());
    if (fileInput.current) fileInput.current.value = "";
    if (!parsed) {
      toast.error("That file isn't a Nihongo Quest backup.");
      return;
    }
    setPendingImport(parsed);
  };

  const voiceUnavailable = voiceInfo.status === "unsupported" || voiceInfo.status === "no-voice";
  const selectedVoice =
    voiceInfo.voices.find((v) => v.voiceURI === settings.voiceURI)?.voiceURI ?? DEFAULT_VOICE;

  return (
    <main>
      <PageHeader title="Settings" subtitle="Make Nihongo Quest yours" />
      <div className="grid gap-4 px-4">
        <Card>
          <h2 className="text-xl font-semibold" id="goal-heading">
            Daily goal
          </h2>
          <p className="pb-3 text-sm font-semibold text-muted-foreground">
            Pick what fits your day. You can change it any time.
          </p>
          <div role="radiogroup" aria-labelledby="goal-heading" className="grid grid-cols-2 gap-3">
            {GOAL_OPTIONS.map((goal) => {
              const active = game.dailyGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={`${goal} XP per day, ${GOAL_LABELS[goal] ?? ""}`}
                  onClick={() => actions.setDailyGoal(goal)}
                  className={cn(
                    "raised min-h-16 cursor-pointer rounded-2xl px-3 py-2 text-left focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    active ? "border-primary bg-secondary" : "border-edge bg-card hover:bg-accent",
                  )}
                >
                  <span className="block font-display text-lg font-semibold">{goal} XP</span>
                  <span className="block text-sm font-semibold text-muted-foreground">
                    {GOAL_LABELS[goal]}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold">Japanese voice</h2>
          <p className="pb-3 text-sm font-semibold text-muted-foreground">
            Words are read aloud by your device — no internet needed.
          </p>

          {voiceUnavailable && (
            <div
              role="status"
              data-testid="voice-unavailable"
              className="mb-4 flex items-start gap-3 rounded-2xl bg-sun-soft p-3 text-sm font-semibold"
            >
              <VolumeX className="mt-0.5 size-5 shrink-0 text-streak" aria-hidden />
              <p>
                {VOICE_MESSAGES[voiceInfo.status === "unsupported" ? "unsupported" : "no-voice"]}
              </p>
            </div>
          )}

          <div className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="voice" className="text-base font-bold">
                Voice
              </Label>
              <Select
                value={selectedVoice}
                disabled={voiceInfo.voices.length === 0}
                onValueChange={(value) =>
                  actions.updateSettings({ voiceURI: value === DEFAULT_VOICE ? null : value })
                }
              >
                <SelectTrigger
                  id="voice"
                  className="h-12 rounded-2xl border-2 text-base font-semibold"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={DEFAULT_VOICE}>
                    {voiceInfo.voices.length === 0
                      ? "No Japanese voice available"
                      : "Device default"}
                  </SelectItem>
                  {voiceInfo.voices.map((voice) => (
                    <SelectItem key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold">Speed</span>
                <span className="font-display font-semibold tabular-nums" data-testid="rate-value">
                  {settings.rate.toFixed(1)}×
                </span>
              </div>
              <Slider
                aria-label="Speaking speed"
                min={0.5}
                max={1.5}
                step={0.1}
                value={[settings.rate]}
                onValueChange={([value]) => {
                  if (value !== undefined)
                    actions.updateSettings({ rate: Math.round(value * 10) / 10 });
                }}
                className="py-3"
              />
              <div className="flex justify-between text-xs font-bold text-muted-foreground">
                <span>Slower</span>
                <span>Faster</span>
              </div>
            </div>

            <QButton variant="soft" block onClick={() => speakWithNotice(SAMPLE, settings)}>
              <Volume2 aria-hidden />
              Play a sample
            </QButton>

            <div className="flex min-h-12 items-center justify-between gap-4">
              <Label htmlFor="auto-speak" className="text-base font-bold">
                Play audio automatically
              </Label>
              <Switch
                id="auto-speak"
                checked={settings.autoSpeak}
                onCheckedChange={(autoSpeak) => actions.updateSettings({ autoSpeak })}
              />
            </div>
            <p className="rounded-2xl bg-secondary p-3 text-sm font-semibold text-muted-foreground">
              Romaji (Latin-letter readings) is hidden by default so you build direct kana
              recognition. You can turn it on temporarily as a learning aid, then switch it off as
              you gain confidence.
            </p>
            <div className="flex min-h-12 items-center justify-between gap-4">
              <Label htmlFor="romaji" className="text-base font-bold">
                Show readings in Latin letters
              </Label>
              <Switch
                id="romaji"
                checked={settings.showRomaji}
                onCheckedChange={(showRomaji) => actions.updateSettings({ showRomaji })}
              />
            </div>
          </div>
        </Card>

        <DailyReminderCard />

        <Card>
          <h2 className="text-xl font-semibold">Play style</h2>
          <p className="pb-2 text-sm font-semibold text-muted-foreground">
            Extras are optional. Turn off anything you'd rather not see.
          </p>
          <div className="flex min-h-12 items-center justify-between gap-4">
            <Label htmlFor="quests" className="text-base font-bold">
              Daily quests
            </Label>
            <Switch
              id="quests"
              checked={settings.quests}
              onCheckedChange={(quests) => actions.updateSettings({ quests })}
            />
          </div>
          <div className="flex min-h-12 items-center justify-between gap-4">
            <Label htmlFor="breaks" className="text-base font-bold">
              Break reminders
            </Label>
            <Switch
              id="breaks"
              checked={settings.breakReminders}
              onCheckedChange={(breakReminders) => actions.updateSettings({ breakReminders })}
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold">Install the app</h2>
          <p className="pb-3 text-sm font-semibold text-muted-foreground">
            {install.installed
              ? "Nihongo Quest is installed on this device and works offline."
              : "Add Nihongo Quest to your home screen to use it like any other app, even offline."}
          </p>
          {!install.installed &&
            (install.available ? (
              <QButton block onClick={() => void install.install()}>
                <Smartphone aria-hidden />
                Install Nihongo Quest
              </QButton>
            ) : (
              <p className="rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground">
                In Chrome, open the browser menu (⋮) and choose “Add to Home screen”. On iPhone, tap
                Share, then “Add to Home Screen”.
              </p>
            ))}
        </Card>

        <Card>
          <h2 className="text-xl font-semibold">Offline use</h2>
          <p
            role="status"
            data-testid="offline-status"
            data-status={offline}
            className={cn(
              "mt-2 flex items-start gap-3 rounded-2xl p-3 text-sm font-semibold",
              offline === "ready" ? "bg-success-soft" : "bg-muted text-muted-foreground",
            )}
          >
            {offline === "ready" ? (
              <Wifi className="mt-0.5 size-5 shrink-0 text-success-deep" aria-hidden />
            ) : (
              <CloudOff className="mt-0.5 size-5 shrink-0" aria-hidden />
            )}
            <span>
              {offline === "ready" &&
                "Ready. Every lesson is saved on this device, so you can learn without internet."}
              {offline === "preparing" &&
                "Saving lessons to this device… keep the app open for a moment while you're online."}
              {offline === "unavailable" &&
                "Not available here. Offline use works in the published app, in a browser that supports it."}
            </span>
          </p>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold">Backup</h2>
          <p className="pb-3 text-sm font-semibold text-muted-foreground">
            Your progress lives only on this device. Save a backup file to move or protect it.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <QButton variant="outline" onClick={exportBackup}>
              <Download aria-hidden />
              Export
            </QButton>
            <RecoveryButton />
            <QButton variant="outline" onClick={() => fileInput.current?.click()}>
              <Upload aria-hidden />
              Import
            </QButton>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-label="Backup file to import"
            data-testid="import-input"
            onChange={(event) => void onFile(event.target.files?.[0])}
          />
        </Card>

        <Card>
          <h2 className="text-xl font-semibold">Start over</h2>
          <p className="pb-3 text-sm font-semibold text-muted-foreground">
            Erase all XP, streaks, lessons and reviews on this device.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <QButton variant="danger" block>
                <RotateCcw aria-hidden />
                Reset progress
              </QButton>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset all progress?</AlertDialogTitle>
                <AlertDialogDescription>
                  This erases your XP, streak, completed lessons, review queue and settings on this
                  device. It can't be undone — export a backup first if you might want it back.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    actions.reset();
                    toast.success("Progress reset. Fresh start!");
                  }}
                >
                  Yes, reset everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Card>

        <p className="pb-2 text-center text-xs font-semibold text-muted-foreground">
          Nihongo Quest · Everything stays on your device.
        </p>
      </div>

      <AlertDialog
        open={pendingImport !== null}
        onOpenChange={(open) => !open && setPendingImport(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your progress?</AlertDialogTitle>
            <AlertDialogDescription>
              The backup has {pendingImport?.xp ?? 0} XP and{" "}
              {Object.keys(pendingImport?.lessons ?? {}).length} completed lessons. It will replace
              everything currently on this device.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingImport) {
                  actions.importState(pendingImport);
                  toast.success("Backup restored.");
                }
                setPendingImport(null);
              }}
            >
              Restore backup
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
