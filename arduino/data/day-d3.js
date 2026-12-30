window.ARDUINO_DAYS = window.ARDUINO_DAYS || {};
window.ARDUINO_DAYS["d3"] = {
  id: "d3",
  day: "Day 3",
  date: "2026-12-30",
  title: "步进电机（NEMA17 + A4988）",
  note: "1.8°/步 · STEP/DIR · for 数步数 · 往返 · delay 调速 · 变量 speed/steps",
  questions: [
    {
      id: "d3-c1", type: "choice", tag: "步距角",
      q: "今天这台步进电机（整步模式下）走 1 步（一个脉冲）转多少度？",
      options: ["0.9°", "1.8°", "9°", "18°"],
      answer: 1,
      explain: "规格是 1.8°/步；360 ÷ 1.8 = 200 步正好一圈。"
    },
    {
      id: "d3-c2", type: "choice", tag: "一圈步数",
      q: "这台步进电机转一整圈（360°）一共需要多少个脉冲（多少步）？",
      options: ["100 步", "200 步", "360 步", "1800 步"],
      answer: 1,
      explain: "360° ÷ 1.8°/步 = 200 步。"
    },
    {
      id: "d3-c3", type: "choice", tag: "接线",
      q: "今天 A4988 驱动板的 STEP（脉冲）脚接在 UNO 的几号脚？",
      options: ["2 号脚", "3 号脚", "9 号脚", "13 号脚"],
      answer: 0,
      explain: "D2 → STEP（发脉冲），D3 → DIR（管方向）。"
    },
    {
      id: "d3-c4", type: "choice", tag: "方向",
      q: "想让电机换方向转，改的是哪一句？",
      options: ["digitalWrite(2, HIGH) 改成 LOW", "digitalWrite(3, LOW) 改成 HIGH", "把 delay(5) 改成 delay(2)", "把 i < 100 改成 i < 200"],
      answer: 1,
      explain: "3 号脚是 DIR（方向脚）：HIGH 正转，LOW 反转；2 号脚 STEP 只负责发脉冲。"
    },
    {
      id: "d3-c5", type: "choice", tag: "调速",
      q: "想让电机转得更快，下面哪种做法对？",
      options: ["把 delay(speed) 里的数字改大", "把 speed 的数字改小（如 10 → 2）", "把 for 里的 i < 100 改大", "把 delayMicroseconds(200) 改成 delay(200)"],
      answer: 1,
      explain: "delay 是每走一步歇多久：数字越小，歇得越短，转得越快。"
    },
    {
      id: "d3-c6", type: "choice", tag: "角度换算",
      q: "要让电机走 90°，for 里的 i < ___ 应该填多少？",
      options: ["25", "50", "100", "200"],
      answer: 1,
      explain: "步数 = 角度 ÷ 1.8 → 90 ÷ 1.8 = 50 步。"
    },
    {
      id: "d3-j1", type: "judge", tag: "i++",
      q: "判断：for 里的 i++ 每加 1，电机就多转 1 度。",
      answer: false,
      explain: "错。i++ 是“又数了一步”，每步是 1.8°，不是 1°。"
    },
    {
      id: "d3-j2", type: "judge", tag: "调速",
      q: "判断：delay(5) 改成 delay(2) 后，电机每步歇得更短，转得更快。",
      answer: true,
      explain: "对。数字越小 → 每步间隔越短 → 转得越快。"
    },
    {
      id: "d3-j3", type: "judge", tag: "loop",
      q: "判断：loop() 里的 for 循环走完 100 步，程序就停住结束了。",
      answer: false,
      explain: "错。loop() 是死循环：一遍走完又从头开始，所以走 180° 停 2 秒后又会继续走下一圈。"
    },
    {
      id: "d3-j4", type: "judge", tag: "变量",
      q: "判断：写 `int speed = 2;` 并且两处都用 `delay(speed);`，以后改 speed 一个数，正转反转两处都跟着变。",
      answer: true,
      explain: "对。speed 是变量（带名字的盒子），两处拿到的是同一个盒子里的数。"
    },
    {
      id: "d3-f1", type: "fill", tag: "接线",
      q: "填空：UNO 的 2 号脚接 A4988 的 ___ 脚，3 号脚接 ___ 脚。",
      answer: "STEP；DIR",
      explain: "2 → STEP 发脉冲，3 → DIR 定方向。"
    },
    {
      id: "d3-f2", type: "fill", tag: "角度换算",
      q: "填空：1 步 = ___ 度；一整圈 360° = ___ 步；所以 180° = ___ 步，45° = ___ 步。",
      answer: "1.8；200；100；25",
      explain: "步数 = 角度 ÷ 1.8；对折：200 → 100 → 50 → 25。"
    },
    {
      id: "d3-f3", type: "fill", tag: "脉冲",
      q: "填空：digitalWrite(2, HIGH); delayMicroseconds(200); digitalWrite(2, LOW); 这一套让电机走 ___ 步，也就是 ___ 度。",
      answer: "1；1.8",
      explain: "一次“抬脚 → 等 200 微秒 → 落脚”= 一个脉冲 = 走一步 1.8°。"
    },
    {
      id: "d3-f4", type: "fill", tag: "for 循环",
      q: "填空：for (int i = 0; i < 100; i++) 的大括号内容会执行 ___ 次；i 从 ___ 数到 ___。",
      answer: "100；0；99",
      explain: "i 从 0 开始，0、1、…、99 共 100 个数，所以大括号里执行 100 次。"
    },
    {
      id: "d3-f5", type: "fill", tag: "变量",
      q: "填空：想要只走 90°，把 `int steps = ___;` 改成 50；想让电机转慢一点，把 speed 改 ___（填“大”或“小”）。",
      answer: "25；大",
      explain: "steps 原来是 25（=45°）；50 步才是 90°。delay 数字越大越慢。"
    },
    {
      id: "d3-r1", type: "code", tag: "读代码",
      q: "读代码：电机每次会转到多少度停住？",
      code: "void loop() {\n  for (int i = 0; i < 25; i++) {\n    digitalWrite(2, HIGH);\n    delayMicroseconds(200);\n    digitalWrite(2, LOW);\n    delay(5);\n  }\n  delay(2000);\n}",
      answer: "45°（走 25 步）",
      explain: "for 数 25 次，每次数 1 步 1.8° → 25 × 1.8 = 45°；loop 一直重复，所以 0° ←→ 45° 来回停 2 秒。"
    },
    {
      id: "d3-r2", type: "code", tag: "读代码",
      q: "读代码：下面这段为什么电机只走 1 步（1.8°）就不再走了？",
      code: "void loop() {\n  for (int i = 0; i < 100; i++);\n  {\n    digitalWrite(2, HIGH);\n    delayMicroseconds(200);\n    digitalWrite(2, LOW);\n    delay(5);\n  }\n}",
      answer: "for (...) 后面多了一个分号 `;`：for 变成“空转 100 次、什么也不做”；大括号里那 4 行成了普通的一段，只执行 1 次 → 只走 1.8°。",
      explain: "for 的括号后面不能加分号，要直接跟 { 把要重复的语句包起来。"
    },
    {
      id: "d3-p1", type: "coding", tag: "编程题",
      q: "编程题：电机（STEP 接 2 号脚、DIR 接 3 号脚）正转 90° 后停 2 秒，一直重复。（要求用 for 循环）",
      solution: "void setup() {\n  pinMode(2, OUTPUT);\n  pinMode(3, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(3, HIGH);\n  for (int i = 0; i < 50; i++) {\n    digitalWrite(2, HIGH);\n    delayMicroseconds(200);\n    digitalWrite(2, LOW);\n    delay(5);\n  }\n  delay(2000);\n}",
      explain: "90° ÷ 1.8° = 50 步 → i < 50；每次循环里发一个脉冲（HIGH → delayMicroseconds(200) → LOW → delay(5)）；走完停 2 秒（delay(2000)）；loop 会一直重复。"
    },
    {
      id: "d3-p2", type: "coding", tag: "编程题",
      q: "编程题：用变量 steps 和 speed：正转 steps 步 → 停 2 秒 → 反转 steps 步 → 停 2 秒，一直来回（steps = 25、speed = 2）。",
      solution: "void setup() {\n  pinMode(2, OUTPUT);\n  pinMode(3, OUTPUT);\n}\n\nvoid loop() {\n  int speed = 2;\n  int steps = 25;\n  digitalWrite(3, HIGH);\n  for (int i = 0; i < steps; i++) {\n    digitalWrite(2, HIGH);\n    delayMicroseconds(200);\n    digitalWrite(2, LOW);\n    delay(speed);\n  }\n  delay(2000);\n  digitalWrite(3, LOW);\n  for (int i = 0; i < steps; i++) {\n    digitalWrite(2, HIGH);\n    delayMicroseconds(200);\n    digitalWrite(2, LOW);\n    delay(speed);\n  }\n  delay(2000);\n}",
      explain: "两个 for 都用同一个 steps；两处 delay 都用同一个 speed；改一个数字两处都变。HIGH 正转、LOW 反转。"
    }
  ]
};
