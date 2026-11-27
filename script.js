document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;

  // 1. Preloader Counter Telemetri (Khusus Halaman Utama)
  const counterEl = document.getElementById("preloader-counter");
  const fillEl = document.getElementById("preloader-fill");
  const preloaderEl = document.getElementById("preloader");

  if (preloaderEl && counterEl && fillEl) {
    body.classList.add("loading");
    let progress = 0;
    const loaderInterval = setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(loaderInterval);
        setTimeout(() => {
          preloaderEl.classList.add("hide");
          body.classList.remove("loading");
          triggerInitialReveals();
          updateScrollEffects();
        }, 250);
      }
      counterEl.textContent = `${String(progress).padStart(3, "0")}%`;
      fillEl.style.width = `${progress}%`;
    }, 45);
  } else {
    setTimeout(() => {
      triggerInitialReveals();
      updateScrollEffects();
    }, 60);
  }

  // 2. Kursor Kustom (Laptop) & Bulatan Hijau Bebas di HP
  const cursor = document.getElementById("cursor");
  let mouseX = 0;
  let mouseY = 0;
  let cursorX = 0;
  let cursorY = 0;
  const isCoarsePointer =
    window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const isMobilePortrait = () =>
    window.matchMedia &&
    window.matchMedia("(max-width: 600px) and (orientation: portrait)").matches;

  let touchRing = null;
  let touchTargetX = window.innerWidth * 0.5;
  let touchTargetY = window.innerHeight * 0.45;
  let touchRenderX = touchTargetX;
  let touchRenderY = touchTargetY;
  let touchScale = 0;
  let isFingerDown = false;

  if (isCoarsePointer) {
    touchRing = document.createElement("div");
    touchRing.className = "touch-ring";
    touchRing.setAttribute("aria-hidden", "true");
    document.body.appendChild(touchRing);
  }

  function setTouchTarget(clientX, clientY, active = true) {
    touchTargetX = clientX;
    touchTargetY = clientY;
    if (active) {
      isFingerDown = true;
      touchRing?.classList.add("active");
    }
  }

  function releaseTouchTarget() {
    isFingerDown = false;
  }

  if (cursor && !isCoarsePointer) {
    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animateCursor() {
      cursorX += (mouseX - cursorX) * 0.18;
      cursorY += (mouseY - cursorY) * 0.18;
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const interactiveElements = document.querySelectorAll(
      "a, button, .bento-card, .skill-tag, .tool-badge, .showcase-media-frame img"
    );
    interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("active"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("active"));
    });
  }

  // 3. Animasi Latar Belakang Sirkuit Gelombang
  const bgCanvas = document.getElementById("telemetry-bg-canvas");
  const ctx = bgCanvas ? bgCanvas.getContext("2d") : null;
  let canvasW = 0;
  let canvasH = 0;
  let waveCircuits = [];
  let currentScrollProgress = 0;

  function initWaveCircuitBackground() {
    if (!bgCanvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasW = window.innerWidth;
    canvasH = window.innerHeight;
    bgCanvas.width = canvasW * dpr;
    bgCanvas.height = canvasH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    waveCircuits = [];
    const totalTraces = canvasW < 640 ? 11 : 16;
    for (let i = 0; i < totalTraces; i++) {
      const fromLeft = i % 2 === 0;
      const startX = fromLeft ? 0 : canvasW;
      const span = canvasW * (0.28 + (i % 4) * 0.05);
      const endX = fromLeft ? span : canvasW - span;
      const baseY = (canvasH / (totalTraces + 1)) * (i + 1);

      waveCircuits.push({
        startX,
        endX,
        baseY,
        amp: (canvasW < 640 ? 12 : 16) + (i % 3) * 6,
        cycles: 2.5 + (i % 3) * 0.5,
        phase: i * 0.85,
        waveSpeed: (fromLeft ? 1 : -1) * (0.0018 + (i % 3) * 0.0004),
        progress: Math.random(),
        pulseSpeed: 0.0028 + Math.random() * 0.0032,
        isCyan: i % 3 === 0
      });
    }
  }

  function getWaveCircuitPoint(trace, t, now) {
    const x = trace.startX + (trace.endX - trace.startX) * t;
    const envelope = Math.sin(t * Math.PI);
    const y =
      trace.baseY +
      Math.sin(t * Math.PI * trace.cycles + now * trace.waveSpeed + trace.phase) *
        trace.amp *
        envelope;
    return { x, y };
  }

  function renderWaveCircuitBackground(now) {
    if (!bgCanvas || !ctx) return;
    ctx.clearRect(0, 0, canvasW, canvasH);

    const segments = 56;

    waveCircuits.forEach((trace) => {
      ctx.beginPath();
      for (let s = 0; s <= segments; s++) {
        const t = s / segments;
        const pt = getWaveCircuitPoint(trace, t, now);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }

      ctx.strokeStyle = trace.isCyan
        ? "rgba(0, 229, 255, 0.16)"
        : "rgba(210, 255, 0, 0.16)";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      const endPt = getWaveCircuitPoint(trace, 1, now);
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = trace.isCyan
        ? "rgba(0, 229, 255, 0.45)"
        : "rgba(210, 255, 0, 0.45)";
      ctx.fill();

      trace.progress += trace.pulseSpeed;
      if (trace.progress > 1) trace.progress = 0;
      const sparkPos = getWaveCircuitPoint(trace, trace.progress, now);

      ctx.save();
      ctx.beginPath();
      ctx.arc(sparkPos.x, sparkPos.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = trace.isCyan ? "#00e5ff" : "#d2ff00";
      ctx.shadowColor = trace.isCyan ? "#00e5ff" : "#d2ff00";
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(renderWaveCircuitBackground);
  }

  if (bgCanvas && ctx) {
    initWaveCircuitBackground();
    requestAnimationFrame(renderWaveCircuitBackground);
  }

  // 4. Animasi Foto Pertama & Foto Kedua (Mouse Desktop + Bulatan Bebas Seluruh Layar HP)
  const heroTrack = document.getElementById("hero");
  const heroStage = document.getElementById("hero-stage");
  const photoBox = document.getElementById("photo-reveal-box");
  const portraitSvg = document.getElementById("portrait-svg");
  const firstPhotoLayer = document.getElementById("first-photo-layer");
  const secondPhotoLayer = document.getElementById("second-photo-layer");
  const borderCaption = document.getElementById("hero-border-caption");

  const blobElements = [
    document.getElementById("mask-blob-0"),
    document.getElementById("mask-blob-1"),
    document.getElementById("mask-blob-2"),
    document.getElementById("mask-blob-3"),
    document.getElementById("mask-blob-4"),
    document.getElementById("mask-blob-5")
  ];

  const blobConfigs = [
    { orbitRx: 185, orbitRy: 205, speed: 0.0014, phase: 0.0, baseR: 98, ease: 0.16 },
    { orbitRx: 215, orbitRy: 165, speed: -0.0017, phase: 1.1, baseR: 84, ease: 0.13 },
    { orbitRx: 160, orbitRy: 235, speed: 0.0019, phase: 2.2, baseR: 92, ease: 0.11 },
    { orbitRx: 235, orbitRy: 190, speed: -0.0012, phase: 3.3, baseR: 74, ease: 0.14 },
    { orbitRx: 135, orbitRy: 155, speed: 0.0022, phase: 4.4, baseR: 80, ease: 0.10 },
    { orbitRx: 200, orbitRy: 220, speed: -0.0015, phase: 5.5, baseR: 88, ease: 0.12 }
  ];

  const blobStates = blobConfigs.map(() => ({ x: 500, y: 450 }));

  let pointerActive = false;
  let pointerSvgX = 500;
  let pointerSvgY = 450;
  let normX = 0;
  let normY = 0;
  let smoothPhoto1X = 0;
  let smoothPhoto1Y = 0;
  let smoothPhoto2X = 0;
  let smoothPhoto2Y = 0;
  let lastPointerMoveTime = 0;
  let touchStartY = 0;
  let isVerticalSwipe = false;

  function resetPhotoLayers() {
    if (firstPhotoLayer) firstPhotoLayer.style.transform = "";
    if (secondPhotoLayer) secondPhotoLayer.style.transform = "";
  }

  function updatePointerFromCover(clientX, clientY, isTouch = false) {
    if (!heroStage || !photoBox) return;

    const stageRect = heroStage.getBoundingClientRect();
    const boxRect = photoBox.getBoundingClientRect();
    if (stageRect.width <= 0 || stageRect.height <= 0) return;

    const stageRelX = Math.max(0, Math.min(1, (clientX - stageRect.left) / stageRect.width));
    const stageRelY = Math.max(0, Math.min(1, (clientY - stageRect.top) / stageRect.height));

    normX = (stageRelX - 0.5) * 2;
    normY = (stageRelY - 0.5) * 2;

    if (boxRect.width > 0 && boxRect.height > 0) {
      photoBox.style.setProperty("--mouse-x", `${clientX - boxRect.left}px`);
      photoBox.style.setProperty("--mouse-y", `${clientY - boxRect.top}px`);
    }

    if (portraitSvg) {
      const ctm = portraitSvg.getScreenCTM();
      if (ctm) {
        const pt = portraitSvg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const svgPt = pt.matrixTransform(ctm.inverse());
        pointerSvgX = Math.max(60, Math.min(940, svgPt.x));
        pointerSvgY = Math.max(60, Math.min(1040, svgPt.y));
      } else {
        pointerSvgX = 60 + stageRelX * 880;
        pointerSvgY = 60 + stageRelY * 980;
      }
    }

    if (isTouch || isMobilePortrait()) {
      setTouchTarget(clientX, clientY, true);
    }

    pointerActive = true;
    lastPointerMoveTime = performance.now();
  }

  if (heroStage && photoBox) {
    heroStage.addEventListener("mousemove", (e) => {
      updatePointerFromCover(e.clientX, e.clientY, false);
    });

    heroStage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 0) {
          const t = e.touches[0];
          touchStartY = t.clientY;
          isVerticalSwipe = false;
          updatePointerFromCover(t.clientX, t.clientY, true);
        }
      },
      { passive: true }
    );

    heroStage.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length > 0) {
          const t = e.touches[0];
          if (Math.abs(t.clientY - touchStartY) > 10) {
            isVerticalSwipe = true;
          }
          updatePointerFromCover(t.clientX, t.clientY, true);
        }
      },
      { passive: true }
    );

    heroStage.addEventListener(
      "touchend",
      () => {
        releaseTouchTarget();
        lastPointerMoveTime = performance.now() - 1600;
      },
      { passive: true }
    );

    heroStage.addEventListener(
      "touchcancel",
      () => {
        releaseTouchTarget();
        lastPointerMoveTime = performance.now() - 1600;
      },
      { passive: true }
    );

    heroStage.addEventListener("mouseleave", () => {
      pointerActive = false;
      if (cursor) cursor.classList.remove("hidden-on-photo");
    });

    photoBox.addEventListener("mouseenter", () => {
      if (currentScrollProgress <= 0.01 && cursor && !isCoarsePointer) {
        cursor.classList.add("hidden-on-photo");
      }
    });

    photoBox.addEventListener("mouseleave", () => {
      if (cursor) cursor.classList.remove("hidden-on-photo");
    });

    function animateCoverLoop(now) {
      if (touchRing) {
        const followEase = isFingerDown ? 0.34 : 0.16;
        touchRenderX += (touchTargetX - touchRenderX) * followEase;
        touchRenderY += (touchTargetY - touchRenderY) * followEase;

        const desiredScale =
          isFingerDown && currentScrollProgress <= 0.45 && !isVerticalSwipe ? 1 : 0;
        touchScale += (desiredScale - touchScale) * 0.22;

        if (touchScale <= 0.01 && !isFingerDown) {
          touchRing.classList.remove("active");
        }

        touchRing.style.transform = `translate3d(${touchRenderX.toFixed(1)}px, ${touchRenderY.toFixed(1)}px, 0) scale(${touchScale.toFixed(3)})`;
      }

      const activeWindow = isCoarsePointer ? 2400 : 2200;
      const isTracking = pointerActive && now - lastPointerMoveTime < activeWindow;

      if (cursor && !isCoarsePointer) {
        const insidePhotoBox =
          pointerSvgX >= 140 && pointerSvgX <= 860 && pointerSvgY >= 120 && pointerSvgY <= 940;
        cursor.classList.toggle(
          "hidden-on-photo",
          currentScrollProgress <= 0.01 && isTracking && insidePhotoBox
        );
      }

      if (currentScrollProgress > 0.35) {
        blobElements.forEach((el) => {
          if (el) el.setAttribute("r", "0");
        });
        resetPhotoLayers();
        requestAnimationFrame(animateCoverLoop);
        return;
      }

      const autoX = Math.sin(now * 0.0011) * (isCoarsePointer ? 0.65 : 0.35);
      const autoY = Math.cos(now * 0.0009) * (isCoarsePointer ? 0.55 : 0.25);
      const targetNormX = isTracking ? normX : autoX;
      const targetNormY = isTracking ? normY : autoY;

      const fadeScale = Math.max(0.3, 1 - currentScrollProgress * 1.8);
      const amp1 = (isCoarsePointer ? 13 : 8) * fadeScale;
      const amp2 = (isCoarsePointer ? 22 : 12) * fadeScale;

      smoothPhoto1X += (targetNormX * amp1 - smoothPhoto1X) * 0.14;
      smoothPhoto1Y += (targetNormY * amp1 * 0.65 - smoothPhoto1Y) * 0.14;
      smoothPhoto2X += (-targetNormX * amp2 - smoothPhoto2X) * 0.14;
      smoothPhoto2Y += (-targetNormY * amp2 * 0.65 - smoothPhoto2Y) * 0.14;

      if (firstPhotoLayer) {
        firstPhotoLayer.style.transform = `translate3d(${smoothPhoto1X.toFixed(2)}px, ${smoothPhoto1Y.toFixed(2)}px, 0)`;
      }
      if (secondPhotoLayer) {
        secondPhotoLayer.style.transform = `translate3d(${smoothPhoto2X.toFixed(2)}px, ${smoothPhoto2Y.toFixed(2)}px, 0)`;
      }

      blobConfigs.forEach((cfg, idx) => {
        const el = blobElements[idx];
        if (!el) return;

        const angle = now * cfg.speed + cfg.phase;
        let targetX;
        let targetY;
        let dynamicRadius;

        if (isTracking) {
          const swirlRadius = (isCoarsePointer ? 32 : 36) + idx * 10;
          targetX = pointerSvgX + Math.cos(angle * 1.8) * swirlRadius;
          targetY = pointerSvgY + Math.sin(angle * 1.8) * swirlRadius;
          dynamicRadius = cfg.baseR * (isCoarsePointer ? 1.0 : 1.05) * fadeScale;
        } else {
          const centerX = 500;
          const centerY = 440;
          const orbitScale = isCoarsePointer ? 0.65 : 1;
          targetX = centerX + Math.cos(angle) * cfg.orbitRx * orbitScale;
          targetY = centerY + Math.sin(angle * 1.15) * cfg.orbitRy * orbitScale;
          dynamicRadius =
            (cfg.baseR + Math.sin(now * 0.003 + cfg.phase) * 10) *
            (isCoarsePointer ? 0.85 : 1) *
            fadeScale;
        }

        blobStates[idx].x += (targetX - blobStates[idx].x) * cfg.ease;
        blobStates[idx].y += (targetY - blobStates[idx].y) * cfg.ease;

        el.setAttribute("cx", blobStates[idx].x.toFixed(1));
        el.setAttribute("cy", blobStates[idx].y.toFixed(1));
        el.setAttribute("r", Math.max(0, dynamicRadius).toFixed(1));
      });

      requestAnimationFrame(animateCoverLoop);
    }
    requestAnimationFrame(animateCoverLoop);
  }

  // 5. Efek Tarikan Magnetis pada Tombol
  const magneticButtons = document.querySelectorAll(".magnetic");
  magneticButtons.forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      if (isCoarsePointer) return;
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.22}px, ${y * 0.22}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0px, 0px)";
    });
  });

  // 6. Efek Spotlight pada Kartu Bento
  const spotlightCards = document.querySelectorAll(".spotlight-card");
  spotlightCards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });

  // 7. Progres Scroll, Transisi Warna Latar dari #141612 ke #272C1F, dan Sinkronisasi Navigasi Aktif
  const scrollProgress = document.getElementById("scroll-progress");
  const navItems = document.querySelectorAll(".nav-item");
  const navTargets = Array.from(navItems)
    .map((item) => {
      const href = item.getAttribute("href");
      if (!href || !href.startsWith("#")) return null;
      const target = document.querySelector(href);
      return target ? { item, target, href } : null;
    })
    .filter(Boolean);

  let isClickScrolling = false;
  let clickScrollTimer = null;

  function syncActiveNavWithViewport() {
    if (isClickScrolling || navTargets.length === 0) return;

    const scrollTop = window.scrollY;
    const isAtBottom =
      window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24;

    let activeHref = "";

    if (isAtBottom) {
      activeHref = navTargets[navTargets.length - 1].href;
    } else {
      const triggerLine = window.innerHeight * 0.38;
      for (const entry of navTargets) {
        const rect = entry.target.getBoundingClientRect();
        if (rect.top <= triggerLine && rect.bottom > triggerLine) {
          activeHref = entry.href;
          break;
        }
      }
    }

    navItems.forEach((item) => {
      item.classList.toggle("active", item.getAttribute("href") === activeHref);
    });
  }

  function updateScrollEffects() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) {
      scrollProgress.style.width = `${scrollPercent}%`;
    }

    if (heroTrack && heroStage) {
      const maxScroll = isMobilePortrait()
        ? window.innerHeight * 0.62
        : window.innerHeight * 0.85;
      const rawProgress = maxScroll > 0 ? scrollTop / maxScroll : 0;
      const clampedProgress = Math.max(0, Math.min(1, rawProgress));
      currentScrollProgress = clampedProgress;

      heroStage.style.setProperty("--scroll-progress", clampedProgress.toFixed(3));

      // Interpolasi Warna Latar dari #141612 ke #272C1F
      const bgTransition = Math.max(0, Math.min(1, clampedProgress / 0.65));
      const r = Math.round(20 + (39 - 20) * bgTransition);
      const g = Math.round(22 + (44 - 22) * bgTransition);
      const b = Math.round(18 + (31 - 18) * bgTransition);
      heroStage.style.setProperty("--hero-bg", `rgb(${r}, ${g}, ${b})`);

      const textReveal = Math.max(0, Math.min(1, (clampedProgress - 0.18) / 0.55));
      heroStage.style.setProperty("--text-reveal", textReveal.toFixed(3));

      if (photoBox) {
        const isSlid = clampedProgress > 0.01;
        photoBox.classList.toggle("is-slid", isSlid);
        if (isSlid && cursor) {
          cursor.classList.remove("hidden-on-photo");
        }

        if (borderCaption) {
          if (clampedProgress >= 0.35) {
            borderCaption.classList.add("is-writing");
          } else if (clampedProgress < 0.12) {
            borderCaption.classList.remove("is-writing");
          }
        }
      }
    }

    syncActiveNavWithViewport();
  }

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  window.addEventListener(
    "wheel",
    () => {
      if (isClickScrolling) {
        isClickScrolling = false;
        clearTimeout(clickScrollTimer);
        syncActiveNavWithViewport();
      }
    },
    { passive: true }
  );
  window.addEventListener(
    "touchstart",
    () => {
      if (isClickScrolling) {
        isClickScrolling = false;
        clearTimeout(clickScrollTimer);
        syncActiveNavWithViewport();
      }
    },
    { passive: true }
  );
  updateScrollEffects();

  // 8. Scroll Reveal dengan Intersection Observer
  const revealElements = document.querySelectorAll(".reveal-up");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add("visible");
          }, index * 70);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  function triggerInitialReveals() {
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // 9. Menu Minimalis Garis 3 Sudut Kanan Atas
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  function closeNavDrawer() {
    if (!menuToggle || !navLinks) return;
    menuToggle.classList.remove("open");
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      if (isOpen) {
        syncActiveNavWithViewport();
      }
    });

    navItems.forEach((link) => {
      link.addEventListener("click", () => {
        navItems.forEach((item) => item.classList.remove("active"));
        link.classList.add("active");

        isClickScrolling = true;
        clearTimeout(clickScrollTimer);
        clickScrollTimer = setTimeout(() => {
          isClickScrolling = false;
          syncActiveNavWithViewport();
        }, 900);

        closeNavDrawer();
      });
    });

    document.addEventListener("click", (e) => {
      if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        closeNavDrawer();
      }
    });
  }

  // 10. Slider Horizontal (Project & Certificate) dengan Tombol Kiri & Kanan
  function initHorizontalCarousel({ trackId, prevBtnId, nextBtnId, statusId }) {
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);
    const statusEl = document.getElementById(statusId);

    if (!track || !prevBtn || !nextBtn) return () => {};

    function getStepInfo() {
      const cards = track.querySelectorAll(".project-card");
      if (!cards.length) return null;

      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.columnGap || style.gap) || 24;
      const cardWidth = cards[0].getBoundingClientRect().width;
      const step = cardWidth + gap;
      const visibleCount = Math.max(
        1,
        Math.round((track.clientWidth + gap) / step)
      );

      return {
        total: cards.length,
        step,
        visibleCount
      };
    }

    function updateControls() {
      const info = getStepInfo();
      if (!info) return;

      const maxScrollLeft = track.scrollWidth - track.clientWidth;
      const currentScroll = track.scrollLeft;

      prevBtn.disabled = currentScroll <= 4;
      nextBtn.disabled = currentScroll >= maxScrollLeft - 4;

      if (statusEl) {
        const startIndex = Math.min(
          info.total - info.visibleCount + 1,
          Math.max(1, Math.round(currentScroll / info.step) + 1)
        );
        const endIndex = Math.min(info.total, startIndex + info.visibleCount - 1);
        const startStr = String(startIndex).padStart(2, "0");
        const endStr = String(endIndex).padStart(2, "0");
        const totalStr = String(info.total).padStart(2, "0");

        statusEl.textContent =
          startIndex === endIndex
            ? `${startStr} / ${totalStr}`
            : `${startStr} — ${endStr} / ${totalStr}`;
      }
    }

    prevBtn.addEventListener("click", () => {
      const info = getStepInfo();
      if (!info) return;
      track.scrollBy({ left: -info.step, behavior: "smooth" });
    });

    nextBtn.addEventListener("click", () => {
      const info = getStepInfo();
      if (!info) return;
      track.scrollBy({ left: info.step, behavior: "smooth" });
    });

    track.addEventListener("scroll", updateControls, { passive: true });
    updateControls();

    return updateControls;
  }

  const updateProjectCarousel = initHorizontalCarousel({
    trackId: "project-slider-track",
    prevBtnId: "project-prev-btn",
    nextBtnId: "project-next-btn",
    statusId: "project-slide-status"
  });

  const updateCertCarousel = initHorizontalCarousel({
    trackId: "cert-slider-track",
    prevBtnId: "cert-prev-btn",
    nextBtnId: "cert-next-btn",
    statusId: "cert-slide-status"
  });

  window.addEventListener("resize", () => {
    if (bgCanvas && ctx) initWaveCircuitBackground();
    updateScrollEffects();
    updateProjectCarousel();
    updateCertCarousel();
  });

  // 11. Tombol Salin Email Otomatis (Opsional jika ada)
  const copyBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", () => {
      const email = copyBtn.getAttribute("data-email");
      navigator.clipboard.writeText(email).then(() => {
        copyFeedback.textContent = `EMAIL COPIED TO CLIPBOARD: ${email}`;
        setTimeout(() => {
          copyFeedback.textContent = "";
        }, 3500);
      });
    });
  }

  // 12. Lightbox Preview Gambar pada Halaman Detail
  const lightbox = document.getElementById("image-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  if (lightbox && lightboxImg && lightboxCaption) {
    document.querySelectorAll(".showcase-media-frame img").forEach((img) => {
      img.addEventListener("click", () => {
        const figure = img.closest("figure");
        const caption = figure ? figure.querySelector("figcaption") : null;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = caption ? caption.textContent : img.alt;
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
      });
    });

    function closeLightbox() {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
    }

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeNavDrawer();
        closeLightbox();
      }
    });
  } else {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNavDrawer();
    });
  }
});