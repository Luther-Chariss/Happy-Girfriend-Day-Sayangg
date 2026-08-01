document.addEventListener('DOMContentLoaded', () => {

  /* =========================================================
     1. AMBIENT FLOATING PETALS
  ========================================================= */
  const petalContainer = document.getElementById('petals');
  const PETAL_COUNT = 16;
  const petalEmojis = ['🌸', '🩷', '✨'];

  for (let i = 0; i < PETAL_COUNT; i++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.textContent = petalEmojis[Math.floor(Math.random() * petalEmojis.length)];
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
    const duration = 10 + Math.random() * 12;
    petal.style.animationDuration = duration + 's';
    petal.style.animationDelay = (Math.random() * duration) + 's';
    petal.style.fontSize = (0.8 + Math.random() * 0.9) + 'rem';
    petalContainer.appendChild(petal);
  }

  /* =========================================================
     2. GIFT BOX OPEN SEQUENCE
  ========================================================= */
  const giftBox = document.getElementById('giftBox');
  const introSection = document.getElementById('intro');
  const scrollCue = document.getElementById('scrollCue');
  const sparkleField = document.getElementById('sparkleField');
  let boxOpened = false;

  function burstSparkles() {
    const COUNT = 22;
    for (let i = 0; i < COUNT; i++) {
      const spark = document.createElement('span');
      spark.className = 'spark';
      const angle = Math.random() * Math.PI * 2;
      const distance = 60 + Math.random() * 90;
      const sx = Math.cos(angle) * distance;
      const sy = Math.sin(angle) * distance - 20;
      spark.style.setProperty('--sx', sx + 'px');
      spark.style.setProperty('--sy', sy + 'px');
      spark.style.background = Math.random() > 0.5 ? 'var(--gold)' : 'var(--pink-deep)';
      spark.style.animationDelay = (Math.random() * 0.15) + 's';
      sparkleField.appendChild(spark);
      setTimeout(() => spark.remove(), 1200);
    }
  }

  function openGiftBox() {
    if (boxOpened) return;
    boxOpened = true;

    giftBox.classList.add('shaking');

    setTimeout(() => {
      giftBox.classList.remove('shaking');
      giftBox.classList.add('opened');
      burstSparkles();
      setTimeout(burstSparkles, 120);

      scrollCue.classList.add('show');

      // reveal the content behind, then let the person keep scrolling
      setTimeout(() => {
        introSection.classList.add('hidden');
        document.body.style.overflow = 'auto';
      }, 1100);
    }, 1100);
  }

  document.body.style.overflow = 'hidden'; // lock scroll until box opens
  giftBox.addEventListener('click', openGiftBox);

  // allow scrolling to also reveal once opened (in case intro overlay lingers)
  window.addEventListener('wheel', () => {
    if (boxOpened) document.body.style.overflow = 'auto';
  }, { passive: true });

  /* =========================================================
     3. SCROLL-REVEAL FOR PAGES
  ========================================================= */
  const pages = document.querySelectorAll('.page');
  const pageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.18 });
  pages.forEach(page => pageObserver.observe(page));

  /* =========================================================
     4. FLOWER DOT NAVIGATION
  ========================================================= */
  const flowerDots = document.querySelectorAll('.flower-dot');

  flowerDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const target = document.getElementById(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const dot = document.querySelector(`.flower-dot[data-target="${entry.target.id}"]`);
      if (!dot) return;
      if (entry.isIntersecting) {
        flowerDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      }
    });
  }, { threshold: 0.5 });
  pages.forEach(page => navObserver.observe(page));

  /* =========================================================
     5. EXPLORE BUTTON -> LETTER PAGE
  ========================================================= */
  const exploreBtn = document.getElementById('exploreBtn');
  const letterPage = document.getElementById('page-letter');
  exploreBtn.addEventListener('click', () => {
    letterPage.scrollIntoView({ behavior: 'smooth' });
  });

