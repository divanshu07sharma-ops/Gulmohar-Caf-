const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const slides = $$('.hero-slide');
const slideNumber = $('#slideNumber');
let activeSlide = 0;
let slideTimer;

function showSlide(index) {
  if (!slides.length) return;
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle('is-active', slideIndex === activeSlide);
  });
  if (slideNumber) slideNumber.textContent = String(activeSlide + 1).padStart(2, '0');
}

function restartHeroTimer() {
  clearInterval(slideTimer);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    slideTimer = setInterval(() => showSlide(activeSlide + 1), 6500);
  }
}

$('#previousSlide')?.addEventListener('click', () => {
  showSlide(activeSlide - 1);
  restartHeroTimer();
});
$('#nextSlide')?.addEventListener('click', () => {
  showSlide(activeSlide + 1);
  restartHeroTimer();
});
restartHeroTimer();

const tickerTrack = $('.ticker-track');
if (tickerTrack) {
  tickerTrack.innerHTML += tickerTrack.innerHTML;
}

const menuTabs = $$('.menu-tabs button');
const menuItems = $$('.menu-item');

menuTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const category = tab.dataset.category;
    menuTabs.forEach(option => {
      const selected = option === tab;
      option.classList.toggle('is-selected', selected);
      option.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    menuItems.forEach(item => {
      item.classList.toggle(
        'is-hidden',
        category !== 'all' && item.dataset.category !== category
      );
    });
  });
});

const now = new Date();
const day = now.getDay();
const hour = now.getHours();
const weekend = day === 0 || day === 6;
const opens = weekend ? 8 : 9;
const closes = weekend ? 23 : 22;
const isOpen = hour >= opens && hour < closes;

const statusText = isOpen
  ? `Open today · Until ${closes - (closes > 12 ? 12 : 0)} pm`
  : hour < opens
    ? `Closed now · Opens at ${opens} am`
    : 'Closed now · Opens tomorrow';

if ($('#openStatus')) $('#openStatus').textContent = statusText;
if ($('#openStatusSide')) $('#openStatusSide').textContent = statusText;

const dateInput = $('input[name="date"]');
if (dateInput) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const date = String(now.getDate()).padStart(2, '0');
  const today = `${year}-${month}-${date}`;
  dateInput.min = today;
  dateInput.value = today;
}

const bookingTimeInput = $('input[name="time"]');

function updateBookingTimeLimits() {
  if (!dateInput || !bookingTimeInput) return;
  const selectedDate = new Date(`${dateInput.value}T12:00:00`);
  const isWeekend = selectedDate.getDay() === 0 || selectedDate.getDay() === 6;
  bookingTimeInput.min = isWeekend ? '08:00' : '09:00';
  bookingTimeInput.max = isWeekend ? '23:00' : '22:00';
  bookingTimeInput.setAttribute(
    'title',
    isWeekend ? 'Saturday–Sunday: 8 am to 11 pm' : 'Monday–Friday: 9 am to 10 pm'
  );
}

dateInput?.addEventListener('change', updateBookingTimeLimits);
updateBookingTimeLimits();

const bookingForm = $('#bookingForm');
bookingForm?.addEventListener('submit', event => {
  event.preventDefault();

  if (!bookingForm.reportValidity()) return;

  const values = Object.fromEntries(new FormData(bookingForm));
  const message = [
    'Hello Gulmohar Café!',
    `I'd like to reserve a table for ${values.guests}.`,
    `Name: ${values.name}`,
    `Date: ${values.date}`,
    `Time: ${values.time}`
  ].join('\n');

  window.open(
    `https://wa.me/919928269276?text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener,noreferrer'
  );
});

const deliveryForm = $('#deliveryForm');
deliveryForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!deliveryForm.reportValidity()) return;

  const values = Object.fromEntries(new FormData(deliveryForm));
  const message = [
    'Hello Gulmohar Café!',
    'I would like to place a home delivery order.',
    `Area/Postcode: ${values.area}`,
    `I am interested in: ${values.orderType}`
  ].join('\n');

  window.open(
    `https://wa.me/919928269276?text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener,noreferrer'
  );
});

const themeToggle = $('#themeToggle');
const savedTheme = localStorage.getItem('gulmohar-theme');
if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';

themeToggle?.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (isDark) {
    delete document.documentElement.dataset.theme;
    localStorage.setItem('gulmohar-theme', 'light');
    themeToggle.setAttribute('aria-label', 'Switch to dark theme');
  } else {
    document.documentElement.dataset.theme = 'dark';
    localStorage.setItem('gulmohar-theme', 'dark');
    themeToggle.setAttribute('aria-label', 'Switch to light theme');
  }
});

const menuButton = $('#menuButton');
const mobileMenu = $('#mobileMenu');

function closeMobileMenu() {
  menuButton?.classList.remove('is-open');
  mobileMenu?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open menu');
  mobileMenu?.setAttribute('aria-hidden', 'true');
}

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.classList.toggle('is-open');
  mobileMenu?.classList.toggle('is-open', isOpen);
  menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  mobileMenu?.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
});

$$('.mobile-menu a').forEach(link => link.addEventListener('click', closeMobileMenu));

const bag = new Map();
const bagButton = $('#bagButton');
const bagDrawer = $('#bagDrawer');
const bagOverlay = $('#bagOverlay');
const bagClose = $('#bagClose');
const bagItems = $('#bagItems');
const bagCount = $('#bagCount');
const drawerCount = $('#drawerCount');
const bagTotal = $('#bagTotal');
const bagCheckout = $('#bagCheckout');

