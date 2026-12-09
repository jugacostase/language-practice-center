/* Verb forms guide: the "Verbs" tab.
   Every conjugation shown here is generated from the rules below, so the tables can't drift
   from the explanations. renderVerbs(main, {esc, speak}) draws the tab. */
(function () {
"use strict";

// The godan "vowel rows": the last kana moves to the a/i/u/e/o row before a suffix.
const ROWS = { "う": "わいうえお", "つ": "たちつてと", "る": "らりるれろ", "む": "まみむめも", "ぶ": "ばびぶべぼ", "ぬ": "なにぬねの", "く": "かきくけこ", "ぐ": "がぎぐげご", "す": "さしすせそ" };
const TE = { "う": "って", "つ": "って", "る": "って", "む": "んで", "ぶ": "んで", "ぬ": "んで", "く": "いて", "ぐ": "いで", "す": "して" };

// g: godan | ichidan | suru | kuru. e: English base / past / past participle / -ing.
// pp2: wording for the passive; intr: intransitive, so the passive is the "suffering" kind.
// state: what ている means for change-of-state verbs (pos / neg / past / pastneg).
const VERBS = [
  { k: "会う", r: "あう", g: "godan", e: ["meet", "met", "met", "meeting"], tg: "う・つ・る → って" },
  { k: "待つ", r: "まつ", g: "godan", e: ["wait", "waited", "waited", "waiting"], pp2: "waited for", tg: "う・つ・る → って" },
  { k: "帰る", r: "かえる", g: "godan", e: ["go home", "went home", "gone home", "going home"], intr: 1, tg: "う・つ・る → って", look: 1,
    state: ["is back home", "isn't back yet", "was back home", "wasn't back yet"] },
  { k: "読む", r: "よむ", g: "godan", e: ["read", "read", "read", "reading"], tg: "む・ぶ・ぬ → んで" },
  { k: "遊ぶ", r: "あそぶ", g: "godan", e: ["play", "played", "played", "playing"], pp2: "played with", tg: "む・ぶ・ぬ → んで" },
  { k: "死ぬ", r: "しぬ", g: "godan", e: ["die", "died", "died", "dying"], intr: 1, tg: "む・ぶ・ぬ → んで",
    state: ["is dead", "isn't dead", "was dead", "wasn't dead"] },
  { k: "書く", r: "かく", g: "godan", e: ["write", "wrote", "written", "writing"], tg: "く → いて" },
  { k: "行く", r: "いく", g: "godan", e: ["go", "went", "gone", "going"], intr: 1, tg: "く → いて", iku: 1,
    state: ["has gone (is there)", "hasn't gone", "had gone (was there)", "hadn't gone"] },
  { k: "泳ぐ", r: "およぐ", g: "godan", e: ["swim", "swam", "swum", "swimming"], intr: 1, tg: "ぐ → いで" },
  { k: "話す", r: "はなす", g: "godan", e: ["speak", "spoke", "spoken", "speaking"], tg: "す → して" },
  { k: "食べる", r: "たべる", g: "ichidan", e: ["eat", "ate", "eaten", "eating"] },
  { k: "見る", r: "みる", g: "ichidan", e: ["see", "saw", "seen", "watching"] },
  { k: "起きる", r: "おきる", g: "ichidan", e: ["get up", "got up", "gotten up", "getting up"], intr: 1,
    state: ["is awake", "isn't awake", "was awake", "wasn't awake"] },
  { k: "寝る", r: "ねる", g: "ichidan", e: ["sleep", "slept", "slept", "sleeping"], intr: 1 },
  { k: "する", r: "する", g: "suru", e: ["do", "did", "done", "doing"] },
  { k: "勉強する", r: "べんきょうする", g: "suru", e: ["study", "studied", "studied", "studying"] },
  { k: "来る", r: "くる", g: "kuru", e: ["come", "came", "come", "coming"], intr: 1,
    state: ["has come (is here)", "hasn't come", "had come", "hadn't come"] },
];
const GROUPS = [
  { id: "godan", name: "Godan (u-verbs)", jp: "五段", gs: ["godan"] },
  { id: "ichidan", name: "Ichidan (ru-verbs)", jp: "一段", gs: ["ichidan"] },
  { id: "irr", name: "Irregular", jp: "不規則", gs: ["suru", "kuru"] },
];

// The building blocks every form is made from. Returns {k: written form, r: kana}.
const KURU = { A: ["こ", ""], I: ["き", ""], U: ["く", "る"], te: ["き", "て"], pot: ["こ", "られる"], vol: ["こ", "よう"], pass: ["こ", "られる"], caus: ["こ", "させる"], cond: ["く", "れば"] };
const SURU = { A: "し", I: "し", U: "する", te: "して", pot: "できる", vol: "しよう", pass: "される", caus: "させる", cond: "すれば" };
function base(v, b) {
  if (b === "ta" || b === "cha") {
    const t = base(v, "te"), last = t.r.slice(-1);
    const rep = b === "ta" ? (last === "で" ? "だ" : "た") : (last === "で" ? "じゃ" : "ちゃ");
    return { k: t.k.slice(0, -1) + rep, r: t.r.slice(0, -1) + rep };
  }
  if (v.g === "kuru") { const [s, rest] = KURU[b]; return { k: "来" + rest, r: s + rest }; }
  if (v.g === "suru") { const pk = v.k.slice(0, -2), pr = v.r.slice(0, -2); return { k: pk + SURU[b], r: pr + SURU[b] }; }
  const pk = v.k.slice(0, -1), pr = v.r.slice(0, -1), add = s => ({ k: pk + s, r: pr + s });
  if (v.g === "ichidan") return add({ A: "", I: "", U: "る", te: "て", pot: "られる", vol: "よう", pass: "られる", caus: "させる", cond: "れば" }[b]);
  const row = ROWS[v.r.slice(-1)];
  return add({
    A: row[0], I: row[1], U: row[2], te: v.iku ? "って" : TE[v.r.slice(-1)], pot: row[3] + "る", vol: row[4] + "う",
    pass: row[0] + "れる", caus: row[0] + "せる", cond: row[3] + "ば",
  }[b]);
}
function conj(v, col) {
  const b = base(v, col.b), d = col.drop || 0;
  return { k: b.k.slice(0, b.k.length - d) + (col.suf || ""), r: b.r.slice(0, b.r.length - d) + (col.sufr || col.suf || "") };
}

// Columns. b: building block, drop: kana to cut from it, suf: what to add, en: English.
const C = (h, b, suf, en, extra) => Object.assign({ h, b, suf, en }, extra || {});
const prog = (i, fallback) => (e, v) => v.state ? v.state[i] : fallback(e);
const pass = (i) => (e, v) => v.intr
  ? [`have someone ${e[0]} on you`, `not have someone ${e[0]} on you`, `had someone ${e[0]} on you`][i]
  : [`be ${v.pp2 || e[2]}`, `not be ${v.pp2 || e[2]}`, `was ${v.pp2 || e[2]}`][i];
const COL = {
  dict: C("〜る (dictionary)", "U", "", e => e[0]),
  nai: C("〜ない", "A", "ない", e => `don't ${e[0]}`),
  ta: C("〜た", "ta", "", e => e[1]),
  nakatta: C("〜なかった", "A", "なかった", e => `didn't ${e[0]}`),
  masu: C("〜ます", "I", "ます", e => e[0]),
  masen: C("〜ません", "I", "ません", e => `don't ${e[0]}`),
  mashita: C("〜ました", "I", "ました", e => e[1]),
  masendeshita: C("〜ませんでした", "I", "ませんでした", e => `didn't ${e[0]}`),
  mashou: C("〜ましょう", "I", "ましょう", e => `let's ${e[0]}`),
  takotogaaru: C("〜たことがある", "ta", "ことがある", e => `have ${e[2]} before`),
  te: C("〜て", "te", "", e => `${e[0]} and…`),
  tekudasai: C("〜てください", "te", "ください", e => `please ${e[0]}`),
  naidekudasai: C("〜ないでください", "A", "ないでください", e => `please don't ${e[0]}`),
  teiru: C("〜ている", "te", "いる", prog(0, e => `is ${e[3]}`)),
  teinai: C("〜ていない", "te", "いない", prog(1, e => `isn't ${e[3]}`)),
  teita: C("〜ていた", "te", "いた", prog(2, e => `was ${e[3]}`)),
  teinakatta: C("〜ていなかった", "te", "いなかった", prog(3, e => `wasn't ${e[3]}`)),
  teimasu: C("〜ています", "te", "います", prog(0, e => `is ${e[3]}`)),
  teimasen: C("〜ていません", "te", "いません", prog(1, e => `isn't ${e[3]}`)),
  teimashita: C("〜ていました", "te", "いました", prog(2, e => `was ${e[3]}`)),
  teimasendeshita: C("〜ていませんでした", "te", "いませんでした", prog(3, e => `wasn't ${e[3]}`)),
  tai: C("〜たい", "I", "たい", e => `want to ${e[0]}`),
  takunai: C("〜たくない", "I", "たくない", e => `don't want to ${e[0]}`),
  takatta: C("〜たかった", "I", "たかった", e => `wanted to ${e[0]}`),
  takunakatta: C("〜たくなかった", "I", "たくなかった", e => `didn't want to ${e[0]}`),
  taidesu: C("〜たいです", "I", "たいです", e => `want to ${e[0]} (polite)`),
  pot: C("〜る (can)", "pot", "", e => `can ${e[0]}`),
  potnai: C("〜ない (can't)", "pot", "ない", e => `can't ${e[0]}`, { drop: 1 }),
  potmasu: C("〜ます", "pot", "ます", e => `can ${e[0]}`, { drop: 1 }),
  potta: C("〜た (could)", "pot", "た", e => `could ${e[0]}`, { drop: 1 }),
  vol: C("〜う / 〜よう", "vol", "", e => `let's ${e[0]}`),
  volmashou: C("〜ましょう", "I", "ましょう", e => `let's ${e[0]} (polite)`),
  voltomou: C("〜(よ)うと思う", "vol", "と思う", e => `I'm thinking of ${e[3]}`, { sufr: "とおもう" }),
  pass: C("〜れる / 〜られる", "pass", "", pass(0)),
  passnai: C("〜ない", "pass", "ない", pass(1), { drop: 1 }),
  passta: C("〜た", "pass", "た", pass(2), { drop: 1 }),
  caus: C("〜せる / 〜させる", "caus", "", e => `make/let someone ${e[0]}`),
  causnai: C("〜ない", "caus", "ない", e => `not make/let someone ${e[0]}`, { drop: 1 }),
  causta: C("〜た", "caus", "た", e => `made/let someone ${e[0]}`, { drop: 1 }),
  caustekudasai: C("〜させてください", "caus", "てください", e => `please let me ${e[0]}`, { drop: 1 }),
  temoii: C("〜てもいい", "te", "もいい", e => `may ${e[0]}, it's OK to ${e[0]}`),
  nakutemoii: C("〜なくてもいい", "A", "なくてもいい", e => `don't have to ${e[0]}`),
  nakereba: C("〜なければならない", "A", "なければならない", e => `must ${e[0]}`),
  nakya: C("〜なきゃ", "A", "なきゃ", e => `gotta ${e[0]} (casual)`),
  nakucha: C("〜なくちゃ", "A", "なくちゃ", e => `gotta ${e[0]} (casual)`),
  tewaikenai: C("〜てはいけない", "te", "はいけない", e => `must not ${e[0]}`),
  chadame: C("〜ちゃだめ", "cha", "だめ", e => `no ${e[3]}! (casual)`),
};

const RULES_HTML = {
  masu: [["Godan", "last kana to the <b>i</b> row + ます: 書<b>く</b> → 書<b>き</b>ます, 話<b>す</b> → 話<b>し</b>ます"],
    ["Ichidan", "drop る + ます: 食べ<s>る</s> → 食べます"], ["する", "します"], ["来る", "来(き)ます"]],
};

// Sections. sets: groups of columns, each drawn as one table per verb group.
const SECTIONS = [
  { id: "groups", tab: "Groups", title: "The three verb groups", jp: "動詞のグループ", custom: "groups" },
  { id: "tenses", tab: "Tenses", title: "Tenses: past and non-past", jp: "時制",
    what: "Japanese has two tenses. The <b>non-past</b> covers present habits and the future (食べる: I eat / I will eat). The <b>past</b> is anything finished (食べた: I ate). Each tense has an affirmative and a negative, and each of those has a <b>plain</b> form (friends, inside sentences) and a <b>polite</b> form (strangers, teachers, class).",
    custom: "tensegrid",
    rules: [["Plain", "dictionary form · ない form · た form · なかった (ない → なかった)"], ["Polite", "masu stem + ます · ません · ました · ませんでした"], ["Ongoing", "て form + いる, which conjugates like an ichidan verb: いる · いた · います · いました"]],
    sets: [{ name: "Plain", cols: ["dict", "nai", "ta", "nakatta"] }, { name: "Polite", cols: ["masu", "masen", "mashita", "masendeshita"] },
      { name: "Ongoing (〜ている), now and past", cols: ["teiru", "teita", "teimasu", "teimashita"] }],
    notes: ["Polite = the same meaning, just more formal. In the tables the English is the same for both.", "い-adjectives follow a similar pattern: 高い → 高くない → 高かった → 高くなかった. That's why ない and たい forms conjugate like them."] },
  { id: "masu", tab: "ます", title: "Polite form", jp: "ます形",
    what: "The polite way to end a sentence. The part before ます is the <b>masu stem</b>, which is also the base for たい, ながら, and more.",
    rules: RULES_HTML.masu,
    sets: [{ name: "Polite", cols: ["masu", "masen", "mashita", "masendeshita", "mashou"] }] },
  { id: "nai", tab: "ない", title: "Plain negative", jp: "ない形",
    what: "The plain way to say \"don't\". The part before ない (the <b>nai stem</b>) is also the base for passive, causative, and the must / don't-have-to patterns.",
    rules: [["Godan", "last kana to the <b>a</b> row + ない: 書<b>く</b> → 書<b>か</b>ない. Verbs ending in う use <b>わ</b>, not あ: 会<b>う</b> → 会<b>わ</b>ない"],
      ["Ichidan", "drop る + ない: 食べ<s>る</s> → 食べない"], ["する", "しない"], ["来る", "来(こ)ない (the reading changes to こ)"]],
    sets: [{ name: "Plain negative", cols: ["nai", "nakatta"] }],
    notes: ["ない conjugates like an い-adjective: ない → なかった (past), なくて (te form), なければ (if not).", "Exception: ある (there is) → <b>ない</b>, not あらない."] },
  { id: "ta", tab: "た", title: "Plain past", jp: "た形",
    what: "The plain past. Build the て form, then swap て → た and で → だ. Every sound change of the て form carries over.",
    rules: [["Godan", "same sound changes as the て form: 書いて → 書い<b>た</b>, 読んで → 読ん<b>だ</b>, 話して → 話し<b>た</b>"],
      ["Ichidan", "drop る + た: 食べた"], ["する", "した"], ["来る", "来(き)た"]],
    sets: [{ name: "Plain past", cols: ["ta", "nakatta", "takotogaaru"] }],
    notes: ["〜たことがある = \"have done (at some point)\": 日本へ行ったことがある, I've been to Japan."] },
  { id: "te", tab: "て", title: "て form", jp: "て形",
    what: "The connector. It links actions (食べて、寝る: eat and then sleep), makes requests (〜てください), and is the base for ている, てもいい, てはいけない. For godan verbs the ending changes sound depending on the last kana.",
    rules: [["う つ る", "→ って: 会って, 待って, 帰って"], ["む ぶ ぬ", "→ んで: 読んで, 遊んで, 死んで"], ["く", "→ いて: 書いて. <b>Exception: 行く → 行って</b>"], ["ぐ", "→ いで: 泳いで"], ["す", "→ して: 話して"],
      ["Ichidan", "drop る + て: 食べて, 見て"], ["する", "して"], ["来る", "来(き)て"]],
    sets: [{ name: "て form", cols: ["te", "tekudasai", "naidekudasai"] }],
    notes: ["行く is the only く verb that takes って. Everything else in godan follows the chart.", "Negative て form: 〜ないで (without doing / please don't) or 〜なくて (because not)."] },
  { id: "teiru", tab: "ている", title: "Ongoing action or state", jp: "ている形",
    what: "て form + いる. For action verbs it means \"is doing\" (食べている: is eating). For <b>change-of-state verbs</b> it means the result is still true: 死んでいる (is dead), 行っている (has gone, is there), 起きている (is awake). It's also used for habits: 毎日走っている (I run every day).",
    rules: [["All verbs", "て form + いる, then conjugate いる like an ichidan verb"], ["Casual", "the い often drops in speech: 食べてる, 食べてた"]],
    sets: [{ name: "Plain", cols: ["teiru", "teinai", "teita", "teinakatta"] }, { name: "Polite", cols: ["teimasu", "teimasen", "teimashita", "teimasendeshita"] }],
    notes: ["知る (to know) is almost always 知っている: 知っています = I know. But the negative is 知らない / 知りません.", "住む (live) and 結婚する (marry) work the same way: 東京に住んでいる, I live in Tokyo."] },
  { id: "tai", tab: "たい", title: "Want to", jp: "たい形",
    what: "masu stem + たい = I want to do. It then conjugates like an い-adjective. Use it for yourself (or to ask the listener), not for other people.",
    rules: [["Godan", "i row + たい: 書きたい, 飲みたい"], ["Ichidan", "drop る + たい: 食べたい"], ["する", "したい"], ["来る", "来(き)たい"]],
    sets: [{ name: "Want to", cols: ["tai", "takunai", "takatta", "takunakatta", "taidesu"] }],
    notes: ["The object can take が instead of を: 水<b>が</b>飲みたい.", "For someone else, use 〜たがっている: 弟はゲームをしたがっている."] },
  { id: "pot", tab: "Can", title: "Potential: can do", jp: "可能形",
    what: "Says you are able to do something. The result is a new ichidan verb, so it conjugates with ない, ます, た just like 食べる.",
    rules: [["Godan", "last kana to the <b>e</b> row + る: 書<b>く</b> → 書<b>け</b>る, 話<b>す</b> → 話<b>せ</b>る"],
      ["Ichidan", "drop る + られる: 食べられる (in speech often 食べれる)"], ["する", "<b>できる</b>: 勉強できる"], ["来る", "来(こ)られる (in speech often 来れる)"]],
    sets: [{ name: "Potential", cols: ["pot", "potnai", "potmasu", "potta"] }],
    notes: ["The object usually takes が: 日本語<b>が</b>話せる.", "Another way: dictionary form + ことができる: 泳ぐことができる."] },
  { id: "vol", tab: "Let's", title: "Volitional: let's / I'll", jp: "意向形",
    what: "The plain \"let's do\" (the casual version of 〜ましょう). It also means \"I think I'll\" with と思う.",
    rules: [["Godan", "last kana to the <b>o</b> row + う: 書<b>く</b> → 書<b>こ</b>う, 行<b>く</b> → 行<b>こ</b>う"],
      ["Ichidan", "drop る + よう: 食べよう"], ["する", "しよう"], ["来る", "来(こ)よう"]],
    sets: [{ name: "Volitional", cols: ["vol", "volmashou", "voltomou"] }],
    notes: ["〜ようとする = try to / be about to: 起きようとした (I tried to get up)."] },
  { id: "pass", tab: "Passive", title: "Passive", jp: "受身形",
    what: "Something is done to the subject: ケーキが食べられた (the cake was eaten). The doer takes に. Intransitive verbs also have a <b>suffering passive</b>: 雨に降られた (I got rained on), 友達に来られた (a friend came over, to my annoyance).",
    rules: [["Godan", "<b>a</b> row + れる: 書<b>か</b>れる, う → <b>わ</b>れる: 会われる"],
      ["Ichidan", "drop る + られる: 食べられる (same shape as the potential)"], ["する", "される"], ["来る", "来(こ)られる"]],
    sets: [{ name: "Passive", cols: ["pass", "passnai", "passta"] }],
    notes: ["For ichidan verbs and 来る, passive and potential look the same (食べられる). Context tells which."] },
  { id: "caus", tab: "Causative", title: "Causative: make / let", jp: "使役形",
    what: "Make or let someone do something: 子供に野菜を食べさせる (make the kid eat vegetables). 〜させてください = please let me.",
    rules: [["Godan", "<b>a</b> row + せる: 書<b>か</b>せる, う → <b>わ</b>せる: 会わせる"],
      ["Ichidan", "drop る + させる: 食べさせる"], ["する", "させる: 勉強させる"], ["来る", "来(こ)させる"]],
    sets: [{ name: "Causative", cols: ["caus", "causnai", "causta", "caustekudasai"] }],
    notes: ["Causative + passive = be made to do: 食べさせられる (godan often shortens: 書かされる)."] },
  { id: "must", tab: "May / Must", title: "Permission and obligation", jp: "許可・義務",
    what: "Four patterns, all built on the て form or the nai stem.",
    rules: [["May", "て form + もいい(です): 食べてもいい = it's OK to eat"], ["Don't have to", "nai stem + なくてもいい: 食べなくてもいい"],
      ["Must", "nai stem + なければならない / なければいけない / なくてはいけない / ないといけない. Casual: なきゃ, なくちゃ (the rest is dropped)"],
      ["Must not", "て form + はいけない: 食べてはいけない. Casual: ちゃだめ / じゃだめ (て → ちゃ, で → じゃ)"]],
    custom: "mustvariants",
    sets: [{ name: "May · don't have to", cols: ["temoii", "nakutemoii"] }, { name: "Must", cols: ["nakereba", "nakya", "nakucha"] }, { name: "Must not", cols: ["tewaikenai", "chadame"] }],
    notes: ["Polite endings: てもいいです, なくてもいいです, なければなりません / いけません, てはいけません.", "A question with てもいいですか asks permission: 写真を撮ってもいいですか."] },
  { id: "all", tab: "One verb", title: "All forms of one verb", jp: "活用一覧", custom: "oneverb" },
];

/* ============================== RENDER ============================== */
let ui = { sec: "groups", grp: "all", verb: "書く" };
try { Object.assign(ui, JSON.parse(localStorage.getItem("verbs-ui") || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem("verbs-ui", JSON.stringify(ui)); } catch (e) {} };

function renderVerbs(main, { esc, speak }) {
  const sec = SECTIONS.find(s => s.id === ui.sec) || SECTIONS[0];
  const jp = f => `<span class="vj" data-say="${esc(f.r)}">${esc(f.k)}</span>${f.k !== f.r ? `<span class="vr">${esc(f.r)}</span>` : ""}`;
  const cell = (v, id) => { const col = COL[id]; return `<td>${jp(conj(v, col))}<span class="ve">${esc(col.en(v.e, v))}</span></td>`; };
  const verbCell = v => `<th scope="row">${jp({ k: v.k, r: v.r })}<span class="ve">${esc(v.e[0])}</span></th>`;
  const groupsShown = GROUPS.filter(g => ui.grp === "all" || ui.grp === g.id);

  function table(set, g) {
    const vs = VERBS.filter(v => g.gs.includes(v.g)); let lastTg = null;
    const rows = vs.map(v => {
      const sep = v.tg && v.tg !== lastTg ? `<tr class="vsep"><td colspan="${set.cols.length + 1}">${esc(v.tg)}</td></tr>` : ""; lastTg = v.tg;
      return sep + `<tr class="${v.iku || v.look ? "vexc" : ""}">${verbCell(v)}${set.cols.map(id => cell(v, id)).join("")}</tr>`;
    }).join("");
    return `<div class="vtwrap"><table class="vtable"><thead><tr><th>${esc(g.name)}</th>${set.cols.map(id => `<th>${esc(COL[id].h)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const rules = r => r ? `<div class="vrules"><h3>How to build it</h3><dl>${r.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></div>` : "";
  const grpChips = `<div class="vchips vgrp">${[["all", "All groups"], ...GROUPS.map(g => [g.id, g.name.split(" ")[0]])].map(([id, n]) => `<button data-vgrp="${id}" class="${ui.grp === id ? "on" : ""}">${esc(n)}</button>`).join("")}</div>`;

  let body = "";
  if (sec.custom === "groups") body = groupsHTML(jp, esc);
  else if (sec.custom === "oneverb") body = oneVerbHTML(jp, esc);
  else {
    if (sec.custom === "tensegrid") body += tenseGrid(jp, esc);
    if (sec.custom === "mustvariants") body += mustVariants(jp, esc);
    body += grpChips + sec.sets.map(set => `<h2>${esc(set.name)}</h2>${groupsShown.map(g => table(set, g)).join("")}`).join("");
    if (sec.notes) body += `<div class="vnotes"><h3>Notes</h3><ul>${sec.notes.map(n => `<li>${n}</li>`).join("")}</ul></div>`;
  }
  main.innerHTML = `<div class="vnav">${SECTIONS.map(s => `<button data-vsec="${s.id}" class="${s.id === sec.id ? "on" : ""}">${esc(s.tab)}</button>`).join("")}</div>
    <div class="panel vpanel">
      <div class="vhead"><h2>${esc(sec.title)}</h2><span class="vjp">${esc(sec.jp)}</span></div>
      ${sec.what ? `<p class="vwhat">${sec.what}</p>` : ""}${rules(sec.rules)}${body}
      <p class="hint vtip">Tap any Japanese word to hear it.</p>
    </div>`;
  main.querySelectorAll("[data-vsec]").forEach(b => b.onclick = () => { ui.sec = b.dataset.vsec; save(); renderVerbs(main, { esc, speak }); window.scrollTo(0, 0); });
  main.querySelectorAll("[data-vgrp]").forEach(b => b.onclick = () => { ui.grp = b.dataset.vgrp; save(); renderVerbs(main, { esc, speak }); });
  main.querySelectorAll("[data-vverb]").forEach(b => b.onclick = () => { ui.verb = b.dataset.vverb; save(); renderVerbs(main, { esc, speak }); });
  main.querySelectorAll("[data-vgo]").forEach(b => b.onclick = () => { ui.sec = b.dataset.vgo; save(); renderVerbs(main, { esc, speak }); window.scrollTo(0, 0); });
  main.querySelectorAll(".vj").forEach(s => s.onclick = () => speak(s.dataset.say));
  const cur = main.querySelector(".vnav .on"); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest", inline: "center" });
}

function groupsHTML(jp, esc) {
  const ex = ks => ks.map(k => { const v = VERBS.find(x => x.k === k); return `<span class="vex">${jp({ k: v.k, r: v.r })}<span class="ve">${esc(v.e[0])}</span></span>`; }).join("");
  const looks = [["帰る", "かえる", "go home"], ["入る", "はいる", "enter"], ["走る", "はしる", "run"], ["知る", "しる", "know"], ["切る", "きる", "cut"], ["要る", "いる", "need"]];
  const rowNames = ["a (ない, passive, causative)", "i (ます, たい)", "u (dictionary)", "e (can, ば)", "o (let's)"];
  return `<p class="vwhat">Every verb ends in an <b>u</b> sound, and how it conjugates depends on its group. Learn to spot the group first; then every form below follows a rule.</p>
  <div class="vgroups">
    <div class="vgcard"><h3>五段 Godan · u-verbs</h3><p>Any ending: う つ る む ぶ ぬ く ぐ す. The last kana <b>changes</b> across the five vowel rows (that's what 五段, \"five steps\", means).</p><div class="vexs">${ex(["書く", "話す", "読む", "会う"])}</div></div>
    <div class="vgcard"><h3>一段 Ichidan · ru-verbs</h3><p>Ends in <b>-iる</b> or <b>-eる</b> (the kana before る is in the i or e row). Just <b>drop る</b> and add the ending. The stem never changes.</p><div class="vexs">${ex(["食べる", "見る", "起きる", "寝る"])}</div></div>
    <div class="vgcard"><h3>不規則 Irregular</h3><p>Only two: <b>する</b> (do), which also powers every noun + する verb (勉強する, 電話する), and <b>来る</b> (come), whose kanji reading shifts between く, き and こ.</p><div class="vexs">${ex(["する", "勉強する", "来る"])}</div></div>
  </div>
  <h2>Watch out: godan verbs that look like ichidan</h2>
  <p class="vwhat">These end in -iる / -eる but are <b>godan</b>. Tell by the ない form (帰らない, not 帰ない) or the て form (帰って).</p>
  <div class="vexs">${looks.map(([k, r, e]) => `<span class="vex">${jp({ k, r })}<span class="ve">${esc(e)}</span></span>`).join("")}</div>
  <h2>The godan vowel rows</h2>
  <p class="vwhat">Godan forms move the last kana to another row of the kana chart. Learn this chart and most of the forms are done.</p>
  <div class="vtwrap"><table class="vtable vrows"><thead><tr><th>Ending</th>${rowNames.map(n => `<th>${esc(n)}</th>`).join("")}</tr></thead><tbody>
  ${Object.entries(ROWS).map(([end, row]) => `<tr><th scope="row"><span class="vj" data-say="${end}">〜${end}</span></th>${[...row].map((c, i) => `<td class="${i === 2 ? "vu" : ""}"><span class="vj" data-say="${c}">${c}</span>${end === "う" && i === 0 ? `<span class="ve">わ, not あ</span>` : ""}</td>`).join("")}</tr>`).join("")}
  </tbody></table></div>
  <h2>The て / た sound changes (godan)</h2>
  <div class="vtwrap"><table class="vtable"><thead><tr><th>Ending</th><th>て form</th><th>た form</th><th>Examples</th></tr></thead><tbody>
  ${[["う つ る", "って", "った", ["会う", "待つ", "帰る"]], ["む ぶ ぬ", "んで", "んだ", ["読む", "遊ぶ", "死ぬ"]], ["く", "いて", "いた", ["書く"]], ["く (行く only)", "って", "った", ["行く"]], ["ぐ", "いで", "いだ", ["泳ぐ"]], ["す", "して", "した", ["話す"]]]
      .map(([e, te, ta, vs]) => `<tr class="${vs[0] === "行く" ? "vexc" : ""}"><th scope="row">${esc(e)}</th><td>${te}</td><td>${ta}</td><td>${vs.map(k => { const v = VERBS.find(x => x.k === k); return jp(conj(v, COL.te)); }).join("、")}</td></tr>`).join("")}
  </tbody></table></div>
  <p class="hint">Ichidan, する and 来る have no sound changes: 食べて, して, 来(き)て.</p>
  <h2>The example verbs used in this guide</h2>
  ${GROUPS.map(g => `<h3 class="vsub">${esc(g.name)}</h3><div class="vexs">${ex(VERBS.filter(v => g.gs.includes(v.g)).map(v => v.k))}</div>`).join("")}
  <div class="btnrow" style="margin-top:14px"><button class="btn primary" data-vgo="tenses">Next: tenses →</button></div>`;
}

function tenseGrid(jp, esc) {
  const v = VERBS.find(x => x.k === "食べる");
  const c = id => `<td>${jp(conj(v, COL[id]))}<span class="ve">${esc(COL[id].en(v.e, v))}</span></td>`;
  return `<div class="vtwrap"><table class="vtable vgrid"><thead><tr><th>食べる</th><th>Non-past +</th><th>Non-past −</th><th>Past +</th><th>Past −</th></tr></thead><tbody>
    <tr><th scope="row">Plain</th>${c("dict")}${c("nai")}${c("ta")}${c("nakatta")}</tr>
    <tr><th scope="row">Polite</th>${c("masu")}${c("masen")}${c("mashita")}${c("masendeshita")}</tr>
    <tr><th scope="row">Ongoing, plain</th>${c("teiru")}${c("teinai")}${c("teita")}${c("teinakatta")}</tr>
    <tr><th scope="row">Ongoing, polite</th>${c("teimasu")}${c("teimasen")}${c("teimashita")}${c("teimasendeshita")}</tr>
  </tbody></table></div>`;
}

function mustVariants(jp, esc) {
  const v = VERBS.find(x => x.k === "食べる");
  const vars = [["なければならない", "formal, written"], ["なければいけない", "common, a bit softer"], ["なくてはいけない", "common"], ["なくてはならない", "formal"], ["ないといけない", "very common in speech"], ["なきゃ(いけない)", "casual"], ["なくちゃ(いけない)", "casual"]];
  return `<h2>All the ways to say \"must eat\"</h2><p class="vwhat">They mean the same thing: literally \"if I don't eat, it won't do\". They differ only in tone.</p>
  <div class="vtwrap"><table class="vtable"><tbody>${vars.map(([s, n]) => { const f = conj(v, { b: "A", suf: s.replace(/[()]/g, "") }); return `<tr><td>${jp(f)}</td><td class="ve">${esc(n)}</td></tr>`; }).join("")}</tbody></table></div>`;
}

function oneVerbHTML(jp, esc) {
  const v = VERBS.find(x => x.k === ui.verb) || VERBS[0];
  const pick = `<div class="vchips">${VERBS.map(x => `<button data-vverb="${esc(x.k)}" class="${x === v ? "on" : ""}">${esc(x.k)}</button>`).join("")}</div>`;
  const rows = SECTIONS.filter(s => s.sets).map(s => {
    const ids = [...new Set(s.sets.flatMap(set => set.cols))];
    return `<tr class="vsep"><td colspan="3"><button class="linkbtn" data-vgo="${s.id}">${esc(s.title)}</button></td></tr>` +
      ids.map(id => `<tr><td class="vh">${esc(COL[id].h)}</td><td>${jp(conj(v, COL[id]))}</td><td class="ve">${esc(COL[id].en(v.e, v))}</td></tr>`).join("");
  }).join("");
  const gname = GROUPS.find(g => g.gs.includes(v.g)).name;
  return `<p class="vwhat">Pick a verb to see every form from this guide.</p>${pick}
  <div class="vhead" style="margin-top:12px">${jp({ k: v.k, r: v.r })}<span class="ve">${esc(v.e[0])} · ${esc(gname)}</span></div>
  <div class="vtwrap"><table class="vtable vone"><tbody>${rows}</tbody></table></div>`;
}

window.renderVerbs = renderVerbs;
window.VERB_GUIDE = { VERBS, COL, SECTIONS, conj }; // for tests
})();
