import { ELEMENTARY_UNITS } from "./content/elementary";
import { ADVANCED_UNITS } from "./content/advanced";
import { bank, choice, fill, hear, match, v, type Draft, type UnitDraft } from "./content/helpers";
import { HIRAGANA_UNITS, KATAKANA_UNITS } from "./content/kana";
import type { Exercise, Lesson, Unit } from "./types";

/** The original twelve lessons. Their ids (u1-l1 … u3-l4) are in learners' saved progress. */
const BEGINNER_UNITS: UnitDraft[] = [
  {
    id: "u1",
    stage: 2,
    title: "First Words",
    jp: "はじめの ことば",
    description: "Greet people, introduce yourself and count to ten.",
    lessons: [
      {
        title: "Greetings",
        jp: "あいさつ",
        vocab: [
          v("おはよう ございます", "Good morning (polite)"),
          v("こんにちは", "Hello / Good afternoon"),
          v("こんばんは", "Good evening"),
          v("おやすみなさい", "Good night"),
          v("さようなら", "Goodbye"),
          v("じゃあね", "See you (casual)"),
        ],
        exercises: [
          choice(
            "What does this mean?",
            ["Hello", "Good night", "Goodbye", "Thank you"],
            "こんにちは",
          ),
          match([
            ["おはよう", "Good morning"],
            ["こんばんは", "Good evening"],
            ["さようなら", "Goodbye"],
            ["おやすみなさい", "Good night"],
          ]),
          choice("How do you say “Good evening”?", [
            "こんばんは",
            "こんにちは",
            "おはよう",
            "さようなら",
          ]),
          fill("おはよう ___", "Good morning (polite)", [
            "ございます",
            "なさい",
            "じゃあね",
            "さようなら",
          ]),
          bank("おやすみなさい", ["Good", "night"], ["morning", "Hello", "evening"]),
          bank(
            "Good morning (polite)",
            ["おはよう", "ございます"],
            ["こんばんは", "さようなら", "じゃあね"],
          ),
        ],
      },
      {
        title: "Introductions",
        jp: "じこしょうかい",
        vocab: [
          v("はじめまして", "Nice to meet you"),
          v("わたし", "I / me"),
          v("なまえ", "name"),
          v("です", "am / is / are"),
          v("がくせい", "student"),
          v("せんせい", "teacher"),
          v("よろしく おねがいします", "Pleased to meet you"),
        ],
        exercises: [
          choice(
            "What does this mean?",
            ["Nice to meet you", "Good morning", "Excuse me", "See you"],
            "はじめまして",
          ),
          fill("わたし ___ ケン です", "I am Ken.", ["は", "を", "に", "の"]),
          bank(
            "I am a student.",
            ["わたし", "は", "がくせい", "です"],
            ["せんせい", "を", "なまえ"],
          ),
          match([
            ["わたし", "I"],
            ["なまえ", "name"],
            ["がくせい", "student"],
            ["せんせい", "teacher"],
          ]),
          choice("Which phrase politely ends a self-introduction?", [
            "よろしく おねがいします",
            "おやすみなさい",
            "さようなら",
            "こんばんは",
          ]),
          bank(
            "わたし の なまえ は ユキ です",
            ["My", "name", "is", "Yuki"],
            ["I", "student", "your"],
          ),
        ],
      },
      {
        title: "Numbers 1–10",
        jp: "かず",
        vocab: [
          v("いち", "1"),
          v("に", "2"),
          v("さん", "3"),
          v("よん", "4"),
          v("ご", "5"),
          v("ろく", "6"),
          v("なな", "7"),
          v("はち", "8"),
          v("きゅう", "9"),
          v("じゅう", "10"),
        ],
        exercises: [
          match([
            ["いち", "1"],
            ["に", "2"],
            ["さん", "3"],
            ["よん", "4"],
            ["ご", "5"],
          ]),
          choice("Which number is this?", ["7", "6", "8", "9"], "なな"),
          choice("How do you say “10”?", ["じゅう", "きゅう", "ろく", "はち"]),
          fill("いち、 に、 ___、 よん", "1, 2, 3, 4", ["さん", "ご", "ろく", "なな"]),
          match([
            ["ろく", "6"],
            ["なな", "7"],
            ["はち", "8"],
            ["きゅう", "9"],
            ["じゅう", "10"],
          ]),
          bank("Eight, nine, ten", ["はち", "きゅう", "じゅう"], ["いち", "ろく", "さん"]),
        ],
      },
      {
        title: "Polite Words",
        jp: "ていねいな ことば",
        vocab: [
          v("ありがとう ございます", "Thank you (polite)"),
          v("どういたしまして", "You're welcome"),
          v("すみません", "Excuse me / Sorry"),
          v("ごめんなさい", "I'm sorry"),
          v("はい", "Yes"),
          v("いいえ", "No"),
          v("おねがいします", "Please"),
        ],
        exercises: [
          choice(
            "What does this mean?",
            ["Thank you", "Excuse me", "Please", "Good night"],
            "ありがとう",
          ),
          match([
            ["はい", "Yes"],
            ["いいえ", "No"],
            ["すみません", "Excuse me"],
            ["ごめんなさい", "I'm sorry"],
          ]),
          fill("ありがとう ___", "Thank you (polite)", [
            "ございます",
            "おねがいします",
            "なさい",
            "いいえ",
          ]),
          choice("Someone says ありがとう. What do you reply?", [
            "どういたしまして",
            "はじめまして",
            "おやすみなさい",
            "さようなら",
          ]),
          bank(
            "Yes, please.",
            ["はい", "おねがいします"],
            ["いいえ", "すみません", "ごめんなさい"],
          ),
          bank("すみません", ["Excuse", "me"], ["Thank", "you", "Yes"]),
        ],
      },
    ],
  },
  {
    id: "u2",
    stage: 2,
    title: "Everyday Life",
    jp: "まいにちの せいかつ",
    description: "Order food, name things around you, ask questions and talk about family.",
    lessons: [
      {
        title: "Food & Drink",
        jp: "たべもの",
        vocab: [
          v("ごはん", "rice / meal"),
          v("みず", "water"),
          v("おちゃ", "tea"),
          v("すし", "sushi"),
          v("パン", "bread"),
          v("コーヒー", "coffee"),
          v("りんご", "apple"),
          v("おいしい", "delicious"),
          v("ください", "please give me"),
        ],
        exercises: [
          match([
            ["みず", "water"],
            ["おちゃ", "tea"],
            ["ごはん", "rice"],
            ["パン", "bread"],
          ]),
          choice("What does this mean?", ["Delicious", "Expensive", "Hot", "Big"], "おいしい"),
          fill("みず を ___", "Water, please.", ["ください", "です", "ありがとう", "は"]),
          bank("Coffee, please.", ["コーヒー", "を", "ください"], ["おちゃ", "は", "です"]),
          choice("Which one is a fruit?", ["りんご", "パン", "みず", "すし"]),
          bank("すし は おいしい です", ["Sushi", "is", "delicious"], ["Tea", "water", "not"]),
        ],
      },
      {
        title: "Objects",
        jp: "もの",
        vocab: [
          v("これ", "this"),
          v("それ", "that"),
          v("あれ", "that over there"),
          v("ほん", "book"),
          v("ペン", "pen"),
          v("かばん", "bag"),
          v("でんわ", "phone"),
          v("とけい", "clock / watch"),
          v("の", "'s (possessive)"),
        ],
        exercises: [
          choice("What does this mean?", ["This", "That", "Where", "Who"], "これ"),
          match([
            ["ほん", "book"],
            ["ペン", "pen"],
            ["かばん", "bag"],
            ["とけい", "clock"],
          ]),
          fill("これ は ___ です", "This is a book.", ["ほん", "ペン", "みず", "かばん"]),
          bank("That is a pen.", ["それ", "は", "ペン", "です"], ["これ", "を", "ほん"]),
          fill("わたし ___ かばん", "my bag", ["の", "は", "を", "か"]),
          bank("あれ は とけい です", ["That", "over there", "is", "a", "clock"], ["This", "book"]),
        ],
      },
      {
        title: "Questions",
        jp: "しつもん",
        vocab: [
          v("なに / なん", "what"),
          v("どこ", "where"),
          v("だれ", "who"),
          v("いくら", "how much"),
          v("か", "question marker"),
          v("トイレ", "toilet"),
        ],
        exercises: [
          match([
            ["なに", "what"],
            ["どこ", "where"],
            ["だれ", "who"],
            ["いくら", "how much"],
          ]),
          fill("これ は なん です ___", "What is this?", ["か", "は", "の", "を"]),
          choice("How do you ask “Where is the toilet?”", [
            "トイレ は どこ です か",
            "トイレ は なん です か",
            "トイレ は だれ です か",
            "トイレ は いくら です か",
          ]),
          bank("How much is this?", ["これ", "は", "いくら", "です", "か"], ["どこ", "それ", "を"]),
          choice(
            "What does this mean?",
            ["Who is it?", "What is it?", "Where is it?", "How much is it?"],
            "だれ です か",
          ),
          bank("それ は なん です か", ["What", "is", "that"], ["Where", "this", "who"]),
        ],
      },
      {
        title: "Family",
        jp: "かぞく",
        vocab: [
          v("かぞく", "family"),
          v("おかあさん", "mother"),
          v("おとうさん", "father"),
          v("おにいさん", "older brother"),
          v("おねえさん", "older sister"),
          v("おとうと", "younger brother"),
          v("いもうと", "younger sister"),
        ],
        exercises: [
          match([
            ["おかあさん", "mother"],
            ["おとうさん", "father"],
            ["おにいさん", "older brother"],
            ["おねえさん", "older sister"],
          ]),
          choice(
            "What does this mean?",
            ["Younger sister", "Younger brother", "Older sister", "Mother"],
            "いもうと",
          ),
          fill("わたし の ___ です", "This is my family.", ["かぞく", "みず", "ほん", "どこ"]),
          choice("How do you say “younger brother”?", [
            "おとうと",
            "おとうさん",
            "いもうと",
            "おにいさん",
          ]),
          bank(
            "Ken's mother is a teacher.",
            ["ケン", "の", "おかあさん", "は", "せんせい", "です"],
            ["おとうさん", "を", "がくせい"],
          ),
          bank(
            "おとうと は がくせい です",
            ["My", "younger brother", "is", "a", "student"],
            ["sister", "teacher"],
          ),
        ],
      },
    ],
  },
  {
    id: "u3",
    stage: 2,
    title: "Out and About",
    jp: "そとへ いこう",
    description: "Find places, describe your day and build your own sentences.",
    lessons: [
      {
        title: "Places",
        jp: "ばしょ",
        vocab: [
          v("がっこう", "school"),
          v("えき", "station"),
          v("みせ", "shop"),
          v("びょういん", "hospital"),
          v("こうえん", "park"),
          v("うち", "home"),
          v("ここ", "here"),
          v("あそこ", "over there"),
        ],
        exercises: [
          match([
            ["がっこう", "school"],
            ["えき", "station"],
            ["びょういん", "hospital"],
            ["こうえん", "park"],
          ]),
          choice("What does this mean?", ["Shop", "School", "Home", "Station"], "みせ"),
          fill("えき は ___ です か", "Where is the station?", ["どこ", "なに", "だれ", "いくら"]),
          bank(
            "The school is over there.",
            ["がっこう", "は", "あそこ", "です"],
            ["ここ", "えき", "を"],
          ),
          choice("Which word means “home”?", ["うち", "みせ", "えき", "ここ"]),
          bank("ここ は こうえん です", ["This", "is", "a", "park"], ["That", "station", "school"]),
        ],
      },
      {
        title: "Daily Actions",
        jp: "まいにちの こうどう",
        vocab: [
          v("たべます", "eat"),
          v("のみます", "drink"),
          v("いきます", "go"),
          v("みます", "see / watch"),
          v("よみます", "read"),
          v("ねます", "sleep"),
          v("おきます", "wake up"),
          v("テレビ", "TV"),
        ],
        exercises: [
          match([
            ["たべます", "eat"],
            ["のみます", "drink"],
            ["いきます", "go"],
            ["ねます", "sleep"],
          ]),
          choice("What does this mean?", ["Read", "Watch", "Wake up", "Sleep"], "よみます"),
          fill("みず を ___", "I drink water.", ["のみます", "たべます", "よみます", "ねます"]),
          bank(
            "I eat sushi.",
            ["わたし", "は", "すし", "を", "たべます"],
            ["のみます", "に", "ほん"],
          ),
          fill("ほん を ___", "I read a book.", ["よみます", "のみます", "いきます", "おきます"]),
          bank("テレビ を みます", ["I", "watch", "TV"], ["read", "eat", "a book"]),
        ],
      },
      {
        title: "Sentence Patterns",
        jp: "ぶんの かたち",
        vocab: [
          v("は", "topic marker (“as for…”)"),
          v("を", "object marker"),
          v("に", "to (a place)"),
          v("も", "also / too"),
          v("たべません", "do not eat"),
          v("じゃ ありません", "am not / is not"),
        ],
        exercises: [
          fill("がっこう ___ いきます", "I go to school.", ["に", "を", "は", "の"]),
          choice(
            "What does this mean?",
            ["I am not a student.", "I am a student.", "Are you a student?", "I am a teacher."],
            "がくせい じゃ ありません",
          ),
          bank(
            "I do not drink coffee.",
            ["わたし", "は", "コーヒー", "を", "のみません"],
            ["のみます", "に", "おちゃ"],
          ),
          match([
            ["たべます", "eat"],
            ["たべません", "don't eat"],
            ["いきます", "go"],
            ["いきません", "don't go"],
          ]),
          fill("わたし ___ がくせい です", "I am a student too.", ["も", "を", "に", "か"]),
          bank(
            "わたし は えき に いきます",
            ["I", "go", "to", "the station"],
            ["school", "eat", "from"],
          ),
        ],
      },
      {
        title: "Likes & Plans",
        jp: "すきな こと",
        vocab: [
          v("すき", "like"),
          v("きょう", "today"),
          v("あした", "tomorrow"),
          v("まいにち", "every day"),
          v("ともだち", "friend"),
          v("にほんご", "Japanese (language)"),
          v("べんきょう します", "study"),
        ],
        exercises: [
          match([
            ["きょう", "today"],
            ["あした", "tomorrow"],
            ["まいにち", "every day"],
            ["ともだち", "friend"],
          ]),
          choice(
            "What does this mean?",
            ["I like sushi.", "I eat sushi.", "Sushi is delicious.", "This is sushi."],
            "すし が すき です",
          ),
          fill("おちゃ ___ すき です", "I like tea.", ["が", "を", "に", "の"]),
          bank(
            "Tomorrow I go to the park.",
            ["あした", "こうえん", "に", "いきます"],
            ["きょう", "を", "えき"],
          ),
          choice("How do you say “every day”?", ["まいにち", "あした", "きょう", "ともだち"]),
          bank(
            "まいにち にほんご を べんきょう します",
            ["I", "study", "Japanese", "every day"],
            ["tomorrow", "read", "English"],
            [["every day", "I", "study", "Japanese"]],
          ),
        ],
      },
    ],
  },
];

