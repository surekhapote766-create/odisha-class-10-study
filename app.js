const chapters = subjects.flatMap(subject => subject.chapters);
const view = document.querySelector('#view');
const byId = id => chapters.find(chapter => chapter.id === id);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));
const today = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata'}).format(new Date());
const initial = () => ({name:'',coins:0,bond:0,fedAt:0,owned:[],outfit:'',saved:[],last:'',
  answers:{},scores:{},pending:'',flowers:{},nextGift:Date.now()+30*60_000,gift:''});
const storageKey = 'cherry-study-v1';
let state = initial();
try {
  state = {...state,...JSON.parse(localStorage.getItem(storageKey) || '{}')};
} catch (error) {
  console.warn('Could not load saved progress.', error);
}
let slide = 0;
let toastTimer;
const catalog = [
  {id:'lettuce',name:'କଞ୍ଚା ଲେଟୁସ୍ ପତ୍ର',art:'🥬',price:5,food:true},
  {id:'watermelon',name:'ତରଭୁଜ ଖଣ୍ଡ',art:'🍉',price:10,food:true},
  {id:'bow',name:'ଚେରି ରଙ୍ଗର ଫିତା',art:'🎀',price:18},
  {id:'hat',name:'ଖରା ଟୋପି',art:'👒',price:26},
  {id:'crown',name:'ଛୋଟ ମୁକୁଟ',art:'👑',price:40}
];
const colours = {pink:'🌷',red:'🌹',yellow:'🌼',purple:'🪻',white:'🌸'};
const flowerNames = {pink:'ଗୋଲାପୀ',red:'ଲାଲ୍',yellow:'ହଳଦିଆ',purple:'ବାଇଗଣୀ',white:'ଧଳା'};
const number = value => String(value).replace(/[0-9]/g, digit => '୦୧୨୩୪୫୬୭୮୯'[digit]);

