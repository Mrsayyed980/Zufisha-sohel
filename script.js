/* =========================================================
   INVITATION CONFIGURATION (EDITABLE DETAILS)
   ========================================================= */
const WEDDING_CONFIG = {
  targetDate: new Date('2026-12-11T10:35:00+05:30').getTime(),
  venueName: 'NJS Sulemana Function Hall, Nilanga Road, Ausa, District Latur, Maharashtra, India',
  venueCoords: [18.2485, 76.5012],
  songSrc: 'Alfaaz.mp3',
  songTitle: 'Alfaaz',
  targetVolume: 0.85,
  fadeDurationMs: 1800,
  doorOpenDelayMs: 350,
  doorOverlayHideMs: 1150,
  petalCount: 22
};

/* =========================================================
   RESET SCROLL TO TOP ON REFRESH / LOAD
   ========================================================= */
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

function resetPageToStart() {
  const htmlEl = document.documentElement;
  const prevBehavior = htmlEl.style.scrollBehavior;
  htmlEl.style.scrollBehavior = 'auto';

  window.scrollTo(0, 0);
  htmlEl.scrollTop = 0;
  document.body.scrollTop = 0;

  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  requestAnimationFrame(() => {
    htmlEl.style.scrollBehavior = prevBehavior || '';
  });
}

resetPageToStart();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    resetPageToStart();
  }
});

/* =========================================================
   DOM ELEMENTS & STATE
   ========================================================= */
const doorOverlay = document.getElementById('door-overlay');
const doorContainer = document.querySelector('.door-container');
const tapSealBtn = document.getElementById('tap-seal-btn') || document.querySelector('.tap-seal-btn');
const scrollExploreBtn = document.getElementById('scroll-explore-btn') || document.querySelector('.scroll-explore-wrap');
const firstPageEl = document.getElementById('first-page') || document.querySelector('.celestial-first-page');
const weddingSong = document.getElementById('wedding-song');
const bgMusic = document.getElementById('bg-music');
const musicBtn = document.querySelector('.music-pill-btn');
const toastEl = document.getElementById('toast-popup') || document.querySelector('.toast-popup');

let isDoorOpened = false;
let isSongPlaying = false;
let fadeIntervalId = null;
let toastTimerId = null;
let countdownIntervalId = null;

/* =========================================================
   TOAST NOTIFICATION HELPER
   ========================================================= */
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  if (toastTimerId) clearTimeout(toastTimerId);
  toastTimerId = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2600);
}

/* =========================================================
   AUDIO ENGINE ("ALFAAZ" SONG FADE-IN & TOGGLE)
   ========================================================= */
function getActiveAudioElement() {
  return weddingSong || bgMusic || null;
}

function ensureAudioSource() {
  const audio = getActiveAudioElement();
  if (!audio) return null;
  const sourceEl = audio.querySelector('source');
  const currentSrc = audio.getAttribute('src') || (sourceEl ? sourceEl.getAttribute('src') : '');
  if (!currentSrc && WEDDING_CONFIG.songSrc) {
    audio.src = WEDDING_CONFIG.songSrc;
    audio.load();
  }
  return audio;
}

function setMusicUiState(playing) {
  isSongPlaying = playing;
  if (musicBtn) {
    musicBtn.classList.toggle('playing', playing);
    musicBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }
}

function fadeInSong(targetVol = WEDDING_CONFIG.targetVolume, durationMs = WEDDING_CONFIG.fadeDurationMs) {
  const audio = ensureAudioSource();
  if (!audio) return;

  if (fadeIntervalId) {
    clearInterval(fadeIntervalId);
    fadeIntervalId = null;
  }

  audio.loop = true;
  audio.volume = 0;

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise.then(() => {
      setMusicUiState(true);
      showToast(`Playing ${WEDDING_CONFIG.songTitle}`);

      const steps = 30;
      const stepTime = Math.max(20, Math.floor(durationMs / steps));
      const stepDelta = targetVol / steps;
      let currentStep = 0;

      fadeIntervalId = setInterval(() => {
        currentStep += 1;
        audio.volume = Math.min(targetVol, Number((currentStep * stepDelta).toFixed(4)));
        if (currentStep >= steps) {
          clearInterval(fadeIntervalId);
          fadeIntervalId = null;
        }
      }, stepTime);
    }).catch(() => {
      setMusicUiState(false);
      showToast('Tap music button to play Alfaaz');
    });
  } else {
    setMusicUiState(true);
  }
}

