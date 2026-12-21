import { bank, choice, fill, hear, match, v, type UnitDraft } from "./helpers";

const L = (title:string,jp:string,words:[string,string][],exercises:any[],tip?:string) => ({
 title,jp,vocab:words.map(([a,b])=>v(a,b)),exercises,...(tip?{tip}:{})
});
const U = (id:string,title:string,jp:string,description:string,lessons:any[]):UnitDraft => ({id,stage:3,title,jp,description,lessons});

export const ELEMENTARY_UNITS: UnitDraft[] = [
 U("u4","Numbers & Time","かずとじかん","Count, tell the time and talk about dates.",[
  L("Numbers 11–100","じゅういち〜ひゃく",[["じゅういち","11"],["にじゅう","20"],["さんじゅう","30"],["ごじゅう","50"],["ひゃく","100"]],[
   choice("How do you say 20?",["にじゅう","じゅう","にじゅういち","ひゃく"]),match([["じゅういち","11"],["にじゅう","20"],["さんじゅう","30"],["ひゃく","100"]]),fill("じゅう + に = ___","12",[ "じゅうに","にじゅう","じゅういち","にじゅうに"]),hear("ごじゅう",["50","5","15","100"]),bank("Thirty",["さんじゅう"],["じゅう","ひゃく"]),choice("Which is 100?",["ひゃく","きゅうじゅう","じゅう","ごじゅう"])
  ]),
  L("Days of the week","ようび",[["げつようび","Monday"],["かようび","Tuesday"],["すいようび","Wednesday"],["もくようび","Thursday"],["きんようび","Friday"],["どようび","Saturday"],["にちようび","Sunday"]],[
   match([["げつようび","Monday"],["すいようび","Wednesday"],["きんようび","Friday"],["にちようび","Sunday"]]),choice("Which means Saturday?",["どようび","かようび","もくようび","げつようび"]),fill("げつようび、かようび、___","Monday, Tuesday, Wednesday",["すいようび","もくようび","きんようび","にちようび"]),hear("きんようび",["Friday","Tuesday","Sunday","Thursday"]),bank("Sunday",["にちようび"],["げつようび","すいようび"]),choice("What does ようび mean?",["day of the week","month","hour","year"])
  ]),
  L("Clock & Daily Time","じかん",[["いま","now"],["なんじ","what time"],["いちじ","one o'clock"],["はん","half"],["ごぜん","a.m."],["ごご","p.m."]],[
   choice("How do you ask “What time is it?”",["いま なんじ です か","いま どこ です か","なんじ は だれ です か","ごご は なんにち"]),fill("いちじ ___","one thirty",["はん","じ","にち","ようび"]),match([["ごぜん","a.m."],["ごご","p.m."],["いま","now"],["はん","half"]]),hear("ごご さんじ",["3 p.m.","3 a.m.","half past 3","4 p.m."]),bank("It is 2 o'clock.",["にじ","です"],["いちじ","はん"]),choice("What does いま mean?",["now","later","tomorrow","yesterday"])
  ]),
  L("Dates & Months","ひづけ",[["いちがつ","January"],["にがつ","February"],["さんがつ","March"],["よっか","fourth day"],["いつ","when"],["なんにち","what date"]],[
   match([["いちがつ","January"],["にがつ","February"],["さんがつ","March"],["なんにち","what date"]]),choice("How do you say January?",["いちがつ","いちにち","いちじ","いちねん"]),fill("きょう は なん ___ です か","What is today's date?",["にち","じ","ようび","がつ"]),hear("にがつ",["February","January","March","April"]),bank("When is it?",["いつ","です","か"],["どこ","だれ"]),choice("What does きょう mean?",["today","tomorrow","yesterday","now"])
  ])
 ]),
 U("u5","People & Descriptions","ひととようす","Describe people and places with simple adjectives.",[
  L("People & Jobs","ひと",[["ともだち","friend"],["かいしゃいん","office worker"],["いしゃ","doctor"],["せんせい","teacher"],["ひと","person"],["だれ","who"]],[
   match([["ともだち","friend"],["いしゃ","doctor"],["せんせい","teacher"],["ひと","person"]]),choice("What does だれ mean?",["who","where","what","when"]),fill("わたし は ___ です","I am a teacher.",["せんせい","いしゃ","ともだち","ひと"]),hear("いしゃ",["doctor","teacher","friend","student"]),bank("My friend",["わたし","の","ともだち"],["あなた","は"]),choice("Which word means office worker?",["かいしゃいん","せんせい","いしゃ","がくせい"])
  ]),
  L("い-adjectives","いけいようし",[["おおきい","big"],["ちいさい","small"],["あたらしい","new"],["ふるい","old"],["たかい","expensive / tall"],["やすい","cheap"]],[
   match([["おおきい","big"],["ちいさい","small"],["あたらしい","new"],["ふるい","old"]]),choice("What does やすい mean?",["cheap","expensive","new","small"]),fill("この ほん は ___ です","This book is expensive.",["たかい","やすい","ちいさい","ふるい"]),hear("おおきい",["big","small","old","new"]),bank("The bag is small.",["かばん","は","ちいさい","です"],["おおきい","を"]),choice("Which is an い-adjective?",["あたらしい","しずか","きれい","すき"])
  ]),
  L("な-adjectives","なけいようし",[["しずか","quiet"],["げんき","well / energetic"],["きれい","pretty / clean"],["ゆうめい","famous"],["べんり","convenient"],["まち","town"]],[
   match([["しずか","quiet"],["げんき","well"],["きれい","pretty / clean"],["ゆうめい","famous"]]),choice("What does べんり mean?",["convenient","famous","quiet","busy"]),fill("この まち は ___ です","This town is quiet.",["しずか","せんせい","みず","どこ"]),hear("きれい",["pretty / clean","quiet","famous","energetic"]),bank("A famous town",["ゆうめい","な","まち"],["しずか","を"]),choice("Which word means town?",["まち","ひと","いえ","みず"])
  ]),
  L("Likes & Dislikes","すきときらい",[["すき","like"],["きらい","dislike"],["だいすき","love / really like"],["あまり","not very"],["スポーツ","sports"],["おんがく","music"]],[
   fill("おんがく ___ すき です","I like music.",["が","を","に","で"]),choice("What does きらい mean?",["dislike","like","very like","not very"]),match([["すき","like"],["きらい","dislike"],["あまり","not very"],["だいすき","really like"]]),hear("スポーツ",["sports","music","movie","book"]),bank("I really like music.",["おんがく","が","だいすき","です"],["きらい","を"]),choice("Which phrase means “not very”?",["あまり","だいすき","すき","きらい"])
  ])
 ]),
 U("u6","Grammar & Conversation","ぶんぽうとかいわ","Use particles, past tense and polite everyday conversations.",[
  L("Particles は・が・を・に・で","じょし",[["は","topic marker"],["が","subject / focus marker"],["を","object marker"],["に","time / destination"],["で","place of action"],["へ","direction"]],[
   choice("Which particle marks the direct object?",["を","は","に","で"]),fill("としょかん ___ べんきょう します","I study at the library.",["で","に","を","は"]),match([["は","topic"],["を","object"],["に","destination / time"],["で","place of action"]]),hear("がっこう に いきます",["go to school","study at school","eat at school","leave school"]),bank("I go to Tokyo.",["とうきょう","に","いきます"],["で","を"]),choice("Which particle often marks where an action happens?",["で","に","を","は"])
  ],"Particles show the job each word does. Learn common patterns rather than translating each particle as one fixed English word."),
  L("Past Tense","かこ",[["きのう","yesterday"],["いきました","went"],["たべました","ate"],["のみました","drank"],["みました","saw"],["しました","did"]],[
   match([["きのう","yesterday"],["いきました","went"],["たべました","ate"],["のみました","drank"]]),choice("What is the past form of いきます?",["いきました","いきません","いきたい","いきます"]),fill("きのう すし を ___","I ate sushi yesterday.",["たべました","たべます","のみました","みました"]),hear("きのう",["yesterday","today","tomorrow","every day"]),bank("I watched TV yesterday.",["きのう","テレビ","を","みました"],["あした","のみました"]),choice("What does しました mean?",["did","will do","don't do","go"])
  ]),
  L("At a Shop","みせで",[["これ","this"],["いくら","how much"],["ひとつ","one item"],["ふたつ","two items"],["ください","please give me"],["たかい","expensive"]],[
   choice("How do you ask the price?",["これは いくら です か","これは どこ です か","これは だれ です か","これは なんじ です か"]),match([["ひとつ","one"],["ふたつ","two"],["いくら","how much"],["ください","please give me"]]),fill("これ を ひとつ ___","One of these, please.",["ください","です","あります","いきます"]),hear("これ は いくら です か",["How much is this?","Where is this?","Who is this?","What time is it?"]),bank("Two, please.",["ふたつ","ください"],["ひとつ","です"]),choice("What does たかい mean?",["expensive / tall","cheap","small","quiet"])
  ]),
  L("At a Café","カフェで",[["メニュー","menu"],["みせてください","please show me"],["みず","water"],["コーヒー","coffee"],["おねがいします","please"],["おいしい","delicious"]],[
   match([["メニュー","menu"],["みず","water"],["コーヒー","coffee"],["おいしい","delicious"]]),choice("How do you politely ask for coffee?",["コーヒー を おねがいします","コーヒー は どこ です か","コーヒー を みました","コーヒー が きらい"]),fill("メニュー を ___","Please show me the menu.",["みせてください","のみます","いきます","たべました"]),hear("みず を おねがいします",["Water, please","Coffee, please","The water is delicious","Where is water?"]),bank("The coffee is delicious.",["コーヒー","は","おいしい","です"],["みず","を"]),choice("Which phrase is a polite request?",["おねがいします","さようなら","おやすみ","いいえ"])
  ])
 ])
];
