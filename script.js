/* global gsap, ScrollTrigger, Lenis */
(function () {
  const root = document.documentElement;
  root.classList.add("js");

  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch =
    ("maxTouchPoints" in navigator && navigator.maxTouchPoints > 0) ||
    window.matchMedia("(pointer: coarse)").matches;

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $all(sel, ctx) {
    return Array.from((ctx || document).querySelectorAll(sel));
  }

  // Smooth scroll (Lenis)
  let lenis = null;
  if (!prefersReduced && typeof Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      smoothTouch: false,
      wheelMultiplier: 0.9
    });
  }

  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  if (lenis && typeof ScrollTrigger !== "undefined" && typeof gsap !== "undefined") {
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Cursor
  const cursor = $("#cursor");
  const cursorLabel = $("#cursorLabel");

  if (cursor && !isTouch && !prefersReduced && typeof gsap !== "undefined") {
    const dot = $(".cursor__dot", cursor);
    const ring = $(".cursor__ring", cursor);
    const setDotX = gsap.quickSetter(dot, "x", "px");
    const setDotY = gsap.quickSetter(dot, "y", "px");
    const setRingX = gsap.quickSetter(ring, "x", "px");
    const setRingY = gsap.quickSetter(ring, "y", "px");

    let ringX = 0;
    let ringY = 0;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener(
      "mousemove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        setDotX(targetX);
        setDotY(targetY);
      },
      { passive: true }
    );

    gsap.ticker.add(() => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      setRingX(ringX);
      setRingY(ringY);
      if (cursorLabel) {
        gsap.set(cursorLabel, { x: ringX, y: ringY });
      }
    });

    const hoverables = $all("a, button, [data-cursor]");
    hoverables.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursor.classList.add("cursor--hover");
        const label = el.getAttribute("data-cursor");
        if (cursorLabel) cursorLabel.textContent = label || "";
      });
      el.addEventListener("mouseleave", () => {
        cursor.classList.remove("cursor--hover");
        if (cursorLabel) cursorLabel.textContent = "";
      });
    });
  } else if (cursor) {
    cursor.style.display = "none";
    document.body.style.cursor = "auto";
  }

  // Nav scroll state
  const nav = $("#nav");
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle("nav--scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Page transitions
  const pagewipe = $("#pagewipe");
  const canAnimateWipe = pagewipe && typeof gsap !== "undefined" && !prefersReduced;
  if (pagewipe && typeof gsap !== "undefined") {
    gsap.set(pagewipe, { scaleY: 1, transformOrigin: "top" });
  }

  function openWipe() {
    if (!canAnimateWipe) {
      if (pagewipe) pagewipe.style.display = "none";
      return;
    }
    gsap.to(pagewipe, { scaleY: 0, duration: 0.85, ease: "power4.out", delay: 0.1 });
  }

  // Run on initial load and BFCache restores.
  if (canAnimateWipe) requestAnimationFrame(openWipe);
  window.addEventListener("pageshow", openWipe);

  function isInternalHtmlLink(a) {
    if (!a || !a.href) return false;
    const href = a.getAttribute("href") || "";
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;
    if (href.startsWith("http")) return false;
    return href.endsWith(".html") || href.includes(".html#");
  }

  document.addEventListener("click", (e) => {
    const a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!isInternalHtmlLink(a)) return;
    if (!canAnimateWipe) return;

    e.preventDefault();
    const target = a.getAttribute("href");
    gsap.set(pagewipe, { display: "block", scaleY: 0, transformOrigin: "bottom" });
    gsap.to(pagewipe, {
      scaleY: 1,
      duration: 0.65,
      ease: "power4.in",
      onComplete: () => {
        window.location.href = target;
      }
    });
  });

  // Loader + intro
  const loader = $("#loader");
  const hero = $("#hero");
  const pageHeroTitle = $(".page-hero__title");

  function hideLoaderImmediately() {
    if (!loader) return;
    loader.style.display = "none";
    loader.setAttribute("aria-hidden", "true");
  }

  function runIntro() {
    if (typeof gsap === "undefined" || prefersReduced) return;

    if (hero) {
      gsap.fromTo(
        ".hero__img, .hero__video",
        { scale: 1.12 },
        { scale: 1, duration: 1.35, ease: "power3.out" }
      );

      gsap.fromTo(
        ".hero__meta-item, .hero__meta-sep",
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08, delay: 0.05 }
      );

      gsap.fromTo(
        ".hero__word",
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.0, ease: "power4.out", stagger: 0.12, delay: 0.15 }
      );

      gsap.fromTo(
        ".hero__tagline",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", delay: 0.55 }
      );

      gsap.fromTo(
        ".hero__scroll",
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.95 }
      );
    }

    if (pageHeroTitle) {
      gsap.fromTo(
        ".page-hero__inner > *",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.1 }
      );
    }
  }

  if (loader) {
    if (prefersReduced) {
      hideLoaderImmediately();
      runIntro();
    } else if (typeof gsap !== "undefined") {
      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
        onComplete: () => {
          loader.style.display = "none";
          loader.setAttribute("aria-hidden", "true");
          runIntro();
        }
      });

      tl.fromTo(".loader__line", { yPercent: 110 }, { yPercent: 0, duration: 0.85, stagger: 0.08, delay: 0.1 });
      tl.fromTo(".loader__rule", { scaleX: 0 }, { scaleX: 1, duration: 0.65 }, "-=0.55");
      tl.fromTo(".loader__sub", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, "-=0.35");
      tl.to(".loader__curtain--top", { yPercent: -100, duration: 0.95 }, "+=0.2");
      tl.to(".loader__curtain--bottom", { yPercent: 100, duration: 0.95 }, "<");
      tl.to(".loader__inner", { opacity: 0, duration: 0.3 }, "<");
    } else {
      hideLoaderImmediately();
      runIntro();
    }
  } else {
    runIntro();
  }

  // Scroll animations: reveals, staggers, parallax
  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined" || prefersReduced) return;

  $all("[data-reveal]").forEach((el) => {
    const img = el.querySelector("img, video");
    const revealTl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: "top 78%",
        toggleActions: "play none none reverse"
      }
    });

    revealTl.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.0, ease: "power4.out" });
    if (img) {
      revealTl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.15, ease: "power3.out" }, 0);
    }
  });

  $all("[data-parallax]").forEach((wrap) => {
    const strength = Number(wrap.getAttribute("data-parallax") || "10");
    const target = wrap.querySelector("img, video") || wrap;
    gsap.to(target, {
      yPercent: -strength,
      ease: "none",
      scrollTrigger: {
        trigger: wrap,
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  });

  $all("[data-stagger='lines']").forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 82%"
        }
      }
    );
  });

  // Story pinned media
  const storyRail = $("#storyRail");
  if (storyRail) {
    const chapters = $all(".story__chapter", storyRail);
    const images = $all(".story__img", storyRail);

    gsap.set(images, { autoAlpha: 0, scale: 1.04 });
    if (images[0]) gsap.set(images[0], { autoAlpha: 1, scale: 1 });

    ScrollTrigger.create({
      trigger: storyRail,
      start: "top top",
      end: () => `+=${storyRail.scrollHeight - window.innerHeight}`,
      pin: $(".story__media", storyRail),
      pinSpacing: true
    });

    chapters.forEach((chapter) => {
      const index = Number(chapter.getAttribute("data-story-index") || "0");
      ScrollTrigger.create({
        trigger: chapter,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: () => swapStoryImage(index),
        onEnterBack: () => swapStoryImage(index)
      });
    });

    function swapStoryImage(index) {
      images.forEach((img, i) => {
        const active = i === index;
        gsap.to(img, { autoAlpha: active ? 1 : 0, scale: active ? 1 : 1.04, duration: 0.6, ease: "power3.out" });
      });
    }
  }
})();
