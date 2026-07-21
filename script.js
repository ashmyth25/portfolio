const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const openExternal = (url) => {
  const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
  if (newWindow) {
    newWindow.opener = null;
  }
};

// ── SECURITY DEFAULTS FOR EXTERNAL LINKS ──
document.querySelectorAll('a[target="_blank"]').forEach((link) => {
  const relValues = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
  relValues.add('noopener');
  relValues.add('noreferrer');
  link.setAttribute('rel', Array.from(relValues).join(' '));
});

// ── PERFORMANCE DEFAULTS FOR IMAGES ──
document.querySelectorAll('img').forEach((img) => {
  if (!img.hasAttribute('loading')) {
    img.setAttribute('loading', 'lazy');
  }
  img.setAttribute('decoding', 'async');
});

// ── SCROLL REVEAL ──
const revealEls = document.querySelectorAll('.about, .projects, .contact, .project-card, .stat, .skills-row');

revealEls.forEach((el, index) => {
  el.classList.add('reveal');

  if (el.classList.contains('project-card')) {
    el.style.transitionDelay = `${Math.min(index * 70, 280)}ms`;
  }
});

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => {
    el.classList.add('visible');
    el.style.transitionDelay = '';
  });
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('visible');
      observer.unobserve(entry.target);

      window.setTimeout(() => {
        entry.target.style.transitionDelay = '';
      }, 700);
    });
  }, { threshold: 0.12 });

  revealEls.forEach((el) => revealObserver.observe(el));
}

// ── SMOOTH INTERNAL NAVIGATION ──
const navLinks = document.querySelectorAll('.nav-links a');
const internalLinks = document.querySelectorAll('a[href^="#"]');

internalLinks.forEach((link) => {
  const href = link.getAttribute('href');
  if (!href || href === '#') return;

  link.addEventListener('click', (event) => {
    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    history.pushState(null, '', href);

    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });
  });
});

// ── ACTIVE NAV HIGHLIGHT ON SCROLL ──
const sections = document.querySelectorAll('section[id]');

const setActiveNavLink = (sectionId) => {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${sectionId}`;
    link.classList.toggle('active', isActive);

    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
};

const updateActiveNavLink = () => {
  let current = '';

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 130;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  setActiveNavLink(current);
};

let scrollTicking = false;

window.addEventListener('scroll', () => {
  if (scrollTicking) return;

  window.requestAnimationFrame(() => {
    updateActiveNavLink();
    scrollTicking = false;
  });

  scrollTicking = true;
}, { passive: true });

updateActiveNavLink();

// ── PROJECT ACTION LINKS ──
document.querySelectorAll('.project-card').forEach((card) => {
  const cardLink = card.querySelector('.project-card-link');
  if (!cardLink) return;

  card.addEventListener('click', (event) => {
    if (event.target.closest('a')) return;
    openExternal(cardLink.href);
  });
});

document.querySelectorAll('.project-links a').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.stopPropagation();
  });
});

// ── COPY EMAIL TO CLIPBOARD ──
const copyEmailButton = document.querySelector('.copy-email');
const toast = document.querySelector('.toast');
let toastTimer;

const showToast = (message) => {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);

  toastTimer = window.setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
};

const fallbackCopy = (text) => {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.setAttribute('readonly', '');
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  const copied = document.execCommand('copy');
  textArea.remove();

  if (!copied) {
    throw new Error('Copy command failed');
  }
};

if (copyEmailButton) {
  const originalLabel = copyEmailButton.textContent.trim();

  copyEmailButton.addEventListener('click', async () => {
    const email = copyEmailButton.dataset.email;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        fallbackCopy(email);
      }

      copyEmailButton.textContent = 'Copied';
      showToast('Email copied to clipboard.');

      window.setTimeout(() => {
        copyEmailButton.textContent = originalLabel;
      }, 1800);
    } catch {
      showToast('Could not copy. Email: ' + email);
    }
  });
}

// ── CURSOR GLOW (subtle, not gimmicky) ──
const canShowGlow = window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion;

if (canShowGlow) {
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);

  let glowFrame = null;
  let pointerX = 0;
  let pointerY = 0;

  document.addEventListener('pointermove', (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;

    if (glowFrame) return;

    glowFrame = window.requestAnimationFrame(() => {
      glow.style.left = pointerX + 'px';
      glow.style.top = pointerY + 'px';
      glowFrame = null;
    });
  }, { passive: true });
}
