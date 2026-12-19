'use strict';
const rubrics = JSON.parse(document.getElementById('rubric').textContent);
const field = document.getElementById('pred');
const result = document.getElementById('result');
function evaluate(p, r) {
  const y = r.answer;
  let correct = 0;
  const n = Object.keys(y).length;
  if (r.rule === 'chord') {
    if (p && Object.keys(p).length === 3 && Array.isArray(p.notes) && p.notes.length &&
      p.notes.every((v,i,a) => Number.isInteger(v) && v>=21 && v<=108 && (!i || v>a[i-1])) &&
      p.notes.includes(p.last) && ['A','B','C','D'].includes(p.spread_bin)) {
      correct = ['notes','last','spread_bin'].filter(k=>JSON.stringify(p[k])===JSON.stringify(y[k])).length;
    }
  } else if (Array.isArray(p) && p.length === n) {
    if (r.rule === 'choice' && p.every(v=>r.choices.includes(v))) correct=p.filter((v,i)=>v===y[i]).length;
    if (r.rule === 'tolerance' && p.every(v=>Number.isFinite(v) && Math.abs(v)<=1e10 && (!r.integer || Number.isInteger(v)))) {
      correct = p.filter((v,i)=>Math.abs(v-(r.reference||y)[i])<=r.tolerance+1e-12).length;
    }
  }
  return [correct,n];
}
document.getElementById('mark').onclick = () => {
  result.hidden = false;
  result.className = 'keyrow';
  try {
    const pred = JSON.parse(field.value);
    if (!pred || Array.isArray(pred) || typeof pred !== 'object') throw new Error();
    let points = 0;
    const lines = Object.entries(rubrics).map(([id,r])=>{
      const [s,n] = evaluate(pred[id],r);
      points += Number(s===n);
      return id + '　' + s + ' / ' + n + (pred[id]==null ? '　未答' : s===n ? '　通过' : '　未通过');
    });
    result.style.whiteSpace = 'pre-line';
    result.textContent = '整题得分　'+points+' / 5\n'+lines.join('\n');
  } catch {
    result.textContent = '无法解析，请按模板填写以题号为键的 JSON 对象，检查引号和逗号。';
  }
};
document.getElementById('reset').onclick = () => {
  field.value = field.defaultValue;
  result.hidden = true;
};
