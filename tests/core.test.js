import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {grade,answerKeys,canGrade,gradeQuestion,sanitizeHistory,filterQuestions,summary,shuffle} from '../dist/core.js';
const questions=[{id:'a',type:'single',module:'resp',chapter:45,options:[{key:'A'},{key:'B'},{key:'C'}],answers:['B']},{id:'b',type:'multiple',module:'renal',chapter:54,options:[{key:'A'},{key:'B'},{key:'C'}],answers:['A','C']}];
test('single and multiple grades require the exact complete answer set',()=>{
  assert.equal(grade(['B'],['B']),true);assert.equal(grade(['A'],['B']),false);
  assert.equal(grade(['C','A'],['A','C']),true);assert.equal(grade(['A'],['A','C']),false);
  assert.equal(grade(['A','B','C'],['A','C']),false);assert.equal(grade([],['A']),false);
});
test('stored answers are validated and grades are recomputed',()=>{
  const h=sanitizeHistory({a:{selected:['B'],correct:false,attempts:2},b:{selected:['A'],correct:true,attempts:1},unknown:{selected:['A']}},questions);
  assert.equal(h.a.correct,true);assert.equal(h.b.correct,false);assert.equal(h.unknown,undefined);
  assert.deepEqual(sanitizeHistory({a:{selected:['X']},b:{selected:[]}},questions),{});
});
test('wrong-answer filtering and statistics reflect latest submitted result',()=>{
  let h={a:{selected:['B'],correct:true},b:{selected:['A'],correct:false}};
  const filters={module:'all',chapter:'all',type:'all',unanswered:false};
  assert.deepEqual(filterQuestions(questions,h,filters,'wrong').map(q=>q.id),['b']);
  assert.deepEqual(summary(questions,h),{total:2,done:2,correct:1,wrong:1,graded:2,ungraded:0,rate:50});
  h.b.correct=true;assert.equal(filterQuestions(questions,h,filters,'wrong').length,0);
  assert.equal(filterQuestions(questions,h,{...filters,unanswered:true},'practice').length,0);
});
test('module, chapter and type filters intersect without leaking unrelated questions',()=>{
  assert.deepEqual(filterQuestions(questions,{}, {module:'resp',chapter:'45',type:'single',unanswered:false},'practice').map(q=>q.id),['a']);
  assert.equal(filterQuestions(questions,{}, {module:'resp',chapter:'54',type:'all',unanswered:false},'practice').length,0);
});
test('random practice shuffles a copy with no loss or duplicates',()=>{
  const source=[1,2,3,4,5];const out=shuffle(source,()=>.25);
  assert.deepEqual(source,[1,2,3,4,5]);assert.deepEqual([...out].sort(),source);assert.notDeepEqual(out,source);
});
test('unconfirmed source answers cannot receive a correct or incorrect grade',()=>{
  for(const answerStatus of ['missing','review']) {
    const q={...questions[0],id:'past-'+answerStatus,answerStatus};
    assert.equal(canGrade(q),false);assert.equal(gradeQuestion(['B'],q),null);
    const h=sanitizeHistory({[q.id]:{selected:['B'],correct:true,attempts:1}},[q]);
    assert.equal(h[q.id].correct,null);
    assert.equal(filterQuestions([q],h,{module:'all',chapter:'all',type:'all'},'wrong').length,0);
    assert.deepEqual(summary([q],h),{total:1,done:1,correct:0,wrong:0,graded:0,ungraded:1,rate:null});
  }
  assert.equal(canGrade({...questions[0],answers:[]}),false);
  assert.equal(canGrade({...questions[0],answers:['X']}),false);
});
test('adding a source bank preserves existing progress and accepts ungraded source review',()=>{
  const past={...questions[0],id:'past-doc-0001',answerStatus:'provided'};
  const unscored={...questions[0],id:'past-doc-0002',answerStatus:'missing',type:'unknown',options:[],answers:[]};
  const h=sanitizeHistory({a:{selected:['B'],attempts:3},[past.id]:{selected:['A']},[unscored.id]:{selected:[],reviewed:true,correct:false}},[...questions,past,unscored]);
  assert.equal(h.a.correct,true);assert.equal(h.a.attempts,3);assert.equal(h[past.id].correct,false);assert.equal(h[unscored.id].correct,null);assert.equal(h[unscored.id].reviewed,true);
  assert.equal(summary(questions,h).done,1);assert.equal(summary([past,unscored],h).done,2);
  assert.equal(summary([past,unscored],h).rate,0);
  assert.deepEqual(sanitizeHistory({a:{selected:[],reviewed:true}},questions),{});
});
test('both shipped banks have distinct IDs and ambiguous imported answers stay ungraded',()=>{
  const mock=JSON.parse(readFileSync(new URL('../dist/questions.json',import.meta.url),'utf8'));
  const past=JSON.parse(readFileSync(new URL('../dist/past-papers.json',import.meta.url),'utf8'));
  assert.equal(mock.questions.length,300);assert.equal(past.questions.length,622);assert.equal(past.notes.length,42);
  const all=[...mock.questions,...past.questions];assert.equal(new Set(all.map(q=>q.id)).size,922);
  const references=past.questions.filter(q=>q.referenceStatus);
  assert.ok(references.length>=59);assert.equal(references.length,past.metadata.referenceAnswerCount);
  assert.equal(past.questions.filter(canGrade).length,past.questions.filter(q=>!q.referenceStatus&&q.answerStatus==='provided').length+references.filter(q=>q.referenceStatus==='confirmed').length);
  for(const q of past.questions){
    assert.ok(q.source.raw);assert.equal(q.id,'past-doc-'+String(q.source.ordinal).padStart(4,'0'));
    assert.ok(!/\/{2,}/.test(q.stem+q.options.map(o=>o.text).join(' ')));
    if(q.answerStatus!=='provided'){
      assert.deepEqual(q.answers,[]);
      assert.ok(q.referenceAnswerText);assert.ok(q.referenceRationale);assert.ok(q.referenceSources.length);
      assert.ok(q.referenceSources.every(s=>s.title&&(s.url||s.pdfPages)));
      if(q.referenceStatus==='confirmed'){assert.equal(canGrade(q),true);assert.equal(gradeQuestion(q.referenceAnswers,q),true);}
      else assert.equal(gradeQuestion(['A'],q),null);
    }
  }
});
test('confirmed reference answers override disputed keys without overwriting the source',()=>{
  const q={...questions[0],id:'ref',answerStatus:'review',answers:[],rawAnswers:['A'],referenceStatus:'confirmed',referenceAnswers:['C']};
  assert.deepEqual(answerKeys(q),['C']);assert.equal(gradeQuestion(['C'],q),true);assert.equal(gradeQuestion(['A'],q),false);
  assert.deepEqual(q.rawAnswers,['A']);assert.deepEqual(q.answers,[]);
  const h=sanitizeHistory({ref:{selected:['C'],correct:false}},[q]);assert.equal(h.ref.correct,true);
  for(const referenceStatus of ['ambiguous','incomplete','versioned']){
    const conditional={...q,referenceStatus};assert.equal(gradeQuestion(['C'],conditional),null);
  }
  assert.equal(canGrade({...q,referenceAnswers:['Z']}),false);
  const f={module:'all',chapter:'all',type:'all',referenceOnly:true};
  assert.deepEqual(filterQuestions([...questions,q],{},f,'practice').map(x=>x.id),['ref']);
});
test('the focus bank adds exactly 1000 valid questions covering all 95 points',()=>{
  const b=JSON.parse(readFileSync(new URL('../dist/focus-questions.json',import.meta.url),'utf8'));
  const oldFiles=['questions.json','past-papers.json'];
  const old=oldFiles.flatMap(f=>JSON.parse(readFileSync(new URL('../dist/'+f,import.meta.url),'utf8')).questions);
  assert.equal(b.questions.length,1000);assert.equal(b.points.length,95);assert.equal(b.modules.length,9);
  assert.equal(b.questions.filter(q=>q.type==='single').length,600);
  assert.equal(b.questions.filter(q=>q.type==='multiple').length,400);
  assert.equal(new Set([...old,...b.questions].map(q=>q.id)).size,1922);
  for(const p of b.points){const qs=b.questions.filter(q=>q.pointId===p.id);assert.ok(qs.length>=10&&qs.length<=11);assert.equal(qs.length,p.count);}
  for(const q of b.questions){
    assert.equal(canGrade(q),true,q.id);assert.equal(gradeQuestion(q.answers,q),true,q.id);
    assert.equal(gradeQuestion(q.options.map(o=>o.key),q),false,q.id);
    assert.deepEqual(q.options.map(o=>o.key),['A','B','C','D','E']);
    assert.ok(q.rationale&&q.knowledge&&q.pointTitle,q.id);
    assert.ok(q.sources.length&&q.sources.every(s=>s.page===s.bookPage+12&&s.quote),q.id);
  }
});
test('adding focus questions preserves every valid existing response, attempts, and timestamp',()=>{
  const old=['questions.json','past-papers.json'].flatMap(f=>JSON.parse(readFileSync(new URL('../dist/'+f,import.meta.url),'utf8')).questions);
  const focus=JSON.parse(readFileSync(new URL('../dist/focus-questions.json',import.meta.url),'utf8')).questions;
  const raw=Object.fromEntries(old.map((q,i)=>[q.id,{selected:q.options.length?[q.options[0].key]:[],reviewed:!q.options.length,attempts:i%5+1,at:'2026-11-10T10:00:00.000Z'}]));
  const before=sanitizeHistory(raw,old),after=sanitizeHistory(raw,[...old,...focus]);
  assert.deepEqual(after,before);assert.equal(summary(focus,after).done,0);
  const q=focus[0];const withNew=sanitizeHistory({...raw,[q.id]:{selected:q.answers,attempts:1}},[...old,...focus]);
  for(const id of Object.keys(before))assert.deepEqual(withNew[id],before[id]);
});
test('point filters intersect with topic, type, unanswered, and wrong-answer views',()=>{
  const b=JSON.parse(readFileSync(new URL('../dist/focus-questions.json',import.meta.url),'utf8'));
  const p=b.points[0],qs=b.questions.filter(q=>q.pointId===p.id),q=qs[0];
  const f={module:p.module,chapter:'all',point:p.id,type:'all'};
  assert.deepEqual(filterQuestions(b.questions,{},f,'practice').map(q=>q.id),qs.map(q=>q.id));
  assert.equal(filterQuestions(b.questions,{}, {...f,module:'focus-topic-9'},'practice').length,0);
  const h={[q.id]:{selected:q.answers,correct:false}};
  assert.equal(filterQuestions(b.questions,h,{...f,unanswered:true},'practice').length,qs.length-1);
  assert.deepEqual(filterQuestions(b.questions,h,f,'wrong').map(x=>x.id),[q.id]);
  assert.ok(filterQuestions(b.questions,h,{...f,type:'multiple'},'practice').every(x=>x.type==='multiple'));
});
test('all imported questions have option-level explanations with honest textbook coverage',()=>{
  const past=JSON.parse(readFileSync(new URL('../dist/past-papers.json',import.meta.url),'utf8'));
  assert.equal(past.metadata.explanationCount,622);
  for(const q of past.questions){
    const e=q.detailedExplanation;assert.ok(e,q.id);
    assert.ok(e.conclusion&&e.reasoning&&e.memory&&e.textbookNote,q.id);
    assert.deepEqual(e.optionAnalysis.map(o=>o.key),q.options.map(o=>o.key),q.id);
    assert.ok(e.optionAnalysis.every(o=>o.analysis.length>=7),q.id);
    assert.ok(['direct','related','not_found','version_difference'].includes(e.textbookStatus),q.id);
    if(e.textbookStatus==='not_found')assert.equal(e.sources.length,0,q.id);
    else assert.ok(e.sources.length&&e.sources.every(s=>s.page===s.bookPage+12&&s.quote),q.id);
    if(['ambiguous','versioned','incomplete'].includes(e.answerReview.status))assert.equal(canGrade(q),false,q.id);
    if(e.answerReview.status==='correct')assert.deepEqual(answerKeys(q),e.answerReview.answers,q.id);
    const selected=q.options.length?[q.options[0].key]:[];
    const raw={[q.id]:{selected,reviewed:!q.options.length,correct:true,attempts:4,at:'2026-11-11T06:00:00Z'}};
    const saved=sanitizeHistory(raw,[q])[q.id];assert.ok(saved,q.id);
    assert.deepEqual(saved.selected,selected,q.id);assert.equal(saved.attempts,4);assert.equal(saved.at,raw[q.id].at);
  }
});

