import { bank, choice, fill, hear, match, v, type UnitDraft } from "./helpers";

const L = (title: string, jp: string, words: [string, string][], exercises: any[], tip?: string) => ({
  title, jp, vocab: words.map(([a, b]) => v(a, b)), exercises, ...(tip ? { tip } : {}),
});
const U = (id: string, title: string, jp: string, description: string, lessons: any[]): UnitDraft => ({
  id, stage: 5, title, jp, description, lessons,
});

export const ADVANCED_UNITS: UnitDraft[] = [
  U("u7", "Intermediate Grammar I", "ちゅうきゅうぶんぽう I", "Build longer sentences with reasons, plans, experiences and comparisons.", [
    L("Giving Reasons: から・ので", "りゆう", [["から","because"],["ので","because / since"],["いそがしい","busy"],["おくれる","to be late"],["やすむ","to rest / take a day off"],["あめ","rain"]], [
      fill("あめ が ふっている ___、いきません。","I'm not going because it's raining.",["から","まで","しか","でも"]),
      choice("Which sounds generally softer or more explanatory?",["ので","から","まで","だけ"]),
      match([["いそがしい","busy"],["おくれる","be late"],["やすむ","take a rest"],["あめ","rain"]]),
      hear("じかん が ない ので、いそぎます。",["I'm in a hurry because I have no time.","I'm late because it rained.","I have time, so I'll rest.","I don't want to hurry."]),
      bank("I stayed home because I was sick.",["びょうき","だった","ので","うち","に","いました"],["あした","いきます"]),
      choice("Complete: ねむい ___、もう ねます。",["から","まで","しか","ほど"]),
    ], "から directly gives a reason. ので often sounds a little softer; both attach differently to nouns and な-adjectives."),
    L("Plans & Intentions: つもり・予定", "よてい", [["つもり","intention / plan"],["よてい","schedule / plan"],["らいしゅう","next week"],["りょこう","trip"],["もう","already"],["まだ","not yet / still"]], [
      fill("らいねん にほん へ いく ___ です。","I intend to go to Japan next year.",["つもり","こと","そう","ため"]),
      choice("Which phrase means “It's scheduled for tomorrow”?",["あした の よてい です","あした だった です","あした みたい です","あした しか です"]),
      match([["つもり","intention"],["よてい","schedule"],["らいしゅう","next week"],["りょこう","trip"]]),
      hear("まだ きめていません。",["I haven't decided yet.","I've already decided.","I won't go tomorrow.","I decided last week."]),
      bank("I'm planning to study tonight.",["こんや","べんきょう","する","つもり","です"],["きのう","でした"]),
      choice("Which is the natural noun pattern for a scheduled event?",["会議の予定","会議を予定に","会議が予定で","会議に予定を"]),
    ]),
    L("Experience: たことがある", "けいけん", [["ことがある","have done before"],["いちど","once"],["なんども","many times"],["のぼる","to climb"],["およぐ","to swim"],["みたこと","something seen before"]], [
      fill("ふじさん に のぼった ___ が あります。","I've climbed Mt. Fuji.",["こと","もの","ため","そう"]),
      choice("Which means “Have you ever eaten natto?”",["なっとうを食べたことがありますか","なっとうを食べていますか","なっとうを食べるつもりですか","なっとうを食べてください"]),
      match([["いちど","once"],["なんども","many times"],["のぼる","climb"],["およぐ","swim"]]),
      hear("いちども ありません。",["Not even once.","Many times.","Just once.","I don't know yet."]),
      bank("I've never seen that film.",["その","えいが","を","みた","こと","が","ありません"],["みます","きのう"]),
      choice("た-form + ことがある expresses…",["past experience","a future plan","a command","a comparison"]),
    ]),
    L("Comparisons & Degree", "くらべる", [["より","than"],["ほうが","the … one"],["いちばん","the most"],["ずっと","much / by far"],["おなじ","same"],["ちがう","different"]], [
      fill("ねこ より いぬ の ___ が すき です。","I like dogs more than cats.",["ほう","こと","もの","ため"]),
      choice("How do you say “This is the most interesting”?",["これがいちばんおもしろいです","これよりおもしろいです","これとおなじです","これがちがいます"]),
      match([["より","than"],["いちばん","the most"],["ずっと","much / by far"],["おなじ","same"]]),
      hear("きょう は きのう より あつい です。",["Today is hotter than yesterday.","Yesterday was hotter than today.","Today is the coldest.","Today is the same as yesterday."]),
      bank("This one is much cheaper.",["こちら","の","ほう","が","ずっと","やすい","です"],["たかい","きのう"]),
      choice("いちばん is used to indicate…",["the highest degree in a group","a small amount","the past","a reason"]),
    ]),
  ]),
  U("u8", "Intermediate Grammar II", "ちゅうきゅうぶんぽう II", "Connect actions, describe things you can do and understand conditions.", [
    L("Connecting Actions: て-form", "てけい", [["てから","after doing"],["ながら","while doing"],["まえに","before"],["あとで","afterwards"],["つづける","to continue"],["じゅんび","preparation"]], [
      fill("ごはん を 食べ ___、くすり を のみます。","After eating, I take medicine.",["てから","ながら","ても","たり"]),
      choice("Which means “I listen to music while studying”?",["べんきょうしながら音楽を聞きます","べんきょうしてから音楽を聞きます","べんきょうするまえに音楽を聞きます","べんきょうしたことがあります"]),
      match([["てから","after doing"],["ながら","while doing"],["まえに","before"],["あとで","afterwards"]]),
      hear("シャワーをあびてから、ねます。",["I sleep after taking a shower.","I shower while sleeping.","I will shower tomorrow.","I slept before showering."]),
      bank("I read a book after finishing homework.",["しゅくだい","が","おわって","から","ほん","を","よみます"],["まえに","ねます"]),
      choice("ながら usually connects…",["two actions done by the same subject at once","two unrelated people","a reason and result","a past event and memory"]),
    ]),
    L("Can & Be Able To: 可能形", "かのうけい", [["できる","can / be able to"],["はなせる","can speak"],["よめる","can read"],["およげる","can swim"],["つかえる","can use"],["むずかしい","difficult"]], [
      fill("わたし は にほんご が 少し はなせ ___。","I can speak a little Japanese.",["ます","ません","ました","たい"]),
      choice("What is the potential form of 読む?",["読める","読んだ","読ませる","読まれる"]),
      match([["はなせる","can speak"],["よめる","can read"],["およげる","can swim"],["つかえる","can use"]]),
      hear("ひらがな は よめます。",["I can read hiragana.","I want to read hiragana.","I read hiragana yesterday.","Please read hiragana."]),
      bank("Can you use this app?",["この","アプリ","が","つかえます","か"],["つかいました","つかいたい"]),
      choice("With many potential verbs, the ability is marked by…",["が","を","へ","と"]),
    ]),
    L("If & When: たら・と・ば", "じょうけん", [["たら","if / when"],["と","when / whenever (natural result)"],["ば","if (conditional)"],["もし","if"],["なる","to become"],["こまる","to be troubled"]], [
      fill("時間 が あっ ___、行きます。","If I have time, I'll go.",["たら","ても","ながら","ので"]),
      choice("Which is a natural general result?",["春になると、花がさきます","春になったから、花がさきます (general rule)","春になるつもり、花がさきます","春になりながら、花がさきます"]),
      match([["もし","if"],["たら","if / when"],["なる","become"],["こまる","be troubled"]]),
      hear("やすかったら、かいます。",["If it's cheap, I'll buy it.","I bought it because it was cheap.","It's always cheap.","I can't buy it."]),
      bank("If it rains, I won't go.",["あめ","が","ふったら","いきません"],["ふるまえに","いきました"]),
      choice("と is especially common for…",["predictable or habitual results","commands to a friend","past experiences only","polite requests only"]),
    ]),
    L("Must, Should & Don't Have To", "ひつようとアドバイス", [["なければならない","must"],["なくてはいけない","must"],["なくてもいい","don't have to"],["ほうがいい","had better"],["だめ","not allowed / no good"],["ひつよう","necessary"]], [
      fill("あした は はやく おき ___ なりません。","I must wake up early tomorrow.",["なければ","なくても","ながら","たら"]),
      choice("Which means “You don't have to come”?",["こなくてもいいです","こなければなりません","きたほうがいいです","きてはいけません"]),
      match([["なければならない","must"],["なくてもいい","don't have to"],["ほうがいい","should"],["ひつよう","necessary"]]),
      hear("ここで しゃしんを とってはいけません。",["You must not take photos here.","You should take photos here.","You don't have to take photos.","Photos are necessary here."]),
      bank("You should get some rest.",["やすんだ","ほう","が","いい","です"],["やすまない","だめ"]),
      choice("なくてもいい expresses…",["lack of necessity","prohibition","strong obligation","past habit"]),
    ]),
  ]),
  U("u9", "Natural Spoken Japanese", "しぜんな にほんご", "Understand casual speech, contractions, reactions and sentence endings common in shows.", [
    L("Casual Speech & Plain Forms", "ふつうけい", [["だ","plain copula"],["じゃない","is not (casual)"],["だった","was (casual)"],["じゃなかった","was not (casual)"],["って","casual quote / topic marker"],["ほんとう","really / truth"]], [
      fill("これは ぼく の かばん ___。","This is my bag. (casual)",["だ","です","ます","でした"]),
      choice("Which is the casual negative of おいしい?",["おいしくない","おいしいじゃないです","おいしいません","おいしかったない"]),
      match([["だった","was"],["じゃない","is not"],["ほんとう","really"],["って","casual quote marker"]]),
      hear("きょう は いかない。",["I'm not going today.","I went today.","I'll go today.","I can't go yesterday."]),
      bank("I thought it was interesting.",["おもしろい","と","おもった"],["おもしろくない","です"]),
      choice("Plain forms are commonly used with…",["friends and casual conversation","formal business letters only","official announcements only","no one"]),
    ], "Casual forms are essential for understanding dialogue. Learn them for comprehension first; use polite forms with unfamiliar people."),
    L("Sentence Endings: よ・ね・かな・ぞ", "ぶんまつ", [["よ","emphasis / informing"],["ね","seeking agreement"],["かな","I wonder"],["ぞ","strong / assertive"],["よね","right? / you know"],["かなあ","I wonder…"]], [
      choice("ね at the end often seeks…",["agreement or shared understanding","a command","a past tense","a location"]),
      fill("これ、おいしい ___！","This is delicious, you know!",["よ","を","に","で"]),
      match([["かな","I wonder"],["ね","right? / isn't it?"],["よ","emphasis"],["ぞ","assertive emphasis"]]),
      hear("あした は はれる かな。",["I wonder if it'll be sunny tomorrow.","It was sunny yesterday.","It must be sunny today.","Please make it sunny."]),
      bank("It's fun, isn't it?",["たのしい","よ","ね"],["たのしくない","でした"]),
      choice("ぞ is generally…",["strong and assertive, often masculine-coded","a polite honorific","a past-tense marker","a question word"]),
    ]),
    L("Contractions & Fast Speech", "はやいかいわ", [["ている → てる","casual contraction"],["てしまう → ちゃう","casual contraction"],["では → じゃ","casual contraction"],["という → っていう","casual contraction"],["すごい","amazing"],["やばい","crazy / intense (contextual)"]], [
      choice("In casual speech, 何してる？ commonly expands to…",["何をしている？","何をしました？","何をするつもり？","何をしてもいい？"]),
      fill("宿題、忘れ ___ ！","I forgot my homework! (casual contraction)",["ちゃった","てる","ながら","なければ"]),
      match([["じゃ","では (casual)"],["てる","ている (casual)"],["ちゃう","てしまう (casual)"],["っていう","という (casual)"]]),
      hear("まじで？",["Seriously?","Good morning.","See you later.","I'm hungry."]),
      bank("What are you doing?",["なに","してる","の"],["しました","でした"]),
      choice("やばい can mean…",["awful, risky, or amazing depending on context","only delicious","only expensive","always safe"]),
    ], "Anime dialogue often drops particles and shortens ている to てる. Slang like やばい changes meaning with tone and context."),
    L("Reactions & Everyday Expressions", "はんのう", [["まじで","seriously? (casual)"],["うそ","no way / lie"],["なるほど","I see"],["たしかに","that's true"],["べつに","not particularly"],["しょうがない","it can't be helped"]], [
      match([["なるほど","I see"],["たしかに","that's true"],["うそ","no way"],["しょうがない","it can't be helped"]]),
      choice("A natural response when you understand an explanation is…",["なるほど","おやすみ","いただきます","いってきます"]),
      fill("そんなこと ___ よ。","That's not true.",["ない","ある","です","でした"]),
      hear("しょうがないね。",["It can't be helped.","That's amazing.","I don't understand.","I'm leaving now."]),
      bank("That's certainly true.",["たしかに","そう","だ","ね"],["うそ","きのう"]),
      choice("べつに, depending on tone, can sound…",["indifferent or dismissive","always enthusiastic","like a formal apology","like a greeting"]),
    ]),
  ]),
  U("u10", "Anime Listening & Nuance", "アニメのリスニング", "Train to follow connected speech, implied meaning, emotions and common dialogue patterns.", [
    L("Quoting & Reporting: って・と言う", "つたえる", [["と言う","to say that"],["と思う","to think that"],["って","casual quote marker"],["聞く","to hear / ask"],["伝える","to tell / convey"],["うわさ","rumour"]], [
      fill("あした 行く ___ 言っていました。","They said they would go tomorrow.",["と","を","に","で"]),
      choice("Which means “I think it's true”?",["本当だと思う","本当を言う","本当に行く","本当だったら"]),
      match([["と思う","think that"],["と言う","say that"],["聞く","hear / ask"],["うわさ","rumour"]]),
      hear("行かないって。",["They say they're not going.","They said they went.","They want to go.","They must go."]),
      bank("I heard that she's a teacher.",["かのじょ","は","せんせい","だ","と","聞きました"],["せんせいを","行きます"]),
      choice("って in casual dialogue can introduce…",["a quote or reported information","only a location","only a direct object","only a command"]),
    ]),
    L("Relative Clauses: Describing Nouns", "めいしをせつめいする", [["映画","film"],["昨日見た映画","the film I watched yesterday"],["住んでいる町","the town where someone lives"],["作った料理","food someone made"],["人","person"],["話","story"]], [
      fill("これは 私 が 昨日 ___ 本 です。","This is the book I bought yesterday.",["買った","買います","買って","買おう"]),
      choice("In 日本語を勉強している人, the clause describes…",["the person who is studying Japanese","the Japanese language only","a place to study","someone who studied in the past"]),
      match([["昨日見た映画","film watched yesterday"],["住んでいる町","town someone lives in"],["作った料理","food someone made"],["話","story"]]),
      hear("友だちが作ったケーキです。",["It's a cake my friend made.","I'm making a cake with a friend.","My friend wants cake.","The cake is for my friend."]),
      bank("The person who came yesterday is my teacher.",["きのう","きた","ひと","は","わたし","の","せんせい","です"],["あした","いきます"]),
      choice("Japanese relative clauses usually appear…",["before the noun they describe","after the noun, like English","at the end of the paragraph only","inside quotation marks"]),
    ]),
    L("Passive & Causative Basics", "うけみとしえき", [["ほめられる","to be praised"],["しかられる","to be scolded"],["よばれる","to be called"],["させる","make / let someone do"],["まつ","to wait"],["こわす","to break"]], [
      choice("先生にほめられた means…",["I was praised by the teacher.","I praised the teacher.","I made the teacher praise me.","I will praise the teacher."]),
      fill("母 に へや を そうじ ___。","My mother made me clean my room.",["させられました","ほめられました","こわされました","よばれました"]),
      match([["ほめられる","be praised"],["しかられる","be scolded"],["よばれる","be called"],["させる","make / let do"]]),
      hear("友だちに名前をよばれました。",["A friend called my name.","I called my friend's name.","I forgot my friend's name.","My friend changed their name."]),
      bank("I was scolded by my mother.",["母","に","しかられました"],["母を","ほめました"]),
      choice("Passive forms often focus on…",["the person or thing affected by an action","the speaker's future plan","a comparison","a request"]),
    ], "Passive and causative forms are common in stories. Focus on who performs the action and who is affected."),
    L("Emotion, Implication & Context", "きもちとニュアンス", [["まさか","no way / surely not"],["どうやら","apparently"],["せっかく","after going to the trouble"],["わざと","on purpose"],["つい","without meaning to"],["気がする","I feel / have a sense"]], [
      choice("つい買ってしまった suggests…",["I bought it without really intending to","I bought it deliberately as a gift","I must buy it tomorrow","I never buy things"]),
      fill("彼 は ___ 来なかった。","He didn't come on purpose.",["わざと","つい","せっかく","どうやら"]),
      match([["まさか","no way"],["どうやら","apparently"],["わざと","on purpose"],["つい","unintentionally / without meaning to"]]),
      hear("まさか、そんなはずがない。",["No way, that can't be true.","That's exactly what I wanted.","I knew that already.","It can't be helped."]),
      bank("I feel like it's going to rain.",["あめ","が","ふる","気","が","します"],["あめを","ふりました"]),
      choice("せっかく often adds the nuance of…",["effort or a special opportunity that should not be wasted","a simple time marker","a direct command","a neutral comparison"]),
    ]),
  ]),
];