/** Listening exercises added to the original lessons, appended so existing exercise ids keep their content. */
const BEGINNER_LISTENING: [Draft, Draft][] = [
  [
    hear("こんばんは", ["Good evening", "Hello", "Good morning", "Good night"]),
    hear("さようなら", ["さようなら", "おやすみなさい", "おはよう", "こんにちは"]),
  ],
  [
    hear("せんせい", ["teacher", "student", "name", "I"]),
    hear("はじめまして", ["はじめまして", "よろしく", "わたし", "がくせい"]),
  ],
  [hear("きゅう", ["9", "6", "10", "4"]), hear("よん", ["よん", "さん", "なな", "はち"])],
  [
    hear("すみません", ["Excuse me", "Thank you", "You're welcome", "No"]),
    hear("いいえ", ["いいえ", "はい", "いえ", "ええ"]),
  ],
  [
    hear("おちゃ", ["tea", "water", "rice", "bread"]),
    hear("コーヒー", ["コーヒー", "コート", "ケーキ", "おちゃ"]),
  ],
  [
    hear("とけい", ["clock", "bag", "phone", "book"]),
    hear("それ", ["それ", "これ", "あれ", "だれ"]),
  ],
  [
    hear("いくら", ["how much", "where", "who", "what"]),
    hear("どこ です か", ["どこ です か", "だれ です か", "なん です か", "いくら です か"]),
  ],
  [
    hear("おねえさん", ["older sister", "older brother", "mother", "younger sister"]),
    hear("おとうさん", ["おとうさん", "おとうと", "おかあさん", "おにいさん"]),
  ],
  [
    hear("びょういん", ["hospital", "school", "station", "park"]),
    hear("えき", ["えき", "みせ", "うち", "ここ"]),
  ],
  [
    hear("おきます", ["wake up", "sleep", "go", "eat"]),
    hear("のみます", ["のみます", "よみます", "みます", "ねます"]),
  ],
  [
    hear("がっこう に いきます", [
      "I go to school.",
      "I don't go to school.",
      "I am a student.",
      "I eat at school.",
    ]),
    hear("たべません", ["たべません", "たべます", "のみません", "いきません"]),
  ],
  [
    hear("あした", ["tomorrow", "today", "every day", "friend"]),
    hear("にほんご", ["にほんご", "にほん", "えいご", "ともだち"]),
  ],
];

