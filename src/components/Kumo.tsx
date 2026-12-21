import { cn } from "@/lib/utils";

export type KumoMood = "happy" | "cheer" | "sad" | "sleepy" | "think";

interface KumoProps {
  mood?: KumoMood;
  size?: number;
  className?: string;
  float?: boolean;
}

/** Kumo (くも, "cloud"): the Nihongo Quest mascot. */
export function Kumo({ mood = "happy", size = 96, className, float = false }: KumoProps) {
  const ink = "var(--foreground)";
  return (
    <svg
      viewBox="0 0 120 100"
      width={size}
      height={(size * 100) / 120}
      role="img"
      aria-label={`Kumo the cloud looking ${mood}`}
      className={cn(float && "animate-float", className)}
    >
      <ellipse cx="60" cy="93" rx="30" ry="4" fill="var(--foreground)" opacity="0.1" />
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round" fill="var(--card)">
        <path d="M30 78c-13 0-22-9-22-20 0-10 7-18 17-20 1-15 13-26 28-26 12 0 22 7 26 17 2-1 5-1 7-1 13 0 23 10 23 23 0 15-11 27-25 27z" />
      </g>
      <path
        d="M32 72c-9 0-16-6-17-14"
        fill="none"
        stroke="var(--sky)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse cx="38" cy="60" rx="7" ry="4.5" fill="var(--heart)" opacity="0.35" />
      <ellipse cx="82" cy="60" rx="7" ry="4.5" fill="var(--heart)" opacity="0.35" />
      <g fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        {mood === "happy" && (
          <>
            <circle cx="46" cy="50" r="3.6" fill={ink} stroke="none" />
            <circle cx="74" cy="50" r="3.6" fill={ink} stroke="none" />
            <path d="M53 59c4 5 10 5 14 0" />
          </>
        )}
        {mood === "cheer" && (
          <>
            <path d="M41 51c2-5 8-5 10 0" />
            <path d="M69 51c2-5 8-5 10 0" />
            <path d="M52 58c2 9 14 9 16 0z" fill="var(--heart)" />
          </>
        )}
        {mood === "sad" && (
          <>
            <circle cx="46" cy="51" r="3.6" fill={ink} stroke="none" />
            <circle cx="74" cy="51" r="3.6" fill={ink} stroke="none" />
            <path d="M40 43l9 3M80 43l-9 3" />
            <path d="M53 64c4-5 10-5 14 0" />
            <path d="M84 54c-2 4-2 7 0 7s2-3 0-7z" fill="var(--primary)" stroke="none" />
          </>
        )}
        {mood === "sleepy" && (
          <>
            <path d="M41 51c3 3 7 3 10 0" />
            <path d="M69 51c3 3 7 3 10 0" />
            <circle cx="60" cy="61" r="3" />
            <path d="M92 22h8l-8 9h8" strokeWidth="2.6" />
          </>
        )}
        {mood === "think" && (
          <>
            <circle cx="46" cy="50" r="3.6" fill={ink} stroke="none" />
            <circle cx="74" cy="50" r="3.6" fill={ink} stroke="none" />
            <path d="M55 61h10" />
            <path d="M68 41l10-3" />
          </>
        )}
      </g>
    </svg>
  );
}
