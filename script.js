const CONFIG = {
  name: "相遇亂世以外",
  qq: "3784696374",
  douyinId: "Zqh_GEM19910816",
  biliUid: "517295909",
  githubUser: "Qinghan0403",
  qrWechat: "./img/wx.png",
  qrQQ: "./img/qq.png",
  qrDouyin: "./img/dy.png",
  avatar: "",
  douyinAvatar: "",
  biliAvatar: "",
  counterNamespace: "xiangyu-luanshi",
  counterKey: "homepage"
};

const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function initClock() {
  const clockEl = $("clockText");
  const greetEl = $("greetingText");
  
  function update() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes().toString().padStart(2, '0');
    
    clockEl.textContent = `${h.toString().padStart(2, '0')}:${m}`;

    let greeting = "你好";
    if (h >= 5 && h < 9) greeting = "早上好";
    else if (h >= 9 && h < 12) greeting = "上午好";
    else if (h >= 12 && h < 14) greeting = "中午好";
    else if (h >= 14 && h < 18) greeting = "下午好";
    else if (h >= 18 && h < 24) greeting = "晚上好";
    else greeting = "夜深了";

    greetEl.textContent = greeting;
  }

  update();
  setInterval(update, 1000 * 30); 
}

async function initLocationAndWeather() {
  const locEl = $("locationText");
  const dividerEl = $("locDivider");
  const weatherEl = $("weatherText");
  const weatherDivEl = $("weatherDivider");

  const cachedCity = sessionStorage.getItem("user_city_cn");
  if (cachedCity) {
    locEl.textContent = `📍 ${cachedCity}`;
    locEl.style.display = "inline";
    dividerEl.style.display = "inline";
    fetchWeather(cachedCity);
    return;
  }

  locEl.style.display = "inline"; 

  const fetchWithTimeout = (url, timeout = 3500) => {
    return Promise.race([
      fetch(url),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), timeout))
    ]);
  };

  let cityStr = "";

  try {
    const res = await fetchWithTimeout("https://ip.useragentinfo.com/json");
    if (res.ok) {
      const data = await res.json();
      if (data && data.code === 200) {
        const prov = data.province || "";
        const city = data.city || "";
        if (prov && city) {
          cityStr = prov === city ? prov : `${prov} ${city}`;
        } else {
          cityStr = prov || city;
        }
      }
    }
  } catch (e) {}

  if (!cityStr) {
    try {
      const res = await fetchWithTimeout("https://api.vore.top/api/IPdata");
      if (res.ok) {
        const data = await res.json();
        if (data && data.code === 200 && data.ipdata) {
          const info1 = data.ipdata.info1 || ""; 
          const info2 = data.ipdata.info2 || ""; 
          const info3 = data.ipdata.info3 || ""; 
          if (info2 && info3) {
            cityStr = info2 === info3 ? info2 : `${info2} ${info3}`;
          } else {
            cityStr = info2 || info3 || info1;
          }
        }
      }
    } catch (e) {}
  }

  if (cityStr && cityStr !== "中国" && cityStr !== "局域网") {
    locEl.textContent = `📍 ${cityStr}`;
    dividerEl.style.display = "inline";
    sessionStorage.setItem("user_city_cn", cityStr);
    
    fetchWeather(cityStr);
  } else {
    locEl.style.display = "none";
  }

  async function fetchWeather(city) {
    try {
      let cityName = city.split(" ").pop().replace(/市|区|县|省/g, "");
      
      const res = await fetch(`https://api.vore.top/api/Weather?city=${encodeURIComponent(cityName)}`);
      const data = await res.json();
      
      if (data && data.code === 200 && data.data) {
        const temp = data.data.temp;
        const weather = data.data.weather;
        
        let emoji = "🌤️";
        if (weather.includes("晴")) emoji = "☀️";
        else if (weather.includes("云") || weather.includes("阴")) emoji = "☁️";
        else if (weather.includes("雨")) emoji = "🌧️";
        else if (weather.includes("雪")) emoji = "❄️";
        else if (weather.includes("雷")) emoji = "⛈️";
        else if (weather.includes("风")) emoji = "💨";
        else if (weather.includes("雾") || weather.includes("霾")) emoji = "🌫️";

        weatherEl.textContent = `${emoji} ${temp}°C`;
        weatherEl.style.display = "inline";
        weatherDivEl.style.display = "inline";
      }
    } catch (e) {}
  }
}

