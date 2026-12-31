(() => {
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const flipCard = document.getElementById('profile-flip-card');
  const flipHintBtn = document.getElementById('flip-hint-btn');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const toast = document.getElementById('toast');

  // Sticky header border + smooth scroll progress bar
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 20);
    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile navigation drawer
  if (navToggle && primaryNav) {
    const closeNav = () => {
      primaryNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
  }

  // Interactive 3D flip card
  if (flipCard) {
    const toggleFlip = () => {
      const isFlipped = flipCard.classList.toggle('is-flipped');
      flipCard.setAttribute('aria-pressed', String(isFlipped));
    };

    flipCard.addEventListener('click', toggleFlip);
    flipCard.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleFlip();
      }
    });

    if (flipHintBtn) {
      flipHintBtn.addEventListener('click', toggleFlip);
    }
  }

  // Active nav highlight based on section visibility
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // Scroll slide animations (directional left/right/up with smooth stagger)
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  revealEls.forEach((el) => {
    if (el.classList.contains('section-heading') || el.classList.contains('hero-content')) {
      el.classList.add('slide-left');
    } else if (
      el.classList.contains('hero-card-column') ||
      el.classList.contains('about-focus') ||
      el.classList.contains('achievements-card')
    ) {
      el.classList.add('slide-right');
    } else if (
      el.classList.contains('about-copy') ||
      el.classList.contains('timeline')
    ) {
      el.classList.add('slide-left');
    }
  });

  // Add subtle alternating left/right slide on project & skill cards
  document.querySelectorAll('.projects-grid .reveal, .skills-grid .reveal').forEach((card, i) => {
    card.classList.add(i % 2 === 0 ? 'slide-left' : 'slide-right');
    card.classList.remove('reveal-delay-1', 'reveal-delay-2');
    card.style.transitionDelay = `${(i % 3) * 0.09}s`;
  });

  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Copy email helper with toast feedback
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || '';
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard');
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'absolute';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('Email copied to clipboard');
      }
    });
  }

  // Color theme switcher (cycles through Cyan, Light Orange, Purple, Emerald)
  const themeBtn = document.getElementById('theme-cycle-btn');
  const themeLabel = document.getElementById('theme-label');
  const themes = [
    { id: 'cyan', label: 'Cyan theme' },
    { id: 'orange', label: 'Orange theme' },
    { id: 'purple', label: 'Purple theme' },
    { id: 'emerald', label: 'Emerald theme' },
  ];

  const applyTheme = (id, announce = false) => {
    const match = themes.find((t) => t.id === id) || themes[0];
    if (match.id === 'cyan') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', match.id);
    }
    if (themeLabel) themeLabel.textContent = match.label;
    try {
      localStorage.setItem('amit-portfolio-theme', match.id);
    } catch {
      /* ignore storage errors */
    }
    if (announce) showToast(`Switched to ${match.label}`);
  };

  let savedTheme = 'cyan';
  try {
    savedTheme = localStorage.getItem('amit-portfolio-theme') || 'cyan';
  } catch {
    /* ignore storage errors */
  }
  applyTheme(savedTheme, false);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'cyan';
      const idx = themes.findIndex((t) => t.id === current);
      const next = themes[(idx + 1) % themes.length];
      applyTheme(next.id, true);
    });
  }
})();
