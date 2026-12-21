import { kanaLesson, type UnitDraft } from "./helpers";

/** Kana-first course: recognition, listening, reading and recall before relying on Latin letters. */
export const HIRAGANA_UNITS: UnitDraft[] = [
  {
    id: "kana-hira",
    stage: 1,
    title: "Hiragana Trail",
    jp: "ひらがな",
    description: "Learn the Japanese sound alphabet, one small group at a time.",
    lessons: [
      kanaLesson({
        title: "Vowels",
        jp: "あいうえお",
        kana: "あ=a い=i う=u え=e お=o",
        words: [
          ["あお", "blue"],
          ["いえ", "house"],
          ["うえ", "above"],
          ["あい", "love"],
        ],
        tip: "Hiragana is used for native Japanese words and grammar. Learn the shape and sound together.",
      }),
      kanaLesson({
        title: "K and S sounds",
        jp: "かさた行",
        kana: "か=ka き=ki く=ku け=ke こ=ko さ=sa し=shi す=su せ=se そ=so",
        words: [
          ["かさ", "umbrella"],
          ["すし", "sushi"],
          ["そこ", "there"],
          ["あさ", "morning"],
        ],
      }),
      kanaLesson({
        title: "T and N sounds",
        jp: "たな行",
        kana: "た=ta ち=chi つ=tsu て=te と=to な=na に=ni ぬ=nu ね=ne の=no",
        words: [
          ["ねこ", "cat"],
          ["いぬ", "dog"],
          ["なつ", "summer"],
          ["たに", "valley"],
        ],
      }),
      kanaLesson({
        title: "H and M sounds",
        jp: "はま行",
        kana: "は=ha ひ=hi ふ=fu へ=he ほ=ho ま=ma み=mi む=mu め=me も=mo",
        words: [
          ["はは", "mother"],
          ["はな", "flower"],
          ["みみ", "ear"],
          ["うみ", "sea"],
        ],
      }),
      kanaLesson({
        title: "Y, R and W sounds",
        jp: "やらわ行",
        kana: "や=ya ゆ=yu よ=yo ら=ra り=ri る=ru れ=re ろ=ro わ=wa を=wo ん=n",
        words: [
          ["やま", "mountain"],
          ["ゆき", "snow"],
          ["よる", "night"],
          ["わたし", "I / me"],
        ],
        tip: "を is usually a particle pronounced ‘o’. ん is a standalone nasal sound.",
      }),
    ],
  },
];

export const KATAKANA_UNITS: UnitDraft[] = [
  {
    id: "kana-kata",
    stage: 2,
    title: "Katakana Harbor",
    jp: "カタカナ",
    description: "Read loanwords, names and sounds written in katakana.",
    lessons: [
      kanaLesson({
        title: "Katakana vowels and K row",
        jp: "アイウエオ・カキクケコ",
        kana: "ア=a イ=i ウ=u エ=e オ=o カ=ka キ=ki ク=ku ケ=ke コ=ko",
        words: [
          ["アイ", "love"],
          ["カキ", "oyster / persimmon"],
          ["ココ", "here"],
          ["アカ", "red"],
        ],
        hira: "あいうえお",
      }),
      kanaLesson({
        title: "S, T and N rows",
        jp: "サタナ行",
        kana: "サ=sa シ=shi ス=su セ=se ソ=so タ=ta チ=chi ツ=tsu テ=te ト=to ナ=na ニ=ni ヌ=nu ネ=ne ノ=no",
        words: [
          ["テスト", "test"],
          ["ナス", "eggplant"],
          ["ツナ", "tuna"],
          ["ソース", "sauce"],
        ],
      }),
      kanaLesson({
        title: "H, M, Y, R and W rows",
        jp: "ハマヤラワ行",
        kana: "ハ=ha ヒ=hi フ=fu ヘ=he ホ=ho マ=ma ミ=mi ム=mu メ=me モ=mo ヤ=ya ユ=yu ヨ=yo ラ=ra リ=ri ル=ru レ=re ロ=ro ワ=wa ヲ=wo ン=n",
        words: [
          ["ホテル", "hotel"],
          ["ラジオ", "radio"],
          ["メモ", "memo"],
          ["ミルク", "milk"],
        ],
        tip: "The small ッ doubles the next consonant; the long-vowel mark ー extends the sound.",
      }),
    ],
  },
];
