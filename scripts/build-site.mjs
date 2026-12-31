import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'd:/website';

const IMG_DIMS = {
  'logo.png': [1254, 1254],
  'radref-ui.png': [960, 540],
  'home-radref.png': [890, 500],
  'home-daw.png': [890, 500],
  'music-daw-card.png': [890, 500],
  'music-wpy-card.png': [1280, 719],
  'daw-1.png': [1280, 719],
  'daw-2.png': [1280, 728],
  'daw-3.png': [1280, 831],
  'daw-4.png': [1280, 831],
  'daw-5.png': [1280, 832],
  'daw-6.png': [1080, 1920],
  'wpy-1.png': [1280, 719],
  'wpy-2.png': [1280, 728],
  'wpy-3.png': [1280, 831],
  'wpy-4.png': [1165, 756],
  'wpy-5.png': [1165, 756],
  'wpy-6.png': [1000, 1024],
  'ce3b-1.png': [281, 426],
  'ce3b-2.png': [1178, 630],
  'ce2b-1.png': [276, 453],
  'ce2b-2.png': [1280, 696],
  'roblox-upstream.png': [500, 156],
  'vinyl-cats.png': [1024, 576],
  'gu-calc.png': [1024, 576],
  'cr-darkroom-hero.png': [1920, 1080],
  'cr-darkroom-features.png': [1920, 1080],
  'cr-darkroom-cover.png': [1200, 1600],
  'radcert-rt.png': [1280, 720],
};

function prefixFor(relPath) {
  const parts = relPath.split('/').filter(Boolean);
  const depth = Math.max(0, parts.length - 1);
  return depth === 0 ? './' : '../'.repeat(depth);
}

function imgTag(prefix, file, alt, { priority = false, lazy = true, className = '' } = {}) {
  const [w, h] = IMG_DIMS[file] || [1200, 675];
  const attrs = [
    `src="${prefix}assets/images/${file}"`,
    `alt="${alt}"`,
    `width="${w}"`,
    `height="${h}"`,
  ];
  if (priority) {
    attrs.push('fetchpriority="high"');
  } else if (lazy) {
    attrs.push('loading="lazy"');
  }
  if (className) {
    attrs.push(`class="${className}"`);
  }
  return `<img ${attrs.join(' ')}>`;
}

const ICONS = {
  chevron: `<svg class="nav-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  github: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  close: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  arrow: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8h9M8.5 3.5L13 8l-4.5 4.5"/></svg>`,
  external: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5H3.5v9h9v-3M9.5 2.5h4v4M13.5 2.5L7 9"/></svg>`,
  wave: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h2l2-6 4 12 4-10 2 6 2-2h4"/></svg>`,
  shield: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l8 4v6c0 5.25-3.4 9.74-8 11-4.6-1.26-8-5.75-8-11V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>`,
  gamepad: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/></svg>`,
  cpu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5"/></svg>`,
  sun: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
};

function renderPage({
  relPath,
  title,
  description,
  activeNav = '',
  extraScripts = [],
  includeLightbox = false,
  body,
}) {
  const p = prefixFor(relPath);
  const canonicalUrl = `https://www.hgtech.info/${relPath === 'index.html' ? '' : relPath.replace(/index\.html$/, '')}`;
  const isCurrent = (id) => (activeNav === id ? ' aria-current="page"' : '');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="https://www.hgtech.info/assets/images/logo.png">
  <meta name="color-scheme" content="light dark">
  <script>try{const s=localStorage.getItem('color-scheme');if(s==='light'||s==='dark')document.querySelector('meta[name="color-scheme"]').content=s;}catch{}</script>
  <meta name="theme-color" content="#06080d">
  <link rel="icon" type="image/png" href="${p}assets/images/logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${p}assets/css/styles.css">${
  relPath !== '404.html'
    ? `
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7870648914551113" crossorigin="anonymous"></script>`
    : ''
}
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${p}">
        <img src="${p}assets/images/logo.png" alt="HG-Tech logo" width="34" height="34">
        <span>HG-TECH</span>
      </a>

      <nav class="nav-desktop" aria-label="Primary navigation">
        <ul class="nav-list">
          <li class="nav-item">
            <a class="nav-link" href="${p}"${isCurrent('home')}>Home</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="${p}ndt/"${isCurrent('ndt')}>NDT ${ICONS.chevron}</a>
            <ul class="nav-dropdown" aria-label="NDT tools">
              <li>
                <a class="dropdown-link" href="${p}ndt/">
                  <span class="dropdown-title">NDT Engineering Suite</span>
                  <span class="dropdown-desc">Radiographic inspection &amp; field reference tools</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}ndt/radref-rt/">
                  <span class="dropdown-title">RadRef RT</span>
                  <span class="dropdown-desc">Reference Only — 16-bit DICONDE, NDT schools &amp; training</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}ndt/cr-darkroom/">
                  <span class="dropdown-title">CR Darkroom</span>
                  <span class="dropdown-desc">Coming Soon to Microsoft Store (Windows)</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}ndt/gu-calculator-geometric-unsharpness-rtcr/">
                  <span class="dropdown-title">GU Calculator (RT/CR)</span>
                  <span class="dropdown-desc">Interactive geometric unsharpness &amp; code check</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}ndt/radcert-rt/">
                  <span class="dropdown-title">RadCert RT</span>
                  <span class="dropdown-desc">ASNT SNT-TC-1A Level I–III exam prep &amp; flashcards</span>
                </a>
              </li>
            </ul>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="${p}music/"${isCurrent('music')}>Music ${ICONS.chevron}</a>
            <ul class="nav-dropdown" aria-label="Music software">
              <li>
                <a class="dropdown-link" href="${p}music/">
                  <span class="dropdown-title">Audio Suite Overview</span>
                  <span class="dropdown-desc">100% offline production &amp; 64-bit mastering</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}music/hgtech-audio-daw/">
                  <span class="dropdown-title">HGTECH Audio DAW</span>
                  <span class="dropdown-desc">Multi-track recorder, 3D steel mixer &amp; 8-pad sampler</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}music/mastering-wpy/">
                  <span class="dropdown-title">Mastering wPy</span>
                  <span class="dropdown-desc">5-stage offline studio mastering console</span>
                </a>
              </li>
            </ul>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="${p}plugins/"${isCurrent('plugins')}>Plug-ins ${ICONS.chevron}</a>
            <ul class="nav-dropdown" aria-label="VST3 and ReaPack plug-ins">
              <li>
                <a class="dropdown-link" href="${p}plugins/">
                  <span class="dropdown-title">All VST3 &amp; ReaPack</span>
                  <span class="dropdown-desc">Analog-modeled audio plug-ins for REAPER &amp; DAWs</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}vst3-daw-plug-ins-reapack/chorus-ensemble-lowtide-ce-3b-reapack-import-link/">
                  <span class="dropdown-title">Lowtide CE-3B</span>
                  <span class="dropdown-desc">Stereo bass chorus ensemble VST3 &amp; ReaPack</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}vst3-daw-plug-ins-reapack/bass-chorus-lowtide-ce-2b-reapack-import-link/">
                  <span class="dropdown-title">Lowtide CE-2B</span>
                  <span class="dropdown-desc">Analog BBD bass chorus VST3 &amp; ReaPack</span>
                </a>
              </li>
            </ul>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="${p}games/"${isCurrent('games')}>Games ${ICONS.chevron}</a>
            <ul class="nav-dropdown" aria-label="Games and interactive worlds">
              <li>
                <a class="dropdown-link" href="${p}games/">
                  <span class="dropdown-title">HG-Tech Arcade</span>
                  <span class="dropdown-desc">Vinyl Cats World Tour &amp; indie web games</span>
                </a>
              </li>
              <li>
                <a class="dropdown-link" href="${p}games/roblox/">
                  <span class="dropdown-title">Roblox — Upstream Madness</span>
                  <span class="dropdown-desc">Fast-paced survival swimmer across 4 worlds</span>
                </a>
              </li>
            </ul>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="${p}commission/"${isCurrent('commission')}>Commission</a>
          </li>
        </ul>
      </nav>

      <div class="header-actions">
        <a class="icon-btn" href="https://github.com/HEXCODE89" target="_blank" rel="noopener noreferrer" aria-label="HG-Tech on GitHub (HEXCODE89)">
          ${ICONS.github}
        </a>
        <a class="btn btn-primary btn-sm header-cta-desktop" href="${p}commission/">Start a Project</a>
        <button type="button" class="icon-btn mobile-menu-btn" data-mobile-menu-open aria-label="Open navigation menu" aria-controls="mobile-nav-drawer">
          ${ICONS.menu}
        </button>
      </div>
    </div>
  </header>

  <dialog id="mobile-nav-drawer" class="mobile-nav-dialog" closedby="any" aria-label="Site navigation">
    <div class="mobile-nav-head">
      <a class="brand" href="${p}">
        <img src="${p}assets/images/logo.png" alt="HG-Tech logo" width="30" height="30">
        <span>HG-TECH</span>
      </a>
      <button type="button" class="icon-btn" data-mobile-menu-close aria-label="Close navigation menu" autofocus>
        ${ICONS.close}
      </button>
    </div>
    <nav class="mobile-nav-body" aria-label="Mobile navigation">
      <div>
        <div class="mobile-nav-group-title">Overview</div>
        <ul class="mobile-nav-links">
          <li><a href="${p}"${isCurrent('home')}>Home</a></li>
          <li><a href="${p}commission/"${isCurrent('commission')}>Commission Work</a></li>
          <li><a href="${p}privacy-policy/"${isCurrent('privacy')}>Privacy Policy</a></li>
        </ul>
      </div>
      <div>
        <div class="mobile-nav-group-title">NDT Engineering</div>
        <ul class="mobile-nav-links">
          <li><a href="${p}ndt/">NDT Suite Overview</a></li>
          <li><a href="${p}ndt/radref-rt/">RadRef RT</a></li>
          <li><a href="${p}ndt/cr-darkroom/">CR Darkroom</a></li>
          <li><a href="${p}ndt/gu-calculator-geometric-unsharpness-rtcr/">GU Calculator (RT/CR)</a></li>
          <li><a href="${p}ndt/radcert-rt/">RadCert RT (Exam Prep)</a></li>
        </ul>
      </div>
      <div>
        <div class="mobile-nav-group-title">Audio &amp; VST3 Plug-ins</div>
        <ul class="mobile-nav-links">
          <li><a href="${p}music/">Audio Suite Overview</a></li>
          <li><a href="${p}music/hgtech-audio-daw/">HGTECH Audio DAW</a></li>
          <li><a href="${p}music/mastering-wpy/">Mastering wPy</a></li>
          <li><a href="${p}plugins/">VST3 &amp; ReaPack Hub</a></li>
          <li><a href="${p}vst3-daw-plug-ins-reapack/chorus-ensemble-lowtide-ce-3b-reapack-import-link/">Lowtide CE-3B</a></li>
          <li><a href="${p}vst3-daw-plug-ins-reapack/bass-chorus-lowtide-ce-2b-reapack-import-link/">Lowtide CE-2B</a></li>
        </ul>
      </div>
      <div>
        <div class="mobile-nav-group-title">Games</div>
        <ul class="mobile-nav-links">
          <li><a href="${p}games/">Interactive Arcade</a></li>
          <li><a href="${p}games/roblox/">Roblox — Upstream Madness</a></li>
        </ul>
      </div>
      <a class="btn btn-primary" href="${p}commission/">Request a Commission</a>
    </nav>
  </dialog>

  <main id="main-content">
    <div class="top-theme-bar no-print">
      <div class="container top-theme-bar-inner">
        <button type="button" class="theme-toggle theme-toggle-compact" data-theme-toggle>
          <span class="theme-opt theme-opt-light">${ICONS.sun}<span>Light mode</span><span class="sr-only"> — switch to light theme</span></span>
          <span class="theme-opt theme-opt-dark">${ICONS.moon}<span>Dark mode</span><span class="sr-only"> — switch to dark theme</span></span>
        </button>
      </div>
    </div>
${body}
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="${p}">
            <img src="${p}assets/images/logo.png" alt="HG-Tech logo" width="32" height="32" loading="lazy">
            <span>HG-TECH</span>
          </a>
          <p>Audio apps, NDT reference tools, music plug-ins, and arcade games—built cleanly for desktop, mobile, and the web.</p>
        </div>

        <div class="footer-col">
          <h4>NDT Engineering</h4>
          <ul class="footer-links">
            <li><a href="${p}ndt/">NDT Overview</a></li>
            <li><a href="${p}ndt/radref-rt/">RadRef RT</a></li>
            <li><a href="${p}ndt/cr-darkroom/">CR Darkroom</a></li>
            <li><a href="${p}ndt/gu-calculator-geometric-unsharpness-rtcr/">GU Calculator (RT/CR)</a></li>
            <li><a href="${p}ndt/radcert-rt/">RadCert RT (Exam Prep)</a></li>
            <li><a href="https://apps.microsoft.com/detail/9P038KK9TCRC" target="_blank" rel="noopener noreferrer">Microsoft Store</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Audio &amp; Plug-ins</h4>
          <ul class="footer-links">
            <li><a href="${p}music/">Audio Suite</a></li>
            <li><a href="${p}music/hgtech-audio-daw/">HGTECH Audio DAW</a></li>
            <li><a href="${p}music/mastering-wpy/">Mastering wPy</a></li>
            <li><a href="${p}plugins/">VST3 &amp; ReaPack Plug-ins</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Studio &amp; Legal</h4>
          <ul class="footer-links">
            <li><a href="${p}games/">Games &amp; Arcade</a></li>
            <li><a href="${p}commission/">Commission Work</a></li>
            <li><a href="https://github.com/HEXCODE89" target="_blank" rel="noopener noreferrer">GitHub (HEXCODE89)</a></li>
            <li><a href="mailto:hgtech.information@gmail.com">hgtech.information@gmail.com</a></li>
            <li><a href="${p}privacy-policy/">Privacy Policy</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>&copy; 2026 <a href="https://www.hgtech.info/">HG-Tech</a> &bull; All rights reserved.</span>
        <div style="display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap;">
          <a href="${p}privacy-policy/">Master Privacy Policy</a>
          <a href="mailto:hgtech.information@gmail.com">Contact Support</a>
          <button type="button" class="theme-toggle" data-theme-toggle>
            <span class="theme-opt theme-opt-light">${ICONS.sun}<span>Light mode</span><span class="sr-only"> — switch to light theme</span></span>
            <span class="theme-opt theme-opt-dark">${ICONS.moon}<span>Dark mode</span><span class="sr-only"> — switch to dark theme</span></span>
          </button>
        </div>
      </div>
    </div>
  </footer>
