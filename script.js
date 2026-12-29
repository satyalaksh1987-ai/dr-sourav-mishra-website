const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'×':'☰'});
document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false');if(toggle)toggle.textContent='☰'}));
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.section-kicker,.intro-layout,.research-head,.topic,.writing-heading,.essay,.background-layout,.publications,.contact-layout,.resources-head,.resource-card,.collab-head,.collab-grid article,.support-layout,.smart-search-panel,.library-item,.concept-strip article,.quiz-panel,.newsletter-layout').forEach(el=>{el.classList.add('reveal');observer.observe(el)});

// Searchable catalogue of the essays currently published on this site.
const articles=[
 {title:'The Better Past',category:'Personal Reflections',description:'On nostalgia, autobiographical memory, identity and the emotional experience of time.',topics:'nostalgia memory autobiographical memory past present identity time earlier self longing',url:'the-better-past.html'},
 {title:'The Virtual Time Machine',category:'Digital sociology',description:'How social media stores, resurfaces and reshapes our memories of the past.',topics:'social media digital memory nostalgia identity technology time',url:'the-virtual-time-machine.html'},
 {title:'The Psychology of Showing Off',category:'Social psychology',description:'A reflection on public self-presentation, perceived superiority and the pursuit of recognition.',topics:'showing off status self presentation recognition validation social comparison',url:'essay-showing-off.html'},
 {title:'When the Bureaucrat Becomes a Celebrity',category:'Public life',description:'Public service, personal branding and the attraction of visibility in the social media age.',topics:'bureaucracy IAS IPS public administration celebrity social media visibility branding',url:'essay-bureaucrat-celebrity.html'},
 {title:'Life Does Not Set the Same Question Paper for Everyone',category:'Personal sociology',description:'Social comparison, reference groups, individual circumstances and the meaning of success.',topics:'life success inequality reference groups comparison circumstances opportunity',url:'life-does-not-set-the-same-question-paper.html'}
];
const searchInput=document.getElementById('article-search');
const categorySelect=document.getElementById('article-category');
const searchResults=document.getElementById('article-search-results');
function renderSearch(){if(!searchResults)return;const q=(searchInput?.value||'').trim().toLowerCase();const cat=categorySelect?.value||'all';if(!q&&cat==='all'){searchResults.innerHTML='<p class="search-empty">Start typing to find a relevant essay.</p>';return}const found=articles.filter(a=>(cat==='all'||a.category===cat)&&(!q||(a.title+' '+a.category+' '+a.description+' '+a.topics).toLowerCase().includes(q)));if(!found.length){searchResults.innerHTML='<p class="search-empty">No exact match yet. Try a broader subject such as identity, comparison or social media.</p>';return}searchResults.innerHTML=found.map(a=>`<a class="search-result" href="${a.url}"><div><small>${a.category.toUpperCase()}</small><h4>${a.title}</h4><p>${a.description}</p></div><span class="result-arrow" aria-hidden="true">↗</span></a>`).join('')}
searchInput?.addEventListener('input',renderSearch);categorySelect?.addEventListener('change',renderSearch);

// Short, self-checking sociology quiz.
const quiz=[
 {q:'Which concept describes the people or groups we use as a standard to evaluate our own position?',options:['Social institution','Reference group','Cultural lag'],correct:1,explain:'A reference group provides a point of comparison. It can influence our aspirations, judgments and sense of achievement.'},
 {q:'Who is associated with the idea of the “looking-glass self”?',options:['Charles Horton Cooley','Émile Durkheim','Max Weber'],correct:0,explain:'Cooley argued that self-understanding develops partly through how we imagine others perceive and evaluate us.'},
 {q:'Social comparison theory is most closely associated with which sociologist/social psychologist?',options:['Karl Marx','Robert K. Merton','Leon Festinger'],correct:2,explain:'Festinger proposed that people evaluate opinions and abilities partly by comparing themselves with others.'}
];
let quizIndex=0,quizScore=0,answered=false;
const qEl=document.getElementById('quiz-question'),optsEl=document.getElementById('quiz-options'),feedbackEl=document.getElementById('quiz-feedback'),progressEl=document.getElementById('quiz-progress'),scoreEl=document.getElementById('quiz-score'),nextEl=document.getElementById('quiz-next');
function showQuestion(){if(!qEl||!optsEl)return;const item=quiz[quizIndex];answered=false;qEl.textContent=item.q;progressEl.textContent=`QUESTION ${quizIndex+1} / ${quiz.length}`;optsEl.innerHTML=item.options.map((o,i)=>`<button type="button" data-answer="${i}">${o}</button>`).join('');feedbackEl.textContent='Choose an answer to see a short explanation.';nextEl.disabled=true;nextEl.textContent=quizIndex===quiz.length-1?'See your result →':'Next question →';optsEl.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>chooseAnswer(Number(b.dataset.answer))));}
function chooseAnswer(n){if(answered)return;answered=true;const item=quiz[quizIndex];const buttons=[...optsEl.querySelectorAll('button')];buttons.forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add('correct');else if(i===n)b.classList.add('incorrect')});if(n===item.correct){quizScore++;feedbackEl.innerHTML=`<strong>Correct.</strong> ${item.explain}`}else{feedbackEl.innerHTML=`<strong>Not quite.</strong> ${item.explain}`}scoreEl.textContent=`Score: ${quizScore}`;nextEl.disabled=false;}
nextEl?.addEventListener('click',()=>{if(!answered)return;if(quizIndex<quiz.length-1){quizIndex++;showQuestion()}else{quizIndex=0;quizScore=0;scoreEl.textContent='Score: 0';showQuestion()}});
showQuestion();

