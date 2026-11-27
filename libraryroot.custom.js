/* HaveFun_gif v1.0.0 — Main Controller */
(() => {
  if (!document.documentElement.classList.contains("MillenniumWindow_MainSteamWindow")) {
    return;
  }

  const HF_SVG = "<svg class=\"hf-brand-svg\" viewBox=\"10 6 108 88\" width=\"24\" height=\"19\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" style=\"display:inline-block;vertical-align:middle;\"><path d=\"M16 32L31 23V43H52V30L62 9V91L52 79V54H31V70L16 79V32Z\" fill=\"currentColor\"/><path d=\"M68 23H114L98 37H74L68 41V23Z\" fill=\"currentColor\"/><path d=\"M68 47H104L92 59H78V74L68 83V47Z\" fill=\"currentColor\"/></svg>";
  const SIDEBAR_SVG = "<svg class=\"hf-logo-svg\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\" stroke=\"currentColor\" stroke-width=\"2\"/><line x1=\"9\" y1=\"4\" x2=\"9\" y2=\"20\" stroke=\"currentColor\" stroke-width=\"2\"/></svg>";

  function arrangeTopBar() {
    const titleBar = document.querySelector(".TopBar > .TitleBar");
    const rootMenu = titleBar && titleBar.querySelector(".RootMenuBar");
    const controls = titleBar && titleBar.querySelector(".TitleBarControls");
    const superNavBar = document.querySelector(".TopBar .SuperNavBar");

    if (titleBar && rootMenu && superNavBar && superNavBar.parentElement !== titleBar) {
      rootMenu.insertAdjacentElement("afterend", superNavBar);
    }

    if (rootMenu && !document.getElementById("hf-sidebar-toggle-btn")) {
      const sideBtn = document.createElement("button");
      sideBtn.id = "hf-sidebar-toggle-btn";
      sideBtn.className = "hf-dock-btn hf-icon-only";
      sideBtn.innerHTML = SIDEBAR_SVG;
      sideBtn.title = "Свернуть / развернуть список игр";
      sideBtn.addEventListener("click", () => {
        const collapsed = document.body.classList.toggle("hf-sidebar-collapsed");
        localStorage.setItem("hf_v84_sidebar_collapsed", collapsed ? "1" : "0");
        window.dispatchEvent(new Event("hf-layout-changed"));
      });
      rootMenu.appendChild(sideBtn);
    }

    const bottomBar = document.querySelector(".BottomBar");
    if (!controls || !bottomBar || controls.dataset.hfRelocated === "1") return;

    const friendsBtn = bottomBar.querySelector(".FriendsButton");
    const dlBtn = bottomBar.querySelector(".DownloadStatus");
    const addBtn = bottomBar.querySelector(".AddGameButton");

    if (friendsBtn) {
      friendsBtn.classList.add("hf-friends-float");
      friendsBtn.title = "Открыть / свернуть Друзья и чат";
      const reactRoot = document.getElementById("popup_target") || document.querySelector(".OuterFrame") || document.body;
      reactRoot.appendChild(friendsBtn);

      if (friendsBtn.dataset.hfToggleBound !== "1") {
        friendsBtn.dataset.hfToggleBound = "1";
        friendsBtn.addEventListener("click", (e) => {
          const isOpen = localStorage.getItem("hf83_friends_open") === "1";
          const lastBeat = Number(localStorage.getItem("hf83_friends_beat") || "0");
          const alive = isOpen && (Date.now() - lastBeat < 12000);
          if (alive) {
            e.preventDefault();
            e.stopPropagation();
            localStorage.setItem("hf83_friends_open", "0");
            localStorage.setItem("hf83_friends_cmd", "minimize:" + Date.now());
          }
        }, true);
      }
    }
    if (dlBtn) {
      dlBtn.classList.add("hf-dock-btn", "hf-icon-only");
      dlBtn.title = "Управление загрузками";
      controls.prepend(dlBtn);
    }
    if (addBtn) {
      addBtn.classList.add("hf-dock-btn", "hf-icon-only");
      addBtn.title = "Добавить игру";
      controls.prepend(addBtn);
    }

    if (!document.getElementById("hf-studio-btn")) {
      const studioBtn = document.createElement("button");
      studioBtn.id = "hf-studio-btn";
      studioBtn.className = "hf-dock-btn";
      studioBtn.innerHTML = `<span class="hf-brand-icon" style="color:var(--hf-accent);display:inline-flex;align-items:center;">${HF_SVG}</span><span class="Text">HaveFun</span>`;
      studioBtn.title = "Настройки темы, эффекты и JS редактор (Alt+B)";
      studioBtn.addEventListener("click", () => {
        const p = document.getElementById("hf-studio-panel");
        if (p) p.classList.toggle("open");
      });
      controls.prepend(studioBtn);
    }

    controls.dataset.hfRelocated = "1";
  }

  const LOGO_STORE_KEY = "hf_v84_logo_positions";
  function loadLogoMap() {
    try { return JSON.parse(localStorage.getItem(LOGO_STORE_KEY) || "{}"); } catch { return {}; }
  }
  function saveLogoMap(map) {
    try { localStorage.setItem(LOGO_STORE_KEY, JSON.stringify(map)); } catch {}
  }
  function getLogoId(img) {
    if (!img || !img.src) return null;
    const m = img.src.match(/\/assets\/(\d+)\//);
    return m ? m[1] : img.src.split("?")[0];
  }
  function clampLogo(vx, vy, scale) {
    const safeVx = Number.isFinite(vx) ? Math.max(5, Math.min(95, vx)) : 25;
    const safeVy = Number.isFinite(vy) ? Math.max(8, Math.min(92, vy)) : 60;
    const safeScale = Number.isFinite(scale) ? Math.max(0.25, Math.min(3.5, scale)) : 1;
    return { vx: safeVx, vy: safeVy, scale: safeScale };
  }
  function clearLogoInlineStyle(img) {
    if (!img) return;
    img.classList.remove("hf-free-logo");
    img.style.left = "";
    img.style.top = "";
    img.style.removeProperty("--hf-logo-scale");
    img.style.removeProperty("transform");
  }
  function placeLogoAtViewportCenter(img, targetX, targetY, scale) {
    if (!img) return;
    const clampedX = Math.max(40, Math.min(window.innerWidth - 40, targetX));
    const clampedY = Math.max(60, Math.min(window.innerHeight - 40, targetY));
    img.classList.add("hf-free-logo");
    img.style.setProperty("--hf-logo-scale", String(scale));
    img.style.setProperty("transform", `translate(-50%, -50%) scale(${scale})`, "important");
    const curL = parseFloat(img.style.left);
    const curT = parseFloat(img.style.top);
    if (!Number.isFinite(curL)) img.style.left = clampedX + "px";
    if (!Number.isFinite(curT)) img.style.top = clampedY + "px";
    const r = img.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      const dx = clampedX - (r.left + r.width / 2);
      const dy = clampedY - (r.top + r.height / 2);
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        img.style.left = ((parseFloat(img.style.left) || 0) + dx) + "px";
        img.style.top = ((parseFloat(img.style.top) || 0) + dy) + "px";
      }
    }
  }
  function applySavedLogoPosition(img) {
    if (!img) return;
    const id = getLogoId(img);
    if (!id) return;
    const map = loadLogoMap();
    const raw = map[id];
    if (raw) {
      const pos = clampLogo(raw.vx, raw.vy, raw.scale);
      placeLogoAtViewportCenter(img, (pos.vx / 100) * window.innerWidth, (pos.vy / 100) * window.innerHeight, pos.scale);
    } else if (!document.body.classList.contains("hf-logo-edit-mode")) {
      clearLogoInlineStyle(img);
    }
  }

  function createFxEngine(canvas) {
    const ctx = canvas.getContext("2d");
    let mode = "none";
    let intensity = 0.6;
    let fxColor = "#ffffff";
    let rafId = null;
    let items = [];
    let tick = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      spawn();
    }

    function currentFxColor() {
      return fxColor || getComputedStyle(document.documentElement).getPropertyValue("--hf-accent").trim() || "#ffffff";
    }

    function countFor(base) {
      return Math.max(6, Math.round(base * (0.3 + intensity * 1.1)));
    }

    function spawn() {
      const w = canvas.width, h = canvas.height;
      items = [];
      if (mode === "none") return;

      if (mode === "snow") {
        for (let i = 0; i < countFor(75); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, r: 1.2+Math.random()*2.8, vy: 0.6+Math.random()*1.4, vx: (Math.random()-0.5)*0.6, a: 0.35+Math.random()*0.6, ph: Math.random()*6.28 });
        }
      } else if (mode === "rain") {
        for (let i = 0; i < countFor(110); i++) {
          const depth = 0.4 + Math.random() * 0.9;
          items.push({
            x: Math.random() * (w + 180),
            y: Math.random() * h,
            len: (10 + Math.random() * 20) * depth,
            vy: (10 + Math.random() * 9) * depth,
            vx: -1.8 * depth,
            lw: 0.55 + depth * 0.65,
            a: 0.12 + depth * 0.28,
            splash: 0, sx: 0, sy: 0
          });
        }
      } else if (mode === "petals") {
        for (let i = 0; i < countFor(42); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, sz: 5+Math.random()*7, vy: 0.8+Math.random()*1.4, vx: 0.4+Math.random()*1.1, rot: Math.random()*6.28, vr: (Math.random()-0.5)*0.05, ph: Math.random()*6.28 });
        }
      } else if (mode === "embers") {
        for (let i = 0; i < countFor(60); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, r: 1+Math.random()*2.6, vy: -(0.7+Math.random()*1.9), vx: (Math.random()-0.5)*0.9, ph: Math.random()*6.28 });
        }
      } else if (mode === "stardust") {
        for (let i = 0; i < countFor(65); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, r: 1+Math.random()*2.5, vx: (Math.random()-0.5)*0.35, vy: (Math.random()-0.5)*0.35, ph: Math.random()*6.28 });
        }
      } else if (mode === "matrix") {
        const cols = Math.max(12, Math.floor(w / 26));
        const active = Math.min(cols, countFor(32));
        for (let i = 0; i < active; i++) {
          items.push({ x: Math.floor(Math.random()*cols)*26, y: Math.random()*h, vy: 2.5+Math.random()*4, ch: "01HFアイウエオカキクケコ"[Math.floor(Math.random()*14)] });
        }
      } else if (mode === "neon") {
        for (let i = 0; i < countFor(22); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, len: 60+Math.random()*140, vx: 6+Math.random()*9, a: 0.2+Math.random()*0.4 });
        }
      } else if (mode === "bubbles") {
        for (let i = 0; i < countFor(38); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, r: 4+Math.random()*12, vy: -(0.5+Math.random()*1.1), ph: Math.random()*6.28 });
        }
      } else if (mode === "meteors") {
        for (let i = 0; i < countFor(9); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h*0.6, vx: 7+Math.random()*6, vy: 3.5+Math.random()*3, len: 55+Math.random()*75, wait: Math.random()*140 });
        }
      } else if (mode === "leaves") {
        for (let i = 0; i < countFor(36); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, sz: 6+Math.random()*7, vy: 0.8+Math.random()*1.3, vx: 0.5+Math.random()*0.9, rot: Math.random()*6.28, vr: (Math.random()-0.5)*0.04, col: ["#e65c2e","#f59e0b","#dc2626","#d97706"][i%4], ph: Math.random()*6.28 });
        }
      } else if (mode === "constellation") {
        for (let i = 0; i < countFor(48); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-0.5)*0.6, vy: (Math.random()-0.5)*0.6, r: 1.8 });
        }
      } else if (mode === "aurora") {
        for (let i = 0; i < 4; i++) {
          items.push({ y: h*(0.15 + i*0.22), amp: 35+i*18, freq: 0.002+i*0.0007, ph: i*1.7 });
        }
      } else if (mode === "clouds") {
        for (let i = 0; i < countFor(14); i++) {
          items.push({ x: Math.random()*w, y: Math.random()*h, r: 90+Math.random()*160, vx: 0.25+Math.random()*0.65, a: 0.05+Math.random()*0.09 });
        }
      }
    }

    function frame() {
      if (mode === "none" || document.hidden || !document.hasFocus() || document.body.classList.contains("hf-on-web-tab")) {
        rafId = null;
        return;
      }
      tick++;
      const w = canvas.width, h = canvas.height;
      const acc = currentFxColor();
      ctx.clearRect(0, 0, w, h);

      if (mode === "snow") {
        ctx.fillStyle = acc;
        for (const p of items) {
          p.y += p.vy; p.x += p.vx + Math.sin(tick*0.02 + p.ph)*0.45;
          if (p.y > h) { p.y = -5; p.x = Math.random()*w; }
          if (p.x > w) p.x = 0; if (p.x < 0) p.x = w;
          ctx.globalAlpha = p.a;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        }
      } else if (mode === "rain") {
        for (const p of items) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y > h - 6) {
            if (p.lw > 0.95 && Math.random() < 0.45) {
              p.splash = 1; p.sx = p.x; p.sy = h - 4 - Math.random() * 14;
            }
            p.y = -p.len - Math.random() * 40;
            p.x = Math.random() * (w + 180);
          }
          const x2 = p.x + p.vx * 1.4;
          const y2 = p.y + p.len;
          const grad = ctx.createLinearGradient(p.x, p.y, x2, y2);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(0.75, acc);
          grad.addColorStop(1, acc);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.lw;
          ctx.lineCap = "round";
          ctx.globalAlpha = p.a;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          if (p.splash > 0) {
            ctx.strokeStyle = acc;
            ctx.lineWidth = 0.8;
            ctx.globalAlpha = p.splash * 0.28;
            const rad = (1 - p.splash) * 10 + 2;
            ctx.beginPath();
            ctx.ellipse(p.sx, p.sy, rad, rad * 0.35, 0, 0, 6.28);
            ctx.stroke();
            p.splash -= 0.09;
            if (p.splash < 0) p.splash = 0;
          }
        }
      } else if (mode === "petals") {
        for (const p of items) {
          p.y += p.vy; p.x += p.vx + Math.sin(tick*0.025 + p.ph)*0.8; p.rot += p.vr;
          if (p.y > h+12) { p.y = -12; p.x = Math.random()*w; }
          if (p.x > w+12) p.x = -12;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.globalAlpha = 0.78; ctx.fillStyle = acc;
          ctx.beginPath(); ctx.ellipse(0, 0, p.sz, p.sz*0.52, 0, 0, 6.28); ctx.fill();
          ctx.restore();
        }
      } else if (mode === "embers") {
        for (const p of items) {
          p.y += p.vy; p.x += p.vx + Math.sin(tick*0.04 + p.ph)*0.5;
          if (p.y < -10) { p.y = h+10; p.x = Math.random()*w; }
          ctx.globalAlpha = 0.4 + 0.55*Math.abs(Math.sin(tick*0.05 + p.ph));
          ctx.fillStyle = acc;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        }
      } else if (mode === "stardust") {
        for (const p of items) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
          ctx.globalAlpha = 0.25 + 0.65*Math.abs(Math.sin(tick*0.03 + p.ph));
          ctx.fillStyle = acc;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        }
      } else if (mode === "matrix") {
        ctx.font = "bold 14px Consolas, monospace"; ctx.fillStyle = acc;
        for (const p of items) {
          p.y += p.vy;
          if (tick % 6 === 0) p.ch = "01HFアイウエオカキクケコ"[Math.floor(Math.random()*14)];
          if (p.y > h+20) p.y = -20;
          ctx.globalAlpha = 0.72; ctx.fillText(p.ch, p.x, p.y);
          ctx.globalAlpha = 0.26; ctx.fillText(p.ch, p.x, p.y - 16);
        }
      } else if (mode === "neon") {
        ctx.strokeStyle = acc; ctx.lineWidth = 1.6;
        for (const p of items) {
          p.x += p.vx;
          if (p.x - p.len > w) { p.x = -p.len; p.y = Math.random()*h; }
          ctx.globalAlpha = p.a;
          ctx.beginPath(); ctx.moveTo(p.x - p.len, p.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
      } else if (mode === "bubbles") {
        ctx.strokeStyle = acc; ctx.lineWidth = 1.2;
        for (const p of items) {
          p.y += p.vy; p.x += Math.sin(tick*0.02 + p.ph)*0.5;
          if (p.y < -20) { p.y = h+20; p.x = Math.random()*w; }
          ctx.globalAlpha = 0.35;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.stroke();
        }
      } else if (mode === "meteors") {
        ctx.strokeStyle = acc; ctx.lineWidth = 2;
        for (const p of items) {
          if (p.wait > 0) { p.wait--; continue; }
          p.x += p.vx; p.y += p.vy;
          ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.len, p.y - p.len*0.5); ctx.stroke();
          if (p.x > w+120 || p.y > h+120) { p.x = Math.random()*w*0.7; p.y = -20; p.wait = 40 + Math.random()*120; }
        }
      } else if (mode === "leaves") {
        for (const p of items) {
          p.y += p.vy; p.x += p.vx + Math.sin(tick*0.02 + p.ph)*0.9; p.rot += p.vr;
          if (p.y > h+15) { p.y = -15; p.x = Math.random()*w; }
          if (p.x > w+15) p.x = -15;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.globalAlpha = 0.8; ctx.fillStyle = acc;
          ctx.beginPath(); ctx.ellipse(0, 0, p.sz, p.sz*0.48, 0, 0, 6.28); ctx.fill();
          ctx.restore();
        }
      } else if (mode === "constellation") {
        ctx.fillStyle = acc; ctx.strokeStyle = acc; ctx.lineWidth = 0.8;
        for (let i = 0; i < items.length; i++) {
          const a = items[i];
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
          ctx.globalAlpha = 0.65;
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.28); ctx.fill();
          for (let j = i+1; j < items.length; j++) {
            const b = items[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 115) {
              ctx.globalAlpha = (1 - dist/115) * 0.35;
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
          }
        }
      } else if (mode === "aurora") {
        ctx.strokeStyle = acc; ctx.lineWidth = 28;
        for (const p of items) {
          ctx.globalAlpha = 0.08 * (0.5 + intensity);
          ctx.beginPath();
          for (let x = 0; x <= w; x += 40) {
            const y = p.y + Math.sin(x * p.freq + tick*0.015 + p.ph) * p.amp;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (mode === "clouds") {
        for (const p of items) {
          p.x += p.vx;
          if (p.x - p.r > w) { p.x = -p.r; p.y = Math.random()*h; }
          const grad = ctx.createRadialGradient(p.x, p.y, p.r*0.1, p.x, p.y, p.r);
          grad.addColorStop(0, acc);
          grad.addColorStop(1, "transparent");
          ctx.globalAlpha = p.a * (0.5 + intensity);
          ctx.fillStyle = grad;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (mode === "none") {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (!rafId && !document.hidden && document.hasFocus() && !document.body.classList.contains("hf-on-web-tab")) {
        rafId = requestAnimationFrame(frame);
      }
    }

    window.addEventListener("resize", resize);
    resize();

    return {
      setMode(m) {
        mode = m || "none";
        canvas.style.display = mode === "none" ? "none" : "block";
        spawn();
        if (mode === "none" && rafId) { cancelAnimationFrame(rafId); rafId = null; ctx.clearRect(0,0,canvas.width,canvas.height); }
        else start();
      },
      setIntensity(v) {
        intensity = Number(v);
        spawn();
      },
      setColor(c) {
        fxColor = c || "#ffffff";
      },
      sync: start
    };
  }

  function init() {
    if (document.getElementById("hf-studio-panel")) return;

    const KEYS = {
      fit: "hf_v84_fit",
      zoom: "hf_v84_zoom",
      stretchX: "hf_v84_stretch_x",
      stretchY: "hf_v84_stretch_y",
      posX: "hf_v84_pos_x",
      posY: "hf_v84_pos_y",
      dim: "hf_v84_dim",
      alpha: "hf_v84_alpha",
      accent: "hf_v84_accent",
      playbarText: "hf_v84_playbar_text",
      lowerText: "hf_v84_lower_text",
      sidebarText: "hf_v84_sidebar_text",
      fxMode: "hf_v84_fx_mode",
      fxInt: "hf_v84_fx_int",
      fxColor: "hf_v84_fx_color",
      hideLogo: "hf_v84_hide_logo",
      logoAnim: "hf_v84_logo_anim",
      logoSpeed: "hf_v84_logo_speed",
      logoPower: "hf_v84_logo_power",
      haloPower: "hf_v84_halo_power",
      haloColor: "hf_v84_halo_color",
      playOnly: "hf_v84_play_only",
      playbarPos: "hf_v84_playbar_pos",
      headerCenter: "hf_v84_header_center",
      cleanGame: "hf_v84_clean_game",
      hideHero: "hf60_hide_hero",
      sidebarRight: "hf_v84_sidebar_right",
      sidebarCollapsed: "hf_v84_sidebar_collapsed",
      bottomDock: "hf_v84_bottom_dock",
      hideWhatsNew: "hf63_hide_whatsnew",
      topbarTransparent: "hf_v84_topbar_transparent",
      accentAllText: "hf_v84_accent_all_text",
      customJs: "hf70_custom_js",
      customCss: "hf70_custom_css"
    };

    const root = document.documentElement;
    const body = document.body;

    const backdrop = document.createElement("div");
    backdrop.id = "hf-live-backdrop";
    body.prepend(backdrop);

    const fxCanvas = document.createElement("canvas");
    fxCanvas.id = "hf-fx-canvas";
    body.append(fxCanvas);
    const fxEngine = createFxEngine(fxCanvas);

    const customStyleEl = document.createElement("style");
    customStyleEl.id = "hf-user-custom-css";
    document.body.appendChild(customStyleEl);

    const logoHud = document.createElement("div");
    logoHud.id = "hf-logo-hud";
    logoHud.innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:6px;">${HF_SVG} <span id="hf-hud-mode-lbl">Тяни логотип мышкой</span> • Колёсико: размер (<b id="hf-logo-scale-lbl">100%</b>)</span>
      <button id="hf-logo-reset-hud">Сброс</button>
      <button id="hf-logo-done-hud" class="hf-done">Готово</button>
    `;
    body.append(logoHud);

    const panel = document.createElement("div");
    panel.id = "hf-studio-panel";
    panel.innerHTML = `
      <div class="hf-header">
        <span class="hf-title" style="display:inline-flex;align-items:center;gap:7px;">${HF_SVG} HaveFun_gif v1.0.0</span>
        <div style="display:flex;gap:5px;align-items:center;">
          <button class="hf-btn" id="hf-lang-btn" style="padding:3px 7px;font-size:10px;" title="RU / EN">RU</button>
          <button class="hf-btn" id="hf-tab-main" style="padding:3px 7px;font-size:10px;">Тема</button>
          <button class="hf-btn" id="hf-tab-code" style="padding:3px 7px;font-size:10px;">&lt;/&gt; JS/CSS</button>
          <button class="hf-close" id="hf-close-btn" title="Закрыть">✕</button>
        </div>
      </div>

      <div id="hf-view-main" style="display:flex;flex-direction:column;gap:8px;">
        <div class="hf-label">Полноэкранная GIF / Видео (автопауза при сворачивании)</div>
        <div class="hf-row">
          <button class="hf-btn" id="hf-pick-media">Выбрать файл</button>
          <button class="hf-btn" id="hf-toggle-bg">Вкл / Выкл</button>
        </div>
        <input id="hf-file-input" type="file" accept="image/*,video/mp4,video/webm" style="display:none;" />

        <div class="hf-row">
          <select class="hf-select" id="hf-fit-select" style="flex:1;">
            <option value="cover">Подгонка: Заполнить (cover)</option>
            <option value="fill">Подгонка: Растянуть на экран (fill)</option>
            <option value="contain">Подгонка: Вписать целиком (contain)</option>
          </select>
          <button class="hf-btn" id="hf-reset-bg" style="flex:0 0 auto;">Сброс</button>
        </div>

        <label class="hf-slider">
          <span>Общий масштаб (Зум): <b id="hf-zoom-val">100%</b></span>
          <input id="hf-zoom-range" type="range" min="0.5" max="2.2" step="0.01" value="1" />
        </label>

        <div class="hf-row">
          <label class="hf-slider" style="flex:1;">
            <span>Растянуть X: <b id="hf-sx-val">100%</b></span>
            <input id="hf-sx-range" type="range" min="0.5" max="2.0" step="0.01" value="1" />
          </label>
          <label class="hf-slider" style="flex:1;">
            <span>Растянуть Y: <b id="hf-sy-val">100%</b></span>
            <input id="hf-sy-range" type="range" min="0.5" max="2.0" step="0.01" value="1" />
          </label>
        </div>

        <div class="hf-row">
          <label class="hf-slider" style="flex:1;">
            <span>Сдвиг X: <b id="hf-x-val">50%</b></span>
            <input id="hf-x-range" type="range" min="0" max="100" step="1" value="50" />
          </label>
          <label class="hf-slider" style="flex:1;">
            <span>Сдвиг Y: <b id="hf-y-val">50%</b></span>
            <input id="hf-y-range" type="range" min="0" max="100" step="1" value="50" />
          </label>
        </div>

        <label class="hf-slider">
          <span>Затемнение фона: <b id="hf-dim-val">30%</b></span>
          <input id="hf-dim-range" type="range" min="0" max="0.85" step="0.01" value="0.30" />
        </label>

        <label class="hf-slider">
          <span>Плотность панелей (0% = стекло / 100% = глухо): <b id="hf-alpha-val">32%</b></span>
          <input id="hf-alpha-range" type="range" min="0" max="1" step="0.01" value="0.32" />
        </label>

        <div class="hf-label">Визуальные эффекты (13 шт., автопауза в играх)</div>
        <select class="hf-select" id="hf-fx-select">
          <option value="none">Эффект: Выкл</option>
          <option value="snow">❄ Снег</option>
          <option value="rain">🌧 Дождь</option>
          <option value="petals">🌸 Лепестки (сакура / мак)</option>
          <option value="embers">🔥 Искры и угли</option>
          <option value="stardust">✨ Звёздная пыль</option>
          <option value="matrix">💻 Матрица (код)</option>
          <option value="neon">⚡ Неоновые линии</option>
          <option value="bubbles">🫧 Пузырьки</option>
          <option value="meteors">🌟 Падающие звёзды</option>
          <option value="leaves">🍂 Осенние листья</option>
          <option value="constellation">🌌 Созвездия (паутина)</option>
          <option value="aurora">🌈 Северное сияние</option>
          <option value="clouds">☁ Облака / Дымка</option>
        </select>
        <label class="hf-slider">
          <span>Интенсивность эффекта: <b id="hf-fx-int-val">60%</b></span>
          <input id="hf-fx-int" type="range" min="0.2" max="1" step="0.01" value="0.6" />
        </label>
        <div class="hf-row" style="align-items:center; justify-content:space-between;">
          <span>Цвет эффектов</span>
          <input id="hf-fx-color" type="color" value="#ffffff" />
        </div>

        <div class="hf-label">Логотип игры (перенос, скрытие и анимация)</div>
        <div class="hf-row">
          <button class="hf-btn" id="hf-edit-logo-btn">Передвинуть и увеличить</button>
          <button class="hf-btn" id="hf-reset-logo-btn" style="flex:0 0 auto;">Сброс</button>
        </div>
        <select class="hf-select" id="hf-logo-anim-select">
          <option value="none">Анимация логотипа: Нет</option>
          <option value="float">🌊 Плавное парение (левитация)</option>
          <option value="pulse">💓 Пульсация (дыхание)</option>
          <option value="glow">✨ Неоновое свечение</option>
          <option value="glitch">⚡ Глитч (киберпанк)</option>
          <option value="sway">🔄 Лёгкое покачивание</option>
          <option value="rgb">🌈 Радужное переливание (RGB)</option>
          <option value="shimmer">💫 Мягкое мерцание</option>
        </select>
        <div class="hf-row">
          <label class="hf-slider" style="flex:1;">
            <span>Скорость: <b id="hf-lspeed-val">2.4с</b></span>
            <input id="hf-lspeed-range" type="range" min="0.6" max="6.0" step="0.1" value="2.4" />
          </label>
          <label class="hf-slider" style="flex:1;">
            <span>Сила: <b id="hf-lpower-val">100%</b></span>
            <input id="hf-lpower-range" type="range" min="0.2" max="2.0" step="0.05" value="1" />
          </label>
        </div>
        <label class="hf-check">
          <input id="hf-chk-hidelogo" type="checkbox" />
          <span>Скрыть логотип игры</span>
        </label>

        <div class="hf-label">Плейбар (перенос и минимализм)</div>
        <div class="hf-row">
          <button class="hf-btn" id="hf-edit-pb-btn">Передвинуть плейбар</button>
          <button class="hf-btn" id="hf-reset-pb-btn" style="flex:0 0 auto;">Сброс</button>
        </div>
        <label class="hf-check">
          <input id="hf-chk-playonly" type="checkbox" />
          <span>Только кнопка «Играть» (минимал-режим)</span>
        </label>

        <div class="hf-label">Цвета по зонам и чёткость текста/иконок</div>
        <div class="hf-row" style="align-items:center; justify-content:space-between;">
          <span>Всё целиком (главный цвет)</span>
          <input id="hf-accent-picker" type="color" value="#ff2a4b" />
        </div>
        <div class="hf-row" style="align-items:center; justify-content:space-between;">
          <span>Текст списка игр</span>
          <input id="hf-sidetext-picker" type="color" value="#ff2a4b" />
        </div>
        <div class="hf-row" style="align-items:center; justify-content:space-between;">
          <span>Текст плейбара</span>
          <input id="hf-pbtext-picker" type="color" value="#ff2a4b" />
        </div>
        <div class="hf-row" style="align-items:center; justify-content:space-between;">
          <span>Текст ниже плейбара (карточки)</span>
          <input id="hf-lowtext-picker" type="color" value="#ff2a4b" />
        </div>

        <div class="hf-label">Шапка и раскладка</div>
        <label class="hf-check">
          <input id="hf-chk-topbar-trans" type="checkbox" checked />
          <span>Прозрачная шапка (только текст и иконки)</span>
        </label>
        <label class="hf-check">
          <input id="hf-chk-accent-all" type="checkbox" checked />
          <span>Красить иконки и шапку в акцентный цвет</span>
        </label>
        <label class="hf-check">
          <input id="hf-chk-cleangame" type="checkbox" />
          <span>Чистый экран игры (убрать лишние блоки)</span>
        </label>
        <label class="hf-slider">
          <span>Сила обводки текста и иконок: <b id="hf-halopow-val">70%</b></span>
          <input id="hf-halopow-range" type="range" min="0" max="1" step="0.01" value="0.70" />
        </label>
        <div class="hf-row" style="align-items:center; justify-content:space-between;">
          <span>Цвет обводки / тени</span>
          <input id="hf-halocolor-picker" type="color" value="#000000" />
        </div>

        <label class="hf-check">
          <input id="hf-chk-sidebar-right" type="checkbox" />
          <span>Список игр справа</span>
        </label>
        <label class="hf-check">
          <input id="hf-chk-headercenter" type="checkbox" />
          <span>Увеличить вкладку «Друзья»</span>
        </label>
      </div>

      <div id="hf-view-code" style="display:none;flex-direction:column;gap:8px;">
        <div class="hf-label">Быстрый JS редактор</div>
        <textarea id="hf-js-editor" class="hf-codearea" rows="8" placeholder="// Вставь свой JS код сюда..."></textarea>
        <div class="hf-row">
          <button class="hf-btn" id="hf-js-run">▶ Выполнить</button>
          <button class="hf-btn" id="hf-js-save">💾 Автозапуск</button>
          <button class="hf-btn" id="hf-js-clear" style="flex:0 0 auto;">✕</button>
        </div>
        <div class="hf-label">Быстрый CSS редактор</div>
        <textarea id="hf-css-editor" class="hf-codearea" rows="5" placeholder="/* Свой CSS код... */"></textarea>
        <div class="hf-row">
          <button class="hf-btn" id="hf-css-apply">Применить CSS</button>
          <button class="hf-btn" id="hf-css-clear" style="flex:0 0 auto;">✕</button>
        </div>
        <div id="hf-code-status" style="font-size:11px;color:var(--hf-text-muted);min-height:16px;"></div>
      </div>
    `;

    body.append(panel);

    const viewMain = panel.querySelector("#hf-view-main");
    const viewCode = panel.querySelector("#hf-view-code");
    panel.querySelector("#hf-tab-main").addEventListener("click", () => { viewMain.style.display = "flex"; viewCode.style.display = "none"; });
    panel.querySelector("#hf-tab-code").addEventListener("click", () => { viewMain.style.display = "none"; viewCode.style.display = "flex"; });

    const jsEditor = panel.querySelector("#hf-js-editor");
    const cssEditor = panel.querySelector("#hf-css-editor");
    const codeStatus = panel.querySelector("#hf-code-status");

    let userJsNodes = [];
    let userJsIntervals = [];
    let userJsTimeouts = [];

    function cleanupCustomJs() {
      userJsIntervals.forEach((id) => clearInterval(id));
      userJsTimeouts.forEach((id) => clearTimeout(id));
      userJsNodes.forEach((el) => { try { el.remove(); } catch {} });
      userJsIntervals = [];
      userJsTimeouts = [];
      userJsNodes = [];
    }

    function runCustomJs(code, silent) {
      cleanupCustomJs();
      if (!code || !code.trim()) return;
      const before = new Set(Array.from(document.body.children));
      const trackedSetInterval = (...args) => {
        const id = window.setInterval(...args);
        userJsIntervals.push(id);
        return id;
      };
      const trackedSetTimeout = (...args) => {
        const id = window.setTimeout(...args);
        userJsTimeouts.push(id);
        return id;
      };
      try {
        (new Function("setInterval", "setTimeout", code))(trackedSetInterval, trackedSetTimeout);
        Array.from(document.body.children).forEach((el) => {
          if (!before.has(el)) userJsNodes.push(el);
        });
        if (!silent) codeStatus.textContent = "✓ JS выполнен без ошибок";
      } catch (err) {
        codeStatus.textContent = "Ошибка JS: " + err.message;
      }
    }
    panel.querySelector("#hf-js-run").addEventListener("click", () => runCustomJs(jsEditor.value, false));
    panel.querySelector("#hf-js-save").addEventListener("click", () => { localStorage.setItem(KEYS.customJs, jsEditor.value); runCustomJs(jsEditor.value, false); codeStatus.textContent = "💾 JS сохранён в автозапуск"; });
    panel.querySelector("#hf-js-clear").addEventListener("click", () => { cleanupCustomJs(); jsEditor.value = ""; localStorage.removeItem(KEYS.customJs); codeStatus.textContent = "✓ JS остановлен и очищен"; });
    panel.querySelector("#hf-css-apply").addEventListener("click", () => { customStyleEl.textContent = cssEditor.value; document.body.appendChild(customStyleEl); localStorage.setItem(KEYS.customCss, cssEditor.value); codeStatus.textContent = "✓ CSS применён"; });
    panel.querySelector("#hf-css-clear").addEventListener("click", () => { cssEditor.value = ""; customStyleEl.textContent = ""; localStorage.removeItem(KEYS.customCss); codeStatus.textContent = "CSS очищен"; });

    const fileInput = panel.querySelector("#hf-file-input");
    const fitSelect = panel.querySelector("#hf-fit-select");
    const zoomRange = panel.querySelector("#hf-zoom-range");
    const zoomVal = panel.querySelector("#hf-zoom-val");
    const sxRange = panel.querySelector("#hf-sx-range");
    const sxVal = panel.querySelector("#hf-sx-val");
    const syRange = panel.querySelector("#hf-sy-range");
    const syVal = panel.querySelector("#hf-sy-val");
    const xRange = panel.querySelector("#hf-x-range");
    const xVal = panel.querySelector("#hf-x-val");
    const yRange = panel.querySelector("#hf-y-range");
    const yVal = panel.querySelector("#hf-y-val");
    const dimRange = panel.querySelector("#hf-dim-range");
    const dimVal = panel.querySelector("#hf-dim-val");
    const alphaRange = panel.querySelector("#hf-alpha-range");
    const alphaVal = panel.querySelector("#hf-alpha-val");
    const fxSelect = panel.querySelector("#hf-fx-select");
    const fxIntRange = panel.querySelector("#hf-fx-int");
    const fxIntVal = panel.querySelector("#hf-fx-int-val");
    const fxColorPicker = panel.querySelector("#hf-fx-color");
    const logoAnimSelect = panel.querySelector("#hf-logo-anim-select");
    const logoSpeedRange = panel.querySelector("#hf-lspeed-range");
    const logoSpeedVal = panel.querySelector("#hf-lspeed-val");
    const logoPowerRange = panel.querySelector("#hf-lpower-range");
    const logoPowerVal = panel.querySelector("#hf-lpower-val");
    const accentPicker = panel.querySelector("#hf-accent-picker");
    const sideTextPicker = panel.querySelector("#hf-sidetext-picker");
    const pbTextPicker = panel.querySelector("#hf-pbtext-picker");
    const lowTextPicker = panel.querySelector("#hf-lowtext-picker");
    const haloPowRange = panel.querySelector("#hf-halopow-range");
    const haloPowVal = panel.querySelector("#hf-halopow-val");
    const haloColorPicker = panel.querySelector("#hf-halocolor-picker");

    const checks = [
      ["#hf-chk-topbar-trans", "hf-topbar-transparent", KEYS.topbarTransparent, true],
      ["#hf-chk-accent-all", "hf-accent-all-text", KEYS.accentAllText, true],
      ["#hf-chk-cleangame", "hf-clean-gamepage", KEYS.cleanGame, false],
      ["#hf-chk-playonly", "hf-play-only", KEYS.playOnly, false],
      ["#hf-chk-hidelogo", "hf-hide-gamelogo", KEYS.hideLogo, false],
      ["#hf-chk-sidebar-right", "hf-sidebar-right", KEYS.sidebarRight, false],
      ["#hf-chk-headercenter", "hf-header-center", KEYS.headerCenter, false],
    ];

    let currentVideo = null;
    let currentUrl = null;

    let draggingLogo = null;
    let grabOffsetX = 0, grabOffsetY = 0;
    let logoState = { vx: 25, vy: 60, scale: 1 };

    function setLogoEditMode(on) {
      body.classList.toggle("hf-logo-edit-mode", on);
      if (on) {
        body.classList.remove("hf-pb-edit-mode");
        panel.classList.remove("open");
        logoHud.querySelector("#hf-hud-mode-lbl").textContent = (getActiveLang() === "en") ? I18N.en.hudLogo : I18N.ru.hudLogo;
        logoHud.classList.add("active");
        const img = document.querySelector("img.TitleLogo");
        if (img) {
          const id = getLogoId(img);
          const map = loadLogoMap();
          if (map[id]) {
            logoState = clampLogo(map[id].vx, map[id].vy, map[id].scale);
          } else {
            const r = img.getBoundingClientRect();
            const valid = r.width > 10 && r.height > 10 && r.top > 48 && r.top < window.innerHeight;
            logoState = valid
              ? clampLogo(((r.left + r.width / 2) / window.innerWidth) * 100, ((r.top + r.height / 2) / window.innerHeight) * 100, 1)
              : { vx: 25, vy: 60, scale: 1 };
          }
          placeLogoAtViewportCenter(img, (logoState.vx / 100) * window.innerWidth, (logoState.vy / 100) * window.innerHeight, logoState.scale);
          logoHud.querySelector("#hf-logo-scale-lbl").textContent = Math.round(logoState.scale * 100) + "%";
        }
      } else if (!body.classList.contains("hf-pb-edit-mode")) {
        logoHud.classList.remove("active");
      }
    }

    function resetCurrentLogo() {
      const img = document.querySelector("img.TitleLogo");
      if (img) {
        const id = getLogoId(img);
        if (id) {
          const map = loadLogoMap();
          delete map[id];
          saveLogoMap(map);
        }
        clearLogoInlineStyle(img);
      }
      setLogoEditMode(false);
    }

    document.addEventListener("mousedown", (e) => {
      if (!body.classList.contains("hf-logo-edit-mode")) return;
      const img = e.target.closest && e.target.closest("img.TitleLogo");
      if (!img) return;
      e.preventDefault();
      e.stopPropagation();
      const r = img.getBoundingClientRect();
      grabOffsetX = e.clientX - (r.left + r.width / 2);
      grabOffsetY = e.clientY - (r.top + r.height / 2);
      draggingLogo = img;
    }, true);

    window.addEventListener("mousemove", (e) => {
      if (!draggingLogo) return;
      const tx = e.clientX - grabOffsetX;
      const ty = e.clientY - grabOffsetY;
      placeLogoAtViewportCenter(draggingLogo, tx, ty, logoState.scale);
      logoState = clampLogo((tx / window.innerWidth) * 100, (ty / window.innerHeight) * 100, logoState.scale);
    });

    window.addEventListener("mouseup", () => {
      if (!draggingLogo) return;
      const id = getLogoId(draggingLogo);
      if (id) {
        const map = loadLogoMap();
        map[id] = { ...logoState };
        saveLogoMap(map);
      }
      draggingLogo = null;
    });

    window.addEventListener("wheel", (e) => {
      if (!body.classList.contains("hf-logo-edit-mode")) return;
      const img = document.querySelector("img.TitleLogo");
      if (!img) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.06 : -0.06;
      logoState.scale = Math.max(0.25, Math.min(3.5, +(logoState.scale + delta).toFixed(2)));
      placeLogoAtViewportCenter(img, (logoState.vx / 100) * window.innerWidth, (logoState.vy / 100) * window.innerHeight, logoState.scale);
      logoHud.querySelector("#hf-logo-scale-lbl").textContent = Math.round(logoState.scale * 100) + "%";
      const id = getLogoId(img);
      if (id) {
        const map = loadLogoMap();
        map[id] = { ...logoState };
        saveLogoMap(map);
      }
    }, { passive: false });

    document.addEventListener("dblclick", (e) => {
      if (e.target && e.target.classList && e.target.classList.contains("TitleLogo")) {
        setLogoEditMode(!body.classList.contains("hf-logo-edit-mode"));
      }
    });

    panel.querySelector("#hf-edit-logo-btn").addEventListener("click", () => setLogoEditMode(true));
    panel.querySelector("#hf-reset-logo-btn").addEventListener("click", resetCurrentLogo);

    let lastPbEl = null;
    const obs = new MutationObserver(() => {
      const pb = document.querySelector(".AppDetailsOverviewPanel .PlayBar");
      if (pb && pb !== lastPbEl) {
        lastPbEl = pb;
        applySavedPlaybar();
        requestAnimationFrame(applySavedPlaybar);
      }
      const img = document.querySelector("img.TitleLogo");
      if (img && img.dataset.hfLogoSynced !== img.src) {
        img.dataset.hfLogoSynced = img.src;
        const sync = () => applySavedLogoPosition(img);
        sync();
        if (!img.complete) img.addEventListener("load", sync, { once: true });
        requestAnimationFrame(sync);
      }
    });
    obs.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    const FX_DEFAULTS = {
      none: "#ffffff",
      snow: "#ffffff",
      rain: "#a8d8ff",
      clouds: "#d8e6ff",
      petals: "#ff4d79",
      embers: "#ff6a00",
      stardust: "#ffe89e",
      matrix: "#00ff66",
      neon: "#00e5ff",
      bubbles: "#8be9fd",
      meteors: "#ffffff",
      leaves: "#f57c00",
      constellation: "#a78bfa",
      aurora: "#34d399"
    };

    function contrastFor(hex) {
      const r = parseInt(hex.slice(1, 3), 16) || 0;
      const g = parseInt(hex.slice(3, 5), 16) || 0;
      const b = parseInt(hex.slice(5, 7), 16) || 0;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      return lum > 165 ? "#090b10" : "#ffffff";
    }

    function hexToSoft(hex) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, 0.22)`;
    }

    function applyHalo(power, hexColor) {
      const p = Number(power);
      const r = parseInt(hexColor.slice(1, 3), 16) || 0;
      const g = parseInt(hexColor.slice(3, 5), 16) || 0;
      const b = parseInt(hexColor.slice(5, 7), 16) || 0;
      haloPowVal.textContent = Math.round(p * 100) + "%";
      if (p <= 0.01) {
        root.style.setProperty("--hf-text-halo-shadow", "none");
        root.style.setProperty("--hf-icon-halo-filter", "none");
      } else {
        const a1 = Math.min(1, p * 1.0).toFixed(2);
        const a2 = Math.min(1, p * 0.78).toFixed(2);
        const rad = (2 + p * 8).toFixed(1);
        const ts = `0 1px 2px rgba(${r},${g},${b},${a1}), 0 0 ${rad}px rgba(${r},${g},${b},${a2}), 0 0 1px rgba(${r},${g},${b},${a1})`;
        const ds = `drop-shadow(0 0 ${(1.5 + p * 3.5).toFixed(1)}px rgba(${r},${g},${b},${a1}))`;
        root.style.setProperty("--hf-text-halo-shadow", ts);
        root.style.setProperty("--hf-icon-halo-filter", ds);
      }
    }

    function applyAlpha(val) {
      const n = Number(val);
      alphaVal.textContent = Math.round(n * 100) + "%";
      root.style.setProperty("--hf-panel-alpha", val);
      body.classList.toggle("hf-pure-glass", n === 0);
    }


    const I18N = {
      en: {
        tabMain: "Theme",
        tabCode: "</> JS/CSS",
        closeTitle: "Close",
        bgSection: "Fullscreen GIF / Video (auto-pause when minimized)",
        pickMedia: "Choose File",
        toggleBg: "On / Off",
        fitCover: "Fit: Cover",
        fitFill: "Fit: Stretch (fill)",
        fitContain: "Fit: Contain",
        reset: "Reset",
        zoom: "Overall Zoom:",
        sx: "Stretch X:",
        sy: "Stretch Y:",
        px: "Shift X:",
        py: "Shift Y:",
        dim: "Background Dim:",
        alpha: "Panel Opacity (0% = glass / 100% = solid):",
        fxSection: "Visual Effects (13 modes, paused in games)",
        fxNone: "Effect: Off",
        fxSnow: "❄ Snow",
        fxRain: "🌧 Rain",
        fxPetals: "🌸 Petals",
        fxEmbers: "🔥 Embers",
        fxStardust: "✨ Stardust",
        fxMatrix: "💻 Matrix",
        fxNeon: "⚡ Neon Lines",
        fxBubbles: "🫧 Bubbles",
        fxMeteors: "🌟 Shooting Stars",
        fxLeaves: "🍂 Autumn Leaves",
        fxConstellation: "🌌 Constellations",
        fxAurora: "🌈 Aurora",
        fxClouds: "☁ Clouds / Mist",
        fxInt: "Effect Intensity:",
        fxColor: "Effect Color",
        logoSection: "Game Logo (move, hide & animate)",
        editLogo: "Move & Resize",
        animNone: "Logo Animation: None",
        animFloat: "🌊 Float",
        animPulse: "💓 Pulse",
        animGlow: "✨ Neon Glow",
        animGlitch: "⚡ Glitch",
        animSway: "🔄 Gentle Sway",
        animRgb: "🌈 Rainbow (RGB)",
        animShimmer: "💫 Shimmer",
        lspeed: "Speed:",
        lpower: "Strength:",
        hideLogo: "Hide game logo",
        pbSection: "Play Bar (move & minimal mode)",
        editPb: "Move Play Bar",
        playOnly: "Play button only (minimal mode)",
        colorsSection: "Per-Zone Colors & Text/Icon Clarity",
        accentMain: "All Zones (main accent)",
        accentSide: "Game list text",
        accentPb: "Play bar text",
        accentLow: "Lower cards text",
        layoutSection: "Header & Layout",
        topbarTrans: "Transparent header (text & icons only)",
        accentAll: "Tint icons & header with accent",
        cleanGame: "Clean game page (hide extra blocks)",
        haloPow: "Text & icon outline strength:",
        haloColor: "Outline / shadow color",
        sideRight: "Game list on the right",
        wideFriends: "Expand Friends button",
        jsLabel: "Quick JS Editor",
        jsPlaceholder: "// Paste your JS code here...",
        jsRun: "▶ Run",
        jsSave: "💾 Auto-run",
        cssLabel: "Quick CSS Editor",
        cssPlaceholder: "/* Custom CSS... */",
        cssApply: "Apply CSS",
        hudLogo: "Drag logo",
        hudPb: "Drag play bar",
        hudWheel: "Wheel: size",
        hudDone: "Done",
        tipSidebar: "Collapse / expand game list",
        tipFriends: "Open / minimize Friends & Chat",
        tipDl: "Downloads",
        tipAdd: "Add a Game",
        tipStudio: "Theme settings, effects & JS editor (Alt+B)"
      },
      ru: {
        tabMain: "Тема",
        tabCode: "</> JS/CSS",
        closeTitle: "Закрыть",
        bgSection: "Полноэкранная GIF / Видео (автопауза при сворачивании)",
        pickMedia: "Выбрать файл",
        toggleBg: "Вкл / Выкл",
        fitCover: "Подгонка: Заполнить (cover)",
        fitFill: "Подгонка: Растянуть на экран (fill)",
        fitContain: "Подгонка: Вписать целиком (contain)",
        reset: "Сброс",
        zoom: "Общий масштаб (Зум):",
        sx: "Растянуть X:",
        sy: "Растянуть Y:",
        px: "Сдвиг X:",
        py: "Сдвиг Y:",
        dim: "Затемнение фона:",
        alpha: "Плотность панелей (0% = стекло / 100% = глухо):",
        fxSection: "Визуальные эффекты (13 шт., автопауза в играх)",
        fxNone: "Эффект: Выкл",
        fxSnow: "❄ Снег",
        fxRain: "🌧 Дождь",
        fxPetals: "🌸 Лепестки (сакура / мак)",
        fxEmbers: "🔥 Искры и угли",
        fxStardust: "✨ Звёздная пыль",
        fxMatrix: "💻 Матрица (код)",
        fxNeon: "⚡ Неоновые линии",
        fxBubbles: "🫧 Пузырьки",
        fxMeteors: "🌟 Падающие звёзды",
        fxLeaves: "🍂 Осенние листья",
        fxConstellation: "🌌 Созвездия (паутина)",
        fxAurora: "🌈 Северное сияние",
        fxClouds: "☁ Облака / Дымка",
        fxInt: "Интенсивность эффекта:",
        fxColor: "Цвет эффектов",
        logoSection: "Логотип игры (перенос, скрытие и анимация)",
        editLogo: "Передвинуть и увеличить",
        animNone: "Анимация логотипа: Нет",
        animFloat: "🌊 Плавное парение (левитация)",
        animPulse: "💓 Пульсация (дыхание)",
        animGlow: "✨ Неоновое свечение",
        animGlitch: "⚡ Глитч (киберпанк)",
        animSway: "🔄 Лёгкое покачивание",
        animRgb: "🌈 Радужное переливание (RGB)",
        animShimmer: "💫 Мягкое мерцание",
        lspeed: "Скорость:",
        lpower: "Сила:",
        hideLogo: "Скрыть логотип игры",
        pbSection: "Плейбар (перенос и минимализм)",
        editPb: "Передвинуть плейбар",
        playOnly: "Только кнопка «Играть» (минимал-режим)",
        colorsSection: "Цвета по зонам и чёткость текста/иконок",
        accentMain: "Всё целиком (главный цвет)",
        accentSide: "Текст списка игр",
        accentPb: "Текст плейбара",
        accentLow: "Текст ниже плейбара (карточки)",
        layoutSection: "Шапка и раскладка",
        topbarTrans: "Прозрачная шапка (только текст и иконки)",
        accentAll: "Красить иконки и шапку в акцентный цвет",
        cleanGame: "Чистый экран игры (убрать лишние блоки)",
        haloPow: "Сила обводки текста и иконок:",
        haloColor: "Цвет обводки / тени",
        sideRight: "Список игр справа",
        wideFriends: "Увеличить вкладку «Друзья»",
        jsLabel: "Быстрый JS редактор",
        jsPlaceholder: "// Вставь свой JS код сюда...",
        jsRun: "▶ Выполнить",
        jsSave: "💾 Автозапуск",
        cssLabel: "Быстрый CSS редактор",
        cssPlaceholder: "/* Свой CSS код... */",
        cssApply: "Применить CSS",
        hudLogo: "Тяни логотип мышкой",
        hudPb: "Тяни плейбар мышкой",
        hudWheel: "Колёсико: размер",
        hudDone: "Готово",
        tipSidebar: "Свернуть / развернуть список игр",
        tipFriends: "Открыть / свернуть Друзья и чат",
        tipDl: "Управление загрузками",
        tipAdd: "Добавить игру",
        tipStudio: "Настройки темы, эффекты и JS редактор (Alt+B)"
      }
    };

    function detectDefaultLang() {
      return (navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en";
    }
    function getActiveLang() {
      return localStorage.getItem("hf_lang") || detectDefaultLang();
    }

    function setLabelText(el, txt) {
      if (!el) return;
      for (const node of el.childNodes) {
        if (node.nodeType === 3 && node.textContent.trim()) {
          node.textContent = txt + " ";
          return;
        }
      }
      el.prepend(document.createTextNode(txt + " "));
    }

    function applyLang(lang, persist = false) {
      const l = lang === "en" ? "en" : "ru";
      const t = I18N[l];
      if (persist) localStorage.setItem("hf_lang", l);
      const langBtn = panel.querySelector("#hf-lang-btn");
      if (langBtn) langBtn.textContent = l.toUpperCase();
      panel.querySelector("#hf-tab-main").textContent = t.tabMain;
      panel.querySelector("#hf-tab-code").textContent = t.tabCode;
      panel.querySelector("#hf-close-btn").title = t.closeTitle;

      const labels = panel.querySelectorAll("#hf-view-main .hf-label");
      const labelKeys = ["bgSection", "fxSection", "logoSection", "pbSection", "colorsSection", "layoutSection"];
      labels.forEach((el, i) => { if (labelKeys[i]) el.textContent = t[labelKeys[i]]; });

      panel.querySelector("#hf-pick-media").textContent = t.pickMedia;
      panel.querySelector("#hf-toggle-bg").textContent = t.toggleBg;
      panel.querySelector("#hf-reset-bg").textContent = t.reset;
      panel.querySelector("#hf-edit-logo-btn").textContent = t.editLogo;
      panel.querySelector("#hf-reset-logo-btn").textContent = t.reset;
      panel.querySelector("#hf-edit-pb-btn").textContent = t.editPb;
      panel.querySelector("#hf-reset-pb-btn").textContent = t.reset;

      const fitOpts = fitSelect.options;
      if (fitOpts[0]) fitOpts[0].textContent = t.fitCover;
      if (fitOpts[1]) fitOpts[1].textContent = t.fitFill;
      if (fitOpts[2]) fitOpts[2].textContent = t.fitContain;

      const fxMap = { none: "fxNone", snow: "fxSnow", rain: "fxRain", petals: "fxPetals", embers: "fxEmbers", stardust: "fxStardust", matrix: "fxMatrix", neon: "fxNeon", bubbles: "fxBubbles", meteors: "fxMeteors", leaves: "fxLeaves", constellation: "fxConstellation", aurora: "fxAurora", clouds: "fxClouds" };
      for (const opt of fxSelect.options) { if (fxMap[opt.value]) opt.textContent = t[fxMap[opt.value]]; }

      const animMap = { none: "animNone", float: "animFloat", pulse: "animPulse", glow: "animGlow", glitch: "animGlitch", sway: "animSway", rgb: "animRgb", shimmer: "animShimmer" };
      for (const opt of logoAnimSelect.options) { if (animMap[opt.value]) opt.textContent = t[animMap[opt.value]]; }

      setLabelText(zoomVal.parentElement, t.zoom);
      setLabelText(sxVal.parentElement, t.sx);
      setLabelText(syVal.parentElement, t.sy);
      setLabelText(xVal.parentElement, t.px);
      setLabelText(yVal.parentElement, t.py);
      setLabelText(dimVal.parentElement, t.dim);
      setLabelText(alphaVal.parentElement, t.alpha);
      setLabelText(fxIntVal.parentElement, t.fxInt);
      setLabelText(logoSpeedVal.parentElement, t.lspeed);
      setLabelText(logoPowerVal.parentElement, t.lpower);
      setLabelText(haloPowVal.parentElement, t.haloPow);

      fxColorPicker.previousElementSibling.textContent = t.fxColor;
      accentPicker.previousElementSibling.textContent = t.accentMain;
      sideTextPicker.previousElementSibling.textContent = t.accentSide;
      pbTextPicker.previousElementSibling.textContent = t.accentPb;
      lowTextPicker.previousElementSibling.textContent = t.accentLow;
      haloColorPicker.previousElementSibling.textContent = t.haloColor;

      const chkMap = [
        ["#hf-chk-hidelogo", t.hideLogo],
        ["#hf-chk-playonly", t.playOnly],
        ["#hf-chk-topbar-trans", t.topbarTrans],
        ["#hf-chk-accent-all", t.accentAll],
        ["#hf-chk-cleangame", t.cleanGame],
        ["#hf-chk-sidebar-right", t.sideRight],
        ["#hf-chk-headercenter", t.wideFriends]
      ];
      for (const [sel, txt] of chkMap) {
        const el = panel.querySelector(sel);
        if (el && el.nextElementSibling) el.nextElementSibling.textContent = txt;
      }

      const codeLabels = panel.querySelectorAll("#hf-view-code .hf-label");
      if (codeLabels[0]) codeLabels[0].textContent = t.jsLabel;
      if (codeLabels[1]) codeLabels[1].textContent = t.cssLabel;
      jsEditor.placeholder = t.jsPlaceholder;
      cssEditor.placeholder = t.cssPlaceholder;
      panel.querySelector("#hf-js-run").textContent = t.jsRun;
      panel.querySelector("#hf-js-save").textContent = t.jsSave;
      panel.querySelector("#hf-css-apply").textContent = t.cssApply;

      const hudMode = logoHud.querySelector("#hf-hud-mode-lbl");
      if (hudMode) hudMode.textContent = body.classList.contains("hf-pb-edit-mode") ? t.hudPb : t.hudLogo;
      logoHud.querySelector("#hf-logo-reset-hud").textContent = t.reset;
      logoHud.querySelector("#hf-logo-done-hud").textContent = t.hudDone;

      const sb = document.getElementById("hf-sidebar-toggle-btn");
      if (sb) sb.title = t.tipSidebar;
      const fb = document.querySelector(".FriendsButton.hf-friends-float");
      if (fb) fb.title = t.tipFriends;
      const dl = document.querySelector(".DownloadStatus.hf-dock-btn");
      if (dl) dl.title = t.tipDl;
      const ad = document.querySelector(".AddGameButton.hf-dock-btn");
      if (ad) ad.title = t.tipAdd;
      const st = document.getElementById("hf-studio-btn");
      if (st) st.title = t.tipStudio;
    }

    panel.querySelector("#hf-lang-btn").addEventListener("click", () => {
      const next = getActiveLang() === "ru" ? "en" : "ru";
      applyLang(next, true);
    });

    function applyPrefs() {
      const fit = localStorage.getItem(KEYS.fit) || "cover";
      fitSelect.value = fit; root.style.setProperty("--hf-bg-fit", fit);

      const zoom = localStorage.getItem(KEYS.zoom) || "1";
      zoomRange.value = zoom; zoomVal.textContent = Math.round(Number(zoom)*100) + "%"; root.style.setProperty("--hf-bg-zoom", zoom);

      const sx = localStorage.getItem(KEYS.stretchX) || "1";
      sxRange.value = sx; sxVal.textContent = Math.round(Number(sx)*100) + "%"; root.style.setProperty("--hf-bg-stretch-x", sx);

      const sy = localStorage.getItem(KEYS.stretchY) || "1";
      syRange.value = sy; syVal.textContent = Math.round(Number(sy)*100) + "%"; root.style.setProperty("--hf-bg-stretch-y", sy);

      const px = localStorage.getItem(KEYS.posX) || "50";
      xRange.value = px; xVal.textContent = px + "%"; root.style.setProperty("--hf-bg-pos-x", px + "%");

      const py = localStorage.getItem(KEYS.posY) || "50";
      yRange.value = py; yVal.textContent = py + "%"; root.style.setProperty("--hf-bg-pos-y", py + "%");

      const dim = localStorage.getItem(KEYS.dim) || "0.30";
      dimRange.value = dim; dimVal.textContent = Math.round(Number(dim)*100) + "%"; root.style.setProperty("--hf-backdrop-dim", dim);

      const alpha = localStorage.getItem(KEYS.alpha) || "0.32";
      alphaRange.value = alpha; applyAlpha(alpha);

      const fxm = localStorage.getItem(KEYS.fxMode) || "none";
      fxSelect.value = fxm;
      const fxi = localStorage.getItem(KEYS.fxInt) || "0.6";
      fxIntRange.value = fxi; fxIntVal.textContent = Math.round(Number(fxi)*100) + "%";
      const fxc = localStorage.getItem(KEYS.fxColor) || "#ffffff";
      fxColorPicker.value = fxc;
      fxEngine.setColor(fxc);
      fxEngine.setIntensity(fxi);
      fxEngine.setMode(fxm);

      const lAnim = localStorage.getItem(KEYS.logoAnim) || "none";
      logoAnimSelect.value = lAnim;
      body.dataset.hfLogoAnim = lAnim;

      const lSpd = localStorage.getItem(KEYS.logoSpeed) || "2.4";
      logoSpeedRange.value = lSpd; logoSpeedVal.textContent = lSpd + "с";
      root.style.setProperty("--hf-logo-anim-speed", lSpd + "s");

      const lPow = localStorage.getItem(KEYS.logoPower) || "1";
      logoPowerRange.value = lPow; logoPowerVal.textContent = Math.round(Number(lPow)*100) + "%";
      root.style.setProperty("--hf-logo-anim-power", lPow);

      const hp = localStorage.getItem(KEYS.haloPower) || "0.70";
      const hc = localStorage.getItem(KEYS.haloColor) || "#000000";
      haloPowRange.value = hp;
      haloColorPicker.value = hc;
      applyHalo(hp, hc);
      body.classList.add("hf-live-bg-active", "hf-hide-gamehero", "hf-text-halo");

      const accent = localStorage.getItem(KEYS.accent) || "#ff2a4b";
      accentPicker.value = accent;
      root.style.setProperty("--hf-accent", accent);
      root.style.setProperty("--hf-accent-soft", hexToSoft(accent));
      root.style.setProperty("--hf-accent-contrast", contrastFor(accent));

      const sideText = localStorage.getItem(KEYS.sidebarText) || "#ff2a4b";
      sideTextPicker.value = sideText;
      root.style.setProperty("--hf-sidebar-text", sideText);

      const pbText = localStorage.getItem(KEYS.playbarText) || "#ff2a4b";
      pbTextPicker.value = pbText;
      root.style.setProperty("--hf-playbar-text", pbText);

      const lowText = localStorage.getItem(KEYS.lowerText) || "#ff2a4b";
      lowTextPicker.value = lowText;
      root.style.setProperty("--hf-lower-text", lowText);

      if (localStorage.getItem(KEYS.sidebarCollapsed) === "1") body.classList.add("hf-sidebar-collapsed");

      for (const [sel, cls, key, def] of checks) {
        const el = panel.querySelector(sel);
        const saved = localStorage.getItem(key);
        const val = saved === null ? def : saved === "1";
        el.checked = val;
        body.classList.toggle(cls, val);
        el.addEventListener("change", (e) => {
          body.classList.toggle(cls, e.target.checked);
          localStorage.setItem(key, e.target.checked ? "1" : "0");
        });
      }

      const savedCss = localStorage.getItem(KEYS.customCss) || "";
      if (savedCss) { cssEditor.value = savedCss; customStyleEl.textContent = savedCss; document.body.appendChild(customStyleEl); }
      const savedJs = localStorage.getItem(KEYS.customJs) || "";
      if (savedJs) { jsEditor.value = savedJs; runCustomJs(savedJs, true); }
    }

    function syncPlayback() {
      if (currentVideo) {
        if (document.hidden || !document.hasFocus() || !body.classList.contains("hf-live-bg-active") || body.classList.contains("hf-on-web-tab")) currentVideo.pause();
        else currentVideo.play().catch(() => {});
      }
      fxEngine.sync();
    }

    function setBgActive(state) { body.classList.toggle("hf-live-bg-active", state); syncPlayback(); }

    function loadMedia(file) {
      if (!file) return;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      currentUrl = URL.createObjectURL(file);
      backdrop.innerHTML = "";
      backdrop.classList.add("hf-has-custom-media");
      currentVideo = null;
      if (file.type.startsWith("video/")) {
        const video = document.createElement("video");
        video.src = currentUrl; video.autoplay = true; video.loop = true; video.muted = true; video.playsInline = true;
        backdrop.appendChild(video);
        currentVideo = video;
      } else {
        const img = document.createElement("img");
        img.src = currentUrl;
        backdrop.appendChild(img);
      }
      setBgActive(true);
    }

    panel.querySelector("#hf-close-btn").addEventListener("click", () => panel.classList.remove("open"));
    panel.querySelector("#hf-pick-media").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => loadMedia(e.target.files[0]));
    panel.querySelector("#hf-toggle-bg").addEventListener("click", () => setBgActive(!body.classList.contains("hf-live-bg-active")));

    panel.querySelector("#hf-reset-bg").addEventListener("click", () => {
      const defaults = [
        [fitSelect, KEYS.fit, "--hf-bg-fit", "cover", null, ""],
        [zoomRange, KEYS.zoom, "--hf-bg-zoom", "1", zoomVal, "100%"],
        [sxRange, KEYS.stretchX, "--hf-bg-stretch-x", "1", sxVal, "100%"],
        [syRange, KEYS.stretchY, "--hf-bg-stretch-y", "1", syVal, "100%"],
        [xRange, KEYS.posX, "--hf-bg-pos-x", "50", xVal, "50%"],
        [yRange, KEYS.posY, "--hf-bg-pos-y", "50", yVal, "50%"]
      ];
      for (const [el, k, cssVar, val, labelEl, labelText] of defaults) {
        el.value = val; localStorage.setItem(k, val);
        root.style.setProperty(cssVar, cssVar.includes("pos") ? val + "%" : val);
        if (labelEl) labelEl.textContent = labelText;
      }
    });

    fitSelect.addEventListener("change", (e) => { root.style.setProperty("--hf-bg-fit", e.target.value); localStorage.setItem(KEYS.fit, e.target.value); });
    zoomRange.addEventListener("input", (e) => { zoomVal.textContent = Math.round(Number(e.target.value)*100) + "%"; root.style.setProperty("--hf-bg-zoom", e.target.value); localStorage.setItem(KEYS.zoom, e.target.value); });
    sxRange.addEventListener("input", (e) => { sxVal.textContent = Math.round(Number(e.target.value)*100) + "%"; root.style.setProperty("--hf-bg-stretch-x", e.target.value); localStorage.setItem(KEYS.stretchX, e.target.value); });
    syRange.addEventListener("input", (e) => { syVal.textContent = Math.round(Number(e.target.value)*100) + "%"; root.style.setProperty("--hf-bg-stretch-y", e.target.value); localStorage.setItem(KEYS.stretchY, e.target.value); });
    xRange.addEventListener("input", (e) => { xVal.textContent = e.target.value + "%"; root.style.setProperty("--hf-bg-pos-x", e.target.value + "%"); localStorage.setItem(KEYS.posX, e.target.value); });
    yRange.addEventListener("input", (e) => { yVal.textContent = e.target.value + "%"; root.style.setProperty("--hf-bg-pos-y", e.target.value + "%"); localStorage.setItem(KEYS.posY, e.target.value); });
    dimRange.addEventListener("input", (e) => { dimVal.textContent = Math.round(Number(e.target.value)*100) + "%"; root.style.setProperty("--hf-backdrop-dim", e.target.value); localStorage.setItem(KEYS.dim, e.target.value); });
    alphaRange.addEventListener("input", (e) => { applyAlpha(e.target.value); localStorage.setItem(KEYS.alpha, e.target.value); });

    fxSelect.addEventListener("change", (e) => { const m = e.target.value; localStorage.setItem(KEYS.fxMode, m); const defC = FX_DEFAULTS[m] || "#ffffff"; fxColorPicker.value = defC; localStorage.setItem(KEYS.fxColor, defC); fxEngine.setColor(defC); fxEngine.setMode(m); });
    fxIntRange.addEventListener("input", (e) => { fxIntVal.textContent = Math.round(Number(e.target.value)*100) + "%"; localStorage.setItem(KEYS.fxInt, e.target.value); fxEngine.setIntensity(e.target.value); });
    fxColorPicker.addEventListener("input", (e) => { localStorage.setItem(KEYS.fxColor, e.target.value); fxEngine.setColor(e.target.value); });
    logoAnimSelect.addEventListener("change", (e) => { localStorage.setItem(KEYS.logoAnim, e.target.value); body.dataset.hfLogoAnim = e.target.value; });
    logoSpeedRange.addEventListener("input", (e) => { logoSpeedVal.textContent = e.target.value + "с"; root.style.setProperty("--hf-logo-anim-speed", e.target.value + "s"); localStorage.setItem(KEYS.logoSpeed, e.target.value); });
    logoPowerRange.addEventListener("input", (e) => { logoPowerVal.textContent = Math.round(Number(e.target.value)*100) + "%"; root.style.setProperty("--hf-logo-anim-power", e.target.value); localStorage.setItem(KEYS.logoPower, e.target.value); });

    accentPicker.addEventListener("input", (e) => {
      const c = e.target.value;
      root.style.setProperty("--hf-accent", c);
      root.style.setProperty("--hf-accent-soft", hexToSoft(c));
      root.style.setProperty("--hf-accent-contrast", contrastFor(c));
      localStorage.setItem(KEYS.accent, c);
      for (const [picker, key, cssVar] of [
        [sideTextPicker, KEYS.sidebarText, "--hf-sidebar-text"],
        [pbTextPicker, KEYS.playbarText, "--hf-playbar-text"],
        [lowTextPicker, KEYS.lowerText, "--hf-lower-text"]
      ]) {
        picker.value = c;
        localStorage.setItem(key, c);
        root.style.setProperty(cssVar, c);
      }
    });
    sideTextPicker.addEventListener("input", (e) => { root.style.setProperty("--hf-sidebar-text", e.target.value);
 localStorage.setItem(KEYS.sidebarText, e.target.value); });
    pbTextPicker.addEventListener("input", (e) => { root.style.setProperty("--hf-playbar-text", e.target.value);
 localStorage.setItem(KEYS.playbarText, e.target.value); });
    lowTextPicker.addEventListener("input", (e) => { root.style.setProperty("--hf-lower-text", e.target.value); localStorage.setItem(KEYS.lowerText, e.target.value); });
    haloPowRange.addEventListener("input", (e) => { localStorage.setItem(KEYS.haloPower, e.target.value); applyHalo(e.target.value, haloColorPicker.value); });
    haloColorPicker.addEventListener("input", (e) => { localStorage.setItem(KEYS.haloColor, e.target.value); applyHalo(haloPowRange.value, e.target.value); });

    window.addEventListener("keydown", (e) => {
      if (e.altKey && e.code === "KeyB") panel.classList.toggle("open");
      if (e.code === "Escape" && body.classList.contains("hf-logo-edit-mode")) setLogoEditMode(false);
    });

    document.addEventListener("visibilitychange", syncPlayback);
    window.addEventListener("blur", () => currentVideo && currentVideo.pause());
    window.addEventListener("focus", syncPlayback);

    function syncActiveTab() {
      const libTab = document.querySelector(".SuperNav .SuperNavMenu:nth-of-type(2)");
      const isLibrary = !libTab || libTab.classList.contains("Selected");
      const wasWeb = body.classList.contains("hf-on-web-tab");
      const isWeb = !isLibrary;
      if (wasWeb !== isWeb) {
        body.classList.toggle("hf-on-web-tab", isWeb);
        syncPlayback();
      }
    }
    const navObs = new MutationObserver(syncActiveTab);
    setTimeout(() => {
      const nav = document.querySelector(".SuperNav");
      if (nav) navObs.observe(nav, { attributes: true, subtree: true, attributeFilter: ["class"] });
      syncActiveTab();
    }, 600);

    applyPrefs();
    applyLang(getActiveLang());
    arrangeTopBar();
    setTimeout(arrangeTopBar, 800);
    setTimeout(arrangeTopBar, 2000);

    let draggingPb = null;
    let pbGrabX = 0, pbGrabY = 0;
    let pbState = { vx: 50, vy: 50, scale: 1 };

    function getMainPlaybar() {
      return document.querySelector(".AppDetailsOverviewPanel .PlayBar") || document.querySelector(".PlayBar");
    }
    function clampPb(vx, vy, scale) {
      const safeVx = Number.isFinite(vx) ? Math.max(8, Math.min(92, vx)) : 50;
      const safeVy = Number.isFinite(vy) ? Math.max(12, Math.min(90, vy)) : 50;
      const safeScale = Number.isFinite(scale) ? Math.max(0.5, Math.min(2.0, scale)) : 1;
      return { vx: safeVx, vy: safeVy, scale: safeScale };
    }

    function placePlaybarAt(el, tx, ty, scale) {
      if (!el) return;
      const clampedX = Math.max(60, Math.min(window.innerWidth - 60, tx));
      const clampedY = Math.max(70, Math.min(window.innerHeight - 40, ty));
      el.classList.add("hf-free-playbar");
      el.style.setProperty("--hf-pb-scale", String(scale));
      el.style.setProperty("transform", `translate(-50%, -50%) scale(${scale})`, "important");
      const curL = parseFloat(el.style.left);
      const curT = parseFloat(el.style.top);
      if (!Number.isFinite(curL)) el.style.left = clampedX + "px";
      if (!Number.isFinite(curT)) el.style.top = clampedY + "px";
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        const dx = clampedX - (r.left + r.width / 2);
        const dy = clampedY - (r.top + r.height / 2);
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          el.style.left = ((parseFloat(el.style.left) || 0) + dx) + "px";
          el.style.top = ((parseFloat(el.style.top) || 0) + dy) + "px";
        }
      }
    }

    function applySavedPlaybar() {
      const pb = getMainPlaybar();
      if (!pb) return;
      try {
        const raw = JSON.parse(localStorage.getItem(KEYS.playbarPos) || "null");
        if (raw) {
          pbState = clampPb(raw.vx, raw.vy, raw.scale);
          placePlaybarAt(pb, (pbState.vx / 100) * window.innerWidth, (pbState.vy / 100) * window.innerHeight, pbState.scale);
        }
      } catch {}
    }

    function setPbEditMode(on) {
      body.classList.toggle("hf-pb-edit-mode", on);
      if (on) {
        body.classList.remove("hf-logo-edit-mode");
        panel.classList.remove("open");
        logoHud.querySelector("#hf-hud-mode-lbl").textContent = (getActiveLang() === "en") ? I18N.en.hudPb : I18N.ru.hudPb;
        logoHud.classList.add("active");
        const pb = getMainPlaybar();
        if (pb) {
          let raw = null;
          try { raw = JSON.parse(localStorage.getItem(KEYS.playbarPos) || "null"); } catch {}
          if (raw) {
            pbState = clampPb(raw.vx, raw.vy, raw.scale);
          } else {
            const r = pb.getBoundingClientRect();
            const hasRect = r.width > 20 && r.height > 20 && r.top > 48 && r.top < window.innerHeight;
            pbState = hasRect
              ? clampPb(((r.left + r.width / 2) / window.innerWidth) * 100, ((r.top + r.height / 2) / window.innerHeight) * 100, 1)
              : { vx: 50, vy: 50, scale: 1 };
          }
          placePlaybarAt(pb, (pbState.vx / 100) * window.innerWidth, (pbState.vy / 100) * window.innerHeight, pbState.scale);
          localStorage.setItem(KEYS.playbarPos, JSON.stringify(pbState));
          logoHud.querySelector("#hf-logo-scale-lbl").textContent = Math.round(pbState.scale * 100) + "%";
        }
      } else if (!body.classList.contains("hf-logo-edit-mode")) {
        logoHud.classList.remove("active");
      }
    }

    function resetPlaybar() {
      localStorage.removeItem(KEYS.playbarPos);
      const pb = getMainPlaybar();
      if (pb) {
        pb.classList.remove("hf-free-playbar");
        pb.style.left = "";
        pb.style.top = "";
        pb.style.removeProperty("--hf-pb-scale");
        pb.style.removeProperty("transform");
      }
      setPbEditMode(false);
    }

    document.addEventListener("mousedown", (e) => {
      if (!body.classList.contains("hf-pb-edit-mode")) return;
      const pb = e.target.closest && e.target.closest(".AppDetailsOverviewPanel .PlayBar");
      if (!pb) return;
      e.preventDefault();
      e.stopPropagation();
      const r = pb.getBoundingClientRect();
      pbGrabX = e.clientX - (r.left + r.width / 2);
      pbGrabY = e.clientY - (r.top + r.height / 2);
      draggingPb = pb;
    }, true);

    window.addEventListener("mousemove", (e) => {
      if (!draggingPb) return;
      const tx = e.clientX - pbGrabX;
      const ty = e.clientY - pbGrabY;
      placePlaybarAt(draggingPb, tx, ty, pbState.scale);
      pbState = clampPb((tx / window.innerWidth) * 100, (ty / window.innerHeight) * 100, pbState.scale);
    });

    window.addEventListener("mouseup", () => {
      if (!draggingPb) return;
      localStorage.setItem(KEYS.playbarPos, JSON.stringify(pbState));
      draggingPb = null;
    });

    window.addEventListener("wheel", (e) => {
      if (!body.classList.contains("hf-pb-edit-mode")) return;
      const pb = getMainPlaybar();
      if (!pb) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      pbState.scale = Math.max(0.5, Math.min(2.0, +(pbState.scale + delta).toFixed(2)));
      placePlaybarAt(pb, (pbState.vx / 100) * window.innerWidth, (pbState.vy / 100) * window.innerHeight, pbState.scale);
      logoHud.querySelector("#hf-logo-scale-lbl").textContent = Math.round(pbState.scale * 100) + "%";
      localStorage.setItem(KEYS.playbarPos, JSON.stringify(pbState));
    }, { passive: false });

    panel.querySelector("#hf-edit-pb-btn").addEventListener("click", () => setPbEditMode(true));
    panel.querySelector("#hf-reset-pb-btn").addEventListener("click", resetPlaybar);

    logoHud.querySelector("#hf-logo-done-hud").addEventListener("click", () => { setLogoEditMode(false); setPbEditMode(false); });
    logoHud.querySelector("#hf-logo-reset-hud").addEventListener("click", () => {
      if (body.classList.contains("hf-pb-edit-mode")) resetPlaybar();
      else resetCurrentLogo();
    });
    let layoutRaf = null;
    function syncFreePositions() {
      if (draggingPb || draggingLogo) return;
      if (layoutRaf) cancelAnimationFrame(layoutRaf);
      layoutRaf = requestAnimationFrame(() => {
        layoutRaf = null;
        applySavedPlaybar();
        applySavedLogoPosition(document.querySelector("img.TitleLogo"));
      });
    }
    window.addEventListener("resize", syncFreePositions);
    window.addEventListener("hf-layout-changed", () => {
      syncFreePositions();
      setTimeout(syncFreePositions, 160);
      setTimeout(syncFreePositions, 340);
    });
    if (typeof ResizeObserver !== "undefined") {
      let observedPanel = null;
      const panelRo = new ResizeObserver(syncFreePositions);
      const bindPanelRo = () => {
        const p = document.querySelector(".AppDetailsOverviewPanel");
        if (p && p !== observedPanel) {
          panelRo.disconnect();
          panelRo.observe(p);
          observedPanel = p;
        }
      };
      setInterval(bindPanelRo, 1200);
      setTimeout(bindPanelRo, 500);
    }

    setTimeout(applySavedPlaybar, 700);

    setTimeout(() => applySavedLogoPosition(document.querySelector("img.TitleLogo")), 600);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(init, 250));
  } else {
    setTimeout(init, 250);
  }
})();
