"use strict";
document.documentElement.classList.add("js");

/* =====================================================================
   SETTINGS
   ===================================================================== */
// A video that is always shown in the video panel. Examples:
//   "video/intro.mp4"                    (a file inside your project)
//   "https://youtu.be/XXXXXXXXXXX"       (YouTube or Vimeo link)
// Leave it empty and visitors can add their own video.
const VIDEO_SRC = "";

const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
function copy(text, btn) {
  const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
  const done = msg => { btn.textContent = msg; setTimeout(() => { btn.textContent = label; }, 2200); };
  try { navigator.clipboard.writeText(text).then(() => done("Copied"), () => done("Select the text and copy it")); }
  catch (e) { done("Select the text and copy it"); }
}

/* =====================================================================
   1. INTRO: the logo comes first, then "BEYOND ROLEXA" is typed under it
   ===================================================================== */
(() => {
  const intro = $("top"), img = $("logoImg"), nameEl = $("name");
  const WORD = "BEYOND ROLEXA";

  // If logo.jpg is missing, draw the logo with code instead
  const G = "#4a8a55", B = "#c68a3c", S = "#ead7af";
  function drawnLogo() {
    const traces = [["M20 -60V-130L20 -172", G, 20, -182], ["M45 -60V-105L65 -125V-160", B, 65, -170],
      ["M75 -55V-90L115 -130V-150", G, 115, -160], ["M110 -50L140 -80H180", B, 190, -80],
      ["M140 -30H165L190 -55H212", S, 222, -55], ["M145 -8H230", G, 240, -8]];
    const leaf = (x, y, r, d) => `<g transform="translate(${x} ${y}) rotate(${r})"><path class="lf" style="animation-delay:${d}s" fill="${G}" d="M-19 0Q0 -17 19 0Q0 17 -19 0Z"/></g>`;
    const quarter = traces.map((t, i) => `<path class="tr" pathLength="1" style="animation-delay:${i * .12}s" stroke="${t[1]}" d="${t[0]}"/>
      <circle class="nd" style="animation-delay:${1 + i * .12}s" cx="${t[2]}" cy="${t[3]}" r="8" fill="none" stroke="${t[1]}" stroke-width="4"/>`).join("")
      + leaf(92, -122, -50, 1.4) + leaf(158, -106, -30, 1.7) + leaf(42, -138, -70, 2);
    const quarters = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => `<g transform="scale(${x} ${y})">${quarter}</g>`).join("");
    const shape = "M-130 -45Q-128 -62 -105 -64Q0 -76 105 -64Q128 -62 130 -45L124 30Q120 55 90 60L48 64Q34 62 20 42Q0 20 -20 42Q-34 62 -48 64L-90 60Q-120 55 -124 30Z";
    return `<svg viewBox="-300 -220 600 440" role="img" aria-label="Beyond Rolexa logo">
      <defs><clipPath id="lens-clip"><path d="${shape}"/></clipPath></defs>${quarters}
      <g class="gg"><rect x="-148" y="-28" width="296" height="56" rx="14" fill="${B}"/>
      <path d="${shape}" fill="#355f3e" stroke="${S}" stroke-width="12" stroke-linejoin="round"/>
      <g clip-path="url(#lens-clip)"><path d="M-130 -70L-20 -70L-70 0L-130 40Z" fill="#7ea871"/><path d="M-20 -70H70L40 0H-70Z" fill="${G}"/><path d="M70 -70H130V50L40 0Z" fill="#24442d"/>
      <path d="M-70 0H70L130 50M-70 0L-125 50M-70 0L-105 -60M70 0L100 -60" fill="none" stroke="#18251e" stroke-width="3"/>
      <path class="sh" d="M-60 -90H-20L-80 90H-120Z" fill="#fff"/></g>
      <rect x="-45" y="-62" width="90" height="11" rx="5" fill="${B}"/></g></svg>`;
  }
  let fellBack = false;
  function fallback() {
    if (fellBack) return;
    fellBack = true;
    img.insertAdjacentHTML("afterend", drawnLogo());
    img.remove();
  }
  img.addEventListener("error", fallback);
  if (img.complete && img.naturalWidth === 0) fallback();

  // Type the name letter by letter, after the logo has appeared
  function typeName() {
    nameEl.replaceChildren(...[...WORD].map((ch, i) => {
      if (ch === " ") return document.createTextNode(" ");
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.animationDelay = (1.8 + i * 0.1) + "s";
      if (ch === "X") s.className = "x";
      return s;
    }));
  }

  // Restart everything: remove the class, force a reflow, add it again
  function playIntro() {
    intro.classList.remove("play");
    void intro.offsetWidth;
    intro.classList.add("play");
    typeName();
  }
  $("replay").addEventListener("click", () => {
    scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    playIntro();
  });
  playIntro();
})();

/* =====================================================================
   2. BACKGROUND: signals travelling along circuit traces
   ===================================================================== */