function openBag() {
  bagDrawer?.classList.add('is-open');
  bagOverlay?.classList.add('is-open');
  bagDrawer?.setAttribute('aria-hidden', 'false');
  bagOverlay?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  bagClose?.focus();
}

function closeBag() {
  bagDrawer?.classList.remove('is-open');
  bagOverlay?.classList.remove('is-open');
  bagDrawer?.setAttribute('aria-hidden', 'true');
  bagOverlay?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  bagButton?.focus();
}

function formatRupees(value) {
  return `₹${value.toLocaleString('en-IN')}`;
}

function renderBag() {
  const entries = [...bag.values()];
  const itemCount = entries.reduce((sum, item) => sum + item.quantity, 0);
  const total = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (bagCount) bagCount.textContent = itemCount;
  if (drawerCount) drawerCount.textContent = itemCount;
  if (bagTotal) bagTotal.textContent = formatRupees(total);
  if (bagCheckout) bagCheckout.disabled = itemCount === 0;

  if (!bagItems) return;
  if (!entries.length) {
    bagItems.innerHTML = `
      <div class="bag-empty">
        <span>G</span>
        <p>Your bag is ready for something delicious.</p>
      </div>`;
    return;
  }

  bagItems.innerHTML = entries.map(item => `
    <div class="bag-row" data-name="${item.name}">
      <div>
        <h3>${item.name}</h3>
        <p>${formatRupees(item.price)} · 250 g</p>
      </div>
      <div>
        <div class="bag-controls">
          <button type="button" data-action="decrease" data-name="${item.name}" aria-label="Decrease ${item.name}">−</button>
          <strong>${item.quantity}</strong>
          <button type="button" data-action="increase" data-name="${item.name}" aria-label="Increase ${item.name}">+</button>
        </div>
        <button type="button" class="bag-remove" data-action="remove" data-name="${item.name}">Remove</button>
      </div>
    </div>`).join('');
}

$$('.quick-add').forEach(button => {
  button.addEventListener('click', () => {
    const name = button.dataset.product;
    const price = Number(button.dataset.price);
    const existing = bag.get(name);
    bag.set(name, {
      name,
      price,
      quantity: existing ? existing.quantity + 1 : 1
    });

    button.classList.add('is-added');
    button.textContent = '✓';
    clearTimeout(button.resetTimer);
    button.resetTimer = setTimeout(() => {
      button.classList.remove('is-added');
      button.textContent = '+';
    }, 1800);

    renderBag();
  });
});

bagItems?.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const name = control.dataset.name;
  const item = bag.get(name);
  if (!item) return;

  if (control.dataset.action === 'increase') item.quantity += 1;
  if (control.dataset.action === 'decrease') item.quantity -= 1;
  if (control.dataset.action === 'remove' || item.quantity <= 0) bag.delete(name);
  else bag.set(name, item);
  renderBag();
});

bagButton?.addEventListener('click', openBag);
bagClose?.addEventListener('click', closeBag);
bagOverlay?.addEventListener('click', closeBag);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bagDrawer?.classList.contains('is-open')) closeBag();
});

bagCheckout?.addEventListener('click', () => {
  if (!bag.size) return;
  const lines = [...bag.values()].map(item =>
    `${item.quantity} × ${item.name} — ${formatRupees(item.price * item.quantity)}`
  );
  const total = [...bag.values()].reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const message = [
    'Hello Gulmohar Café!',
    'I would like to order:',
    ...lines,
    `Subtotal: ${formatRupees(total)}`
  ].join('\n');

  window.open(
    `https://wa.me/919928269276?text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener,noreferrer'
  );
});

renderBag();

const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);

let scrollQueued = false;
window.addEventListener('scroll', () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    const available = document.documentElement.scrollHeight - innerHeight;
    const ratio = available > 0 ? scrollY / available : 0;
    progress.style.transform = `scaleX(${Math.min(Math.max(ratio, 0), 1)})`;
    scrollQueued = false;
  });
}, { passive: true });

const revealTargets = $$('.section-heading,.reason-card,.shop-heading,.product-card,.menu-intro,.menu-item,.visit-details,.booking-copy,.booking-form,.faq-section > div');
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealTargets.forEach(element => element.classList.add('is-visible'));
} else {
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal');
    element.style.setProperty('--reveal-delay', `${(index % 4) * 65}ms`);
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

  revealTargets.forEach(element => revealObserver.observe(element));
}

const sections = $$('#story,#menu,#shop,#visit').filter(Boolean);
const navLinks = $$('.main-nav a');

if ('IntersectionObserver' in window && sections.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle(
          'is-active',
          link.getAttribute('href') === `#${entry.target.id}`
        );
      });
    });
  }, { rootMargin: '-35% 0px -55%', threshold: 0 });

  sections.forEach(section => sectionObserver.observe(section));
}
const timeInput = $('input[name="time"]');

function setBookingHours() {
  const day = new Date(dateInput.value + 'T00:00').getDay();
  const isWeekend = day === 0 || day === 6;
  timeInput.min = isWeekend ? '08:00' : '09:00';
  timeInput.max = isWeekend ? '23:00' : '22:00';
}

dateInput.addEventListener('change', setBookingHours);
setBookingHours();