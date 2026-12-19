'use strict';
const cards = Array.from(document.querySelectorAll('.stage article'));
const menu = Array.from(document.querySelectorAll('.menu a'));
let language = 'zh-CN';
function langSwitch() {
  cards.forEach(card => {
    card.querySelectorAll('p[lang]').forEach(p => {p.hidden = p.lang !== language;});
    card.querySelector('.lang').textContent = language === 'en' ? '中文' : 'English';
    card.querySelector('.bottom a').href = 'prompts/' + card.dataset.key + (language === 'en' ? '.en' : '') + '.txt';
  });
}
function selectTask() {
  const key = location.hash.slice(1);
  if (key === 'use') return;
  let index = cards.findIndex(c => c.dataset.key === key);
  if (index === -1) index = 0;
  cards.forEach((card,i) => {
    card.hidden = i !== index;
    menu[i].setAttribute('aria-current', String(i === index));
    if (card.hidden) card.querySelectorAll('video,audio').forEach(m => m.pause());
  });
  const bar = menu[index].parentElement;
  if (bar.scrollWidth > bar.clientWidth) bar.scrollLeft = menu[index].offsetLeft - bar.offsetLeft;
  if (window.scrollY > document.querySelector('.layout').offsetTop) {
    document.querySelector('.layout').scrollIntoView({block:'start'});
  }
}
cards.forEach(card => {
  card.querySelector('.lang').onclick = () => {
    language = language === 'en' ? 'zh-CN' : 'en';
    langSwitch();
  };
  card.querySelector('.copy').onclick = async e => {
    const label = e.currentTarget.querySelector('span');
    const p = card.querySelector('p[lang]:not([hidden])');
    try {
      await navigator.clipboard.writeText(p.textContent);
      label.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(p);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(range);
      label.textContent = document.execCommand('copy') ? '已复制' : '已选中，请复制';
    }
    setTimeout(() => {label.textContent = '复制题面';},1800);
  };
});
window.addEventListener('hashchange',selectTask);
selectTask();
