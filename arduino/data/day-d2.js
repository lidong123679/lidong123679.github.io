window.ARDUINO_DAYS = window.ARDUINO_DAYS || {};
window.ARDUINO_DAYS["d2"] = {
  id: "d2",
  day: "Day 2",
  date: "2026-12-29",
  title: "舵机（伺服电机）",
  note: "接线 · write · for 扫动 · 电位器 map · 串口 · 按键三档",
  questions: [
    {
      id: "d2-c1", type: "choice", tag: "通用基础", src: "ArduExams Q12",
      q: "想让程序暂停一会儿，用哪个命令？",
      options: ["pinMode()", "digitalWrite()", "delay()", "for()"],
      answer: 2,
      explain: "delay(毫秒) 让程序停下来等一会儿。"
    },
    {
      id: "d2-c2", type: "choice", tag: "通用基础", src: "ArduExams Q13",
      q: "哪一句能让程序停 1.5 秒？",
      options: ["delay(1.5)", "delay(15)", "delay(150)", "delay(1500)"],
      answer: 3,
      explain: "delay 的单位是毫秒：1500 毫秒 = 1.5 秒。"
    },
    {
      id: "d2-c3", type: "choice", tag: "setup/loop", src: "ArduExams Q15",
      q: "关于 setup()，下面哪一句是错的？",
      options: ["不写它程序也能跑", "上电时运行一次", "上电后它会一直不停地运行", "板子复位时它会重新运行"],
      answer: 2,
      explain: "setup() 只在开机时跑一次；一直循环跑的是 loop()。"
    },
    {
      id: "d2-c4", type: "choice", tag: "pinMode", src: "ArduExams Q36",
      q: "把数字 13 号脚设为“输出”，哪句对？",
      options: ["digitalWrite(13, 1)", "pinMode(13, INPUT);", "pinMode(13, OUTPUT);", "digitalRead(13, 1);"],
      answer: 2,
      explain: "设输入/输出模式用 pinMode(脚, OUTPUT)，OUTPUT 要全大写；digitalWrite 是输出高低电平。"
    },
    {
      id: "d2-c5", type: "choice", tag: "ADC", src: "ArduExams Q38",
      q: "UNO 的模拟读数范围是 0~1023，这是因为它的 ADC 是多少位？",
      options: ["8 位", "10 位", "12 位", "16 位"],
      answer: 1,
      explain: "10 位 = 2 的 10 次方 = 1024 个刻度，所以是 0~1023。"
    },
    {
      id: "d2-c6", type: "choice", tag: "INPUT_PULLUP", src: "ArduExams Q55",
      q: "按键用 INPUT_PULLUP 接法，按下时 digitalRead 读到什么？",
      options: ["0（LOW）", "1（HIGH）", "读不到", "255"],
      answer: 0,
      explain: "内部上拉 = 没按时 HIGH(1)；按下接地变 LOW(0)。"
    },
    {
      id: "d2-c7", type: "choice", tag: "delay", src: "ArduExams Q74",
      q: "delay(1000) 里的 1000 是什么单位？",
      options: ["微秒", "秒", "分", "毫秒"],
      answer: 3,
      explain: "delay 的单位是毫秒，1000 毫秒 = 1 秒。"
    },
    {
      id: "d2-j1", type: "judge", tag: "舵机概念",
      q: "判断：舵机是“定位型伺服电机”，转到指定角度后就会停住，不会像电风扇那样一直转圈。",
      answer: true,
      explain: "对。舵机内部有位置反馈，转到目标角度就停。"
    },
    {
      id: "d2-j2", type: "judge", tag: "delay",
      q: "判断：把 delay(15) 改成 delay(5)，舵机会扫得更慢。",
      answer: false,
      explain: "错。等的时间变短 → 扫得更快（快 3 倍）。"
    },
    {
      id: "d2-j3", type: "judge", tag: "舵机极限",
      q: "判断：myServo.write(200) 会让舵机一直转下去。",
      answer: false,
      explain: "错。舵机只认 0~180，超过 180 会被限在 180（最大）就不动了。"
    },
    {
      id: "d2-f1", type: "fill", tag: "接线",
      q: "填空：舵机 PWM（信号线，橙/黄）接 UNO 的 ___ 号脚；V+（红）接 ___；GND（棕/黑）接 ___。",
      answer: "9 号脚；5V；GND",
      explain: "attach(9) 对应 9 号脚；电源接 5V；地接 GND。"
    },
    {
      id: "d2-f2", type: "fill", tag: "角度",
      q: "填空：write(0) 摆臂朝 ___，write(90) 朝 ___，write(180) 朝 ___。",
      answer: "上；右；下",
      explain: "Wokwi 里的摆放：0° 朝上、90° 朝右、180° 朝下。"
    },
    {
      id: "d2-f3", type: "fill", tag: "电位器",
      q: "填空：analogRead(A0) 读到的是 ___ 到 ___ 之间的整数；map(knob, 0, 1023, 0, 180) 在把 ___ 换算成 ___。",
      answer: "0；1023；旋钮读数（0~1023）；角度（0~180）",
      explain: "analogRead 是 10 位 ADC → 0~1023；map 就是等比例换刻度。"
    },
    {
      id: "d2-f4", type: "fill", tag: "for 循环",
      q: "填空：for (int angle = 30; angle <= 150; angle += 1) 的大括号里内容会执行 ___ 次。",
      answer: "121 次",
      explain: "30、31、…、150：150 − 30 + 1 = 121 次。"
    },
    {
      id: "d2-f5", type: "fill", tag: "串口",
      q: "填空：if (Serial.available() > 0) 是在判断 ___；昨天没用 Serial.parseInt()，改用 Serial.readStringUntil('\\n') 读到回车，再用 ___ 把文字变成数字。",
      answer: "有没有收到串口消息；line.toInt()",
      explain: "parseInt 会被回车多读出一个 0，所以改成按行读再 toInt。"
    },
    {
      id: "d2-f6", type: "fill", tag: "按键",
      q: "填空：pinMode(2, INPUT_PULLUP) 之后，没按时 digitalRead(2) 读到 ___，按下时读到 ___；delay(300) 是为了防止 ___。",
      answer: "HIGH（1）；LOW（0）；手抖/按键抖动导致一次按成两档",
      explain: "上拉电阻让没按时为高电平；按下接地变低；delay(300) 等 300ms 再读下一次，挡掉抖动。"
    },
    {
      id: "d2-r1", type: "code", tag: "for 循环",
      q: "读代码：下面这段为什么不会“慢慢扫”，而是在两头跳？",
      code: "for (int angle = 0; angle <= 180; angle += 2)\n  myServo.write(angle);\ndelay(15);",
      answer: "少了 { }：for 后面没有大括号时只管紧跟的一句，所以只有 myServo.write(angle) 在循环里；delay(15) 在循环外面，只等了一次 → 舵机瞬间从 0 跳到 180，然后等 15ms 再从头来。",
      explain: "两句都要循环，必须用 { } 包起来；不带大括号的 for 只管它后面那一句。"
    },
    {
      id: "d2-r2", type: "code", tag: "按键",
      q: "读代码：开机停在 0°。按 1 下、2 下、3 下、4 下之后，摆臂分别转到多少度？",
      code: "#include <Servo.h>\n\nServo myServo;\nint step = 0;\n\nvoid setup() {\n  myServo.attach(9);\n  pinMode(2, INPUT_PULLUP);\n  myServo.write(0);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    step = step + 1;\n    if (step > 2) {\n      step = 0;\n    }\n    if (step == 0) myServo.write(0);\n    if (step == 1) myServo.write(90);\n    if (step == 2) myServo.write(180);\n    delay(300);\n  }\n}",
      answer: "1 下 → 90°；2 下 → 180°；3 下 → 0°；4 下 → 90°",
      explain: "step 初始 0：每按一下 +1，超过 2 回到 0；step=0 → 0°，step=1 → 90°，step=2 → 180°。"
    },
    {
      id: "d2-p1", type: "coding", tag: "for 循环",
      q: "编程题：让舵机（9 号脚）在 30°~150° 之间来回慢慢扫：每步 1°、每步等 20ms、一直循环。",
      solution: "#include <Servo.h>\n\nServo myServo;\n\nvoid setup() {\n  myServo.attach(9);\n}\n\nvoid loop() {\n  for (int angle = 30; angle <= 150; angle += 1) {\n    myServo.write(angle);\n    delay(20);\n  }\n  for (int angle = 150; angle >= 30; angle -= 1) {\n    myServo.write(angle);\n    delay(20);\n  }\n}",
      explain: "两个 for：一个 30→150 用 angle += 1，一个 150→30 用 angle -= 1；每个 for 里都是 write(angle) + delay(20)；loop 让它反复来回。"
    },
    {
      id: "d2-p2", type: "coding", tag: "电位器",
      q: "编程题：用电位器（接 A0）控制舵机（9 号脚）的角度：旋钮读数 0~1023 要换算成 0~180 度。",
      solution: "#include <Servo.h>\n\nServo myServo;\nint knob;\n\nvoid setup() {\n  myServo.attach(9);\n}\n\nvoid loop() {\n  knob = analogRead(A0);\n  int angle = map(knob, 0, 1023, 0, 180);\n  myServo.write(angle);\n  delay(15);\n}",
      explain: "analogRead(A0) 读 knob → map(knob, 0, 1023, 0, 180) 换成 angle → myServo.write(angle)。"
    }
  ]
};
