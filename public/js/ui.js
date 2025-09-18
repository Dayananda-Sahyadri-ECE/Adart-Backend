export function moneyINR(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
}

export function el(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

export function setActiveNav(id) {
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.getAttribute('data-nav') === id) a.classList.add('active');
    else a.classList.remove('active');
  });
}

export function bindDarkModeToggle() {
  const btn = document.getElementById('darkToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    document.documentElement.classList.toggle('light');
  });
}
