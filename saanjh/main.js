/* Saanjh - shared interactions */
(() => {
  const doc = document;
  const body = doc.body;

  // Header scroll
  const header = doc.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Mobile nav
  const toggle = doc.querySelector('.nav-toggle');
  const nav = doc.querySelector('.nav-links');
  const closeNav = () => {
    body.classList.remove('nav-open');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    window.addEventListener('resize', () => { if (window.innerWidth > 1080) closeNav(); });
  }

  // Active nav link
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  doc.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    if (a.dataset.page.toLowerCase() === path) a.classList.add('active');
  });

  // Scroll reveal
  const revealItems = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
    revealItems.forEach(el => io.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('is-visible'));
  }

  // Animated counters
  const counters = doc.querySelectorAll('[data-count]');
  const formatNum = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1800;
    const start = performance.now();
    const isFloat = String(el.dataset.count).includes('.');
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      // ease out cubic
      const ease = 1 - Math.pow(1 - p, 3);
      const val = target * ease;
      el.textContent = prefix + (isFloat ? val.toFixed(1) : formatNum(Math.floor(val))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + (isFloat ? target.toFixed(1) : formatNum(target)) + suffix;
    };
    requestAnimationFrame(tick);
  };
  if (counters.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, {threshold: 0.4});
    counters.forEach(el => cio.observe(el));
  }

  // Donation amount selector
  const amountWrap = doc.querySelector('.amount-options');
  if (amountWrap) {
    const buttons = amountWrap.querySelectorAll('.amount-btn');
    const custom = doc.querySelector('#custom-amount');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (custom) {
          if (btn.dataset.amount === 'custom') {
            custom.focus();
          } else {
            custom.value = btn.dataset.amount;
          }
        }
      });
    });
    if (custom) {
      custom.addEventListener('input', () => {
        buttons.forEach(b => b.classList.toggle('active', b.dataset.amount === 'custom'));
      });
    }
  }

  // FAQ accordion
  doc.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // close others in same list
      const list = item.closest('.faq-list');
      if (list) {
        list.querySelectorAll('.faq-item.open').forEach(other => {
          if (other === item) return;
          other.classList.remove('open');
          const ob = other.querySelector('.faq-question');
          const oa = other.querySelector('.faq-answer');
          if (ob) ob.setAttribute('aria-expanded', 'false');
          if (oa) oa.style.maxHeight = '0px';
        });
      }
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : '0px';
    });
  });

  // Contact / donate form demo handler
  doc.querySelectorAll('form[data-demo]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      if (feedback) {
        feedback.textContent = form.dataset.success || 'Thank you! We will get back to you soon.';
        feedback.classList.add('show');
      }
      form.reset();
      // reset amount buttons
      const active = form.querySelector('.amount-btn.active');
      if (active && active.dataset.amount !== 'custom') {
        const custom = form.querySelector('#custom-amount');
        if (custom) custom.value = active.dataset.amount;
      }
      setTimeout(() => { if (feedback) feedback.classList.remove('show'); }, 6000);
    });
  });

  // Smooth anchor offset for fixed header
  doc.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = doc.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = (header ? header.offsetHeight : 0) + 20;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({top, behavior: 'smooth'});
    });
  });
})();