function makeFallback(text) {
  const letter = (text || "相").trim().charAt(0);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#86868b"/>
          <stop offset="1" stop-color="#1d1d1f"/>
        </linearGradient>
      </defs>
      <rect width="256" height="256" rx="128" fill="url(#g)"/>
      <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle"
        font-family="PingFang SC, Microsoft YaHei, Arial, sans-serif"
        font-size="104" font-weight="500" fill="#ffffff">${letter}</text>
    </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function qqAvatarUrl(qq) {
  return "https://q1.qlogo.cn/g?b=qq&nk=" + encodeURIComponent(qq) + "&s=640";
}

function fetchBiliAvatar(mid) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    let done = false;

    const cleanup = () => {
      try { delete window.callback; } catch (e) { window.callback = undefined; }
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    window.callback = (data) => {
      if (done) return;
      done = true;
      cleanup();
      if (data && data.code === 0 && data.data && data.data.card) {
        resolve(data.data.card.face || "");
      } else {
        reject(new Error("bili api error"));
      }
    };

    script.src =
      "https://api.bilibili.com/x/web-interface/card?mid=" +
      encodeURIComponent(mid) + "&jsonp=jsonp&callback=callback";

    script.onerror = () => {
      if (done) return;
      done = true;
      cleanup();
      reject(new Error("jsonp load error"));
    };

    document.head.appendChild(script);

    setTimeout(() => {
      if (done) return;
      done = true;
      cleanup();
      reject(new Error("jsonp timeout"));
    }, 8000);
  });
}

