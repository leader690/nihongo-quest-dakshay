import { useEffect, useState } from "react";
import { QButton } from "@/components/QButton";

/** Downloads the unreadable save that was set aside, if there is one. */
export function RecoveryButton() {
  const [raw, setRaw] = useState<string | null>(null);
  useEffect(() => {
    try {
      setRaw(window.localStorage.getItem("nihongo-quest:recovery:corrupt-save-v1"));
    } catch {
      setRaw(null);
    }
  }, []);
  if (!raw) return null;
  const download = () => {
    const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "nihongo-quest-unreadable-save.json";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <QButton variant="outline" onClick={download}>
      Export unreadable save
    </QButton>
  );
}
