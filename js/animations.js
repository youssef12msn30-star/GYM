/* GSAP 3 + ScrollTrigger Animation Orchestrator */

(function () {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hasGsap() {
    return typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  }

  function initHeroAnimations() {
    const gsap = window.gsap;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(".js-hero-line", {
      yPercent: 115,
      opacity: 0,
      duration: 0.78,
      stagger: 0.1
    })
      .from(
        ".js-hero-reveal",
        {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08
        },
        "-=0.42"
      )
      .from(
        ".js-hero-visual",
        {
          scale: 0.94,
          y: 28,
          opacity: 0,
          duration: 0.75
        },
        "-=0.5"
      );

    // Animated Stat Counters
    document.querySelectorAll(".stat-num").forEach((el) => {
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || "";
      const counter = { val: 0 };
      gsap.to(counter, {
        val: target,
        duration: 1.5,
        delay: 0.35,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = Math.round(counter.val) + suffix;
        }
      });
    });

    // Subtle floating badges & spinning ring
    gsap.to(".hero-floating-badge--top", {
      y: -8,
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
    gsap.to(".hero-floating-badge--bottom", {
      y: 8,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
    gsap.to(".spin-slow", {
      rotation: 360,
      transformOrigin: "160px 130px",
      duration: 24,
      repeat: -1,
      ease: "none"
    });

    // Continuous Marquee
    const marquee = document.getElementById("marqueeTrack");
    if (marquee) {
      gsap.to(marquee, {
        xPercent: 50,
        duration: 28,
        repeat: -1,
        ease: "none"
      });
    }
  }

  function initScrollTriggers() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Scroll Progress Bar across the full document
    gsap.to("#scrollProgressBar", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.2
      }
    });

    // Sticky Header visual state
    const header = document.getElementById("siteHeader");
    if (header) {
      ScrollTrigger.create({
        start: "top -40",
        onEnter: () => header.classList.add("is-scrolled"),
        onLeaveBack: () => header.classList.remove("is-scrolled")
      });
    }

    // Parallax Ambient Glows
    gsap.to(".bg-ambient__glow--one", {
      y: 180,
      x: -60,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: true
      }
    });

    gsap.to(".bg-ambient__glow--two", {
      y: -160,
      x: 70,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: true
      }
    });

    // Section Head & Block Reveals
    document.querySelectorAll(".js-scroll-reveal").forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.72,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      });
    });

    // Staggered Grids (Muscle Cards, Techniques Grid)
    document.querySelectorAll(".js-scroll-stagger").forEach((container) => {
      const items = container.children;
      if (!items || !items.length) return;
      gsap.from(items, {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: container,
          start: "top 84%",
          once: true
        }
      });
    });
  }

  function initInteractivePhysics() {
    const gsap = window.gsap;

    // Interactive parallax inside Hero Visual
    const stage = document.getElementById("heroParallaxCard");
    if (stage) {
      const moveX = gsap.quickTo(stage, "x", { duration: 0.4, ease: "power2.out" });
      const moveY = gsap.quickTo(stage, "y", { duration: 0.4, ease: "power2.out" });

      stage.addEventListener("mousemove", (e) => {
        const rect = stage.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        moveX(relX * 14);
        moveY(relY * 14);
      });

      stage.addEventListener("mouseleave", () => {
        moveX(0);
        moveY(0);
      });
    }

    // Magnetic CTA Buttons
    document.querySelectorAll(".js-magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: "power2.out" });
      });
      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.35, ease: "elastic.out(1, 0.5)" });
      });
    });
  }

  window.TitanAnimations = {
    init() {
      if (prefersReduced || !hasGsap()) return;
      initScrollTriggers();
      initHeroAnimations();
      initInteractivePhysics();
    },

    animateExerciseCards() {
      if (prefersReduced || !hasGsap()) return;
      const cards = document.querySelectorAll("#exerciseGrid .ex-card");
      if (!cards.length) return;
      window.gsap.killTweensOf(cards);
      window.gsap.fromTo(
        cards,
        { y: 22, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.42,
          stagger: { amount: 0.35, from: "start" },
          ease: "power2.out",
          clearProps: "transform"
        }
      );
    },

    animateModalOpen(dialogEl) {
      if (prefersReduced || !hasGsap() || !dialogEl) return;
      window.gsap.fromTo(
        dialogEl,
        { y: 24, scale: 0.94, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.32, ease: "back.out(1.4)" }
      );
    },

    animatePlanList() {
      if (prefersReduced || !hasGsap()) return;
      const items = document.querySelectorAll("#plannerList .plan-item");
      if (!items.length) return;
      window.gsap.fromTo(
        items,
        { x: 18, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.34, stagger: 0.05, ease: "power2.out" }
      );
    }
  };
})();
