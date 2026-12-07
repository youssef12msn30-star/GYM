/* Titan Gym Main Application Logic */

(function () {
  const STORAGE_KEY = "titanGymPlan_v1";

  const DAY_NAMES = {
    sat: "السبت",
    sun: "الأحد",
    mon: "الاثنين",
    tue: "الثلاثاء",
    wed: "الأربعاء",
    thu: "الخميس",
    fri: "الجمعة"
  };

  const state = {
    muscle: "all",
    equipment: "all",
    category: "all",
    difficulty: "all",
    search: "",
    activeDay: "sat",
    plan: loadPlan()
  };

  const exercises = window.EXERCISES_DATA || [];
  const muscleGroups = window.MUSCLE_GROUPS || {};
  const equipLabels = window.EQUIPMENT_LABELS || {};
  const catLabels = window.CATEGORY_LABELS || {};
  const diffLabels = window.DIFFICULTY_LABELS || {};

  // Sync dynamic exercise count in Hero stat
  const firstStat = document.querySelector(".hero-stats .stat-num");
  if (firstStat && exercises.length) {
    firstStat.dataset.count = String(exercises.length);
  }

  function createEmptyPlan() {
    return { sat: [], sun: [], mon: [], tue: [], wed: [], thu: [], fri: [] };
  }

  function loadPlan() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyPlan();
      const parsed = JSON.parse(raw);
      return { ...createEmptyPlan(), ...parsed };
    } catch {
      return createEmptyPlan();
    }
  }

  function savePlan() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.plan));
    } catch {
      // Ignore storage quota issues
    }
    updateNavPlanCount();
  }

  function updateNavPlanCount() {
    const total = Object.values(state.plan).reduce((acc, arr) => acc + arr.length, 0);
    const badge = document.getElementById("navPlanCount");
    if (badge) badge.textContent = String(total);
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  // ==================== ANATOMY & MUSCLE CARDS ====================
  function renderMuscleCards() {
    const grid = document.getElementById("muscleCardsGrid");
    if (!grid) return;

    const counts = exercises.reduce((acc, item) => {
      acc[item.muscleGroup] = (acc[item.muscleGroup] || 0) + 1;
      return acc;
    }, {});

    grid.innerHTML = Object.entries(muscleGroups)
      .map(([key, info]) => {
        const activeClass = state.muscle === key ? "is-selected" : "";
        return `
          <button type="button" class="muscle-card ${activeClass}" data-muscle="${key}">
            <div class="muscle-card__top">
              <span class="ex-card__en">${info.labelEn}</span>
              <span class="muscle-card__count">${counts[key] || 0} تمرين</span>
            </div>
            <h3>${info.labelAr}</h3>
            <small>${info.focus}</small>
          </button>
        `;
      })
      .join("");
  }

  function setActiveMuscle(muscle, shouldScroll) {
    state.muscle = muscle;

    // Sync SVG anatomy highlights
    document.querySelectorAll(".muscle-zone").forEach((el) => {
      el.classList.toggle("is-selected", el.dataset.muscle === muscle);
    });

    // Sync muscle cards
    document.querySelectorAll(".muscle-card").forEach((el) => {
      el.classList.toggle("is-selected", el.dataset.muscle === muscle);
    });

    // Sync library tabs
    document.querySelectorAll(".muscle-tab").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.muscle === muscle);
    });

    renderExercises();

    if (shouldScroll) {
      const lib = document.getElementById("library");
      if (lib) lib.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ==================== EXERCISE LIBRARY RENDERING ====================
  function getFilteredExercises() {
    const q = state.search.trim().toLowerCase();
    return exercises.filter((item) => {
      if (state.muscle !== "all" && item.muscleGroup !== state.muscle) return false;
      if (state.equipment !== "all" && item.equipment !== state.equipment) return false;
      if (state.category !== "all" && item.category !== state.category) return false;
      if (state.difficulty !== "all" && item.difficulty !== state.difficulty) return false;

      if (q) {
        const haystack = [
          item.nameAr,
          item.nameEn,
          item.targetMuscles,
          item.descriptionAr,
          muscleGroups[item.muscleGroup]?.labelAr || "",
          equipLabels[item.equipment] || ""
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }

  function renderExercises() {
    const grid = document.getElementById("exerciseGrid");
    const emptyState = document.getElementById("emptyState");
    const counter = document.getElementById("resultsCounter");
    if (!grid) return;

    const list = getFilteredExercises();
    if (counter) counter.textContent = `${list.length} تمرين`;

    if (!list.length) {
      grid.innerHTML = "";
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;

    grid.innerHTML = list
      .map((ex) => {
        const mgLabel = muscleGroups[ex.muscleGroup]?.labelAr || ex.muscleGroup;
        const catClass =
          ex.category === "compound"
            ? "ex-badge--compound"
            : ex.category === "isolation"
              ? "ex-badge--isolation"
              : "";
        const catLabel = catLabels[ex.category] || ex.category;
        const eqLabel = equipLabels[ex.equipment] || ex.equipment;
        const diffLabel = diffLabels[ex.difficulty] || ex.difficulty;
        const illustrationHtml =
          typeof window.getExerciseIllustration === "function"
            ? window.getExerciseIllustration(ex)
            : "";

        return `
          <article class="ex-card" data-id="${ex.id}">
            <div class="ex-card__media js-open-modal" data-id="${ex.id}" title="اضغط لعرض التمرين والحركة">
              ${illustrationHtml}
              <span class="ex-card__media-tag">${eqLabel}</span>
            </div>

            <div class="ex-card__top">
              <span class="ex-badge ex-badge--muscle">${mgLabel}</span>
              <span class="ex-badge ${catClass}">${catLabel}</span>
            </div>

            <div class="ex-card__title">
              <h3>${ex.nameAr}</h3>
              <div class="ex-card__en">${ex.nameEn}</div>
            </div>

            <p class="ex-card__desc">${ex.descriptionAr}</p>

            <div class="ex-card__meta">
              <span class="ex-meta-item">المستوى: ${diffLabel}</span>
              <span class="ex-meta-item">${ex.setsReps}</span>
            </div>

            <div class="ex-card__actions">
              <button type="button" class="btn btn--outline btn--sm js-open-modal" data-id="${ex.id}">
                الشرح والأداء
              </button>
              <button type="button" class="btn btn--primary btn--sm js-add-plan" data-id="${ex.id}">
                + لجدولي
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    if (window.TitanAnimations) {
      window.TitanAnimations.animateExerciseCards();
    }
  }

  // ==================== EXERCISE DETAIL MODAL ====================
  function openExerciseModal(exerciseId) {
    const ex = exercises.find((e) => e.id === exerciseId);
    if (!ex) return;

    const modal = document.getElementById("exerciseModal");
    const dialog = document.getElementById("modalDialog");
    const body = document.getElementById("modalBody");
    if (!modal || !body) return;

    const mgLabel = muscleGroups[ex.muscleGroup]?.labelAr || ex.muscleGroup;
    const eqLabel = equipLabels[ex.equipment] || ex.equipment;
    const catLabel = catLabels[ex.category] || ex.category;
    const diffLabel = diffLabels[ex.difficulty] || ex.difficulty;
    const illustrationHtml =
      typeof window.getExerciseIllustration === "function"
        ? window.getExerciseIllustration(ex)
        : "";

    body.innerHTML = `
      <div class="modal-head">
        <div class="ex-card__top">
          <span class="ex-badge ex-badge--muscle">${mgLabel}</span>
          <span class="ex-badge">${eqLabel} • ${catLabel} • ${diffLabel}</span>
        </div>
        <h2 id="modalTitle">${ex.nameAr}</h2>
        <div class="ex-card__en">${ex.nameEn}</div>
      </div>

      <div class="modal-visual">${illustrationHtml}</div>

      <p>${ex.descriptionAr}</p>

      <div class="modal-grid">
        <div class="modal-box">
          <h4>العضلات المستهدفة والمجموعات</h4>
          <p style="margin:0 0 8px; color:var(--text); font-weight:700;">${ex.targetMuscles}</p>
          <span class="ex-badge ex-badge--compound">الموصى به: ${ex.setsReps}</span>
        </div>

        <div class="modal-box">
          <h4>أخطاء شائعة تجنبها</h4>
          <ul>
            ${ex.mistakesAr.map((m) => `<li>${m}</li>`).join("")}
          </ul>
        </div>
      </div>

      <div class="modal-box" style="margin-bottom: 14px;">
        <h4>خطوات الأداء الصحيح</h4>
        <ol>
          ${ex.stepsAr.map((s) => `<li>${s}</li>`).join("")}
        </ol>
      </div>

      <div class="modal-tip">
        <strong style="color:var(--mint);">نصيحة المدرب:</strong>
        <span>${ex.tipAr}</span>
      </div>

      <div class="modal-actions">
        <label style="display:flex; align-items:center; gap:8px; font-size:0.9rem;">
          <span>إضافة إلى يوم:</span>
          <select id="modalDaySelect" class="plan-input" style="width:auto;">
            ${Object.entries(DAY_NAMES)
              .map(
                ([k, name]) =>
                  `<option value="${k}" ${k === state.activeDay ? "selected" : ""}>${name}</option>`
              )
              .join("")}
          </select>
        </label>
        <button type="button" class="btn btn--primary" id="modalAddToPlanBtn" data-id="${ex.id}">
          + أضف التمرين إلى جدولي
        </button>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";

    const addBtn = document.getElementById("modalAddToPlanBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const daySel = document.getElementById("modalDaySelect");
        const day = daySel ? daySel.value : state.activeDay;
        addExerciseToPlan(ex.id, day);
      });
    }

    if (window.TitanAnimations) {
      window.TitanAnimations.animateModalOpen(dialog);
    }
  }

  function closeExerciseModal() {
    const modal = document.getElementById("exerciseModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  // ==================== WORKOUT PLANNER ====================
  function addExerciseToPlan(exerciseId, targetDay = state.activeDay) {
    const ex = exercises.find((e) => e.id === exerciseId);
    if (!ex) return;

    const list = state.plan[targetDay] || (state.plan[targetDay] = []);
    const exists = list.some((item) => item.id === exerciseId);
    if (exists) {
      showToast(`"${ex.nameAr}" موجود بالفعل في يوم ${DAY_NAMES[targetDay]}`);
      return;
    }

    list.push({ id: exerciseId, sets: ex.setsReps.replace("مجموعات ", "").split(" ")[0] === "4" ? "4×10" : "3×12" });
    savePlan();
    if (targetDay === state.activeDay) {
      renderPlanner();
    }
    showToast(`تمت إضافة "${ex.nameAr}" ليوم ${DAY_NAMES[targetDay]}`);
  }

  function renderPlanner() {
    const container = document.getElementById("plannerList");
    const title = document.getElementById("activeDayTitle");
    const stats = document.getElementById("activeDayStats");
    if (!container) return;

    const dayItems = state.plan[state.activeDay] || [];
    if (title) title.textContent = `تمارين يوم ${DAY_NAMES[state.activeDay]}`;
    if (stats) {
      const approxMins = dayItems.length * 8;
      stats.textContent = `${dayItems.length} تمارين • ~${approxMins} دقيقة`;
    }

    if (!dayItems.length) {
      container.innerHTML = `
        <div class="planner-empty">
          <p style="margin:0 0 12px;">لا توجد تمارين مضافة ليوم ${DAY_NAMES[state.activeDay]} حتى الآن.</p>
          <a href="#library" class="btn btn--outline btn--sm">اختر تمارين من الموسوعة</a>
        </div>
      `;
      return;
    }

    container.innerHTML = dayItems
      .map((entry, idx) => {
        const ex = exercises.find((e) => e.id === entry.id);
        if (!ex) return "";
        const mgLabel = muscleGroups[ex.muscleGroup]?.labelAr || "";
        return `
          <div class="plan-item" data-index="${idx}">
            <div class="plan-item__info">
              <h4>${idx + 1}. ${ex.nameAr} <small class="ex-card__en">(${ex.nameEn})</small></h4>
              <span>${mgLabel} • ${equipLabels[ex.equipment] || ""}</span>
            </div>
            <div class="plan-item__controls">
              <label style="font-size:0.82rem; color:var(--text-muted);">
                المجموعات:
                <input type="text" class="plan-input js-plan-sets" data-index="${idx}" value="${entry.sets}" />
              </label>
              <button type="button" class="btn btn--ghost btn--sm js-open-modal" data-id="${ex.id}">عرض</button>
              <button type="button" class="btn btn--ghost btn--sm js-remove-plan" data-index="${idx}" style="color:var(--danger);">حذف</button>
            </div>
          </div>
        `;
      })
      .join("");

    if (window.TitanAnimations) {
      window.TitanAnimations.animatePlanList();
    }
  }

  function loadPresetSplit(presetKey) {
    const preset = (window.WORKOUT_PRESETS || {})[presetKey];
    if (!preset) return;
    state.plan = JSON.parse(JSON.stringify(preset.days));
    savePlan();
    renderPlanner();
    showToast(`تم تحميل ${preset.name}`);
  }

  // ==================== CALCULATORS ====================
  function update1RM() {
    const w = Number(document.getElementById("rmWeight")?.value || 80);
    const r = Number(document.getElementById("rmReps")?.value || 8);
    if (!w || !r) return;

    const oneRm = r === 1 ? w : Math.round(w * (1 + r / 30));
    const out = document.getElementById("rmOutput");
    const zones = document.getElementById("rmZones");
    if (out) out.textContent = `${oneRm} كجم`;
    if (zones) {
      const list = [
        { pct: 90, label: "قوة (3-4 عدات)" },
        { pct: 80, label: "تضخيم وقوة (6-8)" },
        { pct: 70, label: "تضخيم (10-12)" }
      ];
      zones.innerHTML = list
        .map(
          (z) => `
          <div class="rm-zone">
            <small>${z.pct}% — ${z.label}</small>
            <strong>${Math.round((oneRm * z.pct) / 100)} كجم</strong>
          </div>
        `
        )
        .join("");
    }
  }

  function updateMacros() {
    const gender = document.getElementById("macroGender")?.value || "male";
    const age = Number(document.getElementById("macroAge")?.value || 24);
    const weight = Number(document.getElementById("macroWeight")?.value || 78);
    const height = Number(document.getElementById("macroHeight")?.value || 178);
    const activity = Number(document.getElementById("macroActivity")?.value || 1.55);
    const goalOffset = Number(document.getElementById("macroGoal")?.value || 350);

    const bmr =
      gender === "male"
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;

    const targetCalories = Math.max(1200, Math.round(bmr * activity + goalOffset));
    const proteinGrams = Math.round(weight * 2.1);
    const fatGrams = Math.round((targetCalories * 0.25) / 9);
    const remainingCalories = Math.max(200, targetCalories - proteinGrams * 4 - fatGrams * 9);
    const carbsGrams = Math.round(remainingCalories / 4);

    const calOut = document.getElementById("macroCaloriesOut");
    const proOut = document.getElementById("macroProteinOut");
    const carbOut = document.getElementById("macroCarbsOut");
    const fatOut = document.getElementById("macroFatOut");

    if (calOut) calOut.textContent = `${targetCalories.toLocaleString("en-US")} سعرة`;
    if (proOut) proOut.textContent = `${proteinGrams} جم`;
    if (carbOut) carbOut.textContent = `${carbsGrams} جم`;
    if (fatOut) fatOut.textContent = `${fatGrams} جم`;
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // Quick muscle chips in Hero
    document.querySelectorAll(".js-quick-muscle").forEach((btn) => {
      btn.addEventListener("click", () => setActiveMuscle(btn.dataset.muscle, true));
    });

    // Anatomy SVG click / keyboard
    document.querySelectorAll(".muscle-zone").forEach((zone) => {
      zone.addEventListener("click", () => setActiveMuscle(zone.dataset.muscle, true));
      zone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActiveMuscle(zone.dataset.muscle, true);
        }
      });
    });

    // Muscle cards delegation
    const muscleCardsGrid = document.getElementById("muscleCardsGrid");
    if (muscleCardsGrid) {
      muscleCardsGrid.addEventListener("click", (e) => {
        const card = e.target.closest(".muscle-card");
        if (card) setActiveMuscle(card.dataset.muscle, true);
      });
    }

    // Muscle filter tabs
    const muscleTabs = document.getElementById("muscleTabs");
    if (muscleTabs) {
      muscleTabs.addEventListener("click", (e) => {
        const tab = e.target.closest(".muscle-tab");
        if (tab) setActiveMuscle(tab.dataset.muscle, false);
      });
    }

    // Search & dropdown filters
    const searchInput = document.getElementById("searchInput");
    const eqSel = document.getElementById("equipmentFilter");
    const catSel = document.getElementById("categoryFilter");
    const diffSel = document.getElementById("difficultyFilter");

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.search = searchInput.value;
        renderExercises();
      });
    }
    if (eqSel) {
      eqSel.addEventListener("change", () => {
        state.equipment = eqSel.value;
        renderExercises();
      });
    }
    if (catSel) {
      catSel.addEventListener("change", () => {
        state.category = catSel.value;
        renderExercises();
      });
    }
    if (diffSel) {
      diffSel.addEventListener("change", () => {
        state.difficulty = diffSel.value;
        renderExercises();
      });
    }

    function resetAllFilters() {
      state.muscle = "all";
      state.equipment = "all";
      state.category = "all";
      state.difficulty = "all";
      state.search = "";
      if (searchInput) searchInput.value = "";
      if (eqSel) eqSel.value = "all";
      if (catSel) catSel.value = "all";
      if (diffSel) diffSel.value = "all";
      setActiveMuscle("all", false);
    }

    document.getElementById("resetFiltersBtn")?.addEventListener("click", resetAllFilters);
    document.getElementById("emptyResetBtn")?.addEventListener("click", resetAllFilters);

    // Global click delegation for Open Modal & Add to Plan
    document.addEventListener("click", (e) => {
      const openTarget = e.target.closest(".js-open-modal");
      if (openTarget) {
        openExerciseModal(openTarget.dataset.id);
        return;
      }

      const addTarget = e.target.closest(".js-add-plan");
      if (addTarget) {
        addExerciseToPlan(addTarget.dataset.id, state.activeDay);
      }
    });

    // Modal close events
    document.getElementById("modalCloseBtn")?.addEventListener("click", closeExerciseModal);
    document.getElementById("exerciseModal")?.addEventListener("click", (e) => {
      if (e.target.id === "exerciseModal") closeExerciseModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeExerciseModal();
    });

    // Quick random exercise
    document.getElementById("quickRandomBtn")?.addEventListener("click", () => {
      if (!exercises.length) return;
      const randomEx = exercises[Math.floor(Math.random() * exercises.length)];
      openExerciseModal(randomEx.id);
    });

    // Planner Day Tabs
    document.getElementById("plannerDayTabs")?.addEventListener("click", (e) => {
      const tab = e.target.closest(".day-tab");
      if (!tab) return;
      state.activeDay = tab.dataset.day;
      document.querySelectorAll(".day-tab").forEach((el) => {
        el.classList.toggle("is-active", el === tab);
      });
      renderPlanner();
    });

    // Planner List inline edits & removal
    const plannerList = document.getElementById("plannerList");
    if (plannerList) {
      plannerList.addEventListener("input", (e) => {
        const inp = e.target.closest(".js-plan-sets");
        if (!inp) return;
        const idx = Number(inp.dataset.index);
        if (state.plan[state.activeDay]?.[idx]) {
          state.plan[state.activeDay][idx].sets = inp.value;
          savePlan();
        }
      });

      plannerList.addEventListener("click", (e) => {
        const rem = e.target.closest(".js-remove-plan");
        if (!rem) return;
        const idx = Number(rem.dataset.index);
        state.plan[state.activeDay].splice(idx, 1);
        savePlan();
        renderPlanner();
      });
    }

    // Preset splits
    document.querySelectorAll(".js-load-preset").forEach((btn) => {
      btn.addEventListener("click", () => loadPresetSplit(btn.dataset.preset));
    });

    document.getElementById("clearDayBtn")?.addEventListener("click", () => {
      state.plan[state.activeDay] = [];
      savePlan();
      renderPlanner();
      showToast(`تم مسح تمارين يوم ${DAY_NAMES[state.activeDay]}`);
    });

    document.getElementById("clearAllPlanBtn")?.addEventListener("click", () => {
      state.plan = createEmptyPlan();
      savePlan();
      renderPlanner();
      showToast("تم مسح الجدول الأسبوعي بالكامل");
    });

    document.getElementById("printPlanBtn")?.addEventListener("click", () => {
      window.print();
    });

    // Calculators
    document.getElementById("rmForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      update1RM();
    });
    document.getElementById("macroForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      updateMacros();
    });

    // Mobile Menu Toggle
    const menuBtn = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const open = mobileNav.hidden;
        mobileNav.hidden = !open;
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.hidden = true;
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  // ==================== INIT ====================
  document.addEventListener("DOMContentLoaded", () => {
    renderMuscleCards();
    renderExercises();
    renderPlanner();
    updateNavPlanCount();
    update1RM();
    updateMacros();
    bindEvents();

    if (window.TitanAnimations) {
      window.TitanAnimations.init();
    }
  });
})();
