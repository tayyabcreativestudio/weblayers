/* ==========================================================================
   PROJECT APEX — Reusable Exercise Media Component
   Real Offline Bundled MP4 Videos + Animated Biomechanical SVG Fallback
   + Target Muscle Map (100% Offline, Zero External Links)
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.ExerciseDemo = (function () {
  function resolveVideoSrc(exercise, customVideos) {
    if (!exercise) return null;
    if (customVideos && customVideos[exercise.id]) return customVideos[exercise.id];
    if (window.APEX.EMBEDDED_VIDEOS && exercise.videoSrc && window.APEX.EMBEDDED_VIDEOS[exercise.videoSrc]) {
      return window.APEX.EMBEDDED_VIDEOS[exercise.videoSrc];
    }
    return exercise.videoSrc || null;
  }

  function renderStage(exercise, opts = {}) {
    const active = opts.active !== false;
    const mode = opts.demoMode || 'video';
    const videoSrc = resolveVideoSrc(exercise, opts.customVideos);
    const hasVideo = !!videoSrc;
    const showVideo = hasVideo && mode !== 'svg';

    const dur = exercise && exercise.cadence
      ? Math.max(2.4, (exercise.cadence.eccentric || 2.5) + (exercise.cadence.pause || 0.5) + (exercise.cadence.concentric || 1.5))
      : 4.0;
    const type = (exercise && exercise.demoType) || 'benchPress';
    const animState = active ? '' : 'opacity:0.9;';

    const svgInner = getMovementSVG(type, dur.toFixed(1));
    const tempoLabel = exercise && exercise.cadence
      ? (exercise.isTimed ? 'STEADY HOLD · CALM BREATH' : `${exercise.cadence.eccentric}s LOWER · ${exercise.cadence.pause}s PAUSE · ${exercise.cadence.concentric}s LIFT`)
      : 'CONTROLLED TEMPO';

    if (showVideo) {
      return `
        <div class="demo-stage" style="${animState}background:#090A0D;" role="region" aria-label="${exercise ? exercise.name : 'Exercise'} offline video demonstration">
          <video
            src="${videoSrc}"
            autoplay
            loop
            muted
            playsinline
            preload="metadata"
            style="width:100%;height:100%;object-fit:contain;background:#09090B;display:block;"
            onerror="this.style.display='none'; if(this.nextElementSibling){this.nextElementSibling.style.display='block';}"
          ></video>
          <svg viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg" style="display:none;width:100%;height:100%;">
            <line x1="28" y1="186" x2="332" y2="186" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="4 6"/>
            ${svgInner}
          </svg>
          <div style="position:absolute;top:10px;left:10px;display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(9,10,13,0.74);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.14);font-size:10px;font-weight:700;letter-spacing:0.07em;color:#F5F5F7;">
            <span style="width:6px;height:6px;border-radius:50%;background:var(--accent);display:inline-block;"></span>
            OFFLINE VIDEO
          </div>
          <button
            type="button"
            data-action="toggle-demo-mode"
            style="position:absolute;top:10px;right:10px;padding:5px 10px;border-radius:999px;background:rgba(9,10,13,0.78);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.18);font-size:10.5px;font-weight:700;color:#F5F5F7;cursor:pointer;"
            aria-label="Switch to animated form guide"
          >Form Guide</button>
          <div style="position:absolute;bottom:8px;right:10px;padding:3px 8px;border-radius:8px;background:rgba(9,10,13,0.72);font-size:9.5px;font-weight:650;letter-spacing:0.05em;color:#D1D5DB;">
            ${tempoLabel}
          </div>
        </div>
      `;
    }

    return `
      <div class="demo-stage" style="${animState}" role="img" aria-label="${exercise ? exercise.name : 'Exercise'} movement demonstration">
        <svg viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="apexGlow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32"/>
              <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.04"/>
            </linearGradient>
          </defs>
          <line x1="28" y1="186" x2="332" y2="186" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="4 6"/>
          <circle cx="180" cy="108" r="74" fill="url(#apexGlow)" opacity="0.45"/>
          ${svgInner}
          <rect x="14" y="14" width="112" height="22" rx="11" fill="var(--bg-card)" fill-opacity="0.86" stroke="var(--border-subtle)"/>
          <circle cx="26" cy="25" r="3.5" fill="var(--accent)">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite"/>
          </circle>
          <text x="36" y="29" fill="var(--text-primary)" font-size="9.5" font-weight="700" letter-spacing="0.08em">FORM GUIDE</text>
          <text x="344" y="206" text-anchor="end" fill="var(--text-secondary)" font-size="9" font-weight="650" letter-spacing="0.06em">${tempoLabel}</text>
        </svg>
        ${hasVideo ? `
          <button
            type="button"
            data-action="toggle-demo-mode"
            style="position:absolute;top:10px;right:10px;padding:5px 10px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-size:10.5px;font-weight:750;cursor:pointer;"
            aria-label="Switch to real offline video"
          >Real Video</button>
        ` : ''}
      </div>
    `;
  }

  function getMovementSVG(type, dur) {
    const strokeBody = 'var(--text-primary)';
    const strokeEquip = 'var(--text-secondary)';
    const accent = 'var(--accent)';

    if (type === 'benchPress' || type === 'inclinePress') {
      const incline = type === 'inclinePress';
      const benchPath = incline
        ? '<path d="M96 156 L178 156 L222 104" stroke="' + strokeEquip + '" stroke-width="7" stroke-linecap="round" fill="none"/><line x1="112" y1="156" x2="112" y2="184" stroke="' + strokeEquip + '" stroke-width="5"/><line x1="184" y1="150" x2="184" y2="184" stroke="' + strokeEquip + '" stroke-width="5"/>'
        : '<line x1="92" y1="148" x2="254" y2="148" stroke="' + strokeEquip + '" stroke-width="7" stroke-linecap="round"/><line x1="114" y1="148" x2="114" y2="184" stroke="' + strokeEquip + '" stroke-width="5"/><line x1="232" y1="148" x2="232" y2="184" stroke="' + strokeEquip + '" stroke-width="5"/>';
      const body = incline
        ? '<circle cx="212" cy="86" r="11" fill="' + strokeBody + '"/><path d="M204 98 L168 142 L118 142 L104 182" stroke="' + strokeBody + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
        : '<circle cx="236" cy="134" r="11" fill="' + strokeBody + '"/><path d="M222 136 L146 136 L112 146 L104 182" stroke="' + strokeBody + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
      const barY1 = incline ? 46 : 64;
      const barY2 = incline ? 96 : 118;
      const barX = incline ? 186 : 196;
      return `
        ${benchPath}
        ${body}
        <g>
          <path d="M${barX} ${incline ? 112 : 134} L${barX - 10} ${barY1 + 26} L${barX} ${barY1}" stroke="${accent}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <animate attributeName="d" values="M${barX} ${incline ? 112 : 134} L${barX - 6} ${barY1 + 24} L${barX} ${barY1};M${barX} ${incline ? 112 : 134} L${barX - 24} ${barY2 + 12} L${barX} ${barY2};M${barX} ${incline ? 112 : 134} L${barX - 6} ${barY1 + 24} L${barX} ${barY1}" dur="${dur}s" repeatCount="indefinite"/>
          </path>
          <g>
            <line x1="${barX - 24}" y1="${barY1}" x2="${barX + 24}" y2="${barY1}" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
            <rect x="${barX - 30}" y="${barY1 - 14}" width="8" height="28" rx="3" fill="${accent}"/>
            <rect x="${barX + 22}" y="${barY1 - 14}" width="8" height="28" rx="3" fill="${accent}"/>
            <animateTransform attributeName="transform" type="translate" values="0 0; 0 ${barY2 - barY1}; 0 0" dur="${dur}s" repeatCount="indefinite"/>
          </g>
        </g>
      `;
    }

    if (type === 'squat') {
      return `
        <line x1="126" y1="42" x2="126" y2="186" stroke="${strokeEquip}" stroke-width="3" opacity="0.4"/>
        <g>
          <circle cx="184" cy="54" r="11" fill="${strokeBody}">
            <animate attributeName="cy" values="54;102;54" dur="${dur}s" repeatCount="indefinite"/>
            <animate attributeName="cx" values="184;196;184" dur="${dur}s" repeatCount="indefinite"/>
          </circle>
          <g>
            <circle cx="178" cy="68" r="13" fill="none" stroke="${accent}" stroke-width="4"/>
            <circle cx="178" cy="68" r="4" fill="${accent}"/>
            <animateTransform attributeName="transform" type="translate" values="0 0; 12 48; 0 0" dur="${dur}s" repeatCount="indefinite"/>
          </g>
          <path d="M180 68 L174 116" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round">
            <animate attributeName="d" values="M180 68 L174 116;M192 116 L160 144;M180 68 L174 116" dur="${dur}s" repeatCount="indefinite"/>
          </path>
          <path d="M174 116 L180 152 L174 184" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <animate attributeName="d" values="M174 116 L180 152 L174 184;M160 144 L204 148 L178 184;M174 116 L180 152 L174 184" dur="${dur}s" repeatCount="indefinite"/>
          </path>
        </g>
      `;
    }

    if (type === 'rdl' || type === 'backExt') {
      return `
        <circle cx="192" cy="56" r="11" fill="${strokeBody}">
          <animate attributeName="cx" values="192;240;192" dur="${dur}s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="56;104;56" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
        <path d="M190 68 L184 118" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round">
          <animate attributeName="d" values="M190 68 L184 118;M228 106 L166 118;M190 68 L184 118" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <path d="M184 118 L188 154 L184 184" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <animate attributeName="d" values="M184 118 L188 154 L184 184;M166 118 L188 154 L184 184;M184 118 L188 154 L184 184" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <path d="M190 74 L196 126" stroke="${strokeEquip}" stroke-width="6" stroke-linecap="round">
          <animate attributeName="d" values="M190 74 L196 126;M218 110 L204 160;M190 74 L196 126" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <circle cx="196" cy="130" r="9" fill="${accent}">
          <animate attributeName="cx" values="196;204;196" dur="${dur}s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="130;164;130" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
      `;
    }

    if (type === 'pulldown') {
      return `
        <line x1="180" y1="16" x2="180" y2="52" stroke="${strokeEquip}" stroke-width="2.5">
          <animate attributeName="y2" values="46;96;46" dur="${dur}s" repeatCount="indefinite"/>
        </line>
        <line x1="152" y1="154" x2="208" y2="154" stroke="${strokeEquip}" stroke-width="6" stroke-linecap="round"/>
        <line x1="180" y1="154" x2="180" y2="184" stroke="${strokeEquip}" stroke-width="5"/>
        <circle cx="180" cy="84" r="11" fill="${strokeBody}"/>
        <path d="M180 96 L180 148" stroke="${strokeBody}" stroke-width="9" stroke-linecap="round"/>
        <path d="M180 102 L144 74 L138 46 M180 102 L216 74 L222 46" stroke="${accent}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <animate attributeName="d" values="M180 102 L144 74 L138 46 M180 102 L216 74 L222 46;M180 102 L138 122 L146 96 M180 102 L222 122 L214 96;M180 102 L144 74 L138 46 M180 102 L216 74 L222 46" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <line x1="128" y1="46" x2="232" y2="46" stroke="${accent}" stroke-width="4.5" stroke-linecap="round">
          <animate attributeName="y1" values="46;96;46" dur="${dur}s" repeatCount="indefinite"/>
          <animate attributeName="y2" values="46;96;46" dur="${dur}s" repeatCount="indefinite"/>
        </line>
      `;
    }

    if (type === 'row') {
      return `
        <line x1="68" y1="118" x2="156" y2="118" stroke="${strokeEquip}" stroke-width="2.5">
          <animate attributeName="x2" values="146;206;146" dur="${dur}s" repeatCount="indefinite"/>
        </line>
        <rect x="54" y="64" width="14" height="120" rx="4" fill="${strokeEquip}" opacity="0.45"/>
        <line x1="162" y1="156" x2="246" y2="156" stroke="${strokeEquip}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="216" cy="82" r="11" fill="${strokeBody}"/>
        <path d="M216 94 L212 148 L156 150 L132 180" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M214 104 L178 116 L146 118" stroke="${accent}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <animate attributeName="d" values="M214 104 L178 116 L146 118;M214 104 L244 120 L206 118;M214 104 L178 116 L146 118" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <circle cx="146" cy="118" r="6" fill="${accent}">
          <animate attributeName="cx" values="146;206;146" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
      `;
    }

    if (type === 'lateralRaise' || type === 'fly' || type === 'reverseFly') {
      return `
        <circle cx="180" cy="54" r="11" fill="${strokeBody}"/>
        <path d="M180 68 L180 128 M172 128 L168 184 M188 128 L192 184" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round"/>
        <path d="M164 78 L154 128 M196 78 L206 128" stroke="${accent}" stroke-width="7" stroke-linecap="round" fill="none">
          <animate attributeName="d" values="M164 78 L154 128 M196 78 L206 128;M164 78 L112 78 M196 78 L248 78;M164 78 L154 128 M196 78 L206 128" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <circle cx="154" cy="130" r="6.5" fill="${accent}">
          <animate attributeName="cx" values="154;110;154" dur="${dur}s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="130;78;130" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
        <circle cx="206" cy="130" r="6.5" fill="${accent}">
          <animate attributeName="cx" values="206;250;206" dur="${dur}s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="130;78;130" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
      `;
    }

    if (type === 'overheadPress' || type === 'overheadExt') {
      return `
        <circle cx="180" cy="68" r="11" fill="${strokeBody}"/>
        <path d="M180 82 L180 142 M172 142 L168 184 M188 142 L192 184" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round"/>
        <path d="M162 88 L142 84 L144 58 M198 88 L218 84 L216 58" stroke="${accent}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <animate attributeName="d" values="M162 88 L142 84 L144 58 M198 88 L218 84 L216 58;M162 88 L158 58 L160 28 M198 88 L202 58 L200 28;M162 88 L142 84 L144 58 M198 88 L218 84 L216 58" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <line x1="136" y1="58" x2="224" y2="58" stroke="${accent}" stroke-width="4.5" stroke-linecap="round">
          <animate attributeName="y1" values="58;28;58" dur="${dur}s" repeatCount="indefinite"/>
          <animate attributeName="y2" values="58;28;58" dur="${dur}s" repeatCount="indefinite"/>
        </line>
      `;
    }

    if (type === 'curl' || type === 'pushdown' || type === 'wristCurl') {
      const isPushdown = type === 'pushdown';
      return `
        <circle cx="176" cy="54" r="11" fill="${strokeBody}"/>
        <path d="M176 68 L176 128 L176 184" stroke="${strokeBody}" stroke-width="8.5" stroke-linecap="round"/>
        <path d="${isPushdown ? 'M176 78 L182 110 L214 96' : 'M176 78 L180 112 L186 146'}" stroke="${accent}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <animate attributeName="d" values="${isPushdown ? 'M176 78 L182 110 L214 96;M176 78 L182 110 L188 150;M176 78 L182 110 L214 96' : 'M176 78 L180 112 L186 146;M176 78 L180 112 L208 82;M176 78 L180 112 L186 146'}" dur="${dur}s" repeatCount="indefinite"/>
        </path>
        <circle cx="${isPushdown ? 214 : 186}" cy="${isPushdown ? 96 : 146}" r="7" fill="${accent}">
          <animate attributeName="cx" values="${isPushdown ? '214;188;214' : '186;208;186'}" dur="${dur}s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="${isPushdown ? '96;150;96' : '146;82;146'}" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
      `;
    }

    if (type === 'legCurl' || type === 'hipThrust') {
      return `
        <line x1="100" y1="150" x2="254" y2="150" stroke="${strokeEquip}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="122" cy="134" r="10" fill="${strokeBody}"/>
        <path d="M134 138 L194 138" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round">
          ${type === 'hipThrust' ? '<animate attributeName="d" values="M134 138 L194 162;M134 132 L198 118;M134 138 L194 162" dur="' + dur + 's" repeatCount="indefinite"/>' : ''}
        </path>
        <path d="M194 138 L244 138" stroke="${accent}" stroke-width="8" stroke-linecap="round" fill="none">
          <animate attributeName="d" values="${type === 'hipThrust' ? 'M194 162 L238 142 L238 184;M198 118 L238 122 L238 184;M194 162 L238 142 L238 184' : 'M194 138 L250 142;M194 138 L210 92;M194 138 L250 142'}" dur="${dur}s" repeatCount="indefinite"/>
        </path>
      `;
    }

    if (type === 'calfRaise') {
      return `
        <rect x="150" y="170" width="60" height="14" rx="4" fill="${strokeEquip}"/>
        <g>
          <circle cx="180" cy="48" r="10" fill="${strokeBody}"/>
          <path d="M180 60 L180 118" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round"/>
          <path d="M180 118 L180 166" stroke="${accent}" stroke-width="8.5" stroke-linecap="round"/>
          <animateTransform attributeName="transform" type="translate" values="0 4; 0 -16; 0 4" dur="${dur}s" repeatCount="indefinite"/>
        </g>
      `;
    }

    return `
      <circle cx="118" cy="144" r="10" fill="${strokeBody}"/>
      <path d="M130 148 L214 148 L266 176" stroke="${strokeBody}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
        ${type === 'coreDynamic' ? '<animate attributeName="d" values="M130 148 L214 148 L254 114;M130 148 L214 148 L278 168;M130 148 L214 148 L254 114" dur="' + dur + 's" repeatCount="indefinite"/>' : ''}
      </path>
      <rect x="152" y="138" width="54" height="18" rx="9" fill="${accent}" fill-opacity="0.35" stroke="${accent}" stroke-width="2">
        <animate attributeName="fill-opacity" values="0.22;0.62;0.22" dur="${dur}s" repeatCount="indefinite"/>
      </rect>
    `;
  }

  function renderMuscleMap(muscles) {
    const primary = (muscles && muscles.primary) || [];
    const secondary = (muscles && muscles.secondary) || [];
    const fillFor = (name) => {
      if (primary.includes(name)) return 'var(--accent)';
      if (secondary.includes(name)) return 'var(--success)';
      return 'var(--bg-elevated)';
    };

    return `
      <div class="row" style="gap:16px;align-items:center;">
        <svg width="86" height="132" viewBox="0 0 100 156" aria-label="Target muscle highlight map" style="flex-shrink:0;">
          <circle cx="50" cy="16" r="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
          <ellipse cx="27" cy="36" rx="8" ry="6" fill="${fillFor('Shoulders')}"/>
          <ellipse cx="73" cy="36" rx="8" ry="6" fill="${fillFor('Shoulders')}"/>
          <rect x="33" y="31" width="34" height="22" rx="6" fill="${primary.includes('Back') ? fillFor('Back') : fillFor('Chest')}"/>
          <rect x="36" y="55" width="28" height="24" rx="5" fill="${fillFor('Core')}"/>
          <rect x="20" y="44" width="9" height="20" rx="4" fill="${primary.includes('Triceps') ? fillFor('Triceps') : fillFor('Biceps')}"/>
          <rect x="71" y="44" width="9" height="20" rx="4" fill="${primary.includes('Triceps') ? fillFor('Triceps') : fillFor('Biceps')}"/>
          <rect x="17" y="66" width="8" height="20" rx="4" fill="${fillFor('Forearms')}"/>
          <rect x="75" y="66" width="8" height="20" rx="4" fill="${fillFor('Forearms')}"/>
          <rect x="34" y="81" width="32" height="12" rx="5" fill="${fillFor('Glutes')}"/>
          <rect x="34" y="95" width="14" height="28" rx="6" fill="${primary.includes('Hamstrings') ? fillFor('Hamstrings') : fillFor('Quadriceps')}"/>
          <rect x="52" y="95" width="14" height="28" rx="6" fill="${primary.includes('Hamstrings') ? fillFor('Hamstrings') : fillFor('Quadriceps')}"/>
          <rect x="36" y="126" width="11" height="24" rx="5" fill="${fillFor('Calves')}"/>
          <rect x="53" y="126" width="11" height="24" rx="5" fill="${fillFor('Calves')}"/>
        </svg>
        <div class="stack-sm" style="flex:1;">
          <div>
            <div class="t-eyebrow" style="margin-bottom:4px;">Primary Focus</div>
            <div class="row-wrap">
              ${primary.map((m) => `<span class="pill pill-accent">${m}</span>`).join('') || '<span class="t-small">Full body</span>'}
            </div>
          </div>
          ${secondary.length ? `
            <div>
              <div class="t-eyebrow" style="margin-bottom:4px;">Secondary Support</div>
              <div class="row-wrap">
                ${secondary.map((m) => `<span class="pill pill-success">${m}</span>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  return { renderStage, renderMuscleMap, resolveVideoSrc };
})();
