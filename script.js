/* ============================================
   OMNIEX AI — Interactive Engine
   ============================================ */

// ---- Reduced-motion detection (honoured globally) ----
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Debounce utility ----
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// ============================================
// NEURAL NETWORK BACKGROUND
//   — paused when off-screen or reduced motion
// ============================================
(function initNeuralGrid() {
  const canvas = document.getElementById('neuralCanvas');
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext('2d');
  let animId;
  let nodes = [];
  let mouse = { x: -1000, y: -1000 };
  let running = true;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function initNodes() {
    const w = window.innerWidth, h = window.innerHeight;
    const count = Math.min(Math.floor((w * h) / 18000), 80);
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.2,
        pulse: Math.random() * Math.PI * 2,
      });
    }
  }

  function draw() {
    if (!running) return;
    const w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
          const opacity = (1 - dist / 180) * 0.15;
          ctx.strokeStyle = `rgba(0, 194, 255, ${opacity})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    for (const node of nodes) {
      node.pulse += 0.02;
      const pulseAlpha = node.alpha + Math.sin(node.pulse) * 0.15;

      const mdx = node.x - mouse.x;
      const mdy = node.y - mouse.y;
      const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mDist < 200) {
        const force = (200 - mDist) / 200 * 0.8;
        node.vx += (mdx / mDist) * force * 0.05;
        node.vy += (mdy / mDist) * force * 0.05;
      }

      node.vx *= 0.99;
      node.vy *= 0.99;
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > w) node.vx *= -1;
      if (node.y < 0 || node.y > h) node.vy *= -1;
      node.x = Math.max(0, Math.min(w, node.x));
      node.y = Math.max(0, Math.min(h, node.y));

      const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, node.radius * 3);
      gradient.addColorStop(0, `rgba(0, 194, 255, ${pulseAlpha})`);
      gradient.addColorStop(1, 'rgba(0, 194, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(0, 194, 255, ${pulseAlpha})`;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    animId = requestAnimationFrame(draw);
  }

  function start() {
    if (running) return;
    running = true;
    draw();
  }

  function stop() {
    running = false;
    if (animId) cancelAnimationFrame(animId);
  }

  // Pause when tab is hidden (save battery/CPU)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  window.addEventListener('resize', debounce(resize, 200));
  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  resize();
  draw();
})();

// ============================================
// HERO PARTICLE SYSTEM
//   — pauses when hero scrolls out of view
// ============================================
(function initHeroParticles() {
  const canvas = document.getElementById('heroParticles');
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let running = true;
  let animId;

  function resize() {
    const hero = document.getElementById('hero');
    if (!hero) return;
    canvas.width = hero.offsetWidth;
    canvas.height = hero.offsetHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: canvas.height + 20,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -(Math.random() * 1.5 + 0.5),
      size: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.6 + 0.2,
      life: 0,
      maxLife: Math.random() * 200 + 100,
      hue: Math.random() > 0.7 ? 240 : 190,
    };
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (particles.length < 60 && Math.random() > 0.85) {
      particles.push(createParticle());
    }

    particles = particles.filter(p => p.life < p.maxLife);

    for (const p of particles) {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      const progress = p.life / p.maxLife;
      const alpha = p.alpha * (1 - progress);

      ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    animId = requestAnimationFrame(draw);
  }

  // Pause when hero scrolls out of view
  const hero = document.getElementById('hero');
  if (hero && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (!running) { running = true; draw(); }
        } else {
          running = false;
          if (animId) cancelAnimationFrame(animId);
        }
      });
    });
    io.observe(hero);
  }

  window.addEventListener('resize', debounce(resize, 200));
  resize();
  draw();
})();

// ============================================
// TYPING EFFECT
// ============================================
(function initTypingEffect() {
  const el = document.getElementById('heroTyping');
  if (!el) return;

  const words = [
    'production-ready AI.',
    'intelligent systems.',
    'competitive advantage.',
    'exponential growth.',
    'the future.',
  ];

  // If reduced motion, just show the first phrase and stop.
  if (prefersReducedMotion) {
    el.textContent = words[0];
    return;
  }

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let pauseTimer = 0;

  function type() {
    const current = words[wordIndex];

    if (!isDeleting) {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
      if (charIndex === current.length) {
        pauseTimer = 60;
        isDeleting = true;
      }
    } else {
      if (pauseTimer > 0) {
        pauseTimer--;
        requestAnimationFrame(type);
        return;
      }
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }
    }

    const speed = isDeleting ? 30 : 60;
    setTimeout(() => requestAnimationFrame(type), speed);
  }

  setTimeout(type, 1200);
})();