${
  includeLightbox
    ? `
  <dialog id="image-lightbox" class="lightbox-dialog" closedby="any" aria-labelledby="lightbox-caption-title">
    <div class="lightbox-bar">
      <h2 id="lightbox-caption-title" class="lightbox-title" data-lightbox-title>Screenshot Preview</h2>
      <button type="button" class="icon-btn" data-lightbox-close aria-label="Close image preview" autofocus>
        ${ICONS.close}
      </button>
    </div>
    <div class="lightbox-body">
      <img src="" alt="" data-lightbox-img>
    </div>
  </dialog>`
    : ''
}
  <script type="module" src="${p}assets/js/main.js"></script>
${extraScripts.map((s) => `  <script type="module" src="${p}${s}"></script>`).join('\n')}
</body>
</html>
`;
}

function redirectHtml(target, title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Redirecting — ${title}</title>
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="${target}">
</head>
<body style="background:#06080d;color:#f8fafc;font-family:system-ui,sans-serif;padding:2rem;">
  <p>Redirecting to <a href="${target}" style="color:#38bdf8;">${title}</a>…</p>
</body>
</html>
`;
}

// ============================================================================
// PAGE DEFINITIONS
// ============================================================================

const pages = [
  // 1. HOME
  {
    relPath: 'index.html',
    title: 'HG-Tech — Audio Tools, Reference NDT Utilities, Games & Custom Apps',
    description: 'Practical apps and tools across reference NDT utilities (RadRef RT, CR-Darkroom, GU Calculator, RadCert RT), audio production & mastering (HGTECH Audio DAW, Mastering wPy, Lowtide VST3), and arcade games—with offline and no-sign-in builds available.',
    activeNav: 'home',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <div class="hero-centered">
          <div class="eyebrow"><span class="dot"></span> Apps, Plug-ins &amp; Custom Tools</div>
          <h1>Good Ideas Into <span class="text-gradient">Useful Software</span></h1>
          <p class="hero-lead">
            Practical software built cleanly for desktop, mobile, and the web—including music and mastering apps, NDT study and reference tools, audio plug-ins, and arcade games. Need a tool that runs 100% offline or doesn't require sign-in? We can build it that way.
          </p>
          <div class="btn-group hero-actions">
            <a class="btn btn-primary btn-lg" href="#flagship">Explore Projects ${ICONS.arrow}</a>
            <a class="btn btn-secondary btn-lg" href="./commission/">Request a Commission</a>
          </div>
        </div>

        <div class="metrics-strip" aria-label="HG-Tech core approach">
          <div class="metric-item">
            <div class="metric-value">Offline-Capable</div>
            <div class="metric-label">We can build tools that run 100% offline when needed</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">Flexible Sign-In</div>
            <div class="metric-label">Build with user accounts—or zero sign-in required</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">Real Shipped Apps</div>
            <div class="metric-label">Desktop apps, mobile apps, plug-ins &amp; web games</div>
          </div>
          <div class="metric-item">
            <div class="metric-value">Direct 1-on-1 Work</div>
            <div class="metric-label">Talk straight to the person building your project</div>
          </div>
        </div>
      </div>
    </section>

    <section id="flagship" class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Featured Projects</div>
          <h2>Real Apps You Can Try Today</h2>
          <p>Every app here is built with a focus on clean design, reliability, and real everyday usefulness.</p>
        </div>

        <div class="grid-2">
          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('./', 'radref-ui.png', 'RadRef RT 16-bit NDT radiographic inspection and learning workstation interface', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Reference Only</span>
              <span class="pill pill-emerald">NDT Schools &amp; Training</span>
              <span class="pill">Microsoft Store</span>
              <span class="pill pill-amber">Android Coming Soon</span>
            </div>
            <h3>RadRef RT</h3>
            <p><strong>Reference Only</strong> — A 16-bit NDT radiographic inspection, metrology, and training workstation ideal for NDT schools, students, and radiographic technicians studying DICONDE imaging, Nadcap AC7114 workflows, and code compliance.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./ndt/radref-rt/">Explore RadRef RT ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-sm" href="https://apps.microsoft.com/detail/9P038KK9TCRC" target="_blank" rel="noopener noreferrer">Microsoft Store ${ICONS.external}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('./', 'daw-1.png', 'HGTECH Audio DAW offline multi-track digital audio workstation interface', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Offline DAW</span>
              <span class="pill pill-amber">Coming Soon to Google Play</span>
            </div>
            <h3>HGTECH Audio DAW</h3>
            <p>100% offline multi-track recording, non-destructive editing, 3D stainless steel mixer, 8-pad sampler, and built-in Mastering wPy — coming soon to Android on Google Play.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./music/hgtech-audio-daw/">Explore HGTECH Audio DAW ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-sm" href="./music/mastering-wpy/">Mastering wPy</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-band">
      <div class="container">
        <div class="section-header centered">
          <div class="eyebrow"><span class="dot"></span> Categories</div>
          <h2>Apps, Tools &amp; Games</h2>
          <p>Four focused areas—kept clean, practical, and easy to pick up and use.</p>
        </div>

        <div class="grid-4">
          <article class="card card-interactive">
            <div class="card-icon">${ICONS.wave}</div>
            <h3>Music &amp; Audio Plug-ins</h3>
            <p>Offline recording apps, mastering tools, and bass chorus plug-ins (Lowtide CE-2B / CE-3B) for musicians and producers.</p>
            <div class="card-footer">
              <a class="btn btn-ghost btn-sm" href="./music/">Audio Apps ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-icon">${ICONS.shield}</div>
            <h3>NDT Reference Tools</h3>
            <p>Simple radiographic calculators and study tools—like GU Calculator and RadRef RT (Reference Only)—for students and field reference.</p>
            <div class="card-footer">
              <a class="btn btn-ghost btn-sm" href="./ndt/">NDT Tools ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-icon">${ICONS.gamepad}</div>
            <h3>Indie Games</h3>
            <p>Fun browser games like Vinyl Cats - World Tour! and Roblox games like Upstream Madness made to jump in and play right away.</p>
            <div class="card-footer">
              <a class="btn btn-ghost btn-sm" href="./games/">Play Arcade ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-icon">${ICONS.cpu}</div>
            <h3>Custom Apps &amp; Tools</h3>
            <p>Small desktop, mobile, and web tools built 1-on-1 to match your idea—without agency pricing or unnecessary complexity.</p>
            <div class="card-footer">
              <a class="btn btn-ghost btn-sm" href="./commission/">Commissions ${ICONS.arrow}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Full Ecosystem</div>
          <h2>Explore More HG-Tech Software</h2>
        </div>

        <div class="grid-3">
          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('./', 'music-wpy-card.png', 'Mastering wPy 5-stage offline studio audio mastering console')}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">64-Bit DSP</span>
              <span class="pill">Desktop / Web / VST3</span>
            </div>
            <h3>Mastering wPy</h3>
            <p>5-stage offline studio audio mastering console with Mid/Side EQ, Opto+VCA dynamics, 4x transformer saturation, and ITU-R BS.1770-4 true-peak limiting.</p>
            <div class="card-footer">
              <a class="btn btn-secondary btn-sm" href="./music/mastering-wpy/">View Console ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('./', 'ce3b-2.png', 'Lowtide CE-3B stereo bass chorus ensemble VST3 plug-in interface')}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">VST3 / ReaPack</span>
              <span class="pill">Analog-Modeled</span>
            </div>
            <h3>Lowtide CE-3B &amp; CE-2B</h3>
            <p>Analog-modeled BBD bass chorus and stereo chorus ensemble VST3 plug-ins with stepped hardware controls and one-click REAPER ReaPack import.</p>
            <div class="card-footer">
              <a class="btn btn-secondary btn-sm" href="./plugins/">Get Plug-ins ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('./', 'vinyl-cats.png', 'Vinyl Cats World Tour 80s synth-wave arcade game title screen')}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Web &amp; Roblox</span>
              <span class="pill">Instant Play</span>
            </div>
            <h3>Interactive Arcade &amp; GU Calc</h3>
            <p>Jump straight into Vinyl Cats — World Tour!, Upstream Madness on Roblox, or our browser-native RT/CR Geometric Unsharpness calculator.</p>
            <div class="card-footer">
              <a class="btn btn-secondary btn-sm" href="./ndt/gu-calculator-geometric-unsharpness-rtcr/">GU Calculator</a>
              <a class="btn btn-ghost btn-sm" href="./games/">Games ${ICONS.arrow}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-tight">
      <div class="container">
        <div class="cta-panel">
          <div class="eyebrow"><span class="dot"></span> Work Together</div>
          <h2>Have an Idea You Want Built?</h2>
          <p>Whether it's a custom audio plug-in, a small app, a game, or a handy tool, you work directly 1-on-1 from the first idea to a finished, working build.</p>
          <div class="btn-group">
            <a class="btn btn-primary btn-lg" href="mailto:hgtech.information@gmail.com">Contact HG-Tech</a>
            <a class="btn btn-secondary btn-lg" href="https://github.com/HEXCODE89" target="_blank" rel="noopener noreferrer">${ICONS.github} View GitHub (HEXCODE89)</a>
            <a class="btn btn-secondary btn-lg" href="./commission/">Commission Work</a>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 2. NDT OVERVIEW
  {
    relPath: 'ndt/index.html',
    title: 'Non-Destructive Testing (NDT) Suite — HG-Tech',
    description: 'Radiographic engineering calculators and 16-bit RT/CR inspection workstations built for Nadcap AC7114, ASME, API, AWS, ASTM, and ISO workflows.',
    activeNav: 'ndt',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../">Home</a> <span>/</span> <span aria-current="page">NDT</span>
        </nav>
        <div class="eyebrow"><span class="dot"></span> Radiographic Engineering &amp; Inspection Suite</div>
        <h1>Non-Destructive Testing <span class="text-gradient">(NDT)</span></h1>
        <p class="hero-lead">
          Radiographic engineering calculators and 16-bit RT/CR inspection workstations engineered for field accuracy, immutable DICONDE workflows, and governing code compliance.
        </p>
        <div class="btn-group hero-actions">
          <a class="btn btn-primary btn-lg" href="./radref-rt/">Explore RadRef RT ${ICONS.arrow}</a>
          <a class="btn btn-secondary btn-lg" href="./radcert-rt/">Open RadCert RT Prep</a>
          <a class="btn btn-secondary btn-lg" href="./cr-darkroom/">CR Darkroom (Coming Soon)</a>
          <a class="btn btn-secondary btn-lg" href="./gu-calculator-geometric-unsharpness-rtcr/">Open GU Calculator</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2">
          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'radref-ui.png', 'RadRef RT 16-bit DICONDE radiographic inspection and educational workstation', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Reference Only</span>
              <span class="pill pill-emerald">NDT Schools &amp; Training</span>
              <span class="pill">Microsoft Store</span>
            </div>
            <h3>RadRef RT / CR Workstation</h3>
            <p><strong>Reference Only</strong> — Hands-on learning and reference workstation for NDT schools, instructors, and technicians featuring 16-bit DICONDE/film loading, CR window/level controls, zero-export volatile RAM, code reference checks, and printable PDF reports.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./radref-rt/">Explore RadRef RT ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-sm" href="https://apps.microsoft.com/detail/9P038KK9TCRC" target="_blank" rel="noopener noreferrer">Microsoft Store ${ICONS.external}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'cr-darkroom-hero.png', 'CR-Darkroom Windows Computed Radiography viewer with radiographic cross-section and histogram', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Reference Only</span>
              <span class="pill pill-amber">Coming Soon — Microsoft Store</span>
            </div>
            <h3>CR-Darkroom</h3>
            <p><strong>Reference Only</strong> — Windows 16-bit DICONDE &amp; TIFF darkroom viewer with offline AI screening, a built-in 11-standard NDT reference library, and support for adding your own custom encrypted defect databases.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./cr-darkroom/">Explore CR-Darkroom ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'gu-calc.png', 'GU Calculator RT/CR web app at gucalculator.com showing source and distance geometry inputs and beam spread diagram', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Interactive Web Tool</span>
              <span class="pill">Zero Install</span>
            </div>
            <h3>GU Calculator (Geometric Unsharpness RT/CR)</h3>
            <p>Precision RT/CR geometric unsharpness (<em>U<sub>g</sub></em>) calculator for field technicians verifying source-to-object distance (SOD), source-to-film distance (SFD), focal spot size, magnification, and governing radiographic code limits—complete with a live ray-geometry diagram and printable PDF report.</p>
            <ul class="feature-list" style="margin-top:1.15rem;">
              <li><strong>Instant Unit Switching:</strong> Toggle seamlessly between inches (in) and millimeters (mm).</li>
              <li><strong>Dual Distance Modes:</strong> Compute directly from <code>SOD &amp; OFD</code> or <code>SFD &amp; OFD</code>.</li>
              <li><strong>Code Limit Checks:</strong> Built-in ASME Sec. V, ASTM E1742, AWS D1.1, and API 1104 thresholds.</li>
            </ul>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./gu-calculator-geometric-unsharpness-rtcr/">Open GU Calculator ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-sm" href="https://gucalculator.com/" target="_blank" rel="noopener noreferrer">Visit gucalculator.com ${ICONS.external}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'radcert-rt.png', 'RadCert RT ASNT SNT-TC-1A Radiographic Testing Level I, II, and III study app dashboard', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Interactive Study App</span>
              <span class="pill pill-emerald">ASNT SNT-TC-1A</span>
              <span class="pill">Zero Install</span>
            </div>
            <h3>RadCert RT — NDT Radiographic Prep</h3>
            <p>Full-featured ASNT SNT-TC-1A Radiographic Testing (RT) certification study suite with 233 Level I, II, and III questions, interactive flashcards, timed &amp; tutor practice exams, shareable pass/fail scorecards, interactive H&amp;D curves, and field formula calculators.</p>
            <ul class="feature-list" style="margin-top:1.15rem;">
              <li><strong>233 Curated Questions:</strong> Level I (45), Level II ASNT Book A (143), and Level III (45).</li>
              <li><strong>Shareable Quiz Scorecards:</strong> Share any passed or failed result via native share, text summary, or PNG card.</li>
              <li><strong>Offline-Ready Reference Tools:</strong> Interactive Figures 1 &amp; 2 H&amp;D curves plus Ug, Inverse Square, Isotope Decay, and HVL calculators.</li>
            </ul>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./radcert-rt/">Open RadCert RT ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-sm" href="./radcert-rt/app/" target="_blank" rel="noopener noreferrer">Fullscreen App ${ICONS.external}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-band section-tight">
      <div class="container">
        <div class="section-header centered" style="margin-bottom:2rem;">
          <h2>Standards-Aligned Radiographic Engineering</h2>
          <p>Built around real-world aerospace, defense, pipeline, and structural inspection specifications.</p>
        </div>
        <div class="pill-row" style="justify-content:center;">
          <span class="pill pill-cyan">ASNT SNT-TC-1A</span>
          <span class="pill pill-cyan">Nadcap AC7114</span>
          <span class="pill pill-cyan">NAS 410</span>
          <span class="pill">ASME Sec. V / VIII</span>
          <span class="pill">API 1104</span>
          <span class="pill">AWS D1.1</span>
          <span class="pill">ASTM E155 / E1742 / E2597</span>
          <span class="pill">ASTM E2339 / E2699 DICONDE</span>
          <span class="pill">ISO 10675-1</span>
          <span class="pill">NIST SP 800-88 / 800-171</span>
        </div>
      </div>
    </section>`,
  },

  // 3. RADREF RT
  {
    relPath: 'ndt/radref-rt/index.html',
    title: 'RadRef RT — Reference Only 16-Bit NDT Learning & Inspection Workstation | HG-Tech',
    description: 'Reference Only — 16-bit NDT radiographic learning, metrology, Zero-Export volatile RAM, and Nadcap AC7114 reference workstation for NDT schools, training programs, Windows 10/11, and Android.',
    activeNav: 'ndt',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../">NDT</a> <span>/</span> <span aria-current="page">RadRef RT</span>
        </nav>

        <div class="hero-split">
          <div>
            <div class="eyebrow"><span class="dot"></span> Reference Only &bull; Built for NDT Schools &amp; Training</div>
            <h1>RadRef <span class="text-gradient">RT</span></h1>
            <p class="hero-lead">
              <strong>Reference Only</strong> — A 16-bit NDT radiographic inspection, metrology, and Nadcap AC7114 reference workstation engineered as a hands-on learning tool for NDT schools, technical colleges, and radiographic technicians across aerospace, defense, pipeline, and structural weld training.
            </p>
            <p style="margin-top:0.85rem;font-family:var(--font-mono);font-size:0.86rem;color:var(--accent-bright);">
              Windows 10/11 Desktop &middot; Android Coming Soon to Google Play
            </p>
            <div class="btn-group hero-actions">
              <a class="btn btn-primary btn-lg" href="https://apps.microsoft.com/detail/9P038KK9TCRC" target="_blank" rel="noopener noreferrer">Windows Download — Microsoft Store ${ICONS.external}</a>
              <a class="btn btn-secondary btn-lg" href="mailto:hgtech.information@gmail.com?subject=RadRef%20RT%20School%20%26%20Training%20Inquiry">School &amp; Classroom Inquiries</a>
            </div>
          </div>

          <div class="hero-media-frame">
            ${imgTag('../../', 'radref-ui.png', 'RadRef RT 16-bit NDT DICONDE radiographic inspection and metrology interface', { priority: true, lazy: false })}
          </div>
        </div>
      </div>
    </section>

    <section class="section section-tight">
      <div class="container">
        <div class="cta-panel" style="text-align:left;padding:clamp(1.75rem,3.5vw,2.75rem);">
          <div class="eyebrow eyebrow-emerald"><span class="dot"></span> Education &amp; Classroom Lab Ready</div>
          <h2 style="font-size:clamp(1.5rem,2.6vw,2.1rem);">Designed as a Practical Learning Tool for NDT Schools</h2>
          <p style="margin:0.85rem 0 1.4rem;max-width:72ch;">
            Give Level I &amp; II RT/CR trainees real-world hands-on experience with 16-bit DICONDE image review, window/level tuning, IQI scale calibration, ASTM E2597 ROI SNR measurement, and ASME/API/AWS/ASTM acceptance-criteria walkthroughs—all offline in a safe, <strong>Reference Only</strong> classroom environment.
          </p>
          <div class="grid-3" style="margin-bottom:1.5rem;">
            <div class="readout-cell">
              <div class="readout-cell-label">Classroom Metrology</div>
              <p style="font-size:0.88rem;margin-top:0.35rem;">Practice 2-point IQI calibration, calibrated mm/in calipers, and 96-point intensity profiles on real radiographs.</p>
            </div>
            <div class="readout-cell">
              <div class="readout-cell-label">Code Interpretation Practice</div>
              <p style="font-size:0.88rem;margin-top:0.35rem;">Walk students through ASME Sec. V/VIII, API 1104, AWS D1.1, and ASTM E155 reference criteria with printable circled PDF worksheets.</p>
            </div>
            <div class="readout-cell">
              <div class="readout-cell-label">Audit &amp; Role Discipline</div>
              <p style="font-size:0.88rem;margin-top:0.35rem;">Simulate Instructor/Admin &amp; Student/Technician sign-in gates and SHA-384 ALCOA+ custody habits from day one.</p>
            </div>
          </div>
          <div class="btn-group" style="justify-content:flex-start;">
            <a class="btn btn-primary btn-sm" href="mailto:hgtech.information@gmail.com?subject=RadRef%20RT%20NDT%20School%20Program">Request School Demo / Licensing</a>
            <a class="btn btn-secondary btn-sm" href="../gu-calculator-geometric-unsharpness-rtcr/">Pair with GU Calculator</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Core Capabilities</div>
          <h2>Engineered for Zero-Export Compliance &amp; Metrology</h2>
          <p>Every subsystem in RadRef RT is designed from the ground up for immutable pixel fidelity, operator accountability, and defense-grade data protection.</p>
        </div>

        <div class="grid-3">
          <article class="card">
            <div class="card-num">01 / IMAGING</div>
            <h3>16-Bit DICONDE &amp; Film Viewer</h3>
            <p>Preserves raw Tag <code>(7FE0,0010)</code> pixel arrays immutably with non-destructive GSPS overlays and 16-bit window/level presets.</p>
          </article>

          <article class="card">
            <div class="card-num">02 / MEMORY SECURITY</div>
            <h3>Zero-Export Volatile RAM</h3>
            <p>Active DICONDE buffers remain strictly inside encrypted volatile RAM with NIST SP 800-88 Rev. 2 cryptographic erasure.</p>
          </article>

          <article class="card">
            <div class="card-num">03 / ACCESS CONTROL</div>
            <h3>Nadcap AC7114 &amp; NAS 410 Compliance</h3>
            <p>Mandatory first-run Administrator setup, Technician/Admin sign-in gate, and certification-gated RBAC/ABAC controls.</p>
          </article>

          <article class="card">
            <div class="card-num">04 / CUSTODY</div>
            <h3>SHA-384 ALCOA+ Audit Trail</h3>
            <p>Tamper-evident hash-chained custody log, Merkle anchoring, and air-gapped <code>.radpkg</code> offline auditor verification.</p>
          </article>

          <article class="card">
            <div class="card-num">05 / MEASUREMENT</div>
            <h3>Calibrated mm / in Metrology</h3>
            <p>Calibrated calipers, 2-point IQI scale calibration (mm/in), ASTM E2597 ROI SNR boxes, and 96-point line profiles.</p>
          </article>

          <article class="card">
            <div class="card-num">06 / DIAGNOSTICS</div>
            <h3>Multi-Pass AI &amp; Acceptance Code Review</h3>
            <p>Quick &amp; 3-pass indication diagnostics against ASME V/VIII, API 1104, AWS D1.1, and ASTM E155 criteria.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-band">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Operational Flow</div>
          <h2>How RadRef RT Works (4-Step Workflow)</h2>
        </div>

        <div class="grid-4">
          <article class="card">
            <div class="card-num">STEP 01</div>
            <h3>First-Run Admin Provisioning &amp; Role Sign-In</h3>
            <p>Create your Administrator ID and PIN on first launch, authorize Technician Operator IDs, and sign in by role.</p>
          </article>

          <article class="card">
            <div class="card-num">STEP 02</div>
            <h3>Zero-Export Capture &amp; Ingestion</h3>
            <p>Load 16-bit DICONDE (<code>.dcm</code>) or film photos directly into encrypted volatile RAM bound to the verified Operator ID and capture SHA-384 checksum.</p>
          </article>

          <article class="card">
            <div class="card-num">STEP 03</div>
            <h3>Metrology &amp; AI Criteria Review</h3>
            <p>Measure with calibrated mm/in calipers, ROI SNR boxes, and 96-point profiles, then run Quick or 3-Pass AI analysis against ASME, API, AWS, or ASTM codes.</p>
          </article>

          <article class="card">
            <div class="card-num">STEP 04</div>
            <h3>ALCOA+ Custody &amp; Air-Gapped Audit</h3>
            <p>Every action is hash-chained with SHA-384 and verifiable offline via self-contained <code>.radpkg</code> auditor packages.</p>
          </article>
        </div>

        <div class="accordion-stack" style="margin-top:2.5rem;">
          <details class="accordion" open>
            <summary>Security, Compliance &amp; Windows DRM Architecture</summary>
            <div class="accordion-body">
              <p>Engineered for zero-export defense and aerospace workflows:</p>
              <ul class="feature-list" style="margin-top:0.85rem;">
                <li><strong>DICONDE Immutability:</strong> ASTM E2339 / E2699 preservation of original pixel data with non-destructive GSPS overlays.</li>
                <li><strong>Defense &amp; Export Readiness:</strong> NIST SP 800-171 &amp; ITAR 22 CFR 120–130 readiness with hardware clock anti-rollback.</li>
                <li><strong>Windows 10/11 Licensing:</strong> CNG/DPAPI hardware-bound Ed25519 licensing packaged via MSIX with automated Microsoft Store delta updates.</li>
                <li><strong>Android Screen Protection:</strong> Hardware-enforced <code>FLAG_SECURE</code> screen-capture blocking on mobile builds.</li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </section>`,
  },

  // 3B. CR DARKROOM (COMING SOON — WINDOWS / MICROSOFT STORE)
  {
    relPath: 'ndt/cr-darkroom/index.html',
    title: 'CR-Darkroom — Reference-Only CR Viewer, AI Screening & Custom Databases | HG-Tech',
    description: 'Reference Only — Windows 16-bit DICONDE & TIFF Computed Radiography darkroom viewer with offline AI screening, 11-standard reference library database, and custom customer-isolated defect databases. Coming soon to Microsoft Store.',
    activeNav: 'ndt',
    includeLightbox: true,
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../">NDT</a> <span>/</span> <span aria-current="page">CR-Darkroom</span>
        </nav>

        <div class="hero-split">
          <div>
            <div class="eyebrow eyebrow-amber"><span class="dot"></span> Reference Only &bull; Coming Soon to Microsoft Store (Windows)</div>
            <h1>CR-<span class="text-gradient">Darkroom</span></h1>
            <p class="hero-lead">
              <strong>Reference Only</strong> — A 16-bit DICONDE &amp; TIFF Computed Radiography darkroom app for Windows with offline AI analysis (strictly for preliminary reference), a built-in 11-standard NDT library database, and encrypted support for integrating your own custom defect databases.
            </p>
            <p style="margin-top:0.85rem;font-size:0.88rem;color:var(--text-muted);">
              For informational, educational, and preliminary reference use only — always verify all findings independently with qualified, certified NDT personnel.
            </p>
            <div class="btn-group hero-actions">
              <a class="btn btn-primary btn-lg" href="#launch-waitlist">Notify Me on Launch ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-lg" href="../radref-rt/">Also See RadRef RT</a>
            </div>
          </div>

          <div class="hero-media-frame">
            ${imgTag('../../', 'cr-darkroom-hero.png', 'CR-Darkroom Windows Computed Radiography darkroom interface preview', { priority: true, lazy: false })}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Core Features</div>
          <h2>Reference-Only AI, Standard Libraries &amp; Custom Databases</h2>
          <p>Built for Windows 10 and 11 with a zero-glare grayscale darkroom interface, local-first analysis, and clear Reference-Only safeguards.</p>
        </div>

        <div class="grid-3">
          <article class="card">
            <div class="card-num">01 / REFERENCE-ONLY AI</div>
            <h3>Local &amp; Optional AI Analysis</h3>
            <p>Run offline computer-vision anomaly pre-scans—or pair with local Ollama or optional opt-in Vision AI—to highlight areas of interest for preliminary study and reference. External cloud AI is disabled by default, and all AI outputs are strictly <strong>Reference Only</strong>.</p>
          </article>

          <article class="card">
            <div class="card-num">02 / BUILT-IN DATABASES</div>
            <h3>11-Standard Reference Library</h3>
            <p>Ships with an expanded offline database covering <strong>11 NDT standards</strong> (ASME VIII UW-51, ASME B31.3, API 1104, AWS D1.1, AASHTO/AWS D1.5, ISO 10675-1/2, ASTM E155, E446/E186/E280, E1742, and E2698/E2445), <strong>21 discontinuity profiles</strong>, and <strong>13 film &amp; CR artifact rule-outs</strong>.</p>
          </article>

          <article class="card">
            <div class="card-num">03 / CUSTOM DATABASES</div>
            <h3>Integrate Your Own Databases</h3>
            <p>Build and integrate your own custom reference and defect libraries tailored to your specific parts, customers, or training programs—stored inside customer-isolated, <strong>AES-256-GCM encrypted</strong> local vaults.</p>
          </article>

          <article class="card">
            <div class="card-num">04 / DARKROOM VIEWER</div>
            <h3>Pure Achromatic 16-Bit Viewing</h3>
            <p>Open ASTM E2339 DICONDE (<code>.dcm</code>) and 16-bit TIFF files read-only with SHA-256 integrity verification, 16-bit Window/Level histograms, GA/GS curves, Dynamic Range Compression, Split-Curtain &amp; Blink A/B compare, and Magnifier Loupe.</p>
          </article>

          <article class="card">
            <div class="card-num">05 / METROLOGY</div>
            <h3>Calibrated Measurements &amp; ROI</h3>
            <p>Place calibrated linear calipers (mm / inches), angle protractors, rectangular or elliptical ROI SNR &amp; CNR boxes, and line intensity profiles directly on raw 14/16-bit pixel data.</p>
          </article>

          <article class="card">
            <div class="card-num">06 / SAFEGUARDS</div>
            <h3>Built-In Reference-Only Notices</h3>
            <p>Every workspace view, exported annotated PNG snapshot, and printable HTML/PDF report carries clear <strong>Reference Only — Verify Independently</strong> banners to keep training and preliminary review unmistakably distinct from formal certification.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-band">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Release Visuals</div>
          <h2>CR-Darkroom Artwork &amp; Preview</h2>
          <p>Click any image to view full resolution.</p>
        </div>

        <div class="gallery-grid">
          <button type="button" class="gallery-item" data-lightbox-src="../../assets/images/cr-darkroom-hero.png" data-lightbox-alt="CR-Darkroom — Windows Computed Radiography Hero Visual">
            ${imgTag('../../', 'cr-darkroom-hero.png', 'CR-Darkroom Windows Computed Radiography hero graphic')}
            <span class="gallery-caption"><span>CR-Darkroom Hero</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
          </button>

          <button type="button" class="gallery-item" data-lightbox-src="../../assets/images/cr-darkroom-features.png" data-lightbox-alt="CR-Darkroom — 14/16-Bit DICONDE, Offline AI & Encrypted Vault Highlights">
            ${imgTag('../../', 'cr-darkroom-features.png', 'CR-Darkroom feature card showing DICONDE, Offline AI, and AES-256-GCM Vault')}
            <span class="gallery-caption"><span>Core Capabilities</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
          </button>

          <button type="button" class="gallery-item gallery-item-tall" data-lightbox-src="../../assets/images/cr-darkroom-cover.png" data-lightbox-alt="CR-Darkroom — Store Cover Artwork">
            ${imgTag('../../', 'cr-darkroom-cover.png', 'CR-Darkroom radiographic turbine cover art')}
            <span class="gallery-caption"><span>Store Cover Art</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
          </button>
        </div>
      </div>
    </section>

    <section id="launch-waitlist" class="section">
      <div class="container-narrow">
        <div class="section-header centered">
          <div class="eyebrow eyebrow-amber"><span class="dot"></span> Microsoft Store Launch Waitlist</div>
          <h2>Get Notified When CR-Darkroom Launches</h2>
          <p>Leave your name and email below to receive a one-time notification from <strong>hgtech.information@gmail.com</strong> as soon as CR-Darkroom goes live on the Microsoft Store for Windows 10 &amp; 11.</p>
        </div>

        <div class="embed-frame">
          <iframe
            src="https://docs.google.com/forms/d/e/1FAIpQLSc5PHCJdDhtSdrq-aVqYtOxm1znHV8OebNiUJCtee30koPVSA/viewform?embedded=true"
            title="CR-Darkroom Launch Notification Sign-Up Form"
            loading="lazy"
            height="720"
            style="width:100%;max-width:100%;min-height:680px;"
          >Loading waitlist form&hellip;</iframe>
        </div>

        <div class="btn-group" style="justify-content:center;margin-top:1.75rem;">
          <a class="btn btn-primary" href="https://docs.google.com/forms/d/e/1FAIpQLSc5PHCJdDhtSdrq-aVqYtOxm1znHV8OebNiUJCtee30koPVSA/viewform" target="_blank" rel="noopener noreferrer">Open Form in New Tab ${ICONS.external}</a>
          <a class="btn btn-secondary" href="../">Back to NDT Tools</a>
        </div>
      </div>
    </section>`,
  },

  // 4. RADCERT RT — ASNT SNT-TC-1A RADIOGRAPHIC PREP
  {
    relPath: 'ndt/radcert-rt/index.html',
    title: 'RadCert RT — ASNT SNT-TC-1A Radiographic Testing Prep | HG-Tech',
    description: 'Interactive ASNT SNT-TC-1A Radiographic Testing (RT) certification study app with 233 Level I, II, and III flashcards, timed practice exams, shareable pass/fail scorecards, H&D curves, and RT formula calculators.',
    activeNav: 'ndt',
    body: `
    <section class="hero bg-grid" style="padding-block:clamp(2.5rem,5vw,4rem);">
      <div class="container hero-inner">
        <nav class="breadcrumbs no-print" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../">NDT</a> <span>/</span> <span aria-current="page">RadCert RT</span>
        </nav>
        <div class="hero-split">
          <div>
            <div class="eyebrow"><span class="dot"></span> ASNT SNT-TC-1A Certification Prep</div>
            <h1>RadCert RT — <span class="text-gradient">NDT Radiographic Prep</span></h1>
            <p class="hero-lead">
              Study for ASNT SNT-TC-1A Radiographic Testing Level I, II, and III certification with 233 questions, spaced-review flashcards, timed exams, shareable pass/fail results, digitized H&amp;D curves, and live RT calculators—100% browser-based with local progress storage.
            </p>
            <div class="btn-group hero-actions no-print" style="margin-top:1.35rem;">
              <a class="btn btn-primary" href="#radcert-app">Launch Study App Below ${ICONS.arrow}</a>
              <a class="btn btn-secondary" href="./app/" target="_blank" rel="noopener noreferrer">Open Fullscreen App ${ICONS.external}</a>
              <a class="btn btn-secondary" href="../">Back to NDT Suite</a>
            </div>
          </div>

          <a class="hero-media-frame no-print" href="./app/" target="_blank" rel="noopener noreferrer" aria-label="Open RadCert RT fullscreen study app">
            ${imgTag('../../', 'radcert-rt.png', 'RadCert RT dashboard showing Level II Radiographic Testing readiness metrics and topic mastery breakdown', { priority: true, lazy: false })}
          </a>
        </div>
      </div>
    </section>

    <section id="radcert-app" class="section section-tight">
      <div class="container">
        <div class="section-header" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1rem;margin-bottom:1.5rem;">
          <div>
            <div class="eyebrow"><span class="dot"></span> Live Interactive Web App</div>
            <h2>Interactive RadCert RT Study Suite</h2>
            <p>All study progress, bookmarks, notes, and exam history save locally in your browser with one-click JSON export/import and shareable result cards.</p>
          </div>
          <a class="btn btn-secondary btn-sm" href="./app/" target="_blank" rel="noopener noreferrer">Open Fullscreen ${ICONS.external}</a>
        </div>

        <div class="embed-frame">
          <iframe
            src="./app/"
            title="RadCert RT — ASNT SNT-TC-1A Radiographic Testing Prep App"
            allow="clipboard-write; web-share"
            loading="eager"
          ></iframe>
        </div>
      </div>
    </section>

    <section class="section section-band section-tight">
      <div class="container">
        <div class="grid-3">
          <article class="card">
            <div class="pill-row">
              <span class="pill pill-cyan">233 Questions</span>
              <span class="pill">Levels I · II · III</span>
            </div>
            <h3>Complete ASNT RT Question Bank</h3>
            <p>Covers all six radiographic testing domains: Radiation Physics &amp; Sources, X-Ray Equipment &amp; Tubes, Film/Screens &amp; Processing, Geometry/Contrast &amp; IQIs, Calculations &amp; Exposure, and Safety &amp; Evaluation.</p>
          </article>

          <article class="card">
            <div class="pill-row">
              <span class="pill pill-emerald">Pass &amp; Fail Sharing</span>
              <span class="pill">PNG &amp; Text</span>
            </div>
            <h3>Shareable Quiz Results</h3>
            <p>Share any completed Timed Exam or Tutor Mode result—whether passed or below the 80% ASNT benchmark—via native device share, formatted clipboard summary, or downloadable 1200&times;630 PNG scorecard.</p>
          </article>

          <article class="card">
            <div class="pill-row">
              <span class="pill pill-cyan">Figures 1 &amp; 2</span>
              <span class="pill">Field Formulas</span>
            </div>
            <h3>H&amp;D Curves &amp; RT Calculators</h3>
            <p>Inspect digitized ASNT Book A characteristic curves (Automatic vs. Manual processing) with a live density slider, plus built-in Geometric Unsharpness, Inverse Square Law, Isotope Decay, HVL Shielding, and in/mm converters.</p>
          </article>
        </div>
      </div>
    </section>`,
  },

  // 5. GU CALCULATOR (NATIVE REBUILD — FIXES BROKEN GOOGLE SITES EMBED!)
  {
    relPath: 'ndt/gu-calculator-geometric-unsharpness-rtcr/index.html',
    title: 'GU Calculator — Geometric Unsharpness (RT/CR) | HG-Tech',
    description: 'Interactive RT/CR geometric unsharpness (Ug) calculator with in/mm conversion, ASME/ASTM/AWS/API code checks, printable PDF report, and direct link to gucalculator.com.',
    activeNav: 'ndt',
    extraScripts: ['assets/js/gu-calculator.js'],
    body: `
    <section class="hero bg-grid" style="padding-block:clamp(2.5rem,5vw,4rem);">
      <div class="container hero-inner">
        <nav class="breadcrumbs no-print" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../">NDT</a> <span>/</span> <span aria-current="page">GU Calculator</span>
        </nav>
        <div class="hero-split">
          <div>
            <div class="eyebrow"><span class="dot"></span> RT / CR Radiographic Calculator</div>
            <h1>GU Calculator <span class="text-gradient">(RT/CR)</span></h1>
            <p class="hero-lead">
              Compute Geometric Unsharpness (<em>U<sub>g</sub> = F &times; OFD / SOD</em>), magnification (<em>M</em>), and minimum required source-to-object distance against governing radiographic code limits—right here or in the full app at <strong>gucalculator.com</strong>.
            </p>
            <div class="btn-group hero-actions no-print" style="margin-top:1.35rem;">
              <a class="btn btn-primary" href="https://gucalculator.com/" target="_blank" rel="noopener noreferrer">Open Official gucalculator.com ${ICONS.external}</a>
              <a class="btn btn-secondary" href="../radref-rt/">Explore RadRef RT</a>
            </div>
          </div>

          <a class="hero-media-frame no-print" href="https://gucalculator.com/" target="_blank" rel="noopener noreferrer" aria-label="Open full GU Calculator app at gucalculator.com">
            ${imgTag('../../', 'gu-calc.png', 'Screenshot of gucalculator.com showing Source & Distance Geometry inputs, Derived Geometry cards, and Beam Spread visualization', { priority: true, lazy: false })}
          </a>
        </div>
      </div>
    </section>

    <section class="section section-tight">
      <div class="container">
        <div class="calc-layout">
          <div class="calc-panel">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem;">
              <div>
                <h2 style="font-size:1.3rem;">Exposure Parameters</h2>
                <p style="font-size:0.86rem;margin-top:0.2rem;">Switch units or input distance mode at any time.</p>
              </div>
              <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
                <div class="segmented-control" role="group" aria-label="Unit system">
                  <button type="button" class="segmented-btn" data-unit="in" aria-pressed="true">in</button>
                  <button type="button" class="segmented-btn" data-unit="mm" aria-pressed="false">mm</button>
                </div>
                <div class="segmented-control" role="group" aria-label="Distance entry mode">
                  <button type="button" class="segmented-btn" data-mode="sod" aria-pressed="true">SOD &amp; OFD</button>
                  <button type="button" class="segmented-btn" data-mode="sfd" aria-pressed="false">SFD &amp; OFD</button>
                </div>
              </div>
            </div>

            <form class="form-grid" onsubmit="return false;">
              <div class="field-group">
                <label class="field-label" for="calc-focal">
                  <span>F — Effective Focal Spot Size</span>
                  <span class="field-hint">Units: <span data-unit-label>in</span></span>
                </label>
                <input id="calc-focal" class="field-input" type="number" step="0.005" min="0.001" value="0.125">
              </div>

              <div class="field-group">
                <label class="field-label" for="calc-dist-primary">
                  <span id="calc-dist-primary-label">SOD — Source-to-Object Distance</span>
                  <span class="field-hint">Units: <span data-unit-label>in</span></span>
                </label>
                <input id="calc-dist-primary" class="field-input" type="number" step="0.5" min="0.1" value="34.0">
              </div>

              <div class="field-group">
                <label class="field-label" for="calc-ofd">
                  <span>OFD (t) — Object-to-Film / Detector Distance</span>
                  <span class="field-hint">Units: <span data-unit-label>in</span></span>
                </label>
                <input id="calc-ofd" class="field-input" type="number" step="0.05" min="0" value="1.5">
              </div>

              <div class="field-group">
                <label class="field-label" for="calc-preset">
                  <span>Governing Code Limit (Max U<sub>g</sub>)</span>
                  <span class="field-hint">Reference Check</span>
                </label>
                <select id="calc-preset" class="field-select">
                  <option value="asme-under2">ASME Sec. V Art. 2 — Material &lt; 2 in (0.020 in / 0.51 mm)</option>
                  <option value="asme-2to3">ASME Sec. V Art. 2 — Material 2–3 in (0.030 in / 0.76 mm)</option>
                  <option value="asme-3to4">ASME Sec. V Art. 2 — Material 3–4 in (0.040 in / 1.02 mm)</option>
                  <option value="asme-over4">ASME Sec. V Art. 2 — Material &gt; 4 in (0.070 in / 1.78 mm)</option>
                  <option value="astm-e1742">ASTM E1742 Aerospace Critical (0.008 in / 0.20 mm)</option>
                  <option value="aws-d11">AWS D1.1 Structural Steel (0.020 in / 0.51 mm)</option>
                  <option value="api-1104">API 1104 Pipeline Welds (0.020 in / 0.51 mm)</option>
                  <option value="custom">Custom Max Ug Limit…</option>
                </select>
              </div>

              <div class="field-group" id="calc-custom-limit-wrap" hidden>
                <label class="field-label" for="calc-custom-limit">
                  <span>Custom Max U<sub>g</sub> Limit</span>
                  <span class="field-hint">Units: <span data-unit-label>in</span></span>
                </label>
                <input id="calc-custom-limit" class="field-input" type="number" step="0.001" min="0.0005" value="0.020">
              </div>

              <div class="btn-group no-print" style="margin-top:0.4rem;">
                <button type="button" id="calc-print-btn" class="btn btn-primary">Export / Print PDF</button>
                <button type="button" id="calc-reset-btn" class="btn btn-secondary">Reset Defaults</button>
              </div>
            </form>
          </div>

          <div class="calc-panel" aria-live="polite">
            <div class="readout-hero">
              <div>
                <div class="readout-cell-label">Geometric Unsharpness (U<sub>g</sub>)</div>
                <div id="out-ug" class="readout-big">0.0055 in</div>
                <div id="out-ug-alt" style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-muted);margin-top:0.3rem;">= 0.1401 mm</div>
              </div>
              <div id="out-status" class="status-badge status-pass">PASSES CODE</div>
            </div>

            <div class="readout-grid">
              <div class="readout-cell">
                <div class="readout-cell-label">Magnification (M = SFD / SOD)</div>
                <div id="out-mag" class="readout-cell-value">1.044&times;</div>
              </div>
              <div class="readout-cell">
                <div class="readout-cell-label">Min Required SOD</div>
                <div id="out-min-sod" class="readout-cell-value">9.38 in</div>
              </div>
              <div class="readout-cell">
                <div class="readout-cell-label">Computed SFD</div>
                <div id="out-sfd" class="readout-cell-value">35.50 in</div>
              </div>
              <div class="readout-cell">
                <div class="readout-cell-label">Computed SOD</div>
                <div id="out-sod" class="readout-cell-value">34.00 in</div>
              </div>
            </div>

            <p id="out-margin-note" style="font-size:0.9rem;color:var(--text-secondary);">Within governing limit.</p>
          </div>
        </div>

        <div class="data-table-wrap no-print" style="margin-top:2.5rem;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Equation</th>
                <th>Formula</th>
                <th>Engineering Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Geometric Unsharpness</td>
                <td><code>Ug = (F &times; OFD) / SOD</code></td>
                <td>Penumbra width projected on the film or CR phosphor plate; equivalently <code>Ug = F &times; (M &minus; 1)</code>.</td>
              </tr>
              <tr>
                <td>Magnification Factor</td>
                <td><code>M = SFD / SOD = (SOD + OFD) / SOD</code></td>
                <td>Closer object-to-detector placement (lower OFD) reduces both magnification and penumbra blur.</td>
              </tr>
              <tr>
                <td>Minimum Required SOD</td>
                <td><code>SOD_min = (F &times; OFD) / Ug_max</code></td>
                <td>Minimum source-to-object standoff required to stay within your selected governing code limit.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>`,
  },

  // 5. MUSIC OVERVIEW
  {
    relPath: 'music/index.html',
    title: 'Music — Offline Audio Production & Mastering Suite | HG-Tech',
    description: '100% offline multi-track DAW (HGTECH Audio DAW), 64-bit 5-stage mastering console (Mastering wPy), and analog-modeled VST3/ReaPack plug-ins.',
    activeNav: 'music',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../">Home</a> <span>/</span> <span aria-current="page">Music</span>
        </nav>
        <div class="eyebrow"><span class="dot"></span> Audio Suite</div>
        <h1>Offline Audio Production &amp; <span class="text-gradient">Mastering Suite</span></h1>
        <p class="hero-lead">
          Studio-grade recording, mixing, 64-bit mastering, and analog-modeled VST3 plug-ins built for creators—100% local processing with zero cloud lock-in.
        </p>
        <div class="btn-group hero-actions">
          <a class="btn btn-primary btn-lg" href="./hgtech-audio-daw/">Explore Audio DAW ${ICONS.arrow}</a>
          <a class="btn btn-secondary btn-lg" href="./mastering-wpy/">Explore Mastering wPy</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2">
          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'daw-1.png', 'HGTECH Audio DAW multi-track studio workspace', { priority: true, lazy: false })}
            </div>
            <div class="card-num">01. DIGITAL AUDIO WORKSTATION</div>
            <h3>HGTECH Audio DAW</h3>
            <p>100% offline multi-track recording, non-destructive editing, 3D hardware mixing, and sampling—built for studio workflows without the cloud.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./hgtech-audio-daw/">Explore Audio DAW ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'music-wpy-card.png', 'Mastering wPy 5-stage offline 64-bit DSP mastering console', { priority: true, lazy: false })}
            </div>
            <div class="card-num">02. STUDIO MASTERING CONSOLE</div>
            <h3>Mastering wPy</h3>
            <p>A 5-stage offline 64-bit DSP mastering console built for desktop, web, VST3, REAPER, and Android—100% local processing.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./mastering-wpy/">Explore Mastering wPy ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-sm" href="https://github.com/HEXCODE89/mastering-wpy" target="_blank" rel="noopener noreferrer">GitHub ${ICONS.external}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-band">
      <div class="container">
        <div class="section-header centered">
          <div class="eyebrow"><span class="dot"></span> Built for Independent Creators</div>
          <h2>100% Offline. Pure Local DSP.</h2>
        </div>

        <div class="grid-3">
          <article class="card">
            <div class="card-num">01. OFFLINE-FIRST</div>
            <h3>100% Offline</h3>
            <p>Local processing from start to finish—no accounts, uploads, or cloud lock-in.</p>
          </article>
          <article class="card">
            <div class="card-num">02. PRECISION ENGINE</div>
            <h3>Studio-Grade DSP</h3>
            <p>Hardware-inspired workflows and precision 64-bit audio engineering.</p>
          </article>
          <article class="card">
            <div class="card-num">03. EVERYWHERE</div>
            <h3>Cross-Platform</h3>
            <p>Designed to travel seamlessly across desktop, mobile, and DAW environments.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-tight">
      <div class="container">
        <div class="cta-panel">
          <div class="eyebrow"><span class="dot"></span> More From HG-Tech Audio</div>
          <h2>Standalone VST3 &amp; ReaPack Plug-ins</h2>
          <p>Explore analog-modeled BBD bass chorus and stereo chorus ensemble plug-ins ready for instant REAPER ReaPack installation.</p>
          <div class="btn-group">
            <a class="btn btn-primary" href="../plugins/">Browse VST3 Plug-ins (ReaPack) ${ICONS.arrow}</a>
            <a class="btn btn-secondary" href="../vst3-daw-plug-ins-reapack/chorus-ensemble-lowtide-ce-3b-reapack-import-link/">Lowtide CE-3B</a>
            <a class="btn btn-secondary" href="../vst3-daw-plug-ins-reapack/bass-chorus-lowtide-ce-2b-reapack-import-link/">Lowtide CE-2B</a>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 6. HGTECH AUDIO DAW
  {
    relPath: 'music/hgtech-audio-daw/index.html',
    title: 'HGTECH Audio DAW — 100% Offline Multi-Track Studio | HG-Tech',
    description: '100% offline multi-track recording, non-destructive editing, 3D stainless steel mixer, 8-pad 808 sampler, and built-in Mastering wPy. Coming soon to Google Play.',
    activeNav: 'music',
    includeLightbox: true,
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../">Music</a> <span>/</span> <span aria-current="page">HGTECH Audio DAW</span>
        </nav>

        <div class="hero-split">
          <div>
            <div class="eyebrow eyebrow-amber"><span class="dot"></span> Pre-Release Testing &bull; Coming Soon to Google Play</div>
            <h1>HGTECH <span class="text-gradient">Audio DAW</span></h1>
            <p class="hero-lead">
              100% offline multi-track digital audio workstation built for low-latency recording, non-destructive editing, 3D hardware-styled mixing, 8-pad sampling, and built-in Mastering wPy — zero cloud uploads and zero bloat.
            </p>
            <div class="btn-group hero-actions">
              <a class="btn btn-primary btn-lg" href="#daw-gallery">View Studio Screenshots ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-lg" href="../mastering-wpy/">Built-In Mastering wPy</a>
            </div>
          </div>

          <div class="hero-media-frame">
            ${imgTag('../../', 'daw-1.png', 'HGTECH Audio DAW multi-track arrange and 3D stainless steel studio interface', { priority: true, lazy: false })}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Architecture</div>
          <h2>5-Pillar Offline Studio Architecture</h2>
          <p>Engineered to bring full desktop studio ergonomics to phones, tablets, Chromebooks, and desktops without ever needing an internet connection.</p>
        </div>

        <div class="grid-3">
          <article class="card">
            <div class="card-num">01 / ARRANGE &amp; EDIT</div>
            <h3>Multi-Track Arrange &amp; Precision Edit</h3>
            <p>Universal tracks with REAPER-style folder busses, 60 FPS waveforms, track locking, full-screen surgical track editor (Razor Split, Slip, Ripple Edit, Glue, non-destructive fades), and an endless auto-extending timeline.</p>
          </article>

          <article class="card">
            <div class="card-num">02 / HARDWARE MIXER</div>
            <h3>3D Stainless Steel Studio Mixer</h3>
            <p>Tactile 3D-rendered rotary knobs and motorized saddle faders in dual Dark Brushed Steel and Ultra-HD Polished 316L Stainless Steel themes, complete with Aux sends, sidechain ducking, and per-track live voice monitoring.</p>
          </article>

          <article class="card">
            <div class="card-num">03 / RECORDING</div>
            <h3>Continuous Rec &amp; Sync Calibration</h3>
            <p>Single-tap unlimited-bar recording with 4-click count-in, Loopback Auto-Calibration, millisecond sync offsets, and top-bar Audio I/O device selection.</p>
          </article>

          <article class="card">
            <div class="card-num">04 / MASTERING &amp; FX</div>
            <h3>Built-In Mastering wPy &amp; ReaPack FX</h3>
            <p>Ships with the Mastering wPy 5-Stage Console wired into the Master Bus plus pop-up hardware stompboxes and custom ReaPack XML plugin repository import.</p>
          </article>

          <article class="card">
            <div class="card-num">05 / SAMPLER &amp; EXPORT</div>
            <h3>Sample Pads, Sequencer &amp; Local Export</h3>
            <p>8-pad 808 Core sampler with custom MP3/WAV loading, 16-step sequencer with 1-tap Print Beat to Track, live pad recording, and offline MP3, WAV, and REAPER <code>.RPP</code> export.</p>
          </article>

          <article class="card" style="border-color:rgba(245,158,11,0.3);background:linear-gradient(155deg,rgba(245,158,11,0.08),rgba(15,22,36,0.85));">
            <div class="card-num" style="color:#fbbf24;">GOOGLE PLAY LAUNCH</div>
            <h3>Pre-Release Testing Underway</h3>
            <p>Launching soon on Google Play for Android phones, tablets, and Chromebooks—powered by the same 100% offline-first studio engine built for desktop. Zero cloud uploads and zero data collection.</p>
            <div class="card-footer">
              <a class="btn btn-secondary btn-sm" href="mailto:hgtech.information@gmail.com?subject=HGTECH%20Audio%20DAW%20Beta%20Inquiry">Contact for Updates</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="daw-gallery" class="section section-band">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Interface Gallery</div>
          <h2>Inside HGTECH Audio DAW</h2>
          <p>Click any screenshot to inspect the high-resolution studio interface.</p>
        </div>

        <div class="gallery-grid">
          ${[
            ['daw-1.png', 'HGTECH Audio DAW — Overview & Arrange Timeline', false],
            ['daw-2.png', 'Multi-Track Recording & Non-Destructive Waveform Editor', false],
            ['daw-3.png', '3D Stainless Steel Studio Mixer & Motorized Faders', false],
            ['daw-4.png', 'Built-In Mastering wPy Master Bus & FX Rack', false],
            ['daw-5.png', '8-Pad 808 Core Sampler & 16-Step Sequencer', false],
            ['daw-6.png', 'Mobile Portrait Studio Mode (Android)', true],
          ]
            .map(
              ([file, label, tall]) => `
          <button type="button" class="gallery-item${tall ? ' gallery-item-tall' : ''}" data-lightbox-src="../../assets/images/${file}" data-lightbox-alt="${label}">
            ${imgTag('../../', file, label)}
            <span class="gallery-caption"><span>${label}</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
          </button>`
            )
            .join('')}
        </div>

        <div class="accordion-stack" style="margin-top:2.5rem;">
          <details class="accordion">
            <summary>How HGTECH Audio DAW Runs 100% Offline (Technical Architecture)</summary>
            <div class="accordion-body">
              <p>HGTECH Audio DAW runs 100% locally on your device — no cloud rendering, no server latency, and no audio uploaded anywhere.</p>
              <ul class="feature-list" style="margin-top:1rem;">
                <li><strong>Real-Time Multi-Track DAG Engine:</strong> Mirrors REAPER's parent-child folder bus routing so child tracks sum cleanly into parent folder EQ, FX, and Mute/Solo controls.</li>
                <li><strong>11 Built-In Real-Time DSP Kernels:</strong> Includes tape saturation, state-variable filters, sub exciter, bitcrush, air tilt, bass chorus, Class-A FET compression, algorithmic vocal hall reverb, de-esser, and voice morphing.</li>
                <li><strong>Mastering wPy Master Bus:</strong> Integrates the 5-stage Mastering wPy console (Input/Subsonic HPF, Mid/Side EQ, Opto+VCA Dynamics, Transformer Saturation, and True-Peak Limiter) for both live playback and offline mixdowns.</li>
                <li><strong>Open REAPER <code>.RPP</code> Interoperability:</strong> Opens and saves standard plain-text <code>.RPP</code> project sessions alongside offline 16-bit WAV and MP3 exports straight to your device.</li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </section>`,
  },

  // 7. MASTERING WPY (FIXES RAW MARKDOWN/LATEX BUG!)
  {
    relPath: 'music/mastering-wpy/index.html',
    title: 'Mastering wPy — 5-Stage Offline 64-Bit Studio Mastering Console | HG-Tech',
    description: '5-stage offline 64-bit DSP audio mastering console for Desktop (Windows/macOS), Web, Native VST3/Standalone, REAPER ReaPack, and Android.',
    activeNav: 'music',
    includeLightbox: true,
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../">Music</a> <span>/</span> <span aria-current="page">Mastering wPy</span>
        </nav>

        <div class="hero-split">
          <div>
            <div class="eyebrow"><span class="dot"></span> 5-Stage Offline 64-Bit Studio Mastering Console</div>
            <h1>Mastering <span class="text-gradient">wPy</span></h1>
            <p class="hero-lead">
              Built with 64-bit DSP for Desktop (Windows / macOS), Web Console, Native VST3 / Standalone, REAPER ReaPack, and Android — 100% offline with zero cloud uploads and zero data collection.
            </p>
            <div class="btn-group hero-actions">
              <a class="btn btn-primary btn-lg" href="https://github.com/HEXCODE89/mastering-wpy" target="_blank" rel="noopener noreferrer">${ICONS.github} GitHub Suite ${ICONS.external}</a>
              <a class="btn btn-secondary btn-lg" href="https://github.com/HEXCODE89/mastering-wpy-reapack" target="_blank" rel="noopener noreferrer">REAPER ReaPack Repo ${ICONS.external}</a>
            </div>
          </div>

          <div class="hero-media-frame">
            ${imgTag('../../', 'wpy-1.png', 'Mastering wPy 3D hardware-styled 5-stage studio mastering console', { priority: true, lazy: false })}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Signal Chain</div>
          <h2>5-Stage Mastering Signal Chain</h2>
          <p>A calibrated, end-to-end 64-bit floating-point mastering pipeline modeled on classic analog hardware topologies.</p>
        </div>

        <div class="signal-flow" aria-label="5-stage audio mastering flow">
          <div class="signal-stage">
            <div class="signal-stage-num">STAGE 01</div>
            <strong>Input &amp; Subsonic</strong>
            <span>Trim (&plusmn;12 dB) &amp; 24 dB/oct Butterworth HPF (15–45 Hz)</span>
          </div>
          <div class="signal-stage">
            <div class="signal-stage-num">STAGE 02</div>
            <strong>Mid/Side EQ</strong>
            <span>Mono-sum sub-bass HPF, stereo width bell &amp; air shelves</span>
          </div>
          <div class="signal-stage">
            <div class="signal-stage-num">STAGE 03</div>
            <strong>Analog Dynamics</strong>
            <span>Soft-knee optical leveler + discrete VCA bus comp</span>
          </div>
          <div class="signal-stage">
            <div class="signal-stage-num">STAGE 04</div>
            <strong>4x Saturation</strong>
            <span>Oversampled Clean, Nickel, Iron &amp; Steel transformers</span>
          </div>
          <div class="signal-stage">
            <div class="signal-stage-num">STAGE 05</div>
            <strong>LUFS &amp; ISP Limiter</strong>
            <span>ITU-R BS.1770-4 zero-overshoot 4x true-peak ceiling</span>
          </div>
        </div>

        <div class="grid-3" style="margin-top:1.75rem;">
          <article class="card">
            <div class="card-num">01 / CONDITIONING</div>
            <h3>Input &amp; Subsonic Conditioning</h3>
            <p>Precision Trim (&minus;12 to +12 dB) &amp; 24 dB/oct Butterworth HPF (15–45 Hz) with live subsonic response display.</p>
          </article>
          <article class="card">
            <div class="card-num">02 / TONAL BALANCE</div>
            <h3>Mid/Side Proportional-Q EQ</h3>
            <p>Independent Mid/Side sculpting with mono-sum sub-bass HPF (60–250 Hz), stereo width bell, and air shelves.</p>
          </article>
          <article class="card">
            <div class="card-num">03 / GLUE &amp; LEVELING</div>
            <h3>Dual-Stage Analog Dynamics</h3>
            <p>Soft-knee optical leveler paired with a discrete VCA bus compressor featuring a dedicated sidechain high-pass filter.</p>
          </article>
          <article class="card">
            <div class="card-num">04 / HARMONICS</div>
            <h3>4x Transformer Saturation</h3>
            <p>Alias-free 4x oversampled harmonic saturation with selectable Clean, Nickel, Iron, and Steel core transformer profiles.</p>
          </article>
          <article class="card">
            <div class="card-num">05 / LOUDNESS</div>
            <h3>LUFS &amp; True-Peak Limiter</h3>
            <p>ITU-R BS.1770-4 zero-overshoot 4x inter-sample peak (ISP) brickwall limiting &amp; loudness-matched A/B auditioning.</p>
          </article>
          <article class="card">
            <div class="card-num">ECOSYSTEM &amp; PRIVACY</div>
            <h3>Multi-Platform &amp; 100% Offline</h3>
            <p>Desktop (Windows / macOS), Web Console, Native JUCE 8 VST3 / Standalone, REAPER ReaPack, and Android — 100% offline, zero cloud uploads, and zero data collection.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-band">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Hardware-Styled UI</div>
          <h2>Console &amp; Module Gallery</h2>
          <p>Click any screenshot to view full resolution.</p>
        </div>

        <div class="gallery-grid">
          ${[
            ['wpy-1.png', 'Mastering wPy — 3D Hardware Mastering Console Overview', false],
            ['wpy-2.png', 'Mid/Side Proportional-Q Equalizer & Subsonic Filter', false],
            ['wpy-3.png', 'Dual-Stage Optical + VCA Dynamics & Metering', false],
            ['wpy-4.png', '4x Oversampled Transformer Saturation Stage', false],
            ['wpy-5.png', 'ITU-R BS.1770-4 LUFS Telemetry & True-Peak Limiter', false],
            ['wpy-6.png', 'Mastering wPy Compact / Mobile Console Module', true],
          ]
            .map(
              ([file, label, tall]) => `
          <button type="button" class="gallery-item${tall ? ' gallery-item-tall' : ''}" data-lightbox-src="../../assets/images/${file}" data-lightbox-alt="${label}">
            ${imgTag('../../', file, label)}
            <span class="gallery-caption"><span>${label}</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
          </button>`
            )
            .join('')}
        </div>

        <div class="accordion-stack" style="margin-top:2.75rem;">
          <details class="accordion">
            <summary>Technical Deep Dive: How Python Works as an Audio Mastering Tool</summary>
            <div class="accordion-body">
              <p>Python is often thought of as a scripting or data-science language, yet it is a remarkably capable platform for <strong>studio-grade audio mastering</strong>. Rather than computing millions of audio samples per second in slow interpreted loops, Mastering wPy uses Python as a clean orchestrator over compiled C, C++, and Fortran DSP kernels.</p>

              <h3 style="margin-top:1.5rem;margin-bottom:0.6rem;">1. Python as a Native DSP Orchestrator</h3>
              <div class="data-table-wrap">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Library / Layer</th>
                      <th>Underlying Engine</th>
                      <th>Role in Mastering wPy</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td><code>NumPy</code></td><td>C / BLAS / SIMD</td><td>Vectorized <code>float64</code> stereo arrays <code>(N, 2)</code>, Mid/Side matrix math, gain &amp; waveshaping</td></tr>
                    <tr><td><code>SciPy</code></td><td>C / Fortran</td><td>24 dB/oct Butterworth SOS filtering, 4x polyphase oversampling &amp; resampling to 48 kHz</td></tr>
                    <tr><td><code>Pedalboard</code></td><td>C++ / JUCE</td><td>High-speed compiled audio dynamics and studio effects processing</td></tr>
                    <tr><td><code>pyloudnorm</code></td><td>NumPy / SciPy</td><td>ITU-R BS.1770-4 integrated LUFS loudness measurement &amp; K-weighting</td></tr>
                    <tr><td><code>soundfile</code> / <code>FFmpeg</code></td><td>libsndfile / C</td><td>Lossless 24-bit / 48 kHz WAV export and 320 kbps CBR MP3 encoding</td></tr>
                    <tr><td><code>PySide6</code> / Web / JUCE 8</td><td>Qt6 / Next.js / C++20</td><td>Cross-platform 3D hardware desktop, web console, and native VST3/AAX targets</td></tr>
                  </tbody>
                </table>
              </div>

              <h3 style="margin-top:1.5rem;margin-bottom:0.6rem;">2. How Audio Lives Inside Python</h3>
              <p>Loaded audio is normalized into a two-dimensional stereo <code>float64</code> array of shape <code>(N, 2)</code> at 48 kHz via polyphase resampling. Operating in 64-bit IEEE-754 floating-point eliminates cumulative quantization noise across chained EQ, compression, and saturation stages, while dB-to-linear gain conversions (<code>g = 10^(dB / 20)</code>) run as vectorized SIMD operations.</p>

              <h3 style="margin-top:1.5rem;margin-bottom:0.6rem;">3. Objective Telemetry &amp; Loudness-Matched A/B</h3>
              <p>Inside <code>dsp/engine.py</code>, <code>measure_telemetry()</code> computes a structured <code>MasteringReport</code> (integrated LUFS, true-peak dBTP, crest factor, stereo correlation, and sub-bass balance). Automatic gain compensation (<code>ab_raw_match_gain_db</code>) lets engineers compare raw vs. mastered audio at identical perceived loudness—preventing louder-sounds-better bias.</p>

              <h3 style="margin-top:1.5rem;margin-bottom:0.6rem;">4. Threading &amp; Real-Time Trade-Offs</h3>
              <p>Because Python's Global Interpreter Lock (GIL) makes raw Python unsuitable for sub-millisecond real-time audio callbacks, Mastering wPy separates UI responsiveness from DSP rendering using dedicated worker threads (<code>QThread</code> + <code>sounddevice</code> on desktop, Web Audio API on web) and compiles the real-time plugin counterpart natively in C++20 / JUCE 8 VST3.</p>

              <h3 style="margin-top:1.5rem;margin-bottom:0.6rem;">5. Developer Quick Reference</h3>
              <ul class="feature-list">
                <li><strong>Core DSP Engine:</strong> <code>dsp/engine.py</code> — 5-stage mastering chain &amp; telemetry suite.</li>
                <li><strong>Signature Presets:</strong> <code>presets/signature/</code> — curated genre &amp; delivery targets.</li>
                <li><strong>Run Desktop Console:</strong> <code>python -m desktop.main</code> &bull; Run automated DSP verification: <code>pytest -v</code>.</li>
              </ul>
            </div>
          </details>
        </div>
      </div>
    </section>`,
  },

  // 8. PLUG-INS HUB
  {
    relPath: 'plugins/index.html',
    title: 'VST3 & REAPER ReaPack Plug-ins — HG-Tech',
    description: 'Analog-modeled bass chorus and stereo chorus ensemble VST3 plug-ins (Lowtide CE-3B and Lowtide CE-2B) with instant REAPER ReaPack installation.',
    activeNav: 'plugins',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../">Home</a> <span>/</span> <span aria-current="page">Plug-ins</span>
        </nav>
        <div class="eyebrow"><span class="dot"></span> VST3 &amp; REAPER ReaPack</div>
        <h1>Analog-Modeled <span class="text-gradient">VST3 Plug-ins</span></h1>
        <p class="hero-lead">
          Hardware-styled bass chorus and stereo modulation VST3 plug-ins built for tight low-end fundamentals, lush analog width, and instant REAPER ReaPack installation.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2">
          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'ce3b-2.png', 'Lowtide CE-3B stereo bass chorus ensemble VST3 plug-in', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">VST3</span>
              <span class="pill">REAPER ReaPack</span>
            </div>
            <h3>Lowtide CE-3B — Bass Chorus Ensemble</h3>
            <p>Analog-modeled stereo bass chorus ensemble VST3 plug-in featuring stepped hardware controls for Effect Level (E. LEVEL), Low Filter, Rate, and Depth—delivering rich studio width while keeping low-end fundamentals tight.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="../vst3-daw-plug-ins-reapack/chorus-ensemble-lowtide-ce-3b-reapack-import-link/">View &amp; Get ReaPack URL ${ICONS.arrow}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'ce2b-2.png', 'Lowtide CE-2B analog BBD bass chorus VST3 plug-in', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">VST3</span>
              <span class="pill">REAPER ReaPack</span>
            </div>
            <h3>Lowtide CE-2B — Bass Chorus</h3>
            <p>Analog-modeled BBD bass chorus VST3 plug-in engineered for tight low-end clarity and lush stereo modulation. Features stepped hardware-style controls for Effect Level (E. LEVEL), Rate, and Depth with clean bypass switching.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="../vst3-daw-plug-ins-reapack/bass-chorus-lowtide-ce-2b-reapack-import-link/">View &amp; Get ReaPack URL ${ICONS.arrow}</a>
            </div>
          </article>
        </div>
      </div>
    </section>`,
  },

  // 9. LOWTIDE CE-3B (EXACT ORIGINAL URL PRESERVED)
  {
    relPath: 'vst3-daw-plug-ins-reapack/chorus-ensemble-lowtide-ce-3b-reapack-import-link/index.html',
    title: 'Lowtide CE-3B — Bass Chorus Ensemble VST3 & ReaPack | HG-Tech',
    description: 'Analog-modeled stereo bass chorus ensemble VST3 plug-in with stepped hardware controls and one-click REAPER ReaPack repository import.',
    activeNav: 'plugins',
    includeLightbox: true,
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../../plugins/">Plug-ins</a> <span>/</span> <span aria-current="page">Lowtide CE-3B</span>
        </nav>

        <div class="hero-split">
          <div>
            <div class="eyebrow"><span class="dot"></span> VST3 Chorus Ensemble &bull; REAPER ReaPack</div>
            <h1>Lowtide <span class="text-gradient">CE-3B</span></h1>
            <p class="hero-lead">
              Analog-modeled stereo bass chorus ensemble VST3 plug-in featuring stepped hardware controls for Effect Level (E. LEVEL), Low Filter, Rate, and Depth—delivering rich studio width while keeping low-end fundamentals tight.
            </p>
            <div class="btn-group hero-actions">
              <a class="btn btn-primary btn-lg" href="#install-ce3b">REAPER ReaPack Install ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-lg" href="../bass-chorus-lowtide-ce-2b-reapack-import-link/">Also See Lowtide CE-2B</a>
            </div>
          </div>

          <div class="hero-media-frame">
            ${imgTag('../../', 'ce3b-2.png', 'Lowtide CE-3B Bass Chorus Ensemble VST3 hardware interface', { priority: true, lazy: false })}
          </div>
        </div>
      </div>
    </section>

    <section id="install-ce3b" class="section">
      <div class="container">
        <div class="grid-2" style="align-items:start;">
          <div class="card">
            <div class="card-num">REAPER REAPACK INSTALLATION</div>
            <h3>Import Repository URL</h3>
            <p style="margin-bottom:1rem;">Copy the XML repository URL below and import it directly inside REAPER's ReaPack package manager:</p>
            <div class="copy-box">
              <code>https://raw.githubusercontent.com/HEXCODE89/lowtide-ce-3b---vst3-bass-chorus-ensemble/main/index.xml</code>
              <button type="button" class="btn btn-primary btn-sm" data-copy-text="https://raw.githubusercontent.com/HEXCODE89/lowtide-ce-3b---vst3-bass-chorus-ensemble/main/index.xml">Copy URL</button>
            </div>
            <ol class="feature-list" style="margin-top:1.35rem;">
              <li>In REAPER, open <strong>Extensions &rarr; ReaPack &rarr; Import repositories&hellip;</strong></li>
              <li>Paste the repository URL above and click <strong>OK</strong>.</li>
              <li>Open <strong>Extensions &rarr; ReaPack &rarr; Browse packages</strong>, search for <strong>&ldquo;Lowtide CE-3B&rdquo;</strong>, and install.</li>
            </ol>
          </div>

          <div class="gallery-grid gallery-grid-2">
            <button type="button" class="gallery-item gallery-item-tall" data-lightbox-src="../../assets/images/ce3b-1.png" data-lightbox-alt="Lowtide CE-3B Stompbox Front View">
              ${imgTag('../../', 'ce3b-1.png', 'Lowtide CE-3B stompbox hardware front view')}
              <span class="gallery-caption"><span>Stompbox Unit</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
            </button>
            <button type="button" class="gallery-item" data-lightbox-src="../../assets/images/ce3b-2.png" data-lightbox-alt="Lowtide CE-3B VST3 Plug-in Interface">
              ${imgTag('../../', 'ce3b-2.png', 'Lowtide CE-3B VST3 plug-in control panel')}
              <span class="gallery-caption"><span>VST3 Interface</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
            </button>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 10. LOWTIDE CE-2B (EXACT ORIGINAL URL PRESERVED)
  {
    relPath: 'vst3-daw-plug-ins-reapack/bass-chorus-lowtide-ce-2b-reapack-import-link/index.html',
    title: 'Lowtide CE-2B — Bass Chorus VST3 & ReaPack | HG-Tech',
    description: 'Analog-modeled BBD bass chorus VST3 plug-in engineered for tight low-end clarity and lush stereo modulation with REAPER ReaPack import.',
    activeNav: 'plugins',
    includeLightbox: true,
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../../plugins/">Plug-ins</a> <span>/</span> <span aria-current="page">Lowtide CE-2B</span>
        </nav>

        <div class="hero-split">
          <div>
            <div class="eyebrow"><span class="dot"></span> VST3 Bass Chorus &bull; REAPER ReaPack</div>
            <h1>Lowtide <span class="text-gradient">CE-2B</span></h1>
            <p class="hero-lead">
              Analog-modeled BBD bass chorus VST3 plug-in engineered for tight low-end clarity and lush stereo modulation. Features stepped hardware-style controls for Effect Level (E. LEVEL), Rate, and Depth with clean bypass switching.
            </p>
            <div class="btn-group hero-actions">
              <a class="btn btn-primary btn-lg" href="#install-ce2b">REAPER ReaPack Install ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-lg" href="../chorus-ensemble-lowtide-ce-3b-reapack-import-link/">Also See Lowtide CE-3B</a>
            </div>
          </div>

          <div class="hero-media-frame">
            ${imgTag('../../', 'ce2b-2.png', 'Lowtide CE-2B Analog BBD Bass Chorus VST3 interface', { priority: true, lazy: false })}
          </div>
        </div>
      </div>
    </section>

    <section id="install-ce2b" class="section">
      <div class="container">
        <div class="grid-2" style="align-items:start;">
          <div class="card">
            <div class="card-num">REAPER REAPACK INSTALLATION</div>
            <h3>Import Repository URL</h3>
            <p style="margin-bottom:1rem;">Copy the XML repository URL below and import it directly inside REAPER's ReaPack package manager:</p>
            <div class="copy-box">
              <code>https://raw.githubusercontent.com/HEXCODE89/lowtide-ce-2b---vst3-bass-chorus-specification/main/index.xml</code>
              <button type="button" class="btn btn-primary btn-sm" data-copy-text="https://raw.githubusercontent.com/HEXCODE89/lowtide-ce-2b---vst3-bass-chorus-specification/main/index.xml">Copy URL</button>
            </div>
            <ol class="feature-list" style="margin-top:1.35rem;">
              <li>In REAPER, open <strong>Extensions &rarr; ReaPack &rarr; Import repositories&hellip;</strong></li>
              <li>Paste the repository URL above and click <strong>OK</strong>.</li>
              <li>Open <strong>Extensions &rarr; ReaPack &rarr; Browse packages</strong>, search for <strong>&ldquo;Lowtide CE-2B&rdquo;</strong>, and install.</li>
            </ol>
          </div>

          <div class="gallery-grid gallery-grid-2">
            <button type="button" class="gallery-item gallery-item-tall" data-lightbox-src="../../assets/images/ce2b-1.png" data-lightbox-alt="Lowtide CE-2B Stompbox Front View">
              ${imgTag('../../', 'ce2b-1.png', 'Lowtide CE-2B BBD stompbox hardware front view')}
              <span class="gallery-caption"><span>Stompbox Unit</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
            </button>
            <button type="button" class="gallery-item" data-lightbox-src="../../assets/images/ce2b-2.png" data-lightbox-alt="Lowtide CE-2B VST3 Plug-in Interface">
              ${imgTag('../../', 'ce2b-2.png', 'Lowtide CE-2B VST3 plug-in control panel')}
              <span class="gallery-caption"><span>VST3 Interface</span><span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:0.75rem;">Zoom</span></span>
            </button>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 11. GAMES OVERVIEW
  {
    relPath: 'games/index.html',
    title: 'Games & Interactive Arcade — HG-Tech',
    description: 'Original arcade games and interactive worlds including Vinyl Cats World Tour (instant browser play) and Upstream Madness on Roblox.',
    activeNav: 'games',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../">Home</a> <span>/</span> <span aria-current="page">Games</span>
        </nav>
        <div class="eyebrow"><span class="dot"></span> Indie Web Arcade &bull; Interactive Worlds &bull; Roblox</div>
        <h1>HG-Tech <span class="text-gradient">Interactive Arcade</span></h1>
        <p class="hero-lead">
          Original arcade games and interactive worlds built for instant browser play and cross-platform replayability—pairing responsive controls with reactive soundtracks.
        </p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid-2">
          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'vinyl-cats.png', 'Vinyl Cats World Tour 80s synth-wave arcade game with neon rockstar cat and vinyl records', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-emerald">Live Browser Arcade</span>
              <span class="pill pill-cyan">Global Leaderboard</span>
            </div>
            <h3>Vinyl Cats — World Tour!</h3>
            <p>Dodge spinning vinyl records and jump over falling stage speakers across five 80s world tour venues with a reactive synth-wave soundtrack and global leaderboard.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="https://vinylcats-world-tour.hgtech.info/" target="_blank" rel="noopener noreferrer">Play Vinyl Cats ${ICONS.external}</a>
            </div>
          </article>

          <article class="card card-interactive">
            <div class="card-media">
              ${imgTag('../', 'roblox-upstream.png', 'Upstream Madness arcade survival swimmer game on Roblox', { priority: true, lazy: false })}
            </div>
            <div class="pill-row">
              <span class="pill pill-cyan">Roblox Experience</span>
              <span class="pill">4 Dynamic Worlds</span>
            </div>
            <h3>Upstream Madness (Roblox)</h3>
            <p>Dive into a fast-paced arcade survival swimmer against the current. Master dynamic transitions across Valley Run, Winter Forest, Amazon Jungle, and Snowing Night.</p>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="./roblox/">Explore Roblox Worlds ${ICONS.arrow}</a>
              <a class="btn btn-secondary btn-sm" href="https://www.roblox.com/games/121630828737920/Upstream-Madness" target="_blank" rel="noopener noreferrer">Play on Roblox ${ICONS.external}</a>
            </div>
          </article>
        </div>
      </div>
    </section>`,
  },

  // 12. ROBLOX — UPSTREAM MADNESS
  {
    relPath: 'games/roblox/index.html',
    title: 'Roblox — Upstream Madness | HG-Tech Interactive Worlds',
    description: 'Play Upstream Madness on Roblox — a fast-paced arcade survival swimmer transitioning dynamically across four distinct worlds.',
    activeNav: 'games',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../../">Home</a> <span>/</span> <a href="../">Games</a> <span>/</span> <span aria-current="page">Roblox</span>
        </nav>

        <div class="hero-split">
          <div>
            <div class="eyebrow"><span class="dot"></span> HG-Tech Interactive Worlds &bull; Arcade Survival</div>
            <h1>Upstream <span class="text-gradient">Madness</span></h1>
            <p class="hero-lead">
              Dive into a fast-paced arcade journey against the current where every second pushes your reflexes to the limit. Avoid treacherous river obstacles, outmaneuver predators, and adapt to randomly transitioning worlds.
            </p>
            <div class="btn-group hero-actions">
              <a class="btn btn-primary btn-lg" href="https://www.roblox.com/games/121630828737920/Upstream-Madness" target="_blank" rel="noopener noreferrer">Play on Roblox ${ICONS.external}</a>
              <a class="btn btn-secondary btn-lg" href="../">Back to Arcade</a>
            </div>
          </div>

          <div class="hero-media-frame">
            ${imgTag('../../', 'roblox-upstream.png', 'Upstream Madness Roblox arcade survival swimmer banner', { priority: true, lazy: false })}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Dynamic Environments &amp; Gameplay</div>
          <h2>Four Shifting Survival Worlds</h2>
          <p>Every playthrough randomly transitions between four distinct visual biomes and hazard patterns.</p>
        </div>

        <div class="grid-4">
          <article class="card">
            <div class="card-num">BIOME 01</div>
            <h3>Valley Run</h3>
            <p>Sunlit rapids and narrow canyon currents demanding tight line control.</p>
          </article>
          <article class="card">
            <div class="card-num">BIOME 02</div>
            <h3>Winter Forest</h3>
            <p>Freezing waters and icy river hazards under alpine canopy.</p>
          </article>
          <article class="card">
            <div class="card-num">BIOME 03</div>
            <h3>Amazon Jungle</h3>
            <p>Dense waterways and fast-moving predators around every bend.</p>
          </article>
          <article class="card">
            <div class="card-num">BIOME 04</div>
            <h3>Snowing Night</h3>
            <p>Atmospheric low-visibility survival runs that test your reflexes.</p>
          </article>
        </div>
      </div>
    </section>`,
  },

  // 13. COMMISSION (FIXES CLIPPED BANNER & DUPLICATED TEXT)
  {
    relPath: 'commission/index.html',
    title: 'Commission Work — Custom Apps, Plug-ins & Tools | HG-Tech',
    description: 'Work 1-on-1 with HG-Tech to build custom audio plug-ins, simple desktop/mobile/web apps, arcade games, or helpful tools.',
    activeNav: 'commission',
    body: `
    <section class="hero bg-grid">
      <div class="container hero-inner hero-centered">
        <div class="eyebrow eyebrow-emerald"><span class="dot"></span> Open for Select Commissions</div>
        <h1>Custom Apps, Plug-ins &amp; <span class="text-gradient">Tools Built 1-on-1</span></h1>
        <p class="hero-lead">
          Have an idea for a custom music plug-in, a simple desktop or mobile app, a game, or a helpful utility? You work directly 1-on-1 from start to finish, and we test an early working version together so you know it feels right before wrapping up.
        </p>
        <div class="btn-group hero-actions">
          <a class="btn btn-primary btn-lg" href="#request-form">Request a Commission ${ICONS.arrow}</a>
          <a class="btn btn-secondary btn-lg" href="mailto:hgtech.information@gmail.com?subject=HG-Tech%20Commission%20Inquiry">Email Direct</a>
        </div>

        <div class="pill-row" style="justify-content:center;margin-top:2rem;">
          <span class="pill pill-cyan">VST3 Audio Plug-ins</span>
          <span class="pill pill-cyan">Python &amp; Desktop Apps</span>
          <span class="pill">REAPER Tools</span>
          <span class="pill">Web Apps</span>
          <span class="pill">Android Apps</span>
          <span class="pill">Blender 3D</span>
          <span class="pill">Roblox Games</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Custom Work</div>
          <h2>Honest, Hands-On Commission Work</h2>
          <p>Let the finished apps speak for themselves—check out Mastering wPy, Lowtide CE-2B / CE-3B, RadRef RT, and Vinyl Cats - World Tour! to see the kind of work delivered here.</p>
        </div>

        <div class="grid-2">
          <article class="card">
            <div class="card-icon">${ICONS.wave}</div>
            <h3>Audio &amp; Music Plug-ins</h3>
            <p>Custom sound effects, mastering tools, REAPER scripts, and clean hardware-style controls for musicians and producers.</p>
          </article>

          <article class="card">
            <div class="card-icon">${ICONS.cpu}</div>
            <h3>Desktop, Mobile &amp; Web Apps</h3>
            <p>Fast, offline-friendly apps for Windows, Android, and the web with simple, easy-to-use layouts.</p>
          </article>

          <article class="card">
            <div class="card-icon">${ICONS.gamepad}</div>
            <h3>Indie Games &amp; Roblox</h3>
            <p>Custom Roblox worlds, browser arcade games, fun gameplay features, and 3D assets.</p>
          </article>

          <article class="card">
            <div class="card-icon">${ICONS.shield}</div>
            <h3>Calculators &amp; Helpful Tools</h3>
            <p>Custom calculators, study and reference apps, and everyday tools that save time and keep work organized.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-band">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow"><span class="dot"></span> Simple Process</div>
          <h2>How It Works</h2>
          <p>Clear scope &amp; fair milestones &bull; Direct 1-on-1 communication &bull; Working test version before final handoff.</p>
        </div>

        <div class="grid-4">
          <article class="card">
            <div class="card-num">01 / CHAT &amp; PLAN</div>
            <h3>Chat &amp; Plan</h3>
            <p>We talk through your idea, what platforms you need, your timeline, and clear pricing before starting.</p>
          </article>
          <article class="card">
            <div class="card-num">02 / TEST BUILD</div>
            <h3>Early Test Build</h3>
            <p>You get a working early version quickly so you can try it out and make sure it's heading in the right direction.</p>
          </article>
          <article class="card">
            <div class="card-num">03 / POLISH</div>
            <h3>Finish &amp; Polish</h3>
            <p>Remaining features get built out, tested carefully, and tweaked based on your feedback.</p>
          </article>
          <article class="card">
            <div class="card-num">04 / DELIVERY</div>
            <h3>Clean Delivery</h3>
            <p>You get your finished installers, files, and clear instructions—plus follow-up help if anything comes up.</p>
          </article>
        </div>
      </div>
    </section>

    <section id="request-form" class="section">
      <div class="container-narrow">
        <div class="section-header centered">
          <div class="eyebrow"><span class="dot"></span> Start a Conversation</div>
          <h2>Request a Commission</h2>
          <p>Submit your project scope below or email <a href="mailto:hgtech.information@gmail.com" style="color:var(--accent-bright);text-decoration:underline;">hgtech.information@gmail.com</a> directly. Typical response within 24–48 hours.</p>
        </div>

        <div class="embed-frame">
          <iframe
            src="https://docs.google.com/forms/d/e/1FAIpQLSdpgTdtGMyo07Xbo8ihdhdy6CC-PtbKyWURvm91pMPmdSPOgw/viewform?embedded=true"
            title="HG-Tech Commission Inquiry Form"
            loading="lazy"
            height="1080"
            style="width:100%;max-width:100%;"
          >Loading commission inquiry form&hellip;</iframe>
        </div>

        <div class="btn-group" style="justify-content:center;margin-top:1.75rem;">
          <a class="btn btn-primary" href="mailto:hgtech.information@gmail.com?subject=HG-Tech%20Commission%20Inquiry">Send Direct Email</a>
          <a class="btn btn-secondary" href="https://docs.google.com/forms/d/e/1FAIpQLSdpgTdtGMyo07Xbo8ihdhdy6CC-PtbKyWURvm91pMPmdSPOgw/viewform" target="_blank" rel="noopener noreferrer">Open Form in New Tab ${ICONS.external}</a>
        </div>
      </div>
    </section>`,
  },

  // 14. PRIVACY POLICY (VERBATIM LEGAL COMPLIANCE FOR GOOGLE PLAY / MS STORE)
  {
    relPath: 'privacy-policy/index.html',
    title: 'Master Privacy Policy — HG-Tech',
    description: 'Master Privacy Policy covering all current and future HG-Tech mobile, desktop, PWA, and web software builds.',
    activeNav: 'privacy',
    body: `
    <section class="hero bg-grid" style="padding-block:clamp(3rem,5vw,4.5rem);">
      <div class="container hero-inner">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <a href="../">Home</a> <span>/</span> <span aria-current="page">Privacy Policy</span>
        </nav>
        <div class="eyebrow"><span class="dot"></span> Legal &amp; Compliance</div>
        <h1>Master <span class="text-gradient">Privacy Policy</span></h1>
        <p class="hero-lead">
          All Apps, Tools &amp; Software Builds published or distributed by HG-Tech.
        </p>
        <div class="pill-row" style="margin-top:1.25rem;">
          <span class="pill pill-cyan">Effective Date: December 14, 2026</span>
          <span class="pill">Developer: HG-Tech (https://www.hgtech.info/)</span>
          <span class="pill">Contact: hgtech.information@gmail.com</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="doc-layout">
          <aside class="doc-toc" aria-label="Privacy policy sections">
            <div class="doc-toc-title">Contents</div>
            <ol>
              <li><a href="#sec-1">1. Scope of Policy</a></li>
              <li><a href="#sec-2">2. Data Minimization</a></li>
              <li><a href="#sec-3">3. Device Permissions</a></li>
              <li><a href="#sec-4">4. Security &amp; Encryption</a></li>
              <li><a href="#sec-5">5. Platform Billing</a></li>
              <li><a href="#sec-6">6. Children's Privacy</a></li>
              <li><a href="#sec-7">7. Data Retention &amp; Control</a></li>
              <li><a href="#sec-8">8. Website Advertising (AdSense)</a></li>
              <li><a href="#sec-9">9. Updates &amp; Contact</a></li>
            </ol>
          </aside>

          <div>
            <section id="sec-1" class="doc-section">
              <h2>1. Scope — All Current &amp; Future HG-Tech Builds</h2>
              <p>This Privacy Policy applies to all mobile applications (Android / Google Play), desktop applications (Windows / macOS / Linux), Progressive Web Apps (PWAs), and web utilities published or distributed by HG-Tech under the HG-Tech developer account or hgtech.info domain—including but not limited to RadRef RT, RadCalc NDT, Mastering wPy, ScannerLive, Aegis Sentinel, VPN Complete, Circle of Fifths, Circle of Fifths Compass, Pattern Forge, Time in Mind, TootStep, and all future HG-Tech software releases and builds.</p>
            </section>

            <section id="sec-2" class="doc-section">
              <h2>2. Data Minimization &amp; Local-First Processing</h2>
              <p>HG-Tech designs software around strict data minimization. Most HG-Tech applications operate entirely locally on your device without requiring user accounts, logins, or cloud synchronization. We do not sell personal data, do not embed third-party ad-tracking brokers, and do not track users across third-party apps or websites.</p>
            </section>

            <section id="sec-3" class="doc-section">
              <h2>3. Device Permissions (Used Only When Feature Is Invoked)</h2>
              <p>Depending on the specific HG-Tech app you use, an app may request certain Android or desktop permissions strictly to deliver user-initiated functionality:</p>
              <ul class="feature-list">
                <li><strong>Camera &amp; Media/Files:</strong> Used only when you actively capture photos/radiographs (such as analog RT film on a lightbox in RadRef RT) or open/export local files (<code>.dcm</code>, PDF, images, audio, project files).</li>
                <li><strong>Audio / Microphone:</strong> Used only in music, tuning, or audio-processing apps when you actively trigger recording or live audio analysis.</li>
                <li><strong>Network / Internet / VPN:</strong> Used only when you connect to a local workstation vault, check updates, enable a VPN tunnel, or voluntarily invoke an online feature.</li>
              </ul>
            </section>

            <section id="sec-4" class="doc-section">
              <h2>4. Security, Encryption &amp; Optional AI Processing</h2>
              <p>Where supported (such as RadRef RT's 16-Bit DICONDE Vault and local reference libraries), HG-Tech protects stored inspection files and presentation states at rest using industry-standard AES-256-GCM authenticated encryption and SHA-256 integrity verification. When an operator voluntarily triggers an optional cloud AI analysis feature, HG-Tech apps strip EXIF tags, DICOM headers, part serials, facility identifiers, and personal metadata before transmission over encrypted HTTPS/TLS so only the minimum anonymized payload needed to fulfill your request is processed.</p>
            </section>

            <section id="sec-5" class="doc-section">
              <h2>5. Third-Party Services &amp; Platform Billing</h2>
              <p>Purchases, subscriptions, and app downloads processed through Google Play are governed by Google's Privacy Policy and Google Play Terms of Service. HG-Tech does not directly collect or store your payment card numbers.</p>
            </section>

            <section id="sec-6" class="doc-section">
              <h2>6. Children's Privacy</h2>
              <p>Unless explicitly labeled otherwise on its store listing, HG-Tech's engineering, NDT, utility, and developer applications are designed for general or adult professional audiences (18+) and do not knowingly collect personal information from children under 13 (or the applicable age of digital consent).</p>
            </section>

            <section id="sec-7" class="doc-section">
              <h2>7. Data Retention &amp; User Control</h2>
              <p>Because HG-Tech apps store project files, offline queues, and local vaults on your own device or configured host, you maintain full control to view, export, or permanently delete your data directly inside the app or by uninstalling the app at any time.</p>
            </section>

            <section id="sec-8" class="doc-section">
              <h2>8. Website Advertising &amp; Cookies (Google AdSense)</h2>
              <p>Pages on <strong>hgtech.info</strong> may display advertisements served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on a visitor's prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to visitors based on their visit to this site and/or other sites on the Internet.</p>
              <p>Visitors may opt out of personalized advertising at any time by visiting <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" style="color:var(--accent-bright);text-decoration:underline;">Google Ads Settings</a>, or review how Google manages data in ads at <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" style="color:var(--accent-bright);text-decoration:underline;">Google Advertising Policies</a>.</p>
            </section>

            <section id="sec-9" class="doc-section">
              <h2>9. Policy Updates &amp; Contact</h2>
              <p>We may update this Master Privacy Policy as new HG-Tech apps or features are released; the updated effective date will appear at the top of this page. For privacy inquiries, data requests, or compliance documentation, contact HG-Tech at <a href="mailto:hgtech.information@gmail.com" style="color:var(--accent-bright);text-decoration:underline;">hgtech.information@gmail.com</a> or visit <a href="https://www.hgtech.info/" style="color:var(--accent-bright);text-decoration:underline;">https://www.hgtech.info/</a>.</p>
            </section>
          </div>
        </div>
      </div>
    </section>`,
  },

  // 15. 404 PAGE
  {
    relPath: '404.html',
    title: 'Page Not Found — HG-Tech',
    description: 'The requested page could not be found on HG-Tech.',
    activeNav: '',
    body: `
    <section class="hero bg-grid" style="min-height:60dvh;display:flex;align-items:center;">
      <div class="container hero-inner hero-centered">
        <div class="eyebrow"><span class="dot"></span> HTTP 404</div>
        <h1>Signal Lost — <span class="text-gradient">Page Not Found</span></h1>
        <p class="hero-lead">The page you requested may have moved or been updated during our transition to the new HG-Tech platform.</p>
        <div class="btn-group hero-actions">
          <a class="btn btn-primary btn-lg" href="./">Return Home ${ICONS.arrow}</a>
          <a class="btn btn-secondary btn-lg" href="./ndt/">NDT Suite</a>
          <a class="btn btn-secondary btn-lg" href="./music/">Music Suite</a>
        </div>
      </div>
    </section>`,
  },
];

// Write all pages
for (const page of pages) {
  const fullPath = path.join(ROOT, page.relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, renderPage(page), 'utf8');
}

// Keep Google Sites legacy /home URL redirecting cleanly to root
const homeAlias = path.join(ROOT, 'home', 'index.html');
fs.mkdirSync(path.dirname(homeAlias), { recursive: true });
fs.writeFileSync(homeAlias, redirectHtml('../', 'HG-Tech Home'), 'utf8');

// Add .nojekyll so GitHub Pages serves everything directly without Jekyll processing
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '', 'utf8');

console.log(`Generated ${pages.length} pages + /home redirect + .nojekyll successfully.`);
