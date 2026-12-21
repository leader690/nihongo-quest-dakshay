const JP_RE = /[\u3040-\u30ff]/;

export function isJapanese(text: string): boolean {
  return JP_RE.test(text);
}

const BASE: Record<string, string> = {
  あ: "a",
  い: "i",
  う: "u",
  え: "e",
  お: "o",
  か: "ka",
  き: "ki",
  く: "ku",
  け: "ke",
  こ: "ko",
  さ: "sa",
  し: "shi",
  す: "su",
  せ: "se",
  そ: "so",
  た: "ta",
  ち: "chi",
  つ: "tsu",
  て: "te",
  と: "to",
  な: "na",
  に: "ni",
  ぬ: "nu",
  ね: "ne",
  の: "no",
  は: "ha",
  ひ: "hi",
  ふ: "fu",
  へ: "he",
  ほ: "ho",
  ま: "ma",
  み: "mi",
  む: "mu",
  め: "me",
  も: "mo",
  や: "ya",
  ゆ: "yu",
  よ: "yo",
  ら: "ra",
  り: "ri",
  る: "ru",
  れ: "re",
  ろ: "ro",
  わ: "wa",
  を: "o",
  ん: "n",
  が: "ga",
  ぎ: "gi",
  ぐ: "gu",
  げ: "ge",
  ご: "go",
  ざ: "za",
  じ: "ji",
  ず: "zu",
  ぜ: "ze",
  ぞ: "zo",
  だ: "da",
  ぢ: "ji",
  づ: "zu",
  で: "de",
  ど: "do",
  ば: "ba",
  び: "bi",
  ぶ: "bu",
  べ: "be",
  ぼ: "bo",
  ぱ: "pa",
  ぴ: "pi",
  ぷ: "pu",
  ぺ: "pe",
  ぽ: "po",
};

const SMALL: Record<string, string> = { ゃ: "ya", ゅ: "yu", ょ: "yo" };

/** Whole words whose reading differs from their spelling. */
const WORD_OVERRIDES: Record<string, string> = {
  は: "wa",
  へ: "e",
  こんにちは: "konnichiwa",
  こんばんは: "konbanwa",
};

function toHiragana(text: string): string {
  let out = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    out += code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : ch;
  }
  return out;
}

function wordToRomaji(word: string): string {
  const override = WORD_OVERRIDES[word];
  if (override) return override;
  const chars = [...toHiragana(word)];
  let out = "";
  let double = false;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i] ?? "";
    const next = chars[i + 1] ?? "";
    let syl: string;
    if (ch === "っ") {
      double = true;
      continue;
    } else if (ch === "ー") {
      syl = out.slice(-1);
    } else if (ch === "、") {
      syl = ",";
    } else if (ch === "。") {
      syl = ".";
    } else if (BASE[ch] && SMALL[next]) {
      const base = BASE[ch] ?? "";
      const small = SMALL[next] ?? "";
      // きゃ -> kya, しゃ -> sha, じゃ -> ja, ちゃ -> cha
      syl = /(sh|ch|j)i$/.test(base)
        ? base.slice(0, -1) + small.slice(1)
        : base.slice(0, -1) + small;
      i++;
    } else {
      syl = BASE[ch] ?? ch;
    }
    if (double && syl) {
      syl = (syl.startsWith("ch") ? "t" : syl.charAt(0)) + syl;
      double = false;
    }
    out += syl;
  }
  return out;
}

const READINGS: [string, string][] = [
  ["会議", "かいぎ"],
  ["予定", "よてい"],
  ["音楽", "おんがく"],
  ["本当", "ほんとう"],
  ["食", "た"],
  ["聞", "き"],
  ["読", "よ"],
  ["春", "はる"],
  ["花", "はな"],
  ["何", "なに"],
  ["思", "おも"],
  ["言", "い"],
  ["行", "い"],
  ["買", "か"],
];

/** Converts kana (and the kanji listed above) to romaji. Returns "" for unknown kanji. */
export function toRomaji(text: string): string {
  const kana = READINGS.reduce((t, [kanji, reading]) => t.replaceAll(kanji, reading), text);
  if (/[\u4e00-\u9fff]/.test(kana)) return "";
  return kana
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/[\u3041-\u3096\u30a1-\u30fc]+/g, (run) => wordToRomaji(run)))
    .join(" ")
    .replace(/、/g, ",")
    .replace(/。/g, ".")
    .replace(/？/g, "?")
    .replace(/\s+([,.?])/g, "$1");
}
