const hero = document.querySelector('.hero');
const wallet = document.querySelector('.wallet');
const motion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
hero.addEventListener('pointermove', event => {
  if (!motion.matches) return;
  const bounds = hero.getBoundingClientRect();
  const offset = (event.clientY - bounds.top) / bounds.height - 0.5;
  wallet.style.setProperty('--lift', offset * 3 + '%');
  wallet.style.setProperty('--peek', offset * 5 + '%');
});
hero.addEventListener('pointerleave', () => {
  wallet.style.removeProperty('--lift');
  wallet.style.removeProperty('--peek');
});

const prices = [...document.querySelectorAll('.money input')];
const total = document.querySelector('.total output');
function updateTicket() {
  const amounts = prices.map(input => {
    const value = input.value.replace(/\s/g, '').replace(',', '.');
    const valid = /^\d{1,7}(\.\d{0,2})?$/.test(value);
    input.setAttribute('aria-invalid', String(!valid));
    return valid ? Math.round(Number(value) * 100) : NaN;
  });
  const sum = amounts[0] + amounts[1];
  total.textContent = Number.isFinite(sum)
    ? (sum / 100).toLocaleString('ru-RU', {minimumFractionDigits: 2}) + ' ₽'
    : 'Введите сумму до 9 999 999,99 ₽';
}
prices.forEach(input => input.addEventListener('input', updateTicket));

// Illustrative amounts in thousands of rubles.
const months = [
  ['Янв','Январь',80, [26,18,7,11]],
  ['Фев','Февраль',80,[24,17,6,9]],
  ['Мар','Март',85,[25,20,9,10]],
  ['Апр','Апрель',85,[56,21,7,12]],
  ['Май','Май',90,[24,18,8,15]],
  ['Июн','Июнь',90,[25,19,9,14]]
];
const categories = ['Дом','Продукты','Транспорт','Прочее'];
const plot = document.querySelector('.plot');
const summary = document.querySelector('.summary');
const rubles = value => (value * 1000).toLocaleString('ru-RU') + ' ₽';
months.forEach(([short, month, income, amounts], index) => {
  const spending = amounts.reduce((sum,n) => sum + n,0);
  const button = document.createElement('button');
  button.setAttribute('aria-label', month + ', доходы ' + rubles(income) + ', расходы ' + rubles(spending));
  button.innerHTML = '<span><i style="height:'+income+'%"></i><i style="height:'+spending+'%"></i></span>' + short;
  plot.append(button);
  function selectMonth() {
    for (const item of plot.children) item.setAttribute('aria-pressed', String(item === button));
    summary.innerHTML = '<h4>'+month+'</h4><div class="legend"><span>'+rubles(income)+'</span><span>'+rubles(spending)+'</span></div>' +
      amounts.map((amount,i) => '<div class="portion">'+categories[i]+'<i style="--share:'+amount / spending * 100+'%"></i><b>'+rubles(amount)+'</b></div>').join('');
    const difference = document.createElement('p');
    difference.textContent = (income >= spending ? 'Доходы выше расходов на ' : 'Расходы выше доходов на ') + rubles(Math.abs(income - spending));
    summary.append(difference);
  }
  button.addEventListener('click',selectMonth);
  if (index === 3) selectMonth();
});