// ============================================
// NAV SCROLL EFFECT
// ============================================
(function initNavScroll() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  let ticking = false;
  function update() {
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
})();

// ============================================
// MOBILE MENU — a11y-correct toggle
// ============================================
(function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  function open() {
    menu.hidden = false;
    menu.classList.add('active');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    menu.classList.remove('active');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => { if (!menu.classList.contains('active')) menu.hidden = true; }, 50);
  }

  toggle.addEventListener('click', () => {
    if (menu.classList.contains('active')) close();
    else open();
  });

  // Delegation replaces inline onclick
  menu.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') close();
  });

  // Escape closes the menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('active')) close();
  });

  window.closeMobileMenu = close;
})();

// ============================================
// INTERSECTION OBSERVER — REVEAL ANIMATIONS
// ============================================
(function initRevealAnimations() {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px',
  });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

// ============================================
// COUNTER ANIMATION
// ============================================
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  if (prefersReducedMotion) {
    counters.forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const text = el.textContent;
      const prefix = text.match(/^[^\d]*/)[0];
      const suffix = text.match(/[^\d]*$/)[0].replace(/^0/, '');
      el.textContent = `${prefix}${target}${suffix}`;
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const text = el.textContent;
    const prefix = text.match(/^[^\d]*/)[0];
    const suffix = text.match(/[^\d]*$/)[0].replace(/^0/, '');
    const duration = 2000;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }
})();

// ============================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#' || hash.length < 2) return;
      const target = document.querySelector(hash);
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    });
  });
})();

// ============================================
// PARALLAX SUBTLE EFFECT ON HERO
// ============================================
(function initHeroParallax() {
  if (prefersReducedMotion) return;
  const heroBg = document.querySelector('.hero-bg img');
  if (!heroBg) return;

  // Set base state so first paint matches (prevents pop on first scroll)
  heroBg.style.transform = 'translateY(0) scale(1.1)';

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scroll = window.scrollY;
        if (scroll < window.innerHeight) {
          heroBg.style.transform = `translateY(${scroll * 0.3}px) scale(1.1)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

// ============================================
// CURSOR GLOW — uses CSS vars, never clobbers
// the base background token
// ============================================
(function initCardGlow() {
  if (prefersReducedMotion) return;
  const cards = document.querySelectorAll('.service-card, .insight-card, .matrix-cell');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
      card.style.setProperty('--mouse-opacity', '1');
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--mouse-opacity', '0');
    });
  });
})();

// ============================================
// MAGNETIC BUTTON EFFECT
//   — now via CSS vars that compose with CSS :hover lift
// ============================================
(function initMagneticButtons() {
  if (prefersReducedMotion) return;
  const buttons = document.querySelectorAll('.btn-primary, .btn-secondary');

  buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.15;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.15;
      btn.style.setProperty('--magnet-x', `${x}px`);
      btn.style.setProperty('--magnet-y', `${y}px`);
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.setProperty('--magnet-x', '0px');
      btn.style.setProperty('--magnet-y', '0px');
    });
  });
})();

// ============================================
// TERMINAL TYPING ANIMATION
// ============================================
(function initTerminalTyping() {
  const terminalLines = document.querySelectorAll('.terminal-line');
  if (!terminalLines.length || prefersReducedMotion) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        terminalLines.forEach((line, i) => {
          line.style.opacity = '0';
          line.style.transform = 'translateX(-10px)';
          line.style.transition = `opacity 0.4s ease ${i * 0.12}s, transform 0.4s ease ${i * 0.12}s`;
          setTimeout(() => {
            line.style.opacity = '1';
            line.style.transform = 'translateX(0)';
          }, 50);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const terminal = document.querySelector('.about-terminal');
  if (terminal) observer.observe(terminal);
})();

// ============================================
// SCROLL PROGRESS INDICATOR
// ============================================
(function initScrollProgress() {
  const indicator = document.createElement('div');
  indicator.setAttribute('aria-hidden', 'true');
  indicator.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    width: 0;
    background: linear-gradient(90deg, #00c2ff, #6366f1, #8b5cf6);
    z-index: 10000;
    transition: width 0.1s linear;
    box-shadow: 0 0 10px rgba(0, 194, 255, 0.5);
    pointer-events: none;
  `;
  document.body.appendChild(indicator);

  window.addEventListener('scroll', () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
    indicator.style.width = `${progress}%`;
  }, { passive: true });
})();

console.log('%c⚡ OmniEx AI — Architecting the Intelligence Era', 'color: #00c2ff; font-size: 14px; font-weight: bold;');
