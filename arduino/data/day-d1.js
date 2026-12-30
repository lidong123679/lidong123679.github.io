window.ARDUINO_DAYS = window.ARDUINO_DAYS || {};
window.ARDUINO_DAYS["d1"] = {
  id: "d1",
  day: "Day 1",
  date: "2026-12-29",
  title: "LED 闪烁（Blink）",
  note: "点亮板载 LED · digitalWrite · delay · setup/loop",
  questions: [
    {
      id: "d1-c1", type: "choice", tag: "板载 LED",
      q: "Arduino UNO 板上标着 L 的 LED（LED_BUILTIN）是几号脚？",
      options: ["13 号脚", "12 号脚", "9 号脚", "0 号脚"],
      answer: 0,
      explain: "LED_BUILTIN = 13，就是板子上 ON 旁边那个小灯 L。"
    },
    {
      id: "d1-c2", type: "choice", tag: "digitalWrite",
      q: "下面哪一句是对的？",
      options: ["digitalwriter(13, low);", "digitalWrite(13, LOW);", "DigitalWrite(13, low);", "digitalwrite(13, HIGH)"],
      answer: 1,
      explain: "digitalWrite：W 大写；LOW / HIGH 必须全大写；句末要有分号。"
    },
    {
      id: "d1-j1", type: "judge", tag: "setup/loop",
      q: "判断：setup() 只在开机时跑一次，loop() 会一直重复跑。",
      answer: true,
      explain: "对。setup 做一次性的准备，loop 反复执行。"
    },
    {
      id: "d1-f1", type: "fill", tag: "delay",
      q: "填空：delay(1000) 是等 ___ 秒；delay(100) 是等 ___ 秒。",
      answer: "1 秒；0.1 秒",
      explain: "delay 的单位是毫秒：1000ms = 1s，100ms = 0.1s。"
    },
    {
      id: "d1-r1", type: "code", tag: "读代码",
      q: "下面程序运行后，板上的 L 灯会怎样？",
      code: "void loop() {\n  digitalWrite(13, HIGH);\n  delay(200);\n  digitalWrite(13, LOW);\n  delay(800);\n}",
      answer: "亮 0.2 秒 → 灭 0.8 秒 → 一直这样重复（短亮长灭）。",
      explain: "HIGH 亮 200ms，LOW 灭 800ms，loop 让它无限循环。"
    },
    {
      id: "d1-p1", type: "coding", tag: "编程",
      q: "编程题：让板载 LED 每 1 秒亮、每 1 秒灭，一直循环。",
      solution: "void setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(1000);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(1000);\n}",
      explain: "开灯 → 等 1000ms → 关灯 → 等 1000ms，loop 让它一直重复。"
    }
  ]
};