test('course papers preserve all three sequences and score only eligible questions', () => {
  const load = file => JSON.parse(readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8'));
  const papers = load('course-papers.json');
  const ids = new Set(['questions.json', 'focus-questions.json', 'past-papers.json'].flatMap(file => load(file).questions.map(q => q.id)));
  assert.equal(papers.modules.length, 3);
  for (const module of papers.modules) {
    const questions = papers.questions.filter(q => q.module === module.id);
    assert.deepEqual(questions.map(q => q.source.ordinal), Array.from({length:100}, (_,i) => i+1));
    assert.equal(questions.filter(q => q.type === 'multiple').length, 10);
    for (const q of questions) {
      assert.ok(!ids.has(q.id), q.id);
      ids.add(q.id);
      assert.ok(q.stem && q.rationale && q.source.url.startsWith('https://ks.wjx.com/vm/'), q.id);
      assert.equal(gradeQuestion(q.answers, q), q.referenceStatus ? null : true, q.id);
    }
  }
  assert.equal(ids.size, 2222);
});

test('medical abbreviations respect case, clinical context and preexisting Chinese names', async () => {
  const {abbreviationEntries, expandAbbreviations} = await import('../dist/abbreviations.js');
  assert.equal(abbreviationEntries('CO降低','血流动力学、心输出量')[0].fullName, '心输出量');
  assert.equal(abbreviationEntries('CO中毒')[0].fullName, '一氧化碳');
  assert.match(expandAbbreviations('监测PaCO₂与PEEP'), /PaCO₂（动脉血二氧化碳分压）/);
  assert.equal(expandAbbreviations('心肺复苏（CPR）'), '心肺复苏（CPR）');
});

test('legacy questions resolve ventilator notation, source abbreviations and ECG terminology in context', async () => {
  const {abbreviationEntries, expandAbbreviations} = await import('../dist/abbreviations.js');
  const load = file => JSON.parse(readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8')).questions;
  const focus = load('focus-questions.json');
  const mock = load('questions.json');
  const past = load('past-papers.json');
  const q = id => [...focus, ...mock, ...past].find(question => question.id === id);
  assert.match(expandAbbreviations(q('focus-9-2-05').stem), /A\/C（辅助控制通气）/);
  assert.match(expandAbbreviations(q('focus-9-9-04').stem), /f\/VT（呼吸频率与潮气量之比/);
  assert.match(expandAbbreviations(q('ch29-02').options[0].text), /CPR（心肺复苏）/);
  assert.match(expandAbbreviations(q('past-doc-0012').detailedExplanation.reasoning), /CPR（心肺复苏）/);
  const quote = q('focus-2-6-01').sources.find(source => source.quote.includes('somatostatin')).quote;
  assert.equal(abbreviationEntries(quote).find(entry => entry.term === 'ST').fullName, '生长抑素');
  assert.match(abbreviationEntries('心电图出现ST段抬高').find(entry => entry.term === 'ST').fullName, /心电图|心室/);
});

test('emergency sources keep original numbers, unique IDs and reliable grading', () => {
  const load=file=>JSON.parse(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'));
  const old=['questions.json','focus-questions.json','past-papers.json','course-papers.json'].flatMap(f=>load(f).questions);
  const ids=new Set(old.map(q=>q.id));
  const byOld=new Map(old.map(q=>[q.id,q]));
  for(const file of ['emergency-exams.json','emergency-collection.json']){
    const b=load(file);
    assert.equal(b.questions.length,b.metadata.total);
    assert.equal(b.questions.filter(canGrade).length,b.metadata.graded);
    const chapterIds=new Map(b.chapters.map(c=>[c.chapter,c.module]));
    for(const q of b.questions){
      assert.ok(!ids.has(q.id),q.id);ids.add(q.id);
      assert.ok(q.stem.trim()&&q.origins.length);
      for(const o of q.origins){ assert.ok(o.file&&o.group&&o.number);assert.equal(chapterIds.get(o.chapter),o.module); }
      assert.deepEqual(q.options.map(o=>o.key),[...new Set(q.options.map(o=>o.key))]);
      if(q.legacyId)assert.ok(byOld.get(q.legacyId)?.detailedExplanation,q.id);
      if(canGrade(q)) assert.equal(gradeQuestion(q.answers,q),true,q.id);
      else assert.equal(gradeQuestion(q.answers,q),null,q.id);
    }
    for(const m of b.modules){
      const selection=filterQuestions(b.questions,{}, {module:m.id,chapter:'all',type:'all'}, 'practice');
      assert.deepEqual(new Set(selection.map(q=>q.id)),new Set(b.questions.filter(q=>q.origins.some(o=>o.module===m.id)).map(q=>q.id)));
    }
  }
  const archive=load('emergency-exams.json');
  const year=archive.modules.find(m=>m.title==='2016年');
  assert.deepEqual(archive.questions.filter(q=>q.module===year.id).map(q=>Number(q.origins[0].number)),
      [...Array.from({length:72},(_,i)=>i+1),84,85,86,87,88,89,90]);
  assert.ok(archive.notes.some(n=>n.source.includes('2017')));
  const bank=load('emergency-collection.json');
  assert.ok(bank.questions.some(q=>q.type==='subjective'&&q.writtenAnswer));
  assert.ok(bank.questions.some(q=>new Set(q.origins.map(o=>o.module)).size>1));
});

test('the recovery entry and every versioned offline asset match this release', () => {
  const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url));
  const html=read('index.html');
  assert.deepEqual(read('update.html'),html);
  const worker=read('sw.js').toString();
  const release=worker.match(/const APP_RELEASE = '([^']+)'/)[1];
  assert.ok(html.toString().includes('id="app-release">'+release+'<'));
  const entries=[...worker.matchAll(/\['(\/[^']*)', '(html|js|css|bank|manifest|svg)', '([a-f0-9]{64})'\]/g)];
  assert.equal(entries.filter(m=>m[2]==='bank').length,6);
  for(const versioned of html.toString().matchAll(/(?:src|href)="([^"]+\?v=\d+)"/g)){
    assert.ok(entries.some(m=>m[1]==='/'+versioned[1]),versioned[1]);
  }
  for(const [,url,,sha] of entries){
    const file=url==='/'?'index.html':url.slice(1).split('?')[0];
    assert.equal(createHash('sha256').update(read(file)).digest('hex'),sha,file);
  }
});


test('last-year practice references five distinct sets of gradable original choices', async () => {
  const {recallTopics}=await import('../dist/recall-topics.js');
  assert.deepEqual(recallTopics.map(t=>t.id),['vent','icu','shock','toxic','acid']);
  const files=['emergency-exams','emergency-collection','questions','focus-questions','course-papers','past-papers'];
  const source=new Map();
  for(const file of files){
    const {questions}=JSON.parse(readFileSync(new URL('../dist/'+file+'.json',import.meta.url)));
    for(const q of questions) source.set(q.id,{q,file});
  }
  const ids=recallTopics.flatMap(t=>t.questions);
  assert.equal(new Set(ids).size,ids.length);
  const covered=new Set();
  for(const topic of recallTopics){
    assert.ok(topic.title && topic.short && topic.questions.length);
    for(const id of topic.questions){
      const row=source.get(id);
      assert.ok(row && canGrade(row.q),id);
      covered.add(row.file);
    }
  }
  assert.equal(covered.size,files.length);
  const worker=readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');
  const app=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
  for(const [,path] of app.matchAll(/from '\.\/([^']+\?v=\d+)'/g)){
    assert.ok(worker.includes("['/"+path+"', 'js', "),path+' must be in the offline shell');
  }
});
