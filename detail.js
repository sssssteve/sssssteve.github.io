(() => {
  const root = document.documentElement;
  let theme = 'light';
  try { theme = localStorage.getItem('dz-theme') === 'dark' ? 'dark' : 'light'; } catch {}
  root.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme');
    toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    toggle.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark';
      root.dataset.theme = dark ? 'dark' : 'light';
      toggle.setAttribute('aria-pressed', String(dark));
      try { localStorage.setItem('dz-theme', root.dataset.theme); } catch {}
    });
    const picker = document.querySelector('.trial-gallery select');
    if (picker) {
      const video = picker.closest('.trial-gallery').querySelector('video');
      picker.addEventListener('change', () => {
        video.src = picker.value;
        video.setAttribute('aria-label', picker.selectedOptions[0].textContent);
        video.load();
      });
    }
  });
})();