// Newsletter signup: requires BREVO_API_KEY and BREVO_LIST_ID on the hosting platform.
const newsletterForm=document.getElementById('newsletter-form');
newsletterForm?.addEventListener('submit',async e=>{e.preventDefault();const status=document.getElementById('newsletter-status'),button=document.getElementById('newsletter-submit');const data=new FormData(newsletterForm);button.disabled=true;status.textContent='Submitting your subscription…';try{const r=await fetch('/api/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:data.get('email'),consent:data.get('consent')==='on',website:data.get('website')})});const j=await r.json();if(!r.ok)throw new Error(j.error||'The subscription could not be completed.');status.textContent='Thank you. Your email has been added to the reading letter.';newsletterForm.reset()}catch(err){status.textContent=err.message==='Newsletter is not configured yet.'?'The newsletter is being prepared. Please check back shortly.':err.message}finally{button.disabled=false}});

// AI reading assistant. The API key stays on the server, never in browser code.
const launcher=document.getElementById('assistant-launcher'),panel=document.getElementById('assistant-panel'),closeAssistant=document.getElementById('assistant-close'),assistantForm=document.getElementById('assistant-form'),assistantInput=document.getElementById('assistant-input'),messagesEl=document.getElementById('assistant-messages'),sendButton=document.getElementById('assistant-send');
let chatHistory=[];
function setAssistant(open){panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));if(open)assistantInput?.focus()}
launcher?.addEventListener('click',()=>setAssistant(panel.hidden));closeAssistant?.addEventListener('click',()=>setAssistant(false));
function addMessage(text,kind='bot'){const el=document.createElement('div');el.className=`assistant-message assistant-${kind}`;el.textContent=text;messagesEl.appendChild(el);messagesEl.scrollTop=messagesEl.scrollHeight;return el}
assistantForm?.addEventListener('submit',async e=>{e.preventDefault();const message=assistantInput.value.trim();if(!message)return;addMessage(message,'user');assistantInput.value='';sendButton.disabled=true;const pending=addMessage('Thinking…','bot');chatHistory.push({role:'user',text:message});try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:chatHistory.slice(-8)})});const j=await r.json();if(!r.ok)throw new Error(j.error||'The assistant is temporarily unavailable.');pending.textContent=j.reply||'I could not prepare a response. Please try again.';chatHistory.push({role:'assistant',text:pending.textContent})}catch(err){pending.classList.add('assistant-error');pending.textContent=err.message==='AI assistant is not configured yet.'?'The AI assistant is being configured. In the meantime, use Smart Article Search above.':err.message}finally{sendButton.disabled=false;assistantInput.focus()}});

// Reading progress and lightweight article actions on long-form essay pages.
const articleBody=document.querySelector('.article-content');
if(articleBody){
 const progress=document.querySelector('.reading-progress')||document.createElement('div');progress.className='reading-progress';progress.setAttribute('aria-hidden','true');if(!progress.firstElementChild)progress.innerHTML='<span></span>';if(!progress.isConnected)document.body.prepend(progress);
 const progressFill=progress.firstElementChild;
 const updateProgress=()=>{const top=articleBody.getBoundingClientRect().top+window.scrollY;const total=articleBody.scrollHeight-window.innerHeight;const value=total>0?Math.min(100,Math.max(0,((window.scrollY-top)/total)*100)):0;progressFill.style.width=value+'%'};
 window.addEventListener('scroll',updateProgress,{passive:true});window.addEventListener('resize',updateProgress);updateProgress();
 document.querySelectorAll('.article-tools').forEach(toolbar=>{
  if(!toolbar.querySelector('[data-copy-article]')){const copy=document.createElement('button');copy.type='button';copy.className='article-action';copy.dataset.copyArticle='true';copy.textContent='Copy article link';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(window.location.href);copy.textContent='Link copied';}catch(error){copy.textContent='Copy unavailable';}copy.disabled=true;window.setTimeout(()=>{copy.disabled=false;copy.textContent='Copy article link'},1800)});toolbar.append(copy)}
  if(!toolbar.querySelector('[data-print-article]')){const print=document.createElement('button');print.type='button';print.className='article-action';print.dataset.printArticle='true';print.textContent='Print / Save as PDF';print.addEventListener('click',()=>window.print());toolbar.append(print)}
 });
}
