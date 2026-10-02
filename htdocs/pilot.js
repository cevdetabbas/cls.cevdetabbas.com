(() => {
  const securityItems = [
    ['CSP', 'self-only policy, no framing'],
    ['HSTS', 'HTTPS forced at edge'],
    ['NoSniff', 'MIME hardening'],
    ['Permissions', 'device APIs locked'],
    ['COOP/CORP', 'origin isolation'],
    ['Cache', 'HTML never stale']
  ];

  function setShieldOpen(open) {
    const panel = document.getElementById('pilot-shield-panel');
    const button = document.getElementById('pilot-shield-button');
    if (!panel) return;

    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', String(!open));
    panel.toggleAttribute('inert', !open);
    button?.setAttribute('aria-expanded', String(open));
  }

  function createShieldPanel() {
    if (document.getElementById('pilot-shield-panel')) return;

    const panel = document.createElement('aside');
    panel.id = 'pilot-shield-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Pilot security console');
    panel.setAttribute('aria-hidden', 'true');
    panel.setAttribute('inert', '');
    panel.innerHTML = `
      <div class="pilot-shield-title">
        <span>Pilot Security Console</span>
        <button class="pilot-shield-close" type="button" aria-label="Close security console">&times;</button>
      </div>
      <div class="pilot-shield-grid">
        ${securityItems.map(([label, value]) => `
          <div class="pilot-shield-item">
            <b>${label}</b>
            <span>${value}</span>
          </div>
        `).join('')}
      </div>`;
    document.body.appendChild(panel);

    panel.querySelector('.pilot-shield-close')?.addEventListener('click', () => {
      setShieldOpen(false);
    });
  }

  function addPilotControls() {
    const modeSwitch = document.querySelector('.mode-switch');
    if (modeSwitch && !document.getElementById('pilot-shield-button')) {
      const shield = document.createElement('button');
      shield.className = 'sw-btn';
      shield.id = 'pilot-shield-button';
      shield.type = 'button';
      shield.dataset.pilotAction = 'shield';
      shield.setAttribute('aria-controls', 'pilot-shield-panel');
      shield.setAttribute('aria-expanded', 'false');
      shield.textContent = 'Shield';
      shield.addEventListener('click', () => {
        const panel = document.getElementById('pilot-shield-panel');
        setShieldOpen(!panel.classList.contains('open'));
      });
      modeSwitch.appendChild(shield);
    }

  }

  function bootPilot() {
    document.body.classList.add('pilot-commercial');
    createShieldPanel();
    addPilotControls();
    createStageOverlays();
    if (typeof scheduleMiniScheduleFit === "function") {
      scheduleMiniScheduleFit();
      document.fonts.ready.then(scheduleMiniScheduleFit);
      window.addEventListener("load", scheduleMiniScheduleFit, { once: true });
    }
  }

  function createStageOverlays() {
    const stage = document.getElementById('main-stage');
    const overlay = document.createElement('div');
    overlay.id = 'pilot-next-class';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '<span class="pilot-next-kicker">A little pause before we begin</span><span class="pilot-next-label">Next class in</span><div class="pilot-next-time"><div><strong id="pilot-next-hours">00</strong><span>hours</span></div><b>:</b><div><strong id="pilot-next-minutes">00</strong><span>minutes</span></div><b>:</b><div><strong id="pilot-next-seconds">00</strong><span>seconds</span></div></div>';
    const scenery = document.createElement('div');
    scenery.id = 'pilot-blue-world';
    scenery.setAttribute('aria-hidden', 'true');
    const voyage = window.createPilotVoyage(scenery);
    const effects = document.createElement('div');
    effects.id = 'pilot-stage-effects';
    effects.setAttribute('aria-hidden', 'true');
    stage.append(scenery, effects, overlay);
    let previousKey;
    let previousTime;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function celebrate() {
      effects.replaceChildren();
      if (reducedMotion.matches && mode !== 'flash') return;
      const colors = ['#4285f4', '#ea4335', '#fbbc05', '#34a853'];
      for (let i = 0; i < 20; i++) {
        const ball = document.createElement('i');
        ball.className = 'pilot-bouncy-ball';
        ball.style.cssText = `left:${4 + Math.random() * 88}%;--ball-color:${colors[i % 4]};--ball-size:${18 + Math.random() * 38}px;--drift:${Math.random() * 100 - 50}px;animation-delay:${Math.random() * .7}s;`;
        ball.addEventListener('animationend', () => ball.remove(), { once: true });
        effects.appendChild(ball);
      }
    }

    window.updatePilotStage = function () {
      if (mode === 'sim') return;
      const now = getCurrentTime();
      const seconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      const active = getLiveScheduleForDate(now).find(item => item.type === 'class' &&
        isTeachingSession(now.getDay(), item) && seconds >= timeToSeconds(item.start) && seconds < timeToSeconds(item.end));
      const key = active ? `${dateValue(now)}:${active.start}` : 'break';
      // Both entering and leaving a class celebrate, including Flash time jumps.
      if (previousKey !== undefined && key !== previousKey) celebrate();
      else if (previousTime !== undefined && Math.abs(now - previousTime) > 2000) effects.replaceChildren();
      previousKey = key;
      previousTime = now.getTime();
      const parts = document.getElementById('slotTime').textContent.split(':').map(Number);
      const hasNextClass = parts.length === 3 && parts.every(Number.isFinite);
      const visible = !active && hasNextClass;
      stage.classList.toggle('pilot-break', visible);
      overlay.classList.toggle('is-visible', visible);
      overlay.setAttribute('aria-hidden', String(!visible));
      if (visible) {
        voyage.update(now);
        document.getElementById('pilot-next-hours').textContent = String(parts[0]).padStart(2, '0');
        document.getElementById('pilot-next-minutes').textContent = String(parts[1]).padStart(2, '0');
        document.getElementById('pilot-next-seconds').textContent = String(parts[2]).padStart(2, '0');
      }
    };
    window.updatePilotStage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPilot);
  } else {
    bootPilot();
  }
})();
