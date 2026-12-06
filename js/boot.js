/* ---------- BOOT: заставка в стиле AMI BIOS ----------
   1. Строки POST печатаются по очереди (счётчик памяти, проверка "устройств").
   2. Экран очищается, рисуется окно с полосой загрузки и надписью LOAD SUCCESS.
   3. Заставка гаснет, main.js показывает страницу (window.SolathBoot.revealed).
   Любая клавиша или касание ускоряют заставку. */
(() => {
  "use strict";

  let resolveRevealed;
  window.SolathBoot = {
    revealed: new Promise((r) => { resolveRevealed = r; }),
  };

  const root = document.getElementById("boot");
  const screen = document.getElementById("boot-screen");
  const idEl = document.getElementById("boot-id");
  const win = document.getElementById("boot-win");
  const fill = document.getElementById("boot-fill");
  const pct = document.getElementById("boot-pct");
  const msg = document.getElementById("boot-msg");

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!root || !screen || !win || reduced) {
    if (root) root.remove();
    resolveRevealed();
    return;
  }

  const pad2 = (n) => String(n).padStart(2, "0");
  let speed = 0.55;    // множитель задержек: меньше = быстрее
  let skipped = false;
  let finished = false;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms * speed));
  // Окно "LOAD SUCCESS" после пропуска идёт чуть быстрее, но не мгновенно.
  const sleepWin = (ms) => new Promise((r) => setTimeout(r, ms * (skipped ? 0.3 : 0.8)));

  const skip = () => {
    if (skipped) return;
    skipped = true;
    speed = 0.06;
  };
  const SKIP_EVENTS = ["keydown", "pointerdown"];
  SKIP_EVENTS.forEach((e) => window.addEventListener(e, skip));

  /* ----- вывод в экран ----- */
  const cursor = document.createElement("span");
  cursor.className = "boot-cur";
  cursor.textContent = "_";

  function print(html = "") {
    const holder = document.createElement("span");
    holder.innerHTML = html + "\n";
    screen.append(holder);
    screen.append(cursor);
    screen.scrollTop = screen.scrollHeight;
    return holder;
  }

  const dots = (label, status, width = 36) => {
    const gap = Math.max(2, width - label.length - status.length - 2);
    return `${label} ${".".repeat(gap)} <span class="w">${status}</span>`;
  };

  function finish() {
    if (finished) return;
    finished = true;
    SKIP_EVENTS.forEach((e) => window.removeEventListener(e, skip));
    root.classList.add("is-leaving");
    resolveRevealed();
    setTimeout(() => {
      root.remove();
      resolveRevealed();
    }, 650);
  }

  /* ----- сценарий ----- */
  async function post() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(2);
    const mm = pad2(now.getMonth() + 1);
    const dd = pad2(now.getDate());
    const date = `${mm}/${dd}/${yy}`;
    idEl.textContent = `63-${mm}${dd}-000001-00101111-${mm}${dd}${yy}-SOLATH-Y2KC`;

    print(`<span class="w">SOLATHBIOS</span>(C)${now.getFullYear()} THIS IS NOT REAL BIOS corp.`);
    await sleep(260);
    print(`BIOS Date: ${date} Ver: 08.00.15`);
    await sleep(160);
    print("CPU : А че читаем?(tm) Varenik 6-7000X3D");
    print(" Speed : 4.2 GHz");
    print(" Cooler : крутится, и ладно");
    await sleep(320);
    print();
    print(`Press <span class="w">DEL</span> to run Setup`);
    print(`Press <span class="w">F1</span> to pretend you can fix it`);
    print(`Press <span class="w">ANY KEY</span> or <span class="w">TAP</span> to skip POST`);
    await sleep(380);
    print();

    // Счётчик памяти: одна строка, число растёт.
    const mem = print("Memory Test : 0K");
    const total = 16384;
    const steps = 40;
    for (let k = 1; k <= steps; k++) {
      mem.textContent = `Memory Test : ${String(Math.round((total * k) / steps)).padStart(5, " ")}K\n`;
      await sleep(28);
    }
    mem.innerHTML = `Memory Test : ${total}K <span class="w">OK</span>\n`;
    await sleep(200);

    print("Initializing USB Controllers .. Done.");
    await sleep(380);
    print(`${total}MB <span class="w">OK</span> (Chrome съел 15000)`);
    await sleep(300);
    print();
    print("Auto-Detecting Pri Master..IDE Hard Disk");
    await sleep(420);
    print("Auto-Detecting Pri Slave...Not Detected");
    await sleep(320);
    print();

    // Шуточные проверки.
    const jokes = [
      ["Checking coffee level", "LOW"],
      ["Detecting motivation", "NOT FOUND"],
      ["Detecting sleep", "ERROR 404"],
      ["Searching for bugs", "0 found"],
      ["Compiling excuses", "OK"],
      ["Reading README.md", "SKIPPED"],
    ];
    for (const [label, status] of jokes) {
      print(dots(label, status));
      await sleep(230);
    }
    await sleep(200);
    print();

    // Шрифты ждём по-настоящему (но не дольше 2.5 с), остальные пункты - часть сценария.
    const fontsReady = document.fonts && document.fonts.ready
      ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))])
      : Promise.resolve();
    const list = [
      ["Loading fonts", fontsReady],
      ["Loading data/config.json"],
      ["Loading ascii-title.js"],
      ["Loading ascii-about.js"],
      ["Feeding the C# compiler"],
      ["Downloading more RAM"],
      ["Connecting api.github.com"],
    ];
    for (const [label, wait] of list) {
      print(dots(label, "OK"));
      await Promise.all([sleep(210), wait]);
    }
    await sleep(260);
    print();
    print(`<span class="w">WARNING:</span> figma-bombezh detected`);
    await sleep(500);
    print("Booting from SOLATH-DISK...");
    await sleep(650);
  }

  async function successWindow() {
    screen.classList.add("off");
    idEl.classList.add("off");
    await sleep(260);

    win.hidden = false;
    await sleepWin(550);

    for (let p = 0; p <= 100; p += 4) {
      fill.style.width = `${p}%`;
      pct.textContent = `${p}%`;
      await sleepWin(32);
    }
    win.classList.add("is-success");
    await sleepWin(700);

    msg.textContent = "Starting SOLATH-PAGE...";
    await sleepWin(1000);
  }

  (async () => {
    try {
      await post();
      await successWindow();
    } catch (_) {
      /* при любой ошибке просто открываем страницу */
    } finally {
      finish();
    }
  })();

  // Запасной выход: заставка не должна блокировать страницу.
  setTimeout(finish, 25000);
})();