/** Audio-only listening is supported by ChoiceView and FillView, so enable it across the original course. */
const LISTENING_READY = true;

const BEGINNER: UnitDraft[] = BEGINNER_UNITS.map((unit, ui) => ({
  ...unit,
  lessons: unit.lessons.map((lesson, li) => ({
    ...lesson,
    exercises: [
      ...lesson.exercises,
      ...(LISTENING_READY ? (BEGINNER_LISTENING[ui * 4 + li] ?? []) : []),
    ],
  })),
}));

export const STAGES: { number: number; title: string; description: string }[] = [
  { number: 1, title: "Kana foundations", description: "Read and hear every hiragana character." },
  { number: 2, title: "Beginner", description: "First words and phrases, plus katakana." },
  {
    number: 3,
    title: "Elementary",
    description: "Numbers, time, describing things, particles and verbs.",
  },
  {
    number: 4,
    title: "Pre-intermediate",
    description: "First kanji, linking ideas and reading short texts.",
  },
  {
    number: 5,
    title: "Intermediate",
    description: "Natural conversation, intermediate grammar and anime listening.",
  },
  {
    number: 5,
    title: "Intermediate",
    description: "Natural conversation, intermediate grammar and anime listening.",
  },
];

/** Course order. Units can be inserted anywhere; lessons and exercises inside a unit are append-only. */
const [firstWords, everydayLife, outAndAbout] = BEGINNER;
const UNIT_DRAFTS: UnitDraft[] = [
  ...HIRAGANA_UNITS,
  ...(firstWords ? [firstWords] : []),
  ...KATAKANA_UNITS,
  ...(everydayLife ? [everydayLife] : []),
  ...(outAndAbout ? [outAndAbout] : []),
  ...ELEMENTARY_UNITS,
  ...ADVANCED_UNITS,
];

