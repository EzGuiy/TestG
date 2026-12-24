(function () {
  const data = window.TRANSCRIPT_DATA;
  if (!data) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const gradeOrder = ["A", "B+", "B", "C+", "C", "D+", "D", "S"];

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitleGroup = document.getElementById("modalTitleGroup");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const chartTooltip = document.getElementById("chartTooltip");
  const chartStage = document.getElementById("chartStage");

  let lastFocusedEl = null;

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([key, value]) => {
      el.setAttribute(key, String(value));
    });
    return el;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function computeTermGpa(term) {
    if (typeof term.gpa === "number") return term.gpa;
    let totalPoints = 0;
    let totalCredits = 0;

    term.courses.forEach((course) => {
      const meta = data.gradeMeta[course.grade];
      if (!meta || meta.points === null) return;
      totalPoints += meta.points * course.credits;
      totalCredits += course.credits;
    });

    return totalCredits > 0 ? totalPoints / totalCredits : 0;
  }

  function computeTermCredits(term) {
    if (typeof term.credits === "number") return term.credits;
    return term.courses.reduce((sum, c) => sum + c.credits, 0);
  }

  function getCoursesByGrade(gradeCode) {
    const found = [];
    data.academicYears.forEach((year) => {
      year.terms.forEach((term) => {
        term.courses.forEach((course) => {
          if (course.grade === gradeCode) {
            found.push({
              ...course,
              termTitle: term.title,
            });
          }
        });
      });
    });
    return found;
  }

  /* 1. Render Hero & Summary Card */
  function renderSummary() {
    const { student } = data;
    document.getElementById("studentIdText").textContent = student.id;
    document.getElementById("studentNameText").textContent = student.name;
    document.getElementById("cgpaValue").textContent = student.cgpa.toFixed(2);
    document.getElementById("statusText").textContent = student.statusLabel;
    document.getElementById("totalCredits").textContent = String(student.totalCredits);
    document.getElementById(
      "summaryMeta"
    ).textContent = `${student.totalCourses} วิชา · ${student.totalTerms} ภาคเรียน`;
    document.getElementById("summaryAsOf").textContent = `ณ ภาค ${student.asOfTerm}`;

    const motivationText = document.getElementById("motivationText");
    if (student.cgpa >= 3.5) {
      motivationText.textContent = "ยอดเยี่ยมมาก รักษาผลงานระดับนี้ต่อไปนะ";
    } else if (student.cgpa >= 3.0) {
      motivationText.textContent = "เก่งมาก ทะลุ 3.00 แล้ว ลุยต่อให้ถึงเป้า!";
    } else if (student.cgpa >= 2.5) {
      motivationText.textContent = "ทำได้ดี อีกนิดเดียวก็แตะ 3.00 แล้ว";
    } else {
      motivationText.textContent = "ค่อย ๆ ปรับจังหวะการเรียน ภาคหน้าทำได้ดีขึ้นแน่นอน";
    }

    // Animate CGPA circular progress ring
    const ring = document.getElementById("cgpaRing");
    const radius = 48;
    const circumference = 2 * Math.PI * radius;
    const ratio = Math.max(0, Math.min(1, student.cgpa / 4));

    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${circumference}`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ring.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
      });
    });
  }

  /* 2. Render Interactive SVG Bar + Line Chart */
  function renderChart() {
    const svg = document.getElementById("gpaChart");
    svg.innerHTML = "";

    const terms = data.chartTerms;
    const width = 360;
    const height = 185;
    const padLeft = 24;
    const padRight = 10;
    const padTop = 14;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const maxVal = 4;

    const yFor = (val) => padTop + plotH - (val / maxVal) * plotH;

    // Horizontal grid lines + Y labels (0..4)
    for (let tick = 0; tick <= 4; tick += 1) {
      const y = yFor(tick);
      svg.appendChild(
        createSvgEl("line", {
          x1: padLeft,
          y1: y,
          x2: width - padRight,
          y2: y,
          class: "chart-grid-line",
        })
      );

      const label = createSvgEl("text", {
        x: padLeft - 8,
        y: y + 3.5,
        "text-anchor": "end",
        class: "chart-axis-text",
      });
      label.textContent = String(tick);
      svg.appendChild(label);
    }

    const barsLayer = createSvgEl("g", { class: "chart-bars-layer" });
    const lineLayer = createSvgEl("g", { class: "chart-line-layer", "pointer-events": "none" });
    const pointsLayer = createSvgEl("g", { class: "chart-points-layer", "pointer-events": "none" });
    const hitsLayer = createSvgEl("g", { class: "chart-hits-layer" });

    svg.appendChild(barsLayer);
    svg.appendChild(lineLayer);
    svg.appendChild(pointsLayer);
    svg.appendChild(hitsLayer);

    const slotW = plotW / terms.length;
    const barW = Math.min(28, slotW * 0.62);
    const chartItems = [];

    // Draw Bars
    terms.forEach((term, index) => {
      const cx = padLeft + slotW * index + slotW / 2;
      const barY = yFor(term.gpa);
      const barH = Math.max(0, yFor(0) - barY);
      const barColor = term.gpa >= 3 ? "#22c58b" : "#7b7ce8";

      const barRect = createSvgEl("rect", {
        x: cx - barW / 2,
        y: barY,
        width: barW,
        height: barH,
        rx: 5,
        fill: barColor,
        class: "chart-bar",
      });
      barsLayer.appendChild(barRect);

      // X-axis label
      const xLabel = createSvgEl("text", {
        x: cx,
        y: height - 8,
        "text-anchor": "middle",
        class: "chart-axis-text",
      });
      xLabel.textContent = term.label;
      svg.appendChild(xLabel);

      const cy = yFor(term.cgpa);
      const pointCircle = createSvgEl("circle", {
        cx,
        cy,
        r: 3.6,
        class: "chart-point",
      });
      pointsLayer.appendChild(pointCircle);

      const hitGroup = createSvgEl("g", {
        class: "chart-bar-hit",
        tabindex: "0",
        role: "button",
        "aria-label": `ภาค ${term.label} GPA ${term.gpa.toFixed(2)} CGPA ${term.cgpa.toFixed(2)}`,
      });
      hitGroup.appendChild(
        createSvgEl("rect", {
          x: padLeft + slotW * index,
          y: padTop,
          width: slotW,
          height: plotH,
          fill: "transparent",
        })
      );
      hitsLayer.appendChild(hitGroup);

      chartItems.push({ hitGroup, barRect, pointCircle, cx, cy, term });
    });

    // Draw CGPA polyline above bars
    const pointsStr = chartItems.map(({ cx, cy }) => `${cx},${cy}`).join(" ");
    lineLayer.appendChild(
      createSvgEl("polyline", {
        points: pointsStr,
        fill: "none",
        stroke: "#7c3aed",
        "stroke-width": 2.2,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      })
    );

    const clearActive = () => {
      chartItems.forEach((item) => {
        item.hitGroup.classList.remove("is-active");
        item.barRect.style.opacity = "";
        item.pointCircle.setAttribute("r", "3.6");
      });
      chartTooltip.hidden = true;
    };

    // Bind interactive hover/focus/click events
    chartItems.forEach((item) => {
      const { hitGroup, barRect, pointCircle, cx, cy, term } = item;

      const showTooltip = () => {
        clearActive();
        hitGroup.classList.add("is-active");
        barRect.style.opacity = "0.84";
        pointCircle.setAttribute("r", "5");

        const stageRect = chartStage.getBoundingClientRect();
        const svgRect = svg.getBoundingClientRect();
        const leftPx = (cx / width) * svgRect.width + (svgRect.left - stageRect.left);
        const topPx = (Math.min(yFor(term.gpa), cy) / height) * svgRect.height;

        const clampedLeft = Math.max(66, Math.min(stageRect.width - 66, leftPx));

        chartTooltip.innerHTML = `<strong>ภาค ${escapeHtml(term.label)}</strong>GPA ${term.gpa.toFixed(
          2
        )} · CGPA ${term.cgpa.toFixed(2)}`;
        chartTooltip.style.left = `${clampedLeft}px`;
        chartTooltip.style.top = `${Math.max(40, topPx - 6)}px`;
        chartTooltip.hidden = false;
      };

      hitGroup.addEventListener("mouseenter", showTooltip);
      hitGroup.addEventListener("mouseleave", clearActive);
      hitGroup.addEventListener("focus", showTooltip);
      hitGroup.addEventListener("blur", clearActive);
      hitGroup.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (hitGroup.classList.contains("is-active") && !chartTooltip.hidden) {
          clearActive();
        } else {
          showTooltip();
        }
      });
    });

    document.addEventListener("click", clearActive);
  }

  /* 3. Render Grade Distribution Grid */
  function renderGradeGrid() {
    const grid = document.getElementById("gradeGrid");
    grid.innerHTML = "";

    gradeOrder.forEach((code) => {
      const meta = data.gradeMeta[code];
      if (!meta) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `grade-tile ${meta.tone}`;
      btn.setAttribute("aria-label", `เกรด ${meta.code} จำนวน ${meta.count} วิชา กดเพื่อดูความหมาย`);
      btn.innerHTML = `
        <span class="grade-tile-code">${escapeHtml(meta.code)}</span>
        ${meta.subLabel ? `<span class="grade-tile-sub">${escapeHtml(meta.subLabel)}</span>` : ""}
        <span class="grade-tile-count">${meta.count} วิชา</span>
      `;
      btn.addEventListener("click", () => openGradeModal(meta));
      grid.appendChild(btn);
    });
  }

  /* 4. Render Academic Years Accordion */
  function calendarIconSvg() {
    return `
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="4" width="20" height="18" rx="4" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
        <path d="M2 8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v2H2V8Z" fill="#ef4444"/>
        <circle cx="7" cy="6.5" r="1" fill="#ffffff"/>
        <circle cx="17" cy="6.5" r="1" fill="#ffffff"/>
        <text x="12" y="18.2" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" fill="#1e293b">17</text>
      </svg>
    `;
  }

  function chevronSvg() {
    return `
      <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    `;
  }

  function renderYears() {
    const container = document.getElementById("yearsList");
    container.innerHTML = "";

    data.academicYears.forEach((yearObj, idx) => {
      const card = document.createElement("article");
      card.className = "year-card";
      if (yearObj.defaultOpen) card.classList.add("is-open");

      const panelId = `year-panel-${idx}`;
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "year-toggle";
      toggleBtn.setAttribute("aria-expanded", String(Boolean(yearObj.defaultOpen)));
      toggleBtn.setAttribute("aria-controls", panelId);
      toggleBtn.innerHTML = `
        <span class="calendar-badge">${calendarIconSvg()}</span>
        <span class="year-info">
          <h3 class="year-title">ปีการศึกษา ${escapeHtml(yearObj.year)}</h3>
          <p class="year-sub">${yearObj.termsCount} ภาค · ${yearObj.coursesCount} วิชา</p>
        </span>
        <span class="year-cgpa-box">
          <span class="year-cgpa">${yearObj.cgpa.toFixed(2)}</span>
          <span class="year-cgpa-label">CGPA</span>
        </span>
        ${chevronSvg()}
      `;

      const panel = document.createElement("div");
      panel.className = "year-panel";
      panel.id = panelId;

      const panelInner = document.createElement("div");
      panelInner.className = "year-panel-inner";

      yearObj.terms.forEach((term) => {
        const section = document.createElement("div");
        section.className = "term-section";
        const gpa = computeTermGpa(term);
        const credits = computeTermCredits(term);
        const metaParts = [];

        if (term.courses.length > 0) {
          metaParts.push(`${term.courses.length} วิชา`);
        }
        if (credits > 0) {
          metaParts.push(`${credits} หน่วยกิต`);
        }
        metaParts.push(`CGPA ${term.cgpa.toFixed(2)}`);

        const gpaPillClass = gpa >= 3 ? "term-gpa-pill is-high" : "term-gpa-pill";
        section.innerHTML = `
          <div class="term-header">
            <div>
              <h4 class="term-title">${escapeHtml(term.title)}</h4>
              <p class="term-meta">${escapeHtml(metaParts.join(" · "))}</p>
            </div>
            <span class="${gpaPillClass}">GPA ${gpa.toFixed(2)}</span>
          </div>
        `;

        if (term.courses.length > 0) {
          const ul = document.createElement("ul");
          ul.className = "course-list";

          term.courses.forEach((course) => {
            const meta = data.gradeMeta[course.grade] || { tone: "tone-c" };
            const li = document.createElement("li");
            li.className = "course-item";

            const row = document.createElement("button");
            row.type = "button";
            row.className = "course-row";
            row.innerHTML = `
              <span class="course-text">
                <span class="course-code">${escapeHtml(course.code)}</span>
                <span class="course-name">${escapeHtml(course.name)} · ${course.credits} หน่วยกิต</span>
              </span>
              <span class="grade-chip ${meta.tone}">${escapeHtml(course.grade)}</span>
            `;
            row.addEventListener("click", () => openCourseModal(course, term));
            li.appendChild(row);
            ul.appendChild(li);
          });

          section.appendChild(ul);
        } else {
          const empty = document.createElement("div");
          empty.className = "term-empty";
          empty.innerHTML =
            "ยังไม่ได้เพิ่มรายละเอียดรายวิชาของภาคเรียนนี้<br>สามารถเพิ่มข้อมูลได้ในไฟล์ <code>data.js</code>";
          section.appendChild(empty);
        }

        panelInner.appendChild(section);
      });

      panel.appendChild(panelInner);
      card.appendChild(toggleBtn);
      card.appendChild(panel);
      container.appendChild(card);

      toggleBtn.addEventListener("click", () => {
        const isOpen = card.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  /* 5. Modal Dialog Helpers */
  function openModal({ titleHtml, bodyHtml }) {
    lastFocusedEl = document.activeElement;
    modalTitleGroup.innerHTML = titleHtml;
    modalBody.innerHTML = bodyHtml;
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function openGradeModal(meta) {
    const percent = ((meta.count / data.student.totalCourses) * 100).toFixed(1);
    const matchingCourses = getCoursesByGrade(meta.code);

    const coursesHtml =
      matchingCourses.length > 0
        ? `
          <p class="modal-list-title">รายวิชาที่ได้เกรด ${escapeHtml(meta.code)} (${matchingCourses.length} วิชาจากที่บันทึกไว้)</p>
          <ul class="modal-course-list">
            ${matchingCourses
              .map(
                (c) => `
                  <li class="modal-course-item">
                    <div>
                      <strong>${escapeHtml(c.code)}</strong>
                      <span>${escapeHtml(c.name)} · ${escapeHtml(c.termTitle)}</span>
                    </div>
                    <span class="grade-chip ${meta.tone}">${escapeHtml(c.grade)}</span>
                  </li>
                `
              )
              .join("")}
          </ul>
        `
        : `<p class="modal-note">ยังไม่มีรายละเอียดรายวิชาของเกรด ${escapeHtml(
            meta.code
          )} ที่บันทึกไว้ในไฟล์ <code>data.js</code></p>`;

    const meaningLabel = meta.english ? `${meta.meaning} (${meta.english})` : meta.meaning;

    openModal({
      titleHtml: `
        <span class="grade-chip ${meta.tone}">${escapeHtml(meta.code)}</span>
        <h3 id="modalTitle">${escapeHtml(meaningLabel)}</h3>
      `,
      bodyHtml: `
        <div class="modal-stats">
          <div class="modal-stat-box">
            <span class="modal-stat-value">${escapeHtml(meta.pointsText)}</span>
            <span class="modal-stat-label">ค่าระดับคะแนน</span>
          </div>
          <div class="modal-stat-box">
            <span class="modal-stat-value">${meta.count}</span>
            <span class="modal-stat-label">จำนวนวิชา</span>
          </div>
          <div class="modal-stat-box">
            <span class="modal-stat-value">${percent}%</span>
            <span class="modal-stat-label">สัดส่วนทั้งหมด</span>
          </div>
        </div>
        <p style="margin: 0;">${escapeHtml(meta.description)}</p>
        ${coursesHtml}
      `,
    });
  }

  function openCourseModal(course, term) {
    const meta = data.gradeMeta[course.grade] || {
      points: null,
      pointsText: "-",
      meaning: course.grade,
      description: "",
      tone: "tone-c",
    };

    const scoreSentence =
      meta.points !== null
        ? `ได้ค่าระดับคะแนน <strong>${escapeHtml(meta.pointsText)}</strong> · นำมาคิดเกรดเฉลี่ย (GPA)`
        : `<strong>ไม่นำมาคิดเกรดเฉลี่ย (GPA)</strong> · นับหน่วยกิตสะสมเมื่อสอบผ่าน`;

    openModal({
      titleHtml: `
        <div class="course-sheet-head">
          <span class="course-sheet-badge ${meta.tone}">${escapeHtml(course.grade)}</span>
          <div class="course-sheet-titles">
            <h3 id="modalTitle">เกรด ${escapeHtml(course.grade)} · ${escapeHtml(meta.meaning)}</h3>
            <p class="course-sheet-sub">${escapeHtml(course.code)} ${escapeHtml(course.name)}</p>
          </div>
        </div>
      `,
      bodyHtml: `
        <p class="course-sheet-desc">${scoreSentence}</p>
        <p class="modal-note" style="margin: 0 0 14px;">
          ${escapeHtml(term.title)} · ${course.credits} หน่วยกิต${
        meta.points !== null
          ? ` · แต้มคะแนนที่ได้รับ ${(meta.points * course.credits).toFixed(2)}`
          : ""
      }
        </p>
        <button type="button" class="modal-all-grades-btn" id="openAllGradesBtn">
          <span aria-hidden="true">📘</span>
          <span>ดูความหมายเกรดทั้งหมดของฉัน</span>
        </button>
      `,
    });

    const allGradesBtn = document.getElementById("openAllGradesBtn");
    if (allGradesBtn) {
      allGradesBtn.addEventListener("click", openAllGradesModal);
    }
  }

  function openAllGradesModal() {
    const rowsHtml = gradeOrder
      .map((code) => {
        const meta = data.gradeMeta[code];
        if (!meta) return "";
        const actualCount = getCoursesByGrade(code).length;
        return `
          <li class="grade-legend-row">
            <span class="grade-chip ${meta.tone}">${escapeHtml(meta.code)}</span>
            <div>
              <strong>${escapeHtml(meta.meaning)}${
          meta.english ? ` (${escapeHtml(meta.english)})` : ""
        }</strong>
              <span>${actualCount} วิชาในรายวิชาที่บันทึก</span>
            </div>
            <div class="grade-legend-points">
              ${escapeHtml(meta.pointsText)}
            </div>
          </li>
        `;
      })
      .join("");

    openModal({
      titleHtml: `
        <span aria-hidden="true" style="font-size: 1.25rem;">📘</span>
        <h3 id="modalTitle">ความหมายเกรดทั้งหมด</h3>
      `,
      bodyHtml: `
        <p style="margin: 0 0 12px; font-size: 0.86rem; color: var(--text-muted);">
          ค่าระดับคะแนนมาตรฐานที่ใช้คำนวณ GPA และ CGPA
        </p>
        <ul class="grade-legend-list">${rowsHtml}</ul>
      `,
    });
  }

  function openGradeSModal() {
    const meta = data.gradeMeta.S;
    openModal({
      titleHtml: `
        <span class="grade-chip tone-s">S</span>
        <h3 id="modalTitle">เกรด S คืออะไร?</h3>
      `,
      bodyHtml: `
        <p style="margin: 0 0 10px;">
          <strong>S (Satisfactory)</strong> หมายถึง <strong>สอบผ่าน</strong> สำหรับรายวิชาที่ใช้ระบบประเมินแบบ S/U (ผ่าน/ไม่ผ่าน)
        </p>
        <ul style="margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px;">
          <li>นับหน่วยกิตสะสมรวมเพื่อจบการศึกษา</li>
          <li><strong>ไม่นำไปคำนวณรวม</strong> ในค่าเฉลี่ย GPA และ CGPA</li>
          <li>ปัจจุบันคุณได้รับเกรด S ทั้งหมด <strong>${meta.count} วิชา</strong></li>
        </ul>
        <p class="modal-note">
          เกรดตรงข้ามคือ <strong>U (Unsatisfactory)</strong> ซึ่งหมายถึงไม่ผ่าน และต้องลงทะเบียนเรียนใหม่หากเป็นวิชาบังคับ
        </p>
      `,
    });
  }

  /* Bind Global Events */
  document.getElementById("gradeSInfoBtn").addEventListener("click", openGradeSModal);
  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (ev) => {
    if (ev.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !modalBackdrop.hidden) closeModal();
  });

  /* Init */
  renderSummary();
  renderChart();
  renderGradeGrid();
  renderYears();
})();