/* =========================================================
     6. ENVELOPE -> BUKA HALAMAN SURAT BARU
  ========================================================= */
  const envelope = document.getElementById('envelope');
  const waxSeal = document.getElementById('waxSeal');
  const letterHint = document.getElementById('letterHint');
  const letterContentPage = document.getElementById('page-letter-content');

  waxSeal.addEventListener('click', () => {
    if (envelope.classList.contains('open')) return;
    envelope.classList.add('open');
    letterHint.classList.add('faded');

    letterContentPage.classList.remove('hidden-page');

    setTimeout(() => {
      letterContentPage.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  });
  
  /* =========================================================
     7. FLOWER GARDEN HOVER CAPTION
  ========================================================= */
  const flowers = document.querySelectorAll('.flower');
  const bouquetCaption = document.getElementById('bouquetCaption');
  const defaultCaption = 'setiap bunga di sini punya arti sendiri 🌸';

  flowers.forEach(flower => {
    flower.addEventListener('mouseenter', () => {
      bouquetCaption.textContent = flower.dataset.name + ' 🌷';
    });
    flower.addEventListener('mouseleave', () => {
      bouquetCaption.textContent = defaultCaption;
    });
    // touch support
    flower.addEventListener('touchstart', () => {
      bouquetCaption.textContent = flower.dataset.name + ' 🌷';
    }, { passive: true });
  });

  /* =========================================================
     8. PLAYLIST PLAYBACK
  ========================================================= */
  const tracks = document.querySelectorAll('.track');

  function formatTime(seconds) {
    if (!isFinite(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function pauseAllExcept(except) {
    tracks.forEach(t => {
      if (t !== except) {
        t.classList.remove('playing');
        const a = t.querySelector('audio');
        if (a) a.pause();
      }
    });
  }

  tracks.forEach(track => {
    const playBtn = track.querySelector('.track-play');
    const audio = track.querySelector('audio');
    const fill = track.querySelector('.track-progress-fill');
    const timeLabel = track.querySelector('.track-time');

    playBtn.addEventListener('click', () => {
      const isPlaying = track.classList.contains('playing');

      if (isPlaying) {
        audio.pause();
        track.classList.remove('playing');
        return;
      }

      pauseAllExcept(track);

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => track.classList.add('playing'))
          .catch(() => {
            // no audio file added yet — still give visual feedback
            track.classList.add('playing');
          });
      } else {
        track.classList.add('playing');
      }
    });

    audio.addEventListener('timeupdate', () => {
      if (audio.duration) {
        fill.style.width = (audio.currentTime / audio.duration) * 100 + '%';
        timeLabel.textContent = formatTime(audio.currentTime);
      }
    });

    audio.addEventListener('ended', () => {
      track.classList.remove('playing');
      fill.style.width = '0%';
      timeLabel.textContent = '0:00';
    });

    audio.addEventListener('error', () => {
      // gracefully ignore missing audio files during preview
    });
  });

  /* =========================================================
     9. CLOSING PAGE GENTLE SPARKLE
  ========================================================= */
  const closingSparkleField = document.getElementById('closingSparkle');
  const closingPage = document.getElementById('page-closing');
  let closingSparkled = false;

  const closingObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !closingSparkled) {
        closingSparkled = true;
        for (let i = 0; i < 14; i++) {
          const spark = document.createElement('span');
          spark.className = 'spark';
          spark.style.left = (40 + Math.random() * 20) + '%';
          spark.style.top = '30%';
          const angle = Math.random() * Math.PI * 2;
          const distance = 80 + Math.random() * 120;
          spark.style.setProperty('--sx', (Math.cos(angle) * distance) + 'px');
          spark.style.setProperty('--sy', (Math.sin(angle) * distance) + 'px');
          spark.style.background = Math.random() > 0.5 ? 'var(--gold)' : 'var(--pink-deep)';
          spark.style.animationDelay = (Math.random() * 0.5) + 's';
          closingSparkleField.appendChild(spark);
          setTimeout(() => spark.remove(), 1500);
        }
      }
    });
  }, { threshold: 0.4 });
  closingObserver.observe(closingPage);

});