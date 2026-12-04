const descriptions = {
  pit: 'Шланг опускают в выгребную яму через люк.',
  septic: 'Удаляют жидкость и ил из камер септика.',
  station: 'Откачивают избыточный ил согласно регламенту станции.'
};
const diagram = document.querySelector('.diagram');
const description = document.querySelector('#demo-description');
const choices = document.querySelectorAll('[data-kind][aria-pressed]');
const pump = document.querySelector('#pump');

for (const button of choices) {
  button.addEventListener('click', () => {
    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(choice === button));
    }
    diagram.dataset.kind = button.dataset.kind;
    diagram.classList.remove('is-pumping');
    description.textContent = descriptions[button.dataset.kind];
    pump.textContent = 'Показать откачку';
  });
}

pump.addEventListener('click', () => {
  const pumping = diagram.classList.toggle('is-pumping');
  pump.textContent = pumping ? 'Вернуть уровень' : 'Показать откачку';
  description.textContent = pumping
    ? 'Содержимое перемещается по шлангу в цистерну.'
    : descriptions[diagram.dataset.kind];
});

document.querySelector('#quote').addEventListener('submit', event => {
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
    'Что откачать: ' + value('service'),
    value('volume') && 'Объём: ' + value('volume'),
    value('access') && 'Подъезд: ' + value('access')
  ].filter(Boolean).join('\n');
  window.location.href = 'https://wa.me/375291953535?text=' + encodeURIComponent(message);
});