async function loadAvatar() {
  const img = $("avatar");
  const fallback = makeFallback(CONFIG.name);
  img.src = fallback;
  img.onerror = () => {
    img.onerror = null;
    img.src = fallback;
  };

  if (CONFIG.avatar) { img.src = CONFIG.avatar; $("modalAvatar").src = CONFIG.avatar; return; }
  if (CONFIG.douyinAvatar) { img.src = CONFIG.douyinAvatar; $("modalAvatar").src = CONFIG.douyinAvatar; return; }
  if (CONFIG.biliAvatar) { img.src = CONFIG.biliAvatar; $("modalAvatar").src = CONFIG.biliAvatar; return; }

  if (CONFIG.qq) {
    const qqUrl = qqAvatarUrl(CONFIG.qq);
    const ok = await new Promise((resolve) => {
      const test = new Image();
      test.onload = () => resolve(test.naturalWidth > 0);
      test.onerror = () => resolve(false);
      test.src = qqUrl;
      setTimeout(() => resolve(false), 5000);
    });
    if (ok) { img.src = qqUrl; $("modalAvatar").src = qqUrl; return; }
  }

  try {
    const face = await fetchBiliAvatar(CONFIG.biliUid);
    if (face) {
      const secureFace = face.replace(/^http:\/\//, "https://");
      img.src = secureFace;
      $("modalAvatar").src = secureFace;
    }
  } catch (e) {}
}

function initQrModal() {
  const modal = $("qrModal");
  const modalBox = $("modalContentBox");
  const closeBtn = $("modalClose");
  
  const modalQrWrapper = $("modalQrWrapper");
  const modalSingerContent = $("modalSingerContent");
  const modalSingerImg = $("modalSingerImg");

  const modalName = $("modalName");
  const modalRegion = $("modalRegion");
  const modalQrImage = $("modalQrImage");
  const modalTip = $("modalTip");
  
  const modalSingerName = $("modalSingerName");
  const modalSingerDesc = $("modalSingerDesc");
  const modalSingerBtn = $("modalSingerBtn");

  const QR_DATA = {
    wechat: {
      type: "qr",
      img: CONFIG.qrWechat,
      name: "相遇亂世以外",
      region: "中国香港 荃湾区",
      tip: "打开微信扫一扫，添加我为朋友",
      className: "qr-image qr-wechat"
    },
    qq: {
      type: "qr",
      img: CONFIG.qrQQ,
      name: "相遇亂世以外",
      region: `QQ: ${CONFIG.qq}`,
      tip: "打开 QQ 扫一扫，添加我为好友",
      className: "qr-image qr-qq"
    },
    douyin: {
      type: "qr",
      img: CONFIG.qrDouyin,
      name: "相遇亂世以外",
      region: `抖音号: ${CONFIG.douyinId}`,
      tip: "打开抖音扫一扫，关注我",
      className: "qr-image qr-douyin"
    },
    dzq: {
      type: "singer",
      name: "邓紫棋",
      region: "G.E.M. · 华语流行乐女歌手",
      desc: "邓紫棋拥有极具爆发力的嗓音和卓越的创作才华。从《泡沫》到《光年之外》，她的音乐融合了流行、R&B与摇滚，传递着坚韧与热爱。",
      link: "https://music.163.com/#/artist?id=7763",
      img: "./img/dzq.png"
    },
    cyx: {
      type: "singer",
      name: "陈奕迅",
      region: "Eason Chan · 华语流行乐男歌手",
      desc: "陈奕迅被誉为“歌神”接班人。他的歌声细腻深情，无论是《十年》的遗憾，还是《浮夸》的呐喊，总能精准击中听众的内心。",
      link: "https://music.163.com/#/artist?id=2116",
      img: "./img/cyx.png"
    }
  };

  function openModal(type, e) {
    const data = QR_DATA[type];
    if (!data) return;

    if (data.type === "qr") {
      modalQrWrapper.style.display = "block";
      modalSingerContent.style.display = "none";
      modalSingerImg.style.display = "none";

      modalName.textContent = data.name;
      modalRegion.textContent = data.region;
      modalQrImage.src = data.img;
      modalQrImage.className = data.className;
      modalTip.textContent = data.tip;
    } else {
      modalQrWrapper.style.display = "none";
      modalSingerContent.style.display = "block";
      
      modalSingerImg.style.display = "block";
      modalSingerImg.src = data.img;

      modalSingerName.textContent = data.name;
      modalSingerDesc.textContent = data.desc;
      modalSingerBtn.href = data.link;
    }
    
    if (e && e.clientX && e.clientY) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const offsetX = e.clientX - centerX;
      const offsetY = e.clientY - centerY;
      modalBox.style.transformOrigin = `calc(50% + ${offsetX}px) calc(50% + ${offsetY}px)`;
    } else {
      modalBox.style.transformOrigin = "center center";
    }

    void modalBox.offsetWidth;

    modal.classList.add("show");
    document.body.style.overflow = "hidden"; 
  }

  function closeModal() {
    modal.classList.remove("show");
    document.body.style.overflow = "";
  }

  $("tileWechat").addEventListener("click", (e) => openModal("wechat", e));
  $("tileQQ").addEventListener("click", (e) => openModal("qq", e));
  $("tileDouyin").addEventListener("click", (e) => openModal("douyin", e));
  $("heroQQ").addEventListener("click", (e) => { e.preventDefault(); openModal("qq", e); });
  
  $("tileDzq").addEventListener("click", (e) => openModal("dzq", e));
  $("tileCyx").addEventListener("click", (e) => openModal("cyx", e));

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

function isBlockedRepo(repo) {
  const name = String(repo.name || "").toLowerCase();
  const desc = String(repo.description || "").toLowerCase();
  const topics = Array.isArray(repo.topics) ? repo.topics.join(" ").toLowerCase() : "";
  const text = name + " " + desc + " " + topics;

  if (name.includes("github.io")) return true;
  if (name.includes("website")) return true;
  if (text.includes("github.io")) return true;
  if (desc.includes("website")) return true;
  return false;
}

const REPO_STYLES = {
  "ps-greenver.bat": { title: "PS 绿化工具", desc: "绿化 Ps（旧版 CS 系列）的实用小工具，建议以管理员身份运行。" },
  "windows-an_advanced_version_of_the_tree_directive_in_cmd": { title: "CMD 目录树高级版", desc: "Windows 下 CMD tree 指令的高级模仿版，提供类似 Linux 的目录树展示。" },
  "autoshutdown": { title: "自动关机工具", desc: "极简自动关机小工具。源自一款俄国应用，此版本已去除广告与内购，纯净无污染。" },
  "mouseeasyclicker-v1": { title: "鼠标连点器", desc: "F4 快捷连点器。此版本专注于左键连点，轻巧够用。" }
};

async function loadGithubRepos() {
  const listContainer = $("repoList");
  const user = CONFIG.githubUser;
  const profileUrl = "https://github.com/" + encodeURIComponent(user);

  try {
    const res = await fetch(
      "https://api.github.com/users/" + encodeURIComponent(user) + "/repos?sort=updated&per_page=100",
      { headers: { Accept: "application/vnd.github+json" } }
    );

    if (!res.ok) throw new Error("github api failed");

    const data = await res.json();
    const repos = (Array.isArray(data) ? data : [])
      .filter((r) => r && r.name && !r.fork)
      .filter((r) => !isBlockedRepo(r))
      .slice(0, 6);

    if (!repos.length) {
      listContainer.innerHTML = '<div class="repo-empty">这个账号下暂时没有可展示的公开作品。<br>可以直接前往 <a href="' + escapeHtml(profileUrl) + '" target="_blank" rel="noopener noreferrer">GitHub 主页</a> 查看。</div>';
      return;
    }

    listContainer.innerHTML = repos.map((r, i) => {
      const repoNameLower = r.name.toLowerCase();
      const customStyle = REPO_STYLES[repoNameLower] || {};
      const displayName = customStyle.title || r.name;
      const desc = customStyle.desc ? escapeHtml(customStyle.desc) : (r.description ? escapeHtml(r.description) : "暂无描述");

      return `
        <a class="repo-item reveal" style="--d:${(0.05 * i).toFixed(2)}s" href="${escapeHtml(r.html_url)}" target="_blank" rel="noopener noreferrer">
          <h3 class="repo-name" title="${escapeHtml(r.name)}">${escapeHtml(displayName)}</h3>
          <p class="repo-desc">${desc}</p>
        </a>`;
    }).join("");

    initReveal();
  } catch (e) {
    listContainer.innerHTML = '<div class="repo-empty">暂时无法加载 GitHub 作品。<br>可以直接前往 <a href="' + escapeHtml(profileUrl) + '" target="_blank" rel="noopener noreferrer">GitHub 主页</a> 查看。</div>';
  }
}

function countUp(el, target, duration) {
  duration = duration || 1000;
  if (reduceMotion || !Number.isFinite(target) || target < 1) {
    el.textContent = Number(target).toLocaleString("zh-CN");
    return;
  }
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * ease).toLocaleString("zh-CN");
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

async function loadVisitCount() {
  const el = $("visitorCount");
  const url = "https://abacus.jasoncameron.dev/hit/" + encodeURIComponent(CONFIG.counterNamespace) + "/" + encodeURIComponent(CONFIG.counterKey);

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("counter failed");
    const data = await res.json();
    if (typeof data.value !== "number") throw new Error("bad data");
    countUp(el, data.value);
  } catch (e) {
    el.textContent = "—";
  }
}

