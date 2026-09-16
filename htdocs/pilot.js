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
    if (typeof scheduleMiniScheduleFit === "function") {
      scheduleMiniScheduleFit();
      document.fonts.ready.then(scheduleMiniScheduleFit);
      window.addEventListener("load", scheduleMiniScheduleFit, { once: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPilot);
  } else {
    bootPilot();
  }
})();