let lessonNumber = 0;
export const UNITS: Unit[] = UNIT_DRAFTS.map((u, ui) => ({
  id: u.id,
  number: ui + 1,
  stage: u.stage,
  title: u.title,
  jp: u.jp,
  description: u.description,
  lessons: u.lessons.map((l, li): Lesson => {
    const lessonId = `${u.id}-l${li + 1}`;
    lessonNumber += 1;
    return {
      id: lessonId,
      unitId: u.id,
      number: lessonNumber,
      title: l.title,
      jp: l.jp,
      vocab: l.vocab,
      exercises: l.exercises.map(
        (d, ei) => ({ ...d, id: `${lessonId}-e${ei + 1}`, lessonId }) as Exercise,
      ),
      ...(l.tip ? { tip: l.tip } : {}),
      ...(l.kana ? { kana: true as const } : {}),
    };
  }),
}));

export const LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);

/** The lesson order from before the course grew; learners who started then keep that path open. */
export const LEGACY_ORDER: string[] = BEGINNER.flatMap((u) =>
  u.lessons.map((_, li) => `${u.id}-l${li + 1}`),
);

const LESSON_BY_ID = new Map(LESSONS.map((l) => [l.id, l]));
const EXERCISE_BY_ID = new Map(LESSONS.flatMap((l) => l.exercises).map((e) => [e.id, e]));

export const getLesson = (id: string): Lesson | undefined => LESSON_BY_ID.get(id);
export const getExercise = (id: string): Exercise | undefined => EXERCISE_BY_ID.get(id);
export const getUnit = (id: string): Unit | undefined => UNITS.find((u) => u.id === id);