function initLinks() {
  const biliHref = "https://space.bilibili.com/" + encodeURIComponent(CONFIG.biliUid);
  const githubHref = "https://github.com/" + encodeURIComponent(CONFIG.githubUser);

  $("heroBili").href = biliHref;
  $("ghProfileLink").href = githubHref;

  $("year").textContent = new Date().getFullYear();
  $("navBrand").textContent = CONFIG.name;
  $("heroName").textContent = CONFIG.name;
  document.title = CONFIG.name;
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1700);
}

async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label + " 已复制");
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(label + " 已复制");
  }
}

function initTheme() {
  const root = document.documentElement;
  const btn = $("themeBtn");
  const meta = document.querySelector('meta[name="theme-color"]');
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  function apply(theme) {
    root.dataset.theme = theme;
    btn.setAttribute("aria-label", theme === "dark" ? "切换浅色模式" : "切换深色模式");
    if (meta) meta.setAttribute("content", theme === "dark" ? "#000000" : "#fbfbfd");
  }

  apply(saved || (prefersDark ? "dark" : "light"));

  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    apply(next);
  });
}

function initNav() {
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

let revealObserver = null;

function initReveal() {
  const items = document.querySelectorAll(".reveal:not(.in)");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  }

  items.forEach((el) => revealObserver.observe(el));
}

