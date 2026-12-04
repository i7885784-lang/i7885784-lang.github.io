const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const preparationPhoto = document.querySelector('[data-preparation-photo]');
if (preparationPhoto) {
  preparationPhoto.src = 'assets/preparation-' + document.documentElement.dataset.season + '.webp';
  preparationPhoto.hidden = false;
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -28px' });

  for (const block of document.querySelectorAll('.reveal, [data-enter] .demo')) {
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
