const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const seasonPicker = document.getElementById('season');
if (seasonPicker || document.documentElement.hasAttribute('data-follow-season')) {
  const seasonImages = {
    winter: ['truck-winter.webp', 'зимой'],
    spring: ['truck-spring.webp', 'весной'],
    summer: ['truck.webp', 'летом'],
    autumn: ['truck-autumn.webp', 'осенью']
  };
  const heroImage = document.getElementById('season-image');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let currentSeason = 'summer';
  let requestedSeason = 'summer';

  function calendarSeason() {
    const month = Number(new Intl.DateTimeFormat('en', {
      month: 'numeric',
      timeZone: 'Europe/Minsk'
    }).format(new Date()));
    return ['winter', 'winter', 'spring', 'spring', 'spring', 'summer',
      'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][month - 1];
  }

  function applySeason(preference) {
    const season = preference === 'auto' ? calendarSeason() : preference;
    const [file, caption] = seasonImages[season];
    requestedSeason = season;
    document.documentElement.dataset.season = season;
    themeColor.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    if (!heroImage || currentSeason === season) return;

    const candidate = new Image();
    candidate.addEventListener('load', () => {
      if (requestedSeason !== season || currentSeason === season) return;
      heroImage.classList.remove('photo-enter');
      heroImage.src = candidate.src;
      heroImage.alt = 'Иллюстрация вакуумной машины у загородного дома ' + caption;
      currentSeason = season;
      requestAnimationFrame(() => {
        if (requestedSeason === season) heroImage.classList.add('photo-enter');
      });
    });
    candidate.src = 'assets/' + file;
  }

  let savedSeason;
  try {
    savedSeason = localStorage.getItem('chistosliv-season');
  } catch {
    // The seasonal picker also works when browser storage is disabled.
  }
  const preference = Object.hasOwn(seasonImages, savedSeason) ? savedSeason : 'auto';
  applySeason(preference);
  if (seasonPicker) seasonPicker.value = preference;
  seasonPicker?.addEventListener('change', () => {
    applySeason(seasonPicker.value);
    try {
      localStorage.setItem('chistosliv-season', seasonPicker.value);
    } catch {
      // The selected theme remains active until the page closes.
    }
  });
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.09 });

  for (const block of document.querySelectorAll('.reveal, [data-enter] .demo')) {
    block.classList.add('will-reveal');
    revealObserver.observe(block);
  }
}

if (document.querySelector('.scene')) {
  const tankDescriptions = {
    pit: 'Шланг опускают через люк в выгребную яму.',
    septic: 'Откачивают жидкую часть и ил из камер септика.',
    station: 'Избыточный ил откачивают с учётом регламента станции.'
  };
  const scene = document.querySelector('.scene');
  const description = document.getElementById('demo-description');
  const meter = document.getElementById('demo-progress');
  const percentage = document.getElementById('demo-value');
  const choices = document.querySelectorAll('[data-kind][aria-pressed]');
  const pump = document.getElementById('pump');
  const duration = 4600;
  let progress = 0;
  let frame = 0;

  function drawProgress(value) {
    progress = value;
    scene.style.setProperty('--progress', String(value));
    const percent = Math.round(value * 100);
    if (meter.value !== percent) {
      meter.value = percent;
      percentage.textContent = percent + '%';
    }
  }

  function setPhase(phase, buttonText, message) {
    scene.dataset.phase = phase;
    pump.textContent = buttonText;
    description.textContent = message;
  }

  function finishPumping() {
    cancelAnimationFrame(frame);
    drawProgress(1);
    setPhase('done', 'Повторить схему', 'Уровень в ёмкости снизился. Откачанное содержимое находится в цистерне.');
  }

  function startPumping() {
    if (reducedMotion.matches) {
      finishPumping();
      return;
    }
    const offset = performance.now() - progress * duration;
    setPhase('running', 'Пауза', 'Содержимое движется по шлангу из ёмкости в цистерну.');

    function tick(now) {
      const value = Math.max(0, Math.min(1, (now - offset) / duration));
      if (value === 1) {
        finishPumping();
        return;
      }
      if (value - progress >= 33 / duration) drawProgress(value);
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
  }

  for (const button of choices) {
    button.addEventListener('click', () => {
      for (const choice of choices) {
        choice.setAttribute('aria-pressed', String(choice === button));
      }
      cancelAnimationFrame(frame);
      scene.dataset.kind = button.dataset.kind;
      drawProgress(0);
      setPhase('ready', 'Запустить схему', tankDescriptions[button.dataset.kind]);
    });
  }

  pump.addEventListener('click', () => {
    if (scene.dataset.phase === 'running') {
      cancelAnimationFrame(frame);
      setPhase('paused', 'Продолжить', 'Схема приостановлена.');
      return;
    }
    if (scene.dataset.phase === 'done') drawProgress(0);
    startPumping();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && scene.dataset.phase === 'running') finishPumping();
  });
}

document.getElementById('quote')?.addEventListener('submit', event => {
  event.preventDefault();
  const value = id => document.getElementById(id).value.trim();
  const place = document.getElementById('place');
  if (!value('place')) {
    place.value = '';
    place.reportValidity();
    return;
  }
  const message = [
    'Здравствуйте! Хотелось бы узнать стоимость откачки.',
    'Населённый пункт: ' + value('place'),
    'Что откачать: ' + new FormData(event.currentTarget).get('service'),
    value('volume') && 'Объём: ' + value('volume'),
    value('access') && 'Подъезд: ' + value('access')
  ].filter(Boolean).join('\n');
  window.location.href = 'https://wa.me/375291953535?text=' + encodeURIComponent(message);
});