function initParallax() {
  if (reduceMotion) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const hero = $("hero");
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (y < 900) {
        hero.style.transform = "translateY(" + (y * 0.12).toFixed(1) + "px)";
        hero.style.opacity = String(Math.max(0, 1 - y / 640));
      }
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ===== 彩蛋：黑色遮罩 + 绿色文字放大 + 粒子消散 ===== */
function playEasterEgg() {
  if (document.querySelector(".egg-canvas")) return;

  const TEXT = "唯有忍耐到底的，必然得救";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;

  // 黑色遮罩
  const overlay = document.createElement("div");
  overlay.className = "egg-overlay";
  document.body.appendChild(overlay);
  void overlay.offsetWidth;
  overlay.classList.add("show");

  // Canvas
  const canvas = document.createElement("canvas");
  canvas.className = "egg-canvas";
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  // 字号与换行
  const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  const maxW = W * 0.86;
  let fontSize = Math.min(56, W * 0.085);
  ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
  let lines = [TEXT];

  if (ctx.measureText(TEXT).width > maxW) {
    const commaIdx = TEXT.indexOf("，");
    const breakAt = commaIdx > 0 && commaIdx < TEXT.length - 1 ? commaIdx : Math.ceil(TEXT.length / 2);
    lines = [TEXT.slice(0, breakAt), TEXT.slice(breakAt)];
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (w > maxW) fontSize *= maxW / w;
  }
  fontSize = Math.max(fontSize, 16);
  ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
  const lineHeight = fontSize * 1.4;
  const totalTextH = lines.length * lineHeight;
  const startY = H / 2 - totalTextH / 2 + lineHeight / 2;

  // 离屏采样
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const offCtx = off.getContext("2d");
  offCtx.font = ctx.font;
  offCtx.textAlign = "center";
  offCtx.textBaseline = "middle";
  offCtx.fillStyle = "#fff";
  lines.forEach((line, i) => offCtx.fillText(line, W / 2, startY + i * lineHeight));

  const gap = W < 640 ? 4 : 5;
  const imgData = offCtx.getImageData(0, 0, W, H).data;
  const particles = [];
  const cx = W / 2;
  const cy = H / 2;

  for (let y = 0; y < H; y += gap) {
    for (let x = 0; x < W; x += gap) {
      const idx = (y * W + x) * 4;
      if (imgData[idx + 3] > 100) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = 0.15 + Math.random() * 0.35;
        particles.push({
          ox: x,
          oy: y,
          vx: (dx / dist) * speed + (Math.random() - 0.5) * 0.25,
          vy: (dy / dist) * speed + (Math.random() - 0.5) * 0.25 - 0.12,
          size: (W < 640 ? 1.2 : 1.5) + Math.random() * 1.3,
          hue: 125 + Math.random() * 25,
          light: 50 + Math.random() * 25,
          delay: Math.random() * 120,
          life: 1200 + Math.random() * 700
        });
      }
    }
  }

  // 时间线
  const T_GROW_START = 100;
  const T_GROW_END = 1000;
  const T_PARTICLE_START = 1100;
  const T_FADE_OUT_START = 2900;
  const T_END = 3400;

  let startTime = null;
  let rafId = null;
  let ended = false;
  let fadingOut = false;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function cleanup() {
    if (ended) return;
    ended = true;
    if (rafId) cancelAnimationFrame(rafId);
    canvas.classList.add("fade-out");
    overlay.classList.add("fade-out");
    setTimeout(() => {
      canvas.remove();
      overlay.remove();
    }, 600);
    document.removeEventListener("keydown", onKeydown);
  }

  function onKeydown(e) {
    if (e.key === "Escape") cleanup();
  }
  document.addEventListener("keydown", onKeydown);

  function frame(now) {
    if (startTime === null) startTime = now;
    const t = now - startTime;

    if (t >= T_FADE_OUT_START && !fadingOut) {
      fadingOut = true;
      overlay.classList.add("fade-out");
      canvas.classList.add("fade-out");
    }

    ctx.clearRect(0, 0, W, H);

    if (t < T_PARTICLE_START) {
      // ===== 文字放大阶段 =====
      let p = 0;
      if (t > T_GROW_START) {
        p = Math.min(1, (t - T_GROW_START) / (T_GROW_END - T_GROW_START));
      }
      const scale = 0.35 + 0.65 * easeOutCubic(p);
      const alpha = Math.min(1, p * 2.2);

      if (alpha > 0) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.translate(-cx, -cy);
        ctx.globalAlpha = alpha;
        ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#4ade80";
        ctx.shadowColor = "rgba(74, 222, 128, 0.9)";
        ctx.shadowBlur = 20 + 24 * easeOutCubic(p);
        lines.forEach((line, i) => {
          ctx.fillText(line, cx, startY + i * lineHeight);
        });
        ctx.restore();
        ctx.shadowBlur = 0;
        ctx.shadowColor = "transparent";
      }
    } else {
      // ===== 粒子消散阶段 =====
      const pt = t - T_PARTICLE_START;
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < particles.length; i++) {
        const pa = particles[i];
        const localT = pt - pa.delay;
        if (localT < 0) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = `hsl(${pa.hue}, 92%, ${pa.light}%)`;
          ctx.fillRect(pa.ox - pa.size / 2, pa.oy - pa.size / 2, pa.size, pa.size);
          continue;
        }
        const lifeT = localT / pa.life;
        if (lifeT >= 1) continue;

        const px = pa.ox + pa.vx * localT;
        const py = pa.oy + pa.vy * localT;
        const alpha = 1 - lifeT * lifeT;
        const size = pa.size * (1 - lifeT * 0.6);

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = `hsl(${pa.hue}, 92%, ${pa.light}%)`;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }

    if (t < T_END) {
      rafId = requestAnimationFrame(frame);
    } else {
      cleanup();
    }
  }

  rafId = requestAnimationFrame(frame);
}