function toast(message) {
  const target = document.querySelector('#toast');
  clearTimeout(toastTimer);
  target.textContent = message;
  target.hidden = false;
  toastTimer = setTimeout(() => {target.hidden = true;}, 2400);
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    toast('ପ୍ରଗତି ସଞ୍ଚୟ ହୋଇପାରିଲା ନାହିଁ।');
  }
  updateCompanion();
}
function updateCompanion() {
  document.querySelector('#coins').textContent = number(state.coins);
  document.querySelector('#outfit').textContent = catalog.find(item => item.id === state.outfit)?.art || '';
  const gift = document.querySelector('#gift');
  gift.hidden = !state.gift;
  gift.textContent = colours[state.gift] || '';
  gift.setAttribute('aria-label', state.gift ? flowerNames[state.gift] + ' ଫୁଲ ନିଅନ୍ତୁ' : 'ଫୁଲ ନିଅନ୍ତୁ');
  document.querySelector('#chat-launch').textContent = state.pending ? 'ପ୍ରଶ୍ନୋତ୍ତର ଜାରି ରଖିବେ?' : 'ମୋମୋକୁ ପଚାରନ୍ତୁ';
}
function checkGift() {
  if (state.gift || Date.now() < state.nextGift) return;
  const options = Object.keys(colours);
  state.gift = options[Math.floor(Math.random()*options.length)];
  save();
}
function hero(title, label, subtitle, art) {
  return `<section class="hero"><i class="art" aria-hidden="true">${art}</i><span class="eyebrow">${label}</span><h1>${title}</h1><p>${subtitle}</p></section>`;
}
const href = (chapter, tab='notes') => '#chapter/'+chapter.id+'/'+tab;
const action = (label, url, style='chip') => `<a class="${style}" href="${url}">${label}</a>`;
const book = (subject, page) => `<a class="chip" href="${subject.pdf}${page ? '#page='+page : ''}" target="_blank" rel="noopener">ପାଠ୍ୟପୁସ୍ତକ ପିଡିଏଫ୍ ଖୋଲନ୍ତୁ</a>`;
function chapterRows(items) {
  return `<div class="stack">${items.map(chapter => `<div class="chapter-row">
    <div><strong>${chapter.title}</strong><br><span class="subtle od" lang="or">${chapter.odia}</span></div>
    <div class="actions">${action('ଟିପ୍ପଣୀ',href(chapter))}${action('ପ୍ରଶ୍ନ ଓ ଉତ୍ତର',href(chapter,'qa'))}${action('ସ୍ମରଣ ପତ୍ର',href(chapter,'cards'))}${action('ସ୍ମୃତି ମାନଚିତ୍ର',href(chapter,'map'))}${action('ପ୍ରଶ୍ନୋତ୍ତର',href(chapter,'quiz'))}</div></div>`).join('')}</div>`;
}
function library(home) {
  const tiles = subjects.map(subject => `<a class="tile" href="#subject/${subject.id}"><i aria-hidden="true">${subject.icon}</i><h3>${subject.title}</h3><span class="subtle od" lang="or">${subject.odia}</span><small>${number(subject.chapters.length)} ଅଧ୍ୟାୟ</small></a>`).join('');
  const recent = byId(state.last);
  return hero(home ? 'Cherry Study' : 'Subject library','ଓଡ଼ିଶା · ଦଶମ ଶ୍ରେଣୀ',
    home ? 'ଅଧ୍ୟାୟ ଟିପ୍ପଣୀ, ସ୍ମରଣ ପତ୍ର ଓ ଦୈନିକ ଅଭ୍ୟାସ।' : 'ପାଞ୍ଚଟି ନିର୍ଦ୍ଧାରିତ ପାଠ୍ୟପୁସ୍ତକର ଅଧ୍ୟାୟ ଖୋଲନ୍ତୁ।', '✿') +
    (home ? `<section class="section grid"><div class="panel"><h2>Daily quiz</h2><p>ପ୍ରତିଦିନ ପାଞ୍ଚଟି ପ୍ରଶ୍ନ। ମୋମୋ ପାଇଁ ମୁଦ୍ରା ଅର୍ଜନ କରନ୍ତୁ।</p><div class="actions">${action('ଦୈନିକ ପ୍ରଶ୍ନୋତ୍ତର ଆରମ୍ଭ କରନ୍ତୁ','#daily','primary')}</div></div><div class="panel"><h2>${recent?'Continue studying':'Saved chapters'}</h2><p>${recent?.odia || 'ଏଠାରେ ପୁଣି ପଢ଼ିବାକୁ ଅଧ୍ୟାୟ ସଞ୍ଚୟ କରନ୍ତୁ।'}</p><div class="actions">${action(recent?'ଅଧ୍ୟାୟ ଖୋଲନ୍ତୁ':'ସଞ୍ଚିତ ଅଧ୍ୟାୟ ଖୋଲନ୍ତୁ',recent?href(recent):'#saved')}</div></div></section>` : '') +
    `<section class="section"><h2>Subjects</h2><div class="grid">${tiles}</div></section>`;
}
function subjectView(subject) {
  return hero(subject.title,'ଦଶମ ଶ୍ରେଣୀର ପାଠ୍ୟପୁସ୍ତକ',`<span lang="or" class="od">${subject.odia}</span>`,subject.icon) +
    `<section class="section"><div class="actions">${book(subject)}</div><h2 class="section">Chapters</h2>${chapterRows(subject.chapters)}</section>`;
}
function chapterView(chapter, tab) {
  const subject = subjects[chapter.si];
  const tabs = {notes:'ଟିପ୍ପଣୀ',qa:'ପ୍ରଶ୍ନ ଓ ଉତ୍ତର',cards:'ସ୍ମରଣ ପତ୍ର',map:'ସ୍ମୃତି ମାନଚିତ୍ର',quiz:'ଅଧ୍ୟାୟ ପ୍ରଶ୍ନୋତ୍ତର'};
  const body = {
    notes: () => `<article class="panel study-notes"><h2>Concept notes</h2>
      <section><h3>ମୂଳ ଧାରଣା</h3><p>${chapter.idea}</p></section>
      <section><h3>ବିସ୍ତୃତ ବ୍ୟାଖ୍ୟା</h3><p>${chapter.detail}</p></section>
      <section><h3>ଉଦାହରଣ</h3><p>${chapter.example}</p></section>
      <section><h3>ମନେ ରଖନ୍ତୁ</h3><p>${chapter.caution}</p></section>
      ${chapter.deep.map(([label, text])=>`<section><h3>${label}</h3><p>${text}</p></section>`).join('')}
      <section><h3>ନିଜେ ଯାଞ୍ଚ କରନ୍ତୁ</h3><p>${chapter.question}</p><details><summary>ସମାଧାନ ଦେଖନ୍ତୁ</summary><p>${chapter.answer}</p></details></section>
    </article>`,
    qa: () => `<article class="panel"><h2>Worked practice</h2><p>${chapter.question}</p><details><summary>ସମାଧାନ ଦେଖନ୍ତୁ</summary><p>${chapter.answer}</p></details><p class="subtle">ଏହା ଅତିରିକ୍ତ ଅଭ୍ୟାସ ପ୍ରଶ୍ନ। ଛାପା ଅଭ୍ୟାସ ପାଇଁ ପାଠ୍ୟପୁସ୍ତକ ଖୋଲନ୍ତୁ।</p></article>`,
    cards: () => {
      const cards = [[chapter.title,chapter.idea],['ଧାରଣା ବିସ୍ତାର',chapter.detail],['ଉଦାହରଣ',chapter.example],[chapter.question,chapter.answer]];
      return `<article class="panel slides"><div class="eyebrow">ପତ୍ର ${number(slide+1)} / ${number(cards.length)}</div><h2>${cards[slide][0]}</h2><details><summary>ଉତ୍ତର ଦେଖନ୍ତୁ</summary><p>${cards[slide][1]}</p></details><div class="actions" style="justify-content:center"><button class="action" data-slide="-1" ${slide===0?'disabled':''}>ପୂର୍ବ ପତ୍ର</button><button class="action" data-slide="1" ${slide===cards.length-1?'disabled':''}>ପର ପତ୍ର</button></div></article>`;
    },
    map: () => `<article class="panel"><h2>Memory map</h2><p>ବାମରୁ ଡାହାଣକୁ ଧାରଣାଗୁଡ଼ିକର ସମ୍ପର୍କ ଦେଖନ୍ତୁ।</p><div class="map">${chapter.map.map((node,i) => `<div class="map-node"><strong>${number(i+1)}.</strong> ${node}</div>`).join('')}</div></article>`,
    quiz: () => quizView(chapter.id,[chapter])
  };
  return hero(subject.title,'ଦଶମ ଶ୍ରେଣୀ · ଅଧ୍ୟାୟ '+number(chapter.ci+1),chapter.odia,subject.icon) +
    `<a class="crumb" href="#subject/${subject.id}">${subject.odia}ର ସମସ୍ତ ଅଧ୍ୟାୟ</a><section class="section"><h2>${chapter.title}</h2><p class="subtle od" lang="or">${chapter.odia}</p>
    <div class="tabs">${Object.entries(tabs).map(([id,name])=>`<a class="chip" href="${href(chapter,id)}" ${id===tab?'aria-current="page"':''}>${name}</a>`).join('')}</div>
    ${body[tab]()}<div class="actions section"><button class="action" data-bookmark="${chapter.id}">${state.saved.includes(chapter.id)?'♥ ସଞ୍ଚିତ':'♡ ଅଧ୍ୟାୟ ସଞ୍ଚୟ କରନ୍ତୁ'}</button>${book(subject,chapter.page)}</div></section>`;
}
function questionOptions(chapter) {
  const sameSubject = subjects[chapter.si].chapters;
  const other = [sameSubject[(chapter.ci+1)%sameSubject.length],sameSubject[(chapter.ci+2)%sameSubject.length]];
  const answers = [chapter.answer,...other.map(item=>item.answer)];
  const offset = (chapter.ci+chapter.si)%3;
  return answers.map((_,index)=>(index+offset)%3).map(index=>({index,text:answers[index]}));
}
function dailyChapters(date) {
  const day = Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
  return subjects.map((subject,index)=>subject.chapters[((day+index*3)%subject.chapters.length+subject.chapters.length)%subject.chapters.length]);
}
function quizView(id, items) {
  const answers = state.answers[id] || {};
  const finished = state.scores[id];
  return `<section class="stack">${items.map(chapter=>`<article class="panel"><div class="eyebrow">${subjects[chapter.si].title}</div><h3>${chapter.question}</h3><div class="quiz-options">
    ${questionOptions(chapter).map(option=>`<button data-answer="${option.index}" data-quiz="${id}" data-chapter="${chapter.id}" aria-pressed="${answers[chapter.id]===option.index}" ${finished?'disabled':''}>${option.text}</button>`).join('')}</div>
    ${finished?`<p><strong>${answers[chapter.id]===0?'ଠିକ୍':'ପୁଣି ପଢ଼ନ୍ତୁ'}.</strong> ${chapter.answer}</p>`:''}</article>`).join('')}
    ${finished?`<p class="panel">ପ୍ରାପ୍ତାଙ୍କ <strong>${number(finished.correct)}/${number(items.length)}</strong> · ${number(finished.coins)} ମୁଦ୍ରା ମିଳିଲା</p>`:
    `<div><button class="primary" data-submit="${id}" ${items.some(chapter=>answers[chapter.id]===undefined)?'disabled':''}>ପ୍ରଶ୍ନୋତ୍ତର ସମାପ୍ତ କରନ୍ତୁ</button></div>`}</section>`;
}
function petView() {
  const hunger = state.fedAt && Date.now()-state.fedAt < 4*60*60_000 ? 'ପେଟ ଭରା' : 'ଭୋକିଲା';
  const flowers = Object.entries(state.flowers).map(([colour,count])=>`${colours[colour]} × ${number(count)}`).join(' · ');
  return hero('Momo’s pet shop','ଆପଣଙ୍କ କ୍ୟାପିବାରା','ପ୍ରଶ୍ନୋତ୍ତରରୁ ମୁଦ୍ରା ପାଆନ୍ତୁ। ସେହି ମୁଦ୍ରାରେ ଖାଦ୍ୟ ଓ ସାଜସଜ୍ଜା କିଣନ୍ତୁ।','♧')+
    `<div class="actions section"><span class="pill">ଅବସ୍ଥା · ${hunger}</span><span class="pill">ସ୍ନେହ · ${number(state.bond)}</span><span class="pill">ଫୁଲ · ${flowers || '୦'}</span></div>
    <section class="section grid">${catalog.map(item=>`<article class="tile"><i>${item.art}</i><h3>${item.name}</h3><button class="action" data-shop="${item.id}">${item.food?'କିଣି ଖୁଆନ୍ତୁ · '+number(item.price)+' ମୁଦ୍ରା':state.owned.includes(item.id)?(state.outfit===item.id?'ଖୋଲନ୍ତୁ':'ପିନ୍ଧାନ୍ତୁ'):'କିଣନ୍ତୁ · '+number(item.price)+' ମୁଦ୍ରା'}</button></article>`).join('')}</section>`;
}
function settingsView() {
  return hero('Profile & settings','ଆପଣଙ୍କ ପ୍ରଗତି','ପ୍ରଗତି ଏହି ବ୍ରାଉଜର୍‌ରେ ସଞ୍ଚୟ ହୁଏ।','⚙')+
    `<section class="section panel"><form id="profile"><label>ଆପଣଙ୍କ ନାମ <input name="name" maxlength="40" value="${escapeHtml(state.name)}"></label> <button class="primary">ସଞ୍ଚୟ କରନ୍ତୁ</button></form><p>ସମାପ୍ତ ପ୍ରଶ୍ନୋତ୍ତର · ${number(Object.keys(state.scores).length)}</p><p>ସଞ୍ଚିତ ଅଧ୍ୟାୟ · ${number(state.saved.length)}</p></section>`;
}
function render() {
  const [page,id,tab] = (location.hash.slice(1)||'home').split('/');
  const chapter = byId(id);
  const subject = subjects.find(entry=>entry.id===id);
  const resource = ['notes','qa','cards','map','quiz'].includes(tab)?tab:'notes';
  if (page==='chapter'&&chapter) {
    state.last = id;
    if (resource==='quiz'&&!state.scores[id]) state.pending=id;
    save();
    view.innerHTML=chapterView(chapter,resource);
  } else if (page==='subject'&&subject) view.innerHTML=subjectView(subject);
  else if (page==='daily') {
    const date = today();
    const quizId = 'daily-'+date;
    if (!state.scores[quizId]) {state.pending=quizId;save();}
    view.innerHTML=hero('Daily quiz', 'ପାଞ୍ଚଟି ବିଷୟ',number(date),'✧')+`<div class="section">${quizView(quizId,dailyChapters(date))}</div>`;
  } else if (page==='saved') {
    const saved = state.saved.map(byId).filter(Boolean);
    view.innerHTML=hero('Saved chapters','ଚିହ୍ନିତ ପାଠ','ସଞ୍ଚିତ ଅଧ୍ୟାୟ ପୁଣି ଖୋଲନ୍ତୁ।','♡')+
      `<section class="section">${saved.length?chapterRows(saved):'<p class="panel">ଏଠାରେ ଦେଖିବା ପାଇଁ ପାଠ ପୃଷ୍ଠାରୁ ଅଧ୍ୟାୟ ସଞ୍ଚୟ କରନ୍ତୁ।</p>'}</section>`;
  } else if (page==='pet') view.innerHTML=petView();
  else if (page==='settings') view.innerHTML=settingsView();
  else view.innerHTML=library(page!=='library');
  const active = ['chapter','subject'].includes(page)?'library':page;
  document.querySelectorAll('nav a').forEach(link=>{
    if (link.hash==='#'+active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  updateCompanion();
}
function buy(id) {
  const item = catalog.find(option=>option.id===id);
  if (!item) return;
  if (!item.food&&state.owned.includes(id)) state.outfit=state.outfit===id?'':id;
  else {
    if (state.coins<item.price) {toast('ଅଧିକ ମୁଦ୍ରା ପାଇଁ ପ୍ରଶ୍ନୋତ୍ତର ସମାପ୍ତ କରନ୍ତୁ।');return;}
    state.coins-=item.price;
    if (item.food) {state.fedAt=Date.now();state.bond+=1;toast('ମୋମୋ ଖୁସିରେ ଖାଇଲା!');}
    else {state.owned.push(id);state.outfit=id;}
  }
  save();
  render();
}
view.addEventListener('click',event=>{
  const button = event.target.closest('button');
  if (!button) return;
  const {slide:step,bookmark,shop,answer,quiz,chapter,submit} = button.dataset;
  if (step) {slide+=Number(step);render();}
  if (bookmark) {
    state.saved=state.saved.includes(bookmark)?state.saved.filter(id=>id!==bookmark):[...state.saved,bookmark];
    save();render();
  }
  if (shop) buy(shop);
  if (answer!==undefined&&!state.scores[quiz]) {
    state.answers[quiz]={...state.answers[quiz],[chapter]:Number(answer)};
    save();
    const options = button.parentElement.querySelectorAll('button');
    options.forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
    const finish = view.querySelector('[data-submit]');
    const ids = Array.from(view.querySelectorAll('[data-chapter]'),option=>option.dataset.chapter);
    finish.disabled=ids.some(id=>state.answers[quiz][id]===undefined);
  }
  if (submit&&!state.scores[submit]) {
    const correct=Object.values(state.answers[submit]).filter(answer=>answer===0).length;
    const reward=submit.startsWith('daily-')?10+correct*2:3+correct*2;
    state.scores[submit]={correct,coins:reward};
    state.coins+=reward;
    if (state.pending===submit) state.pending='';
    save();render();toast('ପ୍ରଶ୍ନୋତ୍ତର ସମାପ୍ତ · +'+number(reward)+' ମୁଦ୍ରା');
  }
});
view.addEventListener('submit',event=>{
  if (event.target.id!=='profile') return;
  event.preventDefault();
  state.name=String(new FormData(event.target).get('name')).trim().slice(0,40);
  save();toast('ପରିଚୟ ସଞ୍ଚିତ ହେଲା');
});
function matches(query) {
  const ignored = new Set(['what','explain','how','find','show','is','the','me','a','about','chapter','help','କଣ','କ’ଣ','ଅଧ୍ୟାୟ','ବିଷୟରେ','ବୁଝାନ୍ତୁ','ଖୋଜନ୍ତୁ']);
  const words = query.normalize().toLowerCase().split(/[\s?.,!।]+/).filter(word=>word.length>1&&!ignored.has(word));
  const score = text => words.reduce((n,word)=>n+Number(text.normalize().toLowerCase().includes(word)),0);
  return chapters.map(chapter=>({chapter,rank:3*score(chapter.title+' '+chapter.odia)+
    score(subjects[chapter.si].title+' '+subjects[chapter.si].odia+' '+chapter.idea+' '+chapter.question)}))
    .filter(item=>item.rank>0).sort((a,b)=>b.rank-a.rank).slice(0,7).map(item=>item.chapter);
}
const search = document.querySelector('#search');
const results = document.querySelector('#search-results');
search.addEventListener('input',()=>{
  results.hidden=!search.value.trim();
  const found=matches(search.value);
  results.innerHTML=found.length?chapterRows(found):'<p>ମେଳ ଖାଉଥିବା ଅଧ୍ୟାୟ ମିଳିଲା ନାହିଁ।</p>';
});
const chat = document.querySelector('#chat');
const launch = document.querySelector('#chat-launch');
const log = document.querySelector('#chat-log');
function toggleChat(open) {
  chat.hidden=!open;
  launch.setAttribute('aria-expanded',String(open));
  if (!open) {launch.focus();return;}
  const pending=state.pending;
  const url=pending.startsWith('daily-')?'#daily':byId(pending)?href(byId(pending),'quiz'):'';
  const resume = document.querySelector('#chat-resume');
  resume.hidden = !url;
  resume.innerHTML = url?`<a href="${url}">ଅସମ୍ପୂର୍ଣ୍ଣ ପ୍ରଶ୍ନୋତ୍ତର ଜାରି ରଖନ୍ତୁ</a>`:'';
  chat.querySelector('input').focus();
}
launch.onclick=()=>toggleChat(chat.hidden);
document.querySelector('#close-chat').onclick=()=>toggleChat(false);
document.querySelector('#chat-form').onsubmit=event=>{
  event.preventDefault();
  const input=event.currentTarget.elements.message;
  const found=matches(input.value);
  const best=found[0];
  log.insertAdjacentHTML('beforeend',`<p><strong>ଆପଣ</strong> ${escapeHtml(input.value)}</p>`+
    (best?`<p><strong>${best.title}</strong><br>${best.idea} <a href="${href(best)}">ଟିପ୍ପଣୀ ଖୋଲନ୍ତୁ</a></p>`:'<p>ବିଷୟ ବା ଅଧ୍ୟାୟର ନାମ ଲେଖନ୍ତୁ। ଯେପରିକି ବୀଜଗଣିତ, ପୋଷଣ ବା ବୃତ୍ତ।</p>'));
  log.scrollTop=log.scrollHeight;
  input.value='';
};
document.querySelector('#gift').onclick=()=>{
  if (!state.gift) return;
  state.flowers[state.gift]=(state.flowers[state.gift]||0)+1;
  state.bond+=2;
  state.gift='';
  state.nextGift=Date.now()+30*60_000;
  save();
  if (location.hash==='#pet') render();
  toast('ଫୁଲ ମିଳିଲା · ସ୍ନେହ +୨');
};
const menu = document.querySelector('#site-menu');
const menuToggle = document.querySelector('#menu-toggle');
menuToggle.onclick=()=>menuToggle.setAttribute('aria-expanded',String(menu.classList.toggle('open')));
window.addEventListener('hashchange',()=>{
  slide=0;
  search.value='';
  results.hidden=true;
  menu.classList.remove('open');
  menuToggle.setAttribute('aria-expanded','false');
  if (!chat.hidden) toggleChat(false);
  render();
  window.scrollTo(0,0);
});
window.addEventListener('focus',checkGift);
setInterval(checkGift,15_000);
checkGift();
render();