function toggleSongPlayback() {
  const audio = ensureAudioSource();
  if (!audio) return;

  if (audio.paused) {
    if (fadeIntervalId) {
      clearInterval(fadeIntervalId);
      fadeIntervalId = null;
    }
    audio.volume = WEDDING_CONFIG.targetVolume;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(() => {
        setMusicUiState(true);
        showToast(`Playing ${WEDDING_CONFIG.songTitle}`);
      }).catch(() => {
        setMusicUiState(false);
        showToast('Audio file could not play');
      });
    }
  } else {
    if (fadeIntervalId) {
      clearInterval(fadeIntervalId);
      fadeIntervalId = null;
    }
    audio.pause();
    setMusicUiState(false);
    showToast('Music paused');
  }
}

/* =========================================================
   DOUBLE-DOOR OPENING SEQUENCE
   ========================================================= */
function openInvitationDoor() {
  if (isDoorOpened) return;
  isDoorOpened = true;

  resetPageToStart();

  if (doorContainer) {
    doorContainer.classList.add('open');
  }

  document.body.classList.remove('door-locked');
  document.body.classList.add('hero-revealed');

  setTimeout(() => {
    fadeInSong(WEDDING_CONFIG.targetVolume, WEDDING_CONFIG.fadeDurationMs);
  }, WEDDING_CONFIG.doorOpenDelayMs);

  if (doorOverlay) {
    setTimeout(() => {
      doorOverlay.classList.add('opened-done');
    }, WEDDING_CONFIG.doorOverlayHideMs);
  }
}

if (tapSealBtn) {
  tapSealBtn.addEventListener('click', openInvitationDoor);
}

if (musicBtn) {
  musicBtn.addEventListener('click', toggleSongPlayback);
}

if (scrollExploreBtn) {
  scrollExploreBtn.addEventListener('click', () => {
    const nextSection = document.querySelector('.subsequent-shell .section-wrap');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

/* =========================================================
   SCROLL REVEAL OBSERVER
   ========================================================= */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
  );

  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 120) {
      el.classList.add('visible');
    } else {
      observer.observe(el);
    }
  });
}

/* =========================================================
   COUNTDOWN TIMER (DAYS, HOURS, MINUTES, SECONDS)
   ========================================================= */
function findCountdownTarget(unitName) {
  const selectors = [
    `#${unitName}`,
    `#cd-${unitName}`,
    `#countdown-${unitName}`,
    `[data-unit="${unitName}"]`,
    `[data-countdown="${unitName}"]`,
    `.${unitName}`,
    `.cd-${unitName}`,
    `.countdown-${unitName}`
  ];

  for (let i = 0; i < selectors.length; i += 1) {
    const el = document.querySelector(selectors[i]);
    if (el) return el;
  }

  const section = document.querySelector('.burgundy-countdown-section, .countdown-section, #countdown-section');
  const scope = section || document;
  const labels = Array.from(scope.querySelectorAll('span, div, p, small, label'));
  const targetUpper = unitName.toUpperCase();

  for (let i = 0; i < labels.length; i += 1) {
    const text = (labels[i].textContent || '').trim().toUpperCase();
    if (text === targetUpper) {
      const parent = labels[i].parentElement;
      if (parent) {
        const numEl = parent.querySelector('.tile-number, .cd-value, .count-num, h2, h3, strong, b, span');
        if (numEl && numEl !== labels[i]) return numEl;
      }
      if (labels[i].previousElementSibling) {
        return labels[i].previousElementSibling;
      }
    }
  }

  return null;
}

