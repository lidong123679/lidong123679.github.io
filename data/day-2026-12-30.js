window.DAYS = window.DAYS || {};
window.DAYS["2026-12-30"] = {
  date: "2026-12-30",
  title: "回忆训练批改 + 第 11 篇写作任务",
  note: "今日任务：第 11 篇第一段（30～40 词）",
  patterns: [
    {cn: "使某人能够做某事（注意主谓一致）", en: "enable sb. to do sth.", eg_en: "Self-discipline enables us to manage our time wisely.", eg_cn: "自律使我们能够合理地管理我们的时间。"},
    {cn: "情态动词 + be + 过去分词（被动语态）", en: "should / can / may + be + done", eg_en: "Smartphones should be used wisely.", eg_cn: "智能手机应该被合理地使用。"},
    {cn: "比起 B 更喜欢 A", en: "I prefer A to B.", eg_en: "I prefer online learning to traditional classroom learning.", eg_cn: "比起传统课堂学习，我更喜欢线上学习。"},
    {cn: "比起做 B 更喜欢做 A", en: "prefer doing A to doing B", eg_en: "I prefer reading books to watching movies.", eg_cn: "比起看电影，我更喜欢读书。"},
    {cn: "泛指一类事物用复数", en: "复数名词 + 动词原形", eg_en: "Smartphones play an important role in our daily lives.", eg_cn: "智能手机在我们的日常生活中起着重要作用。"}
  ],
  mistakes: [
    {name: "12-30 回忆训练（3 句）", items: [
      {wrong: "Self-discipline enable us to manage our time wisely,", right: "Self-discipline enables us to manage our time wisely.", why: "Self-discipline 是不可数名词，作主语时动词加 s（enables）；一句话结束用句号。"},
      {wrong: "Smartphone should be uesd wisely", right: "Smartphones should be used wisely.", why: "泛指智能手机用复数 Smartphones；used 拼写（u-s-e-d）；句末加句号。"},
      {wrong: "I prefer troditional lession study to online lession", right: "I prefer online learning to traditional classroom learning.", why: "prefer A to B = 更喜欢 A，A/B 顺序反了；traditional 拼写；课堂学习 = classroom learning。"}
    ]}
  ],
  translate: [
    {cn: "自律使我们能够合理地管理我们的时间。", en: "Self-discipline enables us to manage our time wisely."},
    {cn: "智能手机应该被合理地使用。", en: "Smartphones should be used wisely."},
    {cn: "比起传统课堂学习，我更喜欢线上学习。", en: "I prefer online learning to traditional classroom learning."}
  ],
  choice: [
    {q: "Self-discipline ___ us to manage our time wisely.", options: ["A. enable", "B. enables"], answer: 1, explain: "Self-discipline 不可数单数，动词加 s。"},
    {q: "Smartphones should ___ used wisely.", options: ["A. be", "B. is"], answer: 0, explain: "should + be + 过去分词。"},
    {q: "比起传统课堂学习，我更喜欢线上学习。哪句对？", options: ["A. I prefer online learning to traditional classroom learning.", "B. I prefer traditional classroom learning to online learning."], answer: 0, explain: "prefer A to B = 更喜欢 A，A 放前面。"},
    {q: "___ play an important role in our daily lives.", options: ["A. Smartphone", "B. Smartphones"], answer: 1, explain: "泛指一类事物用复数，谓语用 play。"}
  ],
  essays: [],
  checklist: [
    "今日任务：写第 11 篇第一段（Online Learning or Traditional Classroom Learning?），30～40 词",
    "用上 With the development of…、both…and…、I prefer A to B.",
    "检查：Self-discipline 后动词加 s；泛指 smartphones 用复数",
    "检查：情态动词后 be + 过去分词；prefer A to B 的 A/B 顺序；句末句号"
  ]
};
