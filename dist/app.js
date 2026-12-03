import {recallTopics} from './recall-topics.js?v=1';
import {abbreviationEntries, expandAbbreviations} from './abbreviations.js?v=3';
import {answerKeys, canGrade, gradeQuestion, sanitizeHistory, inModule, filterQuestions, summary, shuffle} from './core.js?v=11';
const $ = s => document.querySelector(s);
const KEY = 'icu.study.v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bankInfo = {
  recall: {title:'去年考点专项',short:'去年考点专项',description:'从六个已有题库选出的单选和多选题。可按五个考点分别练习，专项进度与错题单独保存。'},
  exams: {title:'急危重症 · 分年真题',short:'分年真题',file:'emergency-exams.json',description:'按年份选卷。2013 年有照片卷和汇编附卷；2016 年扫描件缺第 73–83 题，未附答案。'},
  collection: {title:'急危重症 · 练习题库',short:'急危题库',file:'emergency-collection.json',description:'按来源文件练习。重复收录的同题可在各自的来源下找到。'},
  papers:{title:'公共课模拟卷',short:'公共课模拟卷',file:'course-papers.json',description:'问卷星模拟卷一、二、三 · 每卷90道单选、10道多选 · 按卷筛选练习'},focus:{title:'考点专项模拟',short:'考点专项',file:'focus-questions.json',description:'依据完整版教材与课程考点 · 95 考点 · 600 单选 / 400 多选'},mock:{title:'原有模拟题',short:'原有模拟',file:'questions.json',description:'依据《实用重症医学》第2版指定删减范围 · 60 章'},past:{title:'历年真题（用户提供）',short:'历年真题',file:'past-papers.json',description:'来源：《危急重症题.doc》 · 622题均含解答分析与教材核对'}};
