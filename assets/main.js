// Light / dark mode toggle (respects system preference until toggled)
(function themeToggle() {
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

  function currentTheme() {
    return root.getAttribute("data-theme") || (systemDark() ? "dark" : "light");
  }

  if (saved === "light" || saved === "dark") {
    root.setAttribute("data-theme", saved);
  }

  const sidebar = document.querySelector(".prompt-bar");
  if (!sidebar) return;

  // Replace sidebar <img> with crisp theme-reactive ts. wordmark
  const markImg = sidebar.querySelector(".brand-mark");
  if (markImg && markImg.tagName === "IMG") {
    const wm = document.createElement("span");
    wm.className = "wordmark";
    wm.innerHTML = `ts<span class="wm-dot">.</span>`;
    markImg.replaceWith(wm);
  }

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "theme-toggle";
  btn.setAttribute("aria-label", "Toggle light/dark theme");

  function renderLabel() {
    const mode = currentTheme();
    btn.textContent = mode === "dark" ? "☀ light" : "☾ dark";
  }
  renderLabel();

  btn.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    renderLabel();
  });

  sidebar.appendChild(btn);
})();

// Live Hong Kong clock
(function hktClock() {
  const clockEl = document.getElementById("hkt-clock");
  if (!clockEl) return;

  function tick() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Hong_Kong",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    clockEl.textContent = fmt.format(now);
  }

  tick();
  setInterval(tick, 30_000);
})();

// Hydrate live GitHub star counts (silent fallback to static values).
(async function hydrateStars() {
  const rows = document.querySelectorAll("[data-repo]");
  if (!rows.length) return;

  try {
    const res = await fetch("https://api.github.com/users/sudhamstarun/repos?per_page=100");
    if (!res.ok) return;
    const repos = await res.json();
    const stars = new Map(repos.map((r) => [r.name, r.stargazers_count]));

    rows.forEach((row) => {
      const n = stars.get(row.getAttribute("data-repo"));
      const el = row.querySelector(".repo-star");
      if (el && typeof n === "number" && n > 0) {
        el.textContent = `★ ${n}`;
      }
    });
  } catch {
    // keep static counts
  }
})();

// Vim-style g+key navigation (when not typing in an input)
(function vimNav() {
  let pendingG = false;
  let timer = null;
  const base = location.pathname.match(/^\/(career|work|games|writing)(\/|$)/) ? "../" : "./";

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "/") {
      const input = document.getElementById("cmd-input");
      if (input) {
        e.preventDefault();
        input.focus();
      }
      return;
    }

    if (e.key === "g" && !pendingG) {
      pendingG = true;
      clearTimeout(timer);
      timer = setTimeout(() => { pendingG = false; }, 800);
      return;
    }

    if (pendingG) {
      pendingG = false;
      clearTimeout(timer);
      if (e.key === "h") location.href = base;
      else if (e.key === "c") location.href = `${base}career/`;
      else if (e.key === "w") location.href = `${base}work/`;
      else if (e.key === "n") location.href = `${base}writing/`;
    }
  });
})();

