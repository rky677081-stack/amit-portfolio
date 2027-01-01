(() => {
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navSlidePill = document.getElementById('nav-slide-pill');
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

  // Hidden menu bar: slides open smoothly on cursor hover (desktop) or click/tap
  if (navToggle && primaryNav) {
    let hoverCloseTimer;
    let isPinned = false;

    const openNav = () => {
      clearTimeout(hoverCloseTimer);
      primaryNav.classList.add('open');
      navToggle.classList.add('open');
      navToggle.setAttribute('aria-expanded', 'true');
      const active = primaryNav.querySelector('.nav-link.active');
      if (active && window.innerWidth > 760) {
        requestAnimationFrame(() => moveNavPill(active));
      }
    };

    const closeNav = () => {
      clearTimeout(hoverCloseTimer);
      isPinned = false;
      primaryNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      if (primaryNav.classList.contains('open') && isPinned) {
        closeNav();
      } else {
        isPinned = true;
        openNav();
      }
    });

    // Cursor hover open/close on desktop
    const scheduleClose = () => {
      if (window.innerWidth <= 760 || isPinned) return;
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = setTimeout(() => {
        primaryNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }, 240);
    };

    navToggle.addEventListener('pointerenter', () => {
      if (window.innerWidth > 760) openNav();
    });
    primaryNav.addEventListener('pointerenter', () => {
      if (window.innerWidth > 760) clearTimeout(hoverCloseTimer);
    });
    navToggle.addEventListener('pointerleave', scheduleClose);
    primaryNav.addEventListener('pointerleave', scheduleClose);

    navLinks.forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('open') &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNav();
      }
    });
  }

  // Sliding cursor pill highlight on desktop menu bar
  const moveNavPill = (el) => {
    if (!navSlidePill || !primaryNav || !el || window.innerWidth <= 760) {
      if (navSlidePill) navSlidePill.style.opacity = '0';
      return;
    }
    const navRect = primaryNav.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const x = elRect.left - navRect.left;
    navSlidePill.style.width = `${elRect.width}px`;
    navSlidePill.style.transform = `translate3d(${x}px, 0, 0)`;
    navSlidePill.style.opacity = '1';
  };

  if (primaryNav && navSlidePill && navLinks.length) {
    navLinks.forEach((link) => {
      link.addEventListener('pointerenter', () => moveNavPill(link));
      link.addEventListener('focus', () => moveNavPill(link));
    });

    primaryNav.addEventListener('pointerleave', () => {
      const active = primaryNav.querySelector('.nav-link.active');
      if (active) {
        moveNavPill(active);
      } else {
        navSlidePill.style.opacity = '0';
      }
    });

    window.addEventListener('resize', () => {
      const active = primaryNav.querySelector('.nav-link.active');
      if (active) moveNavPill(active);
      else navSlidePill.style.opacity = '0';
    }, { passive: true });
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

  // Floating Dock smooth magnification cursor wave (desktop only)
  const dock = document.getElementById('primary-nav');
  const dockItems = Array.from(document.querySelectorAll('.floating-dock .dock-item'));
  const isPointerFine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (dock && dockItems.length && isPointerFine) {
    dock.addEventListener('pointermove', (e) => {
      dockItems.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const dist = Math.abs(e.clientX - centerX);
        const factor = Math.max(0, 1 - dist / 110);
        const scale = 1 + factor * 0.28;
        const lift = factor * -9;
        item.style.transform = `translateY(${lift}px) scale(${scale})`;
      });
    }, { passive: true });

    dock.addEventListener('pointerleave', () => {
      dockItems.forEach((item) => {
        item.style.transform = '';
      });
    });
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
            const isActive = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', isActive);
            if (isActive && !primaryNav.matches(':hover')) {
              moveNavPill(link);
            }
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
  const themeColorMeta = document.getElementById('theme-color-meta');
  const themes = [
    { id: 'cyan', label: 'Cyan theme', bar: '#050510' },
    { id: 'orange', label: 'Orange theme', bar: '#08060c' },
    { id: 'purple', label: 'Purple theme', bar: '#070412' },
    { id: 'emerald', label: 'Emerald theme', bar: '#040b0d' },
  ];

  const applyTheme = (id, announce = false) => {
    const match = themes.find((t) => t.id === id) || themes[0];
    if (match.id === 'cyan') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', match.id);
    }
    if (themeColorMeta) themeColorMeta.setAttribute('content', match.bar);
    if (themeLabel) themeLabel.textContent = match.label;
    window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: match.id }));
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
    let fillTimer;
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'cyan';
      const idx = themes.findIndex((t) => t.id === current);
      const next = themes[(idx + 1) % themes.length];
      applyTheme(next.id, true);

      // Juicy liquid surge pulse on tap/click (great on mobile too)
      themeBtn.classList.remove('is-filling');
      void themeBtn.offsetWidth;
      themeBtn.classList.add('is-filling');
      clearTimeout(fillTimer);
      fillTimer = setTimeout(() => themeBtn.classList.remove('is-filling'), 620);
    });
  }

  // Contact form handler (Web3Forms + graceful mailto fallback)
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('contact-submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const message = String(formData.get('message') || '').trim();
      const accessKey = String(formData.get('access_key') || '').trim();

      if (!name || !email || !message) {
        if (formStatus) {
          formStatus.textContent = 'Please fill in your name, email, and message.';
          formStatus.className = 'form-status mono is-error';
        }
        return;
      }

      // If Web3Forms key hasn't been added yet, open a pre-filled email draft
      if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
        const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        window.location.href = `mailto:amit.mishra.30805@gmail.com?subject=${subject}&body=${body}`;
        if (formStatus) {
          formStatus.textContent = 'Opening your email app to send the message.';
          formStatus.className = 'form-status mono is-success';
        }
        showToast('Opening email client…');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (formStatus) {
        formStatus.textContent = 'Sending…';
        formStatus.className = 'form-status mono';
      }

      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.success) {
          contactForm.reset();
          if (formStatus) {
            formStatus.textContent = 'Message sent! Thanks for reaching out.';
            formStatus.className = 'form-status mono is-success';
          }
          showToast('Message sent successfully');
        } else {
          throw new Error(data.message || 'Submission failed');
        }
      } catch {
        if (formStatus) {
          formStatus.textContent = 'Could not send right now. Please email amit.mishra.30805@gmail.com directly.';
          formStatus.className = 'form-status mono is-error';
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // "Ask Amit AI" lightweight client-side FAQ widget
  const aiFab = document.getElementById('ai-chat-fab');
  const aiPanel = document.getElementById('ai-chat-panel');
  const aiClose = document.getElementById('ai-close-btn');
  const aiMessages = document.getElementById('ai-chat-messages');
  const aiForm = document.getElementById('ai-chat-form');
  const aiInput = document.getElementById('ai-chat-input');
  const aiChips = document.querySelectorAll('.ai-chip');

  const getAmitReply = (raw) => {
    const q = raw.toLowerCase();
    if (q.includes('cricverse') || q.includes('cricket') || q.includes('rag') || q.includes('qwen')) {
      return 'CricVerse AI is Amit’s flagship cricket prediction platform combining CatBoost win/score models (T20I, ODI & Test on Cricsheet 2005–2026 data), a FastAPI backend, a Qwen3-1.7B RAG chatbot, AI match summaries, and a React + Supabase UI. Click the CricVerse AI card in Projects to view the full case study!';
    }
    if (q.includes('stack') || q.includes('skill') || q.includes('tech') || q.includes('language') || q.includes('python')) {
      return 'Core stack: Python, SQL, JavaScript · Generative AI (RAG, AI Agents, Prompt Engineering, Qwen3-1.7B) · ML (PyTorch, scikit-learn, CatBoost, LightGBM) · APIs (FastAPI, Flask, Streamlit) · Data/DBs (Pandas, NumPy, PostgreSQL, MySQL, MongoDB, SQLite) · Tools (Git, n8n, Colab).';
    }
    if (q.includes('contact') || q.includes('email') || q.includes('reach') || q.includes('phone') || q.includes('hire') || q.includes('resume')) {
      return 'You can email Amit at amit.mishra.30805@gmail.com, use the Send a message section (#message), scan the Resume QR code in Contact, or connect via GitHub (Amit133008) & LinkedIn!';
    }
    if (q.includes('award') || q.includes('intern') || q.includes('experience') || q.includes('bharat') || q.includes('nec') || q.includes('lenovo')) {
      return 'Amit is a Generative AI & Agentic Systems Engineering Intern at BharatCares (AICTE, Dec 2026–present). Honors include AIR 6 in NEC 2026 & AIR 7 in NEC 2025 (IIT Bombay), Lenovo LEAP NextGen Scholar (Grade A), and CSI Project & Poster competition prizes!';
    }
    if (q.includes('ipl')) {
      return 'The IPL Win Probability Predictor uses a LightGBM model trained on 17 seasons of IPL data (2008–2024) reaching 99.53% accuracy, served via Streamlit.';
    }
    if (q.includes('education') || q.includes('college') || q.includes('degree') || q.includes('where')) {
      return 'Amit is pursuing a B.E. in Information Technology at Shivajirao S. Jondhale College of Engineering (2023–2027), based in Dombivali, Maharashtra.';
    }
    if (q.includes('vote') || q.includes('student') || q.includes('project')) {
      return 'Featured projects: CricVerse AI (RAG + CatBoost), IPL Win Probability Predictor (99.53% acc), VoteSphere (Flutter + Firebase voting app), and Student Result Management (Python + SQLite).';
    }
    return 'Great question! Try asking about CricVerse AI, Amit’s tech stack, IPL Predictor, internships & awards, education, or how to contact him.';
  };

  if (aiFab && aiPanel && aiMessages) {
    const appendMsg = (text, cls) => {
      const div = document.createElement('div');
      div.className = `ai-msg ${cls}`;
      div.textContent = text;
      aiMessages.appendChild(div);
      aiMessages.scrollTop = aiMessages.scrollHeight;
      return div;
    };

    const askQuestion = (text) => {
      const clean = text.trim();
      if (!clean) return;
      appendMsg(clean, 'ai-msg--user');

      const typing = document.createElement('div');
      typing.className = 'ai-msg ai-msg--bot ai-typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      aiMessages.appendChild(typing);
      aiMessages.scrollTop = aiMessages.scrollHeight;

      setTimeout(() => {
        typing.remove();
        appendMsg(getAmitReply(clean), 'ai-msg--bot');
      }, 340);
    };

    const toggleAi = (forceState) => {
      const willOpen = typeof forceState === 'boolean' ? forceState : aiPanel.hidden;
      if (willOpen) {
        aiPanel.hidden = false;
        aiFab.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(() => aiPanel.classList.add('is-open'));
        if (aiInput && window.innerWidth > 520) setTimeout(() => aiInput.focus(), 180);
      } else {
        aiPanel.classList.remove('is-open');
        aiFab.setAttribute('aria-expanded', 'false');
        setTimeout(() => {
          if (!aiPanel.classList.contains('is-open')) aiPanel.hidden = true;
        }, 230);
      }
    };

    aiFab.addEventListener('click', () => toggleAi());
    if (aiClose) aiClose.addEventListener('click', () => toggleAi(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !aiPanel.hidden) toggleAi(false);
    });

    aiChips.forEach((chip) => {
      chip.addEventListener('click', () => askQuestion(chip.dataset.prompt || chip.textContent));
    });

    if (aiForm && aiInput) {
      aiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = aiInput.value;
        aiInput.value = '';
        askQuestion(val);
      });
    }
  }

  // Reusable Case-Study Modal for all project cards
  const caseCards = Array.from(document.querySelectorAll('.project-card[data-project]'));
  const caseModal = document.getElementById('case-study-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  const caseStudies = {
    cricverse: {
      badge: 'Case Study · Flagship Project',
      title: 'CricVerse AI',
      sub: 'End-to-end Cricket Prediction & RAG Intelligence Platform',
      pipeline: [
        ['01', 'Cricsheet Data', 'Ball-by-ball 2005–2026'],
        ['02', 'CatBoost Models', 'Win classifier & score regressor'],
        ['03', 'FastAPI', 'Inference & RAG API layer'],
        ['04', 'Qwen3-1.7B RAG', 'Grounded chat & match summaries'],
        ['05', 'React', 'Interactive web dashboard'],
      ],
      metrics: [
        ['3 Formats', 'T20I, ODI & Test'],
        ['2 Models', 'Win % & Final Score'],
        ['4 Modules', 'Stats, ML, RAG & Summary'],
        ['21 Years', 'Cricsheet (2005–2026)'],
      ],
      previews: [
        [
          'RAG Match Chatbot',
          'Queries Qwen3-1.7B with retrieved team records and batter vs bowler stats across the last 10 matches for grounded answers.',
        ],
        [
          'Win & Score Predictor',
          'Uses live match-state features — run rate, wickets in hand, and overs left — to predict outcomes via CatBoost.',
        ],
        [
          'AI Match Summaries',
          'Generates concise narrative recaps and momentum highlights, persisted via Supabase. Live cricket API integration in progress.',
        ],
      ],
      tech: ['Python', 'Qwen3-1.7B', 'RAG', 'CatBoost', 'FastAPI', 'React', 'Supabase'],
    },
    ipl: {
      badge: 'Case Study · Machine Learning',
      title: 'IPL Win Probability Predictor',
      sub: 'Real-time second-innings win probability powered by LightGBM',
      pipeline: [
        ['01', 'IPL Dataset', '17 seasons (2008–2024)'],
        ['02', 'Feature Engg.', 'Match-state & run-rate features'],
        ['03', 'LightGBM', 'Gradient-boosted classifier'],
        ['04', 'Evaluation', '99.53% test accuracy'],
        ['05', 'Streamlit', 'Live web predictor UI'],
      ],
      metrics: [
        ['17 Seasons', '2008–2024 IPL Data'],
        ['99.53%', 'Model Accuracy'],
        ['LightGBM', 'Core ML Algorithm'],
        ['Streamlit', 'Interactive App'],
      ],
      previews: [
        [
          'Match-State Features',
          'Engineered runs left, balls remaining, wickets in hand, current run rate, and required run rate from historical deliveries.',
        ],
        [
          'High Accuracy',
          'Evaluated across 17 seasons of match situations, achieving 99.53% classification accuracy with fast inference.',
        ],
        [
          'Streamlit Interface',
          'Simple interactive controls let users simulate any chase scenario and view win probability instantly.',
        ],
      ],
      tech: ['Python', 'LightGBM', 'Pandas', 'scikit-learn', 'Streamlit'],
    },
    votesphere: {
      badge: 'Case Study · Mobile App',
      title: 'VoteSphere',
      sub: 'Real-time online voting platform built with Flutter & Firebase',
      pipeline: [
        ['01', 'Flutter UI', 'Cross-platform mobile app'],
        ['02', 'Firebase Auth', 'Verified email login'],
        ['03', 'Firestore', 'Candidate & ballot storage'],
        ['04', 'Live Stream', 'Real-time vote count'],
        ['05', 'Admin Panel', 'Poll & result dashboard'],
      ],
      metrics: [
        ['4+ Features', 'Auth, Vote, Live, Admin'],
        ['Real-Time', 'Instant Vote Tally'],
        ['Flutter', 'Dart Mobile UI'],
        ['Firebase', 'Auth & Cloud DB'],
      ],
      previews: [
        [
          'Email Login & Profiles',
          'Secure email authentication paired with clean candidate profile cards so voters can review details before voting.',
        ],
        [
          'Live Vote Counting',
          'Cloud Firestore streams update totals in real time as ballots are cast, eliminating manual tallying delays.',
        ],
        [
          'Admin Dashboard',
          'Dedicated dashboard for organizers to manage candidates, monitor turnout, and track live election status.',
        ],
      ],
      tech: ['Flutter', 'Dart', 'Firebase Auth', 'Cloud Firestore'],
    },
    'student-result': {
      badge: 'Case Study · Core System',
      title: 'Student Result Management',
      sub: 'Modular Python & SQLite system for academic record processing',
      pipeline: [
        ['01', 'Student Input', 'Enrollment & marks entry'],
        ['02', 'SQLite DB', 'Structured relational storage'],
        ['03', 'Processing', 'Validation & score engine'],
        ['04', 'Grading', 'Automated result calculation'],
        ['05', 'Result View', 'Quick student lookup'],
      ],
      metrics: [
        ['3 Modules', 'Records, Process & View'],
        ['SQLite', 'Embedded Relational DB'],
        ['Python', 'Clean Core Logic'],
        ['Offline', 'Zero-server Setup'],
      ],
      previews: [
        [
          'Student Records',
          'Handles adding, updating, and organizing student profiles and subject details in a clean relational SQLite schema.',
        ],
        [
          'Result Processing',
          'Automates mark aggregation, percentage calculation, and status evaluation with minimal manual errors.',
        ],
        [
          'Result Viewing',
          'Fast lookup view allows instant retrieval of processed marksheets and student performance summaries.',
        ],
      ],
      tech: ['Python', 'SQLite', 'SQL'],
    },
  };

  if (caseCards.length && caseModal) {
    const dialog = caseModal.querySelector('.modal-dialog');
    const badgeEl = caseModal.querySelector('.modal-header .project-badge');
    const titleEl = document.getElementById('case-study-title');
    const subEl = caseModal.querySelector('.modal-sub');
    const pipelineEl = caseModal.querySelector('.pipeline-flow');
    const metricsEl = caseModal.querySelector('.metrics-grid');
    const previewsEl = caseModal.querySelector('.preview-grid');
    const techEl = caseModal.querySelector('.modal-footer .tech-list');

    const renderModal = (key) => {
      const data = caseStudies[key] || caseStudies.cricverse;
      if (badgeEl) badgeEl.textContent = data.badge;
      if (titleEl) titleEl.textContent = data.title;
      if (subEl) subEl.textContent = data.sub;

      if (pipelineEl) {
        pipelineEl.innerHTML = data.pipeline
          .map(
            ([idx, name, desc], i) => `
              ${i > 0 ? '<span class="pipeline-arrow mono" aria-hidden="true">→</span>' : ''}
              <div class="pipeline-step">
                <span class="step-idx mono">${idx}</span>
                <strong>${name}</strong>
                <span>${desc}</span>
              </div>`
          )
          .join('');
      }

      if (metricsEl) {
        metricsEl.innerHTML = data.metrics
          .map(
            ([val, lbl]) => `
              <div class="metric-box">
                <span class="metric-val mono">${val}</span>
                <span class="metric-lbl">${lbl}</span>
              </div>`
          )
          .join('');
      }

      if (previewsEl) {
        previewsEl.innerHTML = data.previews
          .map(
            ([head, copy]) => `
              <div class="preview-card">
                <div class="preview-head mono">
                  <span class="preview-dot"></span>
                  ${head}
                </div>
                <p class="preview-copy">${copy}</p>
              </div>`
          )
          .join('');
      }

      if (techEl) {
        techEl.innerHTML = data.tech.map((t) => `<li>${t}</li>`).join('');
      }

      if (dialog) dialog.scrollTop = 0;
    };

    const openModal = (key) => {
      renderModal(key);
      caseModal.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => caseModal.classList.add('is-open'));
      if (modalCloseBtn) modalCloseBtn.focus();
    };

    const closeModal = () => {
      caseModal.classList.remove('is-open');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (!caseModal.classList.contains('is-open')) caseModal.hidden = true;
      }, 280);
    };

    caseCards.forEach((card) => {
      const key = card.dataset.project || 'cricverse';
      card.addEventListener('click', () => openModal(key));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(key);
        }
      });
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    caseModal.addEventListener('click', (e) => {
      if (e.target === caseModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && caseModal.classList.contains('is-open')) closeModal();
    });
  }

  // Subtle hero subtitle typing effect
  const typedEl = document.getElementById('typed-subtitle');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typedEl && !reducedMotion) {
    const phrases = [
      'I’m an aspiring AI Engineer.',
      'I build RAG & LLM apps.',
      'I train ML prediction models.',
    ];
    let pIdx = 0;
    let charIdx = phrases[0].length;
    let deleting = true;

    const tick = () => {
      const current = phrases[pIdx];
      if (!deleting) {
        charIdx++;
        typedEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 2200);
          return;
        }
        setTimeout(tick, 58);
      } else {
        charIdx--;
        typedEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 30);
      }
    };

    setTimeout(tick, 2400);
  }

  // Cursor spotlight animation on desktop pages & cards (skipped on touch devices)
  const isTouch = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const cursorGlow = document.getElementById('cursor-glow');
  if (!isTouch && cursorGlow) {
    let gx = window.innerWidth / 2;
    let gy = window.innerHeight / 2;
    let tx = gx;
    let ty = gy;
    let activeGlow = false;

    window.addEventListener(
      'pointermove',
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!activeGlow) {
          activeGlow = true;
          cursorGlow.style.opacity = '1';
        }
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      activeGlow = false;
      cursorGlow.style.opacity = '0';
    });

    const animateGlow = () => {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      cursorGlow.style.transform = `translate3d(${gx - 170}px, ${gy - 170}px, 0)`;
      requestAnimationFrame(animateGlow);
    };
    requestAnimationFrame(animateGlow);

    // Card surface cursor-follow sheen
    document.querySelectorAll('.glass-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }
})();