function initEasterEgg() {
  const trigger = document.querySelector(".hero-avatar");
  if (!trigger) return;

  const REQUIRED_CLICKS = 5;
  const RESET_MS = 1500;

  let count = 0;
  let resetTimer = null;

  function resetCount() {
    count = 0;
    clearTimeout(resetTimer);
    resetTimer = null;
  }

  function handleClick() {
    count += 1;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(resetCount, RESET_MS);

    if (count >= REQUIRED_CLICKS) {
      resetCount();
      playEasterEgg();
    }
  }

  trigger.setAttribute("tabindex", "0");
  trigger.setAttribute("role", "button");
  trigger.setAttribute("aria-label", "我的头像，点击看看会发生什么");
  trigger.addEventListener("click", handleClick);
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  });
}

initLinks();
initTheme();
initNav();
initClock();
initLocationAndWeather();
initQrModal();
initReveal();
initParallax();
initEasterEgg();
loadAvatar();
loadGithubRepos();
loadVisitCount();

$("copyQQ").addEventListener("click", () => copyText(CONFIG.qq, "QQ 号"));
$("copyDouyin").addEventListener("click", () => copyText(CONFIG.douyinId, "抖音号"));
$("copyBili").addEventListener("click", () => copyText(CONFIG.biliUid, "B站 UID"));