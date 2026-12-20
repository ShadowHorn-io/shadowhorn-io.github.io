(function () {
  "use strict";

  // 1. Live GitHub stats (stars + latest release) with graceful fallback
  fetch("https://api.github.com/repos/ShadowHorn-io/ShadowHorn")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (!data || typeof data.stargazers_count !== "number") return;
      document.querySelectorAll("[data-gh-stars]").forEach(function (el) {
        el.textContent = String(data.stargazers_count);
      });
    })
    .catch(function () {});

  // 2. Mobile navigation toggle
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Interactive Product Showcase tabs
  var rawBase = "https://raw.githubusercontent.com/ShadowHorn-io/ShadowHorn/main/src/assets/README_imgs/";
  var screens = {
    dashboard: {
      img: rawBase + "Dashboard.png",
      url: "http://localhost:8080/dashboard",
      title: "Command Dashboard",
      desc: "Real-time API collector health pills, profile & correlation counters, recent activity stream, and 14-day investigation trend chart."
    },
    collection: {
      img: rawBase + "CollectionComplete.png",
      url: "http://localhost:8080/data-collection",
      title: "OSINT Data Collection",
      desc: "Run Complete or Selective Profiling across 8 platforms with multi-handle query syntax (generic=main;github=ghuser;reddit=ruser)."
    },
    cti: {
      img: rawBase + "ThreatIntel.png",
      url: "http://localhost:8080/threat-intelligence",
      title: "Threat Intelligence (CTI) & Investigations",
      desc: "Simultaneous IOC lookups across VirusTotal, Shodan, AbuseIPDB, AlienVault OTX, abuse.ch, and NVD with 0-100 aggregated threat scoring."
    },
    graph: {
      img: rawBase + "NodeVisualization.png",
      url: "http://localhost:8080/node-visualization",
      title: "Interactive Cytoscape Node Visualization",
      desc: "Dual OSINT & CTI interactive graph modes — pan, zoom, filter by investigation scope, and click any node to inspect linked indicators."
    },
    correlation: {
      img: rawBase + "DataCorrelation.png",
      url: "http://localhost:8080/data-correlation",
      title: "AI Data Correlation Engine",
      desc: "Choose Fast, Deep, Deep Clean, or Self-Defined prompts across 6 free OpenRouter reasoning models or 100% offline Local FLAN."
    },
    reports: {
      img: rawBase + "Reports.png",
      url: "http://localhost:8080/reports",
      title: "Executive Intelligence Reports",
      desc: "Generate dark-themed PDF and structured JSON reports for OSINT profiles, multi-IOC CTI investigations, and single-IOC deep dives."
    },
    preview: {
      img: rawBase + "DataPreview.png",
      url: "http://localhost:8080/data-preview",
      title: "Raw OSINT & Correlation Preview",
      desc: "Inspect raw collector JSON per platform and verify correlation payloads before generating final graphs or stakeholder reports."
    }
  };

  var screenImg = document.getElementById("showcaseImg");
  var screenUrl = document.getElementById("showcaseUrl");
  var screenTitle = document.getElementById("showcaseTitle");
  var screenDesc = document.getElementById("showcaseDesc");

  document.querySelectorAll(".showcase-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-screen");
      var s = screens[key];
      if (!s || !screenImg) return;
      document.querySelectorAll(".showcase-tab").forEach(function (t) {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      screenImg.style.opacity = "0.4";
      screenImg.src = s.img;
      screenImg.alt = "ShadowHorn " + s.title + " screenshot";
      screenImg.onload = function () { screenImg.style.opacity = "1"; };
      if (screenUrl) screenUrl.textContent = s.url;
      if (screenTitle) screenTitle.textContent = s.title;
      if (screenDesc) screenDesc.textContent = s.desc;
    });
  });

  // 4. Lightbox modal for zooming any screenshot
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCap = document.getElementById("lightboxCap");
  var lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "ShadowHorn screenshot";
    if (lightboxCap) lightboxCap.textContent = caption || "";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-lightbox-trigger]").forEach(function (el) {
    el.addEventListener("click", function () {
      var targetId = el.getAttribute("data-lightbox-trigger");
      if (targetId === "showcase" && screenImg) {
        openLightbox(screenImg.src, (screenTitle ? screenTitle.textContent : "ShadowHorn"));
      } else {
        var img = el.querySelector("img");
        if (img) openLightbox(img.src, img.alt);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });

  // 5. Filterable OSINT & CTI sources
  document.querySelectorAll(".filter-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      document.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      document.querySelectorAll(".source-card").forEach(function (card) {
        var cat = card.getAttribute("data-category");
        var tier = card.getAttribute("data-tier");
        var show =
          filter === "all" ||
          filter === cat ||
          (filter === "nokey" && tier === "nokey");
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // 6. Interactive Query & IOC Simulator
  var simData = {
    osint: {
      presets: [
        {
          label: "Multi-Handle Query",
          cmd: 'query: "generic=furious-05;github=furious-05;reddit=furiousR"',
          lines: [
            { cls: "sim-line-ok", text: "[+] GitHub collector -> 41 repos, 15 stars, bio + commit emails extracted" },
            { cls: "sim-line-ok", text: "[+] Reddit collector -> 38 submissions, 112 comments, timezone pattern mapped" },
            { cls: "sim-line-ok", text: "[+] DuckDuckGo + Medium -> 9 technical writeups & portfolio domain linked" },
            { cls: "sim-line-ok", text: "[+] StackOverflow + BreachDirectory -> 0 credential exposures found" },
            { cls: "sim-line-dim", text: "[*] AI Deep Clean (DeepSeek R1T2 Chimera) -> 94% identity confidence across 5 nodes" }
          ],
          scoreLabel: "Identity Correlation Confidence",
          scoreVal: "94 / 100 (High Match)",
          scorePct: 94,
          scoreColor: "linear-gradient(90deg, #06b6d4, #10b981)"
        },
        {
          label: "Email Exposure Audit",
          cmd: 'mode: Complete Profiling | email: "analyst@example-corp.test"',
          lines: [
            { cls: "sim-line-ok", text: "[+] GitHub commits -> 3 public repositories authored by target email" },
            { cls: "sim-line-warn", text: "[!] BreachDirectory -> 2 historical third-party breach indicators flagged" },
            { cls: "sim-line-ok", text: "[+] Twitter/X + Medium -> Matching handle & bio cross-referenced" },
            { cls: "sim-line-dim", text: "[*] Cytoscape Graph -> 14 nodes, 19 edges generated | PDF Executive Report ready" }
          ],
          scoreLabel: "Exposure Risk Score",
          scoreVal: "62 / 100 (Medium Risk)",
          scorePct: 62,
          scoreColor: "linear-gradient(90deg, #f59e0b, #fb7185)"
        }
      ]
    },
    cti: {
      presets: [
        {
          label: "Malicious C2 IP",
          cmd: "IOC Lookup (IPv4): 198.51.100.42 | Investigation: Phishing-Campaign-Q4",
          lines: [
            { cls: "sim-line-crit", text: "[!] VirusTotal -> 14/93 security vendors flagged malicious (C2 infrastructure)" },
            { cls: "sim-line-crit", text: "[!] AbuseIPDB -> 96% abuse confidence score (184 reports across 42 reporters)" },
            { cls: "sim-line-warn", text: "[!] Shodan -> Open ports: 22/ssh, 443/https, 8443 (self-signed cert)" },
            { cls: "sim-line-crit", text: "[!] abuse.ch (ThreatFox) -> Linked to Cobalt Strike / AsyncRAT IOC feed" },
            { cls: "sim-line-ok", text: "[+] AlienVault OTX -> Referenced in 6 active threat pulses" }
          ],
          scoreLabel: "Aggregated CTI Threat Score",
          scoreVal: "91 / 100 (CRITICAL)",
          scorePct: 91,
          scoreColor: "linear-gradient(90deg, #f59e0b, #f43f5e)"
        },
        {
          label: "CVE Triage Lookup",
          cmd: "CVE Lookup (NVD + Shodan): CVE-2026-21858",
          lines: [
            { cls: "sim-line-crit", text: "[!] NVD -> CVSS v3.1 Base Score: 9.8 CRITICAL (Network / Low Complexity)" },
            { cls: "sim-line-warn", text: "[!] Affected CPEs -> Mapped to active infrastructure tags in Investigation" },
            { cls: "sim-line-ok", text: "[+] AlienVault OTX -> 3 active exploitation pulses linked" },
            { cls: "sim-line-dim", text: "[*] CTI Deep-Dive Report -> Mitigation & IOC graph exported to PDF/JSON" }
          ],
          scoreLabel: "Vulnerability Severity Score",
          scoreVal: "98 / 100 (CRITICAL)",
          scorePct: 98,
          scoreColor: "linear-gradient(90deg, #ef4444, #f43f5e)"
        }
      ]
    }
  };

  var simMode = "osint";
  var simPresetIdx = 0;
  var simPresetsEl = document.getElementById("simPresets");
  var simOutputEl = document.getElementById("simOutput");
  var simScoreLabel = document.getElementById("simScoreLabel");
  var simScoreVal = document.getElementById("simScoreVal");
  var simScoreFill = document.getElementById("simScoreFill");

  function renderSim() {
    if (!simPresetsEl || !simOutputEl) return;
    var group = simData[simMode];
    var preset = group.presets[simPresetIdx] || group.presets[0];

    simPresetsEl.innerHTML = "";
    group.presets.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "preset-chip" + (i === simPresetIdx ? " active" : "");
      b.textContent = p.label;
      b.addEventListener("click", function () {
        simPresetIdx = i;
        renderSim();
      });
      simPresetsEl.appendChild(b);
    });

    simOutputEl.innerHTML = "";
    var cmdDiv = document.createElement("div");
    cmdDiv.className = "sim-line-cmd";
    cmdDiv.textContent = "$ " + preset.cmd;
    simOutputEl.appendChild(cmdDiv);

    preset.lines.forEach(function (line) {
      var d = document.createElement("div");
      d.className = line.cls;
      d.textContent = line.text;
      simOutputEl.appendChild(d);
    });

    if (simScoreLabel) simScoreLabel.textContent = preset.scoreLabel;
    if (simScoreVal) simScoreVal.textContent = preset.scoreVal;
    if (simScoreFill) {
      simScoreFill.style.width = preset.scorePct + "%";
      simScoreFill.style.background = preset.scoreColor;
    }
  }

  document.querySelectorAll(".sim-tab").forEach(function (t) {
    t.addEventListener("click", function () {
      simMode = t.getAttribute("data-sim");
      simPresetIdx = 0;
      document.querySelectorAll(".sim-tab").forEach(function (x) { x.classList.remove("active"); });
      t.classList.add("active");
      renderSim();
    });
  });
  renderSim();

  // 7. Install code tabs
  document.querySelectorAll(".code-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-code-tab");
      document.querySelectorAll(".code-tab").forEach(function (t) { t.classList.remove("active"); });
      document.querySelectorAll(".code-pane").forEach(function (p) { p.classList.remove("active"); });
      tab.classList.add("active");
      var pane = document.getElementById(target);
      if (pane) pane.classList.add("active");
    });
  });

  // 8. Copy buttons (all copyable snippets)
  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-copy-target");
      var el = document.getElementById(id);
      if (!el) return;
      var text = el.textContent.trim();
      navigator.clipboard.writeText(text).then(function () {
        var orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(function () { btn.textContent = orig; }, 1600);
      }).catch(function () {});
    });
  });

  var heroCmd = document.getElementById("heroCopyCmd");
  if (heroCmd) {
    heroCmd.addEventListener("click", function () {
      navigator.clipboard.writeText("git clone https://github.com/ShadowHorn-io/ShadowHorn.git && cd ShadowHorn && docker compose up -d").then(function () {
        var hint = heroCmd.querySelector(".copy-status");
        if (hint) {
          hint.textContent = "Copied!";
          setTimeout(function () { hint.textContent = "Click to copy"; }, 1600);
        }
      }).catch(function () {});
    });
  }

  // 9. Scroll reveal observer
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("visible"); });
  }

  // 10. Subtle animated intelligence graph canvas in hero
  var canvas = document.getElementById("hero-canvas");
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ctx = canvas.getContext("2d");
    var nodes = [];
    var mouse = { x: -9999, y: -9999 };
    var w = 0, h = 0;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(46, Math.max(20, Math.floor(w / 32)));
      if (nodes.length !== count) {
        nodes = [];
        for (var i = 0; i < count; i++) {
          nodes.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.8 + 1.1,
            cyan: i % 3 !== 0
          });
        }
      }
    }

    canvas.parentElement.addEventListener("mousemove", function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.parentElement.addEventListener("mouseleave", function () {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var dx = n.x - m.x;
          var dy = n.y - m.y;
          var dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.strokeStyle = "rgba(34, 211, 238, " + ((1 - dist / 145) * 0.16).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        var md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (md < 170) {
          ctx.strokeStyle = "rgba(129, 140, 248, " + ((1 - md / 170) * 0.35).toFixed(3) + ")";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = n.cyan ? "rgba(34, 211, 238, 0.72)" : "rgba(129, 140, 248, 0.72)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    resize();
    tick();
  }
})();
