'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();
  initScrollReveal();
  initScrollSpy();
  initSmoothScroll();
  initChatWidget();
});

/* ---- Theme ---- */
function initTheme() {
  const btn = document.getElementById('themeToggle');
  const moon = btn?.querySelector('.icon-moon');
  const sun = btn?.querySelector('.icon-sun');
  const html = document.documentElement;

  function apply(theme) {
    html.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#121212' : '#f6f2ea');
    if (moon && sun) {
      moon.style.display = theme === 'dark' ? 'none' : '';
      sun.style.display = theme === 'dark' ? '' : 'none';
    }
  }

  apply(html.dataset.theme || 'light');

  btn?.addEventListener('click', () => {
    const next = html.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch {}
    apply(next);
  });
}

/* ---- Mobile Nav ---- */
function initMobileNav() {
  const menuBtn = document.getElementById('navMenuBtn');
  const menu = document.getElementById('mobileMenu');
  const iconMenu = menuBtn?.querySelector('.icon-menu');
  const iconClose = menuBtn?.querySelector('.icon-close');

  function toggle(open) {
    menu?.classList.toggle('open', open);
    menuBtn?.setAttribute('aria-expanded', open);
    if (iconMenu && iconClose) {
      iconMenu.style.display = open ? 'none' : '';
      iconClose.style.display = open ? '' : 'none';
    }
  }

  menuBtn?.addEventListener('click', () => {
    toggle(!menu?.classList.contains('open'));
  });

  menu?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => toggle(false));
  });
}

/* ---- Scroll Reveal (IntersectionObserver) ---- */
function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ---- Scroll Spy ---- */
function initScrollSpy() {
  const links = document.querySelectorAll('[data-spy]');
  if (!links.length) return;

  const sections = [];
  links.forEach(link => {
    const id = link.dataset.spy;
    const el = document.getElementById(id);
    if (el) sections.push({ id, el });
  });

  function update() {
    const y = window.scrollY + 160;
    let active = '';
    for (const s of sections) {
      if (s.el.offsetTop <= y) active = s.id;
    }
    links.forEach(l => l.classList.toggle('active', l.dataset.spy === active));
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---- Chat Widget ---- */
function initChatWidget() {
  const toggle = document.getElementById('chatToggle');
  const panel = document.getElementById('chatPanel');
  const closeBtn = document.getElementById('chatClose');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  const log = document.getElementById('chatMessages');
  const nudge = document.getElementById('chatNudge');
  const nudgeClose = document.getElementById('chatNudgeClose');
  if (!toggle || !panel || !form) return;

  const history = [];
  let greeted = false;

  function open() {
    panel.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    dismissNudge();
    if (!greeted) {
      addMessage('assistant', "Hi, I'm Sumanth's portfolio assistant. Ask me about his experience, projects, or skills — or let me know if you'd like to leave him a message.");
      greeted = true;
    }
    input.focus();
  }

  function close() {
    panel.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  function dismissNudge() {
    nudge?.classList.remove('visible');
  }

  // One-time proactive nudge so first-time visitors notice the chat exists —
  // shown once per browser session, dismissed by opening chat, closing it, or a timeout.
  if (nudge) {
    try {
      if (!sessionStorage.getItem('chatNudgeShown')) {
        setTimeout(() => {
          if (panel.classList.contains('open')) return;
          nudge.hidden = false;
          requestAnimationFrame(() => nudge.classList.add('visible'));
          toggle.classList.add('pulse');
          setTimeout(dismissNudge, 8000);
        }, 2500);
        sessionStorage.setItem('chatNudgeShown', '1');
      }
    } catch {}
    nudge.addEventListener('click', open);
    nudgeClose?.addEventListener('click', (e) => { e.stopPropagation(); dismissNudge(); });
  }

  function addMessage(role, text) {
    const el = document.createElement('div');
    el.className = `chat-msg ${role}`;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function addThinkingBubble() {
    const el = document.createElement('div');
    el.className = 'chat-msg assistant pending';
    el.innerHTML = '<span class="chat-dots"><span></span><span></span><span></span></span>';
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  toggle.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addMessage('user', text);
    history.push({ role: 'user', text });
    input.value = '';

    const bubble = addThinkingBubble();

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        bubble.className = 'chat-msg assistant';
        bubble.textContent = data.error || "Something went wrong on my end — try again in a moment.";
        return;
      }

      // Stream tokens as they arrive (lower time-to-first-token than waiting for the full reply).
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = '';
      let firstChunk = true;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        if (firstChunk) {
          bubble.className = 'chat-msg assistant';
          bubble.textContent = '';
          firstChunk = false;
        }
        bubble.textContent = reply;
        log.scrollTop = log.scrollHeight;
      }

      history.push({ role: 'assistant', text: reply });
    } catch {
      bubble.className = 'chat-msg assistant';
      bubble.textContent = "Couldn't reach the server — check your connection and try again.";
    }
  });
}

/* ---- Smooth Scroll ---- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}
