// ---------- Détection mobile ----------
const isMobile = () => window.innerWidth <= 768;
const isTouch = () => ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

// ---------- Mobile nav toggle (tactile) ----------
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.navbar nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen);
      toggle.textContent = isOpen ? '✕' : '☰';
    });

    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !nav.contains(e.target)) {
        nav.classList.remove('open');
        toggle.textContent = '☰';
        toggle.setAttribute('aria-expanded', false);
      }
    });
  }

  // ---------- Dropdown tactile ----------
  const dropdowns = document.querySelectorAll('.has-dropdown > a');
  dropdowns.forEach((link) => {
    link.addEventListener('click', (e) => {
      if (isTouch()) {
        const parent = link.parentElement;
        const isOpen = parent.classList.toggle('open');
        e.preventDefault();
        document.querySelectorAll('.has-dropdown').forEach((d) => {
          if (d !== parent) d.classList.remove('open');
        });
      }
    });
  });

  // ---------- Reveal on scroll ----------
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => observer.observe(el));
});

// ---------- Particle network background (Canvas) ----------
function initParticleNetwork(canvasId, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const mobile = isMobile();
  const touch = isTouch();

  const config = {
    particleCount: options.particleCount
      ? (mobile ? Math.floor(options.particleCount * 0.4) : options.particleCount)
      : (mobile ? 40 : 100),
    maxDistance: mobile ? 110 : (options.maxDistance || 140),
    speed: mobile ? 0.2 : (options.speed || 0.3),
    particleColor: options.particleColor || 'rgba(93, 202, 165, 0.8)',
    lineColor: options.lineColor || 'rgba(61, 140, 224, 0.15)',
    mouseRadius: options.mouseRadius || 160,
    reactToMouse: touch ? false : (options.reactToMouse !== false)
  };

  let particles = [];
  let mouse = { x: null, y: null };
  let width, height, dpr;
  let animFrameId;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < config.particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * config.speed,
        vy: (Math.random() - 0.5) * config.speed,
        radius: Math.random() * 1.5 + 1
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      if (config.reactToMouse && mouse.x !== null) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < config.mouseRadius) {
          const force = (config.mouseRadius - dist) / config.mouseRadius;
          p.x += (dx / dist) * force * 1.2;
          p.y += (dy / dist) * force * 1.2;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = config.particleColor;
      ctx.fill();
    }

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < config.maxDistance) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          const opacity = (1 - dist / config.maxDistance) * 0.4;
          ctx.strokeStyle = `rgba(61, 140, 224, ${opacity})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    animFrameId = requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(animFrameId);
      resize();
      createParticles();
      draw();
    }, 200);
  });

  if (config.reactToMouse) {
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
  }
}

// ---------- Floating math formulas background ----------
function initFloatingFormulas(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const formulas = [
    'R\u00b2 = 1 - \u03a3(y\u1d62-\u0177)\u00b2 / \u03a3(y\u1d62-\u0233)\u00b2',
    '\u03c3 = \u221a(\u03a3(x-\u03bc)\u00b2/n)',
    'P(A|B) = P(B|A)P(A)/P(B)',
    'y = \u03b2\u2080 + \u03b2\u2081x + \u03b5',
    '\u2207f(x) = 0',
    'X \u223c N(\u03bc, \u03c3\u00b2)',
    'argmin \u03a3(y\u1d62 - f(x\u1d62))\u00b2',
    'p(\u03b8|D) \u221d p(D|\u03b8)p(\u03b8)',
    'f(x) = 1/(1+e\u207b\u02e3)',
    'cov(X,Y) = E[XY] - E[X]E[Y]',
    '\u03bc = (1/n)\u03a3x\u1d62',
    'H(X) = -\u03a3 p(x) log p(x)',
    'K(x,x\u2019) = exp(-||x-x\u2019||\u00b2/2\u03c3\u00b2)',
    'L(\u03b8) = \u03a3 log p(x\u1d62|\u03b8)',
    '\u0177 = \u03c3(W\u1d40x + b)',
    '\u03b1 \u2190 \u03b1 - \u03b7\u2207L(\u03b1)',
    'Var(X) = E[X\u00b2] - (E[X])\u00b2',
    'F\u03b2 = (1+\u03b2\u00b2)(P\u00b7R)/((\u03b2\u00b2\u00b7P)+R)',
    'AUC = \u222b ROC(t)dt',
    'D\u2094\u2097(P||Q) = \u03a3 P(x) log(P(x)/Q(x))',
    'z = (x - \u03bc) / \u03c3',
    'RMSE = \u221a(\u03a3(\u0177\u1d62-y\u1d62)\u00b2/n)',
    'P(x|\u03bc,\u03c3) = e^(-(x-\u03bc)\u00b2/2\u03c3\u00b2)',
    '\u03b5 \u223c N(0, \u03c3\u00b2)',
    'softmax(z\u1d62) = e^z\u1d62/\u03a3e^z\u2c7c'
  ];

  const count = isMobile() ? 8 : formulas.length;

  const leftZone  = [1, 4, 7, 11, 14, 17, 20];
  const rightZone = [72, 76, 80, 84, 88, 92];
  const midZone   = [1, 5, 88, 92];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'floating-formula';
    el.textContent = formulas[i % formulas.length];

    let leftPct;
    if (i < 9) {
      leftPct = leftZone[i % leftZone.length] + (Math.random() * 6 - 3);
    } else if (i < 16) {
      leftPct = rightZone[i % rightZone.length] + (Math.random() * 6 - 3);
    } else {
      leftPct = midZone[i % midZone.length] + (Math.random() * 6 - 3);
    }

    el.style.left = `${Math.max(1, Math.min(92, leftPct))}%`;
    el.style.top = `${5 + (i * (90 / count))}%`;
    el.style.animationDelay = `${Math.random() * 12}s`;
    el.style.animationDuration = `${16 + Math.random() * 14}s`;
    el.style.fontSize = `${12 + Math.floor(Math.random() * 4)}px`;
    el.style.color = `rgba(95, 138, 198, ${0.22 + Math.random() * 0.18})`;
    container.appendChild(el);
  }
}

// ---------- Icônes réseaux sociaux ----------
const SOCIAL_ICONS = {
  instagram: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`
};

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.social-links a').forEach(link => {
    const label = (link.getAttribute('aria-label') || '').toLowerCase();
    if (SOCIAL_ICONS[label]) {
      link.innerHTML = SOCIAL_ICONS[label];
    }
  });
});