(() => {
  const c = $("flow"), x = c.getContext("2d"), cols = ["#4a8a55", "#c68a3c", "#ead7af"];
  let W = 0, H = 0, traces = [], visible = true;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(64, 28 + W / 30));
    traces = Array.from({ length: n }, (_, i) => ({
      a: i / n * Math.PI * 2 + Math.random() * .08, bend: (Math.random() - .5) * .5,
      p: Math.random(), s: .00004 + Math.random() * .00006, col: cols[i % 7 === 0 ? 2 : i % 2]
    }));
  }
  function draw(now) {
    x.clearRect(0, 0, W, H);
    const R = Math.hypot(W, H) / 2;
    for (const t of traces) {
      const pt = f => {
        const a = t.a + (f > .45 ? t.bend * Math.min(1, (f - .45) * 5) : 0), r = R * (.22 + f * .85);
        return [W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r];
      };
      x.strokeStyle = x.fillStyle = t.col; x.lineWidth = 1; x.globalAlpha = .14; x.beginPath();
      for (let f = 0; f <= 1; f += .05) { const [a, b] = pt(f); f ? x.lineTo(a, b) : x.moveTo(a, b); }
      x.stroke();
      const q = (t.p + now * t.s) % 1, [a, b] = pt(q);
      x.globalAlpha = .25 + q * .6; x.beginPath();
      if (t.col === cols[0]) x.ellipse(a, b, 3 + q * 7, 1.5 + q * 3.5, t.a, 0, 7); else x.arc(a, b, 1.5 + q * 3, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
  }
  size();
  addEventListener("resize", () => { size(); draw(0); });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(c);
  if (calm) draw(0); else (function loop(n) { if (visible) draw(n || 0); requestAnimationFrame(loop); })();
})();

/* small helper used by the question chips */
function button(text, onClick) {
  const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.onclick = onClick; return b;
}

/* =====================================================================
   3. VIDEO PANEL: upload a file, drop it on the screen, or paste a link
   ===================================================================== */