const sourceBanks = Object.keys(bankInfo).filter(id => bankInfo[id].file);
const topicById = new Map(recallTopics.map(topic => [topic.id, topic]));
const recallLink = () => new URL(location.href).searchParams.get('set') === 'last-year';
let banks={}, bank='mock', data, byId, history={}, unavailableHistory={}, pool=[], index=0, view='practice', mode='sequence', bankStates={};
let filters={module:'all',chapter:'all',point:'all',type:'all',unanswered:false,referenceOnly:false};
let selected=new Set(), submitted=false, toastTimer, restored=null, canSave=true;
const isPaper = (id=bank) => id==='papers';
const isArchive = (id=bank) => id==='exams' || id==='collection';
const isPast = (id=bank) => id==='past';
const isFocus = (id=bank) => id==='focus';
const emptyFilters = () => ({module:'all',chapter:'all',point:'all',type:'all',unanswered:false,referenceOnly:false});
function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,2600);}
function snapshot(){return {filters:{...filters},mode,queue:pool.map(q=>q.id),current:pool[index]?.id,view};}
function save(){
  bankStates[bank]=snapshot();
  try{localStorage.setItem(KEY,JSON.stringify({version:2,bank,history:{...unavailableHistory,...history},bankStates,...snapshot()}));}
  catch{canSave=false;$('#storage-warning').hidden=false;$('#save-hint').textContent='当前浏览器无法保存记录，本次仍可正常作答';}
}
function stats(){
  const s=summary(data.questions,history);
  $('#stat-done').textContent=s.done;$('#stat-total').textContent=s.total;
  $('#stat-rate').textContent=s.rate===null?'—':s.rate+'%';
  $('#rate-caption').textContent=isPast()?'答案一致率（可判分题）':'最近作答正确率';
  $('#stat-wrong').textContent=s.wrong;$('#wrong-nav').textContent=s.wrong;
  $('#overall-fill').style.width=(s.total?s.done/s.total*100:0)+'%';
  $('#ungraded-stats').hidden=!(s.ungraded>0);
  $('#ungraded-stats').textContent='另有 '+(s.ungraded||0)+' 题已查阅，不计入正确率。';
}
const failedBanks = new Set();
const pendingBanks = new Map();
let preferredBank;
function renderBankPicker(){
  $('#bank-list').innerHTML=Object.entries(bankInfo).map(([id,info])=>{
    const count=banks[id]?.questions.length;
    const retry = failedBanks.has(id) || (id === 'recall' && failedBanks.size > 0);
    const label=count ? count+' 题' : retry ? '点此重试' : '载入中…';
    return `<button class="bank-button ${data && id===bank?'active':''}" data-bank="${id}" aria-pressed="${!!data && id===bank}" ${id==='recall' || count || retry?'':'disabled'}><span>${esc(info.title)}</span><strong>${label}</strong></button>`;
  }).join('');
  document.querySelectorAll('[data-bank]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.bank;
    preferredBank=id;
    if (banks[id]) {
      openBank(id);
      updateSetLink(id);
    } else if (id === 'recall') {
      $('#bank-description').textContent='正在载入五个考点，准备好后将打开专项。';
      updateSetLink(id);
      for (const source of sourceBanks) if (!banks[source] && failedBanks.has(source)) requestBank(source);
    } else if (failedBanks.has(id)) {
      updateSetLink(id);
      requestBank(id);
    }
  }));
  const loaded=sourceBanks.map(id=>banks[id]).filter(Boolean);
  $('#bank-total-label').textContent=loaded.length===sourceBanks.length
    ? loaded.length+' 个题库 · '+loaded.reduce((n,b)=>n+b.questions.length,0)+' 道题'
    : '已载入 '+loaded.length+' / '+sourceBanks.length+' 个题库';
  $('#about-past-count').textContent=banks.past?.questions.length??'—';
  $('#bank-load-warning').hidden=failedBanks.size===0;
  $('#bank-load-warning').textContent=Array.from(failedBanks,id=>bankInfo[id].title).join('、')+' 暂未下载完成。点对应题库可重试，已载入的题库可继续练习。';
}
function renderBankControls(){
  renderBankPicker();
  $('#mobile-modules').classList.toggle('recall-modules', bank === 'recall');
  $('#bank-description').textContent=bankInfo[bank].description+(isArchive() ? ' 可判分 '+data.metadata.graded+' 题，自测查阅 '+(data.questions.length-data.metadata.graded)+' 题。' : '')+(isPast()&&data.questions.some(q=>q.referenceStatus)?' · 已为 '+data.questions.filter(q=>q.referenceStatus).length+' 道疑义题补充参考答案与依据':'');
  $('#bank-era-note').hidden=!isPast();$('#reference-only-label').hidden=!isPast();
  $('#side-scope-hint').textContent=bank==='recall'?'按五个考点练习':isArchive()?(bank==='exams'?'按考试年份':'按资料来源'):isPaper()?'选择试卷':isPast()?'按原题顺序':isFocus()?'按考点巩固':'按章节巩固';
  $('#scope-filter-label').textContent=isArchive()?'原卷或题组':isPaper()?'试卷及题段':isPast()?'题目分组':isFocus()?'考点':'章节';
  $('#progress-bank-title').textContent=bankInfo[bank].title+' · 学习进度';
  $('#progress-description').textContent=isArchive()?'有可核对答案的选择题计入成绩，其他题目记录为已查阅。':isPast()?'按各题标注的原答案或参考答案记录最近一次提交；有歧义或条件不全的题不计分。':'统计每题最近一次提交。答错的知识点，值得再看一眼。';
  $('#reset-progress').textContent='清空本题库记录';
  $('#type-filter').innerHTML='<option value="all">全部题型</option><option value="single">单选题</option><option value="multiple">多选题</option>'+(data.questions.some(q=>q.type==='unknown')?'<option value="unknown">待核对题型</option>':'')+(data.questions.some(q=>q.type==='subjective')?'<option value="subjective">非选择题</option>':'');
  renderNotes();
}
function restoreSession(state={}){
  const f=state.filters||{};
  filters={module:data.modules.some(m=>m.id===f.module)?f.module:'all',chapter:data.chapters.some(c=>String(c.chapter)===String(f.chapter))?String(f.chapter):'all',point:isFocus()&&data.points?.some(p=>p.id===f.point)?f.point:'all',type:['single','multiple','unknown','subjective'].includes(f.type)?f.type:'all',unanswered:!!f.unanswered,referenceOnly:isPast()&&!!f.referenceOnly};
  view=['wrong','progress'].includes(state.view)?state.view:'practice';
  if(view==='wrong')filters.unanswered=false;
  mode=state.mode==='random'?'random':'sequence';
  renderChapterOptions();
  const available=filterQuestions(data.questions,history,filters,view);
  pool=mode==='random'?shuffle(available).slice(0,20):available;
  if(mode==='random'&&Array.isArray(state.queue)){
    const allowed=new Set(filterQuestions(data.questions,history,{...filters,unanswered:false},view).map(q=>q.id));
    const restoredPool=[...new Set(state.queue)].filter(id=>allowed.has(id)&&byId.has(id)).slice(0,20).map(id=>byId.get(id));
    if(restoredPool.length)pool=restoredPool;
  }
  index=Math.max(0,pool.findIndex(q=>q.id===state.current));
  moduleButtons();renderQuestion();updateViewVisibility();if(view==='progress')renderProgress();save();
}
function setBank(next){
  if(next===bank||!banks[next])return;
  bankStates[bank]=snapshot();bank=next;data=banks[bank];
  renderBankControls();restoreSession(bankStates[bank]||{});
}
function activeModule(){return data.modules.find(m=>m.id===filters.module);}
function moduleButtons(){
  const all=[{id:'all',title:bank==='recall'?'整套练习':'全部范围',short:bank==='recall'?'整套练习':'全部',chapters:[]}].concat(data.modules);
  $('#module-list').innerHTML=all.map(m=>{const qs=m.id==='all'?data.questions:data.questions.filter(q=>inModule(q,m.id)),s=summary(qs,history);return `<button class="module-button ${filters.module===m.id?'active':''}" data-module="${esc(m.id)}" aria-pressed="${filters.module===m.id}"><span>${esc(m.title)}</span><small>${s.done}/${s.total}</small></button>`;}).join('');
  $('#mobile-modules').innerHTML=all.map(m=>`<button class="mobile-module ${filters.module===m.id?'active':''}" data-module="${esc(m.id)}" aria-pressed="${filters.module===m.id}">${esc(m.short)}</button>`).join('');
  document.querySelectorAll('[data-module]').forEach(b=>b.addEventListener('click',()=>{filters.module=b.dataset.module;filters.chapter='all';filters.point='all';mode='sequence';renderChapterOptions();rebuild();}));
}
function renderChapterOptions(){
  $('#chapter-filter').closest('label').hidden = bank === 'recall';
  if (bank === 'recall') {
    filters.chapter='all';
    filters.point='all';
  } else if(isFocus()){
    const points=data.points.filter(p=>filters.module==='all'||p.module===filters.module);
    if(!points.some(p=>p.id===filters.point))filters.point='all';
    filters.chapter='all';
    $('#chapter-filter').innerHTML='<option value="all">'+(filters.module==='all'?'全部 95 个考点':'本专题全部考点')+'</option>'+points.map(p=>`<option value="${esc(p.id)}">${esc(p.id+' · '+p.title)}</option>`).join('');
    $('#chapter-filter').value=filters.point;
  }else{
    const chapters=data.chapters.filter(c=>filters.module==='all'||c.module===filters.module);
    if(!chapters.some(c=>String(c.chapter)===filters.chapter))filters.chapter='all';
    const allLabel=isArchive()?'全部题组':isPaper()?'全部题段':isPast()?'全部题目分组':filters.module==='all'?'全部 '+data.chapters.length+' 章':'本模块全部章节';
    $('#chapter-filter').innerHTML='<option value="all">'+allLabel+'</option>'+chapters.map(c=>`<option value="${c.chapter}">${isArchive()||isPast()||isPaper()?'':'第'+c.chapter+'章 · '}${esc(c.title)}</option>`).join('');
    $('#chapter-filter').value=filters.chapter;
  }
  $('#type-filter').value=filters.type;
  $('#reference-only').checked=!!filters.referenceOnly;$('#unanswered-only').checked=filters.unanswered;$('#unanswered-only').disabled=view==='wrong';
}
function rebuild(restoreId=null){
  const available=filterQuestions(data.questions,history,filters,view);
  pool=mode==='random'?shuffle(available).slice(0,20):available;index=Math.max(0,pool.findIndex(q=>q.id===restoreId));
  moduleButtons();renderQuestion();save();
}
function updateViewVisibility(){
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  $('#progress-view').hidden=view!=='progress';$('#practice-view').hidden=view==='progress';
}
function setView(next){
  const resumeId=view==='progress'&&next==='practice'?pool[index]?.id:null;
  view=next;updateViewVisibility();
  if(view==='progress'){renderProgress();save();return;}
  if(view==='wrong')filters.unanswered=false;
  renderChapterOptions();mode='sequence';rebuild(resumeId);
}
function renderQuestion(){
  stats();const q=pool[index];
  const originalBank = q?.sourceBank || bank;
  $('#question-card').classList.toggle('archive-card',isArchive(originalBank));
  const chapter=data.chapters.find(c=>String(c.chapter)===filters.chapter);
  const scope=isFocus()?(filters.point==='all'?(activeModule()?.title||'全部考点'):'考点 '+filters.point):filters.chapter==='all'?(activeModule()?.title||'全部范围'):(isArchive()||isPast()||isPaper()?chapter?.title||'所选分组':'第'+filters.chapter+'章');
  $('#session-label').textContent=bankInfo[bank].short+' · '+(view==='wrong'?'错题复习':mode==='random'?'随机练习 · '+pool.length+'题':'顺序练习')+' · '+scope+(filters.unanswered?' · 本轮未做题':'')+(filters.referenceOnly?' · 补充参考答案':'');
  $('#sequence-button').hidden=mode!=='random';
  $('#question-card').hidden=!q;$('#empty-state').hidden=!!q;$('#question-nav').hidden=!q;
  if(!q){$('#empty-title').textContent=view==='wrong'?'这个范围没有待复习错题':filters.unanswered?'这个范围已经练完了':'当前筛选没有题目';$('#empty-message').textContent=view==='wrong'?'待核对题不进入错题；已计分的错题再次答对后自动移出。':'调整分组或题型，继续下一组练习。';return;}
  selected=new Set(history[q.id]?.selected||[]);submitted=!!history[q.id];
  const noOptions=!q.options?.length, unknown=q.type==='unknown';
  const typeLabel=q.format || (q.type==='single'?'单选题':q.type==='multiple'?'多选题':q.type==='subjective'?'非选择题':'题型待核对');
  const instruction=isArchive(originalBank)&&q.type==='subjective'?'先尝试作答，再展开答案或核对说明。':noOptions?'这道题的选项格式不完整，可查看原题与参考说明；暂不计分。':unknown?'题型或选项存在疑义，可选择后查看参考说明；暂不计分。':q.type==='single'?'请选择一个答案，点击后查看反馈。':'可选择多个答案，选完后提交；可判分题须全部选对。';
  $('#question-card').innerHTML=`<div class="question-meta"><div class="question-tags"><span class="pill bank-pill">${esc(bankInfo[originalBank].short)}</span><span class="pill ${q.type==='multiple'?'multiple':''}">${esc(typeLabel)}</span>${isPast(originalBank)&&q.referenceStatus?'<span class="pill reference-pill">已补参考答案</span>':''}${!canGrade(q)?'<span class="pill review-pill">自测查阅 · 不计分</span>':`<span class="difficulty">${esc(q.difficulty)}</span>`}</div><span class="question-id">${esc((q.originalId || q.id).toUpperCase())}</span></div><div class="chapter-name"></div><h2 id="question-title"></h2><p class="instruction">${instruction}</p><div class="options" role="group" aria-label="答案选项"></div><div id="question-glossary"></div><div class="submit-row" id="submit-row" ${q.type==='single'&&!noOptions?'hidden':''}><small id="selection-count"></small><button class="primary-button" id="submit-answer">${isArchive(originalBank)&&noOptions?'查看答案与来源':noOptions?'查看原题':canGrade(q)?'提交答案':isArchive(originalBank)?'核对答案与来源':isPaper(originalBank)?'查看参考答案':'查看原题与标记'}</button></div><div id="feedback-slot"></div>`;
  $('#submit-answer').addEventListener('click',submit);paintQuestionText(q);paintOptions();if(submitted)showFeedback(false);
  $('#position-label').textContent=(index+1)+' / '+pool.length;$('#prev-button').disabled=index===0;$('#next-button').textContent=index===pool.length-1?'查看进度 →':'下一题 →';
}
// In questions testing a term's meaning, reveal the gloss with the answer, including on retry.
const definitionQuestions = new Set([
  'ch35-01', 'ch37-01', 'ch95-02', 'past-doc-0460',
  'focus-3-1-03', 'focus-3-9-02', 'focus-4-8-01', 'focus-6-4-06',
  'focus-7-3-01', 'focus-7-3-07', 'focus-7-5-01', 'focus-7-7-01',
  'focus-7-12-09', 'focus-8-4-03', 'focus-8-4-09', 'focus-8-7-03',
  'focus-9-2-03', 'focus-9-2-07',
]);

