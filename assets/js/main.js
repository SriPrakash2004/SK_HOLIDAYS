(() => {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-nav]');
  const isHomePage = /(?:^|\/)index\.html$/.test(window.location.pathname) || window.location.pathname.endsWith('/');

  if (nav) {
    const navItems = [
      { label: 'Home', homeHref: 'index.html', pageHref: '../index.html', current: isHomePage },
      { label: 'About Us', homeHref: '#about', pageHref: 'about.html', current: /\/about\.html$/.test(window.location.pathname) },
      { label: 'Our Car', homeHref: '#our-car', pageHref: '../index.html#our-car' },
      { label: 'Services', homeHref: 'pages/services.html', pageHref: 'services.html', current: /\/services\.html$/.test(window.location.pathname) },
      { label: 'Popular Routes', homeHref: 'pages/destinations.html', pageHref: 'destinations.html', current: /\/destinations\.html$/.test(window.location.pathname) },
      { label: 'Blog', homeHref: 'pages/blog.html', pageHref: 'blog.html', current: /\/blog(?:-[^/]*)?\.html$/.test(window.location.pathname) },
      { label: 'Contact', homeHref: 'pages/contact.html', pageHref: 'contact.html', current: /\/contact\.html$/.test(window.location.pathname) }
    ];

    nav.replaceChildren();
    navItems.forEach((item) => {
      const link = document.createElement('a');
      link.href = isHomePage ? item.homeHref : item.pageHref;
      link.textContent = item.label;
      if (item.current) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
      nav.append(link);
    });

    const bookingLink = document.createElement('a');
    bookingLink.className = 'button button-small';
    bookingLink.href = isHomePage ? '#booking' : '../index.html#booking';
    const bookingIcon = document.createElement('i');
    bookingIcon.className = 'fa-brands fa-whatsapp';
    bookingIcon.setAttribute('aria-hidden', 'true');
    bookingLink.append(bookingIcon, document.createTextNode(' Book Your Ride'));
    nav.append(bookingLink);
  }

  const setHeaderState = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  };

  const closeMenu = () => {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    nav.classList.remove('is-open');
    const icon = toggle.querySelector('i');
    if (icon) icon.className = 'fa-solid fa-bars';
  };

  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const willOpen = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
      toggle.setAttribute('aria-label', willOpen ? 'Close navigation menu' : 'Open navigation menu');
      const icon = toggle.querySelector('i');
      if (icon) icon.className = willOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  document.querySelectorAll('[data-route-link]').forEach((link) => {
    const destination = link.dataset.routeLink;
    if (!destination) return;
    const url = new URL(link.href, window.location.href);
    url.searchParams.set('destination', destination);
    url.hash = 'booking';
    link.href = url.href;
  });

  const revealSelectors = [
    '.hero-copy',
    '.hero-visual',
    '.page-hero .container',
    '.section-heading',
    '.route-card',
    '.service-card',
    '.why-grid > article',
    '.blog-card',
    '.blog-list-card',
    '.feature-grid > article',
    '.contact-card',
    '.route-list > article',
    '.content-grid > *',
    '.contact-layout > *',
    '.car-layout > *',
    '.booking-layout > *',
    '.two-column > *',
    '.blog-article',
    '.policy-copy'
  ];
  const revealTargets = document.querySelectorAll(revealSelectors.join(','));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealTargets.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    document.documentElement.classList.add('has-scroll-reveal');
    revealTargets.forEach((element) => {
      element.dataset.scrollReveal = '';
    });

    document.querySelectorAll('.route-grid, .service-grid, .why-grid, .blog-card-grid, .blog-list, .feature-grid, .contact-page-grid').forEach((group) => {
      Array.from(group.children).forEach((element, index) => {
        if (element.hasAttribute('data-scroll-reveal')) {
          element.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 70}ms`);
        }
      });
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    revealTargets.forEach((element) => revealObserver.observe(element));
  }
})();
