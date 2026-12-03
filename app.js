(function () {
  const FALLBACK_MANIFEST = {
    appName: "Aura Music",
    website: "https://markiv.site",
    updatedAt: "2026-12-03T17:38:00+05:30",
    platforms: {
      macos: {
        version: "1.0.3",
        tag: "v1.0.3",
        assetName: "Aura-Music-macOS-AppleSilicon.dmg",
        downloadUrl: "https://drive.usercontent.google.com/download?id=1RFPpfuVFhtYrFdlXHgHWHcCdrNTjpcfL&export=download&confirm=t",
        driveViewUrl: "https://drive.google.com/file/d/1RFPpfuVFhtYrFdlXHgHWHcCdrNTjpcfL/view?usp=sharing",
        sizeBytes: 121134354,
        sha256: "b355150729dd47549ff7dc5b548aee7fc3e9b4160feca4a1b769c9506ff1842b",
        releaseNotes: "Liquid Glass Desktop UI, native Swift CoreAudio + 5-band EQ daemon, synced lyrics, offline downloads, and markiv.site auto-updates.",
      },
      windows: {
        version: "1.0.3",
        tag: "v1.0.3",
        assetName: "Aura-Music-Windows-x64.exe",
        downloadUrl: "https://drive.usercontent.google.com/download?id=1sgSNaICDEGeh_6EZODE_0vsp6_rRP5iT&export=download&confirm=t",
        driveViewUrl: "https://drive.google.com/file/d/1sgSNaICDEGeh_6EZODE_0vsp6_rRP5iT/view?usp=sharing",
        sizeBytes: 158453248,
        sha256: "9e591d37de5856f8ed65deb5998246f143aa5a61855fdce561638087e3609398",
        releaseNotes: "Liquid Glass Desktop UI, native C# + libmpv WASAPI engine with LocalStreamProxy, 5-band EQ, synced lyrics, and markiv.site auto-updates.",
      },
      android: {
        version: "2.1.9",
        versionCode: 155,
        tag: "v2.1.9",
        assetName: "Aura-Music-Android.apk",
        downloadUrl: "https://drive.usercontent.google.com/download?id=1BKB-_Hy063GAnOHfNya-5QeKCdUbjyJ1&export=download&confirm=t",
        driveViewUrl: "https://drive.google.com/file/d/1BKB-_Hy063GAnOHfNya-5QeKCdUbjyJ1/view?usp=sharing",
        sizeBytes: 24410695,
        sha256: "40ed3c8c84068c145c0d8dc7c902454a79e0ac7505dd58abf1512dc33e14859d",
        releaseNotes: "Unified Aura Music branding, Liquid Glass in-app update banner, direct markiv.site APK updater, synced lyrics, Listen Together & Shazam recognition.",
      },
    },
  };

  let activeManifest = FALLBACK_MANIFEST;

  // Keep clean extensionless URLs in the browser address bar (no .html, no trailing /)
  if (location.protocol.startsWith("http")) {
    let cleanPath = location.pathname;
    if (cleanPath.endsWith("/index.html")) cleanPath = cleanPath.slice(0, -10) || "/";
    else if (cleanPath.endsWith(".html")) cleanPath = cleanPath.slice(0, -5) || "/";
    if (cleanPath.length > 1 && cleanPath.endsWith("/")) cleanPath = cleanPath.slice(0, -1);
    if (cleanPath !== location.pathname) {
      history.replaceState(null, "", cleanPath + location.search + location.hash);
    }
  }

  const NAV_ITEMS = [
    { href: "/", key: "home", label: "Home" },
    { href: "/downloads", key: "downloads", label: "Downloads" },
    { href: "/features", key: "features", label: "Features" },
    { href: "/install-guide", key: "guide", label: "Install Guide" },
    { href: "/network", key: "network", label: "Network" },
    { href: "/portfolio", key: "portfolio", label: "Portfolio" },
    { href: "/about", key: "about", label: "Contact" },
  ];

  function detectOS() {
    const ua = (navigator.userAgent || "").toLowerCase();
    const pl = (navigator.platform || "").toLowerCase();
    if (/android/.test(ua)) return "android";
    if (/mac/.test(pl) || /macintosh|mac os x/.test(ua)) return "macos";
    if (/win/.test(pl) || /windows/.test(ua)) return "windows";
    return "macos";
  }

  function formatSize(bytes) {
    if (!bytes || bytes <= 0) return "";
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function showToast(msg) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || "Copied");
    } catch {
      showToast(text);
    }
  }

  function mountShell() {
    const pageKey = document.body.dataset.page || "home";
    const os = detectOS();
    const osTarget = activeManifest.platforms[os] || activeManifest.platforms.macos;
    const osShort = os === "windows" ? "Windows" : os === "android" ? "Android" : "macOS";

    const headerTarget = document.getElementById("site-header-mount");
    if (headerTarget) {
      const linksHtml = NAV_ITEMS.map(
        (item) => `<a href="${item.href}" class="${item.key === pageKey ? "active" : ""}">${item.label}</a>`
      ).join("");
      headerTarget.className = "site-header";
      headerTarget.innerHTML = `
        <div class="header-inner">
          <a href="/" class="brand">
            <span class="brand-mark"><img src="/assets/icon.png" alt="Aura Music" /></span>
            <span class="brand-name">markiv.site</span>
          </a>
          <nav class="nav-links" aria-label="Main navigation">${linksHtml}</nav>
          <div style="display:flex;align-items:center;gap:10px;">
            <a href="${osTarget.downloadUrl}" class="nav-cta" target="_blank" rel="noopener">
              Download for ${osShort}
            </a>
            <button type="button" class="menu-toggle" id="mobile-menu-btn" aria-label="Toggle Menu" aria-expanded="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
            </button>
          </div>
        </div>
        <div class="mobile-drawer" id="mobile-drawer">
          <div class="mobile-drawer-links">${linksHtml}</div>
        </div>
      `;

      const menuBtn = document.getElementById("mobile-menu-btn");
      const drawer = document.getElementById("mobile-drawer");
      menuBtn?.addEventListener("click", () => {
        const open = !drawer.classList.contains("open");
        drawer.classList.toggle("open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    const footerTarget = document.getElementById("site-footer-mount");
    if (footerTarget) {
      footerTarget.className = "site-footer";
      footerTarget.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <h4>Vikram Bhardwaj • markiv.site</h4>
              <p>Built and maintained in Modinagar, Ghaziabad, India. All apps and websites on markiv.site connect here.</p>
            </div>
            <div class="footer-col">
              <h4>markiv.site Websites</h4>
              <div class="footer-links">
                <a href="https://markiv.site/" target="_blank" rel="noopener">markiv.site — App Hub</a>
                <a href="https://aura-music.markiv.site/" target="_blank" rel="noopener">aura-music.markiv.site — Web Player</a>
                <a href="https://music.markiv.site/" target="_blank" rel="noopener">music.markiv.site — Music Alias</a>
                <a href="https://airshare-pro.markiv.site/" target="_blank" rel="noopener">airshare-pro.markiv.site — Air Share Pro</a>
                <a href="https://rkgitm.markiv.site/" target="_blank" rel="noopener">rkgitm.markiv.site — RKGITM Portal</a>
              </div>
            </div>
            <div class="footer-col">
              <h4>Pages</h4>
              <div class="footer-links">
                <a href="/">Home</a>
                <a href="/downloads">Downloads</a>
                <a href="/features">Features</a>
                <a href="/install-guide">Install Guide</a>
                <a href="/network">Network</a>
                <a href="/portfolio">Portfolio</a>
                <a href="/about">Contact</a>
              </div>
            </div>
            <div class="footer-col">
              <h4>Contact</h4>
              <div class="footer-links">
                <a href="tel:+917309929051">+91 7309929051</a>
                <a href="mailto:vikram.2872006@gmail.com">vikram.2872006@gmail.com</a>
                <a href="https://github.com/vikrambhardwaj-28" target="_blank" rel="noopener noreferrer">GitHub</a>
                <a href="https://www.instagram.com/vikrm_bhardwaj?igsh=OWh4ZHprbW5rNTZv" target="_blank" rel="noopener noreferrer">Instagram</a>
                <a href="https://www.facebook.com/share/196jZuggxg/" target="_blank" rel="noopener noreferrer">Facebook</a>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>Copyright © 2026 Vikram Bhardwaj. All rights reserved.</span>
            <span>Made in India • <a href="/version.json" target="_blank" rel="noopener" style="text-decoration:none;">version.json</a></span>
          </div>
        </div>
      `;
    }
  }

  function hydrateHomePage() {
    const os = detectOS();
    const entry = activeManifest.platforms[os] || activeManifest.platforms.macos;
    const osNames = {
      macos: "macOS Apple Silicon (.dmg)",
      windows: "Windows 10/11 x64 (.exe)",
      android: "Android Universal (.apk)",
    };

    const primaryBtn = document.getElementById("hero-primary-download");
    const primaryLabel = document.getElementById("hero-primary-label");
    if (primaryBtn && primaryLabel) {
      primaryBtn.href = entry.downloadUrl;
      primaryLabel.textContent = `Download for ${osNames[os]}`;
    }

    const verEl = document.getElementById("tele-version");
    const sizeEl = document.getElementById("tele-size");
    const deckBadge = document.getElementById("deck-os-badge");
    if (verEl) verEl.textContent = `${entry.tag} (${os})`;
    if (sizeEl) sizeEl.textContent = formatSize(entry.sizeBytes) || "115.5 MB";
    if (deckBadge) deckBadge.textContent = os === "windows" ? "libmpv WASAPI" : os === "android" ? "ExoPlayer" : "CoreAudio";

    const tracks = [
      {
        title: "Blinding Lights",
        artist: "The Weeknd",
        duration: 200,
        lyrics: [
          "I've been tryna call, I've been on my own for long enough",
          "Maybe you can show me how to love, maybe",
          "I feel like I'm just missing something when you're gone",
        ],
      },
      {
        title: "Starboy",
        artist: "The Weeknd, Daft Punk",
        duration: 230,
        lyrics: [
          "Look what you've done, I'm a starboy",
          "Every day a nigga try to test me, ah",
          "House so empty need a centerpiece",
        ],
      },
      {
        title: "Nightcall",
        artist: "Kavinsky",
        duration: 258,
        lyrics: [
          "I'm giving you a nightcall to tell you how I feel",
          "I want to drive you through the night, down the hills",
          "There's something inside you, it's hard to explain",
        ],
      },
    ];

    let trackIdx = 0;
    let playing = true;
    let pct = 36;
    let lyricStep = 1;

    const titleEl = document.getElementById("deck-track-title");
    const artistEl = document.getElementById("deck-track-artist");
    const lyricsWrap = document.getElementById("deck-lyrics");
    const scrubFill = document.getElementById("deck-scrub-fill");
    const curTime = document.getElementById("deck-cur-time");
    const totTime = document.getElementById("deck-tot-time");
    const playBtn = document.getElementById("deck-play-btn");
    const playIcon = document.getElementById("deck-play-icon");

    function fmtSec(sec) {
      return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
    }

    function renderTrack() {
      const t = tracks[trackIdx];
      if (!t || !titleEl) return;
      titleEl.textContent = t.title;
      artistEl.textContent = t.artist;
      totTime.textContent = fmtSec(t.duration);
      curTime.textContent = fmtSec(Math.round((pct / 100) * t.duration));
      scrubFill.style.width = `${pct}%`;
      lyricsWrap.innerHTML = t.lyrics
        .map((line, i) => `<div class="lyric-item ${i === lyricStep ? "active" : ""}">${line}</div>`)
        .join("");
      document.querySelectorAll(".track-tab").forEach((b, i) => b.classList.toggle("active", i === trackIdx));
    }

    document.querySelectorAll(".track-tab").forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        trackIdx = idx;
        pct = 24;
        lyricStep = 0;
        renderTrack();
      });
    });

    playBtn?.addEventListener("click", () => {
      playing = !playing;
      if (playIcon) {
        playIcon.innerHTML = playing
          ? `<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>`
          : `<polygon points="7,5 19,12 7,19"/>`;
      }
    });

    document.getElementById("deck-scrub-bar")?.addEventListener("click", (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      pct = Math.max(4, Math.min(98, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
      renderTrack();
    });

    if (titleEl) {
      renderTrack();
      clearInterval(window.__deckTicker);
      window.__deckTicker = setInterval(() => {
        if (!playing) return;
        pct = pct >= 92 ? 12 : pct + 2;
        lyricStep = (lyricStep + 1) % 3;
        renderTrack();
      }, 2200);
    }

    const presets = { flat: [0, 0, 0, 0, 0], bass: [6, 4, 0, 1, 2], vocal: [-2, 0, 4, 5, 2], night: [4, 2, -1, 2, 5] };
    const sliders = document.querySelectorAll(".eq-slider");
    const presetBtns = document.querySelectorAll(".eq-preset");

    function updateEQValues(vals) {
      sliders.forEach((sl, i) => {
        if (vals) sl.value = vals[i];
        const v = Number(sl.value);
        const label = sl.closest(".eq-band")?.querySelector("b");
        if (label) label.textContent = `${v > 0 ? "+" : ""}${v} dB`;
      });
    }

    sliders.forEach((sl) => {
      sl.addEventListener("input", () => {
        presetBtns.forEach((b) => b.classList.remove("active"));
        updateEQValues(null);
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        presetBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const vals = presets[btn.dataset.eqPreset];
        if (vals) updateEQValues(vals);
      });
    });
  }

  function hydrateDownloadsPage() {
    const p = activeManifest.platforms;
    const os = detectOS();

    ["macos", "windows", "android"].forEach((key) => {
      const item = p[key];
      if (!item) return;
      const card = document.querySelector(`.download-card[data-platform="${key}"]`);
      if (card) {
        const rec = card.querySelector(".rec-badge");
        card.classList.toggle("is-recommended", key === os);
        if (rec) rec.hidden = key !== os;
      }
      const ver = document.getElementById(`ver-${key}`);
      const meta = document.getElementById(`meta-${key}`);
      const dl = document.getElementById(`dl-${key}`);
      const view = document.getElementById(`drive-${key}`);
      if (ver) ver.textContent = `${item.tag}${item.versionCode ? ` (${item.versionCode})` : ""}`;
      if (meta) meta.textContent = `${item.assetName} • ${formatSize(item.sizeBytes)}`;
      if (dl) dl.href = item.downloadUrl;
      if (view) view.href = item.driveViewUrl;
    });

    const manifestBox = document.getElementById("manifest-json-view");
    if (manifestBox) manifestBox.textContent = JSON.stringify(activeManifest, null, 2);

    document.querySelectorAll("[data-dl-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.dataset.dlFilter;
        document.querySelectorAll("[data-dl-filter]").forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll(".download-card").forEach((card) => {
          card.hidden = filter !== "all" && card.dataset.platform !== filter;
        });
      });
    });

    document.querySelectorAll("[data-copy-sha]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.copySha;
        const hash = p[key]?.sha256;
        if (hash) copyText(hash, `Copied ${key.toUpperCase()} SHA-256 checksum`);
      });
    });

    document.getElementById("copy-manifest-url")?.addEventListener("click", () => {
      copyText("https://markiv.site/version.json", "Copied version.json URL");
    });

    const dropzone = document.getElementById("sha-dropzone");
    const fileInput = document.getElementById("sha-file-input");
    const resultEl = document.getElementById("sha-verify-result");

    async function verifyFile(file) {
      if (!file || !resultEl) return;
      resultEl.hidden = false;
      resultEl.className = "verifier-result";
      resultEl.textContent = `Computing SHA-256 for ${file.name}...`;
      try {
        const buffer = await file.arrayBuffer();
        const digest = await crypto.subtle.digest("SHA-256", buffer);
        const hex = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        const matchKey = Object.keys(p).find((k) => p[k].sha256.toLowerCase() === hex);
        if (matchKey) {
          resultEl.className = "verifier-result ok";
          resultEl.innerHTML = `VERIFIED (${matchKey.toUpperCase()} ${p[matchKey].tag})<br>SHA-256: ${hex}`;
        } else {
          resultEl.className = "verifier-result warn";
          resultEl.innerHTML = `No manifest match for ${file.name}<br>SHA-256: ${hex}`;
        }
      } catch (err) {
        resultEl.className = "verifier-result warn";
        resultEl.textContent = `Error hashing file: ${err.message}`;
      }
    }

    if (dropzone && fileInput) {
      dropzone.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => verifyFile(fileInput.files[0]));
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        verifyFile(e.dataTransfer.files[0]);
      });
    }
  }

  function hydrateFeaturesPage() {
    document.querySelectorAll("[data-feat-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.featFilter;
        document.querySelectorAll("[data-feat-filter]").forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll(".feature-card").forEach((card) => {
          card.hidden = cat !== "all" && card.dataset.category !== cat;
        });
      });
    });

    const engineData = {
      macos: {
        title: "Swift CoreAudio & Metal Daemon",
        summary: "Native macOS daemon paired with a lightweight desktop shell for low-latency CoreAudio hardware output, 5-band EQ, and offline caching.",
        specs: ["Apple Silicon native arm64 build", "CoreAudio 5-band real-time EQ", "Gatekeeper xattr one-line setup", "Auto-updates via markiv.site/version.json"],
      },
      windows: {
        title: "C# + libmpv WASAPI & LocalStreamProxy",
        summary: "Solves Windows audio stream stalls using a VISIONOS client resolver paired with a 1 MB chunked LocalStreamProxy feeding libmpv WASAPI.",
        specs: ["Windows 10/11 x64 native build", "LocalStreamProxy chunked HTTP range engine", "100% playback reliability fix in v1.0.3", "Auto-updates via markiv.site/version.json"],
      },
      android: {
        title: "Jetpack Compose + Media3 ExoPlayer",
        summary: "Clean Android player with synced LRC lyrics, Listen Together shared rooms, Shazam track recognition, and one-tap in-app APK updates.",
        specs: ["Android 8.0+ Universal APK (v2.1.9)", "Built-in song recognition & synced lyrics", "Listen Together shared rooms", "Direct in-app markiv.site APK updater"],
      },
    };

    document.querySelectorAll("[data-engine-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = engineData[btn.dataset.engineTab];
        if (!d) return;
        document.querySelectorAll("[data-engine-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("engine-title").textContent = d.title;
        document.getElementById("engine-summary").textContent = d.summary;
        document.getElementById("engine-specs").innerHTML = d.specs.map((s) => `<li>${s}</li>`).join("");
      });
    });

    initLightbox();
  }

  function hydrateInstallGuidePage() {
    const params = new URLSearchParams(location.search);
    const initialOS = ["macos", "windows", "android"].includes(params.get("os")) ? params.get("os") : detectOS();

    function activateGuide(os) {
      document.querySelectorAll("[data-guide-tab]").forEach((btn) => {
        const active = btn.dataset.guideTab === os;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll("[data-guide-panel]").forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.guidePanel === os);
      });
      const url = new URL(location.href);
      url.searchParams.set("os", os);
      history.replaceState(null, "", url.pathname + url.search);
    }

    document.querySelectorAll("[data-guide-tab]").forEach((btn) => {
      btn.addEventListener("click", () => activateGuide(btn.dataset.guideTab));
    });
    activateGuide(initialOS);

    document.querySelectorAll(".check-item input[type='checkbox']").forEach((box) => {
      const storageKey = `aura_guide_${box.dataset.stepId}`;
      const row = box.closest(".check-item");
      if (localStorage.getItem(storageKey) === "1") {
        box.checked = true;
        row?.classList.add("done");
      }
      box.addEventListener("change", () => {
        row?.classList.toggle("done", box.checked);
        localStorage.setItem(storageKey, box.checked ? "1" : "0");
      });
    });

    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.querySelector(btn.dataset.copyTarget);
        if (el) copyText(el.textContent.trim(), "Command copied");
      });
    });

    initLightbox();
  }

  function hydrateNetworkPage() {
    const filterTabs = document.querySelectorAll("[data-net-filter]");
    const searchInput = document.getElementById("net-search");
    const cards = document.querySelectorAll(".network-card");
    let activeCat = "all";

    function applyFilter() {
      const q = (searchInput?.value || "").trim().toLowerCase();
      cards.forEach((card) => {
        const catOk = activeCat === "all" || card.dataset.netCat === activeCat;
        const textOk = !q || card.textContent.toLowerCase().includes(q);
        card.hidden = !(catOk && textOk);
      });
    }

    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCat = tab.dataset.netFilter;
        filterTabs.forEach((t) => t.classList.toggle("active", t === tab));
        applyFilter();
      });
    });

    searchInput?.addEventListener("input", applyFilter);
  }

  function hydratePortfolioPage() {
    document.querySelectorAll("[data-skill-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.skillFilter;
        document.querySelectorAll("[data-skill-filter]").forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll(".skill-card").forEach((card) => {
          card.hidden = cat !== "all" && card.dataset.skillCat !== cat;
        });
      });
    });

    document.querySelectorAll("[data-proj-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.projFilter;
        document.querySelectorAll("[data-proj-filter]").forEach((t) => t.classList.toggle("active", t === tab));
        document.querySelectorAll(".proj-card").forEach((card) => {
          card.hidden = cat !== "all" && card.dataset.projCat !== cat;
        });
      });
    });

    document.querySelectorAll("[data-copy-cert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.dataset.copyCert, `Copied Certificate ID: ${btn.dataset.copyCert}`);
      });
    });

    initLightbox();
  }

  function hydrateAboutPage() {
    const form = document.getElementById("contact-composer");
    if (!form) return;

    const buildBody = () => {
      const name = document.getElementById("c-name").value.trim() || "Visitor";
      const topic = document.getElementById("c-topic").value;
      const platform = document.getElementById("c-platform").value;
      const msg = document.getElementById("c-msg").value.trim();
      return {
        subject: `[markiv.site] ${topic} (${platform}) — ${name}`,
        body: `Name: ${name}\nPlatform: ${platform}\nTopic: ${topic}\n\n${msg}`,
      };
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body } = buildBody();
      location.href = `mailto:vikram.2872006@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast("Opening email client...");
    });

    document.getElementById("copy-message-btn")?.addEventListener("click", () => {
      copyText(buildBody().body, "Message copied");
    });

    document.getElementById("whatsapp-send-btn")?.addEventListener("click", () => {
      window.open(`https://wa.me/917309929051?text=${encodeURIComponent(buildBody().body)}`, "_blank", "noopener");
    });
  }

  function initLightbox() {
    if (document.getElementById("lb-modal")) return;
    const zoomables = Array.from(document.querySelectorAll("[data-zoom-src]"));
    if (!zoomables.length) return;

    const modal = document.createElement("div");
    modal.id = "lb-modal";
    modal.className = "modal-overlay";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="lightbox-box" role="dialog" aria-modal="true">
        <img id="lb-img" src="" alt="" />
        <div class="lightbox-bar">
          <span id="lb-cap"></span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm" id="lb-prev">Prev</button>
            <button type="button" class="btn btn-ghost btn-sm" id="lb-next">Next</button>
            <button type="button" class="btn btn-secondary btn-sm" id="lb-close">Close</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const img = document.getElementById("lb-img");
    const cap = document.getElementById("lb-cap");
    let current = 0;

    function showAt(idx) {
      current = (idx + zoomables.length) % zoomables.length;
      const el = zoomables[current];
      img.src = el.dataset.zoomSrc;
      img.alt = el.dataset.zoomCaption || "Preview";
      cap.textContent = `${el.dataset.zoomCaption || ""} (${current + 1}/${zoomables.length})`;
      modal.hidden = false;
    }

    zoomables.forEach((el, i) => el.addEventListener("click", () => showAt(i)));
    document.getElementById("lb-prev").addEventListener("click", () => showAt(current - 1));
    document.getElementById("lb-next").addEventListener("click", () => showAt(current + 1));
    document.getElementById("lb-close").addEventListener("click", () => (modal.hidden = true));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") modal.hidden = true;
      if (e.key === "ArrowLeft") showAt(current - 1);
      if (e.key === "ArrowRight") showAt(current + 1);
    });
  }

  function routeHydrate() {
    const page = document.body.dataset.page || "home";
    if (page === "home") hydrateHomePage();
    if (page === "downloads") hydrateDownloadsPage();
    if (page === "features") hydrateFeaturesPage();
    if (page === "guide") hydrateInstallGuidePage();
    if (page === "network") hydrateNetworkPage();
    if (page === "portfolio") hydratePortfolioPage();
    if (page === "about") hydrateAboutPage();
  }

  mountShell();
  routeHydrate();

  fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((data) => {
      if (data?.platforms) {
        activeManifest = data;
        mountShell();
        routeHydrate();
      }
    })
    .catch(() => {});
})();