function showQuestionTerms(q) {
  return submitted || !(q.testsTerm || definitionQuestions.has(q.originalId || q.id));
}

function paintQuestionText(q) {
  const context = glossaryContext(q);
  const showTerms = showQuestionTerms(q);
  const label = text => showTerms ? expandAbbreviations(text, context) : text;
  const chapter = $('.chapter-name');
  if (isArchive(q.sourceBank)) {
    const origin = q.origins.find(o=>o.chapter===Number(filters.chapter)) || q.origins.find(o=>o.module===filters.module) || q.origins[0];
    chapter.textContent = origin.group + ' · 原编号 ' + origin.number;
  } else if (isPaper(q.sourceBank)) {
    chapter.textContent = q.source.paperTitle + ' · 第 ' + q.source.ordinal + ' 题';
  } else if (isPast(q.sourceBank)) {
    chapter.textContent = (q.source?.section || '原文件') + ' · 原题号 ' + (q.source?.number ?? '—') + ' · 收录序号 ' + (q.source?.ordinal ?? '—');
  } else {
    chapter.textContent = '';
    if (isFocus(q.sourceBank)) chapter.append('考点 ' + q.pointId + (showTerms ? ' · ' + label(q.pointTitle) : ''), document.createElement('br'));
    chapter.append('第 ' + q.chapter + ' 章 · ' + label(q.chapterTitle));
  }
  if (q.sourceBank) chapter.prepend(topicById.get(q.module).title + ' · ');
  $('#question-title').textContent = label(q.stem || '原题格式待核对，请查看来源内容');
  $('#question-glossary').innerHTML = showTerms
    ? glossary([q.pointTitle, q.chapterTitle, q.stem, ...q.options.map(option => option.text)], context, '本题缩写')
    : '<p class="term-glossary">提交后显示本题缩写的中文全称。</p>';
}
function paintOptions(){
  const q=pool[index],gradable=canGrade(q), answerLabel=q.referenceStatus?'参考答案':'原答案';
  const context = glossaryContext(q), showTerms = showQuestionTerms(q);
  $('.options').innerHTML=(q.options||[]).map(o=>{
    const chosen=selected.has(o.key),correct=submitted&&gradable&&answerKeys(q).includes(o.key),wrong=submitted&&gradable&&chosen&&!correct;
    let status=correct?(isPast(q.sourceBank)?(chosen?answerLabel:answerLabel+' · 未选'):(chosen?'正确':'正确 · 漏选')):(wrong?(isPast(q.sourceBank)?'与'+answerLabel+'不同':'选错'):'');
    if(q.type==='single'&&correct&&!chosen)status=isPast(q.sourceBank)?answerLabel:'正确答案';
    return `<button class="option ${q.type} ${chosen?'selected':''} ${correct?'correct':''} ${wrong?'wrong':''}" data-option="${esc(o.key)}" aria-pressed="${chosen}" ${submitted?'disabled':''}><span class="option-letter">${esc(o.key)}</span><span class="option-text">${esc(showTerms ? expandAbbreviations(o.text, context) : o.text)}</span>${status?`<span class="option-state">${status}</span>`:''}</button>`;
  }).join('');
  document.querySelectorAll('[data-option]').forEach(b=>b.addEventListener('click',()=>{if(submitted)return;const key=b.dataset.option;if(q.type==='single'){selected=new Set([key]);submit();}else{selected.has(key)?selected.delete(key):selected.add(key);paintOptions();}}));
  if(q.type!=='single'||!q.options?.length){$('#selection-count').textContent=q.options?.length?'已选 '+selected.size+' 项':'原题仅供查阅';$('#submit-answer').disabled=!!q.options?.length&&selected.size===0;$('#submit-row').hidden=submitted;}
}
function submit(){
  const q=pool[index],noOptions=!q.options?.length;
  if(submitted||(!noOptions&&selected.size===0))return;
  const old=history[q.id];submitted=true;
  history[q.id]={selected:[...selected].sort(),correct:gradeQuestion([...selected],q),attempts:(old?.attempts||0)+1,at:new Date().toISOString(),...(noOptions?{reviewed:true}:{})};
  if (q.testsTerm || definitionQuestions.has(q.originalId || q.id)) paintQuestionText(q);
  paintOptions();showFeedback(true);stats();moduleButtons();save();
}
function glossaryContext(q) {
  return [q.stem, q.chapterTitle, q.pointTitle].filter(Boolean).join('。');
}
function glossary(passages, context, title, open = false) {
  const terms = new Map();
  for (const passage of passages) {
    for (const entry of abbreviationEntries(passage, context)) {
      terms.set(entry.term + '|' + entry.fullName, entry);
    }
  }
  if (!terms.size) return '';
  const items = [...terms.values()].map(({term, fullName}) =>
    `<li><b>${esc(term)}</b>　${esc(fullName)}</li>`).join('');
  return `<details class="term-glossary"${open ? ' open' : ''}><summary>${esc(title)} · ${terms.size} 项</summary><ul>${items}</ul></details>`;
}
function annotateFeedback(q) {
  const panel = $('#feedback-slot');
  const context = glossaryContext(q);
  for (const element of panel.querySelectorAll('.rationale, .knowledge-box p, .option-analysis dt span, .option-analysis dd, .textbook-note, .version-note, .result-banner small, .reference-sources li, .reference-sources li p')) {
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) node.textContent = expandAbbreviations(node.textContent, context);
    }
  }
  for (const link of panel.querySelectorAll('.reference-sources a')) {
    link.textContent = expandAbbreviations(link.textContent, context);
  }
  for (const element of panel.querySelectorAll('blockquote, .original-source pre')) {
    const excerpt = element.querySelector('p')?.textContent || element.textContent;
    element.insertAdjacentHTML('afterend', glossary([excerpt], context, '原文缩写', true));
  }
}
function sourceMarkup(sources=[]){
  const seen=new Set();return sources.map(s=>{
    const content=s.tableText||s.quote, key=s.page+':'+content;
    if(seen.has(key))return '';seen.add(key);
    const label=s.bookPage?`完整版 PDF · 第 ${esc(s.page)} 页 / 书内第 ${esc(s.bookPage)} 页`:`删减版 PDF · 第 ${esc(s.page)} 页`;
    return `<blockquote><span class="source-page">${label}${s.chapter?' · 第'+esc(s.chapter)+'章':''}${s.tableText?' · 原表/公式整理':''}</span><p>${s.tableText?esc(content):'“'+esc(content)+'”'}</p></blockquote>`;
  }).join('');
}
function referenceSourcesMarkup(sources=[]){
  return sources.map(s=>{
    const title=esc(s.title||'参考依据');
    const url=typeof s.url==='string'&&/^https?:\/\//.test(s.url)?s.url:null;
    const pages=Array.isArray(s.pdfPages)?s.pdfPages.join('、'):s.pdfPages;
    return `<li>${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title}</a>`:title}${pages?` · 删减版 PDF 第 ${esc(pages)} 页`:''}${s.excerpt?`<p>${esc(s.excerpt)}</p>`:''}</li>`;
  }).join('');
}
function detailedExplanationMarkup(q){
  const e=q.detailedExplanation;if(!e)return '';
  const labels={direct:'教材直接支持',related:'教材提供相关依据',not_found:'未找到直接对应原文',version_difference:'教材与题目存在版本差异'};
  const status=labels[e.textbookStatus]||'教材核对说明';
  const options=new Map(q.options.map(o=>[o.key,o.text]));
  return `<section class="past-explanation" aria-label="逐题解答分析"><h3 class="explanation-heading">解答结论</h3><div class="knowledge-box explanation-conclusion"><p>${esc(e.conclusion)}</p></div><h3 class="explanation-heading">为什么这样选</h3><p class="rationale">${esc(e.reasoning)}</p>${e.optionAnalysis?.length?`<details class="option-analysis" open><summary>逐项辨析</summary><dl>${e.optionAnalysis.map(o=>`<div><dt><b>${esc(o.key)}</b><span>${esc(options.get(o.key)||'原选项')}</span></dt><dd>${esc(o.analysis)}</dd></div>`).join('')}</dl></details>`:''}<div class="knowledge-box"><strong>记住这一点</strong><p>${esc(e.memory)}</p></div><div class="source-heading"><h3>教材怎么说</h3><small>${esc(status)}</small></div><p class="textbook-note">${esc(e.textbookNote)}</p>${sourceMarkup(e.sources)}${e.externalSources?.length?`<details class="external-references" open><summary>补充核对资料（非教材原文）</summary><ul class="reference-sources">${referenceSourcesMarkup(e.externalSources)}</ul></details>`:''}${e.answerReview&&e.answerReview.status!=='agree'?`<div class="version-note answer-review"><b>答案核对</b> · ${esc(e.answerReview.reason)}</div>`:''}${q.referenceSources?.length?`<details class="legacy-references"><summary>其他核对依据</summary><ul class="reference-sources">${referenceSourcesMarkup(q.referenceSources)}</ul></details>`:''}</section>`;
}
function pastFeedback(q,correct){
  const ungraded=correct===null, hasReference=!!q.referenceStatus;
  const title=ungraded?(hasReference?'参考答案已补充，本题暂不计分':'原答案待核对，暂不计分'):hasReference?(correct?'与参考答案一致':'与参考答案不一致'):(correct?'与原文件答案一致':'与原文件答案不一致');
  const answerText=(q.rawAnswers?.length?q.rawAnswers:q.answers||[]).join('、')||'未提供明确答案';
  const detail=hasReference?(ungraded?'原题存在条件缺失、选项歧义或版本差异，请阅读下方参考结论。':'本题按下方参考答案判分，原文件标记保留供对照。'):ungraded?(q.answerNote||'保留原题供核对，不纳入一致率和错题统计。'):'本题按原文件答案判分；关键推理、逐项辨析及教材核对见下方。';
  const raw=q.source?.raw||'';
  const reference=q.detailedExplanation?detailedExplanationMarkup(q):hasReference?`<div class="knowledge-box reference-answer"><strong>补充参考答案${!ungraded?' · '+esc(answerKeys(q).join('、')):''}</strong><p>${esc(q.referenceAnswerText)}</p></div><h3 class="explanation-heading">核对说明</h3><p class="rationale">${esc(q.referenceRationale)}</p>${q.referenceSources?.length?`<h3 class="explanation-heading">参考依据</h3><ul class="reference-sources">${referenceSourcesMarkup(q.referenceSources)}</ul>`:''}`:`<h3 class="explanation-heading">原文件解析</h3><p class="rationale">${esc(q.rationale||'原文件未附独立解析。请结合教材核对，不将原答案标记直接视为现行临床结论。')}</p>${q.knowledge?`<div class="knowledge-box"><strong>原文件知识点</strong><p>${esc(q.knowledge)}</p></div>`:''}`;
  return `<section class="feedback" aria-label="作答反馈与原题来源"><div class="result-banner ${ungraded?'neutral':correct?'':'incorrect'}" role="status"><span class="result-symbol" aria-hidden="true">${ungraded?'?':correct?'✓':'×'}</span><div><strong>${title}</strong><small>${esc(detail)}</small></div></div><p class="answer-line">你的选择 <b>${[...selected].sort().join('、')||'已查看原题'}</b><br>${hasReference?'原文件标记（供对照）':ungraded?'原文件标记（待核对）':'原文件答案'} <b>${esc(answerText)}</b></p>${reference}${!hasReference&&!ungraded&&q.answerNote?`<div class="version-note">${esc(q.answerNote)}</div>`:''}<details class="original-source"><summary>查看原题及答案标记</summary><p class="source-page">${esc(q.source?.document||'危急重症题.doc')} · ${esc(q.source?.section||'原文件')} · 原题号 ${esc(q.source?.number??'—')} · 收录序号 ${esc(q.source?.ordinal??'—')}</p><pre>${esc(raw||'原题内容未能提取')}</pre></details>${q.note?`<div class="version-note"><b>原题提示</b> · ${esc(q.note)}</div>`:''}<div class="feedback-actions"><button class="quiet-button" id="retry-question">↻ 遮住反馈，再练一次</button></div></section>`;
}
function paperFeedback(q, correct) {
  const graded = correct !== null;
  const message = graded ? (correct ? '与参考答案一致' : '与参考答案不一致') : '本题有条件或版本差异，暂不计分';
  const list = q.answers.join('、') || '见解析';
  const textbook = q.sources?.length ? `<h3 class="explanation-heading">相关教材摘录</h3>${sourceMarkup(q.sources)}` : '';
  const references = q.externalSources?.length ? `<details class="external-references"><summary>补充参考资料</summary><ul class="reference-sources">${referenceSourcesMarkup(q.externalSources)}</ul></details>` : '';
  const memory = q.knowledge ? `<div class="knowledge-box"><strong>记忆要点</strong><p>${esc(q.knowledge)}</p></div>` : '';
  return `<section class="feedback" aria-label="模拟卷参考答案与解析">
    <div class="result-banner ${graded ? (correct ? '' : 'incorrect') : 'neutral'}" role="status"><span class="result-symbol">${graded ? (correct ? '✓' : '×') : '?'}</span><strong>${message}</strong></div>
    <p class="answer-line">你的选择 <b>${esc([...selected].sort().join('、'))}</b><br>${graded ? '参考答案' : '参考方向'} <b>${esc(list)}</b></p>
    <h3 class="explanation-heading">答案解析</h3><p class="rationale">${esc(q.rationale)}</p>${memory}${textbook}${references}
    <p class="paper-origin"><a href="${esc(q.source.url)}" target="_blank" rel="noopener noreferrer">查看问卷星原卷</a> · 第 ${esc(q.source.ordinal)} 题 · 参考答案由本题库整理</p>
    <div class="feedback-actions"><button class="quiet-button" id="retry-question">↻ 遮住解析，再练一次</button></div></section>`;
}
function archiveFeedback(q, correct) {
  const graded = correct !== null;
  const heading = graded ? (correct ? '与答案一致' : '与答案不一致') : '已查阅 · 不计分';
  const choice = q.options.length ? '<p class="answer-line">你的选择 <b>' + esc([...selected].sort().join('、')) + '</b></p>' : '';
  const keys = q.answers.map(key => {
    const option = q.options.find(o => o.key === key);
    return option ? key + '．' + option.text : key;
  });
  const answer = q.writtenAnswer || keys.join('；') || (q.rationale ? '原卷未附明确答案，可查看下方复习提示。' : '这份资料未提供可核对的答案。');
  const explanation = q.rationale ? '<h3 class="explanation-heading">解析</h3><p class="rationale">' + esc(q.rationale) + '</p>' : '';
  const previous = byId.get(q.legacyId);
  const match = q.comparedWith;
  const comparison = match ? '<p class="version-note">同题资料对照 · 《' + esc(match.file) + '》原编号 ' + esc(match.number) + '，按本题选项排列为 ' + esc(match.answers.join('、')) + '。</p>' : '';
  const originList = q.origins.map(o => '<li>' + esc(o.file) + ' · ' + esc(o.group) + ' · 原编号 ' + esc(o.number) + '</li>').join('');
  return `<section class="feedback" aria-label="答案与资料来源">
    <div class="result-banner ${graded ? (correct ? '' : 'incorrect') : 'neutral'}" role="status"><strong>${heading}</strong></div>
    ${choice}<div class="knowledge-box"><strong>${esc(q.answerLabel || '答案核对')}</strong><p>${esc(answer)}</p></div>
    ${q.note ? '<p class="version-note">' + esc(q.note) + '</p>' : ''}${comparison}${explanation}
    ${previous?.detailedExplanation ? '<details class="option-analysis"><summary>查看既有题库同题解析 · ' + esc(previous.id.toUpperCase()) + '</summary>' + detailedExplanationMarkup(previous) + '</details>' : ''}
    <details class="external-references"><summary>查看来源与原编号</summary><ul class="reference-sources">${originList}</ul></details>
    <div class="feedback-actions"><button class="quiet-button" id="retry-question">↻ 遮住反馈，再练一次</button></div></section>`;
}
function showFeedback(announce){
  const q=pool[index],correct=gradeQuestion([...selected],q);
  if(isArchive(q.sourceBank))$('#feedback-slot').innerHTML=archiveFeedback(q,correct);
  else if(isPaper(q.sourceBank))$('#feedback-slot').innerHTML=paperFeedback(q,correct);
  else if(isPast(q.sourceBank))$('#feedback-slot').innerHTML=pastFeedback(q,correct);
  else{
    const missed=q.answers.filter(a=>!selected.has(a)),extras=[...selected].filter(a=>!q.answers.includes(a));
    const detail=correct?'这道题的关键条件，你判断对了。':q.type==='multiple'?[missed.length?'漏选 '+missed.join('、'):'',extras.length?'多选/错选 '+extras.join('、'):''].filter(Boolean).join('；'):'看看哪个条件改变了判断。';
    $('#feedback-slot').innerHTML=`<section class="feedback" aria-label="作答反馈与教材知识"><div class="result-banner ${correct?'':'incorrect'}" role="status"><span class="result-symbol" aria-hidden="true">${correct?'✓':'×'}</span><div><strong>${correct?'回答正确':'本题未答对'}</strong><small>${esc(detail)}</small></div></div><p class="answer-line">你的答案 <b>${[...selected].sort().join('、')}</b>　 ·　 正确答案 <b>${q.answers.join('、')}</b></p><h3 class="explanation-heading">答案解析</h3><p class="rationale">${esc(q.rationale)}</p><div class="knowledge-box"><strong>这一题，记住这一点</strong><p>${esc(q.knowledge)}</p></div><div class="source-heading"><h3>教材原文摘录</h3><small>来源：《实用重症医学》第2版</small></div>${sourceMarkup(q.sources)}${q.note?`<div class="version-note"><b>版本提示</b> · ${esc(q.note)}</div>`:''}<div class="feedback-actions"><button class="quiet-button" id="retry-question">↻ 遮住解析，再答一次</button></div></section>`;
  }
  annotateFeedback(q);
  $('#retry-question').addEventListener('click',()=>{selected=new Set();submitted=false;$('#feedback-slot').innerHTML='';if (q.testsTerm || definitionQuestions.has(q.originalId || q.id)) paintQuestionText(q);paintOptions();$('#question-title').scrollIntoView({behavior:'smooth',block:'start'});});
  if(announce){const banner=$('.result-banner');if(banner.getBoundingClientRect().bottom>innerHeight-15)banner.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}
}
function navigate(delta){if(delta>0&&index===pool.length-1){setView('progress');$('#main').scrollIntoView({behavior:'smooth'});return;}index=Math.min(pool.length-1,Math.max(0,index+delta));renderQuestion();save();$('#question-card').scrollIntoView({behavior:'smooth',block:'start'});}
function renderProgress(){
  stats();$('#progress-grid').innerHTML=data.modules.map(m=>{const s=summary(data.questions.filter(q=>inModule(q,m.id)),history);return `<article class="progress-card"><div class="progress-card-head"><h3>${esc(m.title)}</h3><span>${s.done} / ${s.total} 题</span></div><div class="progress-track" aria-hidden="true"><i style="width:${s.total?s.done/s.total*100:0}%"></i></div><div class="progress-card-foot"><span>${isPast()?'与答案一致':'最近答对'} ${s.correct} 题 · 待复习 ${s.wrong} 题${s.ungraded?' · 已看不计分 '+s.ungraded+' 题':''}</span><button class="quiet-button" data-practice-module="${esc(m.id)}">去练习 →</button></div></article>`;}).join('');
  document.querySelectorAll('[data-practice-module]').forEach(b=>b.addEventListener('click',()=>{filters={...emptyFilters(),module:b.dataset.practiceModule};setView('practice');}));
}
function renderNotes(){
  const notes=data.notes||[];$('#supplement-notes').hidden=!notes.length;
  const jump=$('#archive-notes');
  jump.hidden = !isArchive() || !notes.length;
  jump.textContent=(bank==='exams'?'2017 年考点回忆':'资料附加笔记')+'（'+notes.length+' 条）';
  $('.notes-intro').textContent=isArchive()?(bank==='exams'?'来源于《2017年危重考试考点》，以下为回忆条目，不计入试题总数。':'来源于《500危》等资料的附录，以下为复习笔记，不计入试题总数。'):'以下为原文件附录，保留原文，不计入题数和作答成绩。笔记含旧版标准、疑似笔误或相互矛盾的表述，请结合教材核对。';
  $('#notes-title').textContent=(isArchive()?'考点回忆与随卷笔记 · ':'原文件附加复习笔记 · ')+notes.length+' 条';
  $('#notes-list').innerHTML=notes.map(n=>`<details class="supplement-item"><summary>${esc(n.number??'')}${n.number!=null?'. ':''}${esc(n.title||'原文笔记')}</summary>${n.text!==n.title?`<p>${esc(n.text)}</p>`:''}${glossary([n.title,n.text],n.title,'笔记缩写',true)}${n.reviewNote||n.note||n.issue||n.reason?`<div class="version-note">${esc(expandAbbreviations(n.reviewNote||n.note||n.issue||n.reason,n.title))}</div>`:''}</details>`).join('');
}
function bindings(){
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
  $('#archive-notes').addEventListener('click',()=>{const notes=$('#supplement-notes');notes.open=true;notes.scrollIntoView({block:'start'});notes.querySelector('summary').focus({preventScroll:true});});
  $('.brand').addEventListener('click',e=>{e.preventDefault();setView('practice');});
  $('#chapter-filter').addEventListener('change',e=>{if(isFocus())filters.point=e.target.value;else filters.chapter=e.target.value;mode='sequence';rebuild();});
  $('#type-filter').addEventListener('change',e=>{filters.type=e.target.value;mode='sequence';rebuild();});
  $('#reference-only').addEventListener('change',e=>{filters.referenceOnly=e.target.checked;mode='sequence';rebuild();});
  $('#unanswered-only').addEventListener('change',e=>{filters.unanswered=e.target.checked;mode='sequence';rebuild();});
  $('#random-button').addEventListener('click',()=>{mode='random';rebuild();if(pool.length)toast('已从'+bankInfo[bank].short+'随机抽取 '+pool.length+' 题');});
  $('#sequence-button').addEventListener('click',()=>{mode='sequence';rebuild();});
  $('#prev-button').addEventListener('click',()=>navigate(-1));$('#next-button').addEventListener('click',()=>navigate(1));
  $('#empty-reset').addEventListener('click',()=>{filters=emptyFilters();setView('practice');});
  $('#continue-practice').addEventListener('click',()=>setView('practice'));
  $('#reset-progress').addEventListener('click',()=>{if(confirm('清空当前浏览器中“'+bankInfo[bank].title+'”的答题记录和错题？其他题库的记录会保留。此操作无法撤销。')){for(const q of data.questions)delete history[q.id];save();renderProgress();toast('当前题库的本机记录已清空');}});
}
function closeAbout(){const d=$('#about-dialog');if(typeof d.close==='function')d.close();else d.removeAttribute('open');}
$('#about-open').addEventListener('click',()=>{const d=$('#about-dialog');if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');});
$('#about-close').addEventListener('click',closeAbout);$('#about-done').addEventListener('click',closeAbout);
$('#about-dialog').addEventListener('click',e=>{if(e.target===$('#about-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeAbout();}});
function openBank(id) {
  const shareUrl=new URL($('#install-url').defaultValue);
  if (id === 'recall') shareUrl.searchParams.set('set','last-year');
  $('#install-url').value=shareUrl.href;
  if (data) {
    if (id===bank) renderBankControls();
    else setBank(id);
    return;
  }
  bank=id;data=banks[id];
  bindings();renderBankControls();restoreSession(bankStates[bank]||{});
  if (!canSave) $('#save-hint').textContent='当前浏览器无法保存记录，本次仍可正常作答';
}
function registerBank(id, value) {
  banks[id]=value;
  Object.assign(history,sanitizeHistory(unavailableHistory,value.questions));
  for (const q of value.questions) { byId.set(q.id,q); delete unavailableHistory[q.id]; }
}
function buildRecallSet() {
  const originals = new Map();
  for (const id of sourceBanks)
    for (const q of banks[id].questions) originals.set(q.id, {q, sourceBank:id});
  const questions = recallTopics.flatMap(topic => topic.questions.map(originalId => {
    const {q,sourceBank} = originals.get(originalId);
    return {...q, originalId, sourceBank, id:'recall:'+originalId, module:topic.id};
  }));
  registerBank('recall', {questions,modules:recallTopics,chapters:[]});
}
function updateSetLink(id) {
  const url = new URL(location.href);
  if (id === 'recall') url.searchParams.set('set','last-year');
  else url.searchParams.delete('set');
  if (url.href !== location.href) window.history.replaceState(null,'',url);
}
function useAvailableBank() {
  if (data && bank===preferredBank) return;
  if (data && !banks[preferredBank]) return;
  const next=banks[preferredBank] ? preferredBank : failedBanks.has(preferredBank) ? Object.keys(banks)[0] : null;
  if(next) openBank(next);
}
async function fetchBank(id) {
  const response=await fetch(bankInfo[id].file+'?v=9');
  if(!response.ok) throw Error('题库下载失败');
  const value=await response.json();
  if(!Array.isArray(value.questions)||!value.questions.length) throw Error('题库内容不完整');
  return value;
}
function requestBank(id) {
  if (banks[id]) return Promise.resolve();
  if (pendingBanks.has(id)) return pendingBanks.get(id);
  failedBanks.delete(id);
  const task=fetchBank(id).then(value=>{
    registerBank(id,value);
    if (!banks.recall && sourceBanks.every(source=>banks[source])) buildRecallSet();
    useAvailableBank();
    // A saved archive answer can link to a past-paper explanation that just arrived.
    if (id==='past' && isArchive() && submitted && pool[index]?.legacyId) showFeedback(false);
  }).catch(()=>{
    failedBanks.add(id);
    useAvailableBank();
  }).finally(()=>{
    pendingBanks.delete(id);
    renderBankPicker();
    if (preferredBank==='recall' && !banks.recall && failedBanks.size)
      $('#bank-description').textContent='专项所需的题库尚未载全，可点“去年考点专项”重试。';
    if(!data && failedBanks.size===sourceBanks.length)
      $('#question-card').textContent='题库暂时无法载入。请联网后点上方对应题库重试。';
  });
  pendingBanks.set(id,task);
  return task;
}
function init(){
  try { restored=JSON.parse(localStorage.getItem(KEY)||'null');localStorage.setItem(KEY+'.check','1');localStorage.removeItem(KEY+'.check'); }
  catch {canSave=false;$('#storage-warning').hidden=false;}
  byId=new Map();
  if(restored?.history && typeof restored.history==='object' && !Array.isArray(restored.history)) unavailableHistory={...restored.history};
  bankStates=restored?.bankStates && typeof restored.bankStates==='object' && !Array.isArray(restored.bankStates)?restored.bankStates:{};
  preferredBank=Object.prototype.hasOwnProperty.call(bankInfo,restored?.bank)?restored.bank:restored?'mock':'exams';
  if(!bankStates[preferredBank] && restored) bankStates[preferredBank]={filters:restored.filters,mode:restored.mode,queue:restored.queue,current:restored.current,view:restored.view};
  if (recallLink()) preferredBank='recall';
  if (preferredBank==='recall') $('#bank-description').textContent='正在从六个题库载入去年考点专项…';
  renderBankPicker();
  // Start the learner's own bank first. Other downloads must not block that session.
  const queue=preferredBank==='recall' ? [...sourceBanks] : [preferredBank,...sourceBanks.filter(id=>id!==preferredBank)];
  const loadNext=async()=>{while(queue.length) await requestBank(queue.shift());};
  loadNext();loadNext();
  window.addEventListener('online',()=>{for(const id of [...failedBanks]) requestBank(id);});
}
init();
