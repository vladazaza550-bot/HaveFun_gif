/* HaveFun_gif v1.0.0 — Friends Window Controller */
(() => {
  if (!document.documentElement.classList.contains("MillenniumWindow_FriendsList")) {
    return;
  }

  const HF_SVG = "<svg class=\"hf-brand-svg\" viewBox=\"10 6 108 88\" width=\"24\" height=\"19\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" style=\"display:inline-block;vertical-align:middle;\"><path d=\"M16 32L31 23V43H52V30L62 9V91L52 79V54H31V70L16 79V32Z\" fill=\"currentColor\"/><path d=\"M68 23H114L98 37H74L68 41V23Z\" fill=\"currentColor\"/><path d=\"M68 47H104L92 59H78V74L68 83V47Z\" fill=\"currentColor\"/></svg>";

  function initFriends() {
    if (document.getElementById("hf-friends-panel")) return;

    const root = document.documentElement;
    const body = document.body;

    const KEYS = {
      accent: "hf_v84_accent",
      accentAll: "hf_v84_accent_all_text",
      dim: "hf66_fr_dim",
      alpha: "hf66_fr_alpha",
      fit: "hf66_fr_fit",
      zoom: "hf70_fr_zoom",
      sx: "hf70_fr_sx",
      sy: "hf70_fr_sy",
      px: "hf70_fr_px",
      py: "hf70_fr_py"
    };

    const backdrop = document.createElement("div");
    backdrop.id = "hf-friends-backdrop";
    body.prepend(backdrop);

    const btn = document.createElement("button");
    btn.id = "hf-friends-btn";
    btn.innerHTML = HF_SVG;
    btn.title = "Настройки окна Друзей (Alt+B)";
    body.append(btn);

    const panel = document.createElement("div");
    panel.id = "hf-friends-panel";
    panel.innerHTML = `
      <div class="hf-fr-head" id="hf-fr-drag" title="Перетащи панель за шапку">
        <span id="hf-fr-title" style="display:inline-flex;align-items:center;gap:6px;">${HF_SVG} <span id="hf-fr-title-txt">Друзья (тяни меня)</span></span>
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="hf-fr-lang" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:#eef1f8;border-radius:6px;padding:1px 6px;font-size:10px;cursor:pointer;">RU</button>
          <button id="hf-fr-close">✕</button>
        </div>
      </div>
      <div class="hf-fr-row">
        <button class="hf-fr-btn" id="hf-fr-pick">GIF / Видео</button>
        <button class="hf-fr-btn" id="hf-fr-toggle">Вкл / Выкл</button>
        <button class="hf-fr-btn" id="hf-fr-reset" style="flex:0 0 auto;">Сброс</button>
      </div>
      <input id="hf-fr-file" type="file" accept="image/*,video/mp4,video/webm" style="display:none;" />
      <select id="hf-fr-fit" class="hf-fr-select">
        <option value="cover">Подгонка: Заполнить (cover)</option>
        <option value="fill">Подгонка: Растянуть (fill)</option>
        <option value="contain">Подгонка: Вписать (contain)</option>
      </select>
      <label class="hf-fr-slider">
        <span>Масштаб: <b id="hf-fr-zoom-v">100%</b></span>
        <input id="hf-fr-zoom" type="range" min="0.5" max="2.2" step="0.01" value="1" />
      </label>
      <div class="hf-fr-row">
        <label class="hf-fr-slider" style="flex:1;">
          <span>Раст. X: <b id="hf-fr-sx-v">100%</b></span>
          <input id="hf-fr-sx" type="range" min="0.5" max="2.0" step="0.01" value="1" />
        </label>
        <label class="hf-fr-slider" style="flex:1;">
          <span>Раст. Y: <b id="hf-fr-sy-v">100%</b></span>
          <input id="hf-fr-sy" type="range" min="0.5" max="2.0" step="0.01" value="1" />
        </label>
      </div>
      <div class="hf-fr-row">
        <label class="hf-fr-slider" style="flex:1;">
          <span>Сдвиг X: <b id="hf-fr-px-v">50%</b></span>
          <input id="hf-fr-px" type="range" min="0" max="100" step="1" value="50" />
        </label>
        <label class="hf-fr-slider" style="flex:1;">
          <span>Сдвиг Y: <b id="hf-fr-py-v">50%</b></span>
          <input id="hf-fr-py" type="range" min="0" max="100" step="1" value="50" />
        </label>
      </div>
      <label class="hf-fr-slider">
        <span>Затемнение: <b id="hf-fr-dim-v">25%</b></span>
        <input id="hf-fr-dim" type="range" min="0" max="0.85" step="0.01" value="0.25" />
      </label>
      <label class="hf-fr-slider">
        <span>Плотность (0% = стекло): <b id="hf-fr-alpha-v">20%</b></span>
        <input id="hf-fr-alpha" type="range" min="0" max="1" step="0.01" value="0.20" />
      </label>
      <div class="hf-fr-row" style="align-items:center; justify-content:space-between;">
        <span>Акцент</span>
        <input id="hf-fr-accent" type="color" value="#ff3b5c" />
      </div>
    `;
    body.append(panel);

    const fileInput = panel.querySelector("#hf-fr-file");
    const fitSel = panel.querySelector("#hf-fr-fit");
    const zoomR = panel.querySelector("#hf-fr-zoom");
    const zoomV = panel.querySelector("#hf-fr-zoom-v");
    const sxR = panel.querySelector("#hf-fr-sx");
    const sxV = panel.querySelector("#hf-fr-sx-v");
    const syR = panel.querySelector("#hf-fr-sy");
    const syV = panel.querySelector("#hf-fr-sy-v");
    const pxR = panel.querySelector("#hf-fr-px");
    const pxV = panel.querySelector("#hf-fr-px-v");
    const pyR = panel.querySelector("#hf-fr-py");
    const pyV = panel.querySelector("#hf-fr-py-v");
    const dimRange = panel.querySelector("#hf-fr-dim");
    const dimVal = panel.querySelector("#hf-fr-dim-v");
    const alphaRange = panel.querySelector("#hf-fr-alpha");
    const alphaVal = panel.querySelector("#hf-fr-alpha-v");
    const accentPicker = panel.querySelector("#hf-fr-accent");

    panel.querySelectorAll('input[type="range"]').forEach((inp) => {
      inp.addEventListener("pointerdown", () => panel.classList.add("hf-fr-ghost"));
      inp.addEventListener("pointerup", () => panel.classList.remove("hf-fr-ghost"));
      inp.addEventListener("pointercancel", () => panel.classList.remove("hf-fr-ghost"));
    });
    window.addEventListener("pointerup", () => panel.classList.remove("hf-fr-ghost"));

    let dragPanel = false, ox = 0, oy = 0;
    panel.querySelector("#hf-fr-drag").addEventListener("mousedown", (e) => {
      if (e.target.tagName === "BUTTON") return;
      dragPanel = true;
      const r = panel.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
      panel.style.right = "auto";
      panel.style.bottom = "auto";
      panel.style.left = r.left + "px";
      panel.style.top = r.top + "px";
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragPanel) return;
      panel.style.left = Math.max(4, Math.min(window.innerWidth - 60, e.clientX - ox)) + "px";
      panel.style.top = Math.max(4, Math.min(window.innerHeight - 60, e.clientY - oy)) + "px";
    });
    window.addEventListener("mouseup", () => { dragPanel = false; });

    let currentUrl = null;
    let currentVideo = null;


    const FR_I18N = {
      en: {
        btnTip: "Friends Window Settings (Alt+B)",
        dragTip: "Drag panel by header",
        title: "Friends (drag me)",
        pick: "GIF / Video",
        toggle: "On / Off",
        reset: "Reset",
        fitCover: "Fit: Cover",
        fitFill: "Fit: Stretch (fill)",
        fitContain: "Fit: Contain",
        zoom: "Zoom:",
        sx: "Stretch X:",
        sy: "Stretch Y:",
        px: "Shift X:",
        py: "Shift Y:",
        dim: "Dim:",
        alpha: "Opacity (0% = glass):",
        accent: "Accent"
      },
      ru: {
        btnTip: "Настройки окна Друзей (Alt+B)",
        dragTip: "Перетащи панель за шапку",
        title: "Друзья (тяни меня)",
        pick: "GIF / Видео",
        toggle: "Вкл / Выкл",
        reset: "Сброс",
        fitCover: "Подгонка: Заполнить (cover)",
        fitFill: "Подгонка: Растянуть (fill)",
        fitContain: "Подгонка: Вписать (contain)",
        zoom: "Масштаб:",
        sx: "Раст. X:",
        sy: "Раст. Y:",
        px: "Сдвиг X:",
        py: "Сдвиг Y:",
        dim: "Затемнение:",
        alpha: "Плотность (0% = стекло):",
        accent: "Акцент"
      }
    };
    function getFrLang() {
      return localStorage.getItem("hf_lang") || ((navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en");
    }
    function applyFrLang(lang, persist = false) {
      const l = lang === "en" ? "en" : "ru";
      const t = FR_I18N[l];
      if (persist) localStorage.setItem("hf_lang", l);
      btn.title = t.btnTip;
      panel.querySelector("#hf-fr-drag").title = t.dragTip;
      panel.querySelector("#hf-fr-title-txt").textContent = t.title;
      panel.querySelector("#hf-fr-lang").textContent = l.toUpperCase();
      panel.querySelector("#hf-fr-pick").textContent = t.pick;
      panel.querySelector("#hf-fr-toggle").textContent = t.toggle;
      panel.querySelector("#hf-fr-reset").textContent = t.reset;
      if (fitSel.options[0]) fitSel.options[0].textContent = t.fitCover;
      if (fitSel.options[1]) fitSel.options[1].textContent = t.fitFill;
      if (fitSel.options[2]) fitSel.options[2].textContent = t.fitContain;
      const setLbl = (el, txt) => {
        for (const n of el.parentElement.childNodes) {
          if (n.nodeType === 3 && n.textContent.trim()) { n.textContent = txt + " "; return; }
        }
      };
      setLbl(zoomV, t.zoom); setLbl(sxV, t.sx); setLbl(syV, t.sy);
      setLbl(pxV, t.px); setLbl(pyV, t.py); setLbl(dimVal, t.dim); setLbl(alphaVal, t.alpha);
      accentPicker.previousElementSibling.textContent = t.accent;
    }
    panel.querySelector("#hf-fr-lang").addEventListener("click", () => {
      applyFrLang(getFrLang() === "ru" ? "en" : "ru", true);
    });

    function hexToSoft(hex) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, 0.22)`;
    }

    function syncFromStorage() {
      const accent = localStorage.getItem("hf97_fr_accent") || localStorage.getItem(KEYS.accent) || "#ff2a4b";
      accentPicker.value = accent;
      root.style.setProperty("--hf-accent", accent);
      root.style.setProperty("--hf-accent-soft", hexToSoft(accent));

      const accentAll = localStorage.getItem(KEYS.accentAll);
      const hasFrAccent = !!localStorage.getItem("hf97_fr_accent");
      body.classList.toggle("hf-accent-all-text", hasFrAccent ? true : (accentAll === null ? true : accentAll === "1"));

      const fit = localStorage.getItem(KEYS.fit) || "cover";
      fitSel.value = fit;
      root.style.setProperty("--hf-fr-fit", fit);

      const zoom = localStorage.getItem(KEYS.zoom) || "1";
      zoomR.value = zoom;
      zoomV.textContent = Math.round(Number(zoom) * 100) + "%";
      root.style.setProperty("--hf-fr-zoom", zoom);

      const sx = localStorage.getItem(KEYS.sx) || "1";
      sxR.value = sx;
      sxV.textContent = Math.round(Number(sx) * 100) + "%";
      root.style.setProperty("--hf-fr-sx", sx);

      const sy = localStorage.getItem(KEYS.sy) || "1";
      syR.value = sy;
      syV.textContent = Math.round(Number(sy) * 100) + "%";
      root.style.setProperty("--hf-fr-sy", sy);

      const px = localStorage.getItem(KEYS.px) || "50";
      pxR.value = px;
      pxV.textContent = px + "%";
      root.style.setProperty("--hf-fr-px", px + "%");

      const py = localStorage.getItem(KEYS.py) || "50";
      pyR.value = py;
      pyV.textContent = py + "%";
      root.style.setProperty("--hf-fr-py", py + "%");

      const dim = localStorage.getItem(KEYS.dim) || "0.25";
      dimRange.value = dim;
      dimVal.textContent = Math.round(Number(dim) * 100) + "%";
      root.style.setProperty("--hf-fr-dim", dim);

      const alpha = localStorage.getItem(KEYS.alpha) || "0.20";
      alphaRange.value = alpha;
      alphaVal.textContent = Math.round(Number(alpha) * 100) + "%";
      root.style.setProperty("--hf-fr-alpha", alpha);
    }

    function syncVideo() {
      if (!currentVideo) return;
      if (document.hidden || !document.hasFocus() || !body.classList.contains("hf-fr-bg-active")) {
        currentVideo.pause();
      } else {
        currentVideo.play().catch(() => {});
      }
    }

    function loadMedia(file) {
      if (!file) return;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      currentUrl = URL.createObjectURL(file);
      backdrop.innerHTML = "";
      backdrop.classList.add("hf-has-custom-media");
      currentVideo = null;
      if (file.type.startsWith("video/")) {
        const v = document.createElement("video");
        v.src = currentUrl;
        v.autoplay = true;
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
        backdrop.appendChild(v);
        currentVideo = v;
      } else {
        const img = document.createElement("img");
        img.src = currentUrl;
        backdrop.appendChild(img);
      }
      body.classList.add("hf-fr-bg-active");

    function markFriendsState(open) {
      localStorage.setItem("hf83_friends_open", open ? "1" : "0");
      if (open) localStorage.setItem("hf83_friends_beat", String(Date.now()));
    }
    markFriendsState(!document.hidden);
    setInterval(() => {
      if (!document.hidden) markFriendsState(true);
    }, 3000);
    document.addEventListener("visibilitychange", () => markFriendsState(!document.hidden));
    window.addEventListener("focus", () => markFriendsState(true));
    window.addEventListener("beforeunload", () => markFriendsState(false));

    window.addEventListener("storage", (e) => {
      if (e.key === "hf83_friends_cmd" && e.newValue && e.newValue.startsWith("minimize:")) {
        markFriendsState(false);
        try {
          if (window.SteamClient && window.SteamClient.Window && window.SteamClient.Window.Minimize) {
            window.SteamClient.Window.Minimize();
          } else {
            window.close();
          }
        } catch {
          window.close();
        }
      }
    });

      syncVideo();
    }

    btn.addEventListener("click", () => panel.classList.toggle("open"));
    panel.querySelector("#hf-fr-close").addEventListener("click", () => panel.classList.remove("open"));
    panel.querySelector("#hf-fr-pick").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => loadMedia(e.target.files[0]));
    panel.querySelector("#hf-fr-toggle").addEventListener("click", () => {
      body.classList.toggle("hf-fr-bg-active");
      syncVideo();
    });
    panel.querySelector("#hf-fr-reset").addEventListener("click", () => {
      if (currentUrl) { URL.revokeObjectURL(currentUrl); currentUrl = null; }
      currentVideo = null;
      backdrop.innerHTML = "";
      backdrop.classList.remove("hf-has-custom-media");
      fileInput.value = "";
      localStorage.setItem(KEYS.fit, "cover");
      localStorage.setItem(KEYS.zoom, "1");
      localStorage.setItem(KEYS.sx, "1");
      localStorage.setItem(KEYS.sy, "1");
      localStorage.setItem(KEYS.px, "50");
      localStorage.setItem(KEYS.py, "50");
  

    syncFromStorage();
    applyFrLang(getFrLang());
    body.classList.add("hf-fr-bg-active");

    function markFriendsState(open) {
      localStorage.setItem("hf83_friends_open", open ? "1" : "0");
      if (open) localStorage.setItem("hf83_friends_beat", String(Date.now()));
    }
    markFriendsState(!document.hidden);
    setInterval(() => {
      if (!document.hidden) markFriendsState(true);
    }, 3000);
    document.addEventListener("visibilitychange", () => markFriendsState(!document.hidden));
    window.addEventListener("focus", () => markFriendsState(true));
    window.addEventListener("beforeunload", () => markFriendsState(false));

    window.addEventListener("storage", (e) => {
      if (e.key === "hf83_friends_cmd" && e.newValue && e.newValue.startsWith("minimize:")) {
        markFriendsState(false);
        try {
          if (window.SteamClient && window.SteamClient.Window && window.SteamClient.Window.Minimize) {
            window.SteamClient.Window.Minimize();
          } else {
            window.close();
          }
        } catch {
          window.close();
        }
      }
    });

    });

    fitSel.addEventListener("change", (e) => { root.style.setProperty("--hf-fr-fit", e.target.value); localStorage.setItem(KEYS.fit, e.target.value); });
    zoomR.addEventListener("input", (e) => { zoomV.textContent = Math.round(Number(e.target.value) * 100) + "%"; root.style.setProperty("--hf-fr-zoom", e.target.value); localStorage.setItem(KEYS.zoom, e.target.value); });
    sxR.addEventListener("input", (e) => { sxV.textContent = Math.round(Number(e.target.value) * 100) + "%"; root.style.setProperty("--hf-fr-sx", e.target.value); localStorage.setItem(KEYS.sx, e.target.value); });
    syR.addEventListener("input", (e) => { syV.textContent = Math.round(Number(e.target.value) * 100) + "%"; root.style.setProperty("--hf-fr-sy", e.target.value); localStorage.setItem(KEYS.sy, e.target.value); });
    pxR.addEventListener("input", (e) => { pxV.textContent = e.target.value + "%"; root.style.setProperty("--hf-fr-px", e.target.value + "%"); localStorage.setItem(KEYS.px, e.target.value); });
    pyR.addEventListener("input", (e) => { pyV.textContent = e.target.value + "%"; root.style.setProperty("--hf-fr-py", e.target.value + "%"); localStorage.setItem(KEYS.py, e.target.value); });
    dimRange.addEventListener("input", (e) => { dimVal.textContent = Math.round(Number(e.target.value) * 100) + "%"; root.style.setProperty("--hf-fr-dim", e.target.value); localStorage.setItem(KEYS.dim, e.target.value); });
    alphaRange.addEventListener("input", (e) => { alphaVal.textContent = Math.round(Number(e.target.value) * 100) + "%"; root.style.setProperty("--hf-fr-alpha", e.target.value); localStorage.setItem(KEYS.alpha, e.target.value); });
    accentPicker.addEventListener("input", (e) => {
      body.classList.add("hf-accent-all-text");
      root.style.setProperty("--hf-accent", e.target.value);
      root.style.setProperty("--hf-accent-soft", hexToSoft(e.target.value));
      localStorage.setItem("hf97_fr_accent", e.target.value);
    });

    document.addEventListener("visibilitychange", syncVideo);
    window.addEventListener("blur", () => currentVideo && currentVideo.pause());
    window.addEventListener("focus", syncVideo);
    window.addEventListener("storage", () => { syncFromStorage(); applyFrLang(getFrLang()); });
    window.addEventListener("keydown", (e) => {
      if (e.altKey && e.code === "KeyB") panel.classList.toggle("open");
    });

    syncFromStorage();
    body.classList.add("hf-fr-bg-active");

    function markFriendsState(open) {
      localStorage.setItem("hf83_friends_open", open ? "1" : "0");
      if (open) localStorage.setItem("hf83_friends_beat", String(Date.now()));
    }
    markFriendsState(!document.hidden);
    setInterval(() => {
      if (!document.hidden) markFriendsState(true);
    }, 3000);
    document.addEventListener("visibilitychange", () => markFriendsState(!document.hidden));
    window.addEventListener("focus", () => markFriendsState(true));
    window.addEventListener("beforeunload", () => markFriendsState(false));

    window.addEventListener("storage", (e) => {
      if (e.key === "hf83_friends_cmd" && e.newValue && e.newValue.startsWith("minimize:")) {
        markFriendsState(false);
        try {
          if (window.SteamClient && window.SteamClient.Window && window.SteamClient.Window.Minimize) {
            window.SteamClient.Window.Minimize();
          } else {
            window.close();
          }
        } catch {
          window.close();
        }
      }
    });

  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(initFriends, 250));
  } else {
    setTimeout(initFriends, 250);
  }
})();
