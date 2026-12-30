// HG-Tech Interactive UI Utilities (Native <dialog>, Lightbox, Mobile Drawer, Copy Buttons)

// 1. Progressive enhancement fallback for <dialog closedby="any"> on browsers without closedBy
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

// 2. Mobile navigation drawer
const mobileMenuBtn = document.querySelector('[data-mobile-menu-open]');
const mobileDrawer = document.getElementById('mobile-nav-drawer');
const mobileCloseBtn = document.querySelector('[data-mobile-menu-close]');

if (mobileMenuBtn && mobileDrawer) {
  mobileMenuBtn.addEventListener('click', () => {
    if (!mobileDrawer.open) {
      mobileDrawer.showModal();
    }
  });
}

if (mobileCloseBtn && mobileDrawer) {
  mobileCloseBtn.addEventListener('click', () => mobileDrawer.close());
}

// 3. Screenshot lightbox (<dialog>)
const lightbox = document.getElementById('image-lightbox');
const lightboxImg = lightbox?.querySelector('[data-lightbox-img]');
const lightboxTitle = lightbox?.querySelector('[data-lightbox-title]');
const lightboxClose = lightbox?.querySelector('[data-lightbox-close]');

if (lightbox && lightboxImg && lightboxTitle) {
  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const src = trigger.getAttribute('data-lightbox-src');
      const alt = trigger.getAttribute('data-lightbox-alt') || 'Screenshot preview';
      lightboxImg.src = src;
      lightboxImg.alt = alt;
      lightboxTitle.textContent = alt;
      lightbox.showModal();
    });
  });

  lightboxClose?.addEventListener('click', () => lightbox.close());
}

// 5. Light / Dark Mode Toggle (Two-state override synced with <meta name="color-scheme"> & localStorage)
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function getStoredScheme() {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function getSystemScheme() {
  return darkQuery.matches ? 'dark' : 'light';
}

function applyColorScheme(stored) {
  const effective = stored ?? getSystemScheme();
  if (colorSchemeMeta) {
    colorSchemeMeta.content = stored ?? 'light dark';
  }
  if (themeColorMeta) {
    themeColorMeta.content = effective === 'light' ? '#f8fafc' : '#06080d';
  }
}

applyColorScheme(getStoredScheme());

document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const current = getStoredScheme() ?? getSystemScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();
    try {
      if (target === system) {
        localStorage.removeItem('color-scheme');
        applyColorScheme(null);
      } else {
        localStorage.setItem('color-scheme', target);
        applyColorScheme(target);
      }
    } catch {
      applyColorScheme(target);
    }
  });
});

window.addEventListener('storage', (e) => {
  if (e.key === 'color-scheme') {
    applyColorScheme(getStoredScheme());
  }
});

darkQuery.addEventListener('change', () => {
  if (!getStoredScheme()) {
    applyColorScheme(null);
  }
});

document.querySelectorAll('[data-copy-text]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = btn.getAttribute('data-copy-text');
    if (!text) return;
    const originalLabel = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied!';
      btn.setAttribute('aria-label', 'Copied to clipboard');
      setTimeout(() => {
        btn.textContent = originalLabel;
        btn.removeAttribute('aria-label');
      }, 2000);
    } catch {
      const range = document.createRange();
      const codeEl = btn.closest('.copy-box')?.querySelector('code');
      if (codeEl) {
        range.selectNodeContents(codeEl);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      btn.textContent = 'Selected';
      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 2000);
    }
  });
});
