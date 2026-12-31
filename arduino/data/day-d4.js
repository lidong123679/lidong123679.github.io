window.ARDUINO_DAYS = window.ARDUINO_DAYS || {};
window.ARDUINO_DAYS["d4"] = {
  id: "d4",
  day: "Day 4",
  date: "2026-12-31",
  title: "直流电机（LED 替身）",
  note: "digitalWrite 开关 · analogWrite PWM 调速（0~255）· for 渐亮呼吸 · analogRead(A0) 读旋钮 · map 换算 · if/else 闸门",
  questions: [
    {
      id: "d4-c1", type: "choice", tag: "PWM 数值",
      q: "analogWrite(9, 128) 和 analogWrite(9, 255)，灯（电机）会怎样？",
      options: ["一样亮", "128 半亮、255 全亮", "128 全亮、255 半亮", "128 灭、255 半亮"],
      answer: 1,
      explain: "analogWrite 给 0~255 共 256 档：0 灭、128 约一半、255 全亮（100% 通电）。"
    },
    {
      id: "d4-c2", type: "choice", tag: "PWM 脚",
      q: "为什么 T3 用 analogWrite 时，要把线从 D2 挪到 D9？",
      options: ["D2 坏了", "D2 没有 ~ 不是 PWM 脚，不支持 analogWrite", "D9 比 D2 电流大", "analogWrite 只能接 D9"],
      answer: 1,
      explain: "UNO 上带 ~ 的 PWM 脚是 3、5、6、9、10、11；D2 没有 ~，不能 analogWrite。"
    },
    {
      id: "d4-c3", type: "choice", tag: "电位器",
      q: "analogRead(A0) 读到的是 5V 时，返回值大约是多少？",
      options: ["5", "255", "1023", "512"],
      answer: 2,
      explain: "analogRead 把 0~5V 换成 0~1023 的整数：0V→0，5V→1023，中间约 2.5V→512。"
    },
    {
      id: "d4-c4", type: "choice", tag: "map",
      q: "map(v, 0, 1023, 0, 255) 里的 1023 和 255 分别代表什么？",
      options: ["输入范围的上限 1023、输出范围的上限 255", "两个引脚编号", "延迟的毫秒数", "灯的两种颜色"],
      answer: 0,
      explain: "map(值, 输入最小, 输入最大, 输出最小, 输出最大)：把 0~1023 这一把尺等比例缩成 0~255。"
    },
    {
      id: "d4-c5", type: "choice", tag: "PWM 脚",
      q: "下面哪个 UNO 引脚可以 analogWrite 调亮度？",
      options: ["2 号脚", "4 号脚", "9 号脚", "13 号脚"],
      answer: 2,
      explain: "带 ~ 的 3、5、6、9、10、11 才行，9 号脚就是今天用的那个。"
    },
    {
      id: "d4-c6", type: "choice", tag: "if 闸门",
      q: "T8 里 if (v > 512) { … } else { analogWrite(9, 0); }，旋钮在左半边（比如 v=300）时灯会怎样？",
      options: ["全亮", "半亮", "灭（停）", "一闪一闪"],
      answer: 2,
      explain: "300 不大于 512 → 走 else → analogWrite(9, 0) → 灭。左半边始终灭，过了 512 才按比例调速。"
    },
    {
      id: "d4-c7", type: "choice", tag: "map",
      q: "T8 的 map(v, 512, 1023, 0, 255)：当 v 刚好 = 512 时，输出是多少？",
      options: ["0", "128", "255", "512"],
      answer: 0,
      explain: "新尺的起点 512 对应 0：刚过闸门时最弱，越往右越大，1023 时是 255。"
    },
    {
      id: "d4-j1", type: "judge", tag: "digitalWrite",
      q: "判断：digitalWrite(9, HIGH) 和 analogWrite(9, 255) 亮度效果一样（都是全亮）。",
      answer: true,
      explain: "对。digitalWrite HIGH = 100% 通电 ≈ analogWrite 255（100% 占空比）。区别是 analogWrite 还能给中间 256 档。"
    },
    {
      id: "d4-j2", type: "judge", tag: "for 倒计时",
      q: "判断：for (int i = 255; i >= 0; i--) 会让 i 从 255 一路减到 0，灯越来越暗。",
      answer: true,
      explain: "对。i-- 是减 1，i>=0 是条件，i 越来越小 → analogWrite 的数越来越小 → 越来越暗。"
    },
    {
      id: "d4-j3", type: "judge", tag: "else",
      q: "判断：else 后面可以直接跟圆括号，写成 } else (analogWrite(9, 0); 。",
      answer: false,
      explain: "错。else 后面要跟大括号 { }：} else { analogWrite(9, 0); }，否则报 expected ')' before ';'。"
    },
    {
      id: "d4-j4", type: "judge", tag: "模拟脚",
      q: "判断：A0 就是数字脚 0（TX），只是换了个名字。",
      answer: false,
      explain: "错。A0~A5 是另一排 ANALOG IN 模拟输入脚，专门读 0~5V 连续电压；数字 0 号脚是 TX（RX/TX 那排）。"
    },
    {
      id: "d4-j5", type: "judge", tag: "真电机",
      q: "判断：真直流电机可以直接插到 UNO 引脚上让它转。",
      answer: false,
      explain: "错。UNO 引脚只能输出几十毫安，电机要几百毫安到几安，必须用三极管/MOSFET 或 L298N 驱动板当“小电流控大电流”的开关。"
    },
    {
      id: "d4-f1", type: "fill", tag: "接线",
      q: "填空：今天的 LED 一端经 220Ω 电阻接 UNO 的 ___ 号脚（PWM 脚），另一端（短脚）接 GND；电位器 VCC 接 5V、GND 接 GND、SIG 接 ___。",
      answer: "9；A0",
      explain: "D9 是 PWM 脚能 analogWrite；电位器中间抽头 SIG 送进模拟脚 A0 让 analogRead 读。"
    },
    {
      id: "d4-f2", type: "fill", tag: "数值范围",
      q: "填空：analogWrite 的输出范围是 0~___；analogRead 读回来的范围是 0~___。",
      answer: "255；1023",
      explain: "analogWrite：8 位，0~255；analogRead：10 位，0~1023。所以中间要用 map 换算。"
    },
    {
      id: "d4-f3", type: "fill", tag: "map",
      q: "填空：把旋钮 0~1023 换算成亮度 0~255 的写法是 map(v, 0, 1023, ___, ___)。",
      answer: "0；255",
      explain: "map(v, 输入最小, 输入最大, 输出最小, 输出最大)。五个参数直接排进去，不要再套括号。"
    },
    {
      id: "d4-f4", type: "fill", tag: "PWM 脚",
      q: "填空：UNO 上带 ~ 的 6 个 PWM 脚是 3、5、6、___、10、___。",
      answer: "9；11",
      explain: "板子上印着 ~ 的那几个脚：3、5、6、9、10、11。"
    },
    {
      id: "d4-f5", type: "fill", tag: "呼吸灯",
      q: "填空：渐亮写 for (int i = 0; i <= ___; i++)；渐暗写 for (int i = 255; i >= 0; i___)。",
      answer: "255；--",
      explain: "渐亮 i 从 0 数到 255（i++）；渐暗 i 从 255 倒回 0（i--）。"
    },
    {
      id: "d4-r1", type: "code", tag: "读代码",
      q: "读代码：旋钮拧在 v = 700 时，灯是什么状态？",
      code: "void loop() {\n  int v = analogRead(A0);\n  if (v > 512) {\n    analogWrite(9, map(v, 512, 1023, 0, 255));\n  } else {\n    analogWrite(9, 0);\n  }\n}",
      answer: "亮，但不是最亮：v=700 在 512~1023 右半边里偏左，大约 map→90 多，弱弱地亮",
      explain: "700>512 走 if；map(700,512,1023,0,255) ≈ (700−512)/(1023−512)×255 ≈ 94，约三分之一档 → 微亮。拧到 1023 才 255 全亮。"
    },
    {
      id: "d4-r2", type: "code", tag: "找错",
      q: "找错：下面这段为什么会编译不过？错在哪？",
      code: "void loop() {\n  int v = analogRead(A0);\n  analogWrite(9, map((v, 512, 1023, 0, 255)));\n}",
      answer: "map 多套了一层括号：map((v, 512, 1023, 0, 255)) → 报 too few arguments to function 'map'",
      explain: "括号里的 v,512,... 被逗号运算成一个数（255），map 只收到 1 个参数；正确写法：analogWrite(9, map(v, 512, 1023, 0, 255));"
    },
    {
      id: "d4-p1", type: "coding", tag: "编程题",
      q: "编程题：9 号脚接 LED（电阻 220Ω）。写一个呼吸灯：从灭慢慢变到最亮，再从最亮慢慢回到灭，一直重复。",
      solution: "void setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  for (int i = 0; i <= 255; i++) {\n    analogWrite(9, i);\n    delay(10);\n  }\n  for (int i = 255; i >= 0; i--) {\n    analogWrite(9, i);\n    delay(10);\n  }\n}",
      explain: "第一个 for 让 i 从 0 数到 255（渐亮），第二个 for 让 i 从 255 倒回 0（渐暗）；每次 delay(10) 停 10 毫秒就能看清渐变。"
    },
    {
      id: "d4-p2", type: "coding", tag: "编程题",
      q: "编程题：电位器接 A0、LED 接 D9。旋钮在左半边（v ≤ 512）灯灭；拧过一半后，越往右越亮，拧到头最亮。",
      solution: "void setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  int v = analogRead(A0);\n  if (v > 512) {\n    analogWrite(9, map(v, 512, 1023, 0, 255));\n  } else {\n    analogWrite(9, 0);\n  }\n}",
      explain: "if 当闸门：v>512 才干活；map 只换算右半边 512~1023 → 0~255；else 关灯。注意 map 五个数直接排进去，else 后面跟的是大括号 {。"
    }
  ]
};
