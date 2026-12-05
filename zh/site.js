const config = window.PIWM_CONFIG;
const authors = document.querySelector('#authors');
authors.innerHTML = config.authors.map((name, index) => `<span>${name}${index < config.authors.length - 1 ? ',' : ''}</span>`).join(' ');

const sourceUrl = new URL(config.links.source, new URL('../', document.baseURI));
const links = document.querySelector('#paper-links');
const linkItems = [
  config.links.paperPdf ? `<a class="button primary" href="${config.links.paperPdf}">论文 PDF</a>` : `<span class="button disabled" title="尚未提供编译版论文 PDF">论文 PDF（待发布）</span>`,
  config.links.arxiv ? `<a class="button dark" href="${config.links.arxiv}">arXiv</a>` : `<span class="button disabled" title="尚未提供 arXiv 编号">arXiv（待发布）</span>`,
  config.links.code ? `<a class="button dark" href="${config.links.code}">代码</a>` : '',
  `<a class="button light" href="${sourceUrl.href}" download>LaTeX 源文件</a>`,
  `<a class="button light" href="mailto:${config.correspondence}">联系作者</a>`
];
links.innerHTML = linkItems.join('');

const candidates = {
  Greet: { change: '论文图中未列出', benefit: '—', risk: '—', status: '未给出标注' },
  Elicit: { change: '仍处于兴趣阶段，具体需求更清晰', benefit: '弄清顾客想比较什么', risk: '可能造成轻微打扰', status: '标注的最佳动作' },
  Inform: { change: '仍处于兴趣阶段，获得更多商品信息', benefit: '解答基本疑问', risk: '信息可能过于笼统', status: '候选动作' },
  Recommend: { change: '仍处于兴趣阶段，注意到一个具体选项', benefit: '缩小选择范围', risk: '过早推荐可能让顾客感到压力', status: '候选动作' },
  Hold: { change: '仍处于兴趣阶段，继续浏览', benefit: '给顾客自主探索的空间', risk: '顾客的问题可能尚未解决', status: '暂不介入' }
};
const actionNames = { Greet: '问候', Elicit: '询问需求', Inform: '提供信息', Recommend: '推荐', Hold: '暂不介入' };
const tabs = document.querySelector('.action-tabs');
Object.entries(candidates).forEach(([name]) => {
  const button = document.createElement('button');
  button.type = 'button'; button.role = 'tab'; button.textContent = actionNames[name]; button.dataset.candidate = name;
  if (name === 'Elicit') button.classList.add('active');
  tabs.appendChild(button);
});
tabs.addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return;
  tabs.querySelectorAll('button').forEach(item => item.classList.toggle('active', item === button));
  const item = candidates[button.dataset.candidate];
  document.querySelector('#candidate-name').textContent = actionNames[button.dataset.candidate];
  document.querySelector('#candidate-status').textContent = item.status;
  document.querySelector('#candidate-change').textContent = item.change;
  document.querySelector('#candidate-benefit').textContent = item.benefit;
  document.querySelector('#candidate-risk').textContent = item.risk;
});

const frameCaptions = ['顾客仍停留在设备旁。', '视线在不同展示区域间移动。', '身体微微前倾，尚未明确求助。'];
document.querySelector('.frame-strip').addEventListener('click', event => {
  const frame = event.target.closest('.frame'); if (!frame) return;
  document.querySelectorAll('.frame').forEach(item => item.classList.toggle('active', item === frame));
  document.querySelector('#frame-caption').textContent = frameCaptions[Number(frame.dataset.frame)];
});

const resultData = {
  full: { title: '从视频到服务动作的端到端准确率', note: '比较后果的版本将每个候选动作的预测结果交给“行动”模块，直接决策版本跳过这一步。', headers: ['模型及配置', '正确数', '准确率'], rows: [['Qwen2.5-VL-7B', '126 / 509', '24.75%'], ['PIWM（直接决策）', '231 / 509', '45.38%'], ['PIWM（比较动作后果）', '324 / 509', '63.65%', 'highlight'], ['GPT-4o', '351 / 509', '68.96%'], ['Gemini 2.5 Flash', '355 / 509', '69.74%']] },
  components: { title: '三个步骤的分项准确率', note: '“观察”要求同时答对顾客阶段与意图。“预判”考察下一阶段的预测准确率。“行动”以标注的顾客状态作为输入。表头括号内为各项样本量。', headers: ['模型', '观察（209）', '预判（309）', '行动（245）'], rows: [['Qwen2.5-VL-7B', '43.54%', '9.39%', '13.47%'], ['PIWM', '62.20%', '74.43%', '89.80%', 'highlight']] },
  ablations: { title: '完整流程的消融实验', note: '各组都在同一批 509 个测试案例上评估，均从相同的五个动作中进行选择。', headers: ['推理设置', '正确数', '准确率', '相对完整流程（百分点）'], rows: [['完整流程（观察、预判、行动）', '324 / 509', '63.65%', '—', 'highlight'], ['直接决策', '231 / 509', '45.38%', '−18.27'], ['移除显式行为证据', '141 / 509', '27.70%', '−35.95'], ['不提供“暂不介入”的后果预测', '244 / 509', '47.94%', '−15.72']] }
};
function renderResult(key) {
  const data = resultData[key];
  const header = data.headers.map(value => `<th>${value}</th>`).join('');
  const rows = data.rows.map(row => { const mark = row.at(-1) === 'highlight'; const cells = (mark ? row.slice(0,-1) : row).map(value => `<td>${value}</td>`).join(''); return `<tr class="${mark ? 'highlight' : ''}">${cells}</tr>`; }).join('');
  document.querySelector('#result-content').innerHTML = `<div class="result-head"><h3>${data.title}</h3><p>${data.note}</p></div><div class="table-scroll"><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
renderResult('full');
document.querySelector('.result-tabs').addEventListener('click', event => {
  const button = event.target.closest('button'); if (!button) return;
  document.querySelectorAll('.result-tab').forEach(item => item.classList.toggle('active', item === button)); renderResult(button.dataset.result);
});

document.querySelector('.copy-button').addEventListener('click', async event => {
  const button = event.currentTarget;
  const citation = document.querySelector('#bibtex');
  try {
    await navigator.clipboard.writeText(citation.textContent);
    button.textContent = '已复制';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = '已选中，请手动复制';
  }
  setTimeout(() => { button.textContent = '复制 BibTeX'; }, 2000);
});
const menu = document.querySelector('.menu-button');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') === 'true'; menu.setAttribute('aria-expanded', String(!open)); document.querySelector('.nav-links').classList.toggle('open', !open); });
document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => { menu.setAttribute('aria-expanded', 'false'); document.querySelector('.nav-links').classList.remove('open'); }));
const topButton = document.querySelector('.to-top');
window.addEventListener('scroll', () => topButton.classList.toggle('show', window.scrollY > 700)); topButton.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) entry.target.classList.add('visible'); }), {threshold:.12});
document.querySelectorAll('.reveal').forEach(item => observer.observe(item));