// Interactive mini shell (with cd navigation, tab autocomplete & history)
(function miniShell() {
  const input = document.getElementById("cmd-input");
  const out = document.getElementById("cmd-out");
  if (!input || !out) return;

  const history = [];
  let histIdx = -1;

  const routes = {
    home: "./",
    "~": "./",
    career: "career/",
    work: "work/",
    notes: "writing/",
    writing: "writing/",
  };

  const commands = {
    help: () =>
      "commands: whoami, ls, cd <dir>, takes, gear, setup, open <github|linkedin>, contact, clear",
    whoami: () =>
      "tarun — senior ai engineer in hong kong. local models, x100vi, keyboards, coffee, games.",
    ls: () =>
      "career/   work/   writing/   .dotfiles   local-ai/",
    gear: () =>
      "camera:   fujifilm x100vi\ncompute:  apple silicon (ollama + mlx + pi)\nrig:      ghostty · tmux · neovim · zsh · starship\ncoffee:   the real dependency before git pull",
    setup: () =>
      "os:     macOS (apple silicon)\nterm:   ghostty + jetbrains mono\nmux:    tmux (prefix ctrl-a)\neditor: neovim (lazy.nvim)\nshell:  zsh + starship\ntheme:  catppuccin mocha",
    contact: () =>
      "email:    tarun.sudhams1997@gmail.com\ngithub:   github.com/sudhamstarun\nlinkedin: linkedin.com/in/tarun-sudhams-560a6815a",
    takes: () => {
      const quotes = [
        "most 'ai apps' are a prompt and a billing page. run it local.",
        "fixed 23mm on the x100vi beats carrying three lenses you never swap.",
        "if your keyboard doesn't sound slightly unreasonable, why bother.",
        "bad coffee is a production incident.",
        "less framework, more shipping.",
        "kebab-case > snake_case for urls. not taking questions.",
      ];
      return quotes[Math.floor(Math.random() * quotes.length)];
    },
    sudo: () => "nice try. this incident will be reported.",
    rm: () => "no deleting my homepage, please.",
  };

  const autocompletePool = [
    ...Object.keys(commands),
    "clear",
    "cd career",
    "cd work",
    "cd notes",
    "open github",
    "open linkedin",
  ];

  function print(cmdText, replyText) {
    const block = document.createElement("div");
    const cmdLine = document.createElement("div");
    cmdLine.innerHTML = `<span class="cmd">$</span> `;
    cmdLine.appendChild(document.createTextNode(cmdText));

    const resLine = document.createElement("div");
    resLine.className = "dim";
    resLine.textContent = replyText;

    block.appendChild(cmdLine);
    block.appendChild(resLine);
    out.appendChild(block);

    while (out.children.length > 4) {
      out.removeChild(out.firstChild);
    }
  }

  function run(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    histIdx = history.length;

    const parts = line.split(/\s+/);
    const key = parts[0].toLowerCase();
    const arg = (parts[1] || "").toLowerCase().replace(/\/$/, "");

    if (key === "clear") {
      out.innerHTML = "";
      return;
    }

    if (key === "cd") {
      if (routes[arg]) {
        print(line, `-> ${routes[arg]}`);
        setTimeout(() => { location.href = routes[arg]; }, 160);
      } else {
        print(line, `cd: no such directory: ${arg || "(empty)"}. try career, work, notes.`);
      }
      return;
    }

    if (key === "open") {
      if (arg === "github") {
        window.open("https://github.com/sudhamstarun", "_blank", "noopener");
        print(line, "opening github.com/sudhamstarun ...");
      } else if (arg === "linkedin") {
        window.open("https://www.linkedin.com/in/tarun-sudhams-560a6815a/", "_blank", "noopener");
        print(line, "opening linkedin ...");
      } else {
        print(line, "usage: open <github|linkedin>");
      }
      return;
    }

    const reply = commands[key]
      ? commands[key]()
      : `command not found: ${key}. try 'help'.`;
    print(line, reply);
  }

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      run(input.value);
      input.value = "";
    } else if (e.key === "ArrowUp") {
      if (histIdx > 0) {
        histIdx -= 1;
        input.value = history[histIdx];
      }
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (histIdx < history.length - 1) {
        histIdx += 1;
        input.value = history[histIdx];
      } else {
        histIdx = history.length;
        input.value = "";
      }
      e.preventDefault();
    } else if (e.key === "Tab") {
      const val = input.value.toLowerCase();
      const match = autocompletePool.find((c) => c.startsWith(val) && c !== val);
      if (match) {
        e.preventDefault();
        input.value = match;
      }
    }
  });

  document.querySelectorAll("[data-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      run(btn.getAttribute("data-cmd"));
      input.focus();
    });
  });
})();