(() => {
  const screen = $("screen"), empty = $("screenEmpty"), msg = $("videoMsg");
  let objectUrl = null;

  function showEmpty() {
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
    screen.replaceChildren(empty);
  }
  function showVideo(v) {
    if (objectUrl && v.src !== objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
    let el;
    if (v.kind === "iframe") {
      el = document.createElement("iframe");
      el.src = v.src; el.title = "Beyond Rolexa video"; el.loading = "lazy";
      el.allow = "accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen";
      el.allowFullscreen = true;
      el.referrerPolicy = "strict-origin-when-cross-origin";
    } else {
      el = document.createElement("video");
      el.src = v.src; el.controls = true; el.playsInline = true; el.preload = "metadata";
      el.addEventListener("error", () => { msg.textContent = "This video could not be played. Try an .mp4 file or a YouTube link."; });
    }
    screen.replaceChildren(el);
  }
  // YouTube / Vimeo / direct video links
  function parse(raw) {
    let u; try { u = new URL(raw.trim(), location.href); } catch (e) { return null; }
    if (!/^(https?|file):$/.test(u.protocol)) return null;
    const h = u.hostname.replace(/^www\./, "");
    let id = null;
    if (h === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (h === "youtube.com" || h === "m.youtube.com" || h === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else { const m = u.pathname.match(/^\/(embed|shorts|live)\/([\w-]{6,})/); if (m) id = m[2]; }
    }
    if (id && /^[\w-]{6,}$/.test(id)) return { kind: "iframe", src: "https://www.youtube-nocookie.com/embed/" + id };
    if (h === "vimeo.com") { const m = u.pathname.match(/^\/(\d+)/); if (m) return { kind: "iframe", src: "https://player.vimeo.com/video/" + m[1] }; }
    if (/\.(mp4|webm|ogg|mov|m4v)$/i.test(u.pathname)) return { kind: "video", src: u.href };
    return null;
  }
  function loadFile(file) {
    if (!file) return;
    if (!file.type.startsWith("video/")) { msg.textContent = "That is not a video file."; return; }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    showVideo({ kind: "video", src: objectUrl });
    msg.textContent = `Playing "${file.name}". Uploaded files stay on this device and are not saved on the page.`;
  }
  function loadLink(raw) {
    const v = parse(raw);
    if (!v) { msg.textContent = "Paste a YouTube, Vimeo or direct .mp4 link."; return false; }
    showVideo(v); store.set("br-video-url", raw.trim());
    msg.textContent = "Video loaded."; return true;
  }

  $("videoFile").onchange = e => { loadFile(e.target.files[0]); e.target.value = ""; };
  $("videoForm").onsubmit = e => { e.preventDefault(); loadLink($("videoUrl").value); };
  $("videoClear").onclick = () => { showEmpty(); store.set("br-video-url", ""); $("videoUrl").value = ""; msg.textContent = "Video removed."; };
  ["dragenter", "dragover"].forEach(ev => screen.addEventListener(ev, e => { e.preventDefault(); screen.classList.add("drag"); }));
  ["dragleave", "drop"].forEach(ev => screen.addEventListener(ev, e => { e.preventDefault(); screen.classList.remove("drag"); }));
  screen.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));

  $("shareBtn").onclick = async () => {
    const url = location.href.split("#")[0] + "#video";
    if (navigator.share) {
      try { await navigator.share({ title: "Beyond Rolexa", text: "Learn, Test, Live", url }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    copy(url, $("shareBtn"));
  };

  // what to show at the start
  const saved = store.get("br-video-url", "");
  if (VIDEO_SRC) { const v = parse(VIDEO_SRC); if (v) showVideo(v); }
  else if (saved) { $("videoUrl").value = saved; const v = parse(saved); if (v) showVideo(v); }
})();

/* =====================================================================
   4. QUESTIONS. To add one: { q, a, k } where k = words that point to it.
   ===================================================================== */
const FAQ = [
  { q: "What is Beyond Rolexa?", a: "A game where you learn a skill, then test it safely before you need it in real life. It starts with school lessons, cooking, tailoring and first aid.", k: ["what", "about", "nima", "game"] },
  { q: "Who is it for?", a: "Students who cannot easily get to a school, and anyone who wants to practise cooking, tailoring or first aid in a safe place.", k: ["who", "for whom", "student", "kim", "o'quvchi", "school"] },
  { q: "Do I need a VR headset?", a: "Not to learn about it: the video above works in any browser. A headset is where the full game is heading.", k: ["headset", "vr", "device", "phone", "ko'zoynak", "glasses"] },
  { q: "How much does it cost?", a: "Watching the video is free. The full game is not on sale yet.", k: ["cost", "price", "buy", "pay", "free", "narx", "sotib"] },
  { q: "Does it replace real training?", a: "No. It is practice, not a certificate. For first aid, take a course from a recognised provider, and in a real emergency call your local emergency number.", k: ["replace", "real", "certificate", "course", "emergency", "training"] },
  { q: "Where can I see how it works?", a: "Watch the video in the Video section above. You can also upload your own video or paste a YouTube link there.", k: ["video", "upload", "youtube", "film", "how", "work", "demo"] }
];
(() => {
  const listEl = $("faqList");
  const items = FAQ.map(f => {
    const d = document.createElement("details");
    d.append(Object.assign(document.createElement("summary"), { textContent: f.q }),
             Object.assign(document.createElement("p"), { textContent: f.a }));
    listEl.appendChild(d);
    return d;
  });

  $("faqSearch").addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    let shown = 0;
    items.forEach((d, i) => {
      const ok = !q || (FAQ[i].q + " " + FAQ[i].a).toLowerCase().includes(q);
      d.hidden = !ok; if (ok) shown++;
    });
    $("faqEmpty").hidden = shown > 0;
  });

  function answer(q) {
    const text = q.toLowerCase();
    const score = f => f.k.filter(k => new RegExp("(^|[^a-z])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(text)).length;
    let best = -1, bestN = 0;
    FAQ.forEach((f, i) => { const n = score(f); if (n >= bestN && n > 0) { best = i; bestN = n; } });
    items.forEach(d => d.classList.remove("hit"));
    if (best < 0) {
      $("reply").textContent = "I do not have an answer for that yet. Please watch the video above, it explains the game.";
      return;
    }
    $("reply").textContent = FAQ[best].a;
    items[best].hidden = false; items[best].open = true; items[best].classList.add("hit");
  }
  $("askForm").onsubmit = e => {
    e.preventDefault();
    const q = $("question").value.trim();
    if (q) answer(q);
  };
  ["Do I need a headset?", "Who is it for?", "Is it free?"].forEach(t =>
    $("askChips").appendChild(button(t, () => { $("question").value = t; answer(t); })));
})();

/* =====================================================================
   5. EXTRAS: reveal on scroll, counters, active menu, checklist, back to top
   ===================================================================== */
(() => {
  const once = (selector, fn, opts) => {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
    }), opts);
    document.querySelectorAll(selector).forEach(el => io.observe(el));
  };
  once(".reveal", el => el.classList.add("in"), { threshold: .12 });

  // highlight the menu link of the section on screen
  const links = [...document.querySelectorAll(".nav-links a")];
  const sections = links.map(a => document.querySelector(a.getAttribute("href")));
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => s && spy.observe(s));

  // buying checklist, remembered in the browser
  const checks = [...document.querySelectorAll("#checklist input")];
  const saved = store.get("br-checks", []);
  function updateChecks() {
    const n = checks.filter(c => c.checked).length;
    store.set("br-checks", checks.flatMap((c, i) => c.checked ? [i] : []));
    $("checkCount").textContent = `${n} of ${checks.length} checked` + (n === checks.length ? ". You are ready to shop." : "");
  }
  checks.forEach((c, i) => { c.checked = saved.includes(i); c.onchange = updateChecks; });
  updateChecks();

  // back to top
  const top = $("toTop");
  addEventListener("scroll", () => top.classList.toggle("show", scrollY > 700), { passive: true });
  top.onclick = () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });

  $("year").textContent = new Date().getFullYear();
})();