function initCountdown() {
  const daysEl = findCountdownTarget('days');
  const hoursEl = findCountdownTarget('hours');
  const minutesEl = findCountdownTarget('minutes');
  const secondsEl = findCountdownTarget('seconds');

  const prevValues = {};

  function updateUnit(el, key, value) {
    if (!el) return;
    const formatted = String(value).padStart(2, '0');
    if (prevValues[key] !== formatted) {
      el.textContent = formatted;
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
      prevValues[key] = formatted;
    }
  }

  function tick() {
    const now = Date.now();
    const diff = Math.max(0, WEDDING_CONFIG.targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    updateUnit(daysEl, 'days', days);
    updateUnit(hoursEl, 'hours', hours);
    updateUnit(minutesEl, 'minutes', minutes);
    updateUnit(secondsEl, 'seconds', seconds);
  }

  tick();
  if (countdownIntervalId) clearInterval(countdownIntervalId);
  countdownIntervalId = setInterval(tick, 1000);
}

/* =========================================================
   GOLDEN SCRATCH CARD
   ========================================================= */
function initScratchCard() {
  const canvas = document.getElementById('scratch-canvas');
  const wrapper = document.querySelector('.scratch-wrapper');
  if (!canvas || !wrapper) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let isDrawing = false;
  let isCleared = false;

  function setupCover() {
    const rect = wrapper.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#B88A44');
    grad.addColorStop(0.5, '#E2C07D');
    grad.addColorStop(1, '#9C6F2B');

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.fillStyle = '#FFFDFB';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCRATCH TO REVEAL DATE', rect.width / 2, rect.height / 2);
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches && e.touches.length ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches.length ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function checkClearedPercentage() {
    if (isCleared) return;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentPixels = 0;
    const totalPixels = imageData.length / 4;

    for (let i = 3; i < imageData.length; i += 16) {
      if (imageData[i] < 128) transparentPixels += 4;
    }

    if (transparentPixels / totalPixels > 0.45) {
      isCleared = true;
      canvas.classList.add('cleared');
    }
  }

  function scratchAt(e) {
    if (!isDrawing || isCleared) return;
    const pos = getPointerPos(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
    ctx.fill();
    checkClearedPercentage();
  }

  setupCover();

  canvas.addEventListener('pointerdown', (e) => {
    isDrawing = true;
    scratchAt(e);
  });
  window.addEventListener('pointermove', scratchAt);
  window.addEventListener('pointerup', () => {
    isDrawing = false;
  });

  canvas.addEventListener('touchstart', (e) => {
    isDrawing = true;
    scratchAt(e);
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    scratchAt(e);
  }, { passive: true });
  window.addEventListener('touchend', () => {
    isDrawing = false;
  });

  window.addEventListener('resize', () => {
    if (!isCleared) setupCover();
  });
}

/* =========================================================
   MOMENTS CAROUSEL
   ========================================================= */
function initCarousel() {
  const track = document.querySelector('.carousel-track');
  const slides = Array.from(document.querySelectorAll('.carousel-slide'));
  const prevBtn = document.querySelector('.arrow-left');
  const nextBtn = document.querySelector('.arrow-right');
  const dotsContainer = document.querySelector('.carousel-dots');

  if (!track || !slides.length) return;

  let currentIndex = 0;
  let startX = 0;
  let isDragging = false;

  const dots = slides.map((_, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'c-dot' + (idx === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${idx + 1}`);
    dot.addEventListener('click', () => goToSlide(idx));
    if (dotsContainer) dotsContainer.appendChild(dot);
    return dot;
  });

  function goToSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === currentIndex));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  track.addEventListener('touchstart', (e) => {
    if (!e.touches.length) return;
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    if (!isDragging || !e.changedTouches.length) return;
    const diffX = e.changedTouches[0].clientX - startX;
    if (Math.abs(diffX) > 40) {
      if (diffX < 0) goToSlide(currentIndex + 1);
      else goToSlide(currentIndex - 1);
    }
    isDragging = false;
  });

  goToSlide(0);
}

/* =========================================================
   LEAFLET MAP & DIRECTIONS
   ========================================================= */
function initVenueMap() {
  const mapContainer = document.getElementById('wedding-map');
  const directionsBtn = document.getElementById('open-directions-btn') || document.querySelector('.btn-outline-gold');

  if (directionsBtn) {
    directionsBtn.addEventListener('click', () => {
      const [lat, lng] = WEDDING_CONFIG.venueCoords;
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  if (!mapContainer || typeof window.L === 'undefined') return;

  const [lat, lng] = WEDDING_CONFIG.venueCoords;
  const map = window.L.map(mapContainer, { scrollWheelZoom: false }).setView([lat, lng], 15);

  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  window.L.marker([lat, lng])
    .addTo(map)
    .bindPopup(`<strong>${WEDDING_CONFIG.venueName}</strong>`)
    .openPopup();
}

/* =========================================================
   FALLING ROSE PETALS CANVAS
   ========================================================= */
function initPetalsCanvas() {
  const canvas = document.getElementById('petals-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const petals = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createPetal() {
    return {
      x: Math.random() * width,
      y: -20 - Math.random() * height,
      r: 5 + Math.random() * 6,
      speedY: 0.7 + Math.random() * 1.1,
      speedX: -0.4 + Math.random() * 0.8,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03
    };
  }

  resize();
  for (let i = 0; i < WEDDING_CONFIG.petalCount; i += 1) {
    const p = createPetal();
    p.y = Math.random() * height;
    petals.push(p);
  }

  window.addEventListener('resize', resize);

  function draw() {
    ctx.clearRect(0, 0, width, height);
    petals.forEach((p, idx) => {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.angle) * 0.35;
      p.angle += p.spin;

      if (p.y > height + 24) {
        petals[idx] = createPetal();
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = 'rgba(232, 165, 178, 0.55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

/* =========================================================
   9:16 VIDEO LIGHTBOX (NO AUTOPLAY + STOP "ALFAAZ" ON SOUND)
   ========================================================= */
function initVideoLightbox() {
  let modal = document.getElementById('video-lightbox-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'video-lightbox-modal';
    modal.className = 'video-lightbox-modal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="video-lightbox-inner">
        <button type="button" class="video-lightbox-close" id="video-lightbox-close" aria-label="Close video">&times;</button>
        <video id="video-lightbox-player" controls preload="metadata" playsinline></video>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const player = document.getElementById('video-lightbox-player');
  const closeBtn = document.getElementById('video-lightbox-close');
  const slides = document.querySelectorAll('.carousel-slide');

  function getAlfaazAudio() {
    return getActiveAudioElement();
  }

  function stopAlfaazSong() {
    if (fadeIntervalId) {
      clearInterval(fadeIntervalId);
      fadeIntervalId = null;
    }
    const alfaaz = getAlfaazAudio();
    if (alfaaz && !alfaaz.paused) {
      alfaaz.pause();
    }
    setMusicUiState(false);
  }

  function syncAlfaazWithVideoSound() {
    if (!player) return;
    const isVideoSoundOn = !player.paused && !player.muted && player.volume > 0;
    if (isVideoSoundOn) {
      stopAlfaazSong();
    }
  }

  if (player) {
    player.addEventListener('play', syncAlfaazWithVideoSound);
    player.addEventListener('volumechange', syncAlfaazWithVideoSound);
  }

  slides.forEach((slide) => {
    const frame = slide.querySelector('.media-9x16-frame');
    const videoEl = slide.querySelector('video');
    const triggerTarget = frame || videoEl;
    if (!triggerTarget) return;

    triggerTarget.addEventListener('click', () => {
      const src =
        (videoEl && (videoEl.currentSrc || videoEl.getAttribute('src'))) ||
        slide.getAttribute('data-video-src') ||
        (frame && frame.getAttribute('data-video-src'));

      if (!src || !player) return;

      player.pause();
      player.src = src;
      player.muted = false;
      player.volume = 1;
      player.load();

      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');

      stopAlfaazSong();
      player.play().catch(() => {});
    });
  });

  function closeModal() {
    if (!modal || !player) return;
    player.pause();
    player.muted = true;
    player.removeAttribute('src');
    player.load();
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

/* =========================================================
   INITIALIZE ALL INTERACTIONS
   ========================================================= */
function startApp() {
  resetPageToStart();
  ensureAudioSource();
  initScrollReveal();
  initCountdown();
  initScratchCard();
  initCarousel();
  initVenueMap();
  initPetalsCanvas();
  initVideoLightbox();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}

window.addEventListener('load', resetPageToStart);