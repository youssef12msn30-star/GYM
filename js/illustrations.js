/* Bespoke SVG Exercise Illustration Engine
   Generates an accurate, high-contrast movement + target muscle visual for EVERY exercise */

(function () {
  const ACCENT = "#CCFF00";
  const MINT = "#00E5A3";
  const BODY = "#2B3445";
  const BODY_STROKE = "#475569";
  const EQUIP = "#E2E8F0";
  const EQUIP_DARK = "#1E2532";

  let svgCounter = 0;

  function wrapSvg(inner, titleEn, poseLabel) {
    const uid = ++svgCounter;
    const patId = `gridPat-${uid}`;
    const glowId = `glowNeon-${uid}`;
    const resolvedInner = inner.replaceAll("url(#glowNeon)", `url(#${glowId})`);
    return `
      <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${titleEn}">
        <defs>
          <pattern id="${patId}" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
          </pattern>
          <filter id="${glowId}" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <rect width="320" height="200" fill="url(#${patId})"/>
        <line x1="20" y1="176" x2="300" y2="176" stroke="rgba(255,255,255,0.14)" stroke-width="2" stroke-linecap="round"/>
        ${resolvedInner}
        <text x="304" y="22" text-anchor="end" fill="rgba(255,255,255,0.45)" font-family="Barlow Condensed, sans-serif" font-size="11" letter-spacing="1.2">${poseLabel}</text>
      </svg>
    `;
  }

  function arrowUp(x, y1, y2) {
    return `
      <g stroke="${MINT}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
        <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke-dasharray="4 3"/>
        <polyline points="${x - 5},${y2 + 6} ${x},${y2} ${x + 5},${y2 + 6}"/>
      </g>
    `;
  }

  function arrowDown(x, y1, y2) {
    return `
      <g stroke="${MINT}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
        <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke-dasharray="4 3"/>
        <polyline points="${x - 5},${y2 - 6} ${x},${y2} ${x + 5},${y2 - 6}"/>
      </g>
    `;
  }

  function plate(x, y, w, h) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${ACCENT}" stroke="#0B0E14" stroke-width="1.5"/>`;
  }

  function sceneBench(angleDeg, isDumbbell, highlightZone) {
    const rad = (angleDeg * Math.PI) / 180;
    const isTricep = highlightZone === "triceps";
    const glowFill = isTricep ? ACCENT : ACCENT;
    return `
      <!-- Bench Frame -->
      <rect x="85" y="138" width="150" height="10" rx="4" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="105" y="148" width="8" height="28" fill="${BODY_STROKE}"/>
      <rect x="208" y="148" width="8" height="28" fill="${BODY_STROKE}"/>
      <!-- Angled Backrest if incline/decline -->
      <g transform="translate(155 138) rotate(${angleDeg})">
        <rect x="-62" y="-10" width="82" height="10" rx="4" fill="#364154"/>
        <!-- Lifter Torso -->
        <rect x="-48" y="-28" width="66" height="18" rx="8" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <!-- Head -->
        <circle cx="-60" cy="-20" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <!-- Highlighted Target -->
        ${
          isTricep
            ? `<rect x="-32" y="-58" width="12" height="28" rx="5" fill="${glowFill}" filter="url(#glowNeon)"/>`
            : `<ellipse cx="-26" cy="-22" rx="16" ry="7" fill="${glowFill}" filter="url(#glowNeon)"/>`
        }
        <!-- Pressing Arms & Bar/DB -->
        <g class="anim-part" style="--dx:0px; --dy:-9px;">
          <line x1="-26" y1="-26" x2="-26" y2="-76" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round"/>
          ${
            isDumbbell
              ? `${plate(-42, -88, 10, 22)}${plate(-20, -88, 10, 22)}<rect x="-35" y="-80" width="18" height="6" rx="2" fill="${EQUIP}"/>`
              : `<rect x="-66" y="-81" width="80" height="5" rx="2.5" fill="${EQUIP}"/>${plate(-68, -94, 9, 30)}${plate(7, -94, 9, 30)}`
          }
        </g>
      </g>
      <!-- Legs -->
      <path d="M174 132 L218 134 L228 174" stroke="${BODY}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      ${arrowUp(256, 120, 62)}
    `;
  }

  function sceneFly(isMachine) {
    if (isMachine) {
      return `
        <!-- Pec Deck Machine -->
        <rect x="148" y="42" width="24" height="134" rx="5" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="136" y="132" width="48" height="10" rx="4" fill="#364154"/>
        <circle cx="160" cy="64" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="144" y="78" width="32" height="52" rx="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <ellipse cx="160" cy="96" rx="13" ry="8" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:0px; --dy:0px;">
          <path d="M104 72 L104 114 L138 114" stroke="${EQUIP}" stroke-width="5" stroke-linecap="round"/>
          <path d="M216 72 L216 114 L182 114" stroke="${EQUIP}" stroke-width="5" stroke-linecap="round"/>
          <rect x="98" y="76" width="12" height="28" rx="4" fill="${ACCENT}"/>
          <rect x="210" y="76" width="12" height="28" rx="4" fill="${ACCENT}"/>
        </g>
        <path d="M106 60 Q160 44 214 60" stroke="${MINT}" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
      `;
    }
    return `
      <!-- Dumbbell Fly -->
      <rect x="85" y="136" width="150" height="10" rx="4" fill="#364154"/>
      <rect x="110" y="146" width="8" height="30" fill="${BODY_STROKE}"/>
      <rect x="202" y="146" width="8" height="30" fill="${BODY_STROKE}"/>
      <circle cx="96" cy="116" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="110" y="114" width="90" height="18" rx="8" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <ellipse cx="145" cy="116" rx="18" ry="6" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:-8px;">
        <path d="M142 114 Q112 72 86 64" stroke="${EQUIP}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M150 114 Q180 72 206 64" stroke="${EQUIP}" stroke-width="5" stroke-linecap="round" fill="none"/>
        ${plate(78, 54, 14, 18)}${plate(198, 54, 14, 18)}
      </g>
      <path d="M90 50 Q146 30 202 50" stroke="${MINT}" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>
    `;
  }

  function sceneCableCross(isLow, isRear) {
    const pulleyY = isLow ? 152 : 42;
    return `
      <!-- Twin Cable Towers -->
      <rect x="38" y="30" width="14" height="146" rx="3" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="268" y="30" width="14" height="146" rx="3" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <circle cx="52" cy="${pulleyY}" r="5" fill="${ACCENT}"/>
      <circle cx="268" cy="${pulleyY}" r="5" fill="${ACCENT}"/>
      <!-- Lifter -->
      <circle cx="160" cy="64" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="142" y="78" width="36" height="52" rx="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M148 130 L142 174 M172 130 L178 174" stroke="${BODY}" stroke-width="11" stroke-linecap="round"/>
      ${
        isRear
          ? `<circle cx="144" cy="86" r="8" fill="${ACCENT}" filter="url(#glowNeon)"/><circle cx="176" cy="86" r="8" fill="${ACCENT}" filter="url(#glowNeon)"/>`
          : `<ellipse cx="160" cy="94" rx="14" ry="8" fill="${ACCENT}" filter="url(#glowNeon)"/>`
      }
      <!-- Cables -->
      <g class="anim-part" style="--dx:0px; --dy:${isLow ? "-8px" : "8px"};">
        <line x1="52" y1="${pulleyY}" x2="122" y2="104" stroke="${EQUIP}" stroke-width="2" stroke-dasharray="4 2"/>
        <line x1="268" y1="${pulleyY}" x2="198" y2="104" stroke="${EQUIP}" stroke-width="2" stroke-dasharray="4 2"/>
        <line x1="142" y1="86" x2="122" y2="104" stroke="${BODY_STROKE}" stroke-width="6" stroke-linecap="round"/>
        <line x1="178" y1="86" x2="198" y2="104" stroke="${BODY_STROKE}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="122" cy="104" r="5" fill="${ACCENT}"/>
        <circle cx="198" cy="104" r="5" fill="${ACCENT}"/>
      </g>
    `;
  }

  function sceneDips() {
    return `
      <!-- Parallel Bars -->
      <rect x="96" y="96" width="128" height="7" rx="3.5" fill="${EQUIP}" />
      <rect x="108" y="103" width="8" height="73" fill="${BODY_STROKE}"/>
      <rect x="204" y="103" width="8" height="73" fill="${BODY_STROKE}"/>
      <g class="anim-part" style="--dx:0px; --dy:10px;">
        <circle cx="160" cy="48" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="145" y="62" width="30" height="46" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <ellipse cx="160" cy="78" rx="12" ry="7" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <path d="M148 108 L146 148 L156 156" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
        <path d="M172 108 L174 148 L164 156" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
        <line x1="142" y1="68" x2="128" y2="96" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round"/>
        <line x1="178" y1="68" x2="192" y2="96" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round"/>
      </g>
      ${arrowDown(256, 56, 114)}
    `;
  }

  function scenePushups() {
    return `
      <g class="anim-part" style="--dx:0px; --dy:8px;">
        <circle cx="222" cy="112" r="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <path d="M84 150 L210 120" stroke="${BODY}" stroke-width="16" stroke-linecap="round"/>
        <ellipse cx="192" cy="128" rx="13" ry="6" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <line x1="202" y1="126" x2="206" y2="174" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round"/>
      </g>
      ${arrowUp(260, 146, 98)}
    `;
  }

  function sceneDeadlift(isRdl) {
    return `
      <!-- Lifter Hip Hinge -->
      <path d="M126 174 L132 128 L166 84" stroke="${BODY}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="176" cy="72" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <!-- Highlighted Back/Hamstrings -->
      <line x1="138" y1="118" x2="162" y2="88" stroke="${ACCENT}" stroke-width="7" stroke-linecap="round" filter="url(#glowNeon)"/>
      <line x1="126" y1="134" x2="122" y2="164" stroke="${ACCENT}" stroke-width="6" stroke-linecap="round" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:-10px;">
        <line x1="162" y1="90" x2="168" y2="${isRdl ? 136 : 156}" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="118" y="${isRdl ? 134 : 152}" width="96" height="5" rx="2.5" fill="${EQUIP}"/>
        <circle cx="168" cy="${isRdl ? 136 : 154}" r="20" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="4"/>
      </g>
      ${arrowUp(248, 152, 82)}
    `;
  }

  function sceneRow(isCableSeated, isSingleDb) {
    if (isCableSeated) {
      return `
        <!-- Seated Cable Row -->
        <rect x="64" y="40" width="14" height="136" rx="3" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="128" y="138" width="96" height="10" rx="4" fill="#364154"/>
        <rect x="148" y="148" width="8" height="28" fill="${BODY_STROKE}"/>
        <rect x="198" y="148" width="8" height="28" fill="${BODY_STROKE}"/>
        <circle cx="192" cy="74" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="174" y="88" width="24" height="48" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <path d="M174 134 L126 146" stroke="${BODY}" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="186" cy="108" rx="8" ry="15" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:10px; --dy:0px;">
          <line x1="78" y1="110" x2="146" y2="110" stroke="${EQUIP}" stroke-width="2.5" stroke-dasharray="4 2"/>
          <line x1="184" y1="96" x2="146" y2="110" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round"/>
          <rect x="142" y="102" width="8" height="16" rx="3" fill="${ACCENT}"/>
        </g>
        ${arrowUp(246, 130, 88)}
      `;
    }
    if (isSingleDb) {
      return `
        <rect x="92" y="128" width="128" height="10" rx="4" fill="#364154"/>
        <rect x="110" y="138" width="8" height="38" fill="${BODY_STROKE}"/>
        <rect x="194" y="138" width="8" height="38" fill="${BODY_STROKE}"/>
        <path d="M114 126 L124 88 L190 88" stroke="${BODY}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="204" cy="84" r="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <ellipse cx="164" cy="90" rx="18" ry="7" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <line x1="186" y1="92" x2="186" y2="128" stroke="${BODY_STROKE}" stroke-width="6" stroke-linecap="round"/>
        <g class="anim-part" style="--dx:0px; --dy:-10px;">
          <line x1="156" y1="92" x2="156" y2="144" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
          ${plate(140, 142, 32, 12)}
        </g>
        ${arrowUp(248, 146, 94)}
      `;
    }
    return `
      <!-- Bent-Over Barbell Row -->
      <path d="M132 174 L138 126 L186 92" stroke="${BODY}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="198" cy="84" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <line x1="146" y1="120" x2="180" y2="96" stroke="${ACCENT}" stroke-width="8" stroke-linecap="round" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:-12px;">
        <line x1="178" y1="98" x2="178" y2="146" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="136" y="144" width="86" height="5" rx="2.5" fill="${EQUIP}"/>
        <circle cx="178" cy="146" r="16" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="4"/>
      </g>
      ${arrowUp(248, 148, 94)}
    `;
  }

  function sceneLatPulldown(isFacePull) {
    if (isFacePull) {
      return `
        <rect x="52" y="34" width="14" height="142" rx="3" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <circle cx="66" cy="76" r="5" fill="${ACCENT}"/>
        <circle cx="182" cy="64" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="168" y="78" width="28" height="52" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <path d="M174 130 L162 174 M190 130 L204 174" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
        <circle cx="172" cy="86" r="8" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:10px; --dy:0px;">
          <line x1="66" y1="76" x2="132" y2="76" stroke="${EQUIP}" stroke-width="2.5" stroke-dasharray="4 2"/>
          <line x1="172" y1="84" x2="132" y2="76" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="132" cy="76" r="5" fill="${ACCENT}"/>
        </g>
      `;
    }
    return `
      <!-- Lat Pulldown Tower -->
      <rect x="148" y="26" width="24" height="150" rx="4" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <line x1="120" y1="28" x2="200" y2="28" stroke="${EQUIP}" stroke-width="4"/>
      <rect x="134" y="132" width="52" height="10" rx="4" fill="#364154"/>
      <circle cx="160" cy="76" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="142" y="90" width="36" height="44" rx="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M144 96 L150 124 L170 124 L176 96 Z" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:12px;">
        <line x1="160" y1="28" x2="160" y2="52" stroke="${EQUIP}" stroke-width="2" stroke-dasharray="3 2"/>
        <rect x="108" y="50" width="104" height="5" rx="2.5" fill="${ACCENT}"/>
        <line x1="142" y1="92" x2="118" y2="54" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="178" y1="92" x2="202" y2="54" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
      </g>
      ${arrowDown(250, 48, 102)}
    `;
  }

  function scenePullup(isAbs) {
    return `
      <!-- Pull-up Bar -->
      <line x1="80" y1="36" x2="240" y2="36" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round"/>
      <rect x="86" y="36" width="8" height="140" fill="${BODY_STROKE}"/>
      <rect x="226" y="36" width="8" height="140" fill="${BODY_STROKE}"/>
      <g class="anim-part" style="--dx:0px; --dy:${isAbs ? "0px" : "-10px"};">
        <line x1="140" y1="38" x2="146" y2="76" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="180" y1="38" x2="174" y2="76" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="160" cy="64" r="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="145" y="76" width="30" height="46" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        ${
          isAbs
            ? `<rect x="150" y="96" width="20" height="22" rx="4" fill="${ACCENT}" filter="url(#glowNeon)"/><path d="M152 122 L116 116 M168 122 L120 122" stroke="${BODY}" stroke-width="9" stroke-linecap="round"/>`
            : `<path d="M146 80 L152 110 L168 110 L174 80 Z" fill="${ACCENT}" filter="url(#glowNeon)"/><path d="M152 122 L150 162 M168 122 L170 162" stroke="${BODY}" stroke-width="9" stroke-linecap="round"/>`
        }
      </g>
      ${arrowUp(258, 118, 60)}
    `;
  }

  function sceneOHP(isDumbbell) {
    return `
      <circle cx="160" cy="72" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="142" y="86" width="36" height="50" rx="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M150 136 L146 174 M170 136 L174 174" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="140" cy="92" r="9" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <circle cx="180" cy="92" r="9" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:-10px;">
        <line x1="138" y1="90" x2="128" y2="48" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="182" y1="90" x2="192" y2="48" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        ${
          isDumbbell
            ? `${plate(114, 42, 26, 10)}${plate(180, 42, 26, 10)}`
            : `<rect x="104" y="45" width="112" height="5" rx="2.5" fill="${EQUIP}"/>${plate(102, 34, 10, 26)}${plate(208, 34, 10, 26)}`
        }
      </g>
      ${arrowUp(250, 90, 36)}
    `;
  }

  function sceneLateral() {
    return `
      <circle cx="160" cy="60" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="142" y="74" width="36" height="54" rx="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M150 128 L146 174 M170 128 L174 174" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="139" cy="82" r="9" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <circle cx="181" cy="82" r="9" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:-12px;">
        <line x1="138" y1="84" x2="88" y2="86" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="182" y1="84" x2="232" y2="86" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        ${plate(78, 76, 12, 20)}${plate(230, 76, 12, 20)}
      </g>
      <path d="M96 122 Q78 100 84 74" stroke="${MINT}" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>
      <path d="M224 122 Q242 100 236 74" stroke="${MINT}" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>
    `;
  }

  function sceneBiceps(variant) {
    if (variant === "preacher") {
      return `
        <rect x="106" y="138" width="90" height="8" rx="4" fill="#364154"/>
        <rect x="144" y="96" width="12" height="48" rx="4" transform="rotate(24 144 96)" fill="${ACCENT}" fill-opacity="0.28" stroke="${ACCENT}" stroke-width="1.5"/>
        <circle cx="176" cy="68" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="158" y="82" width="26" height="54" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <ellipse cx="144" cy="100" rx="8" ry="12" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:0px; --dy:-10px;">
          <line x1="140" y1="112" x2="110" y2="88" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
          ${plate(98, 76, 18, 18)}
        </g>
        <path d="M104 118 Q94 94 112 76" stroke="${MINT}" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>
      `;
    }
    return `
      <circle cx="152" cy="58" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="138" y="72" width="28" height="54" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M146 126 L142 174 M160 126 L166 174" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
      <line x1="162" y1="80" x2="162" y2="112" stroke="${BODY_STROKE}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="164" cy="96" rx="7" ry="12" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:-10px;">
        <line x1="162" y1="112" x2="196" y2="86" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        ${plate(190, 74, 18, 20)}
      </g>
      <path d="M196 120 Q210 98 194 76" stroke="${MINT}" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>
    `;
  }

  function sceneTriceps(isOverhead) {
    if (isOverhead) {
      return `
        <circle cx="156" cy="70" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <rect x="142" y="84" width="28" height="52" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <path d="M148 136 L144 174 M164 136 L168 174" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
        <line x1="154" y1="86" x2="152" y2="48" stroke="${ACCENT}" stroke-width="7" stroke-linecap="round" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:0px; --dy:-10px;">
          <line x1="152" y1="48" x2="178" y2="54" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
          ${plate(174, 42, 16, 20)}
        </g>
        ${arrowUp(232, 82, 34)}
      `;
    }
    return `
      <!-- Cable Pushdown -->
      <rect x="92" y="30" width="14" height="146" rx="3" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <line x1="106" y1="34" x2="150" y2="34" stroke="${EQUIP}" stroke-width="4"/>
      <circle cx="178" cy="60" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="164" y="74" width="28" height="54" rx="9" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M170 128 L166 174 M186 128 L192 174" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="164" cy="96" rx="7" ry="12" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:10px;">
        <line x1="146" y1="34" x2="146" y2="108" stroke="${EQUIP}" stroke-width="2" stroke-dasharray="4 2"/>
        <line x1="164" y1="106" x2="142" y2="118" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="134" y="114" width="18" height="7" rx="3" fill="${ACCENT}"/>
      </g>
      ${arrowDown(232, 92, 144)}
    `;
  }

  function sceneSquat(isFront) {
    return `
      <rect x="86" y="34" width="10" height="142" fill="${BODY_STROKE}"/>
      <rect x="78" y="34" width="26" height="6" fill="${EQUIP}"/>
      <g class="anim-part" style="--dx:0px; --dy:10px;">
        <circle cx="164" cy="58" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <path d="M156 70 L144 116 L176 138 L164 174" stroke="${BODY}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="146" y1="118" x2="174" y2="136" stroke="${ACCENT}" stroke-width="8" stroke-linecap="round" filter="url(#glowNeon)"/>
        <rect x="122" y="${isFront ? 72 : 66}" width="76" height="5" rx="2.5" fill="${EQUIP}"/>
        <circle cx="${isFront ? 172 : 150}" cy="${isFront ? 74 : 68}" r="16" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="4"/>
      </g>
      ${arrowDown(242, 62, 126)}
    `;
  }

  function sceneLegPress() {
    return `
      <!-- 45 Degree Leg Press -->
      <line x1="88" y1="164" x2="230" y2="74" stroke="${BODY_STROKE}" stroke-width="8" stroke-linecap="round"/>
      <rect x="78" y="138" width="54" height="12" rx="5" fill="#364154" transform="rotate(-30 78 138)"/>
      <circle cx="88" cy="116" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M98 134 L144 134 L182 94" stroke="${BODY}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="144" y1="132" x2="178" y2="96" stroke="${ACCENT}" stroke-width="8" stroke-linecap="round" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:10px; --dy:-8px;">
        <rect x="176" y="64" width="14" height="52" rx="4" transform="rotate(-30 176 64)" fill="${ACCENT}"/>
        <circle cx="204" cy="72" r="16" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="3.5"/>
      </g>
    `;
  }

  function sceneLunge() {
    return `
      <circle cx="158" cy="52" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="146" y="66" width="24" height="46" rx="8" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M158 112 L198 124 L198 174" stroke="${BODY}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M152 112 L114 148 L96 174" stroke="${BODY}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="162" y1="114" x2="196" y2="124" stroke="${ACCENT}" stroke-width="7" stroke-linecap="round" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:8px;">
        <line x1="148" y1="74" x2="144" y2="112" stroke="${EQUIP}" stroke-width="5" stroke-linecap="round"/>
        ${plate(134, 110, 20, 12)}
      </g>
      ${arrowDown(244, 72, 134)}
    `;
  }

  function sceneLegMachine(isCurl) {
    return `
      <rect x="108" y="128" width="94" height="12" rx="5" fill="#364154"/>
      <rect x="122" y="140" width="8" height="36" fill="${BODY_STROKE}"/>
      <rect x="184" y="140" width="8" height="36" fill="${BODY_STROKE}"/>
      ${
        isCurl
          ? `<circle cx="116" cy="110" r="10" fill="${BODY}"/><path d="M126 120 L182 124 L208 82" stroke="${BODY}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><line x1="148" y1="118" x2="180" y2="120" stroke="${ACCENT}" stroke-width="7" stroke-linecap="round" filter="url(#glowNeon)"/>`
          : `<circle cx="122" cy="70" r="11" fill="${BODY}"/><rect x="114" y="84" width="24" height="44" rx="8" fill="${BODY}"/><path d="M134 126 L180 126 L218 118" stroke="${BODY}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><line x1="140" y1="124" x2="178" y2="124" stroke="${ACCENT}" stroke-width="7" stroke-linecap="round" filter="url(#glowNeon)"/>`
      }
      <circle cx="206" cy="${isCurl ? 90 : 122}" r="9" fill="${ACCENT}"/>
    `;
  }

  function sceneHipThrust() {
    return `
      <rect x="74" y="126" width="54" height="50" rx="6" fill="#364154" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <circle cx="106" cy="98" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <g class="anim-part" style="--dx:0px; --dy:-10px;">
        <path d="M114 114 L168 114 L196 174" stroke="${BODY}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="164" cy="116" rx="14" ry="9" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <circle cx="164" cy="108" r="18" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="4"/>
      </g>
      ${arrowUp(244, 146, 88)}
    `;
  }

  function sceneCalves() {
    return `
      <rect x="132" y="162" width="56" height="14" rx="3" fill="#364154"/>
      <circle cx="160" cy="46" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="148" y="60" width="24" height="48" rx="8" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <g class="anim-part" style="--dx:0px; --dy:-8px;">
        <path d="M154 108 L154 162 M168 108 L168 162" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="154" cy="144" rx="6" ry="12" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <ellipse cx="168" cy="144" rx="6" ry="12" fill="${ACCENT}" filter="url(#glowNeon)"/>
      </g>
      ${arrowUp(230, 152, 108)}
    `;
  }

  function sceneCore(variant) {
    if (variant === "plank") {
      return `
        <circle cx="222" cy="126" r="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <path d="M84 156 L210 134" stroke="${BODY}" stroke-width="15" stroke-linecap="round"/>
        <ellipse cx="152" cy="146" rx="22" ry="6" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <path d="M206 138 L210 172 L226 172" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }
    if (variant === "wheel") {
      return `
        <path d="M96 172 L122 146 L192 126" stroke="${BODY}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="204" cy="118" r="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <ellipse cx="158" cy="138" rx="18" ry="6" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:16px; --dy:0px;">
          <line x1="186" y1="128" x2="224" y2="162" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="226" cy="162" r="14" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="4"/>
        </g>
      `;
    }
    return `
      <!-- Cable Crunch / Core -->
      <rect x="64" y="34" width="14" height="142" rx="3" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <path d="M188 172 L152 172 L152 132" stroke="${BODY}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="anim-part" style="--dx:-6px; --dy:10px;">
        <path d="M152 134 Q148 96 124 88" stroke="${BODY}" stroke-width="14" stroke-linecap="round"/>
        <circle cx="114" cy="84" r="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
        <ellipse cx="144" cy="112" rx="7" ry="12" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <line x1="78" y1="42" x2="124" y2="86" stroke="${EQUIP}" stroke-width="2" stroke-dasharray="4 2"/>
      </g>
    `;
  }

  function sceneCardio(id) {
    if (id.includes("kb")) {
      return `
        <path d="M136 174 L144 128 L168 88" stroke="${BODY}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="176" cy="74" r="11" fill="${BODY}"/>
        <line x1="158" y1="98" x2="152" y2="126" stroke="${ACCENT}" stroke-width="7" stroke-linecap="round" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:18px; --dy:-18px;">
          <line x1="168" y1="92" x2="210" y2="112" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="218" cy="118" r="13" fill="${ACCENT}"/>
        </g>
      `;
    }
    if (id.includes("ropes")) {
      return `
        <circle cx="96" cy="78" r="10" fill="${BODY}"/>
        <path d="M84 174 L92 132 L100 92" stroke="${BODY}" stroke-width="13" stroke-linecap="round"/>
        <circle cx="98" cy="96" r="8" fill="${ACCENT}" filter="url(#glowNeon)"/>
        <g class="anim-part" style="--dx:0px; --dy:-8px;">
          <path d="M114 114 Q146 72 178 122 T242 122 T290 144" stroke="${ACCENT}" stroke-width="4.5" stroke-linecap="round" fill="none"/>
          <path d="M114 124 Q146 164 178 114 T242 136 T290 148" stroke="${MINT}" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.7"/>
        </g>
      `;
    }
    if (id.includes("rowing")) {
      return `
        <rect x="64" y="150" width="192" height="10" rx="4" fill="${EQUIP_DARK}" stroke="${BODY_STROKE}"/>
        <circle cx="92" cy="134" r="24" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="3.5"/>
        <circle cx="182" cy="84" r="10" fill="${BODY}"/>
        <path d="M180 96 L166 138 L124 146" stroke="${BODY}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="anim-part" style="--dx:12px; --dy:0px;">
          <line x1="108" y1="120" x2="152" y2="114" stroke="${EQUIP}" stroke-width="2.5"/>
          <line x1="176" y1="102" x2="152" y2="114" stroke="${EQUIP}" stroke-width="5.5" stroke-linecap="round"/>
          <rect x="148" y="106" width="6" height="16" fill="${ACCENT}"/>
        </g>
      `;
    }
    if (id.includes("airbike")) {
      return `
        <circle cx="116" cy="126" r="32" fill="${EQUIP_DARK}" stroke="${ACCENT}" stroke-width="3.5"/>
        <line x1="116" y1="94" x2="116" y2="158" stroke="rgba(204,255,0,0.3)" stroke-width="2"/>
        <line x1="84" y1="126" x2="148" y2="126" stroke="rgba(204,255,0,0.3)" stroke-width="2"/>
        <path d="M148 136 L194 136 L194 172" stroke="${BODY_STROKE}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="186" cy="64" r="10" fill="${BODY}"/>
        <path d="M186 76 L186 122 L152 152" stroke="${BODY}" stroke-width="11" stroke-linecap="round"/>
        <line x1="184" y1="84" x2="138" y2="86" stroke="${EQUIP}" stroke-width="5" stroke-linecap="round"/>
      `;
    }
    if (id.includes("box")) {
      return `
        <rect x="184" y="114" width="68" height="62" rx="5" fill="#364154" stroke="${ACCENT}" stroke-width="2"/>
        <g class="anim-part" style="--dx:22px; --dy:-22px;">
          <circle cx="118" cy="68" r="10" fill="${BODY}"/>
          <path d="M116 80 L114 118 L138 144" stroke="${BODY}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="114" y1="118" x2="134" y2="142" stroke="${ACCENT}" stroke-width="7" stroke-linecap="round" filter="url(#glowNeon)"/>
        </g>
        <path d="M120 158 Q168 92 214 106" stroke="${MINT}" stroke-width="2.2" stroke-dasharray="4 3" fill="none"/>
      `;
    }
    // Generic dynamic athletic conditioning / jump rope / burpees / sled / clean
    return `
      <circle cx="160" cy="54" r="11" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <rect x="144" y="68" width="32" height="50" rx="10" fill="${BODY}" stroke="${BODY_STROKE}" stroke-width="1.5"/>
      <ellipse cx="160" cy="92" rx="12" ry="18" fill="${ACCENT}" filter="url(#glowNeon)"/>
      <g class="anim-part" style="--dx:0px; --dy:-10px;">
        <path d="M144 76 L112 52 M176 76 L208 52" stroke="${EQUIP}" stroke-width="6" stroke-linecap="round"/>
        <path d="M150 118 L134 166 M170 118 L186 166" stroke="${BODY}" stroke-width="10" stroke-linecap="round"/>
      </g>
      <circle cx="160" cy="112" r="64" stroke="${MINT}" stroke-opacity="0.3" stroke-width="2" stroke-dasharray="6 6"/>
    `;
  }

  window.getExerciseIllustration = function (ex) {
    const id = ex.id;
    const eq = ex.equipment;
    const mg = ex.muscleGroup;

    // 1. Specific match by exercise ID / pattern
    if (id.includes("inc-bb") || id.includes("inc-db")) {
      return wrapSvg(sceneBench(-26, eq === "dumbbell", "chest"), ex.nameEn, "INCLINE PRESS");
    }
    if (id.includes("dec-bb")) {
      return wrapSvg(sceneBench(18, false, "chest"), ex.nameEn, "DECLINE PRESS");
    }
    if (id.includes("flat-bb") || id.includes("flat-db") || id.includes("machine-press") || id === "chest-svend") {
      return wrapSvg(sceneBench(0, eq === "dumbbell", "chest"), ex.nameEn, "CHEST PRESS");
    }
    if (id === "tri-close-bench" || id === "tri-skull") {
      return wrapSvg(sceneBench(0, false, "triceps"), ex.nameEn, "TRICEPS PRESS");
    }
    if (id.includes("pec-deck") || id === "sh-pec-rear") {
      return wrapSvg(sceneFly(true), ex.nameEn, "MACHINE FLY");
    }
    if (id.includes("db-fly")) {
      return wrapSvg(sceneFly(false), ex.nameEn, "DUMBBELL FLY");
    }
    if (id.includes("cable-high") || id.includes("cable-press")) {
      return wrapSvg(sceneCableCross(false, false), ex.nameEn, "CABLE CROSSOVER");
    }
    if (id.includes("cable-low")) {
      return wrapSvg(sceneCableCross(true, false), ex.nameEn, "LOW-HIGH FLY");
    }
    if (id === "sh-rear-cable") {
      return wrapSvg(sceneCableCross(false, true), ex.nameEn, "REAR DELT CABLE");
    }
    if (id.includes("dips") || id === "tri-dip-machine") {
      return wrapSvg(sceneDips(), ex.nameEn, "DIPS");
    }
    if (id.includes("pushups")) {
      return wrapSvg(scenePushups(), ex.nameEn, "PUSH-UP");
    }
    if (id.includes("deadlift") || id.includes("rdl") || id.includes("hyperext")) {
      return wrapSvg(sceneDeadlift(id.includes("rdl")), ex.nameEn, "HIP HINGE");
    }
    if (id.includes("cable-row")) {
      return wrapSvg(sceneRow(true, false), ex.nameEn, "CABLE ROW");
    }
    if (id.includes("db-row") || id.includes("meadows")) {
      return wrapSvg(sceneRow(false, true), ex.nameEn, "ONE-ARM ROW");
    }
    if (id.includes("bb-row") || id.includes("pendlay") || id.includes("tbar")) {
      return wrapSvg(sceneRow(false, false), ex.nameEn, "BARBELL ROW");
    }
    if (id.includes("face-pull")) {
      return wrapSvg(sceneLatPulldown(true), ex.nameEn, "FACE PULL");
    }
    if (id.startsWith("back-lat-") || id.includes("straight-arm")) {
      return wrapSvg(sceneLatPulldown(false), ex.nameEn, "LAT PULLDOWN");
    }
    if (id.includes("pullups") || id.includes("muscle-up") || id === "cardio-calisthenics-mu") {
      return wrapSvg(scenePullup(false), ex.nameEn, "PULL-UP");
    }
    if (id === "abs-hanging-leg") {
      return wrapSvg(scenePullup(true), ex.nameEn, "HANGING RAISE");
    }
    if (id.includes("ohp") || id.includes("db-press") || id.includes("arnold") || id.includes("hspu")) {
      return wrapSvg(sceneOHP(eq === "dumbbell"), ex.nameEn, "OVERHEAD PRESS");
    }
    if (id.startsWith("sh-lat-") || id.includes("lateral") || id.includes("front-raise") || id.includes("rear-db") || id.includes("upright") || id.includes("shrugs")) {
      return wrapSvg(sceneLateral(), ex.nameEn, "SHOULDER RAISE");
    }
    if (id.includes("preacher") || id.includes("spider")) {
      return wrapSvg(sceneBiceps("preacher"), ex.nameEn, "ISOLATION CURL");
    }
    if (mg === "biceps" || mg === "forearms") {
      return wrapSvg(sceneBiceps("stand"), ex.nameEn, "ARM CURL");
    }
    if (id.includes("oh-db") || id.includes("oh-cable")) {
      return wrapSvg(sceneTriceps(true), ex.nameEn, "OVERHEAD TRICEPS");
    }
    if (mg === "triceps") {
      return wrapSvg(sceneTriceps(false), ex.nameEn, "TRICEPS EXT");
    }
    if (id.includes("leg-press") || id.includes("hack-squat")) {
      return wrapSvg(sceneLegPress(), ex.nameEn, "LEG PRESS");
    }
    if (id.includes("bulgarian") || id.includes("lunges") || id.includes("stepup")) {
      return wrapSvg(sceneLunge(), ex.nameEn, "SPLIT / LUNGE");
    }
    if (id.includes("leg-ext")) {
      return wrapSvg(sceneLegMachine(false), ex.nameEn, "LEG EXTENSION");
    }
    if (id.includes("curl") && mg === "hamstrings") {
      return wrapSvg(sceneLegMachine(true), ex.nameEn, "LEG CURL");
    }
    if (mg === "quads" || id === "glute-sumo" || id === "ham-nordic") {
      return wrapSvg(sceneSquat(id.includes("front")), ex.nameEn, "SQUAT");
    }
    if (mg === "glutes") {
      return wrapSvg(sceneHipThrust(), ex.nameEn, "GLUTE THRUST");
    }
    if (mg === "calves") {
      return wrapSvg(sceneCalves(), ex.nameEn, "CALF RAISE");
    }
    if (id === "abs-plank") {
      return wrapSvg(sceneCore("plank"), ex.nameEn, "CORE PLANK");
    }
    if (id === "abs-wheel") {
      return wrapSvg(sceneCore("wheel"), ex.nameEn, "AB WHEEL");
    }
    if (mg === "abs") {
      return wrapSvg(sceneCore("crunch"), ex.nameEn, "CORE CRUNCH");
    }
    return wrapSvg(sceneCardio(id), ex.nameEn, "CONDITIONING");
  };
})();
