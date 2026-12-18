(function () {
  'use strict';

  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var printBtn = document.getElementById('print-btn');
  var toast = document.getElementById('copy-toast');
  var dialog = document.getElementById('project-dialog');
  var dialogTitle = document.getElementById('dialog-title');
  var dialogBody = document.getElementById('dialog-body');
  var dialogGithub = document.getElementById('dialog-github');
  var dialogClose = document.getElementById('dialog-close');

  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Theme Toggle
     ------------------------------------------------------------------------ */
  function syncThemeState(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
  }

  syncThemeState(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      syncThemeState(next);
      try {
        localStorage.setItem('profile-theme', next);
      } catch (e) {
        // Ignore storage restrictions
      }
    });
  }

  /* ------------------------------------------------------------------------
     Print / Save PDF
     ------------------------------------------------------------------------ */
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     Copy-to-Clipboard Actions
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      var label = btn.getAttribute('data-copy-label') || 'Value';
      if (!value) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          function () {
            showToast(label + ' copied: ' + value);
          },
          function () {
            fallbackCopy(value, label);
          }
        );
      } else {
        fallbackCopy(value, label);
      }
    });
  });

  function fallbackCopy(value, label) {
    var input = document.createElement('textarea');
    input.value = value;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      showToast(label + ' copied: ' + value);
    } catch (e) {
      showToast('Copy unavailable — ' + value);
    }
    document.body.removeChild(input);
  }

  /* ------------------------------------------------------------------------
     Subtle Scroll Reveal
     ------------------------------------------------------------------------ */
  var reveals = document.querySelectorAll('.reveal');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Active Navigation Indicator
     ------------------------------------------------------------------------ */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.site-nav .nav-link');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            var isMatch = link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', isMatch);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     Project Architecture Dialog
     ------------------------------------------------------------------------ */
  var projectDetails = {
    medipulse: {
      title: 'MediPulse AI — Clinical Triage & Drug Interaction Assistant',
      github: 'https://github.com/Nilay161101/Medical-Chatbot',
      summary:
        'Designed as a privacy-preserving, client-side Clinical Decision Support System (CDSS) built between June 2026 and October 2026.',
      steps: [
        {
          label: '1. Rule-Based NLP & Emergency Triage',
          detail:
            'Parses natural-language symptom descriptions, resolves clinical intent, and flags time-critical emergencies such as heart attacks, strokes, and severe allergic reactions.'
        },
        {
          label: '2. Interactive Body Map & Vital Signs',
          detail:
            'Links anatomical region selection with real-time vital signs monitoring inside the client interface for structured symptom capture.'
        },
        {
          label: '3. Graph-Based Drug Interaction Checker',
          detail:
            'Models multi-medication relationships as a graph to catch drug conflicts, unsafe dosage combinations, and elevated bleeding risks.'
        },
        {
          label: '4. Web Speech API & Doctor Summary Export',
          detail:
            'Provides hands-free voice input and text-to-speech responses, generating concise medical summaries ready to share with physicians.'
        }
      ]
    },
    apexexpense: {
      title: 'ApexExpense — Personal Finance & Expense Tracker',
      github: 'https://github.com/Nilay161101/expense-tracker-application',
      summary:
        'Client-side analytics and personal expense tracking application built between June 2026 and October 2026.',
      steps: [
        {
          label: '1. Dataset Generation & Preprocessing',
          detail:
            'Creates and cleans synthetic transaction datasets, supporting CSV and JSON ingestion with persistent browser storage via LocalStorage.'
        },
        {
          label: '2. Trend Analysis & Heuristic Anomaly Detection',
          detail:
            'Applies trend analysis and heuristic-based scoring to identify unusual spending spikes and atypical transaction patterns.'
        },
        {
          label: '3. Chart.js Data Visualizations',
          detail:
            'Renders clear, responsive financial charts paired with interactive JavaScript event listeners and DOM state updates.'
        }
      ]
    }
  };

  function openProjectDialog(key) {
    var data = projectDetails[key];
    if (!data || !dialog) return;

    dialogTitle.textContent = data.title;
    dialogGithub.setAttribute('href', data.github);

    dialogBody.textContent = '';

    var intro = document.createElement('p');
    intro.textContent = data.summary;
    dialogBody.appendChild(intro);

    var flow = document.createElement('div');
    flow.className = 'arch-flow';

    data.steps.forEach(function (step) {
      var box = document.createElement('div');
      box.className = 'arch-step';

      var strong = document.createElement('strong');
      strong.textContent = step.label;

      var span = document.createElement('span');
      span.textContent = step.detail;

      box.appendChild(strong);
      box.appendChild(span);
      flow.appendChild(box);
    });

    dialogBody.appendChild(flow);
    dialog.showModal();
  }

  document.querySelectorAll('[data-project]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openProjectDialog(btn.getAttribute('data-project'));
    });
  });

  if (dialogClose && dialog) {
    dialogClose.addEventListener('click', function () {
      dialog.close();
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }
})();
