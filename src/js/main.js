// ─── Navbar: scroll effect ───────────────────────────────────────────────────
const navbar = document.getElementById('navbar');

function updateNavbar() {
  if (!navbar) return;
  if (window.scrollY > 60) {
    navbar.classList.add('shadow-lg', 'shadow-blue-900/30');
  } else {
    navbar.classList.remove('shadow-lg', 'shadow-blue-900/30');
  }
}

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

// ─── Mobile menu toggle ───────────────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
const iconOpen = document.getElementById('icon-open');
const iconClose = document.getElementById('icon-close');

hamburger?.addEventListener('click', () => {
  const isOpen = mobileMenu?.classList.toggle('hidden') === false;
  hamburger.setAttribute('aria-expanded', String(isOpen));
  iconOpen?.classList.toggle('hidden', isOpen);
  iconClose?.classList.toggle('hidden', !isOpen);
});

// Close mobile menu on nav link click
mobileMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    hamburger?.setAttribute('aria-expanded', 'false');
    iconOpen?.classList.remove('hidden');
    iconClose?.classList.add('hidden');
  });
});

// ─── Smooth scroll for anchor links ──────────────────────────────────────────
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    const offset = 80; // navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ─── Active nav link via IntersectionObserver ─────────────────────────────────
const sections = document.querySelectorAll<HTMLElement>('section[id]');
const navLinks = document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]');

if (sections.length && navLinks.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            // Map section IDs to nav hrefs
            const isActive =
              (id === 'hero' && href === '/') ||
              (id === 'galeria' && href === '/galeria') ||
              (id === 'contacto' && href === '/contacto');
            if (isActive) {
              link.classList.add('text-white', 'after:w-full');
              link.classList.remove('text-blue-100', 'after:w-0');
            }
          });
        }
      });
    },
    { rootMargin: '-50% 0px -50% 0px' }
  );

  sections.forEach((section) => observer.observe(section));
}
