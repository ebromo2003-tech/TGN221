
(()=>{'use strict';
// 01. CONFIGURATION — all dependencies, content and assets live in this file.
const DATA=globalThis.TGN221Course;
const ASSETS={"/brand/tgn-logo.jpg":"./assets/tgn-logo.jpg","/brand/hero-cinematic.webp":"./assets/hero-cinematic.webp","/reference/cover.webp":"./assets/digital-cover.webp","/references/TGN-NOTE.pdf":"./assets/TGN221-NOTE.pdf?v=digital-1","/references/TGN-221-AN.pdf":"./assets/TGN221-NOTE.pdf?v=digital-1","/references/pages/libraries.webp":"./assets/page-3.webp","/references/pages/sympy.webp":"./assets/page-4.webp","/references/pages/arrays.webp":"./assets/page-5.webp","/references/pages/roots.webp":"./assets/page-5.webp","/references/pages/distance.webp":"./assets/page-6.webp","/references/pages/plotting.webp":"./assets/page-6.webp"};
const KEY='tgn221.progress.v1';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 18 6 6M6 18V6H18"/></svg></span>';
const link=(href,label,cls='ed-text-link')=>`<a class="${cls}" href="#${href}">${label} ${arrow}</a>`;
function assessmentReadyToSubmit(){if(!P.draft)return false;const qs=draftQuestions();return qs.length>0&&qs.every(q=>isAnswered(q,P.draft.answers[q.id]));}
const button=(act,label,extra='',cls='button')=>{if(act==='submit-dialog'&&!assessmentReadyToSubmit())cls+=' secondary';return `<button class="${cls}" data-act="${act}" ${extra}>${label}</button>`;};
const input=(key,label,value='',type='text',extra='')=>`<input data-bind="${esc(key)}" aria-label="${esc(label)}" type="${type}" value="${esc(value)}" ${extra}>`;
const image=(key,alt,cls='',width=600,height=850)=>`<img src="${ASSETS[key]||''}" alt="${esc(alt)}" class="${cls}" width="${width}" height="${height}" loading="lazy">`;
let clips=[];
// 02. EDUCATIONAL CONTENT — imported verbatim from the verified TGN content bank.
const {lessons,typeExamples,functions:funcs,mockQuestions,lessonChecks,topicLabels,lessonFor,originalGroups,originalTypes,originalTypesCode,traceRows,originalOutputs,errorExamples}=DATA;
const loopCode='x = 50\ny = 0\nfor i in range(5, 10, 2):\n    x = x - i\n    y = y + 2\nz = x + y\nprint(z)';
const loopStates=[{line:0,x:50,y:'—',i:'—',z:'—',note:'إسناد القيمة 50 إلى x.'},{line:1,x:50,y:0,i:'—',z:'—',note:'تهيئة y بالصفر.'},{line:2,x:50,y:0,i:5,z:'—',note:'التكرار الأول: i = 5.'},{line:3,x:45,y:0,i:5,z:'—',note:'x = 50 - 5 = 45.'},{line:4,x:45,y:2,i:5,z:'—',note:'y = 0 + 2 = 2.'},{line:2,x:45,y:2,i:7,z:'—',note:'التكرار الثاني: i = 7.'},{line:3,x:38,y:2,i:7,z:'—',note:'x = 45 - 7 = 38.'},{line:4,x:38,y:4,i:7,z:'—',note:'y = 2 + 2 = 4.'},{line:2,x:38,y:4,i:9,z:'—',note:'التكرار الثالث: i = 9. النهاية 10 مستبعدة.'},{line:3,x:29,y:4,i:9,z:'—',note:'x = 38 - 9 = 29.'},{line:4,x:29,y:6,i:9,z:'—',note:'y = 4 + 2 = 6.'},{line:5,x:29,y:6,i:9,z:35,note:'انتهى التكرار. z = 29 + 6 = 35.'},{line:6,x:29,y:6,i:9,z:35,note:'نطبع الناتج النهائي: 35.'}];
const completion=[['in','in',.5],['range','range',1],['start','4',.5],['stop','102',.5],['step','2',.5],['len','len',1],['txt','txt',.5],['op','<',.5],['limit','5',.5],['append','append',1],['word','txt',.5],['else','else',1]];
const shapeData=[['start','بداية / نهاية','نقطة بدء البرنامج أو انتهاء التنفيذ.'],['io','إدخال / إخراج','قراءة بيانات المستخدم أو عرض نتيجة.'],['process','عملية','حساب أو إسناد قيمة إلى متغيّر.'],['decision','قرار','اختبار شرط والتفرّع إلى Yes أو No.'],['arrow','اتجاه التدفق','يحدّد ترتيب تنفيذ الخطوات.']];
const blocks=[['start','بداية'],['process','حساب المجموع'],['decision','sm < 100'],['io','عرض النتيجة'],['end','نهاية']];
// 03. APPLICATION STATE
const fresh=()=>({version:1,completed:[],currentLesson:'libraries',practice:[],attempts:[],draft:null});
let protectedStoredProgress=false;
let storageError=false,P=load(),path=readPath(),timer=null,menuOpen=false,lastRenderedPath='';
const UI={values:{},answers:{},checked:{},types:0,typeQuiz:0,miniType:'',operator:'/',shape:'start',slots:['','','','',''],block:'',builderChecked:false,sm:75,comparison:'<',function:0,ran:false,step:0,playing:false,exam:0,flowStep:0,filter:'all',review:false,attemptId:''};
// 04. STORAGE UTILITIES — versioned, local-only and tolerant of invalid data.

// Authoritative learning progress and verified persistence; no schema changes.
const verifiedWrites=new Map(),failedWrites=new Set(),pendingWrites=new Set();
function getLearningProgress(){const ids=lessons.map(l=>l.id),completedIds=ids.filter(id=>P.completed.includes(id));return {completed:completedIds.length,total:ids.length,percentage:ids.length?Math.round(completedIds.length/ids.length*100):0,completedIds};}
function persistenceSnapshot(){return {state:failedWrites.size?'failed':pendingWrites.size?'pending':verifiedWrites.has(KEY)?'saved':'idle',verifiedAt:Math.max(0,...verifiedWrites.values()),failedKeys:[...failedWrites],pendingKeys:[...pendingWrites],progressSaved:verifiedWrites.has(KEY)&&!failedWrites.has(KEY)&&!protectedStoredProgress,readingPending:pendingWrites.size===1&&pendingWrites.has('tgn221.experience.v2'),protectedData:protectedStoredProgress};}
function announcePersistence(){const warning=document.getElementById('storage-alert');if(warning)warning.hidden=!storageError;window.dispatchEvent(new CustomEvent('tgn:persistence',{detail:persistenceSnapshot()}));}
function writeVerified(key,value){if(key===KEY&&protectedStoredProgress){failedWrites.add(key);storageError=true;announcePersistence();return false;}let ok=false;try{localStorage.setItem(key,value);ok=localStorage.getItem(key)===value;}catch{}pendingWrites.delete(key);if(ok){verifiedWrites.set(key,Date.now());failedWrites.delete(key);}else{verifiedWrites.delete(key);failedWrites.add(key);}storageError=failedWrites.size>0;announcePersistence();return ok;}
function markPersistencePending(key){if(pendingWrites.has(key))return;pendingWrites.add(key);announcePersistence();}
function productSnapshot(){return {progress:getLearningProgress(),lessons:lessons.map(l=>({id:l.id,title:l.title,...experienceLessonStatus(l.id)})),persistence:persistenceSnapshot(),route:path,activeExam:!!P.draft,attempts:P.attempts.length,achievements:Object.keys(learningAwards.earned)};}
function openCompletionPanel(id,previous){const l=lessons.find(l=>l.id===id),progress=getLearningProgress();if(!l||!progress.completedIds.includes(id))return;const all=progress.completed===progress.total,next=lessons.find(l=>!progress.completedIds.includes(l.id));dialog(all?'أنجزتها! أكملت المراجعة كاملة':'أحسنت، أكملت الوحدة',all?'اختبر ما تعلّمته عندما تكون مستعدًا.':l.title,'<section class="px-completion-panel '+(all?'px-course-complete':'')+'" aria-label="تقدّمك بعد الإكمال"><div class="px-completion-emblem" aria-hidden="true"></div><div class="px-completion-progress" data-from="'+previous.percentage+'" data-to="'+progress.percentage+'"><strong>'+progress.completed+' من '+progress.total+' وحدات مكتملة</strong><bdi class="px-animated-percentage" aria-hidden="true">'+progress.percentage+'%</bdi><div class="px-course-track" role="progressbar" aria-label="الوحدات المكتملة" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+progress.percentage+'"><span style="width:'+progress.percentage+'%"></span></div></div><p class="px-completion-save">'+(persistenceSnapshot().state==='saved'?'تقدّمك محفوظ على هذا الجهاز.':'اكتملت الوحدة في هذه الجلسة. تحقّق من حالة الحفظ أدناه.')+'</p><div class="actions">'+link(next?'/learn/'+next.id+'/':'/mock-exam/',next?'الانتقال للوحدة التالية':'ابدأ الاختبار التجريبي','button px-completion-next')+button('close-dialog','متابعة المراجعة','','button secondary')+'</div></section>');document.getElementById('dialog').classList.add('px-completion-dialog');}

function load(){try{const rawProgress=localStorage.getItem(KEY),p=JSON.parse(rawProgress||'null');if(!p||p.version!==1||!Array.isArray(p.completed)||!Array.isArray(p.practice)||!Array.isArray(p.attempts)||typeof p.currentLesson!=='string'){protectedStoredProgress=!!rawProgress;return fresh();}p.completed=p.completed.filter(x=>lessons.some(l=>l.id===x));p.practice=p.practice.filter(a=>a&&typeof a.questionId==='string'&&typeof a.answer==='string'&&typeof a.correct==='boolean');p.attempts=p.attempts.filter(a=>a&&a.answers&&typeof a.answers==='object'&&Array.isArray(a.questionIds)&&a.questionIds.every(id=>mockQuestions.some(q=>q.id===id))&&typeof a.id==='string');if(p.draft&&(!p.draft.answers||!Array.isArray(p.draft.flags)||!Array.isArray(p.draft.questionIds)||!p.draft.questionIds.length||!p.draft.questionIds.every(id=>mockQuestions.some(q=>q.id===id))||!Number.isInteger(p.draft.index)||p.draft.index<0||p.draft.index>=p.draft.questionIds.length))p.draft=null;return p;}catch{storageError=true;protectedStoredProgress=true;return fresh();}}
function save(){try{writeVerified(KEY,JSON.stringify(P));}catch{storageError=true;}$('#storage-alert').hidden=!storageError;}
function record(id,answer,correct){P.practice.push({questionId:id,answer:String(answer),correct,at:new Date().toISOString()});save();}
// 05. NAVIGATION
function readPath(){let value=location.hash.startsWith('#/')?location.hash.slice(1):'/';if(value.split('?')[0].replace(/\/$/,'')==='/learn/functions'&&new URLSearchParams(value.split('?')[1]||'').get('focus')==='loops'){value='/learn/loops/?focus=loops';history.replaceState(null,'','#'+value);}return value;}
function navigate(to){if(readPath()===to){path=to;render();window.scrollTo({top:0,behavior:'instant'});}else location.hash=to;}
function closeMenu(focus=false){menuOpen=false;$('#menu').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');$('#menu-toggle').setAttribute('aria-label','فتح القائمة');$('#menu-toggle').textContent='☰';if(focus)$('#menu-toggle').focus();}
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#/'))return;stopLoop();closeMenu();path=readPath();UI.review=false;render();window.scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true});});
// 06. UI RENDERING — every user-controlled value is escaped before insertion.
function syntax(line){const pattern=/(#[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:True|False|None)\b|\b(?:if|else|for|in|and|or|not)\b|\b(?:print|input|int|float|str|bool|list|range|len|sum|max|min|abs|round|sorted|pop|append)\b|\b\d+(?:\.\d+)?\b|(?:==|!=|<=|>=|\/\/|[+*/%=<>-]))/g;return line.split(pattern).filter(Boolean).map(t=>{let k='';if(t[0]==='#')k='comment';else if(/^['"]/.test(t))k='string';else if(/^(True|False|None)$/.test(t))k='literal';else if(/^(if|else|for|in|and|or|not)$/.test(t))k='keyword';else if(/^(print|input|int|float|str|bool|list|range|len|sum|max|min|abs|round|sorted|pop|append)$/.test(t))k='function';else if(/^\d/.test(t))k='number';else if(/^[+*/%=<>!-]/.test(t))k='operator';return k?`<span class="py-${k}">${esc(t)}</span>`:esc(t);}).join('');}
function code(text,highlight=-1){const id=clips.push(text)-1;return `<div class="code-window ed-code" dir="ltr"><div class="code-toolbar"><span aria-hidden="true"><i></i><i></i><i></i></span><button class="copy-code" data-act="copy" data-id="${id}" aria-label="نسخ كود بايثون">نسخ ⧉</button><small>PYTHON</small></div><pre><code>${text.split('\n').map((line,i)=>`<span class="code-line ${i===highlight?'highlighted':''}" ${i===highlight?'aria-current="step"':''}><span class="line-number" aria-hidden="true">${i+1}</span>${syntax(line||' ')}</span>`).join('')}</code></pre></div>`;}
function feedback(ok,text){return `<div class="feedback ${ok?'success':'error'}" role="status"><span aria-hidden="true">${ok?'✓':'↻'}</span><div><strong>${ok?'أحسنت، إجابة صحيحة':'لنراجع الفكرة معًا'}</strong><p>${text}</p></div></div>`;}
function tip(text){return `<div class="tip"><span aria-hidden="true">✦</span><div>${text}</div></div>`;}
function progress(value,label='التقدّم'){const n=Math.max(0,Math.min(100,value));return `<div class="progress-track" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${Math.round(n)}" aria-valuemin="0" aria-valuemax="100"><div style="width:${n}%"></div></div>`;}
function pageHeading(label,title,description=''){return `<div class="page-heading"><span class="eyebrow">${label}</span><h1>${title}</h1>${description?`<p>${description}</p>`:''}</div>`;}
function render(keep=false){if(path!==lastRenderedPath){const params=new URLSearchParams(path.split("?")[1]||"");if(params.get("focus")==="loops")UI.focusRequested=path;if(params.has("function")){const index=funcs.findIndex(f=>f.name===params.get("function")+"()");if(index>=0){UI.function=index;UI.ran=false;}}if(path.startsWith("/exam")&&params.has("q"))UI.exam=Math.max(0,Math.min(3,Number(params.get("q"))-1||0));const id=path.split("/")[2];if(path.startsWith("/learn/")&&lessons.some(l=>l.id===id)){P.currentLesson=id;save();}lastRenderedPath=path;}const y=scrollY,active=document.activeElement,focusSelector=active?.dataset?.act?"button"+Object.entries(active.dataset).map(([k,value])=>"[data-"+k.replace(/[A-Z]/g,c=>"-"+c.toLowerCase())+'=' + JSON.stringify(value) + ']').join(""):"",bind=active?.dataset?.bind,start=active?.selectionStart,end=active?.selectionEnd,open=$$('details[open]').map(d=>d.id).filter(Boolean);clips=[];const home=path==='/';$('#site').className=`ed-site ${home?'ed-home':'ed-inner'} ${path.startsWith('/mock-exam')?'ed-assessment':''}`;let html;if(home)html=homeView();else if(/^\/learn\/?$/.test(path))html=catalogView();else if(path.startsWith('/learn/'))html=lessonView(path.split('/')[2]);else if(path.startsWith('/exam'))html=examView();else if(path.startsWith('/mock-exam'))html=mockView();else if(path.startsWith('/results'))html=resultsView();else html=homeView();$('#main').innerHTML=`<div class="ed-page ${keep?"no-enter":""}">${html}</div>`;$('#footer').hidden=!!(path.startsWith('/mock-exam')&&P.draft);$('#nav-start').href='#/learn/'+P.currentLesson+'/';$('#storage-alert').hidden=!storageError;$$('#menu a').forEach(a=>{const p=a.hash.slice(1);if(p==='/'?home:path.startsWith(p.slice(0,-1)))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});open.forEach(id=>{const d=document.getElementById(id);if(d)d.open=true;});if(keep){if(bind){const target=$(`[data-bind="${CSS.escape(bind)}"]`);if(target){target.focus({preventScroll:true});try{target.setSelectionRange(start,end);}catch{}}}else if(focusSelector){let target;try{target=$(focusSelector);}catch{}if(target&&!target.disabled)target.focus({preventScroll:true});else if(target){const panel=target.closest('.practice-question,.activity-panel');if(panel){panel.tabIndex=-1;panel.focus({preventScroll:true});}}}window.scrollTo({top:y,behavior:'instant'});}installReveals();assessmentChrome();applyRouteFocus();}
function homeView(){const last=P.attempts.at(-1),r=last?score(attemptQuestions(last),last.answers):null;return `<section class="film-hero" id="hero"><div class="film-bg" role="img" aria-label="مشهد أصلي لطبقات ورقية معمارية مستوحاة من أشرطة تقن، بضوء سينمائي هادئ"></div><svg class="film-logic" viewBox="0 0 600 300" aria-hidden="true"><path d="M30 200H180V100H350V50H540M180 200H380V260H550"/><text x="40" y="175">for idea in learning:</text><text x="70" y="205">understand(idea)</text><text x="340" y="75">if confidence:</text></svg><div class="film-copy"><span class="film-eyebrow"><i></i>مراجعة تفاعلية للامتحان النهائي</span><h1><span>تقن <bdi dir="ltr">221</bdi></span><span>المراجعة صارت تجربة.</span></h1><p>راجع أساسيات البايثون، حل أسئلة الامتحان السابق، واختبر مستواك بطريقة تفاعلية تساعدك تفهم كل فكرة.</p><div class="film-actions">${link('/learn/'+P.currentLesson+'/','ابدأ المراجعة','ed-button yellow')}<a class="ed-button secondary-flat" href="#journey">استكشف المحتوى <span aria-hidden="true">↓</span></a></div>${getLearningProgress().completed||P.practice.length?`<a class="hero-resume" href="#/learn/${P.currentLesson}/">↗ أكمل من وين وقفت</a>`:''}</div><span class="film-signature">TGN / LEARN WITH INTENTION<br>BAHRAIN · PYTHON · 221</span></section><section class="ed-promise" id="promise"><div class="ed-container"><span class="ed-label">ليش تقن 221؟</span><h2>مو مجرد مراجعة.</h2><p class="promise-words">${'تجربة تخليك تفهم قبل لا تحفظ.'.split(' ').map((w,i)=>`<span class="${i===2?'accent':''}">${w} </span>`).join('')}</p><p class="promise-description">كل فكرة مشروحة بصريًا، وكل سؤال تتحقق من حله بنفسك.</p></div></section>${journeyWorkspace()}${moduleList()}<section class="ed-principle"><div class="ed-container"><span class="ed-label">طريقة تقن</span><h2 class="reveal">الفكرة، ثم التجربة.<br><em>والثقة تجي بعدها.</em></h2><div class="ed-principle-grid"><div><h3>محتوى له هدف.</h3><p>المفاهيم اللي تحتاجها لفهم الامتحان، بدون تشتيت.</p></div><div><h3>كل نتيجة لها معنى.</h3><p>أخطاؤك تقودك مباشرة إلى المراجعة المناسبة.</p></div><div><h3>تعلّم على راحتك.</h3><p>تقدّمك محفوظ في المتصفح، بدون حساب أو مزامنة.</p></div></div></div></section><section class="ed-source ed-container"><div class="ed-source-art reveal">${image('/reference/cover.webp','غلاف مذكرة تقن 221 الأصلية — إعداد إبراهيم علي')}</div><div class="reveal"><span class="ed-label">من صفحاتك، إلى تجربتك.</span><h2>نفس الهوية.<br><em>مساحة أوسع للفهم.</em></h2><p>شعار تقن وألوان المذكرة وأسئلة الامتحان الأصلية. هنا تعيش الأفكار بالتجربة، وتظل مراجعك معك وقت ما تحتاجها.</p>${link('/exam/','تصفّح الامتحان والمراجع')}<span class="ed-source-note">إعداد: إبراهيم علي · مملكة البحرين</span></div></section><section class="ed-faq ed-container"><div><span class="ed-label">تفاصيل تستاهل تعرفها.</span><h2>قبل البداية،<br><em>خلّنا نوضّحها.</em></h2></div><div>${[['هل أحتاج معرفة مسبقة بالبايثون؟','تقدر تبدأ من الأساسيات. كل درس فيه فكرة قصيرة وتجربة وسؤال تتأكد فيه من فهمك.'],['هل الأسئلة السابقة مطابقة للمصدر؟','نعم. الأسئلة الأربعة مبنية على الامتحان الأصلي المرفق، ومجموعها 40 درجة. المصدر يحتوي على نموذج الإجابة، لذلك ننبّهك قبل فتحه.'],['هل الاختبار التجريبي رسمي؟','لا. هو تدريب من 22 فقرة من المذكرة بمجموع 40 درجة. الإجابات موجودة في الملف ويمكن لمن يفحص مصدره الاطلاع عليها.'],['وين ينحفظ تقدّمي؟','في هذا المتصفح وعلى هذا الجهاز فقط. حذف بيانات المتصفح أو تغيير مكان الملف قد يؤثر في استعادة التقدّم.'],['هل يعمل بدون إنترنت؟','نعم. الخط والخلفية والصور والمراجع وجميع التفاعلات مضمّنة داخل الملف. روابط التواصل الخارجية تحتاج اتصالًا.']].map(([q,a],i)=>`<details id="faq-${i}"><summary>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`).join('')}</div></section>`;}
function typePeek(){const t=typeExamples[UI.types];return `<div class="ed-type-peek"><div class="ed-peek-head"><span>TYPE EXPLORER</span><span>اختر قيمة</span></div><div class="ed-peek-value" dir="ltr">${esc(t.value)}</div><div class="ed-peek-types" dir="ltr">${typeExamples.map((x,i)=>button('select-type',x.type,`data-index="${i}" aria-pressed="${UI.types===i}"`,UI.types===i?'active':'')).join('')}</div><div class="ed-peek-answer" role="status"><strong>${t.label}</strong><p>${t.description}</p></div></div>`;}
function moduleList(heading=true){return curatedGallery(heading);}
function catalogView(){return `<div class="ed-catalog"><header class="ed-container ed-catalog-heading"><span class="ed-label">المرحلة 01 / الأساسيات</span><h1>أساس قوي.<br><em>حل أسهل.</em></h1><p>خمس وحدات قصيرة، وتجارب تشوف أثرها.<br>ابدأ بالترتيب، أو ارجع للفكرة اللي تحتاجها.</p></header>${moduleList(false)}</div>`;}
// SECTION-SPECIFIC PRESENTATION — same data and marking, different learning tools.
const lessonPresentation={loops:{label:'التكرار خطوة بخطوة',title:'افهم for، ثم راقب القيم.'},types:{label:'استكشف وقارن',title:'قيمة واحدة. أي نوع؟'},operations:{label:'مختبر الحساب',title:'غيّر العملية، وافهم الفرق.'},flowcharts:{label:'استوديو المخططات',title:'فكّر في المسار، قبل الكود.'},conditions:{label:'محاكي القرار',title:'قيمة تتغيّر. ومسار يتحدّد.'},functions:{label:'مختبر الدوال',title:'أداة واحدة في كل مرة.'}};
function originalStageProgress(){return originalGroups.map((g,i)=>{const ids=DATA.pastQuestions.filter(q=>q.group===i+1).map(q=>q.id);return ids.every(id=>P.practice.some(a=>a.questionId===id&&a.correct));}).filter(Boolean).length;}
function journeyWorkspace(){const originalDone=originalStageProgress(),last=P.attempts.at(-1),r=last?score(attemptQuestions(last),last.answers):null,stage=UI.stage??(getLearningProgress().completed<lessons.length?0:originalDone<6?1:2),items=[{title:'أساسيات المادة',label:'الفهم يبدأ من هنا',desc:'ست وحدات قصيرة. افهم كيف يتعامل بايثون مع القيم والعمليات والقرارات، وجرّب كل فكرة بنفسك.',objectives:['ميّز أنواع البيانات ونتائج العمليات.','ابنِ مسار الحل، وجرّب الشروط والدوال.'],href:'/learn/',action:'ادخل الأساسيات',total:lessons.length,done:getLearningProgress().completed,status:getLearningProgress().completed===lessons.length?'مكتملة':getLearningProgress().completed?'قيد التقدّم':'متاحة الآن'},{title:'حل الامتحان السابق',label:'من الفهم إلى التطبيق',desc:'أربعة أسئلة أصلية بمجموع 40 درجة. جاوب أولًا، ثم راجع السبب وتتبع خطوات الحل.',objectives:['حل السؤال دون كشف الإجابة أولًا.','راجع المخرجات والتكرار وتصحيح الأخطاء.'],href:'/exam/',action:'افتح مساحة الحل',total:6,done:originalDone,status:originalDone===6?'مكتملة':P.practice.some(a=>a.questionId.startsWith('original-'))?'قيد التقدّم':'متاحة الآن'},{title:'الاختبار التجريبي',label:'اعرف مستواك وحدّد خطوتك',desc:'22 فقرة من المذكرة، ونتيجة فعلية ترشدك إلى المراجعة المناسبة.',objectives:['اختبر فهمك دون إظهار الحلول أثناء المحاولة.','ارجع إلى الدروس المرتبطة بأخطائك.'],href:'/mock-exam/',action:P.draft?'أكمل الاختبار':'ابدأ الاختبار التجريبي',total:1,done:P.attempts.length?1:0,status:P.draft?'محاولة جارية':P.attempts.length?'لديك نتائج':'متاحة الآن'}],s=items[stage];return `<section class="journey-section-v2 ed-container" id="journey"><div class="ed-section-title reveal"><div><span class="ed-label">رحلة المراجعة / خريطة واضحة</span><h2>خطوتك الآن.<br><em>واللي بعدها.</em></h2></div><p>اختر مرحلة لتعرف هدفها وتقدّمك.<br>تقدر تدخل أي مرحلة متى ما احتجتها.</p></div><div class="journey-stops" role="group" aria-label="اختر مرحلة المراجعة">${items.map((x,i)=>`<button data-act="journey-stage" data-index="${i}" class="journey-stop ${stage===i?'active':''} ${x.done===x.total?'complete':''}" aria-pressed="${stage===i}"><span class="journey-stop-number">${x.done===x.total?'✓':'0'+(i+1)}</span><strong>${x.title}</strong><small>${x.status}</small></button>`).join('')}</div><div class="journey-insight journey-insight-${stage}" aria-live="polite"><div class="journey-insight-copy"><span class="ed-label">0${stage+1} / ${s.label}</span><h3>${s.title}</h3><p>${s.desc}</p><ul>${s.objectives.map(t=>`<li>${t}</li>`).join('')}</ul><div class="journey-real-progress"><span>${stage<2?s.done+' من '+s.total+' مكتملة':P.draft?'إجابات محفوظة: '+Object.keys(P.draft.answers).length+' / '+P.draft.questionIds.length:P.attempts.length?'محاولات محفوظة: '+P.attempts.length:'لم تبدأ محاولة بعد'}</span>${progress(stage<2?s.done/s.total*100:P.draft?Object.keys(P.draft.answers).length/P.draft.questionIds.length*100:s.done*100,s.title)}</div>${link(s.href,s.action,'ed-button yellow')}</div><div class="journey-insight-visual">${stage===0?typePeek():stage===1?`<div class="ed-practice-peek"><div><span>نحلّها خطوة بخطوة.</span><span dir="ltr">PRACTICE / 06</span></div>${code(loopCode)}<p><span>i</span><span>x</span><span>y</span><strong>جدول قيم، مو تخمين.</strong></p></div>`:`<div class="ed-result-peek"><span class="ed-label">${r?'آخر نتيجتك الفعلية':'الجاهزية تُبنى بالمحاولة'}</span><div><b>${r?r.earned:'—'}</b><span>/ ${r?r.total:40}</span></div><p>${r?r.percent+'% · افتح النتائج لتفهم خطوتك القادمة.':'تدريب، ثم نتيجة، ثم خطة مراجعة.'}</p>${link(r?'/results/':'/mock-exam/',r?'افتح نتيجتك':'تعرّف على الاختبار')}</div>`}</div></div></section>`;}
function recommendedModule(){const a=selectedAttempt();if(a){const weak=weakTopics(a);if(weak.length)return {id:lessonFor[weak[0][0]],reason:'مقترح من نتيجتك: '+topicLabels[weak[0][0]]};}const next=lessons.find(l=>!P.completed.includes(l.id));return {id:next?.id||P.currentLesson,reason:next?'خطوتك التالية في الأساسيات':'متاح للمراجعة من جديد'};}
function galleryPreview(id){if(id==='types')return `<div class="gallery-types" dir="ltr"><span><code>20</code><b>int</b></span><span><code>"20"</code><b>str</b></span><small>نفس الرمز، نوع مختلف.</small></div>`;if(id==='operations')return `<div class="gallery-arithmetic" dir="ltr"><code>9 / 2 <b>4.5</b></code><code>9 // 2 <b>4</b></code></div>`;if(id==='flowcharts')return `<div class="gallery-flow" dir="ltr">${flowShape('start','بداية')}<span aria-hidden="true">→</span>${flowShape('decision','sm < 100')}</div>`;if(id==='loops')return `<div class="gallery-function" dir="ltr"><code>for i in range(5, 10, 2)</code><span>↓</span><code>5 · 7 · 9</code></div>`;if(id==='conditions')return `<div class="gallery-condition" dir="ltr"><code>100 &lt; 100</code><span>False ↗</span></div>`;return `<div class="gallery-function" dir="ltr"><code>sorted([8, 7])</code><span>↓</span><code>[7, 8]</code></div>`;}
function curatedGallery(heading=true){const rec=recommendedModule(),visible=lessons.filter(l=>UI.filter==='all'||UI.filter==='done'&&P.completed.includes(l.id)||UI.filter==='todo'&&!P.completed.includes(l.id)),featured=visible.find(l=>l.id===rec.id)||visible[0],ordered=featured?[featured,...visible.filter(l=>l.id!==featured.id)]:[];return `<section class="curated-catalog" id="modules"><div class="ed-container">${heading?`<div class="ed-section-title"><div><span class="ed-label">اختر فكرتك القادمة</span><h2>موضوع واحد.<br><em>وتركيز أوضح.</em></h2></div><p>افتح الدرس المناسب لك.<br>كل موضوع له طريقة مختلفة للفهم.</p></div>`:''}<div class="ed-module-filter"><span>${getLearningProgress().completed} / ${lessons.length} دروس مكتملة</span><label>اعرض<select data-bind="filter" aria-label="تصفية الدروس"><option value="all" ${UI.filter==='all'?'selected':''}>كل الدروس</option><option value="todo" ${UI.filter==='todo'?'selected':''}>لم تكتمل بعد</option><option value="done" ${UI.filter==='done'?'selected':''}>مكتملة</option></select></label></div><div class="catalog-gallery">${ordered.map((l,i)=>`<a href="#/learn/${l.id}/" class="catalog-tile catalog-${l.id} ${i===0?'featured':i<3?'supporting':'compact'}"><div class="catalog-tile-meta"><span>${i===0&&l.id===rec.id?esc(rec.reason):'0'+(lessons.findIndex(x=>x.id===l.id)+1)+' / '+l.en}</span><span>${P.completed.includes(l.id)?'✓ مكتمل':l.minutes+' دقائق'}</span></div>${galleryPreview(l.id)}<div class="catalog-tile-copy"><h3>${l.title}</h3><p>${l.description}</p><span class="catalog-enter">افتح الدرس ${arrow}</span></div></a>`).join('')}</div>${!visible.length?`<div class="ed-empty-filter"><h3>أول درس ينتظرك.</h3><p>ما عندك دروس مكتملة بعد. ابدأ بفكرة واحدة.</p>${button('all-lessons','اعرض كل الدروس','','ed-text-link')}</div>`:''}</div></section>`;}
function typeComparisonWorkspace(){const t=typeExamples[UI.types],quiz=typeExamples[UI.typeQuiz],examExamples=['b = int(input("Mark= "))','e = b / 2','c = input("Name: ")','d = a[2]','a = ["Test1", 20, True]'];return `<div class="type-workspace"><div class="type-grid type-selector" role="group" aria-label="اختر نوعًا للاستكشاف">${typeExamples.map((x,i)=>`<button data-act="select-type" data-index="${i}" class="type-card ${UI.types===i?'selected':''}" aria-pressed="${UI.types===i}"><code dir="ltr">${esc(x.value)}</code><span><b dir="ltr">${x.type}</b><small>${x.label}</small></span><span aria-hidden="true">${UI.types===i?'✓':'↗'}</span></button>`).join('')}</div><div class="type-detail"><span class="ed-label">القيمة والنوع</span><div class="type-detail-value" dir="ltr">${esc(t.value)}<small>${t.type}</small></div><h3>${t.label}</h3><p>${t.description}</p><div class="type-exam-context"><small>صلة بفكرة الامتحان</small>${code(examExamples[UI.types])}<p>${['int() تحوّل الإدخال العددي المناسب إلى عدد صحيح.','القسمة / تعيد float حتى لو كان الناتج مثل 4.0.','input() تعيد نصًا، حتى عند إدخال أرقام.','العنصر الثالث في القائمة الأصلية هو True، من النوع bool.','القائمة قد تحتوي على عناصر من أنواع مختلفة.'][UI.types]}</p></div></div></div><details class="type-comparison" id="type-comparison"><summary>قارن الأنواع جنبًا إلى جنب <span aria-hidden="true">+</span></summary><div>${typeExamples.map(x=>`<span><code dir="ltr">${esc(x.value)}</code><bdi>${x.type}</bdi><small>${x.label}</small></span>`).join('')}</div></details><div class="mini-exercise"><div class="mini-exercise-heading"><span class="ed-label">جرّب تمييز القيمة</span><h3>ما نوع البيانات؟</h3></div><code class="big-code" dir="ltr">${esc(quiz.value)}</code><div class="chips" dir="ltr">${typeExamples.map(x=>button('mini-type',x.type,`data-type="${x.type}" aria-pressed="${UI.miniType===x.type}"`,UI.miniType===x.type?'chip selected':'chip')).join('')}</div>${UI.miniType?feedback(UI.miniType===quiz.type,`${quiz.description} النوع الصحيح: <bdi>${quiz.type}</bdi>.`):''}${button('next-type','قيمة جديدة ←','','text-button')}</div>`;}
function operationComparison(a,b){return `<div class="division-comparison" aria-label="قارن أنواع القسمة" dir="ltr">${[['/','قسمة','float'],['//','قسمة أرضية','عدد أرضي'],['%','باقي القسمة','الباقي']].map(([op,label])=>{const r=String(a).trim()&&String(b).trim()?operate(Number(a),Number(b),op):'—',value=typeof r==='number'&&op==='/'&&Number.isInteger(r)?r+'.0':String(r);return `<div data-compare-op="${op}" class="${UI.operator===op?'active':''}"><span>${label}</span><code>${esc(a||'?')} ${op} ${esc(b||'?')}</code><strong>${esc(value)}</strong><small>${label==='قسمة'?'ناتج عشري':op==='//'?'تقريب نحو الأسفل':'ما يتبقّى'}</small></div>`;}).join('')}</div>`;}
function calculationWorkspace(){const a=v('opA','9'),b=v('opB','2'),result=String(a).trim()&&String(b).trim()?operate(Number(a),Number(b),UI.operator):'أدخل عددين صالحين',shown=typeof result==='number'&&UI.operator==='/'&&Number.isInteger(result)?result+'.0':String(result);return `<div class="calculation-workspace"><div class="operation-controls" dir="ltr"><label>العدد الأول${input('opA','العدد الأول',a,'number')}</label><label>العملية<select data-bind="operator" aria-label="العملية">${['+','-','*','/','//','%'].map(o=>`<option ${UI.operator===o?'selected':''}>${o}</option>`).join('')}</select></label><label>العدد الثاني${input('opB','العدد الثاني',b,'number')}</label></div><div class="calculation" dir="ltr"><span>${esc(a||'?')} ${esc(UI.operator)} ${esc(b||'?')}</span><span>=</span><strong aria-live="polite">${esc(shown)}</strong></div><p class="calculation-explanation">${UI.operator==='/'?'القسمة / تحتفظ بالجزء العشري.':UI.operator==='//'?'القسمة الأرضية تقرّب إلى الأسفل، وليس نحو الصفر.':UI.operator==='%'?'هذه هي القيمة المتبقية بعد القسمة.':'غيّر العددين ولاحظ أثر العملية.'}</p><div id="division-comparison">${operationComparison(a,b)}</div>${tip('جرّب -9 مع 2: القسمة الأرضية -5، والباقي 1. إذا كان المقسوم عليه صفرًا، نظهر تنبيهًا بدل نتيجة غير صحيحة.')}<details id="operator-reference"><summary>مرجع العمليات الست</summary><div class="operator-grid">${[['+','جمع'],['-','طرح'],['*','ضرب'],['/','قسمة'],['//','قسمة أرضية'],['%','باقي القسمة']].map(([op,label])=>`<button class="operator-card ${UI.operator===op?'selected':''}" data-act="set-operator" data-op="${op}" aria-pressed="${UI.operator===op}"><code>${op}</code><span>${label}</span></button>`).join('')}</div></details></div>`;}
function diagramStudio(){const ok=UI.slots.every((x,i)=>x===blocks[i][0]),selected=shapeData.find(x=>x[0]===UI.shape),uses={start:'نبدأ قراءة الخطوات أو ننهي التنفيذ.',io:'مثل قراءة الاسم أو طباعة المجموع.',process:'مثل sm = sum(Ltest).',decision:'مثل sm < 100: نتيجتان، Yes أو No.',arrow:'ننتقل إلى الخطوة التالية حسب اتجاه السهم.'};return `<div class="diagram-studio"><div class="shape-explorer studio-palette" role="group" aria-label="اختر شكلًا">${shapeData.map(([id,label])=>`<button class="shape-button ${UI.shape===id?'selected':''}" data-act="select-shape" data-id="${id}" aria-pressed="${UI.shape===id}">${flowShape(id,'').replace('role="img" aria-label=""','aria-hidden="true"')}<span>${label}</span></button>`).join('')}</div><div class="studio-canvas"><span class="ed-label">استكشف وظيفة الشكل</span><div class="studio-shape">${flowShape(UI.shape,selected[1],true)}</div><h3>${selected[1]}</h3><p class="shape-description" aria-live="polite">${selected[2]}</p><small>${uses[UI.shape]}</small></div></div><div class="activity-divider"></div><div class="builder-heading"><div><span class="ed-label">من الشكل إلى المسار</span><h3>ركّب مخططك.</h3></div><p>اسحب كتلة، أو اخترها ثم اضغط على الخانة.</p></div><div class="chips builder-toolbelt">${blocks.map(([id,label])=>`<button draggable="true" data-block="${id}" data-act="select-block" class="chip ${UI.block===id?'selected':''}" aria-pressed="${UI.block===id}">${esc(label)}</button>`).join('')}</div><div class="builder-canvas"><svg class="builder-connectors" viewBox="0 0 600 610" preserveAspectRatio="none" aria-hidden="true"><path d="M220 60V550M220 300H510V540H220"/><text x="250" y="340">Yes</text><text x="440" y="288">No</text></svg><div class="flow-builder">${UI.slots.map((x,i)=>`<div class="flow-slot-wrap"><button class="flow-slot ${UI.builderChecked?(x===blocks[i][0]?'valid':'invalid'):''}" data-act="place-block" data-slot="${i}" aria-label="الخانة ${i+1}: ${esc(blocks.find(b=>b[0]===x)?.[1]||'فارغة')}">${x?flowShape(x,blocks.find(b=>b[0]===x)?.[1]||''):'<span>+ الخطوة '+(i+1)+'</span>'}</button></div>`).join('')}</div><div class="builder-alternative">${flowShape('io','نتيجة بديلة')}<small>المسار الآخر يعود إلى النهاية.</small></div></div><div class="actions">${button('check-builder','تحقّق من الترتيب ✓',UI.slots.some(x=>!x)?'disabled':'')}${button('reset-builder','إعادة المحاولة ↺','','button secondary')}</div>${UI.builderChecked?feedback(ok,'الترتيب الصحيح: بداية ← حساب المجموع ← قرار ← عرض النتيجة ← نهاية. للقرار مسارا Yes وNo، ويعودان إلى النهاية.'):''}`;}
function decisionCanvas(sm,op){const yes=compare(sm,op);return `<svg class="decision-map" viewBox="0 0 640 260" role="img" aria-label="${esc(sm+' '+op+' 100')}: ${yes?'True، مسار Yes':'False، مسار No'}"><path class="decision-line" d="M320 16V45M245 92H125V177M395 92H515V177"/><path class="decision-active" d="${yes?'M320 16V45M245 92H125V177':'M320 16V45M395 92H515V177'}"/><polygon points="320,42 400,92 320,142 240,92"/><text class="decision-condition" x="320" y="98" text-anchor="middle">sm ${esc(op)} 100</text><text x="130" y="152" text-anchor="middle">Yes · True</text><text x="510" y="152" text-anchor="middle">No · False</text><g class="branch ${yes?'selected':''}"><rect x="35" y="178" width="180" height="61" rx="12"/><text x="125" y="215" text-anchor="middle">نفّذ كتلة if</text></g><g class="branch ${!yes?'selected':''}"><rect x="425" y="178" width="180" height="61" rx="12"/><text x="515" y="215" text-anchor="middle">نفّذ كتلة else</text></g></svg>`;}
function decisionWorkspace(){const yes=compare(UI.sm,UI.comparison);return `<div class="decision-workspace"><div class="decision-controls"><div class="range-header"><label for="sum-range">قيمة <bdi>sm</bdi></label><output for="sum-range">${UI.sm}</output></div>${input('sm','قيمة sm',UI.sm,'range','id="sum-range" min="0" max="150"')}<div class="chips">${[75,100,120].map(n=>button('set-sum','<bdi>sm = '+n+'</bdi>',`data-value="${n}" aria-pressed="${UI.sm===n}"`,UI.sm===n?'chip selected':'chip')).join('')}</div><details id="comparison-tools"><summary>غيّر عامل المقارنة <code dir="ltr">${esc(UI.comparison)}</code></summary><div class="comparison-select" role="group" aria-label="عامل المقارنة" dir="ltr">${['>','<','==','!=','>=','<='].map(op=>button('comparison',esc(op),`data-op="${op}" aria-pressed="${UI.comparison===op}"`,UI.comparison===op?'chip selected':'chip')).join('')}</div></details></div><div class="decision-execution"><div class="live-flow">${decisionCanvas(UI.sm,UI.comparison)}</div><div id="decision-status" class="feedback success" role="status"><div><strong dir="ltr">${UI.sm} ${esc(UI.comparison)} 100 → ${yes?'True':'False'}</strong><p>${UI.sm===100&&UI.comparison==='<'?'100 ليست أصغر من 100، ولذلك نتبع مسار No.':'الشرط '+(yes?'متحقق، فننفّذ if.':'غير متحقق، فننفّذ else.')}</p></div></div><div id="condition-code">${code('if sm '+UI.comparison+' 100:\n    print("Yes")\nelse:\n    print("No")',yes?1:3)}</div></div></div>`;}
function functionVisual(f){const list=(items,highlight=null)=>`<div class="fn-list" dir="ltr">${items.map((n,i)=>`<span class="${n===highlight?'highlight':''}" style="--order:${i}">${esc(n)}</span>`).join('')}</div>`;if(f.name==='max()'||f.name==='min()')return `<div class="fn-visual"><small>${f.name==='max()'?'أكبر قيمة تُختار.':'أصغر قيمة تُختار.'}</small>${list([3,7,1],Number(f.result))}</div>`;if(f.name==='pop()')return `<div class="fn-visual"><small>حذف الفهرس 0، مع إعادة العنصر المحذوف.</small><div class="native-list"><span class="removed">5</span><span>8</span><span>7</span></div><p>القائمة الآن <code dir="ltr">[8, 7]</code>، والقيمة المعادة <bdi>5</bdi>.</p></div>`;if(f.name==='sorted()')return `<div class="fn-visual"><small>الأصل يبقى كما هو.</small>${list([8,7])}<span class="fn-arrow">↓ قائمة جديدة مرتّبة</span><div class="fn-list fn-sorted" dir="ltr"><span style="--shift:64px">7</span><span style="--shift:-64px">8</span></div></div>`;if(f.name==='range()')return `<div class="fn-visual"><small>ابدأ من 5، زِد 2، وتوقّف قبل 10.</small><div class="fn-sequence" dir="ltr"><span>5</span>→<span>7</span>→<span>9</span><small>10 مستبعدة</small></div></div>`;if(f.name==='sum()')return `<div class="fn-visual"><small>نجمع العناصر بالترتيب.</small><div class="fn-sequence" dir="ltr"><span>10</span>→<span>30</span>→<span>60</span></div><p><bdi>10 + 20 + 30 = 60</bdi></p></div>`;if(f.name==='len()')return `<div class="fn-visual"><small>كل حرف يُحسب مرة.</small><div class="fn-characters" dir="ltr">${['A','l','i'].map((x,i)=>`<span>${x}<small>${i+1}</small></span>`).join('')}</div></div>`;if(f.name==='append()')return `<div class="fn-visual"><small>عنصر جديد في نهاية القائمة.</small><div class="fn-sequence" dir="ltr"><code>[]</code>→<span>"Ali"</span></div></div>`;if(f.name==='abs()')return `<div class="fn-visual"><small>المسافة عن الصفر دون الإشارة السالبة.</small><div class="fn-sequence" dir="ltr"><span>-28</span>→<span>28</span></div></div>`;if(f.name==='round()')return `<div class="fn-visual"><small>العدد الصحيح الأقرب في هذا المثال.</small><div class="fn-sequence" dir="ltr"><span>27.6</span>→<span>28</span></div></div>`;if(f.name==='int()')return `<div class="fn-visual"><small>نفس القيمة، من نص إلى عدد صحيح.</small><div class="fn-sequence" dir="ltr"><span>"20"<small>str</small></span>→<span>20<small>int</small></span></div></div>`;if(f.name==='input()')return `<div class="fn-visual"><small>إدخال المستخدم نص، مهما بدا رقميًا.</small><div class="fn-sequence" dir="ltr"><span>Ali</span>→<span>str</span></div></div>`;return `<div class="fn-visual"><small>تظهر القيمة على الشاشة.</small><div class="fn-console" dir="ltr">Hello<span aria-hidden="true">▏</span></div></div>`;}
function rangeOverview(){return `<div class="ft-range-overview" role="group" aria-label="مثال range: البداية 5، والنهاية 10 غير مشمولة، والخطوة 2">
 <div class="ft-range-signature" dir="ltr"><code>range(</code><span class="ft-range-argument"><code>5,</code><small dir="rtl">البداية</small></span><span class="ft-range-argument"><code>10,</code><small dir="rtl">النهاية</small></span><span class="ft-range-argument"><code>2</code><small dir="rtl">الخطوة</small></span><code>)</code></div>
 <p>تبدأ من 5، وتزيد 2 كل مرة. <strong>10 غير مشمولة.</strong></p><span class="ft-range-values">القيم الناتجة <bdi dir="ltr">5 → 7 → 9</bdi></span>
</div>`;}
function isRangeLesson(){return path.startsWith('/learn/functions/')&&funcs[UI.function]?.name==='range()';}
function rangeFunctionLaboratory(f,q){
 const passed=!!UI.checked[q.id]&&normalize(UI.answers[q.id]||'')===normalize(q.answer),states=[v('range.example.done')==='1',v('range.values.done')==='1'||v('range.trace.done')==='1',passed],complete=states.filter(Boolean).length;
 const valueIndex=Math.max(0,Math.min(2,Number(v('range.value.index','0'))||0)),values=[5,7,9];
 const quickQuestion={...q,prompt:'أي قائمة تنتج عن هذا المثال؟',options:[f.result,'[5, 7, 9, 10]','[5, 6, 7, 8, 9]'],explanation:'نبدأ من 5 ونضيف 2: 5 ثم 7 ثم 9. نتوقّف قبل 10 لأن النهاية غير مشمولة.'};
 const stages=[['range-understand','الفكرة'],['range-loop','التجربة'],['range-question','السؤال']];
 return `<div class="function-lab ft-range-view"><aside class="function-grid lab-selector" aria-label="اختر دالة">${funcs.map((x,i)=>button('select-function',`<code dir="ltr">${x.name}</code>`,`data-index="${i}" aria-pressed="${UI.function===i}"`,UI.function===i?'function-chip selected':'function-chip')).join('')}</aside><div class="lab-bench">
  <section class="range-function-lesson" aria-labelledby="range-function-title"><header class="range-function-heading"><span>شرح الدالة المحدّدة</span><h3 id="range-function-title"><code dir="ltr">range()</code></h3><p>تُجهّز سلسلة أعداد ببداية ونهاية وخطوة. جرّب قيمها، ثم تأكّد من فهمك.</p></header>
   <div class="range-learning-progress"><div><strong>تقدّمك في مسار <bdi dir="ltr">range()</bdi></strong><span><bdi>${complete}</bdi> من 3 أنشطة مكتملة</span></div><div role="progressbar" aria-label="تقدّم أنشطة range" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${complete}"><span style="width:${complete/3*100}%"></span></div></div>
   <nav class="range-learning-stages" aria-label="خطوات تعلّم range">${stages.map(([id,title],index)=>`<a href="#${id}" class="${states[index]?'is-complete':''}" aria-label="الخطوة ${index+1}: ${title}، ${states[index]?'مكتملة':'متاحة'}"><span class="range-stage-number" aria-hidden="true">${index+1}</span><span>${title}<small>${states[index]?'مكتمل':'متاح'}</small></span></a>`).join('')}</nav>
   <section class="range-learning-stage" id="range-understand" tabindex="-1"><h4><span aria-hidden="true">01</span> افهم دالة <bdi dir="ltr">range()</bdi></h4>${rangeOverview()}${code(f.code)}<p class="range-list-note">نستخدم <code dir="ltr">list()</code> هنا لعرض القيم كقائمة.</p>${button('run-function',UI.ran?'عُرضت القيم':v('range.example.done')==='1'?'اعرض القيم مجدّدًا':'اعرض القيم',UI.ran?'disabled':'')}${UI.ran?`<div class="function-output range-example-output" role="status"><span>القيم الناتجة</span><strong dir="ltr">${esc(f.result)}</strong></div>`:''}</section>
   <section class="range-learning-stage" id="range-loop" tabindex="-1"><h4><span aria-hidden="true">02</span> جرّب القيم</h4><p class="range-loop-intro">انتقل بين قيم السلسلة، ولاحظ الزيادة بمقدار الخطوة.</p>
    <div class="range-values-demo"><div class="range-value-buttons" role="group" aria-label="قيم range">${values.map((value,index)=>button('range-value',String(value),`data-index="${index}" aria-pressed="${index===valueIndex}" aria-label="القيمة ${index+1}: ${value}"`,index===valueIndex?'range-value selected':'range-value')).join('')}</div><div class="range-current-value" role="status" aria-live="polite"><span>القيمة ${valueIndex+1} من 3</span><strong dir="ltr">${values[valueIndex]}</strong><code dir="ltr">${valueIndex===0?'start = 5':values[valueIndex-1]+' + 2 = '+values[valueIndex]}</code></div><div class="range-value-controls">${button('range-prev-value','السابق',valueIndex===0?'disabled':'','button secondary')}${button('range-next-value','التالي',valueIndex===2?'disabled':'','button')}</div><p class="range-values-end">النهاية 10 غير مشمولة؛ آخر قيمة هنا هي 9.</p></div><a class="text-button" href="#/learn/loops/">تعلّم استخدام القيم في درس التكرار ←</a>
   </section>
   <section class="range-learning-stage" id="range-question" tabindex="-1"><h4><span aria-hidden="true">03</span> سؤال قصير عن <bdi dir="ltr">range()</bdi></h4>${question(quickQuestion)}</section>
  </section>
 </div></div>`;
}

function functionLaboratory(){const f=funcs[UI.function],q=findQuestion('function-'+UI.function);if(f.name==='range()')return rangeFunctionLaboratory(f,q);return `<div class="function-lab"><aside class="function-grid lab-selector" aria-label="اختر دالة">${funcs.map((x,i)=>button('select-function',`<code dir="ltr">${x.name}</code>`,`data-index="${i}" aria-pressed="${UI.function===i}"`,UI.function===i?'function-chip selected':'function-chip')).join('')}</aside><div class="lab-bench"><div class="function-detail"><span class="ed-label">مثال واحد، وأثر واضح.</span><h3 dir="ltr">${f.name}</h3><p>${f.desc}</p>${code(f.code)}${button('run-function',UI.ran?'تم التنفيذ':'جرّب المثال',UI.ran?'disabled':'')}${UI.ran?`<div class="function-output" role="status"><span>الناتج</span><strong dir="ltr">${esc(f.result)}</strong></div>${functionVisual(f)}`:'<p class="lab-hint">توقّع النتيجة أولًا، ثم جرّب المثال.</p>'}</div><details class="function-practice" id="function-practice"><summary>اختبر فهمك لهذه الدالة <span>↗</span></summary><div class="mini-exercise">${question(q)}</div></details></div></div>`;}
function executionTimeline(showRangeOverview=true){
 const s=loopStates[UI.step],before=UI.step?loopStates[UI.step-1]:{i:'—',x:'—',y:'—',z:'—'},last=loopStates.length-1;
 const traceId=path.startsWith('/exam')?'exam-loop-trace':'lesson-loop-trace',iteration=UI.step>=2&&UI.step<=10?Math.floor((UI.step-2)/3)+1:null;
 const phase=iteration?'الدورة '+iteration+' من 3':UI.step<2?'تهيئة المتغيّرات':'حساب النتيجة وعرضها';
 const titles=['إسناد قيمة البداية إلى x','تهيئة y بالصفر','اختيار قيمة التكرار i','طرح i من x','إضافة 2 إلى y','جمع x وy في z','طباعة قيمة z'];
 const expressions=['x = 50','y = 0','i = '+s.i,'x = '+before.x+' − '+s.i+' = '+s.x,'y = '+before.y+' + 2 = '+s.y,'z = '+s.x+' + '+s.y+' = '+s.z,'print(z) → '+s.z];
 const hints=['بدأنا بقيمة 50، ولم تُهيَّأ بقية المتغيّرات بعد.','أصبحت y جاهزة لتجميع الزيادة في كل دورة.','القيم هي 5 ثم 7 ثم 9. النهاية 10 غير مشمولة.','تغيّرت x فقط؛ بقيت القيم الأخرى كما هي.','تغيّرت y فقط؛ نضيف إليها 2 في كل دورة.','انتهت الدورات الثلاث. نحسب z قبل طباعتها.','الآن يظهر الناتج في المخرجات. لم تتغيّر قيم المتغيّرات.'];
 const descriptions={i:'قيمة التكرار',x:'نطرح منها i',y:'نزيدها بمقدار 2',z:'مجموع x وy'};
 const controlIcon=kind=>'<svg class="ft-control-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(kind==='play'?'<path d="m8 5 11 7-11 7Z"/>':kind==='pause'?'<path d="M8 5v14M16 5v14"/>':kind==='reset'?'<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>':'<path d="M4 12h16m-6-6 6 6-6 6"/>')+'</svg>';
 return `<div class="loop-visualizer ft-trace" data-trace-step="${UI.step}" data-trace-playing="${UI.playing}">
  ${showRangeOverview?rangeOverview():''}
  <div class="ft-trace-status" id="${traceId}-step"><span class="ft-step-count">الخطوة <bdi>${UI.step+1}</bdi><span>من ${loopStates.length}</span></span><span class="ft-phase">${phase}</span></div>
  <div class="ft-step-progress" role="progressbar" aria-label="خطوات التنفيذ" aria-valuemin="1" aria-valuemax="${loopStates.length}" aria-valuenow="${UI.step+1}"><span style="width:${(UI.step+1)/loopStates.length*100}%"></span></div>
  <div class="trace-workspace">
   <section class="trace-code" aria-label="الكود والسطر الذي نُفّذ"><div class="ft-panel-heading"><h3>الكود</h3><span>السطر <bdi>${s.line+1}</bdi> · نُفّذ الآن</span></div>${code(loopCode,s.line)}
    <div class="ft-output ${UI.step===last?'has-output':''}" aria-label="المخرجات المطبوعة"><span>المخرجات</span><strong dir="ltr">${UI.step===last?esc(s.z):'—'}</strong><small>${UI.step===last?'ناتج print(z)':'لم يُطبع شيء بعد'}</small></div>
   </section>
   <section class="trace-inspector" id="${traceId}-state" aria-label="قيم المتغيّرات بعد الخطوة الحالية"><div class="ft-panel-heading"><h3>قيم المتغيّرات</h3><span>بعد تنفيذ السطر</span></div>
    <div class="variable-grid" dir="ltr">${['i','x','y','z'].map(k=>{const changed=s[k]!==before[k],assigned=s[k]!=='—';return `<div class="ft-variable ${changed?'variable-changed':''} ${assigned?'':'is-unassigned'}" aria-label="${k}: ${assigned?esc(s[k]):'لم تُسنَد بعد'}${changed?'، تغيّرت في هذه الخطوة':''}"><div class="ft-variable-top"><code>${k}</code><span class="ft-variable-status">${changed?'تغيّرت':assigned?'ثابتة':'لم تُسنَد'}</span></div><strong>${esc(s[k])}</strong><span class="ft-variable-description" dir="rtl">${descriptions[k]}</span><small dir="rtl">${changed?(before[k]==='—'?'قيمة جديدة':'كانت <bdi dir="ltr">'+esc(before[k])+'</bdi>'):assigned?'لم تتغيّر':'لم يصلها التنفيذ بعد'}</small></div>`;}).join('')}</div>
    <div class="ft-step-explanation"><span class="ft-explanation-label">ماذا حدث؟</span><h4>${titles[s.line]}</h4><code class="ft-step-equation" dir="ltr">${esc(expressions[s.line])}</code><p class="trace-note" role="status" aria-live="${UI.playing?'off':'polite'}" aria-atomic="true">${hints[s.line]}</p></div>
   </section>
  </div>
  <div class="ft-trace-controls" role="group" aria-label="التحكّم في التتبّع">
   ${button('loop-prev',controlIcon('previous')+'<span>السابق</span>',`${UI.step===0?'disabled':''} aria-label="الخطوة السابقة" aria-controls="${traceId}-state"`,'button secondary ft-previous')}
   ${button('loop-next','التالي',`${UI.step===last?'disabled':''} aria-label="الخطوة التالية" aria-controls="${traceId}-state"`,'button ft-next')}
   ${button('loop-play',controlIcon(UI.playing?'pause':'play')+'<span>'+(UI.playing?'إيقاف':'تشغيل')+'</span>',`aria-pressed="${UI.playing}" aria-label="${UI.playing?'إيقاف التتبّع مؤقتًا':UI.step===last?'تشغيل التتبّع من البداية':'تشغيل التتبّع تلقائيًا'}" aria-controls="${traceId}-state"`,'button secondary ft-play')}
   ${button('loop-reset',controlIcon('reset')+'<span>إعادة</span>',`${UI.step===0&&!UI.playing?'disabled':''} aria-label="إعادة التتبّع من البداية" aria-controls="${traceId}-state"`,'text-button ft-reset')}
  </div>
  <div class="execution-timeline"><div><strong>اختر خطوة</strong><small>المحدّدة هي الخطوة المعروضة الآن</small></div><div role="group" aria-label="خطوات التنفيذ">${loopStates.map((state,index)=>button('loop-jump',String(index+1),`data-index="${index}" aria-label="الخطوة ${index+1}: ${titles[state.line]}" aria-pressed="${index===UI.step}" tabindex="${index===UI.step?'0':'-1'}" ${index===UI.step?'aria-current="step"':''}`,index===UI.step?'active':index<UI.step?'past':'')).join('')}</div></div>
 </div>`;
}
// 07. LEARNING INTERACTIONS — deterministic Python models, never arbitrary execution.
function operate(a,b,op){if(!Number.isFinite(a)||!Number.isFinite(b))return 'أدخل عددين صالحين';if(b===0&&['/','//','%'].includes(op))return 'لا يمكن القسمة على صفر';switch(op){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return a/b;case '//':return Math.floor(a/b);case '%':return a-Math.floor(a/b)*b;default:return 'اختر عملية';}}
function flowShape(kind,label,active=false){const shape=kind==='start'||kind==='end'?'<rect x="16" y="17" width="148" height="56" rx="28"/>':kind==='decision'?'<polygon points="90,5 175,45 90,85 5,45"/>':kind==='io'?'<polygon points="30,17 173,17 150,73 7,73"/>':kind==='arrow'?'<path d="M25 45H150M130 25L150 45L130 65" fill="none"/>':'<rect x="14" y="17" width="152" height="56" rx="5"/>';return `<svg viewBox="0 0 180 90" class="flow-shape ${active?'active':''}" role="img" aria-label="${esc(label)}"><g>${shape}</g>${kind!=='arrow'?`<text x="90" y="50" text-anchor="middle" direction="ltr">${esc(label)}</text>`:''}</svg>`;}
function question(q){const a=UI.answers[q.id]||'',checked=!!UI.checked[q.id],ok=normalize(a)===normalize(q.answer);return `<div class="practice-question" data-question="${q.id}"><h3>${esc(q.prompt)}</h3>${q.code?code(q.code):''}${q.options?`<div class="answer-options" role="group" aria-label="اختر الإجابة">${q.options.map((o,i)=>`<button class="answer-option ${a===o?'selected':''} ${checked&&o===q.answer?'correct':''}" data-act="answer" data-qid="${q.id}" data-option="${esc(o)}" aria-pressed="${a===o}" ${checked?'disabled':''}><span class="option-number">${String.fromCharCode(65+i)}</span><bdi>${esc(o)}</bdi><span class="px-choice-indicator" aria-hidden="true"></span></button>`).join('')}</div>`:`<label class="field-label">إجابتك<textarea dir="ltr" data-bind="answer:${q.id}" aria-label="إجابتك" placeholder="اكتب الناتج هنا" ${checked?'disabled':''}>${esc(a)}</textarea></label>`}<div class="actions">${button('check-question','تحقّق من الإجابة ✓',`data-qid="${q.id}" ${!a.trim()||checked?'disabled':''}`)}${checked?button('retry-question','حاول مرة ثانية ↺',`data-qid="${q.id}"`,'button secondary'):''}</div>${checked?feedback(ok,esc(q.explanation)+(ok?'':`<br>الإجابة الصحيحة: <bdi class="native-output">${esc(q.answer)}</bdi>`)):''}</div>`;}
function findQuestion(id){if(id.startsWith('function-')){const f=funcs[Number(id.slice(9))];return f?{id,topic:'functions',prompt:`تدرّب على ${f.name}: اكتب الناتج`,code:f.code,answer:f.result,explanation:f.desc+(f.after?` القيمة المعادة ${f.result}، والقائمة الآن ${f.after}.`:''),marks:1}:null;}return Object.values(lessonChecks).find(q=>q.id===id)||originalOutputs.find(q=>q.id===id)||mockQuestions.find(q=>q.id===id);}
function lessonView(id){const index=lessons.findIndex(l=>l.id===id);if(index<0)return catalogView();const l=lessons[index],done=P.completed.includes(id),check=lessonChecks[id],passed=UI.checked[check.id]&&normalize(UI.answers[check.id])===normalize(check.answer),next=lessons[index+1];const activity=id==='types'?typesActivity():id==='operations'?operationsActivity():id==='flowcharts'?flowActivity():id==='conditions'?conditionsActivity():id==='loops'?loopsActivity():functionsActivity();return `<div class="container lesson-layout"><aside class="lesson-sidebar"><a class="text-button px-catalog-return" href="#/learn/"><svg class="px-return-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"/></svg><span>العودة إلى الفهرس</span></a><div class="sidebar-title">خطوة بخطوة نحو الإتقان</div>${lessons.map((x,i)=>`<a class="sidebar-lesson ${x.id===id?'active':''}" href="#/learn/${x.id}/" ${x.id===id?'aria-current="page"':''}><span>${P.completed.includes(x.id)?'✓':i+1}</span>${x.title}</a>`).join('')}${tip('كل تجربة محدّدة وآمنة؛ لا تنفّذ هذه النسخة كود بايثون حرًّا.')}</aside><article class="lesson-main">${pageHeading(`الدرس 0${index+1} · <bdi>${l.en}</bdi>`,l.title,l.description)}<span class="stage-detail">${l.minutes} دقائق تقديرية</span><section class="panel activity-panel lesson-tool ${id}-workspace"><div class="panel-heading"><span class="number-badge">01</span><div><small>${lessonPresentation[id].label}</small><h2>${lessonPresentation[id].title}</h2></div></div>${activity}</section><section class="panel activity-panel"><div class="panel-heading"><span class="number-badge teal">02</span><div><small>وقفة سريعة</small><h2>تأكّد من فهمك</h2></div></div>${question(check)}</section><div class="lesson-complete panel"><div><h3>${done?'أتممت هذا الدرس، أحسنت!':'خطوة جديدة نحو الإتقان'}</h3><p>${done?'يمكنك العودة للتجربة في أي وقت.':'أجب عن سؤال الفهم بشكل صحيح لإكمال الدرس.'}</p></div>${done?link(next?'/learn/'+next.id+'/':'/exam/',next?'الدرس التالي':'طبّق على الامتحان','button'):button('complete-lesson','أكملت الدرس ✓',`data-id="${id}" ${!passed?'disabled':''}`)}</div><details class="reference-page panel" id="lesson-reference"><summary><span>من صفحات مذكرة تقن الأصلية</span><small>افتح المرجع البصري للدرس</small></summary><div>${image('/references/pages/'+id+'.webp','صفحة '+l.title+' من مذكرة تقن')}<p>صورة مرجعية من الملفات المرفقة؛ النشاط أعلاه هو مساحة التجربة.</p></div></details></article></div>`;}
function typesActivity(){return typeComparisonWorkspace();}
function operationsActivity(){return calculationWorkspace();}
function flowActivity(){return diagramStudio();}
function compare(sm,op){return {'<':sm<100,'>':sm>100,'==':sm===100,'!=':sm!==100,'>=':sm>=100,'<=':sm<=100}[op];}
function conditionsActivity(){return decisionWorkspace();}
function loopsActivity(){return `<div class="for-loop-lesson">
 <div class="for-loop-idea"><h3>أمر واحد، يتكرّر لكل قيمة.</h3><p>تأخذ <code dir="ltr">for</code> قيمة من <code dir="ltr">range()</code>، ثم تنفّذ الأوامر المزاحة إلى الداخل. تنتقل بعدها إلى القيمة التالية.</p><div class="for-loop-cycles" aria-label="قيم التكرار في مثال المنهج">${[5,7,9].map((n,i)=>'<span><small>الدورة '+(i+1)+'</small><bdi>'+n+'</bdi></span>').join('')}</div></div>
 <div class="for-loop-anatomy">${code('for i in range(5, 10, 2):\n    print(i)')}<dl><div><dt><code dir="ltr">i</code></dt><dd>يحمل قيمة الدورة الحالية.</dd></div><div><dt><code dir="ltr">range()</code></dt><dd>تجهّز القيم: 5 ثم 7 ثم 9.</dd></div><div><dt>المسافة البادئة</dt><dd>الأوامر المزاحة للداخل هي التي تتكرّر.</dd></div></dl></div>
 <div class="for-loop-after"><strong>ما الذي يُنفَّذ بعد الحلقة؟</strong><p>بعد آخر دورة، يكمل البرنامج الأسطر غير المزاحة إلى الداخل. في مثال المذكرة، نحسب <code dir="ltr">z</code> ثم نطبعها.</p></div>
 <details class="loop-laboratory ft-trace-lab" id="loop-lab"><summary><span><small>مثال المنهج · مذكرة تقن 221، ص 7</small><strong>تتبّع التكرار، خطوة بخطوة.</strong></span><span class="ft-lab-disclosure"><span>13 خطوة</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg></span></summary><div class="ft-trace-body"><p class="ft-trace-intro">راقب السطر المظلّل والقيم بعد تنفيذه. المثال يعمل بثلاث دورات فقط.</p>${executionTimeline(true)}</div></details>
</div>`;}

function functionsActivity(){return functionLaboratory();}
function loopVisualizer(){return executionTimeline();}
function stopLoop(){if(timer)clearInterval(timer);timer=null;UI.playing=false;}
function checkActions(group,ready=true){const done=!!UI.checked[group];return `<div class="actions">${button('check-original','تحقّق من الحل ✓',`data-group="${group}" ${!ready||done?'disabled':''}`)}${done?button('retry-original','إعادة المحاولة ↺',`data-group="${group}"`,'button secondary'):''}</div>`;}
function v(key,fallback=''){return UI.values[key]??fallback;}
function valSelect(key,label,options,disabled=false){return `<select data-bind="${key}" aria-label="${esc(label)}" ${disabled?'disabled':''}><option value="">اختر</option>${options.map(o=>`<option value="${esc(o)}" ${v(key)===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`;}
function flowQuestion(){const done=!!UI.checked['original-1'],r=flowAnswer();return `<p>أدخل أربعة أرقام من اختيارك. لا يفرض السؤال قيمًا بعينها.</p><div class="exam-flow">${flowShape('start','البداية',done&&UI.flowStep===0)}<span class="down-arrow" aria-hidden="true">↓</span><label class="flow-input" dir="ltr">Ltest = ${input('q1.list','قائمة من أربعة أرقام',v('q1.list'),'text',`placeholder="[ …, …, …, … ]" ${done?'disabled':''}`)}</label><span class="down-arrow" aria-hidden="true">↓</span><label class="field-label" dir="ltr">sm = ${valSelect('q1.sum','عملية حساب المجموع',['sum(Ltest)','len(Ltest)','max(Ltest)'],done)}</label><span class="down-arrow" aria-hidden="true">↓</span>${valSelect('q1.condition','شرط القرار',['sm < 100','sm > 100','sm == 100'],done)}${flowShape('decision',v('q1.condition')||'الشرط؟',done&&UI.flowStep===2)}<label class="field-label">المسار المؤدي إلى «مجموع الدرجات أقل من 100»${valSelect('q1.branch','مسار أقل من 100',['Yes','No'],done)}</label><div class="flow-branches"><div class="branch ${done&&UI.flowStep===3?'selected':''}"><span>${done?'Yes':v('q1.branch')||'؟'}</span><p>مجموع الدرجات أقل من 100</p></div><div class="branch"><span>${done?'No':v('q1.branch')?(v('q1.branch')==='Yes'?'No':'Yes'):'؟'}</span><p>انتبه، مجموع الدرجات تجاوز 100</p></div></div>${flowShape('end','النهاية',done&&UI.flowStep===4)}</div>${checkActions('original-1',['q1.list','q1.sum','q1.condition','q1.branch'].every(k=>v(k)))}${done?feedback(r,'تُقبل أي قائمة من أربعة أعداد. نحسب sum(Ltest)، ثم نختبر sm &lt; 100. Yes للأصغر، وNo لغير ذلك.')+tip('صياغة «تجاوز 100» هي الرسالة الأصلية. عند المجموع 100 أيضًا نصل إليها لأن الشرط يستخدم &lt;.')+`<div class="walkthrough"><strong>شرح الخطوة ${UI.flowStep+1} من 5</strong><p>${['نبدأ تنفيذ البرنامج.','نعيّن القائمة ونحسب مجموعها.','نختبر هل المجموع أقل من 100.','نختار Yes إذا تحقق الشرط، وإلا No، ثم نعرض الرسالة.','يلتقي المساران في النهاية.'][UI.flowStep]}</p>${button('flow-step','الخطوة التالية ←','','text-button')}</div>`:''}`;}
function validList(s){return /^\[\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*,\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)){3}\s*\]$/.test(String(s).trim());}
function flowAnswer(){return validList(v('q1.list'))&&v('q1.sum')==='sum(Ltest)'&&v('q1.condition')==='sm < 100'&&v('q1.branch')==='Yes';}
function typesQuestion(){const done=!!UI.checked['original-2'],ok=originalTypes.every((t,i)=>v('q2.'+i)===t);return `${code(originalTypesCode)}<div class="table-scroll"><table class="classification"><thead><tr><th>المتغيّر</th><th>اختر نوع البيانات</th>${done?'<th>المراجعة</th>':''}</tr></thead><tbody>${['a','b','c','d','e'].map((x,i)=>`<tr><th><code>${x}</code></th><td><div class="chips" dir="ltr">${['int','float','str','bool','list'].map(t=>button('classify',t,`data-index="${i}" data-type="${t}" aria-pressed="${v('q2.'+i)===t}" ${done?'disabled':''}`,v('q2.'+i)===t?'chip selected':'chip')).join('')}</div></td>${done?`<td class="${v('q2.'+i)===originalTypes[i]?'topic-correct':'topic-error'}">${v('q2.'+i)===originalTypes[i]?'✓ صحيح':'الصحيح: '+originalTypes[i]}</td>`:''}</tr>`).join('')}</tbody></table></div>${checkActions('original-2',originalTypes.every((t,i)=>v('q2.'+i)))}${done?feedback(ok,'القائمة list؛ تحويل input عبر int ينتج int؛ input وحدها str؛ العنصر الثالث True من النوع bool؛ والقسمة / تنتج float.') :''}`;}
function traceQuestion(){const done=!!UI.checked['original-3'],ok=traceRows.every((r,i)=>['i','x','y'].every(k=>String(v('q3.'+i+'.'+k))===String(r[k])))&&v('q3.z')==='35';return `<div class="trace-answer-grid">${code(loopCode)}<div class="table-scroll"><table><thead><tr><th>التكرار</th><th>i</th><th>x</th><th>y</th></tr></thead><tbody>${traceRows.map((r,i)=>`<tr><th>${i+1}</th>${['i','x','y'].map(k=>`<td>${input('q3.'+i+'.'+k,`${k} في التكرار ${i+1}`,v('q3.'+i+'.'+k),'number',done?'disabled':'')}${done?`<small class="answer-key">${r[k]}</small>`:''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div><label class="field-label" dir="ltr">z = ${input('q3.z','قيمة z النهائية',v('q3.z'),'number',done?'disabled':'')}</label>${checkActions('original-3',traceRows.every((r,i)=>['i','x','y'].every(k=>v('q3.'+i+'.'+k)!==''))&&v('q3.z')!=='')}${done?feedback(ok,'قيم i هي 5، 7، 9. نطرح i من x ونزيد y بمقدار 2. في النهاية x = 29 وy = 6، إذن z = 35.')+loopVisualizer():''}`;}
function completionQuestion(){const done=!!UI.checked['original-5'],earned=completion.reduce((s,[k,a,m])=>s+(String(v('q5.'+k)).trim()===a?m:0),0),blank=k=>input('q5.'+k,'أكمل '+k,v('q5.'+k),'text',`class="code-blank" dir="ltr" ${done?'disabled':''}`),word=v('q5.demo','Ali');return `<h3>أ. الأعداد الزوجية بين 4 و102 · 3 درجات</h3><p>يعرض البرنامج الأعداد الزوجية ابتداءً من 4 وحتى ما قبل 102.</p><div class="completion-code" dir="ltr">for v ${blank('in')} ${blank('range')}(${blank('start')}, ${blank('stop')}, ${blank('step')}):<br>    print(v)</div><h3>ب. إدخال كلمة وإضافتها إلى القائمة · 5 درجات</h3><p>إذا كان طول الكلمة أقل من 5 أحرف تُضاف إلى k، فيما عدا ذلك تُطبع الكلمة.</p><div class="completion-code" dir="ltr">k = []<br>txt = input("word: ")<br>if ${blank('len')}(${blank('txt')}) ${blank('op')} ${blank('limit')}:<br>    k.${blank('append')}(${blank('word')})<br>${blank('else')}:<br>    print(txt)</div>${checkActions('original-5',completion.every(([k])=>String(v('q5.'+k)).trim()))}${done?feedback(earned===8,`درجتك: ${earned} / 8 وفق توزيع الفراغات في المصدر. `+completion.filter(([k,a])=>String(v('q5.'+k)).trim()!==a).map(([k,a])=>esc(k)+': '+esc(a)).join('، '))+`<div class="sequence" dir="ltr">4 → 6 → 8 → … → 98 → 100</div>${code('for v in range(4, 102, 2):\n    print(v)\n\nk = []\ntxt = input("word: ")\nif len(txt) < 5:\n    k.append(txt)\nelse:\n    print(txt)')}<label class="field-label">جرّب كلمة${input('q5.demo','جرّب كلمة',word,'text','maxlength="40"')}</label><div class="function-output" role="status">${Array.from(word).length<5?'تُضاف إلى القائمة k':'تُطبع الكلمة'}: <bdi>${esc(word)}</bdi></div>`:''}`;}
function errorQuestion(e,i){const done=!!UI.checked[e.id],t=v(e.id),ok=t===e.bad;return `<div class="error-exercise"><h3>المثال ${i+1} · درجتان</h3>${code(e.code)}<p>حدّد العبارة أو الرمز المسبّب للخطأ.</p><div class="chips" dir="ltr">${e.tokens.map(token=>button('error-token',esc(token),`data-id="${e.id}" data-token="${esc(token)}" aria-pressed="${t===token}" ${done?'disabled':''}`,t===token?'chip selected':'chip')).join('')}</div><label class="field-label">اقترح بديلًا صحيحًا (للتعلّم، لا يدخل في الدرجة)${input(e.id+'.replacement','اقترح بديلًا صحيحًا',v(e.id+'.replacement'),'text',`dir="ltr" ${done?'disabled':''}`)}</label>${checkActions(e.id,!!t)}${done?feedback(ok,esc(e.why)+`<br>موضع الخطأ: <bdi>${esc(e.bad)}</bdi>. البديل المقترح: <bdi>${esc(e.replacement)}</bdi>.`)+code(e.fix):''}</div>`;}
function examView(){return guidedExamWorkspace();}
function partNavigator(kind,items,index){return `<div class="part-navigation"><div><span class="ed-label">${kind==='output'?'توقّع المخرجات':'مختبر تصحيح الأخطاء'}</span><span>الجزء ${index+1} من ${items.length}</span></div><div role="group" aria-label="اختر جزء السؤال">${items.map((x,i)=>{const done=!!UI.checked[x.id],ok=done&&(kind==='output'?correct(x,UI.answers[x.id]):v(x.id)===x.bad);return button('exam-part',`${i+1}${done?(ok?' ✓':' ↻'):''}`,`data-kind="${kind}" data-index="${i}" aria-pressed="${i===index}"`,i===index?'active':done&&ok?'complete':'');}).join('')}</div></div>`;}
function partActions(kind,index,count){return `<div class="part-actions">${button('exam-part','الجزء السابق',`data-kind="${kind}" data-index="${Math.max(0,index-1)}" ${index===0?'disabled':''}`,'button secondary')}${index<count-1?button('exam-part','الجزء التالي ←',`data-kind="${kind}" data-index="${index+1}"`):'<span>وصلت إلى آخر جزء في هذا السؤال.</span>'}</div>`;}
function debuggingCode(e){const id=clips.push(e.code)-1,chosen=v(e.id),done=!!UI.checked[e.id],tokens=[...e.tokens].sort((a,b)=>b.length-a.length),pattern=new RegExp('('+tokens.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');return `<div class="code-window ed-code debug-code" dir="ltr"><div class="code-toolbar"><small>PYTHON / SELECT THE ISSUE</small><button class="copy-code" data-act="copy" data-id="${id}" aria-label="نسخ كود بايثون">نسخ ⧉</button></div><pre><code>${e.code.split('\n').map((line,i)=>`<span class="code-line"><span class="line-number" aria-hidden="true">${i+1}</span>${line.split(pattern).filter(Boolean).map(t=>e.tokens.includes(t)?`<button data-act="error-token" data-id="${e.id}" data-token="${esc(t)}" aria-label="اختر الرمز ${esc(t)}" aria-pressed="${chosen===t}" class="debug-token ${chosen===t?'chosen':''} ${done&&t===e.bad?'actual-error':''}" ${done?'disabled':''}>${esc(t)}</button>`:syntax(t)).join('')}</span>`).join('')}</code></pre></div>`;}
function debuggingWorkspace(e,i){const done=!!UI.checked[e.id],ok=v(e.id)===e.bad;return `<div class="error-exercise"><div class="debugging-prompt"><h3>المثال ${i+1} · درجتان</h3><p>اضغط على العبارة أو الرمز المسبّب للخطأ داخل الكود. تقدر تستخدم Tab ثم Enter.</p></div>${debuggingCode(e)}<div class="debug-selection" role="status">${v(e.id)?'حدّدت: <bdi>'+esc(v(e.id))+'</bdi>':'اختر موضع الخطأ، ثم تحقّق من اختيارك.'}</div><label class="field-label">اقترح بديلًا صحيحًا (للتعلّم، لا يدخل في الدرجة)${input(e.id+'.replacement','اقترح بديلًا صحيحًا',v(e.id+'.replacement'),'text',`dir="ltr" ${done?'disabled':''}`)}</label>${checkActions(e.id,!!v(e.id))}${done?feedback(ok,esc(e.why)+`<br>موضع الخطأ: <bdi>${esc(e.bad)}</bdi>. البديل المقترح: <bdi>${esc(e.replacement)}</bdi>.`)+`<div class="debug-correction"><span class="ed-label">أحد التصحيحات الصحيحة</span>${code(e.fix)}</div>`:''}</div>`;}
function guidedExamWorkspace(){const g=originalGroups[UI.exam],oi=UI.outputPart||0,ei=UI.errorPart||0;let workspace;if(UI.exam===0)workspace=flowQuestion();else if(UI.exam===1)workspace=typesQuestion();else if(UI.exam===2)workspace=traceQuestion();else if(UI.exam===3)workspace=partNavigator('output',originalOutputs,oi)+question(originalOutputs[oi]).replace('class="practice-question"','class="practice-question output-question"')+partActions('output',oi,originalOutputs.length);else if(UI.exam===4)workspace=completionQuestion();else workspace=partNavigator('error',errorExamples,ei)+debuggingWorkspace(errorExamples[ei],ei)+partActions('error',ei,errorExamples.length);const tried=new Set(P.practice.filter(a=>a.questionId.startsWith('original-')).map(a=>a.questionId.split('-')[1])).size;return `<div class="container page-content">${pageHeading('المرحلة 02 / مساحة للتفكير','حل الامتحان السابق','أربعة أسئلة أصلية. حلّ بنفسك، ثم راجع خطواتك.')}<div class="source-note"><span>40 درجة <b>·</b> جرّبت ${tried} من 6 أسئلة رئيسية</span>${button('source-dialog','عرض المصدر ↗','','text-button')}</div><div class="exam-tabs" role="group" aria-label="اختر سؤالًا">${originalGroups.map((x,i)=>`<button data-act="exam-tab" data-index="${i}" class="${UI.exam===i?'selected':''}" aria-pressed="${UI.exam===i}"><span>0${i+1}</span>${x.title}<small>${x.marks} درجات</small></button>`).join('')}</div><div class="original-layout"><aside class="question-instructions panel"><span class="eyebrow">السؤال ${UI.exam+1} / 6</span><h2>${g.title}</h2><span class="pill">${g.marks} درجات</span><p>${esc(g.statement)}</p>${tip('النص والدرجات من المصدر الأصلي. التوضيح يظهر بعد إرسال إجابتك؛ ويمكنك إعادة المحاولة.')}</aside><section class="panel activity-panel question-specific question-kind-${UI.exam}" aria-label="مساحة حل السؤال ${UI.exam+1}">${workspace}</section></div><div class="page-bottom-actions">${button('exam-prev','السؤال السابق',UI.exam===0?'disabled':'','button secondary')}${UI.exam<5?button('exam-next','السؤال التالي ←'):link('/mock-exam/','انتقل للاختبار التجريبي','button')}</div></div>`;}
function questionMapButtons(){if(!P.draft)return '';const d=P.draft;return `<div class="question-numbers">${draftQuestions().map((q,i)=>`<button data-act="mock-index" data-index="${i}" class="${d.answers[q.id]?'answered':''} ${i===d.index?'current':''}" ${i===d.index?'aria-current="step"':''} aria-label="السؤال ${i+1}${d.answers[q.id]?'، مجاب':''}${d.flags.includes(q.id)?'، للمراجعة':''}">${i+1}${d.flags.includes(q.id)?'<small aria-hidden="true">⚑</small>':''}</button>`).join('')}</div>`;}
function assessmentChrome(){const active=!!(path.startsWith('/mock-exam')&&P.draft);$('#site').classList.toggle('active-assessment',active);let label=$('#assessment-nav-label'),exit=$('#assessment-exit');if(!label){label=document.createElement('span');label.id='assessment-nav-label';label.className='assessment-nav-label';$('#navigation').insertBefore(label,$('#nav-start'));exit=document.createElement('a');exit.id='assessment-exit';exit.href='#/';exit.className='assessment-exit';exit.textContent='حفظ وخروج ↗';$('#navigation').insertBefore(exit,$('#menu-toggle'));}label.hidden=!active;exit.hidden=!active;$('#nav-start').hidden=active;$('#menu').hidden=active;$('#menu-toggle').hidden=active;if(active){const d=P.draft,n=draftQuestions().filter(q=>isAnswered(q,d.answers[q.id])).length;label.textContent=`اختبار تدريبي · ${n}/${d.questionIds.length} إجابات محفوظة`;}}
function recommendationPath(topic,a){if(topic==='loops')return '/learn/loops/?focus=loops';const first=attemptQuestions(a).find(q=>q.topic===topic&&!correct(q,a.answers[q.id])),fn={'mock-11':'abs','mock-12':'len','mock-13':'pop','mock-14':'sum','mock-15':'range','mock-16':'sorted','mock-19':'max','mock-20':'int'}[first?.id];return '/learn/'+lessonFor[topic]+'/'+(fn?'?function='+fn:'');}
function recommendationReason(topic,a){const bad=attemptQuestions(a).filter(q=>q.topic===topic&&!correct(q,a.answers[q.id])),q=bad[0],specific={'mock-1':'ابدأ بالفرق بين العدد الصحيح والنص.','mock-2':'راجع لماذا تعيد input() نصًا.','mock-3':'راجع نوع نتيجة القسمة /.','mock-4':'راجع فهرسة القائمة والقيم المنطقية.','mock-8':'راجع التقريب نحو الأسفل في //.','mock-9':'راجع معنى باقي القسمة %.','mock-11':'راجع القيمة المطلقة بعد الطرح.','mock-12':'راجع عدّ أحرف النص بـ len().','mock-13':'راجع الفرق بين فهرس العنصر وقيمته في pop().','mock-14':'راجع جمع عناصر القائمة.','mock-15':'تتبّع كيف تتغيّر قيمة المجموع داخل for.','mock-16':'راجع أن sorted() تعيد قائمة جديدة.','mock-17':'نفّذ التقريب قبل القسمة الأرضية.','mock-19':'راجع حساسية أسماء الدوال لحالة الأحرف.','mock-20':'حوّل النص إلى عدد قبل الجمع.'};return {count:bad.length,text:specific[q?.id]||({flowcharts:'راجع أشكال المخطط والشرط الذي يحدّد المسار.',conditions:'اختبر المساواة عند حدّ الشرط، وحدّد الفرع المنفّذ.',functions:'نفّذ مثال الدالة ولاحظ أثرها في القيمة أو القائمة.',errors:'حدّد سبب الخطأ قبل اختيار التصحيح.'}[topic]||'ارجع للفكرة وجرّب مثالًا قصيرًا.')};}
function reviewDetails(a,qs){const wrong=qs.filter(q=>!correct(q,a.answers[q.id])),filter=UI.reviewFilter||'wrong',shown=filter==='all'?qs:wrong;return `<section class="results-review"><div class="review-filter" role="group" aria-label="فلتر مراجعة الإجابات">${button('review-filter',`غير الصحيحة (${wrong.length})`,`data-filter="wrong" aria-pressed="${filter==='wrong'}"`,filter==='wrong'?'chip selected':'chip')}${button('review-filter',`كل الإجابات (${qs.length})`,`data-filter="all" aria-pressed="${filter==='all'}"`,filter==='all'?'chip selected':'chip')}</div>${shown.map((q,i)=>{const ok=correct(q,a.answers[q.id]);return `<details class="review-detail ${ok?'correct':'needs-review'}" id="review-${q.id}" ${i===0?'open':''}><summary><span>السؤال ${qs.indexOf(q)+1} / ${topicLabels[q.topic]}</span><strong>${ok?'✓ صحيح':a.answers[q.id]?'تحتاج مراجعة':'بدون إجابة'}</strong><span aria-hidden="true">+</span></summary><div><h3>${esc(q.prompt)}</h3>${q.code?code(q.code):''}<div class="answer-comparison"><p><span>إجابتك</span><bdi>${esc(a.answers[q.id]||'لم تجب')}</bdi></p><p><span>الإجابة الصحيحة</span><bdi>${esc(q.answer)}</bdi></p></div><p>${esc(q.explanation)}</p>${ok?'':link(recommendationPath(q.topic,a),'راجع الفكرة')}</div></details>`;}).join('')}${!shown.length?'<div class="no-review-errors"><h3>كل الإجابات صحيحة.</h3><p>يمكنك فتح «كل الإجابات» لمراجعة الحلول.</p></div>':''}</section>`;}
function performanceStory(){const a=selectedAttempt();if(!a)return `<div class="container page-content empty-state"><span class="large-icon" aria-hidden="true">◎</span><h1>نتيجتك تبدأ بمحاولة.</h1><p>لم تُكمل اختبارًا بعد. ابدأ التدريب، ثم ارجع هنا لتشوف فهمك حسب الموضوع وخطوتك القادمة.</p><div class="actions centered">${link('/mock-exam/','اختبر مستواك','button')}${link('/learn/','راجع الأساسيات','button secondary')}</div></div>`;const qs=attemptQuestions(a),r=score(qs,a.answers),weak=weakTopics(a),strengths=Object.entries(r.topics).filter(([,t])=>t.earned===t.total),same=b=>b.questionIds.length===a.questionIds.length&&b.questionIds.every(id=>a.questionIds.includes(id)),prior=P.attempts.slice(0,P.attempts.indexOf(a)).reverse().find(same),previous=prior?score(attemptQuestions(prior),prior.answers).percent:null;return `<div class="container page-content performance-story"><div class="section-heading"><div class="page-heading"><span class="eyebrow">النتيجة ليست نهاية الرحلة</span><h1>نتيجتك في الاختبار التجريبي</h1><p>${qs.length===22?'اختبار شامل · 40 درجة':'إعادة مركّزة · '+r.total+' درجة'} · ${new Date(a.at).toLocaleDateString('ar-BH',{timeZone:'Asia/Bahrain'})}</p></div><label class="attempt-select">محاولاتك<select data-bind="attempt" aria-label="محاولاتك">${P.attempts.map((b,i)=>{const s=score(attemptQuestions(b),b.answers);return `<option value="${esc(b.id)}" ${b.id===a.id?'selected':''}>المحاولة ${i+1} · ${s.earned}/${s.total}</option>`;}).join('')}</select></label></div><section class="result-hero panel"><div class="score-ring" style="--score:${r.percent}" role="img" aria-label="${r.percent} بالمئة"><div><strong>${r.earned}<small>/${r.total}</small></strong><span>${r.percent}%</span></div></div><div class="result-message"><span class="eyebrow">نتيجتك الفعلية، من إجاباتك.</span><h2>${readiness(r.percent)}</h2><p>${weak.length?'كل خطأ يحدّد لك فكرة تستحق المراجعة. ابدأ بالخطوة المقترحة أدناه، ثم جرّب الإعادة المركّزة.':'أتقنت هذه المحاولة. حافظ على جاهزيتك بتطبيق ما فهمته على الامتحان الأصلي.'}</p><div class="result-counts"><span><b>${r.correct}</b>صحيحة</span><span><b>${r.incorrect}</b>غير صحيحة</span><span><b>${r.unanswered}</b>بدون إجابة</span></div>${previous!==null?`<span class="improvement">مقارنة بمحاولة مماثلة: ${r.percent-previous>0?'+':''}${r.percent-previous} نقطة مئوية</span>`:''}</div></section>${strengths.length?`<div class="strengths-line"><span>نقاط قوة مؤكدة:</span>${strengths.slice(0,3).map(([t])=>`<strong>✓ ${topicLabels[t]}</strong>`).join('')}${strengths.length>3?'<small>وغيرها في التفاصيل</small>':''}</div>`:''}<section class="revision-path"><div class="revision-path-title"><span class="eyebrow">خطة مبنية على إجاباتك</span><h2>${weak.length?'خطوتك القادمة، بوضوح.':'جاهز للتطبيق من جديد.'}</h2></div>${weak.length?weak.map(([t,v],i)=>{const reason=recommendationReason(t,a);return `<article class="revision-action ${i===0?'priority':''}"><span class="revision-order">0${i+1}</span><div><small>${i===0?'ابدأ هنا':'ثم راجع'} · ${v.earned}/${v.total} درجات</small><h3>${topicLabels[t]}</h3><p>${reason.text}</p><span>${reason.count} أسئلة غير صحيحة أو بدون إجابة.</span></div>${link(recommendationPath(t,a),t==='loops'?'راجع درس التكرار':'راجع الفكرة',i===0?'button':'ed-text-link')}</article>`;}).join(''):`<div class="revision-perfect"><p>كل إجاباتك صحيحة. طبّق على الأسئلة الأصلية للحفاظ على فهمك.</p>${link('/exam/','حل الامتحان السابق','button')}</div>`}${weak.length?`<div class="revision-retake"><p>بعد المراجعة، اختبر الموضوعات نفسها من بنك التدريب.</p>${button('targeted-dialog','إعادة مركّزة على نقاط الضعف ↺')}</div>`:''}</section><details class="performance-details" id="performance-details"><summary><span><strong>تفاصيل أدائك حسب الموضوع</strong><small>${Object.keys(r.topics).length} موضوعات · درجات فعلية</small></span><span aria-hidden="true">+</span></summary><div class="mastery-list">${Object.entries(r.topics).map(([t,v])=>`<div><div class="progress-label"><span>${topicLabels[t]}</span><bdi>${v.earned} / ${v.total}</bdi></div>${progress(v.earned/v.total*100,topicLabels[t])}</div>`).join('')}</div></details><div class="actions result-review-actions">${button('review-results',UI.review?'إخفاء التفاصيل':'راجع إجاباتك والحلول','','button secondary')}${link('/mock-exam/','اختبار جديد')}</div>${UI.review?reviewDetails(a,qs):''}<p class="results-note">هذه قراءة تدريبية وليست تقديرًا رسميًا. الإعادة المركّزة تستخدم أسئلة من نفس بنك التدريب.</p></div>`;}
function refreshDecisionWorkspace(){const yes=compare(UI.sm,UI.comparison),header=$('.range-header');if(!header)return;$('output',header).textContent=UI.sm;const flow=$('.live-flow'),branch=UI.comparison+'|'+yes;if(flow){if(flow.dataset.branch!==branch){flow.innerHTML=decisionCanvas(UI.sm,UI.comparison);flow.dataset.branch=branch;}else $('svg',flow)?.setAttribute('aria-label',UI.sm+' '+UI.comparison+' 100: '+(yes?'True، مسار Yes':'False، مسار No'));}const status=$('#decision-status');if(status)status.innerHTML=`<div><strong dir="ltr">${UI.sm} ${esc(UI.comparison)} 100 → ${yes?'True':'False'}</strong><p>${UI.sm===100&&UI.comparison==='<'?'100 ليست أصغر من 100، ولذلك نتبع مسار No.':'الشرط '+(yes?'متحقق، فننفّذ if.':'غير متحقق، فننفّذ else.')}</p></div>`;$$('[data-act="set-sum"]').forEach(b=>{const active=Number(b.dataset.value)===UI.sm;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});$$('#condition-code .code-line').forEach((line,i)=>{const active=i===(yes?1:3);line.classList.toggle('highlighted',active);if(active)line.setAttribute('aria-current','step');else line.removeAttribute('aria-current');});}
function applyRouteFocus(){if(!UI.focusRequested)return;const target=UI.focusRequested;UI.focusRequested='';requestAnimationFrame(()=>{if(path!==target)return;const lab=$('#loop-lab');if(lab){lab.open=true;lab.scrollIntoView({behavior:'instant',block:'start'});$('summary',lab)?.focus({preventScroll:true});}});}
// 08. EXAMINATION ENGINE — answered state and flags persist after every change.
function draftQuestions(){return P.draft?P.draft.questionIds.map(id=>mockQuestions.find(q=>q.id===id)).filter(Boolean):mockQuestions;}
function startExam(ids=mockQuestions.map(q=>q.id)){P.draft={answers:{},flags:[],index:0,questionIds:ids,startedAt:new Date().toISOString()};save();navigate('/mock-exam/');}
function examInstructions(){return `<section class="px-exam-guidance" id="ux-exam-instructions" aria-labelledby="exam-guidance-title">
 <div class="px-guidance-heading"><span class="px-guidance-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/></svg></span><div><h2 id="exam-guidance-title">تعليمات الاختبار</h2><p>أربع نقاط قبل أن تبدأ.</p></div></div>
 <ol class="px-guidance-grid">
  <li><span aria-hidden="true">1</span><div><h3>راجع قبل التسليم</h3><p>يمكنك تعديل إجاباتك والتنقّل وتعليم الأسئلة للمراجعة.</p></div></li>
  <li><span aria-hidden="true">2</span><div><h3>الحلول بعد التسليم</h3><p>تظهر الإجابات الصحيحة بعد تأكيد تسليم المحاولة فقط.</p></div></li>
  <li><span aria-hidden="true">3</span><div><h3>حفظ على هذا الجهاز</h3><p class="px-guidance-save">تُحفظ إجاباتك في هذا المتصفح لتعود وتكملها.</p></div></li>
  <li><span aria-hidden="true">4</span><div><h3>خذ وقتك</h3><p>الوقت المقترح <bdi dir="ltr">25–35</bdi> دقيقة، دون مؤقّت إلزامي.</p></div></li>
 </ol><p class="px-guidance-footnote">تدريب للمراجعة، وليس امتحانًا رسميًا محميًا.</p>
</section>`;}

function mockView(){if(!P.draft)return `<div class="container page-content"><div class="mock-intro"><span class="large-icon" aria-hidden="true">◎</span><span class="eyebrow">المرحلة 03 / اختبر جاهزيتك</span><h1>جاهز للتحدّي؟</h1><p>خذ نفسًا، وطبّق اللي تعلّمته.<br>اختبار واحد يعطيك صورة أوضح عن مستواك.</p><div class="mock-facts"><div><b>20 سؤالًا</b><span>تغطي أفكار المراجعة</span></div><div><b>40 درجة</b><span>درجتان لكل سؤال</span></div><div><b>25–35 دقيقة</b><span>وقت مقترح، دون حد إلزامي</span></div></div><div class="panel intro-details"><h3>قبل ما تبدأ</h3><ul><li>هذه أسئلة تدريبية جديدة، وليست امتحانًا رسميًا أو أسئلة الامتحان السابق.</li><li>يمكنك التنقّل وتغيير الإجابات ووضع علامة للمراجعة.</li><li>لن تظهر الحلول في الواجهة إلا بعد التسليم.</li><li>تُحفظ الإجابات تلقائيًا على هذا المتصفح؛ ارجع وأكمل في أي وقت.</li><li>الملف محلي؛ يمكن الاطلاع على مفاتيح الإجابة في مصدره، ولا يصلح كاختبار محمي.</li></ul>${button('start-exam','ابدأ الاختبار التجريبي ↖')}</div><div class="chips centered">${['أنواع البيانات','الخرائط التدفقية','العمليات والشروط','الدوال','توقّع المخرجات','الأخطاء'].map(t=>`<span class="pill">${t}</span>`).join('')}</div></div></div>`;const d=P.draft,qs=draftQuestions(),q=qs[d.index],answered=qs.filter(x=>isAnswered(x,d.answers[x.id])).length;return `<div class="container page-content"><div class="assessment-heading"><div><span class="eyebrow">${qs.length===22?'الاختبار التجريبي النهائي':'إعادة مركّزة على نقاط الضعف'}</span><h1>اختبار جاهزيتك</h1></div>${button('restart-exam-dialog','↺ بدء اختبار جديد','','text-button')}</div><div class="exam-progress-row"><span>السؤال ${d.index+1} من ${qs.length}</span>${progress(answered/qs.length*100,'تقدّم الاختبار')}<span>${answered} إجابات محفوظة</span></div><div class="assessment-mobile-actions">${button("mock-map-dialog","خريطة الأسئلة","","button secondary")}${button("submit-dialog","مراجعة وتسليم")}</div><div class="assessment-layout"><aside class="panel question-navigator"><h3>خريطة الأسئلة</h3><div class="question-numbers">${qs.map((x,i)=>`<button data-act="mock-index" data-index="${i}" class="${d.answers[x.id]?'answered':''} ${i===d.index?'current':''}" ${i===d.index?'aria-current="step"':''} aria-label="السؤال ${i+1}${d.answers[x.id]?'، مجاب':''}${d.flags.includes(x.id)?'، للمراجعة':''}">${i+1}${d.flags.includes(x.id)?'<small aria-hidden="true">⚑</small>':''}</button>`).join('')}</div><div class="nav-legend"><span>● تمت الإجابة</span><span>⚑ للمراجعة</span></div><p>${qs.length-answered} أسئلة بدون إجابة</p>${button('submit-dialog','تسليم الاختبار ✓')}<small>إجاباتك محفوظة تلقائيًا</small></aside><section class="panel assessment-question"><div class="question-meta"><span class="pill">${topicLabels[q.topic]}</span><span>${q.marks} درجات</span>${button('flag',d.flags.includes(q.id)?'⚑ للمراجعة':'⚐ علّم للمراجعة',`aria-pressed="${d.flags.includes(q.id)}"`,d.flags.includes(q.id)?'text-button flag-button flagged':'text-button flag-button')}</div><h2>${esc(q.prompt)}</h2>${q.code?code(q.code):''}<div class="answer-options" role="group" aria-label="اختر إجابتك">${q.options.map((o,i)=>`<button class="answer-option ${d.answers[q.id]===o?'selected':''}" data-act="mock-answer" data-option="${esc(o)}" aria-pressed="${d.answers[q.id]===o}"><span class="option-number">${String.fromCharCode(65+i)}</span><bdi>${esc(o)}</bdi></button>`).join('')}</div><div class="page-bottom-actions">${button('mock-prev','→ السابق',d.index===0?'disabled':'','button secondary')}${d.index<qs.length-1?button('mock-next','التالي ←'):button('submit-dialog','مراجعة وتسليم ✓')}</div></section></div></div>`;}
function submitDialog(){const d=P.draft;if(!d)return;const qs=draftQuestions(),answered=qs.filter(q=>d.answers[q.id]?.trim()).length;dialog('جاهز لتسليم الاختبار؟','بعد التسليم تظهر النتيجة والحلول، وتُحفظ هذه المحاولة.',`<div class="submission-counts"><div><strong>${answered}</strong>مُجاب</div><div><strong>${qs.length-answered}</strong>بدون إجابة</div><div><strong>${d.flags.length}</strong>للمراجعة</div></div>${answered<qs.length?tip('الأسئلة غير المجاب عنها تحصل على صفر.'):''}<div class="actions">${button('confirm-submit','تأكيد التسليم')}${button('close-dialog','أرجع أراجع','','button secondary')}</div>`);}
function submitExam(){if(!P.draft)return;const d=P.draft;P.attempts.push({id:globalThis.crypto?.randomUUID?.()||'attempt-'+Date.now()+'-'+P.attempts.length,at:new Date().toISOString(),answers:{...d.answers},questionIds:[...d.questionIds]});P.draft=null;UI.attemptId='';UI.review=false;save();closeDialog();navigate('/results/');}
// 09. SCORING — exact, deterministic and shared by results and recommendations.
function normalize(s){return String(s??'').replace(/\r\n/g,'\n').trim().split('\n').map(l=>l.trimEnd()).join('\n');}
function correct(q,a){return normalize(a)===normalize(q.answer);}
function score(qs,answers){let earned=0,correctCount=0,unanswered=0;const topics={};for(const q of qs){const ok=correct(q,answers[q.id]??'');if(ok){earned+=q.marks;correctCount++;}if(!String(answers[q.id]??'').trim())unanswered++;const t=topics[q.topic]??{earned:0,total:0};t.total+=q.marks;if(ok)t.earned+=q.marks;topics[q.topic]=t;}const total=qs.reduce((s,q)=>s+q.marks,0);return {earned,total,correct:correctCount,incorrect:qs.length-correctCount-unanswered,unanswered,percent:total?Math.round(earned/total*100):0,topics};}
function attemptQuestions(a){return mockQuestions.filter(q=>a.questionIds.includes(q.id));}
function readiness(p){return p>=90?'ممتاز — جاهز للمراجعة الأخيرة':p>=75?'جيد جدًا — راجع الأخطاء البسيطة':p>=60?'جيد — راجع بعض الأفكار':'ركّز على الأساسيات وحاول مرة ثانية';}
// 10. RESULTS & RECOMMENDATIONS — always based on real answers.
function selectedAttempt(){return P.attempts.find(a=>a.id===UI.attemptId)||P.attempts.at(-1);}
function weakTopics(a){const r=score(attemptQuestions(a),a.answers);return Object.entries(r.topics).filter(([,t])=>t.earned<t.total).sort((a,b)=>a[1].earned/a[1].total-b[1].earned/b[1].total);}
function resultsView(){return performanceStory();}
// 11. MOTION & SCROLL INTERACTIONS — content remains visible if animation is unavailable.
let observer=null,scrollFrame=0;const revealed=new Set();
function installReveals(){if(observer)observer.disconnect();if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){revealed.add(e.target.dataset.revealKey);e.target.classList.add('reveal-ready');observer.unobserve(e.target);}});},{threshold:.07});$$('.reveal').forEach((e,i)=>{e.dataset.revealKey=path+':'+i;if(!revealed.has(e.dataset.revealKey))observer.observe(e);});updateScroll();}
function updateScroll(){cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(()=>{$('#navigation').classList.toggle('compact',scrollY>55);const section=$('#promise');if(!section)return;const words=$$('.promise-words>span',section),r=section.getBoundingClientRect(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,n=reduced?words.length:Math.ceil(Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height*.18)))*words.length);words.forEach((word,i)=>word.classList.toggle('lit',i<n));});}
addEventListener('scroll',updateScroll,{passive:true});addEventListener('resize',updateScroll);
document.addEventListener('pointermove',e=>{const hero=e.target.closest?.('.film-hero');if(!hero||e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce), (max-width: 900px)').matches)return;const r=hero.getBoundingClientRect();hero.style.setProperty('--depth-x',((e.clientX-r.left)/r.width-.5)*-7+'px');hero.style.setProperty('--depth-y',((e.clientY-r.top)/r.height-.5)*-5+'px');},{passive:true});
// 12. ACCESSIBILITY UTILITIES
let focusBeforeDialog=null,toastTimer=0;
function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3500);}
function dialog(title,description,body){focusBeforeDialog=document.activeElement;const d=$('#dialog');d.innerHTML=`<button class="modal-close" data-act="close-dialog" aria-label="إغلاق">×</button><h2 id="dialog-title">${esc(title)}</h2><p>${esc(description)}</p>${body}`;if(!d.open)d.showModal();}
function closeDialog(){const d=$('#dialog');if(d.open)d.close();if(focusBeforeDialog?.isConnected)focusBeforeDialog.focus({preventScroll:true});}
let clipboardSequence=0;
async function copyCode(index){const operation=++clipboardSequence,text=clips[index];if(typeof text!=='string')return;window.dispatchEvent(new CustomEvent('tgn:copy-start',{detail:{index,operation}}));try{await navigator.clipboard.writeText(text);toast('تم نسخ الكود.');}catch{const t=document.createElement('textarea');t.value=text;t.setAttribute('aria-label','كود للنسخ');t.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();toast(ok?'تم نسخ الكود.':'تعذّر النسخ التلقائي؛ يمكنك تحديد الكود ونسخه يدويًا.');}finally{window.dispatchEvent(new CustomEvent('tgn:copy-done',{detail:{index,operation}}));}}
function openAsset(key){if(key.endsWith(".pdf")){openDigitalBooklet();return;}if(ASSETS[key]&&!ASSETS[key].startsWith("data:")){window.open(ASSETS[key],"_blank","noopener");return;}const data=ASSETS[key];if(!data)return;try{const [header,encoded]=data.split(','),bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:header.match(/data:(.*?);/)?.[1]||'application/pdf'}));window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),60000);}catch{toast('تعذّر فتح المرجع في هذا المتصفح.');}}
$('#dialog').addEventListener('click',e=>{const d=$('#dialog');if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen)closeMenu(true);});
document.addEventListener('click',e=>{const a=e.target.closest?.('a');if(a){const href=a.getAttribute('href')||'';if(href.startsWith('#')&&!href.startsWith('#/')){const target=document.getElementById(href.slice(1));if(target){e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});if(href==='#main')target.focus({preventScroll:true});return;}}if(href.startsWith('/references/')){e.preventDefault();openAsset(href);return;}}
const b=e.target.closest?.('[data-act]');if(!b||b.disabled)return;const act=b.dataset.act;
switch(act){
case 'journey-stage':UI.stage=Number(b.dataset.index);break;
case 'loop-jump':stopLoop();UI.step=Math.max(0,Math.min(loopStates.length-1,Number(b.dataset.index)));break;
case 'exam-part':if(b.dataset.kind==='output')UI.outputPart=Number(b.dataset.index);else UI.errorPart=Number(b.dataset.index);break;
case 'review-filter':UI.reviewFilter=b.dataset.filter;break;
case 'mock-map-dialog':dialog('خريطة الأسئلة','انتقل إلى سؤال. اللون الأخضر يعني أنه مُجاب، والعلم يعني أنه للمراجعة.',questionMapButtons());return;
case 'copy':copyCode(Number(b.dataset.id));return;
case 'select-type':UI.types=Number(b.dataset.index);break;
case 'mini-type':UI.miniType=b.dataset.type;record('type-mini-'+UI.typeQuiz,UI.miniType,UI.miniType===typeExamples[UI.typeQuiz].type);break;
case 'next-type':UI.typeQuiz=(UI.typeQuiz+1)%typeExamples.length;UI.miniType='';break;
case 'preview-op':case 'set-operator':UI.operator=b.dataset.op;break;
case 'all-lessons':UI.filter='all';break;
case 'select-shape':UI.shape=b.dataset.id;break;
case 'select-block':UI.block=b.dataset.block;break;
case 'place-block':if(UI.block){UI.slots[Number(b.dataset.slot)]=UI.block;UI.block='';UI.builderChecked=false;}else toast('اختر كتلة أولًا، ثم اضغط على الخانة.');break;
case 'check-builder':UI.builderChecked=true;record('flow-builder',JSON.stringify(UI.slots),UI.slots.every((x,i)=>x===blocks[i][0]));break;
case 'reset-builder':UI.slots=['','','','',''];UI.block='';UI.builderChecked=false;break;
case 'set-sum':UI.sm=Number(b.dataset.value);break;
case 'comparison':UI.comparison=b.dataset.op;break;
case 'select-function':stopLoop();UI.function=Number(b.dataset.index);UI.ran=false;break;
case 'run-function':UI.ran=true;if(isRangeLesson())UI.values['range.example.done']='1';break;
case 'range-value':case 'range-next-value':case 'range-prev-value':{if(!isRangeLesson())return;const current=Math.max(0,Math.min(2,Number(v('range.value.index','0'))||0)),next=b.dataset.act==='range-value'?Number(b.dataset.index):current+(b.dataset.act==='range-next-value'?1:-1);UI.values['range.value.index']=String(Math.max(0,Math.min(2,next)));if(UI.values['range.value.index']==='2')UI.values['range.values.done']='1';break;}
case 'loop-prev':stopLoop();UI.step=Math.max(0,UI.step-1);break;
case 'loop-next':stopLoop();UI.step=Math.min(loopStates.length-1,UI.step+1);break;
case 'loop-reset':stopLoop();UI.step=0;break;
case 'loop-play':if(UI.playing){stopLoop();}else{if(UI.step===loopStates.length-1)UI.step=0;UI.playing=true;timer=setInterval(()=>{if(UI.step<loopStates.length-1)UI.step++;if(UI.step===loopStates.length-1)stopLoop();render(true);},1500);}break;
case 'answer':UI.answers[b.dataset.qid]=b.dataset.option;break;
case 'check-question':{const q=findQuestion(b.dataset.qid);if(!q)return;UI.checked[q.id]=true;record(q.id,UI.answers[q.id]||'',correct(q,UI.answers[q.id]));break;}
case 'retry-question':delete UI.checked[b.dataset.qid];delete UI.answers[b.dataset.qid];break;
case 'complete-lesson':{const id=b.dataset.id,q=lessonChecks[id];if(!UI.checked[q.id]||!correct(q,UI.answers[q.id]))return;const previous=getLearningProgress(),newCompletion=!P.completed.includes(id);if(newCompletion)P.completed.push(id);P.currentLesson=lessons[lessons.findIndex(l=>l.id===id)+1]?.id||id;save();if(newCompletion)queueMicrotask(()=>window.dispatchEvent(new CustomEvent('tgn:lesson-completed',{detail:{id,previous,current:getLearningProgress(),saved:persistenceSnapshot().state==='saved'}})));break;}
case 'exam-tab':stopLoop();UI.exam=Number(b.dataset.index);break;
case 'exam-prev':stopLoop();UI.exam=Math.max(0,UI.exam-1);break;
case 'exam-next':stopLoop();UI.exam=Math.min(3,UI.exam+1);break;
case 'classify':UI.values['q2.'+b.dataset.index]=b.dataset.type;break;
case 'error-token':UI.values[b.dataset.id]=b.dataset.token;break;
case 'flow-step':UI.flowStep=(UI.flowStep+1)%5;break;
case 'retry-original':delete UI.checked[b.dataset.group];break;
case 'check-original':{const g=b.dataset.group;let ok=false;if(g==='original-1')ok=flowAnswer();else if(g==='original-2')ok=originalTypes.every((t,i)=>v('q2.'+i)===t);else if(g==='original-3')ok=traceRows.every((r,i)=>['i','x','y'].every(k=>String(v('q3.'+i+'.'+k))===String(r[k])))&&v('q3.z')==='35';else if(g==='original-5')ok=completion.every(([k,a])=>String(v('q5.'+k)).trim()===a);else{const err=errorExamples.find(x=>x.id===g);ok=!!err&&v(g)===err.bad;}UI.checked[g]=true;record(g,JSON.stringify(UI.values),ok);break;}
case 'source-dialog':dialog('ملف الامتحان يتضمّن الإجابات','يمكنك متابعة الحل، أو فتح المصدر في تبويب جديد.',`<div class="px-source-panel"><div class="actions px-source-actions">${button('close-dialog','أكمل الحل بنفسي','','button px-source-return')}${button('open-source','فتح الامتحان والإجابات','','button secondary px-source-open')}</div><div class="px-source-reference"><span>للشرح والمراجعة</span>${button('open-booklet','المذكرة الأصلية','','text-button px-source-booklet')}</div></div>`);return;
case 'open-source':closeDialog();openAsset('/references/TGN-221-AN.pdf');return;
case 'open-booklet':closeDialog();openAsset('/references/TGN-NOTE.pdf');return;
case 'start-exam':startExam();return;
case 'mock-index':if($('#dialog').open)closeDialog();if(P.draft){P.draft.index=Number(b.dataset.index);save();}break;
case 'mock-answer':if(P.draft){const q=draftQuestions()[P.draft.index];P.draft.answers[q.id]=b.dataset.option;save();}break;
case 'mock-prev':if(P.draft){P.draft.index=Math.max(0,P.draft.index-1);save();}break;
case 'mock-next':if(P.draft){P.draft.index=Math.min(draftQuestions().length-1,P.draft.index+1);save();}break;
case 'flag':if(P.draft){const id=draftQuestions()[P.draft.index].id;P.draft.flags=P.draft.flags.includes(id)?P.draft.flags.filter(x=>x!==id):[...P.draft.flags,id];save();}break;
case 'submit-dialog':submitDialog();return;
case 'confirm-submit':submitExam();return;
case 'restart-exam-dialog':dialog('نبدأ اختبارًا جديدًا؟','ستُحذف إجابات المحاولة الحالية فقط. تبقى نتائجك السابقة محفوظة.',`<div class="actions nb-dialog-actions">${button('close-dialog','إلغاء','','button secondary')}${button('confirm-restart','ابدأ من جديد')}</div>`);$('#dialog').dataset.tone='restart';return;
case 'confirm-restart':closeDialog();startExam();queueMicrotask(()=>{toast('بدأ اختبار جديد. بالتوفيق في محاولتك.');toastNode.dataset.tone='success';window.dispatchEvent(new Event('tgn:notice-ready'));});return;
case 'review-results':UI.review=!UI.review;break;
case 'targeted-dialog':{const a=selectedAttempt();if(!a)return;const weak=weakTopics(a),ids=mockQuestions.filter(q=>weak.some(([t])=>q.topic===t)).map(q=>q.id);dialog('إعادة مركّزة',`ستتدرّب على ${ids.length} سؤالًا من نفس بنك التدريب في الموضوعات الأضعف. تُحفظ النتيجة كمحاولة جديدة.${P.draft?' لديك اختبار جارٍ سيُستبدل بهذه المحاولة.':''}`,`<div class="actions">${button('confirm-targeted','ابدأ الإعادة')}${button('close-dialog','إلغاء','','button secondary')}</div>`);return;}
case 'confirm-targeted':{const a=selectedAttempt();if(!a)return;const weak=weakTopics(a),ids=mockQuestions.filter(q=>weak.some(([t])=>q.topic===t)).map(q=>q.id);if(!ids.length)return;closeDialog();startExam(ids);return;}
case 'reset-progress':dialog('هل أنت متأكد من إعادة ضبط التقدّم؟','سيتم حذف تقدّم الدروس وإجابات التدريب والمحاولات والنتائج والإنجازات المحفوظة على هذا الجهاز. لا يمكن التراجع عن هذه العملية.',`<div class="actions">${button('close-dialog','إلغاء')}${button('confirm-reset','نعم، إعادة ضبط التقدّم','','button danger')}</div>`);return;
case 'confirm-reset':protectedStoredProgress=false;P=fresh();UI.checked={};UI.answers={};UI.values={};save();closeDialog();navigate('/');queueMicrotask(()=>window.dispatchEvent(new CustomEvent('tgn:reset',{detail:productSnapshot()})));return;
case 'close-dialog':closeDialog();return;
default:return;
}
render(true);
});
function updateOperationDisplay(){const a=v('opA','9'),b=v('opB','2'),op=UI.operator,r=String(a).trim()&&String(b).trim()?operate(Number(a),Number(b),op):'أدخل عددين صالحين',shown=typeof r==='number'&&op==='/'&&Number.isInteger(r)?r+'.0':String(r),panel=$('.calculation');if(panel){$('span',panel).textContent=(a||'?')+' '+op+' '+(b||'?');$('strong',panel).textContent=shown;const comparison=$('#division-comparison');if(comparison)comparison.innerHTML=operationComparison(a,b);}}
function updateConditionDisplay(){return refreshDecisionWorkspace();}
function changeBinding(e){const el=e.target,key=el.dataset?.bind;if(!key)return;const value=el.value;if(key==='opA'||key==='opB'){UI.values[key]=value;updateOperationDisplay();return;}if(key==='sm'){UI.sm=Number(value);updateConditionDisplay();return;}if(key.startsWith('answer:'))UI.answers[key.slice(7)]=value;else if(key==='filter')UI.filter=value;else if(key==='operator')UI.operator=value;else if(key==='attempt'){UI.attemptId=value;UI.review=false;}else UI.values[key]=value;render(true);}
document.addEventListener('input',changeBinding);document.addEventListener('change',e=>{if(e.target.tagName==='SELECT')changeBinding(e);});
document.addEventListener('dragstart',e=>{const b=e.target.closest?.('[data-block]');if(b){UI.block=b.dataset.block;e.dataTransfer.setData('text/plain',UI.block);}});
document.addEventListener('dragover',e=>{if(e.target.closest?.('[data-slot]'))e.preventDefault();});
document.addEventListener('drop',e=>{const slot=e.target.closest?.('[data-slot]');if(!slot)return;e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(blocks.some(b=>b[0]===id)){UI.slots[Number(slot.dataset.slot)]=id;UI.block='';UI.builderChecked=false;render(true);}});
$('#menu-toggle').addEventListener('click',()=>{menuOpen=!menuOpen;$('#menu').classList.toggle('open',menuOpen);$('#menu-toggle').setAttribute('aria-expanded',String(menuOpen));$('#menu-toggle').setAttribute('aria-label',menuOpen?'إغلاق القائمة':'فتح القائمة');$('#menu-toggle').textContent=menuOpen?'×':'☰';if(menuOpen)requestAnimationFrame(()=>($('#menu a[aria-current="page"]')||$('#menu a')).focus());});
document.addEventListener('pointerdown',e=>{if(menuOpen&&!e.target.closest('#navigation'))closeMenu();});

// Focused learning presentation. Original question banks and scoring are unchanged.
const UX_KEY='tgn221.workspace.v1';
const UX={step:0,route:'',lastContext:'',help:null};
try{const saved=JSON.parse(localStorage.getItem(UX_KEY)||'null');if(saved&&saved.version===1&&saved.state&&typeof saved.state==='object'){
 for(const key of ['values','answers','checked'])if(saved.state[key]&&typeof saved.state[key]==='object'&&!Array.isArray(saved.state[key]))UI[key]=saved.state[key];
 for(const key of ['types','typeQuiz','function','shape','slots','sm','comparison','operator','exam','outputPart','errorPart','step'])if(saved.state[key]!==undefined)UI[key]=saved.state[key];
 UI.types=Math.max(0,Math.min(typeExamples.length-1,Number(UI.types)||0));UI.typeQuiz=Math.max(0,Math.min(typeExamples.length-1,Number(UI.typeQuiz)||0));UI.function=Math.max(0,Math.min(funcs.length-1,Number(UI.function)||0));
 if(!shapeData.some(x=>x[0]===UI.shape))UI.shape='start';if(!Array.isArray(UI.slots)||UI.slots.length!==5)UI.slots=['','','','',''];
 UI.step=Math.max(0,Math.min(loopStates.length-1,Number(UI.step)||0));UI.exam=Math.max(0,Math.min(3,Number(UI.exam)||0));
 UX.step=saved.lessonStep===1?1:0;UX.route=typeof saved.route==='string'?saved.route:'';UX.lastContext=UX.route;
}}catch{}
function rememberWorkspace(){try{const state={};for(const key of ['values','answers','checked','types','typeQuiz','function','shape','slots','sm','comparison','operator','exam','outputPart','errorPart','step'])state[key]=UI[key];writeVerified(UX_KEY,JSON.stringify({version:1,state,lessonStep:UX.step,route:UX.lastContext}));}catch{}}
function helpPanel(id,idea,example,reason){return '<details class="ux-help" id="ux-help-'+id+'"><summary>اشرح لي <span aria-hidden="true">＋</span></summary><div><small>الفكرة</small><p>'+idea+'</p><small>مثال</small><pre dir="ltr">'+esc(example)+'</pre><small>ليش؟</small><p>'+reason+'</p><button type="button" class="text-button" data-ux="close-help">إغلاق الشرح ↑</button></div></details>';}
const helpContent={loops:['تنفّذ for الأوامر المزاحة إلى الداخل لكل قيمة.',loopCode,'يتكرّر تحديث x وy ثلاث مرات. بعد الحلقة نحسب z، ثم نطبعها.'],types:['النوع يحدّد كيف يتعامل بايثون مع القيمة.','type(True)  # bool','True قيمة منطقية؛ وضعها بين علامتي اقتباس يجعلها نصًا.'],operations:['غيّر العملية لتقارن الناتج، مع بقاء العددين ثابتين.','9 / 2  # 4.5\n9 // 2 # 4\n9 % 2  # 1','القسمة الأرضية تقرّب إلى الأسفل، والباقي هو ما يتبقّى بعد القسمة.'],flowcharts:['كل شكل يعبّر عن نوع واحد من خطوات البرنامج.','sm = sum(Ltest)\nif sm < 100:\n    print(sm)','المستطيل لعملية حسابية، والمعيّن لاتخاذ قرار بين مسارين.'],conditions:['ينفّذ البرنامج مسارًا واحدًا حسب نتيجة الشرط.','sm = 75\nsm < 100  # True','75 أصغر من 100؛ لذلك يضيء مسار Yes. عند 100 لا يتحقق الشرط.'],functions:['الدالة تنفّذ مهمة محدّدة على القيمة المعطاة لها.','items = [5, 8, 7]\nitems.pop(0)  # 5\n# items: [8, 7]','الفهرسة تبدأ من صفر؛ pop(0) تحذف العنصر الأول وتعيد قيمته.']};
const originalTypesWorkspace=typeComparisonWorkspace;
typeComparisonWorkspace=function(){const quiz=typeExamples[UI.typeQuiz];const checked=UI.miniType;return '<div class="ux-value"><span class="ed-label">شوف القيمة، ثم اختر نوعها</span><code dir="ltr">'+esc(quiz.value)+'</code></div><div class="chips ux-type-options" dir="ltr" role="group" aria-label="نوع القيمة">'+typeExamples.map(x=>button('mini-type',x.type,'data-type="'+x.type+'" aria-pressed="'+(checked===x.type)+'"',checked===x.type?'chip selected':'chip')).join('')+'</div>'+(checked?feedback(checked===quiz.type,quiz.description+' النوع الصحيح: <bdi>'+quiz.type+'</bdi>.'):'')+helpPanel('types',...helpContent.types)+(checked?button('next-type','قيمة جديدة ←','','text-button'):'')+'<details class="ux-reference" id="ux-types-reference"><summary>استكشف الأنواع وقارنها</summary>'+originalTypesWorkspace().split('<div class="mini-exercise">')[0]+'</details>';};
const originalLessonView=lessonView;
lessonView=function(id){if(!lessons.some(l=>l.id===id))return catalogView();const l=lessons.find(l=>l.id===id);if(UX.route!==path){UX.route=path;UX.step=0;}const root=document.createElement('div');root.innerHTML=originalLessonView(id);const article=root.querySelector('.lesson-main'),panels=article.querySelectorAll(':scope > section.activity-panel');
 const nav=document.createElement('nav');nav.className='ux-stepper';nav.setAttribute('aria-label','خطوات الدرس');nav.innerHTML='<span>شوف ← جرّب ← افهم ← كمّل</span><div>'+["جرّب الفكرة","تأكّد من فهمك"].map((t,i)=>'<button data-ux="lesson-step" data-step="'+i+'" aria-current="'+(UX.step===i?'step':'false')+'">'+(i+1)+' · '+t+'</button>').join('')+'</div>';article.insertBefore(nav,panels[0]);
 panels.forEach((p,i)=>p.hidden=i!==UX.step);const completion=article.querySelector('.lesson-complete');completion.hidden=UX.step!==1;article.querySelector('.reference-page').hidden=UX.step!==1;
 const heading=article.querySelector('.page-heading p');if(heading)heading.textContent=['جرّب فكرة واحدة، ثم اختبر فهمك.'];
 if(UX.step===0){const tool=panels[0];if(id!=='types'&&!(id==='functions'&&funcs[UI.function].name==='range()'))tool.insertAdjacentHTML('beforeend',helpPanel(id,...helpContent[id]));tool.insertAdjacentHTML('beforeend','<div class="ux-next"><span>'+(id==='functions'&&funcs[UI.function].name==='range()'?'بعد هذا القسم: سؤال الدرس الشامل':'الخطوة التالية: سؤال قصير لتثبيت الفكرة')+'</span><button class="button" data-ux="lesson-step" data-step="1">'+(id==='functions'&&funcs[UI.function].name==='range()'?'انتقل لسؤال الدرس':'تأكّد من فهمك')+' ←</button></div>');}
 return root.innerHTML;};
const originalDiagramStudio=diagramStudio;
diagramStudio=function(){const root=document.createElement('div');root.innerHTML=originalDiagramStudio();const divider=root.querySelector('.activity-divider');if(divider){const details=document.createElement('details');details.id='ux-guided-builder';details.className='ux-reference';details.innerHTML='<summary>طبّق: أكمل المخطط خطوة بخطوة</summary>';let node=divider.nextSibling;while(node){const next=node.nextSibling;details.appendChild(node);node=next;}divider.replaceWith(details);}return root.innerHTML;};
const originalFunctionsLab=functionLaboratory;
functionLaboratory=function(){const root=document.createElement('div');root.innerHTML=originalFunctionsLab();const selector=root.querySelector('.lab-selector');selector.innerHTML='<label class="field-label">اختر الدالة<select data-ux="function-select" aria-label="اختر الدالة">'+funcs.map((f,i)=>'<option value="'+i+'" '+(i===UI.function?'selected':'')+'>'+esc(f.name)+'</option>').join('')+'</select></label>';const desc=root.querySelector('.function-detail > p');if(desc){const f=funcs[UI.function];desc.outerHTML=helpPanel('selected-function',f.desc,f.code,'الناتج مرتبط بالقيم الموجودة في المثال. جرّب المثال لترى أثر الدالة.');}return root.innerHTML;};
const originalHome=homeView;
homeView=function(){const root=document.createElement('div');root.innerHTML=originalHome();root.querySelector('.film-copy h1 span:last-child').textContent='افهمها. طبّقها. أتقنها.';root.querySelector('.film-copy > p').textContent='كل اللي تحتاجه لمراجعة البايثون، من الأساسيات إلى الاختبار التجريبي.';
 root.querySelector('.ed-promise')?.remove();root.querySelector('.ed-principle')?.remove();root.querySelector('.curated-catalog')?.remove();
 const journey=root.querySelector('#journey');if(journey){journey.innerHTML='<div class="ed-container"><div class="ed-section-title"><div><span class="ed-label">طريق واضح، على راحتك</span><h2>ثلاث خطوات.<br><em>وفهم يبقى معك.</em></h2></div><p>ابدأ بالفكرة، طبّقها، ثم اختبر جاهزيتك.</p></div><div class="ux-journey">'+[['01','افهم','خمس وحدات، وفكرة واحدة في كل خطوة.','/learn/','ابدأ الأساسيات','True → bool'],['02','طبّق','أربعة أسئلة أصلية، مع حلول عند الطلب.','/exam/','حل الامتحان السابق','شوف ← جرّب'],['03','اختبر','22 فقرة، ونتيجة ترشدك إلى مراجعتك.','/mock-exam/','اختبر جاهزيتك','20 / 40']].map(([n,title,desc,url,action,visual])=>'<article><span class="ed-label">'+n+'</span><div class="ux-journey-visual" dir="ltr">'+visual+'</div><h3>'+title+'</h3><p>'+desc+'</p>'+link(url,action)+'</article>').join('')+'</div></div>';}
 const resume=root.querySelector('.hero-resume');if(resume&&UX.lastContext.startsWith('/'))resume.href='#'+UX.lastContext;
 return root.innerHTML;};
const originalMockView=mockView;
mockView=function(){if(P.draft)return originalMockView();return '<div class="container page-content"><div class="mock-intro ux-mock-intro"><span class="eyebrow">المرحلة 03 / اختبر</span><h1>الاختبار التجريبي</h1><p>22 فقرة — 40 درجة</p><p class="ux-subtle">اختبر فهمك، واعرف شنو تراجع بعدها.</p>'+button('start-exam','ابدأ الاختبار ←')+''+examInstructions()+'</div></div>';};
const originalRender=render;
render=function(keep=false){if(/^\/(learn\/[^/]+|exam|mock-exam)/.test(path))UX.lastContext=path;originalRender(keep);const main=$('#main');main.querySelectorAll('.feedback').forEach(el=>{el.setAttribute('role','status');el.setAttribute('aria-live','polite');});
 if(path.startsWith('/mock-exam')&&P.draft){main.querySelectorAll('.assessment-mobile-actions').forEach(e=>e.classList.add('ux-assessment-actions'));}
 if(path.startsWith('/exam')){main.querySelectorAll('.walkthrough,.loop-visualizer').forEach(el=>{const details=document.createElement('details');details.id='ux-solution-walkthrough';details.className='ux-reference';details.innerHTML='<summary>عرض الحل خطوة بخطوة</summary>';el.replaceWith(details);details.appendChild(el);});}
 rememberWorkspace();};
document.addEventListener('toggle',e=>{if(!e.target.matches?.('.ux-help')||!e.target.open)return;document.querySelectorAll('.ux-help[open]').forEach(d=>{if(d!==e.target)d.open=false;});},true);
document.addEventListener('click',e=>{const target=e.target.closest?.('[data-ux]');if(!target)return;if(target.dataset.ux==='close-help'){const d=target.closest('details');d.open=false;d.querySelector('summary').focus({preventScroll:true});}if(target.dataset.ux==='lesson-step'){UX.step=Number(target.dataset.step)===1?1:0;stopLoop();render();const h=$('.ux-stepper'),active=h.querySelector('[aria-current="step"]');if(active)active.focus({preventScroll:true});else{h.tabIndex=-1;h.focus({preventScroll:true});}h.scrollIntoView({block:'start',behavior:'instant'});}});
document.addEventListener('change',e=>{if(e.target.dataset.ux==='function-select'){stopLoop();UI.function=Number(e.target.value);UI.ran=false;render(true);$('[data-ux="function-select"]')?.focus({preventScroll:true});}});
document.addEventListener('input',e=>{if(e.target.dataset.bind)rememberWorkspace();});


catalogView=function(){return '<div class="container page-content ux-catalog"><header class="page-heading"><span class="eyebrow">المرحلة 01 / افهم</span><h1>شنو تبي تراجع؟</h1><p>اختر فكرة. جرّبها، ثم تأكّد من فهمك.</p></header><div class="ux-topic-list">'+lessons.map((l,i)=>'<a href="#/learn/'+l.id+'/" class="ux-topic-row"><span class="ux-topic-number">0'+(i+1)+'</span><div><h2>'+l.title+'</h2><p>'+l.description+'</p></div><span class="ux-topic-state">'+(P.completed.includes(l.id)?'✓ مكتمل':l.minutes+' دقائق')+'</span><span aria-hidden="true">←</span></a>').join('')+'</div><p class="ux-catalog-next">بعد الأساسيات: '+link('/exam/','طبّق على الامتحان السابق')+'</p></div>';};
const originalPerformanceStory=performanceStory;
performanceStory=function(){const root=document.createElement('div');root.innerHTML=originalPerformanceStory();root.querySelectorAll('.revision-action').forEach((el,i)=>{if(i>=3)el.remove();});const message=root.querySelector('.result-message');if(message)message.insertAdjacentHTML('beforeend','<div class="actions ux-result-actions">'+button('review-results',UI.review?'إخفاء المراجعة':'راجع أخطاءك ←')+link('/mock-exam/','اختبر نفسك مرة ثانية','text-button')+'</div>');return root.innerHTML;};
document.addEventListener('click',e=>{if(e.target.closest?.('[data-act="confirm-reset"]')){for(const k of ['answers','values','checked'])UI[k]={};UX.step=0;UX.route='';UX.lastContext='';try{localStorage.removeItem(UX_KEY);}catch{}}},true);



// TGN notebook: a study desk built around the actual course, not a marketing template.
function notebookIndex(){const samples=["import numpy as np","Eq(abs(a + 6), 3)","np.multiply(a, b)","np.roots([1, -3, 2])","math.dist(a1, a2)","plt.plot(x, y)"];return '<div class="nb-index-list">'+lessons.map((l,i)=>'<a class="nb-index-row" href="#/learn/'+l.id+'/"><span class="nb-index-no" dir="ltr">0'+(i+1)+'</span><span class="nb-index-name">'+l.title+'<small>'+esc(l.description)+'</small></span><code class="nb-index-example" dir="ltr">'+esc(samples[i])+'</code><span class="nb-index-time">'+(P.completed.includes(l.id)?'✓ مكتمل':l.minutes+' دقائق')+'</span><span class="nb-index-arrow" aria-hidden="true">↖</span></a>').join('')+'</div>';}
function notebookContinue(){const exists=getLearningProgress().completed||P.practice.length||P.draft;const route=P.draft?'/mock-exam/':UX.lastContext&&/^\/(learn|exam|mock-exam)/.test(UX.lastContext)?UX.lastContext:'/learn/'+P.currentLesson+'/';return exists?'<a class="nb-continue" href="#'+route+'"><span class="nb-continue-dot" aria-hidden="true"></span><span><strong>نكمل من آخر مرة؟</strong><small>'+(P.draft?'اختبارك الجاري محفوظ.':getLearningProgress().completed+' من '+lessons.length+' وحدات مكتملة.')+'</small></span><span aria-hidden="true">←</span></a>':'';}
homeView=function(){const op=['/','//','%'].includes(UI.operator)?UI.operator:'/',result=operate(9,2,op),explain=op==='/'?'القسمة تحتفظ بالجزء العشري.':op==='//'?'نقسم، ثم نقرّب الناتج إلى الأسفل.':'هذا هو الباقي بعد القسمة.';
return '<div class="nb-home"><section class="nb-cover nb-width"><div class="nb-cover-copy"><div class="nb-section-label"><span>تقن 221</span><i aria-hidden="true"></i><span>مراجعة البايثون</span></div><h1>نراجعها،<br><span class="nb-underlined">بالفهم.<svg viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true"><path d="M5 13Q160 2 395 10M18 20Q230 9 380 16"/></svg></span></h1><p>نرتّب الأفكار، ونحلّ عليها.<br>من نوع القيمة إلى آخر سطر في البرنامج.</p><div class="nb-cover-actions">'+link('/learn/'+P.currentLesson+'/','نبدأ المراجعة','button')+'<a class="nb-quiet-link" href="#/exam/">أبي أحلّ الامتحان السابق <span aria-hidden="true">↖</span></a></div>'+notebookContinue()+'<div class="nb-cover-foot"><span>ست وحدات قصيرة.</span><span>ابدأ باللي تحتاجه.</span></div></div><div class="nb-scratch"><div class="nb-scratch-top"><span>سؤال قبل البداية</span><small>العمليات / 02</small></div><div class="nb-scratch-body"><h2>نفس الرقمين.<br>ثلاث إجابات مختلفة.</h2><div class="nb-equation" dir="ltr"><span>9</span><span class="nb-equation-op">'+esc(op)+'</span><span>2</span><span class="nb-equation-equals">=</span><output aria-live="polite" aria-label="ناتج العملية">'+result+'</output></div><div class="nb-operator-tabs" dir="ltr" role="group" aria-label="اختر العملية">'+[['/','قسمة'],['//','قسمة أرضية'],['%','الباقي']].map(([symbol,label])=>button('preview-op','<code>'+symbol+'</code><span>'+label+'</span>','data-op="'+symbol+'" aria-pressed="'+(op===symbol)+'"',op===symbol?'nb-op selected':'nb-op')).join('')+'</div><p class="nb-equation-note" role="status">'+explain+'</p></div><div class="nb-scratch-bottom"><span>غيّر العلامة. لاحظ الفرق.</span><code dir="ltr">print(9 '+esc(op)+' 2)</code></div></div></section>'+
'<section class="nb-contents nb-width" id="journey"><div class="nb-contents-heading"><span class="nb-section-label">01 / الأساسيات</span><h2>الفهرس.</h2><p>وش تحتاج تراجع اليوم؟</p><span class="nb-tiny-note">كل وحدة فيها تجربة،<br>وسؤال تتأكّد فيه من فهمك.</span>'+link('/learn/','افتح مساحة المراجعة','nb-quiet-link')+'</div>'+notebookIndex()+'</section>'+
'<section class="nb-exam-section"><div class="nb-width nb-exam-layout"><div class="nb-exam-copy"><span class="nb-section-label">02 / الامتحان السابق</span><h2>جرّب تحلّها<br>قبل ما تشوف الحل.</h2><p>الأسئلة الأربعة من الامتحان الأصلي.<br>إجابتك أولًا؛ والشرح موجود وقت ما تحتاجه.</p>'+link('/exam/','افتح ورقة الأسئلة','button')+'<div class="nb-exam-total"><strong>40</strong><span>درجة موزّعة على<br>أربعة أسئلة.</span></div></div><div class="nb-exam-index"><div class="nb-exam-index-head"><span>الورقة، سؤالًا سؤالًا</span><span>الدرجة</span></div>'+originalGroups.map((g,i)=>'<a href="#/exam/?q='+(i+1)+'"><span dir="ltr">0'+(i+1)+'</span><strong>'+g.title+'</strong><span>'+g.marks+'</span><span aria-hidden="true">←</span></a>').join('')+'</div></div></section>'+
'<section class="nb-final nb-width"><div class="nb-final-copy"><span class="nb-section-label">03 / الاختبار التجريبي</span><h2>سكّر المذكرة.<br>وشوف وش بقي معك.</h2><p>22 فقرة من المذكرة، من دون تلميحات أثناء الاختبار.<br>بعد التسليم، ترجع للأفكار اللي تحتاج مراجعة.</p><div class="nb-final-actions">'+link('/mock-exam/',P.draft?'أكمل اختبارك':'اختبر نفسك','button secondary')+link('/results/',P.attempts.length?'شوف نتائجك السابقة':'عن النتيجة وخطة المراجعة','nb-quiet-link')+'</div></div><figure class="nb-source"><div class="nb-source-paper">'+image('/reference/cover.webp','غلاف مذكرة تقن 221 — إعداد إبراهيم علي')+'</div><figcaption><span>المذكرة الأصلية</span><button data-act="open-booklet" class="nb-quiet-link">افتح المرجع ↗</button></figcaption></figure></section></div>';};
catalogView=function(){return '<div class="nb-width nb-catalog"><header class="page-heading"><span class="eyebrow">الفهرس / تقن 221</span><h1>خذها فكرة، فكرة.</h1><p>6 وحدات. ابدأ بالترتيب، أو ارجع للي تحتاجه.</p></header>'+notebookContinue()+notebookIndex()+'<div class="nb-catalog-bottom"><span>جاهز للتطبيق؟</span>'+link('/exam/','انتقل إلى أسئلة الامتحان','nb-quiet-link')+'</div></div>';};
const renderBeforeNotebook=render;
render=function(keep=false){renderBeforeNotebook(keep);if(path==='/')return;const page=$('#main .ed-page');if(!page)return;const l=path.startsWith('/learn/')?lessons.find(x=>x.id===path.split('/')[2]):null,label=l?l.title:path.startsWith('/learn')?'الفهرس':path.startsWith('/exam')?'ورقة الأسئلة':path.startsWith('/mock-exam')?'اختبر نفسك':'النتائج';const crumbs=document.createElement('nav');crumbs.className='nb-crumbs nb-width';crumbs.setAttribute('aria-label','مسار الصفحة');crumbs.innerHTML='<a href="#/">تقن 221</a><span aria-hidden="true">/</span>'+(l?'<a href="#/learn/">الفهرس</a><span aria-hidden="true">/</span>':'')+'<span aria-current="page">'+esc(label)+'</span>';page.prepend(crumbs);
if(l){const main=$('.lesson-main'),index=lessons.indexOf(l),eyebrow=$('.page-heading .eyebrow',main),desc=$('.page-heading>p',main);if(eyebrow)eyebrow.textContent='الوحدة 0'+(index+1)+' / '+l.minutes+' دقائق';if(desc)desc.textContent={types:'اختَر نوع القيمة، وشوف ليش.',operations:'غيّر العملية. وش صار في الناتج؟',flowcharts:'افهم الشكل، ثم رتّب خطوات الحل.',conditions:'غيّر القيمة، وتابع المسار.',loops:'ثلاث قيم، وثلاث دورات. تابع ما يتغيّر في كل مرة.',functions:'اختر دالة، وجرّب أثرها.'}[l.id];const title=$('.lesson-sidebar .sidebar-title');if(title)title.textContent='في هذه المذكرة';const picker=document.createElement('label');picker.className='nb-mobile-courses';picker.innerHTML='<span>الوحدة</span><select data-notebook="lesson-route" aria-label="اختر وحدة المراجعة">'+lessons.map((x,i)=>'<option value="'+x.id+'" '+(x.id===l.id?'selected':'')+'>'+String(i+1).padStart(2,'0')+' / '+x.title+(P.completed.includes(x.id)?' ✓':'')+'</option>').join('')+'</select>';main.prepend(picker);}
};
document.addEventListener('change',e=>{if(e.target.dataset.notebook==='lesson-route')navigate('/learn/'+e.target.value+'/');});
document.addEventListener('click',e=>{if(e.target.closest?.('[data-notebook="about"]'))dialog('عن مذكرة تقن 221','إعداد إبراهيم علي · مملكة البحرين','<div class="nb-about"><p>المراجعة مبنية على مذكرة تقن وأسئلة الامتحان المرفق. الاختبار التجريبي تدريب مستقل، وليست أسئلته امتحانًا رسميًا.</p><p>الخط والمراجع والأنشطة مضمّنة في الملف. يُحفظ تقدّمك في هذا المتصفح على هذا الجهاز؛ حذف بياناته قد يحذف التقدّم.</p><p>هذه نسخة للتعلّم وليست اختبارًا محميًا؛ مفاتيح الإجابات موجودة داخل الملف.</p><div class="actions">'+button('open-booklet','افتح المذكرة')+button('close-dialog','إغلاق','','button secondary')+'</div></div>');});


// Explicit answer states, contextual corrections and accessible confirmations.
feedback=function(ok,text){return '<div class="feedback '+(ok?'success':'error')+'" role="status" aria-live="polite" aria-atomic="true"><span class="nb-feedback-symbol" aria-hidden="true">'+(ok?'✓':'✕')+'</span><div><strong>'+(ok?'الحل صحيح':'الحل يحتاج مراجعة')+'</strong><p>'+text+'</p></div></div>';};
const questionBeforeNotebook=question;
question=function(q){const host=document.createElement('div');host.innerHTML=questionBeforeNotebook(q);const selected=UI.answers[q.id]||'',checked=!!UI.checked[q.id],ok=correct(q,selected),panel=host.firstElementChild;
 const actions=panel.querySelector('.actions');if(!checked){const status=document.createElement('p');status.className='nb-answer-instruction';status.textContent=selected.trim()?(q.options?'هذا اختيارك فقط. اضغط «تحقّق من الإجابة».':'إجابتك جاهزة. اضغط «تحقّق من الإجابة».'):q.options?'اختر إجابة لتفعيل التحقّق.':'اكتب الناتج لتفعيل التحقّق.';actions.before(status);}
 if(checked){const fb=panel.querySelector('.feedback');fb.id='nb-feedback-'+q.id;fb.querySelector('strong').textContent=ok?'إجابة صحيحة':'إجابة غير صحيحة';panel.querySelectorAll('.answer-option').forEach(b=>{const right=b.dataset.option===q.answer,chosen=b.dataset.option===selected;b.classList.toggle('nb-choice-incorrect',chosen&&!right);b.classList.toggle('nb-choice-correct',right);b.querySelectorAll(':scope > span[aria-hidden]').forEach(n=>n.remove());if(right||chosen){const label=document.createElement('span');label.className='nb-answer-state';label.textContent=right?'✓ الإجابة الصحيحة':'✕ إجابتك';b.appendChild(label);}});const input=panel.querySelector('textarea');if(input){input.setAttribute('aria-invalid',String(!ok));input.setAttribute('aria-describedby',fb.id);input.classList.add(ok?'nb-input-correct':'nb-input-incorrect');}const check=actions.querySelector('[data-act="check-question"]');if(check)check.remove();const retry=actions.querySelector('[data-act="retry-question"]');if(retry){retry.textContent=ok?'أعد السؤال':'جرّب مرة ثانية';retry.className=ok?'text-button':'button';}panel.appendChild(actions);}
 return host.innerHTML;};
dialog=function(title,description,body){if(title==='خريطة الأسئلة')description='اختر رقم السؤال للانتقال إليه. يمكنك مراجعة اختياراتك وتعديلها قبل التسليم.';const d=$('#dialog');if(!d.open)focusBeforeDialog=document.activeElement;const temporary=document.createElement('div');temporary.innerHTML=body;const danger=!!temporary.querySelector('[data-act="confirm-reset"]'),warning=!!temporary.querySelector('[data-act="confirm-restart"],[data-act="confirm-targeted"]'),submit=!!temporary.querySelector('[data-act="confirm-submit"]'),map=!!temporary.querySelector('[data-act="mock-index"]'),source=!!temporary.querySelector('.px-source-panel');d.dataset.tone=danger?'danger':warning?'warning':submit?'submit':map?'map':source?'source':'info';d.setAttribute('aria-describedby','dialog-description');d.innerHTML='<button class="modal-close" data-act="close-dialog" aria-label="إغلاق النافذة">×</button><div class="nb-dialog-heading"><span class="nb-dialog-label">'+(danger?'إدارة التقدّم':warning?'قبل المتابعة':submit?'الخطوة الأخيرة':map?'التنقّل بين الأسئلة':source?'المصدر الأصلي':'تقن 221')+'</span><h2 id="dialog-title">'+esc(title)+'</h2><p id="dialog-description">'+esc(description)+'</p></div><div class="nb-dialog-body">'+body+'</div>';if(!d.open)d.showModal();requestAnimationFrame(()=>{if(!d.open)return;const cancel=(danger||warning||submit||source)?d.querySelector('.nb-dialog-body [data-act="close-dialog"]'):null;const titleNode=d.querySelector('#dialog-title');if(cancel)cancel.focus({preventScroll:true});else{titleNode.tabIndex=-1;titleNode.focus({preventScroll:true});}});};
submitDialog=function(){const d=P.draft;if(!d)return;const qs=draftQuestions(),answered=qs.filter(q=>isAnswered(q,d.answers[q.id])).length,missing=qs.length-answered,flagged=qs.filter(q=>d.flags.includes(q.id)).length;const pending=qs.map((q,i)=>({q,i})).filter(({q})=>!isAnswered(q,d.answers[q.id]));dialog('نراجع المحاولة، ثم نسلّم؟','بعد تأكيد التسليم تُحفظ النتيجة وتظهر الحلول. لا يمكن تعديل إجابات هذه المحاولة بعد تسليمها.','<div class="submission-counts"><div><strong>'+answered+'</strong><span>تمت الإجابة</span></div><div><strong>'+missing+'</strong><span>دون إجابة</span></div><div><strong>'+flagged+'</strong><span>للمراجعة ⚑</span></div></div>'+(missing?'<div class="nb-dialog-notice"><strong>'+(missing===1?'باقي سؤال واحد دون إجابة.':missing===2?'باقي سؤالان دون إجابة.':'باقي '+missing+(missing<=10?' أسئلة':' سؤالًا')+' دون إجابة.')+'</strong><p>يمكنك الرجوع لها الآن. السؤال المتروك يُحتسب بصفر.</p><details class="nb-pending-disclosure"><summary>انتقل إلى سؤال لم تجب عنه <span aria-hidden="true">+</span></summary><div class="nb-pending-questions" aria-label="الأسئلة غير المجاب عنها">'+pending.map(({i})=>button('mock-index',String(i+1),'data-index="'+i+'" aria-label="الرجوع إلى السؤال '+(i+1)+'"','nb-pending-question')).join('')+'</div></details></div>':'<p class="nb-all-answered">✓ أجبت عن جميع الأسئلة. راجع العلامات إن احتجت، ثم سلّم محاولتك.</p>')+'<div class="actions nb-dialog-actions">'+button('confirm-submit','تأكيد التسليم')+button('close-dialog','أرجع للمراجعة','','button secondary')+'</div>');};
const toastNode=$('#toast');let toastReturnFocus=null;
toast=function(message){clearTimeout(toastTimer);toastReturnFocus=document.activeElement;const error=/تعذّر|غير متاح/.test(message),success=/تم نسخ|تمت إعادة ضبط/.test(message);toastNode.dataset.tone=error?'error':success?'success':'info';toastNode.setAttribute('role','status');toastNode.setAttribute('aria-live','polite');toastNode.setAttribute('aria-atomic','true');toastNode.innerHTML='<span class="nb-toast-mark" aria-hidden="true">'+(error?'!':success?'✓':'i')+'</span><span>'+esc(message)+'</span><button data-notebook="dismiss-toast" aria-label="إغلاق التنبيه">×</button>';toastNode.hidden=false;if(!error)toastTimer=setTimeout(()=>toastNode.hidden=true,5000);};
toastNode.addEventListener('mouseenter',()=>clearTimeout(toastTimer));toastNode.addEventListener('focusin',()=>clearTimeout(toastTimer));toastNode.addEventListener('mouseleave',()=>{if(!toastNode.contains(document.activeElement))toastTimer=setTimeout(()=>toastNode.hidden=true,4000);});toastNode.addEventListener('focusout',()=>{toastTimer=setTimeout(()=>toastNode.hidden=true,4000);});
$('#dialog').addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
document.addEventListener('click',e=>{if(e.target.closest?.('[data-notebook="dismiss-toast"]')){clearTimeout(toastTimer);toastNode.hidden=true;if(toastReturnFocus?.isConnected)toastReturnFocus.focus({preventScroll:true});}});
function notebookFieldResult(key,ok){const field=document.querySelector('[data-bind="'+CSS.escape(key)+'"]');if(!field)return;field.setAttribute('aria-invalid',String(!ok));field.classList.add(ok?'nb-input-correct':'nb-input-incorrect');const note=document.createElement('small');note.id='nb-field-'+key.replace(/[^a-z0-9]/gi,'-');note.className='nb-field-state '+(ok?'is-correct':'is-incorrect');note.textContent=ok?'✓ صحيح':'✕ راجع القيمة';field.setAttribute('aria-describedby',note.id);if(field.closest('.completion-code')){const wrap=document.createElement('span');wrap.className='nb-blank-wrap';field.before(wrap);wrap.appendChild(field);note.classList.add('nb-inline-field-state');note.innerHTML='<span aria-hidden="true">'+(ok?'✓':'✕')+'</span><span class="nb-screen-reader">'+(ok?'إجابة صحيحة':'راجع القيمة')+'</span>';wrap.appendChild(note);}else field.after(note);}
const renderBeforeAnswerStates=render;
render=function(keep=false){renderBeforeAnswerStates(keep);
 if(path.startsWith('/mock-exam')&&P.draft){const d=P.draft,q=draftQuestions()[d.index],section=$('.assessment-question');if(section){const status=document.createElement('p');status.className='nb-draft-status';status.setAttribute('role','status');status.textContent=d.answers[q.id]?(storageError?'الإجابة محدّدة، لكن الحفظ غير متاح في هذا المتصفح.':'اختيارك محفوظ. يمكنك تغييره قبل التسليم.'):'اختر إجابتك، ثم انتقل إلى السؤال التالي.';section.querySelector('.answer-options')?.after(status);}return;}
 if(path.startsWith('/learn/types')&&UI.miniType){const q=typeExamples[UI.typeQuiz];document.querySelectorAll('[data-act="mini-type"]').forEach(b=>{const right=b.dataset.type===q.type,chosen=b.dataset.type===UI.miniType;b.classList.toggle('nb-choice-correct',right);b.classList.toggle('nb-choice-incorrect',chosen&&!right);if(right||chosen){const mark=document.createElement('span');mark.className='nb-mini-mark';mark.setAttribute('aria-hidden','true');mark.textContent=right?'✓':'✕';b.appendChild(mark);b.setAttribute('aria-label',b.dataset.type+(right?'، النوع الصحيح':'، إجابتك غير صحيحة'));}});const fb=$('.lesson-tool .feedback');if(fb)fb.querySelector('strong').textContent=UI.miniType===q.type?'إجابة صحيحة':'إجابة غير صحيحة';}
 if(path.startsWith('/learn/flowcharts')&&UI.builderChecked){const bad=UI.slots.map((x,i)=>x===blocks[i][0]?-1:i+1).filter(i=>i>0);document.querySelectorAll('[data-act="place-block"]').forEach((b,i)=>{b.setAttribute('aria-label','الخانة '+(i+1)+': '+(bad.includes(i+1)?'تحتاج مراجعة':'صحيحة'));const state=document.createElement('span');state.className='nb-slot-status';state.textContent=bad.includes(i+1)?'✕':'✓';state.setAttribute('aria-hidden','true');b.appendChild(state);});const fb=$('.ux-reference .feedback');if(fb&&bad.length){const detail=document.createElement('p');detail.textContent='راجع الخانات: '+bad.join('، ')+'.';fb.querySelector('div').appendChild(detail);}}
 if(path.startsWith('/exam')){if(UI.checked['original-1']){notebookFieldResult('q1.list',validList(v('q1.list')));for(const [key,expected]of [['q1.sum','sum(Ltest)'],['q1.condition','sm < 100'],['q1.branch','Yes']])notebookFieldResult(key,v(key)===expected);}if(UI.checked['original-3']){traceRows.forEach((r,i)=>['i','x','y'].forEach(k=>notebookFieldResult('q3.'+i+'.'+k,String(v('q3.'+i+'.'+k))===String(r[k]))));notebookFieldResult('q3.z',v('q3.z')==='35');}if(UI.checked['original-5'])completion.forEach(([key,value])=>notebookFieldResult('q5.'+key,String(v('q5.'+key)).trim()===value));document.querySelectorAll('[data-act="check-original"][disabled]').forEach(b=>{if(UI.checked[b.dataset.group])return;const note=document.createElement('p');note.className='nb-answer-instruction';note.textContent='أكمل الحقول المطلوبة لتفعيل التحقّق.';b.closest('.actions').after(note);});}
};


// Keep deep links and the saved resume location aligned with explicit question/function navigation.
function notebookRememberLocation(next){try{history.replaceState(null,'','#'+next);path=next;lastRenderedPath=next;UX.lastContext=next;rememberWorkspace();}catch{navigate(next);}}
document.addEventListener('click',e=>{const button=e.target.closest?.('[data-act]');if(!button||button.disabled)return;if(path.startsWith('/exam')&&['exam-tab','exam-next','exam-prev'].includes(button.dataset.act))notebookRememberLocation('/exam/?q='+(UI.exam+1));});
document.addEventListener('change',e=>{if(e.target.dataset.ux==='function-select'&&path.startsWith('/learn/functions/'))notebookRememberLocation('/learn/functions/?function='+encodeURIComponent(funcs[UI.function].name.replace(/\(\)$/,'')));});


// Durable learning experience: lesson positions, complete workspace, disclosures and resume location.
const EXPERIENCE_KEY='tgn221.experience.v2';
const experienceDefaults={values:{},answers:{},checked:{},types:0,typeQuiz:0,miniType:'',operator:'/',shape:'start',slots:['','','','',''],block:'',builderChecked:false,sm:75,comparison:'<',function:0,ran:false,step:0,playing:false,exam:0,flowStep:0,filter:'all',review:false,attemptId:'',outputPart:0,errorPart:0,reviewFilter:'wrong',stage:0};
function experienceFresh(){return {version:2,ui:{},lessons:{},views:{},route:'/',lastLearning:'',updatedAt:0};}
let experience=experienceFresh(),experienceRenderedScope='',experienceRestoring=false,experienceResetting=false,experienceSaveTimer=0,experienceScrollFrame=0;
function experienceRoute(value){if(typeof value!=="string"||value.length>220||/[<>"'\\\s]/.test(value))return "";const base=value.split("?")[0];return ["/","/learn/","/learn","/exam/","/exam","/mock-exam/","/mock-exam","/results/","/results",...lessons.flatMap(l=>["/learn/"+l.id,"/learn/"+l.id+"/"])].includes(base)?value:"";}
function experienceLessonId(){return path.startsWith('/learn/')&&lessons.some(l=>l.id===path.split('/')[2])?path.split('/')[2]:'';}
try{const saved=JSON.parse(localStorage.getItem(EXPERIENCE_KEY)||'null');if(saved&&saved.version===2){experience.route=experienceRoute(saved.route)||'/';experience.lastLearning=experienceRoute(saved.lastLearning)||'';for(const id of lessons.map(l=>l.id)){const entry=saved.lessons?.[id];if(entry&&typeof entry==='object')experience.lessons[id]={visited:!!entry.visited,step:entry.step===1?1:0,updatedAt:Number(entry.updatedAt)||0};}if(saved.views&&typeof saved.views==='object'&&!Array.isArray(saved.views))for(const [key,view]of Object.entries(saved.views).slice(-300)){if(view&&typeof view==='object')experience.views[key]={scroll:Math.max(0,Number(view.scroll)||0),details:view.details&&typeof view.details==='object'?view.details:{}};}
const allowed=new Set([...Object.keys(experienceDefaults),...Object.keys(UI)]);if(saved.ui&&typeof saved.ui==='object')for(const [key,value]of Object.entries(saved.ui)){if(!allowed.has(key)||key==='playing'||key==='focusRequested')continue;if(['values','answers','checked'].includes(key)){if(value&&typeof value==='object'&&!Array.isArray(value)){const record={};for(const [field,v]of Object.entries(value)){if(field==='__proto__'||field==='constructor'||field==='prototype')continue;if(key==='checked'&&typeof v==='boolean'||key==='answers'&&typeof v==='string'||key==='values'&&['string','number','boolean'].includes(typeof v))record[field]=v;}UI[key]=record;}}else if(key==='slots'){if(Array.isArray(value)&&value.length===5)UI.slots=value.map(v=>blocks.some(b=>b[0]===v)?v:'');}else if(['string','number','boolean'].includes(typeof value))UI[key]=value;}
const clamp=(key,max)=>UI[key]=Math.max(0,Math.min(max,Math.floor(Number(UI[key])||0)));clamp('types',typeExamples.length-1);clamp('typeQuiz',typeExamples.length-1);clamp('function',funcs.length-1);clamp('exam',3);clamp('outputPart',originalOutputs.length-1);clamp('errorPart',errorExamples.length-1);clamp('step',loopStates.length-1);clamp('flowStep',4);clamp('stage',2);UI.sm=Math.max(0,Math.min(150,Number(UI.sm)||0));if(!shapeData.some(x=>x[0]===UI.shape))UI.shape='start';if(!['/','//','%','+','-','*'].includes(UI.operator))UI.operator='/';if(!['<','>','==','!=','<=','>='].includes(UI.comparison))UI.comparison='<';if(!typeExamples.some(x=>x.type===UI.miniType))UI.miniType='';UI.playing=false;UI.focusRequested='';
if(!location.hash.startsWith('#/')&&experience.route!=='/'){try{history.replaceState(null,'','#'+experience.route);path=experience.route;}catch{}}if(experience.route===path){lastRenderedPath=path;const id=experienceLessonId();if(id){P.currentLesson=id;UX.step=experience.lessons[id]?.step??UX.step;UX.route=path;}}if(experience.lastLearning)UX.lastContext=experience.lastLearning;
}}catch{}
const legacyLesson=lessons.find(l=>UX.lastContext&&UX.lastContext.split('?')[0]==='/learn/'+l.id+'/');if(legacyLesson&&!experience.lessons[legacyLesson.id])experience.lessons[legacyLesson.id]={visited:true,step:UX.step===1?1:0,updatedAt:Date.now()};
function experienceMarkLesson(){const id=experienceLessonId();if(!id||experienceResetting)return;experience.lessons[id]={visited:true,step:UX.step===1?1:0,updatedAt:Date.now()};}
function experienceScope(){const id=experienceLessonId();if(id)return 'lesson:'+id+':'+UX.step+(id==='functions'?':'+UI.function:'');if(path.startsWith('/exam'))return 'exam:'+UI.exam+':'+(UI.outputPart||0)+':'+(UI.errorPart||0);if(path.startsWith('/mock-exam'))return P.draft?'mock:'+P.draft.startedAt+':'+P.draft.index:'mock:intro';if(path.startsWith('/results'))return 'results:'+(selectedAttempt()?.id||'none')+':'+!!UI.review+':'+(UI.reviewFilter||'wrong');return path.startsWith('/learn')?'catalog':'home';}
function experienceDetails(){const result={};document.querySelectorAll('#main details').forEach((d,i)=>result[d.id||'detail-'+i]=d.open);return result;}
function experienceCaptureView(scope=experienceRenderedScope){if(!scope)return;experience.views[scope]={scroll:Math.max(0,scrollY),details:experienceDetails()};}
function experiencePersist(capture=true){clearTimeout(experienceSaveTimer);if(capture&&!experienceRestoring)experienceCaptureView();experienceMarkLesson();experience.ui={};for(const [key,value]of Object.entries(UI))if(!['playing','focusRequested'].includes(key))experience.ui[key]=value;experience.ui.playing=false;experience.route=experienceResetting?'/':experienceRoute(path)||'/';experience.lastLearning=experienceResetting?'':experienceRoute(UX.lastContext)||experience.lastLearning;experience.updatedAt=Date.now();try{writeVerified(EXPERIENCE_KEY,JSON.stringify(experience));}catch{storageError=true;}const warning=$('#storage-alert');if(warning)warning.hidden=!storageError;}
function experienceLessonStatus(id){const completed=P.completed.includes(id),entry=experience.lessons[id],check=lessonChecks[id],answered=String(UI.answers[check.id]||'').trim(),legacy=P.practice.some(a=>a.questionId===check.id||id==='types'&&a.questionId.startsWith('type-mini-')||id==='flowcharts'&&a.questionId==='flow-builder'||id==='functions'&&a.questionId.startsWith('function-')),passed=!!UI.checked[check.id]&&correct(check,UI.answers[check.id]);const visited=completed||!!entry?.visited||!!answered||legacy;const step=completed?3:visited?entry?.step===1||answered?2:1:0;return {completed,visited,passed,step,percent:completed?100:step===2?67:step===1?33:0,label:completed?'مكتمل':passed?'جاهز للإكمال':visited?'قيد المراجعة':'لم يبدأ',detail:completed?'اجتزت سؤال الفهم':!visited?'ابدأ متى ما يناسبك':passed?'باقي تأكيد إكمال الوحدة':step===2?'الخطوة 2 من 3 · سؤال الفهم':'الخطوة 1 من 3 · جرّب الفكرة'};}
function experienceTrack(percent,label,extra=''){return '<div class="pm-track '+extra+'" role="progressbar" aria-label="'+esc(label)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><span style="width:'+percent+'%"></span></div>';}
notebookIndex=function(){const examples=["import numpy as np","Eq(abs(a + 6), 3)","np.multiply(a, b)","np.roots([1, -3, 2])","math.dist(a1, a2)","plt.plot(x, y)"];return '<div class="nb-index-list pm-index">'+lessons.map((l,i)=>{const state=experienceLessonStatus(l.id),kind=state.completed?'complete':state.visited?'started':'new';return '<a class="nb-index-row pm-row is-'+kind+'" href="#/learn/'+l.id+'/" aria-label="'+esc(l.title+'، '+state.label+'، '+state.detail)+'"><span class="nb-index-no" dir="ltr">0'+(i+1)+'</span><span class="nb-index-name">'+l.title+'<small>'+esc(l.description)+'</small></span><code class="nb-index-example" dir="ltr">'+esc(examples[i])+'</code><span class="pm-index-status"><strong><i aria-hidden="true"></i>'+state.label+'</strong><small>'+state.detail+'</small>'+experienceTrack(state.percent,'خطوات '+l.title)+'</span><span class="pm-state-icon" aria-hidden="true">'+(state.completed?'✓':state.visited?'◐':'←')+'</span></a>';}).join('')+'</div>';};
const lessonBeforeExperience=lessonView;
lessonView=function(id){if(lessons.some(l=>l.id===id)){if(UX.route!==path){const params=new URLSearchParams(path.split('?')[1]||'');UX.step=params.has('function')||params.get('focus')==='loops'?0:experience.lessons[id]?.step??0;UX.route=path;}experienceMarkLesson();}return lessonBeforeExperience(id);};
function experienceLessonBar(id){const status=experienceLessonStatus(id),current=UX.step===1?1:0;return '<section class="pm-lesson-position '+(status.completed?'is-complete':'is-started')+'" aria-label="موقعك في الدرس"><div class="pm-position-top"><div><span class="pm-position-caption">موقعك في خطوات الدرس</span><strong>'+status.label+'</strong></div><span class="pm-save-state">'+(storageError?'! الحفظ غير متاح':'✓ محفوظ تلقائيًا')+'</span></div>'+experienceTrack(status.percent,'خطوات الوحدة: '+status.detail)+'<ol class="pm-milestones"><li class="'+(status.completed?'done':current===0?'current':'done')+'" '+(current===0?'aria-current="step"':'')+'><span aria-hidden="true">'+(status.completed||current===1?'✓':'1')+'</span><b>جرّب الفكرة</b></li><li class="'+(status.completed?'done':current===1?'current':'')+'" '+(current===1?'aria-current="step"':'')+'><span aria-hidden="true">'+(status.completed?'✓':'2')+'</span><b>تأكّد من فهمك</b></li><li class="'+(status.completed?'done':status.passed?'ready':'')+'"><span aria-hidden="true">'+(status.completed?'✓':'3')+'</span><b>'+(status.completed?'الوحدة مكتملة':status.passed?'أكمل الوحدة':'ثبّت تعلّمك')+'</b></li></ol><p class="pm-step-guidance">'+(status.completed?'الوحدة مكتملة ومحفوظة. تقدر ترجع لأي خطوة للمراجعة.':status.passed?'اجتزت السؤال. اضغط «أكملت الدرس» لتثبيت الإكمال والانتقال للوحدة التالية.':current===1?'جاوب عن سؤال الفهم. الإكمال يتثبّت بعد الإجابة الصحيحة وتأكيدك.':'جرّب الفكرة أولًا، ثم انتقل إلى سؤال الفهم.')+'</p></section>';}
function experienceOverall(){const p=getLearningProgress();return '<div class="pm-overall"><div><strong>'+p.completed+' من '+p.total+' وحدات مكتملة</strong><span>'+p.percentage+'%</span></div>'+experienceTrack(p.percentage,'الوحدات المكتملة')+'<div class="pm-legend"><span><i class="legend-complete"></i>مكتمل</span><span><i class="legend-started"></i>قيد المراجعة</span><span><i></i>لم يبدأ</span></div></div>';}
const renderBeforeExperience=render;
render=function(keep=false){const previous=experienceRenderedScope;if(previous)experienceCaptureView(previous);if(experienceResetting&&path==='/')experienceResetting=false;renderBeforeExperience(keep);experienceMarkLesson();const id=experienceLessonId();if(id){const main=$('.lesson-main'),heading=$('.page-heading',main);heading.insertAdjacentHTML('afterend',experienceLessonBar(id));document.querySelectorAll('.sidebar-lesson').forEach(a=>{const l=lessons.find(l=>a.hash.includes('/'+l.id+'/'));if(!l)return;const state=experienceLessonStatus(l.id);a.classList.add('pm-sidebar',state.completed?'is-complete':state.visited?'is-started':'is-new');a.setAttribute('aria-label',l.title+'، '+state.label);const marker=a.querySelector('span');if(marker)marker.textContent=state.completed?'✓':state.visited?'◐':String(lessons.indexOf(l)+1);a.insertAdjacentHTML('beforeend','<small class="pm-sidebar-state">'+state.label+'</small>');});const complete=$('.lesson-complete');if(complete&&P.completed.includes(id)){complete.classList.add('pm-completion-confirmed');complete.querySelector('h3').textContent='✓ الوحدة مكتملة ومحفوظة';}if(complete&&!P.completed.includes(id)&&experienceLessonStatus(id).passed){complete.classList.add('pm-ready-to-complete');complete.querySelector('h3').textContent='اجتزت السؤال. باقي تثبيت الإكمال.';complete.querySelector('p').textContent='اضغط «أكملت الدرس» ليصير تقدّم هذه الوحدة مكتملًا.';}}
document.querySelectorAll('.nb-contents-heading,.nb-catalog>.page-heading').forEach(el=>el.insertAdjacentHTML('beforeend',experienceOverall()));const scope=experienceScope(),view=experience.views[scope],changed=scope!==previous;experienceRenderedScope=scope;experienceRestoring=true;let helped=false;document.querySelectorAll('#main details').forEach((d,i)=>{const key=d.id||'detail-'+i;const local=viewportTransaction?.preserve?viewportTransaction.details:null;if(local&&Object.prototype.hasOwnProperty.call(local,key)||view){let open=local&&Object.prototype.hasOwnProperty.call(local,key)?!!local[key]:!!view.details[key];if(d.classList.contains('ux-help')&&open){if(helped)open=false;else helped=true;}d.open=open;}else if(changed&&!viewportTransaction?.preserve)d.open=false;});experienceRestoring=false;experiencePersist(false);if(changed&&view&&!viewportTransaction?.preserve){const restoreEpoch=viewportEpoch;requestAnimationFrame(()=>{if(experienceRenderedScope!==scope||restoreEpoch!==viewportEpoch)return;const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);scrollTo({top:Math.min(view.scroll,max),behavior:'instant'});experienceUpdateReading();});}else experienceUpdateReading();};
function experienceUpdateReading(){const id=experienceLessonId(),header=$('#navigation');let line=$('#pm-reading-line');if(!line){line=document.createElement('div');line.id='pm-reading-line';line.className='pm-reading-line';line.innerHTML='<span></span>';line.setAttribute('role','progressbar');line.setAttribute('aria-label','موضعك في صفحة الدرس، وليس نسبة الإكمال');line.setAttribute('aria-valuemin','0');line.setAttribute('aria-valuemax','100');header.appendChild(line);}line.hidden=!id;if(!id)return;const main=$('.lesson-main');if(!main)return;const start=main.getBoundingClientRect().top+scrollY-header.offsetHeight,extent=Math.max(1,main.scrollHeight-(innerHeight-header.offsetHeight));const percentage=Math.max(0,Math.min(100,Math.round((scrollY-start)/extent*100)));line.setAttribute('aria-valuenow',String(percentage));line.firstElementChild.style.width=percentage+'%';}
document.addEventListener('input',e=>{if(e.target.matches('input,select,textarea'))experiencePersist();});document.addEventListener('change',e=>{if(e.target.matches('input,select,textarea'))experiencePersist();});
document.addEventListener('click',e=>{const target=e.target.closest?.('[data-act],[data-ux],[data-notebook]');if(target)experiencePersist();});
document.addEventListener('toggle',e=>{if(e.target.matches?.('#main details')&&!experienceRestoring){clearTimeout(experienceSaveTimer);markPersistencePending(EXPERIENCE_KEY);experienceSaveTimer=setTimeout(()=>experiencePersist(),0);}},true);
addEventListener('scroll',()=>{cancelAnimationFrame(experienceScrollFrame);experienceScrollFrame=requestAnimationFrame(experienceUpdateReading);clearTimeout(experienceSaveTimer);markPersistencePending(EXPERIENCE_KEY);experienceSaveTimer=setTimeout(()=>experiencePersist(),180);},{passive:true});addEventListener('resize',experienceUpdateReading);addEventListener('pagehide',()=>experiencePersist());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')experiencePersist();});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-act="confirm-reset"]');if(!b)return;experienceResetting=true;experience=experienceFresh();experienceRenderedScope='';for(const key of Object.keys(UI))delete UI[key];Object.assign(UI,JSON.parse(JSON.stringify(experienceDefaults)));UX.step=0;UX.route='';UX.lastContext='';try{localStorage.removeItem(EXPERIENCE_KEY);localStorage.removeItem(UX_KEY);}catch{}},true);


notebookContinue=function(){const started=Object.values(experience.lessons).some(l=>l.visited);if(!started&&!getLearningProgress().completed&&!P.practice.length&&!P.draft)return '';const route=P.draft?'/mock-exam/':UX.lastContext&&experienceRoute(UX.lastContext)?UX.lastContext:'/learn/'+P.currentLesson+'/';const lesson=lessons.find(l=>route.split('?')[0]==='/learn/'+l.id+'/'),state=lesson?experienceLessonStatus(lesson.id):null;const detail=P.draft?'اختبارك الجاري وإجاباتك محفوظة.':lesson?lesson.title+' · '+(state.completed?'مكتمل':state.detail):getLearningProgress().completed+' من '+lessons.length+' وحدات مكتملة.';return '<a class="nb-continue" href="#'+esc(route)+'"><span class="nb-continue-dot" aria-hidden="true"></span><span><strong>نكمل من آخر مرة؟</strong><small>'+esc(detail)+'</small></span><span aria-hidden="true">←</span></a>';};


// Clear persistent choices, cinematic TGN cover and a student-only answer overview.
const homeBeforeClarity=homeView;
homeView=function(){const host=document.createElement('div');host.innerHTML=homeBeforeClarity();const oldCover=host.querySelector('.nb-cover');if(!oldCover)return host.innerHTML;const scratch=oldCover.querySelector('.nb-scratch');const section=document.createElement('section');section.className='nx-hero';section.id='hero';section.innerHTML='<div class="nx-hero-picture" aria-hidden="true"></div><div class="nx-hero-content nb-width"><div class="nx-hero-copy"><span class="nx-eyebrow"><i aria-hidden="true"></i>تقن 221 · مراجعة البايثون</span><h1>افهم الفكرة.<br><span>واختبر نفسك بثقة.</span></h1><p>مراجعة تجمع الأساسيات، وأسئلة الامتحان، واختبارًا تعرف فيه مستواك. كل خطوة واضحة، وتقدّمك يبقى معك.</p><div class="nx-hero-actions"><a class="nx-action nx-action-gold" href="#/learn/'+P.currentLesson+'/"><span>ابدأ المراجعة</span><i aria-hidden="true">←</i></a><a class="nx-action nx-action-dark" href="#journey"><span>استكشف المحتوى</span><i aria-hidden="true">↓</i></a></div>'+notebookContinue()+'</div></div><div class="nx-hero-foot nb-width"><a href="#journey">خذها فكرة، فكرة <span aria-hidden="true">↓</span></a><span>'+getLearningProgress().completed+' من '+lessons.length+' وحدات مكتملة</span><span>تعلّم على راحتك. تقدّمك محفوظ.</span></div>';oldCover.replaceWith(section);if(scratch){const trial=document.createElement('section');trial.className='nx-try-section nb-width';trial.innerHTML='<div class="nx-try-copy"><span class="nb-section-label">جرّب قبل ما تبدأ</span><h2>علامة صغيرة.<br>نتيجة مختلفة.</h2><p>نفس الرقمين، بثلاث عمليات. غيّر العلامة وشوف كيف يتغيّر الناتج.</p><a class="nb-quiet-link" href="#/learn/operations/">افهم العمليات بالتجربة <span aria-hidden="true">←</span></a></div>';trial.appendChild(scratch);const index=host.querySelector('.nb-contents');index.after(trial);}return host.innerHTML;};
const mockBeforeClarity=mockView;
mockView=function(){const host=document.createElement('div');host.innerHTML=mockBeforeClarity();if(!P.draft)return host.innerHTML;const qs=draftQuestions(),q=qs[P.draft.index],answer=P.draft.answers[q.id],group=host.querySelector('.assessment-question .answer-options');if(!group)return host.innerHTML;group.setAttribute('role','radiogroup');group.setAttribute('aria-label','اختر إجابة واحدة، ويمكنك تغييرها قبل التسليم');group.querySelectorAll('[data-act="mock-answer"]').forEach((option,i)=>{const chosen=option.dataset.option===answer;const text=option.querySelector('bdi');if(text)text.setAttribute('dir',/[\u0600-\u06ff]/.test(option.dataset.option)?'auto':'ltr');option.classList.toggle('nx-student-selected',chosen);option.setAttribute('role','radio');option.removeAttribute('aria-pressed');option.setAttribute('aria-checked',String(chosen));option.setAttribute('tabindex',chosen||!answer&&i===0?'0':'-1');option.setAttribute('aria-label',String.fromCharCode(65+i)+': '+option.dataset.option+(chosen?'، اختيارك الحالي':''));option.querySelectorAll(':scope > span[aria-hidden]').forEach(el=>el.remove());const indicator=document.createElement('span');indicator.className='nx-choice-indicator';indicator.setAttribute('aria-hidden','true');indicator.textContent='';option.appendChild(indicator);if(chosen){const label=document.createElement('span');label.className='nx-choice-label';label.textContent='اختيارك';option.appendChild(label);}});if(answer){const receipt=document.createElement('div');receipt.className='nx-answer-receipt';receipt.innerHTML='<span class="nx-receipt-label">إجابتك المختارة</span><strong><span class="nx-receipt-letter">'+String.fromCharCode(65+q.options.indexOf(answer))+'</span><bdi dir="auto">'+esc(answer)+'</bdi></strong>';group.after(receipt);}return host.innerHTML;};
const mapBeforeClarity=questionMapButtons;
questionMapButtons=function(){if(!P.draft)return '';const d=P.draft,qs=draftQuestions(),count=qs.filter(q=>isAnswered(q,d.answers[q.id])).length;return mapBeforeClarity()+'<details class="nx-answer-overview"><summary><span>إجاباتك المحفوظة <bdi>'+count+' / '+qs.length+'</bdi></span><span aria-hidden="true">+</span></summary><p>هذه اختياراتك فقط. تظهر الإجابات الصحيحة بعد تأكيد التسليم.</p><ol>'+qs.map((q,i)=>'<li><button class="nx-answer-overview-row" data-act="mock-index" data-index="'+i+'"><span class="nx-overview-number">'+(i+1)+'</span><span><strong>'+esc(q.prompt)+'</strong><small class="'+(d.answers[q.id]?'has-choice':'no-choice')+'">'+(d.answers[q.id]?'<bdi>'+esc(E.display(q,d.answers[q.id]))+'</bdi>':'لم تجب عن هذا السؤال بعد')+'</small></span><span class="nx-overview-mark">'+(d.flags.includes(q.id)?'⚑':d.answers[q.id]?'•':'—')+'</span></button></li>').join('')+'</ol></details>';};
const renderBeforeClarity=render;
render=function(keep=false){renderBeforeClarity(keep);if(path.startsWith('/mock-exam')&&P.draft){const receipt=$('.nx-answer-receipt'),notice=$('.nb-draft-status');if(receipt&&notice)receipt.appendChild(notice);}};
document.addEventListener('keydown',e=>{const current=e.target.closest?.('[data-act="mock-answer"]');if(!current||!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key)||!P.draft)return;e.preventDefault();const options=Array.from(document.querySelectorAll('.assessment-question [data-act="mock-answer"]'));const old=options.indexOf(current);let index;if(e.key==='Home')index=0;else if(e.key==='End')index=options.length-1;else index=(old+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+options.length)%options.length;const option=options[index],value=option.dataset.option;option.click();const next=Array.from(document.querySelectorAll('[data-act="mock-answer"]')).find(b=>b.dataset.option===value);next?.focus({preventScroll:true});});


function clarityAnswerDirection(root){root.querySelectorAll('.nx-answer-receipt bdi,.nx-answer-overview .has-choice bdi').forEach(el=>el.setAttribute('dir',/[\u0600-\u06ff]/.test(el.textContent)?'auto':'ltr'));}
const renderBeforeAnswerDirection=render;render=function(keep=false){renderBeforeAnswerDirection(keep);clarityAnswerDirection(document);};
const dialogBeforeAnswerDirection=dialog;dialog=function(title,description,body){dialogBeforeAnswerDirection(title,description,body);clarityAnswerDirection(document.getElementById('dialog'));};


// One progress language: current blue, saved green, pending gray, review amber.
function journeyAnswerCount(n){return n===0?'لم تحدّد إجابات بعد':n===1?'إجابة واحدة محفوظة':n===2?'إجابتان محفوظتان':n<=10?n+' إجابات محفوظة':n+' إجابة محفوظة';}
function journeyExamProgress(){const d=P.draft,qs=draftQuestions(),n=qs.length,current=d.index+1,answered=qs.filter(q=>isAnswered(q,d.answers[q.id])).length,flags=qs.filter(q=>d.flags.includes(q.id)).length,remaining=n-answered,percent=Math.round(answered/n*100);return '<section class="jt-exam-progress" aria-label="موقعك وتقدّمك في المحاولة"><div class="jt-progress-top"><div class="jt-current"><span>أنت عند السؤال</span><strong><bdi>'+current+'</bdi><small>من '+n+'</small></strong></div><div class="jt-saved '+(answered===n?'is-finished':'')+'"><span>'+(storageError?'إجابات محدّدة':'إجابات محفوظة')+'</span><strong><bdi>'+answered+'</bdi><small>/ '+n+'</small></strong></div><div class="jt-remaining"><span>دون إجابة</span><strong>'+remaining+'</strong></div><div class="jt-review '+(flags?'has-flags':'')+'"><span>للمراجعة ⚑</span><strong>'+flags+'</strong></div></div><div class="jt-progress-summary"><strong>'+(answered===n?'اكتملت إجاباتك. راجعها قبل التسليم.':journeyAnswerCount(answered)+'. يمكنك تعديلها.')+'</strong><span>'+percent+'% من الأسئلة</span></div><div class="jt-answer-track" role="progressbar" aria-label="الأسئلة التي لها إجابة محفوظة" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+answered+'"><span style="width:'+percent+'%"></span></div><div class="jt-question-trail" aria-hidden="true">'+qs.map((q,i)=>'<span class="'+(d.answers[q.id]?'is-answered ':'')+(i===d.index?'is-current ':'')+(d.flags.includes(q.id)?'is-flagged':'')+'">'+(i===d.index?'<i>'+(i+1)+'</i>':'')+'</span>').join('')+'</div><div class="jt-progress-bottom"><div class="jt-key"><span><i class="key-current"></i>مكانك الآن</span><span><i class="key-saved"></i>له إجابة</span><span><i></i>متبقّي</span><span><i class="key-review"></i>معلّم للمراجعة</span></div>'+button('mock-map-dialog','خريطة الأسئلة وإجاباتك','','text-button')+'</div></section>';}
const ACHIEVEMENT_KEY='tgn221.achievements.v1';
let learningAwards={version:1,earned:{},initialized:false},newLearningAwards=[],lastAwardAnnouncement="";
try{const saved=JSON.parse(localStorage.getItem(ACHIEVEMENT_KEY)||'null');if(saved?.version===1&&saved.earned&&typeof saved.earned==='object')learningAwards={version:1,earned:saved.earned,initialized:!!saved.initialized};}catch{}
function journeyMilestones(){const complete=new Set(P.completed),full=P.attempts.filter(a=>attemptQuestions(a).length===22),firstCorrect=P.practice.some(a=>a.correct);return [{id:'first-correct',title:'أول خطوة صحيحة',goal:'أجب عن نشاط تدريبي بشكل صحيح.',done:firstCorrect},{id:'first-unit',title:'وحدة مكتملة',goal:'اجتز سؤال الفهم وثبّت إكمال أول وحدة.',done:complete.size>=1},{id:'foundations',title:'أساس متين',goal:'أكمل وحدات المراجعة الست.',done:getLearningProgress().completed===lessons.length},{id:'previous-exam',title:'طبّقت على الورقة',goal:'أنهِ الأسئلة الأربعة في الامتحان السابق بنجاح.',done:originalStageProgress()===4},{id:'first-attempt',title:'أنهيت محاولتك',goal:'سلّم اختبارك التجريبي واطّلع على النتيجة.',done:P.attempts.length>0},{id:'readiness',title:'جاهزية قوية',goal:'حقّق 80% أو أكثر في اختبار شامل.',done:full.some(a=>score(attemptQuestions(a),a.answers).percent>=80)},{id:'improvement',title:'خطوة للأمام',goal:'ارفع نتيجتك في محاولتين شاملتين متتاليتين.',done:full.some((a,i)=>i>0&&score(attemptQuestions(a),a.answers).percent>score(attemptQuestions(full[i-1]),full[i-1].answers).percent)}];}
function journeySaveAwards(){try{writeVerified(ACHIEVEMENT_KEY,JSON.stringify(learningAwards));}catch{storageError=true;}}
function journeyUpdateAwards(){const fresh=[];for(const award of journeyMilestones())if(award.done&&!learningAwards.earned[award.id]){learningAwards.earned[award.id]={at:new Date().toISOString()};if(learningAwards.initialized)fresh.push(award.id);}learningAwards.initialized=true;journeySaveAwards();if(fresh.length)newLearningAwards=fresh;}
function journeyAwardIcon(unlocked){return '<span class="jt-award-mark '+(unlocked?'unlocked':'')+'" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m8 15-2 7 6-3 6 3-2-7"/><circle cx="12" cy="9" r="7"/>'+(unlocked?'<path d="m9 9 2 2 4-4"/>':'<path d="M10 9h4"/>')+'</svg></span>';}
function journeyAchievements(){if(path.split('?')[0]!=='/')return '';const awards=journeyMilestones(),earned=awards.filter(a=>learningAwards.earned[a.id]);return '<details class="jt-achievements" id="journey-achievements"><summary><span>'+journeyAwardIcon(earned.length>0)+'<span><strong>إنجازاتك في المراجعة</strong><small>'+earned.length+' من '+awards.length+' إنجازات · تُفتح مع تقدّمك</small></span></span><span class="jt-awards-open" aria-hidden="true">+</span></summary><div class="jt-awards-grid">'+awards.map(a=>{const unlocked=!!learningAwards.earned[a.id];return '<article class="jt-award '+(unlocked?'is-earned':'is-locked')+'">'+journeyAwardIcon(unlocked)+'<div><h3>'+a.title+'</h3><p>'+a.goal+'</p><span>'+(unlocked?'✓ حقّقته':'هدفك القادم')+'</span></div></article>';}).join('')+'</div></details>';}
function journeyCelebrate(){if(!newLearningAwards.length||P.draft&&path.startsWith('/mock-exam'))return '';const signature=newLearningAwards.join('|');if(signature===lastAwardAnnouncement)return '';lastAwardAnnouncement=signature;if(path.startsWith('/learn/')&&newLearningAwards.some(id=>id==='first-unit'||id==='foundations'))return '';const names=journeyMilestones().filter(a=>newLearningAwards.includes(a.id)).map(a=>a.title).join(' · ');queueMicrotask(()=>{toast('إنجاز جديد: '+names);toastNode.dataset.tone='success';});return '';}
function journeyStyleButtons(root=document){root.querySelectorAll('.nx-action-gold,#nav-start,.button:not(.secondary):not(.danger),[data-act=submit-dialog]').forEach(el=>{if(el.dataset.journeyButton)return;const label=el.textContent.replace(/[↖↗←→✓↺]+\s*$/g,'').trim();if(!label)return;el.dataset.journeyButton='true';el.classList.add('jt-capsule');const mark=el.dataset.act==='loop-play'?'▶':el.dataset.act==='complete-lesson'||el.dataset.act==='confirm-submit'?'✓':'←';el.innerHTML='<span class="jt-button-label">'+esc(label)+'</span><span class="jt-button-fill" aria-hidden="true"></span><span class="jt-button-arrow" aria-hidden="true"><span class="jt-arrow-clip"><span class="jt-arrow-row"><i>'+mark+'</i><i>'+mark+'</i></span></span></span>';});}
const renderBeforeJourney=render;
render=function(keep=false){renderBeforeJourney(keep);journeyUpdateAwards();if(path.startsWith('/mock-exam')&&P.draft){const old=$('.exam-progress-row');if(old){old.classList.add('jt-progress-host');old.innerHTML=journeyExamProgress();}const label=$('#assessment-nav-label');if(label){const d=P.draft,qs=draftQuestions(),n=qs.filter(q=>isAnswered(q,d.answers[q.id])).length;label.innerHTML='<strong>السؤال '+(d.index+1)+' من '+qs.length+'</strong><small>'+(storageError?'الحفظ غير متاح':journeyAnswerCount(n))+'</small>';}const actions=$('.assessment-mobile-actions');if(actions)actions.classList.add('jt-compact-actions');}else{let place;if(path==='/')place=$('.nb-contents');else if(/^\/learn\/?$/.test(path))place=$('.nb-catalog');else if(path.startsWith('/results'))place=$('.performance-story');else if(path.startsWith('/learn/'))place=$('.lesson-main');else if(path.startsWith('/exam'))place=$('.page-content');if(place){const wrap=document.createElement('div');wrap.className='jt-awards-area';wrap.innerHTML=journeyCelebrate()+journeyAchievements();place.appendChild(wrap);const banner=wrap.querySelector('.jt-new-award');if(banner){const feedback=Array.from(document.querySelectorAll('.lesson-tool .feedback,.question-specific .feedback')).find(e=>e.getClientRects().length);const completion=document.querySelector('.lesson-complete');const result=document.querySelector('.result-hero');if(path.startsWith('/learn/')&&UX.step===0&&feedback)feedback.after(banner);else if(path.startsWith('/learn/')&&completion)completion.before(banner);else if(path.startsWith('/exam')&&feedback)feedback.after(banner);else if(path.startsWith('/results')&&result)result.after(banner);}}}
if(path.startsWith('/exam'))document.querySelectorAll('.exam-tabs button').forEach((b,i)=>{const ids=DATA.pastQuestions.filter(q=>q.group===i+1).map(q=>q.id);const done=ids.every(id=>P.practice.some(a=>a.questionId===id&&a.correct)),tried=ids.some(id=>P.practice.some(a=>a.questionId===id));b.classList.add(done?'jt-tab-complete':tried?'jt-tab-started':'jt-tab-new');const state=document.createElement('em');state.className='jt-tab-state';state.textContent=done?'✓ تمت المراجعة':tried?'◐ قيد المراجعة':'لم تبدأ بعد';b.appendChild(state);});const achievementDetails=document.getElementById('journey-achievements');if(achievementDetails&&experience.views[experienceScope()]?.details?.['journey-achievements'])achievementDetails.open=true;journeyStyleButtons();window.dispatchEvent(new CustomEvent('tgn:state'));};
const dialogBeforeJourney=dialog;dialog=function(title,description,body){dialogBeforeJourney(title,description,body);journeyStyleButtons(document.getElementById('dialog'));};
document.addEventListener('click',e=>{if(e.target.closest?.('[data-journey="dismiss-award"]')){newLearningAwards=[];document.querySelectorAll('.jt-new-award').forEach(el=>el.remove());}});
document.addEventListener('click',e=>{if(e.target.closest?.('[data-act="confirm-reset"]')){learningAwards={version:1,earned:{},initialized:false};newLearningAwards=[];lastAwardAnnouncement='';try{localStorage.removeItem(ACHIEVEMENT_KEY);}catch{}}},true);

// A single viewport transaction covers local clicks, inputs and native disclosures.
let viewportTransaction=null,viewportEpoch=0,viewportRootMinimum=null,viewportReserve=null,viewportNavigationIntent=false;
function viewportRoute(){return path.split('?')[0].replace(/\/$/,'')||'/';}
function viewportReserveNode(){
 if(!viewportReserve?.isConnected){viewportReserve=document.createElement('div');viewportReserve.id='viewport-scroll-reserve';viewportReserve.setAttribute('aria-hidden','true');viewportReserve.inert=true;document.getElementById('site').insertBefore(viewportReserve,document.getElementById('footer'));}
 return viewportReserve;
}
function viewportHoldHeight(){
 const root=document.documentElement;if(!viewportRootMinimum)viewportRootMinimum={value:root.style.getPropertyValue('min-height'),priority:root.style.getPropertyPriority('min-height')};
 root.style.setProperty('min-height',Math.max(root.scrollHeight,innerHeight)+'px','important');
}
function viewportReleaseHeight(){if(!viewportRootMinimum)return;const root=document.documentElement,old=viewportRootMinimum;viewportRootMinimum=null;if(old.value)root.style.setProperty('min-height',old.value,old.priority);else root.style.removeProperty('min-height');}
function viewportNestedState(){
 const records=[];for(const selector of ['#main .table-scroll','#main .code-window pre','#main .execution-timeline>div[role=group]','#dialog'])document.querySelectorAll(selector).forEach((node,index)=>{if(node.getClientRects().length&&(node.scrollLeft||node.scrollTop))records.push({selector,index,left:node.scrollLeft,top:node.scrollTop,text:node.tagName==='PRE'?node.textContent:''});});return records;
}
function viewportKeepSpace(y){
 const node=viewportReserveNode();node.style.height='0px';
 const intrinsic=Math.max(document.body.scrollHeight,document.body.offsetHeight,Math.ceil(document.body.getBoundingClientRect().bottom+scrollY));
 const missing=Math.max(0,Math.ceil(y+innerHeight-intrinsic));node.style.height=missing?missing+'px':'0px';
}
function viewportRestore(tx){
 if(viewportTransaction!==tx||tx.cancelled)return;
 if(tx.route!==viewportRoute()||tx.width!==innerWidth||tx.height!==innerHeight){viewportCancel(false);return;}
 viewportHoldHeight();viewportKeepSpace(tx.y);viewportReleaseHeight();window.scrollTo({left:tx.x,top:tx.y,behavior:'instant'});
 if(tx.scope===experienceScope())for(const record of tx.nested){const node=document.querySelectorAll(record.selector)[record.index];if(node?.getClientRects().length&&(!record.text||node.textContent===record.text)){node.scrollLeft=record.left;node.scrollTop=record.top;}}
}
function viewportCancel(clearSpace=false){
 const tx=viewportTransaction;if(tx)tx.cancelled=true;viewportTransaction=null;viewportEpoch++;
 if(viewportRootMinimum){viewportKeepSpace(scrollY);viewportReleaseHeight();}
 if(clearSpace&&viewportReserve)viewportReserve.style.height='0px';
}
function viewportBegin(){
 viewportNavigationIntent=false;
 if(viewportTransaction)viewportTransaction.cancelled=true;
 const tx={preserve:true,epoch:++viewportEpoch,route:viewportRoute(),scope:experienceScope(),x:scrollX,y:scrollY,width:innerWidth,height:innerHeight,nested:viewportNestedState(),cancelled:false};
 viewportTransaction=tx;viewportHoldHeight();let frames=0;
 const settle=()=>{if(viewportTransaction!==tx||tx.cancelled)return;viewportRestore(tx);if(viewportTransaction!==tx)return;if(++frames<3)requestAnimationFrame(settle);else viewportTransaction=null;};requestAnimationFrame(settle);return tx;
}
function viewportIsNavigation(control){
 if(control.tagName==='A')return true;
 if(control.dataset.ux==='lesson-step')return true;
 return ['start-exam','confirm-submit','confirm-reset','confirm-targeted','confirm-restart','mock-index','mock-next','mock-prev'].includes(control.dataset.act);
}
function initializeViewportStability(){
 document.addEventListener('click',event=>{
  const control=event.target.closest?.('a,button,summary,input,select,textarea,[role=button]');if(!control){if(document.getElementById('dialog').open&&event.target===document.getElementById('dialog'))viewportBegin();return;}if(control.disabled)return;
  if(viewportIsNavigation(control)){viewportCancel(true);viewportNavigationIntent=true;setTimeout(()=>viewportNavigationIntent=false,0);return;}
  viewportBegin();
 },true);
 for(const event of ['input','change'])document.addEventListener(event,e=>{if(e.target.matches?.('input,select,textarea'))viewportBegin();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('dialog').open){viewportBegin();return;}const interactive=e.target.closest?.('a,button,summary,input,select,textarea,[role=button]');if(e.key==='Tab'||e.metaKey||e.ctrlKey||!interactive&&[' ','PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))viewportCancel(false);},true);
 for(const event of ['wheel','touchmove'])addEventListener(event,()=>viewportCancel(false),{passive:true,capture:true});
 addEventListener('resize',()=>viewportCancel(false));addEventListener('hashchange',()=>viewportCancel(true),true);
 addEventListener('scroll',()=>{
  if(viewportTransaction||viewportRootMinimum||!viewportReserve)return;const old=parseFloat(viewportReserve.style.height)||0;if(!old)return;
  const intrinsic=Math.max(document.body.scrollHeight,document.body.offsetHeight)-old,needed=Math.max(0,Math.ceil(scrollY+innerHeight-intrinsic));if(needed<old)viewportReserve.style.height=needed?needed+'px':'0px';
 },{passive:true});
}
const renderBeforeStableInteraction=render;
render=function(keep=false){
 const tx=keep&&!viewportNavigationIntent?(viewportTransaction?.route===viewportRoute()?viewportTransaction:viewportBegin()):null;
 if(tx)tx.details=experienceDetails();
 renderBeforeStableInteraction(keep);
 if(tx)viewportRestore(tx);
};


// Trace lifecycle and keyboard controls. No changes to the trace states or marking.
document.addEventListener('toggle',e=>{if(e.target.id==='loop-lab'&&e.target.isConnected&&e.target.open){rememberWorkspace();}if(e.target.id==='loop-lab'&&e.target.isConnected&&!e.target.open&&UI.playing){stopLoop();render(true);}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&UI.playing){stopLoop();render(true);}});
document.addEventListener('keydown',e=>{const current=e.target.closest?.('[data-act="loop-jump"]');if(!current||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();let next=UI.step;if(e.key==='Home')next=0;else if(e.key==='End')next=loopStates.length-1;else next+=e.key==='ArrowLeft'||e.key==='ArrowDown'?1:-1;stopLoop();UI.step=Math.max(0,Math.min(loopStates.length-1,next));render(true);document.querySelector('[data-act="loop-jump"][data-index="'+UI.step+'"]')?.focus({preventScroll:true});});

document.addEventListener('click',e=>{const a=e.target.closest?.('.range-learning-stages a');if(a)document.getElementById(a.hash.slice(1))?.focus({preventScroll:true});});

// The uploaded PDF authenticates locally. Only its reading position is persisted.
const openDigitalBooklet = (() => {
  const panelDialog=document.getElementById('dialog');
  const url=ASSETS['/references/TGN-NOTE.pdf'];
  let session=null,attempt=null,encryptedFile=null;

  const icon=kind=>'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(kind==='lock'?'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>':kind==='eye'?'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>':kind==='hide'?'<path d="m3 3 18 18M10 5.2a13 13 0 0 1 2-.2c6 0 10 7 10 7a19 19 0 0 1-3.2 3.8M6.4 6.4A23 23 0 0 0 2 12s4 7 10 7a13 13 0 0 0 5.6-1.4M10 10a3 3 0 0 0 4 4"/>':'<path d="M20 12H4m6-6-6 6 6 6"/>')+'</svg>';
  const resultIcon=success=>'<svg class="px-result-icon '+(success?'px-result-correct':'px-result-incorrect')+'" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="14.3" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="16" r="11.6" fill="currentColor"/><path d="'+(success?'m9.5 16 4.3 4.2 8.8-9.3':'m11.5 11.5 9 9m0-9-9 9')+'" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const loadingCycle=()=>'<svg class="ba-spinner" viewBox="0 0 32 32" aria-hidden="true" focusable="false" fill="none">'+Array.from({length:12},(_,i)=>'<g transform="rotate('+(i*30)+' 16 16)"><path class="ba-spinner-tick" d="M16 3.5v5" style="--ba-tick:'+i+';--ba-opacity:'+(.2+i*.065).toFixed(3)+'"/></g>').join('')+'</svg>';
  const primary=(label,action,type='button')=>'<button type="'+type+'" data-journey-button="true" class="button ds-action ds-primary jt-capsule" data-booklet="'+action+'"><span class="jt-button-label">'+label+'</span><span class="jt-button-fill" aria-hidden="true"></span><span class="jt-button-arrow" aria-hidden="true">'+icon('arrow')+'</span></button>';

  function message(tone,text){
   const feedback=panelDialog.querySelector('.ba-feedback');
   feedback.dataset.state=tone;
   feedback.innerHTML=(tone==='error'?resultIcon(false):tone==='busy'?loadingCycle():'')+'<span>'+esc(text)+'</span>';
  }
  // Reject typos before transferring the full booklet. The PDF also verifies its own password.
  async function matchesAccessCode(code){
   const salt=Uint8Array.from('9fe665c5c3d80505f185c18d3aeee006'.match(/../g),pair=>parseInt(pair,16));
   const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);
   const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,256);
   return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')==='3ccb1d8c7e535ff67dc0da30216a31685f102a59482cc86082073357bc8b2541';
  }
  function open(){
   if(session){openBookletReader(session);return;}
    dialog('المذكرة الأصلية','أدخل رمز الوصول لفتح نسختك من مذكرة تقن 221.',
      '<div class="ba-panel" data-state="entry"><div class="ba-preview"><img src="'+ASSETS['/reference/cover.webp']+'" width="64" height="91" alt="غلاف مذكرة تقن 221 الرقمية"><div><strong>مذكرة مراجعة الامتحان النهائي</strong><span>إعداد: إبراهيم علي · 14 صفحة</span></div><span class="ba-lock" aria-hidden="true">'+icon('lock')+'</span></div>'+
      '<form class="ba-form" novalidate><label for="booklet-code">رمز الوصول</label><div class="ba-input-wrap"><input id="booklet-code" name="booklet-code" type="password" dir="ltr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="128" aria-describedby="booklet-code-help booklet-code-feedback" required><button type="button" class="ba-reveal" data-booklet="reveal" aria-label="إظهار الرمز" aria-pressed="false">'+icon('eye')+'</button></div><p id="booklet-code-help" class="ba-hint">اكتب الرمز كما وصلك، مع مراعاة الأحرف والرموز.</p><div id="booklet-code-feedback" class="ba-feedback" data-state="idle" role="status" aria-live="polite" aria-atomic="true"><span>لن يُحفظ الرمز على هذا الجهاز.</span></div><div class="ba-actions">'+primary('تحقّق من الرمز','verify','submit')+'<button type="button" class="button secondary" data-act="close-dialog">إلغاء</button></div></form></div>');
    panelDialog.dataset.tone='booklet';
    const heading=panelDialog.querySelector('.nb-dialog-heading');let mark=heading.querySelector('.px-dialog-icon');if(!mark){mark=document.createElement('div');mark.className='px-dialog-icon';mark.setAttribute('aria-hidden','true');heading.prepend(mark);}mark.innerHTML=icon('lock');
    const caption=panelDialog.querySelector('.nb-dialog-label');if(caption)caption.textContent='نسخة تقن الرقمية';
    requestAnimationFrame(()=>{if(panelDialog.open&&panelDialog.dataset.tone==='booklet')panelDialog.querySelector('#booklet-code')?.focus({preventScroll:true});});
  }

  async function verify(event){
   event.preventDefault();
   const panel=event.target.closest('.ba-panel'),input=panel.querySelector('#booklet-code'),submit=panel.querySelector('[data-booklet=verify]');
   if(submit.disabled)return;
   function invalid(text){input.setAttribute('aria-invalid','true');message('error',text);input.focus({preventScroll:true});input.select();}
   if(!input.value){invalid('أدخل رمز الوصول أولًا، ثم حاول مجددًا.');return;}
   const request={task:null,controller:new AbortController()};attempt=request;
   const active=()=>attempt===request&&panelDialog.open&&panel.isConnected;
   const label=submit.querySelector('.jt-button-label');
   panel.dataset.state='busy';submit.disabled=true;label.textContent='يرجى الانتظار';input.readOnly=true;input.removeAttribute('aria-invalid');
   message('busy','جارٍ التحقّق من الرمز…');
   try{
    const matches=await matchesAccessCode(input.value);
    if(!active())return;
    if(!matches)throw new DOMException('Incorrect code','PasswordException');
    message('busy','جارٍ تجهيز المذكرة للقراءة…');
    const api=await import('./assets/pdf-reader/pdf.min.mjs');
    if(!active())return;
    api.GlobalWorkerOptions.workerSrc=new URL('./assets/pdf-reader/pdf.worker.min.mjs',document.baseURI).href;
    if(!encryptedFile){
     const response=await fetch(url,{signal:request.controller.signal});
     if(!response.ok)throw Error('Booklet download failed');
     const file=await response.blob();
     if(!active())return;
     encryptedFile=file;
    }
    const bytes=new Uint8Array(await encryptedFile.arrayBuffer());
    if(!active())return;
    request.task=api.getDocument({data:bytes,password:input.value,isEvalSupported:false});
    const pdf=await request.task.promise;
    const dimensions=[];
    for(let index=1;index<=pdf.numPages;index++){
     if(!active())return;
     const page=await pdf.getPage(index);
     const {width,height}=page.getViewport({scale:1});
     dimensions.push({width,height});
    }
    if(!active())return;
    session={pdf,dimensions,url:URL.createObjectURL(encryptedFile),fingerprint:pdf.fingerprints[0]};
    request.task=null;
    input.value='';panel.dataset.state='success';
      panelDialog.querySelector('#dialog-description').textContent='نسختك جاهزة للقراءة. افتح المذكرة للمتابعة.';
      panel.querySelector('.ba-form').outerHTML='<div class="ba-success" role="status" aria-live="polite">'+resultIcon(true)+'<div><h3>شكرًا لثقتك بنا</h3><p>الرمز صحيح، ومذكرتك جاهزة. نتمنّى لك مراجعة موفّقة.</p></div></div><div class="ba-actions">'+primary('تصفّح المذكرة','open')+'<button type="button" class="button secondary" data-act="close-dialog">إغلاق</button></div><p class="ba-open-hint">تصفّحها هنا، دون مغادرة الموقع أو إدخال الرمز مجددًا.</p>';

    panel.querySelector('[data-booklet=open]').focus({preventScroll:true});
   }catch(error){
    if(!active())return;
    panel.dataset.state='entry';input.readOnly=false;submit.disabled=false;label.textContent='تحقّق من الرمز';
    if(error.name==='PasswordException')invalid('الرمز غير صحيح. تحقّق من الأحرف والرموز وحاول مجددًا.');
    else message('error','تعذّر تحميل المذكرة. تحقّق من الاتصال ثم أعد المحاولة.');
   }finally{if(attempt===request)attempt=null;await request.task?.destroy().catch(()=>{});}
  }
  panelDialog.addEventListener('submit',event=>{if(event.target.matches('.ba-form'))verify(event);});
  panelDialog.addEventListener('input',event=>{
   if(event.target.id!=='booklet-code'||!event.target.hasAttribute('aria-invalid'))return;
   event.target.removeAttribute('aria-invalid');message('idle','يمكنك تعديل الرمز والمحاولة مجددًا.');
  });
  panelDialog.addEventListener('click',event=>{
   const button=event.target.closest('[data-booklet]');if(!button)return;
   if(button.dataset.booklet==='reveal'){
    const field=panelDialog.querySelector('#booklet-code'),visible=field.type==='password';
    field.type=visible?'text':'password';button.setAttribute('aria-pressed',String(visible));
    button.setAttribute('aria-label',visible?'إخفاء الرمز':'إظهار الرمز');button.innerHTML=icon(visible?'hide':'eye');
   }
   if(button.dataset.booklet==='open'&&session){closeDialog();openBookletReader(session);}
  });
  panelDialog.addEventListener('close',()=>{
   if(panelDialog.open)return;
   const request=attempt;attempt=null;request?.controller.abort();
   if(request?.task){request.task.destroy().catch(()=>{});request.task=null;}
   const input=panelDialog.querySelector('#booklet-code');if(input)input.value='';
  });
  window.addEventListener('hashchange',()=>{if(panelDialog.open&&panelDialog.dataset.tone==='booklet')closeDialog();});
let activeReader=null;
const paths={close:'m6 6 12 12M6 18 18 6',next:'M20 12H4m6-6-6 6 6 6',previous:'M4 12h16m-6-6 6 6-6 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',download:'M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4',retry:'M4 4v6h6M4 10a8 8 0 1 1 1 8'};
const readerIcon=kind=>'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+paths[kind]+'"/></svg>';
const tool=(kind,label,extra='')=>'<button type="button" class="br-tool" data-reader="'+kind+'" aria-label="'+label+'" title="'+label+'" '+extra+'>'+readerIcon(kind)+'</button>';
const stateKey='tgn221.booklet.reading.v1';
function openBookletReader(session){
 if(activeReader?.root.open)return;

 const returnFocus=document.activeElement,siteY=scrollY,siteX=scrollX,root=document.createElement('dialog');root.id='booklet-reader';root.className='br-reader';root.setAttribute('aria-labelledby','br-title');root.setAttribute('aria-describedby','br-description');
 let fractionSaved=null,page=1,zoom=1,epoch=0,closed=false,rendering=false,renderTask=null,queue=[],raf=0,resizeTimer=null,saveTimer=null,downloadAnchor=null,lastLayoutWidth=0;
 try{const stored=JSON.parse(localStorage.getItem(stateKey)||'null');if(stored?.fingerprint===session.fingerprint&&Number.isInteger(stored.page)){page=Math.max(1,Math.min(session.pdf.numPages,stored.page));fractionSaved=Number.isFinite(stored.offset)?Math.max(-1,Math.min(1,stored.offset)):0;zoom=[.75,1,1.25,1.5,1.75,2,2.25,2.5].includes(stored.zoom)?stored.zoom:1;}}catch{}
 root.innerHTML='<header class="br-header"><div class="br-heading"><span class="br-course">تقن 221</span><h2 id="br-title">المذكرة الأصلية</h2><p id="br-description">تصفّح الصفحات داخل الموقع.</p></div><div class="br-header-actions">'+tool('download','تنزيل الملف الأصلي')+tool('close','إغلاق المذكرة والعودة للمراجعة')+'</div></header><div class="br-toolbar" role="toolbar" aria-label="أدوات تصفّح المذكرة"><div class="br-page-controls">'+tool('previous','الصفحة السابقة')+'<label class="br-page-label">الصفحة<select id="br-page-select" aria-label="الانتقال إلى صفحة">'+Array.from({length:session.pdf.numPages},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('')+'</select></label><span class="br-page-total">من <bdi>'+session.pdf.numPages+'</bdi></span>'+tool('next','الصفحة التالية')+'</div><div class="br-zoom-controls">'+tool('minus','تصغير الصفحة')+'<output class="br-zoom-label" aria-label="مستوى التكبير">100%</output>'+tool('plus','تكبير الصفحة')+'<button type="button" class="br-fit" data-reader="fit" aria-label="ملاءمة الصفحة للعرض" title="ملاءمة العرض">'+readerIcon('fit')+'<span>ملاءمة العرض</span></button></div></div><div class="br-viewport" tabindex="0" role="region" aria-label="صفحات المذكرة؛ مرّر للقراءة"><div class="br-pages">'+session.dimensions.map((_,i)=>'<section class="br-page" data-page="'+(i+1)+'" aria-label="الصفحة '+(i+1)+' من '+session.pdf.numPages+'"><span class="br-page-placeholder" aria-hidden="true"><span class="br-page-loading"></span></span></section>').join('')+'</div></div><footer class="br-footer"><span class="br-reading-status" role="status" aria-live="polite"></span><span class="br-local-hint">يُحفظ موضع القراءة على هذا الجهاز.</span></footer>';
 document.body.append(root);const viewport=root.querySelector('.br-viewport'),pages=root.querySelector('.br-pages'),items=[...root.querySelectorAll('.br-page')],select=root.querySelector('#br-page-select'),status=root.querySelector('.br-reading-status');
 root.showModal();
 function save(){
  const item=items[page-1];
  const offset=item.offsetHeight?(viewport.scrollTop-item.offsetTop)/item.offsetHeight:0;
  try{localStorage.setItem(stateKey,JSON.stringify({fingerprint:session.fingerprint,page,offset,zoom}));}catch{}
 }
 function writer(){clearTimeout(saveTimer);saveTimer=setTimeout(save,180);}
 function controls(){select.value=String(page);root.querySelector('[data-reader=previous]').disabled=page===1;root.querySelector('[data-reader=next]').disabled=page===session.pdf.numPages;root.querySelector('[data-reader=minus]').disabled=zoom<=.75;root.querySelector('[data-reader=plus]').disabled=zoom>=2.5;root.querySelector('.br-zoom-label').textContent=Math.round(zoom*100)+'%';status.textContent='الصفحة '+page+' من '+session.pdf.numPages;}
 function near(){const top=viewport.scrollTop,bottom=top+viewport.clientHeight;return items.filter(item=>item.offsetTop+item.offsetHeight>=top-viewport.clientHeight*.65&&item.offsetTop<=bottom+viewport.clientHeight*.65).map(item=>Number(item.dataset.page));}
 function discard(item){const canvas=item.querySelector('canvas');if(canvas){canvas.width=0;canvas.height=0;canvas.remove();}item.dataset.ready='false';}
 function schedule(){if(closed)return;const candidates=near(),keep=new Set([...candidates,page-1,page,page+1]);for(const item of items)if(!keep.has(Number(item.dataset.page)))discard(item);queue=[page,...candidates].filter((n,i,a)=>n>=1&&n<=items.length&&a.indexOf(n)===i&&!['true','error'].includes(items[n-1].dataset.ready));drain();}
 async function drain(){
  if(rendering||closed)return;rendering=true;
  while(queue.length&&!closed){const n=queue.shift(),item=items[n-1],generation=epoch;if(item.dataset.ready==='true')continue;
   try{const pdfPage=await session.pdf.getPage(n);if(closed||generation!==epoch)continue;const scale=item.clientWidth/session.dimensions[n-1].width,v=pdfPage.getViewport({scale}),ratio=Math.min(devicePixelRatio||1,2,2400/v.width),canvas=document.createElement('canvas');canvas.width=Math.floor(v.width*ratio);canvas.height=Math.floor(v.height*ratio);canvas.setAttribute('role','img');canvas.setAttribute('aria-label','الصفحة '+n+' من المذكرة');canvas.style.width=v.width+'px';canvas.style.height=v.height+'px';
    renderTask=pdfPage.render({canvasContext:canvas.getContext('2d'),viewport:v,transform:ratio===1?null:[ratio,0,0,ratio,0,0]});await renderTask.promise;renderTask=null;
    if(closed||generation!==epoch){canvas.width=0;continue;}item.querySelector('.br-page-error')?.remove();item.querySelector('canvas')?.remove();item.append(canvas);item.dataset.ready='true';
    if(!item.querySelector('.br-transcript')){const text=await pdfPage.getTextContent();if(!closed&&text.items.length){const span=document.createElement('span');span.className='br-transcript';span.textContent=text.items.map(x=>x.str).filter(Boolean).join(' ');item.append(span);}}
   }catch(error){renderTask=null;if(closed||generation!==epoch||error.name==='RenderingCancelledException')continue;item.dataset.ready='error';if(!item.querySelector('.br-page-error')){const box=document.createElement('div');box.className='br-page-error';box.innerHTML='<p>تعذّر عرض هذه الصفحة.</p><button type="button" data-reader="retry" data-page="'+n+'">إعادة المحاولة</button>';item.append(box);}}
  }
  rendering=false;
 }
 function layout(){
  if(closed)return;lastLayoutWidth=viewport.clientWidth;const old=items[page-1],fraction=old.offsetHeight?(viewport.scrollTop-old.offsetTop)/old.offsetHeight:0;epoch++;renderTask?.cancel();
  const width=Math.round(Math.min(960,Math.max(200,viewport.clientWidth-40))*zoom);pages.style.width=Math.max(viewport.clientWidth,width+40)+'px';for(let i=0;i<items.length;i++){discard(items[i]);items[i].style.width=width+'px';items[i].style.height=(width*session.dimensions[i].height/session.dimensions[i].width)+'px';}
  viewport.scrollTop=Math.max(0,items[page-1].offsetTop+fraction*items[page-1].offsetHeight);viewport.scrollLeft=Math.max(0,(pages.clientWidth-viewport.clientWidth)/2);controls();schedule();
 }
 function jump(n){page=Math.max(1,Math.min(session.pdf.numPages,n));controls();viewport.scrollTo({top:Math.max(0,items[page-1].offsetTop-16),behavior:'instant'});writer();schedule();}
 function scroll(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const top=viewport.scrollTop,bottom=top+viewport.clientHeight;let best=page,area=-1;for(let i=0;i<items.length;i++){const visible=Math.max(0,Math.min(bottom,items[i].offsetTop+items[i].offsetHeight)-Math.max(top,items[i].offsetTop));if(visible>area){area=visible;best=i+1;}}if(best!==page){page=best;controls();}writer();schedule();});}
 const observer=new ResizeObserver(()=>{if(viewport.clientWidth===lastLayoutWidth){schedule();return;}clearTimeout(resizeTimer);resizeTimer=setTimeout(layout,100);});observer.observe(viewport);
 viewport.addEventListener('scroll',scroll,{passive:true});
 select.addEventListener('change',()=>jump(Number(select.value)));
 root.addEventListener('click',event=>{const control=event.target.closest('[data-reader]');if(!control||control.disabled)return;switch(control.dataset.reader){case'close':root.close();break;case'previous':jump(page-1);break;case'next':jump(page+1);break;case'plus':zoom=Math.min(2.5,Math.round((zoom+.25)*100)/100);layout();break;case'minus':zoom=Math.max(.75,Math.round((zoom-.25)*100)/100);layout();break;case'fit':zoom=1;layout();break;case'retry':{const failed=items[Number(control.dataset.page)-1];failed.querySelector('.br-page-error')?.remove();failed.dataset.ready='false';schedule();}break;case'download':downloadAnchor=document.createElement('a');downloadAnchor.href=session.url;downloadAnchor.download='TGN221 NOTE - DIGITAL.pdf';downloadAnchor.click();downloadAnchor=null;break;}});
 root.addEventListener('keydown',event=>{if(event.ctrlKey||event.metaKey||event.altKey||event.target.closest('input,select,button'))return;if(event.key==='ArrowLeft'){event.preventDefault();jump(page+1);}if(event.key==='ArrowRight'){event.preventDefault();jump(page-1);}});
 const closeOnRoute=()=>{if(root.open){save();root.close();}};addEventListener('hashchange',closeOnRoute);
 function close(){if(closed)return;closed=true;removeEventListener('hashchange',closeOnRoute);observer.disconnect();clearTimeout(resizeTimer);clearTimeout(saveTimer);cancelAnimationFrame(raf);renderTask?.cancel();root.remove();if(activeReader?.root===root)activeReader=null;window.scrollTo({left:siteX,top:siteY,behavior:'instant'});if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
 root.addEventListener('close',close,{once:true});
 root.addEventListener('cancel',save);
 root.querySelector('[data-reader=close]').addEventListener('click',save,true);
 window.addEventListener('pagehide',save);
 const removeSaveListener=()=>window.removeEventListener('pagehide',save);
 root.addEventListener('close',removeSaveListener,{once:true});
 activeReader={root,close:()=>{if(root.open)root.close();else close();}};layout();viewport.scrollTop=fractionSaved===null?0:Math.max(0,items[page-1].offsetTop+fractionSaved*items[page-1].offsetHeight);schedule();requestAnimationFrame(()=>root.querySelector('[data-reader=close]')?.focus({preventScroll:true}));return activeReader;
}


  return open;
})();
/* This file is inserted inside the original TGN application closure by build.cjs.
   Original navigation, layout, motion, dialogs and persistence are retained. */
const E=globalThis.TGN221Engine;
const isAnswered=(q,a)=>E.answered(q,a);
if(!lessons.some(l=>l.id===P.currentLesson))P.currentLesson=lessons[0].id;
for(const attempt of [...P.attempts,...(P.draft?[P.draft]:[])])for(const [key,value]of Object.entries(attempt.answers||{}))if(typeof value!=='string'||!mockQuestions.some(q=>q.id===key))delete attempt.answers[key];
correct=E.correct;score=E.score;
findQuestion=id=>Object.values(lessonChecks).find(q=>q.id===id)||DATA.pastQuestions.find(q=>q.id===id);
originalStageProgress=()=>originalGroups.filter((g,i)=>DATA.pastQuestions.filter(q=>q.group===i+1).every(q=>UI.checked[q.id]&&correct(q,UI.answers[q.id]))).length;
recommendationPath=topic=>'/learn/'+lessonFor[topic]+'/';
recommendationReason=(topic,a)=>({count:attemptQuestions(a).filter(q=>q.topic===topic&&!correct(q,a.answers[q.id])).length,text:lessons.find(l=>l.id===topic)?.takeaway||'راجع الفكرة ثم حاول مرة أخرى.'});
experienceRoute=value=>{if(typeof value!=='string'||value.length>220||/[<>"'\\\s]/.test(value))return '';const base=value.split('?')[0];return ['/', '/learn','/learn/','/exam/','/exam','/mock-exam/','/mock-exam','/results/','/results',...lessons.flatMap(l=>['/learn/'+l.id,'/learn/'+l.id+'/'])].includes(base)?value:'';};
function nextCourseRoute(){const next=lessons.find(l=>!P.completed.includes(l.id));return next?'/learn/'+next.id+'/':'/mock-exam/';}
function fieldAnswers(q,answer,mode='review',checked=false){const a=E.parts(q,answer),readOnly=checked?'disabled':'';
 const makeField=f=>`<input class="code-blank ${checked?(E.fieldCorrect(q,f,a[f.key],a)?'nb-input-correct':'nb-input-incorrect'):''}" dir="ltr" spellcheck="false" autocomplete="off" data-course-field="${q.id}" data-field-key="${f.key}" data-field-mode="${mode}" aria-label="${esc(f.label)}" ${checked?'aria-invalid="'+!E.fieldCorrect(q,f,a[f.key],a)+'"':''} value="${esc(a[f.key]||'')}" maxlength="500" ${readOnly}>`;
 if(q.template)return `<div class="completion-code t221-completion" dir="ltr">${q.template.split(/(\{\{\w+\}\})/g).map(part=>{const match=/^\{\{(\w+)\}\}$/.exec(part);if(!match)return esc(part);return makeField(q.fields.find(f=>f.key===match[1]));}).join('')}</div>`;
 return `<div class="t221-fields">${q.fields.map(f=>`<label class="field-label"><span>${esc(f.label)}</span>${makeField(f)}</label>`).join('')}</div>`;
}
const inheritedQuestion=question;
question=function(q){
 if(!q.fields)return inheritedQuestion(q);
 const a=UI.answers[q.id]||'',checked=!!UI.checked[q.id];
 return `<div class="practice-question" data-question="${q.id}">
  <h3>${esc(q.prompt)}</h3>${!q.template&&q.code?code(q.code):''}${fieldAnswers(q,a,'review',checked)}
  <p class="nb-answer-instruction">${checked?'درجتك التدريبية: '+E.earned(q,a).toFixed(2).replace(/\.00$/,'')+' / '+q.marks:'أكمل جميع الحقول، ثم تحقّق منها.'}</p>
  <div class="actions">${checked?button('course-retry',exerciseCopy.retry,`data-qid="${q.id}"`,'button secondary'):button('course-check',exerciseCopy.check,`data-qid="${q.id}"`)}</div>
 </div>`;
};
function graphSVG(kind,showCaption=true){const distance=kind==='distance';const lines=Array.from({length:7},(_,i)=>`<path d="M${50+i*42} 25V280M50 ${280-i*38}H320"/>`).join('');
return `<figure class="t221-graph"><svg viewBox="0 0 380 330" role="img" aria-label="${distance?'النقطتان A(5,6) وB(2,4)، والضلعان الأفقي والرأسي والوتر بينهما':'My Plot: y = |x + 1| من x=10 إلى30، خط من (10,11) إلى(30,31)'}" dir="ltr"><g class="t221-grid">${lines}</g><path class="t221-axis" d="M50 20V280H340"/><text x="344" y="287">x</text><text x="34" y="20">y</text>${distance?`<path class="t221-dashed horizontal" d="M134 128H260"/><path class="t221-dashed vertical" d="M260 128V52"/><path class="t221-line" d="M134 128L260 52"/><circle cx="134" cy="128" r="5"/><circle cx="260" cy="52" r="5"/><text x="118" y="155">B(2,4)</text><text x="241" y="39">A(5,6)</text><text x="175" y="120">Δx = 3</text><text x="270" y="95">Δy = 2</text>${Array.from({length:7},(_,i)=>`<text x="${47+i*42}" y="301">${i}</text><text x="29" y="${285-i*38}">${i}</text>`).join('')}`:`<path class="t221-line" d="M50 267L302 27"/><g class="t221-endpoints"><text x="60" y="268">(10, 11)</text><text x="228" y="32">(30, 31)</text></g><text x="155" y="17">My Plot</text>${[10,15,20,25,30].map((n,i)=>`<text x="${42+i*63}" y="302">${n}</text>`).join('')}<text x="13" y="272">11</text><text x="13" y="151">21</text><text x="13" y="32">31</text>`}</svg>${showCaption?`<figcaption dir="ltr">${distance?'d = √(3² + 2²) = √13 ≈ 3.606':'y = |x + 1| · x ∈ [10, 30]'}</figcaption>`:''}</figure>`;}
function practiceCard(title,body,id=''){
 return `<section class="lg-practice-card ${id?'lg-builder-question':''}" ${id?`data-question="${id}"`:''}>
  <h3 ${id?'tabindex="-1"':''}>${learningText(title)}</h3>${body}</section>`;
}
function builderFeedback(id,{complete,ok,hint,explanation,answer,nextId}){
 const checked=UI.checked[id]&&complete;
 if(!checked)return exerciseValidation(id)+`<div class="actions">${button(id,exerciseCopy.check,'data-builder-check','button secondary')}</div>`;
 const next=button('feedback-next',exerciseCopy.next,`data-feedback-next="${nextId}"`);
 const retry=button('course-builder-retry',ok?exerciseCopy.repeat:exerciseCopy.retry,`data-builder-retry data-check="${id}"`,ok?'text-button':'button secondary');
 const disclosure=ok?'':exerciseDisclosure(id,exerciseSolution(answer,explanation),next);
 return exerciseNotice(id,ok,ok?explanation:hint)+
  `<div class="actions lg-feedback-actions">${ok?next:''}${retry}${disclosure}</div>`;
}
function matchLibraries(){
 const fields=[
  ['symbol','حلّ المعادلات الرمزية','sympy','ابحث عن المكتبة التي تعرّف رمزًا مجهولًا وتبني معادلةً لحلّه.'],
  ['array','إنشاء المصفوفات وضرب عناصرها','numpy','راجع المكتبة التي تنشئ مصفوفة وتضرب كل عنصر في نظيره.'],
  ['plot','الرسم وتنسيق المحاور','matplotlib.pyplot','اختر المكتبة التي تحتوي على أوامر الرسم والعنوان والشبكة.'],
  ['distance','حساب المسافة بين نقطتين','math','تذكّر المكتبة القياسية التي استخدمتها مع دالّة dist.']
 ];
 const options=['math','numpy','sympy','matplotlib.pyplot'];
 const completed=fields.every(([key])=>v('match.'+key));
 const checked=UI.checked['course-match']&&completed;
 const firstWrong=fields.find(([key,,expected])=>v('match.'+key)!==expected);
 const controls=fields.map(([key,label,expected])=>{
  const chosen=v('match.'+key),ok=chosen===expected;
  const state=!chosen?'اختر مكتبة':ok?'مطابقة صحيحة':'راجِع الاختيار';
  return `<label class="field-label"><span>${esc(label)}</span>${valSelect('match.'+key,label,options)}
   ${checked?`<small class="lg-field-result ${ok?'is-correct':'needs-review'}">${state}</small>`:''}</label>`;
 }).join('');
 const review={
  complete:completed,ok:!firstWrong,hint:firstWrong?.[3],
  explanation:'تطابق المكتبات بالترتيب مهام الحل الرمزي، وحسابات المصفوفات، والرسم، وحساب المسافة.',
  answer:`<dl class="lg-solution-fields">${fields.map(([,label,name])=>`<div><dt>${esc(label)}</dt><dd><code dir="ltr">${esc(name)}</code></dd></div>`).join('')}</dl>`,
  nextId:'course-import'
 };
 return practiceCard('اختر المكتبة المناسبة',`
  <div class="lg-practice-fields">${controls}</div>
  ${builderFeedback('course-match',review)}`,'course-match');
}
function libraryPractice(){
 const word=v('import.word');
 return `<div class="t221-match">
  ${practiceCard('قارن طرق الاستيراد',importExplorer())}
  ${matchLibraries()}
  ${practiceCard('أكمل جملة الاستيراد',`
   <p>اختر الكلمة التي تستورد <code dir="ltr">sqrt</code> مباشرة.</p>
   <div class="completion-code lg-practice-code" dir="ltr">${valSelect('import.word','كلمة الاستيراد',['from','import','as'])}<code>math import sqrt</code></div>
   ${builderFeedback('course-import',{
    complete:!!word,ok:word==='from',hint:word==='as'?'حدّد هل المطلوب تسمية المكتبة أم تحديد مصدر الدالة.':'ابحث عن الكلمة التي تضع مصدر الدالة قبل import.',
    explanation:'تحدّد from مصدر الدالة، ثم تتيح لك استدعاء sqrt(9) باسمها.',
    answer:'<code dir="ltr">from math import sqrt</code>',nextId:'guided-libraries-2'
   })}
  `,'course-import')}
 </div>`;
}
function equationPractice(){
 const positive=v('case','positive')==='positive';
 const branch=positive?['a + 6 = 3','a = -3','|-3 + 6| = 3']:['a + 6 = -3','a = -9','|-9 + 6| = 3'];
 const eq=v('eq.function'),absolute=v('eq.absolute'),ok=eq==='Eq'&&absolute==='abs';
 const choose=([value,label])=>button('course-case',label,
  `data-value="${value}" aria-pressed="${positive===(value==='positive')}"`,'chip');
 return `<div class="lg-practice-stack t221-equation">
  ${practiceCard('حلّ الحالتين ثم تحقّق بالتعويض',`
   <p class="lg-practice-equation">${lessonExampleValue('|a + 6| = 3','formula')}</p>
   <div class="chips" role="group" aria-label="حالة القيمة المطلقة">${[['positive','الحالة الموجبة'],['negative','الحالة السالبة']].map(choose).join('')}</div>
   <div class="function-output lg-case-output" role="status">
    ${['داخل القيمة المطلقة','قيمة المجهول','التعويض'].map((label,index)=>`<div><small>${label}</small>${lessonExampleValue(branch[index])}</div>`).join('')}
   </div>`)}
  ${practiceCard('اكتب المعادلة باستخدام SymPy',`
   <p>عرّف الرمز بـ <code dir="ltr">Symbol</code>، ثم اختر أداة المساواة وأداة القيمة المطلقة. تستخدم <code dir="ltr">solve</code> بعد تعريف المعادلة.</p>
   <div class="completion-code lg-practice-code" dir="ltr">${valSelect('eq.function','تعريف المعادلة',['Eq','Symbol','solve'])}<code>(</code>${valSelect('eq.absolute','القيمة المطلقة',['abs','sqrt','sum'])}<code>(a + 6), 3)</code></div>
   ${builderFeedback('course-eq',{
    complete:!!(eq&&absolute),ok,hint:eq!=='Eq'?'اختر الأداة التي تربط الطرفين بالمساواة قبل أن تطلب الحل.':'راجع الدالة التي تحوّل الإشارتين الموجبة والسالبة إلى البعد نفسه عن الصفر.',
    explanation:'تربط Eq طرفَي المعادلة، وتحسب abs القيمة المطلقة للتعبير a + 6.',
    answer:'<code dir="ltr">Eq(abs(a + 6), 3)</code>',nextId:'guided-sympy-2'
   })}
  `,'course-eq')}
 </div>`;
}
function arraysPractice(){
 const values=[20,13,42],index=Number(v('array.index','0'));
 const valid=Number.isInteger(index)&&index>=0&&index<values.length;
 const pair=Number(v('studio.pair','0'));
 return `<div class="lg-practice-stack">
  ${practiceCard('تتبّع الفهرس والقيمة',`
   <div class="fn-list lg-array-cells" dir="ltr" role="group" aria-label="عناصر المصفوفة بالترتيب">${values.map((value,i)=>button('course-index',`<small>[${i}]</small><strong>${value}</strong>`,`data-value="${i}" aria-label="الفهرس ${i}، القيمة ${value}" aria-pressed="${index===i}"`,'chip')).join('')}</div>
   <label class="field-label lg-index-select">جرّب فهرسًا آخر ${valSelect('array.index','فهرس المصفوفة',['0','1','2','3','4'])}</label>
   <div class="function-output lg-practice-result ${valid?'':'is-index-error'}" role="status">
    ${valid?`${lessonExampleValue(`d[${index}] = ${values[index]}`)}`:`${lessonExampleValue('IndexError','output')}<p>الفهرس ${index} خارج المصفوفة. الفهارس غير السالبة المتاحة هي 0 و1 و2.</p>`}
   </div>
  `)}
  ${practiceCard('اضرب العناصر المتقابلة',`
   ${studioOptions('pair',[['0','الفهرس 0'],['1','الفهرس 1']],String(pair))}
   ${pairedCells(pair)}
   <div class="function-output lg-practice-result" role="status"><small>حاصل ضرب الزوج المحدّد</small>${lessonExampleValue(pair===0?'1 × 2 = 2':'2 × 5 = 10','formula')}</div>
  `)}
 </div>`;
}
function rootsPractice(){
 const labels=[['a','معامل x²'],['b','معامل x'],['c','الثابت']];
 const coefficients=labels.map(([key])=>v('coef.'+key));
 const ordered=coefficients.join(', ')==='1, -3, 2';
 const controls=labels.map(([key,label])=>`<label>${learningText(label)}${valSelect('coef.'+key,label,['1','-3','2'])}</label>`).join('');
 const firstWrong=coefficients.findIndex((value,index)=>value!==['1','-3','2'][index]);
 const hints=['اقرأ معامل x² حتى عندما يكون العدد 1 غير مكتوب.','اقرأ العدد أمام x واحتفظ بإشارته السالبة.','حدّد الحدّ الذي لا يحتوي على x وضعه أخيرًا.'];
 return `<div class="lg-practice-stack">
  ${practiceCard('انقل المعاملات بالترتيب',`
   <p class="lg-practice-equation">${lessonExampleValue('x² − 3x + 2 = 0','formula')}</p>
   <div class="t221-coefficients">${controls}</div>
   <pre dir="ltr" class="studio-active">np.roots([${coefficients.map(value=>esc(value||'…')).join(', ')}])</pre>
   ${builderFeedback('course-coefficients',{
    complete:coefficients.every(Boolean),ok:ordered,hint:hints[firstWrong],
    explanation:'تبدأ القائمة بمعامل x²، ثم معامل x بإشارته، ثم الثابت.',
    answer:'<code dir="ltr">[1, -3, 2]</code>',nextId:'guided-roots-2'
   })}
  `,'course-coefficients')}
  ${practiceCard('هل الناتج صفر عند التعويض؟',`
   ${rootTrial()}
   <details class="ux-reference"><summary>ماذا يحدث إذا تغيّرت إشارة المعامل الأوسط؟</summary>
    <p>بتغيير −3 إلى +3 تتغيّر المعادلة والجذور.</p>
    <pre dir="ltr">x² − 3x + 2 = (x − 1)(x − 2)
x² + 3x + 2 = (x + 1)(x + 2)</pre>
    <p>في الأولى الجذران 1 و2، وفي الثانية −1 و−2.</p>
   </details>
  `)}
 </div>`;
}
function plotPractice(){
 const steps=[
  ['x','np.linspace','تولّد 50 قيمة أفقية من 10 إلى 30.'],
  ['y','abs(x + 1)','تحسب القيمة الرأسية لكل قيمة أفقية.'],
  ['plot','plt.plot','يصل النقاط بالترتيب.'],
  ['title','plt.title','يضيف عنوان My Plot.'],
  ['grid','plt.grid','يُظهر خطوط الشبكة عند True.'],
  ['show','plt.show','يعرض الرسم بعد اكتماله.']
 ];
 const selected=steps.findIndex(([key])=>key===v('plot.fn','x'));
 const index=Math.max(0,selected);
 return practiceCard('ابنِ الرسم من البيانات',`
  <div class="lg-plot-workspace">
   <div>
    <div class="chips lg-plot-tools" role="group" aria-label="أوامر بناء الرسم">
     ${steps.map(([key,label],i)=>button('course-plot',`<code dir="ltr">${label}</code>`,`data-value="${key}" aria-pressed="${i===index}"`,'chip')).join('')}
    </div>
    <div class="function-output lg-practice-result" role="status"><p>${learningText(steps[index][2])}</p></div>
   </div>
   <div class="lg-plot-preview">${plotPreview(index+1)}</div>
  </div>
  <p class="ux-subtle">الرسم توضيحي للقيم في المثال.</p>
 `);
}
function lessonInteraction(id){
 return {libraries:libraryPractice,sympy:equationPractice,arrays:arraysPractice,roots:rootsPractice,distance:distancePractice,plotting:plotPractice}[id]();
}
lessonView=function(id){const index=lessons.findIndex(l=>l.id===id);if(index<0)return catalogView();const l=lessons[index],check=lessonChecks[id],done=P.completed.includes(id),passed=UI.checked[check.id]&&correct(check,UI.answers[check.id]);if(UX.route!==path){UX.step=experience.lessons[id]?.step??0;UX.route=path;}experienceMarkLesson();const next=lessons[index+1],previous=lessons[index-1];return `<div class="container lesson-layout"><aside class="lesson-sidebar"><a class="text-button px-catalog-return" href="#/learn/">العودة إلى الفهرس ←</a><div class="sidebar-title">في هذه المذكرة</div>${lessons.map((x,i)=>`<a class="sidebar-lesson ${x.id===id?'active':''}" href="#/learn/${x.id}/" ${x.id===id?'aria-current="page"':''}><span>${P.completed.includes(x.id)?'✓':i+1}</span>${x.title}</a>`).join('')}${tip('أنشطة توضيحية محسوبة في المتصفح. لا يجري تشغيل Python.')}</aside><article class="lesson-main">${pageHeading('الوحدة 0'+(index+1)+' / '+l.en,l.title,l.description)}<nav class="ux-stepper" aria-label="خطوات الدرس"><span>افهم ← لاحظ ← جرّب ← تحقّق</span><div>${['جرّب الفكرة','تأكّد من فهمك'].map((label,i)=>`<button data-ux="lesson-step" data-step="${i}" aria-current="${UX.step===i?'step':'false'}">${i+1} · ${label}</button>`).join('')}</div></nav><section class="panel activity-panel lesson-tool" ${UX.step!==0?'hidden':''}><div class="panel-heading"><span class="number-badge">01</span><div><small>هدف الوحدة</small><h2>${l.objective}</h2></div></div><p>${l.intro}</p>${lessonInteraction(id)}<h3>مثال المذكرة</h3>${code(l.code)}<div class="function-output" dir="ltr"><small dir="rtl">الناتج المرجعي</small><pre>${esc(l.output)}</pre></div><details class="ux-reference" id="breakdown-${id}"><summary>افهم الكود، سطرًا سطرًا</summary><dl class="t221-breakdown">${l.steps.map(([term,explanation])=>`<div><dt><code dir="auto">${esc(term)}</code></dt><dd>${esc(explanation)}</dd></div>`).join('')}</dl></details>${tip(l.takeaway)}<div class="ux-next"><span>الخطوة التالية: سؤال لتثبيت الفكرة</span><button class="button" data-ux="lesson-step" data-step="1">تأكّد من فهمك ←</button></div></section><section class="panel activity-panel" ${UX.step!==1?'hidden':''}><div class="panel-heading"><span class="number-badge teal">02</span><div><small>تدريب داعم · ليس فقرة من الامتحان</small><h2>تأكّد من فهمك</h2></div></div>${question(check)}</section><div class="lesson-complete panel" ${UX.step!==1?'hidden':''}><div><h3>${done?'أتممت هذا الدرس، أحسنت!':'خطوة جديدة نحو الإتقان'}</h3><p>${done?'يمكنك الرجوع للمراجعة في أي وقت.':'أجب إجابة صحيحة، ثم ثبّت إكمال الوحدة.'}</p></div>${done?link(next?'/learn/'+next.id+'/':'/exam/',next?'الدرس التالي':'طبّق على الامتحان','button'):button('complete-lesson','أكملت الدرس',`data-id="${id}" ${!passed?'disabled':''}`)}</div><details class="reference-page panel" id="lesson-reference" ${UX.step!==1?'hidden':''}><summary><span>صفحة ${l.page} من المذكرة الأصلية</span><small>مرجع بصري يتضمّن الشرح والحلول</small></summary><div>${image('/references/pages/'+id+'.webp','صفحة '+l.page+'، '+l.title)}</div></details><div class="page-bottom-actions">${previous?link('/learn/'+previous.id+'/','الوحدة السابقة','button secondary'):link('/learn/','الفهرس','button secondary')}${next?link('/learn/'+next.id+'/','الوحدة التالية','button secondary'):link('/exam/','ورقة الأسئلة','button secondary')}</div></article></div>`;};
guidedExamWorkspace=function(){const index=Math.max(0,Math.min(3,UI.exam||0)),g=originalGroups[index],items=DATA.pastQuestions.filter(q=>q.group===index+1),part=Math.max(0,Math.min(items.length-1,Number(v('past.part.'+index,'0'))||0)),q=items[part],done=DATA.pastQuestions.filter(x=>UI.checked[x.id]&&correct(x,UI.answers[x.id])).length;return `<div class="container page-content">${pageHeading('المرحلة 02 / مساحة للتفكير','حل الامتحان السابق','أربعة أسئلة رئيسية · جميع فقرات المذكرة · 40 درجة')}<div class="source-note"><span>${done} من22 فقرة متقنة · الصفحات7–13</span>${button('source-dialog','عرض المصدر','','text-button')}</div><div class="exam-tabs" role="group" aria-label="اختر سؤالًا">${originalGroups.map((x,i)=>button('exam-tab',`<span>0${i+1}</span>${x.title}<small>${x.marks} درجات</small>`,`data-index="${i}" aria-pressed="${index===i}"`,index===i?'selected':'')).join('')}</div><div class="original-layout"><aside class="question-instructions panel"><span class="eyebrow">السؤال ${index+1} / 4</span><h2>${g.title}</h2><span class="pill">${g.marks} درجات</span><p>${esc(g.statement)}</p>${tip('فقرات من مذكرة المراجعة. اختر إجابتك أولًا؛ يظهر الشرح بعد التحقّق.')} ${index===1?`<details id="marking-note"><summary>كيف توزّعت درجات التدريب؟</summary><p>${esc(DATA.markingNote)}</p></details>`:''}</aside><section class="panel activity-panel question-specific"><div class="part-navigation"><div><span class="ed-label">الفقرة ${part+1} من${items.length}</span><span>المذكرة · ص${q.page} · ${q.marks} ${q.marks===1?'درجة':'درجات'}</span></div><div role="group" aria-label="اختر فقرة">${items.map((x,i)=>button('course-part',(i+1)+(UI.checked[x.id]?(correct(x,UI.answers[x.id])?' ✓':' ↻'):''),`data-group="${index}" data-index="${i}" aria-pressed="${i===part}"`,i===part?'active':'')).join('')}</div></div>${question(q)}<div class="part-actions">${button('course-part','الفقرة السابقة',`data-group="${index}" data-index="${part-1}" ${part===0?'disabled':''}`,'button secondary')}${button('course-part','الفقرة التالية',`data-group="${index}" data-index="${part+1}" ${part===items.length-1?'disabled':''}`,'button secondary')}</div></section></div><div class="page-bottom-actions">${button('exam-prev','المجموعة السابقة',index===0?'disabled':'','button secondary')}${index<3?button('exam-next','المجموعة التالية'):link('/mock-exam/','انتقل للاختبار التجريبي','button')}</div></div>`;};
const inheritedMock=mockView;
mockView=function(){if(!P.draft)return `<div class="container page-content"><div class="mock-intro ux-mock-intro"><span class="eyebrow">المرحلة 03 / اختبر جاهزيتك</span><h1>الاختبار التجريبي</h1><p>تدرّب على الامتحان السابق · 22 فقرة · 40 درجة</p><p class="ux-subtle">ثماني فقرات اختيار، وأربعة برامج، وسبعة أخطاء، وثلاث مهام للمعادلات.</p>${button('start-exam','ابدأ الاختبار')}${examInstructions()}<details id="mock-marking"><summary>توزيع الدرجات</summary><p>8 + 13 + 14 + 5 = 40</p><p>${esc(DATA.markingNote)}</p></details></div></div>`;
 const d=P.draft,qs=draftQuestions(),q=qs[d.index];if(q.options)return inheritedMock();
 const answered=qs.filter(q=>isAnswered(q,d.answers[q.id])).length;return `<div class="container page-content"><div class="assessment-heading"><div><span class="eyebrow">تدريب على فقرات المذكرة</span><h1>اختبار جاهزيتك</h1></div>${button('restart-exam-dialog','بدء اختبار جديد','','text-button')}</div><div class="exam-progress-row"><span>الفقرة ${d.index+1} من${qs.length}</span>${progress(answered/qs.length*100,'تقدّم الاختبار')}<span>${answered} إجابات مكتملة</span></div><div class="assessment-mobile-actions">${button('mock-map-dialog','خريطة الأسئلة','','button secondary')}${button('submit-dialog','مراجعة وتسليم')}</div><div class="assessment-layout"><aside class="panel question-navigator"><h3>خريطة الأسئلة</h3>${questionMapButtons()}${button('submit-dialog','مراجعة وتسليم')}<small>${storageError?'الحفظ غير متاح':'تُحفظ إجاباتك تلقائيًا'}</small></aside><section class="panel assessment-question"><div class="question-meta"><span class="pill">${topicLabels[q.topic]}</span><span>${q.marks} درجات</span>${button('flag',d.flags.includes(q.id)?'للمراجعة':'علّم للمراجعة',`aria-pressed="${d.flags.includes(q.id)}"`,'text-button flag-button')}</div><h2>${esc(q.prompt)}</h2>${!q.template&&q.code?code(q.code):''}${fieldAnswers(q,d.answers[q.id],'mock')}<p class="nb-draft-status" role="status">${storageError?'تُحفظ الإجابة في هذه الجلسة فقط.':'يمكنك تعديل إجاباتك حتى التسليم. الحلول تظهر بعد التسليم.'}</p><div class="page-bottom-actions">${button('mock-prev','السابق',d.index===0?'disabled':'','button secondary')}${d.index<qs.length-1?button('mock-next','التالي'):button('submit-dialog','مراجعة وتسليم')}</div></section></div></div>`;};
reviewDetails=function(a,qs){
 const filter=UI.reviewFilter||'wrong';
 const wrong=qs.filter(q=>!correct(q,a.answers[q.id]));
 const shown=filter==='all'?qs:wrong;
 const reviews=shown.map((q,index)=>{
  const next=shown[index+1];
  return `<details class="review-detail ${correct(q,a.answers[q.id])?'correct':'needs-review'}" id="review-${q.id}">
   <summary><span>${qs.indexOf(q)+1} / ${topicLabels[q.topic]} · ${exerciseCopy.showSolution}</span>
    <strong>${E.earned(q,a.answers[q.id]).toFixed(2).replace(/\.00$/,'')} / ${q.marks}</strong>
   </summary>
   <div><h3>${learningText(q.prompt)}</h3>
    ${q.code&&!q.template?code(q.code):''}
    <div class="answer-comparison"><div><b>${exerciseCopy.response}</b><pre dir="auto">${esc(E.display(q,a.answers[q.id])||'—')}</pre></div></div>
    ${exerciseSolution(exerciseAnswer(q),exerciseExplanations[q.id]?.solution||q.explanation,q.template?code(q.code):'')}
    <div class="actions lg-feedback-actions">
     ${next?button('feedback-next',exerciseCopy.next,`data-results-next="${next.id}"`):''}
     ${link('/learn/'+q.topic+'/','راجع الفكرة','text-button')}
    </div>
   </div>
  </details>`;
 }).join('');
 return `<section class="results-review"><div class="review-filter">
  ${button('review-filter',`غير المكتملة (${wrong.length})`,`data-filter="wrong" aria-pressed="${filter==='wrong'}"`,'chip')}
  ${button('review-filter',`كل الإجابات (${qs.length})`,`data-filter="all" aria-pressed="${filter==='all'}"`,'chip')}
 </div>${reviews||'<p class="no-review-errors">كل إجاباتك صحيحة.</p>'}</section>`;
};
const inheritedHome=homeView;
homeView=function(){const root=document.createElement('div');root.innerHTML=inheritedHome();const copy=root.querySelector('.nx-hero-copy');if(copy){copy.querySelector('.nx-eyebrow').innerHTML='<i aria-hidden="true"></i>تقن 221 · مذكرة مراجعة الامتحان النهائي';copy.querySelector('p').textContent='المكتبات البرمجية والتطبيقات الرياضية بلغة بايثون. افهم الفكرة، طبّقها، ثم اختبر جاهزيتك.';const start=copy.querySelector('.nx-action-gold');if(start)start.href='#'+nextCourseRoute();}const trial=root.querySelector('.nx-try-section');if(trial){trial.querySelector('.nx-try-copy h2').innerHTML='عنصر مع عنصر.<br>والنتيجة أوضح.';trial.querySelector('.nx-try-copy p').textContent='اضرب كل عنصر في العنصر المقابل له؛ جرّب الفرق بين الضرب والجمع.';const a=trial.querySelector('.nx-try-copy a');a.href='#/learn/arrays/';a.innerHTML='افهم المصفوفات بالتجربة <span aria-hidden="true">←</span>';const multiply=v('home.array','multiply')==='multiply',scratch=trial.querySelector('.nb-scratch');scratch.innerHTML=`<div class="nb-scratch-top"><span>جرّب قبل البداية</span><small>NUMPY / 03</small></div><div class="nb-scratch-body"><h2>نفس المصفوفتين.<br>عملية تغيّر النتيجة.</h2><div class="nb-equation" dir="ltr"><span>[1, 2]</span><span class="nb-equation-op">${multiply?'×':'+'}</span><span>[2, 5]</span></div><div class="function-output" role="status" dir="ltr">${multiply?'[2, 10]':'[3, 7]'}</div><div class="nb-operator-tabs" role="group" aria-label="اختر عملية المصفوفات">${button('course-home-array','ضرب','data-value="multiply" aria-pressed="'+multiply+'"','nb-op '+(multiply?'selected':''))}${button('course-home-array','جمع','data-value="add" aria-pressed="'+!multiply+'"','nb-op '+(!multiply?'selected':''))}</div><p class="nb-equation-note">${multiply?'1 × 2 = 2، و2 × 5 = 10.':'1 + 2 = 3، و2 + 5 = 7.'}</p></div><div class="nb-scratch-bottom"><code dir="ltr">np.${multiply?'multiply':'add'}(a, b)</code></div>`;}return root.innerHTML;};
notebookContinue=function(){const started=Object.values(experience.lessons).some(l=>l.visited);if(!started&&!P.completed.length&&!P.practice.length&&!P.draft)return '';const route=P.draft?'/mock-exam/':nextCourseRoute(),next=lessons.find(l=>route.includes('/'+l.id+'/'));return `<a class="nb-continue" href="#${route}"><span class="nb-continue-dot" aria-hidden="true"></span><span><strong>${P.draft?'أكمل اختبارك':next?'تابع الوحدة التالية':'أكملت الأساسيات؛ اختبر فهمك'}</strong><small>${next?next.title:P.draft?'إجاباتك محفوظة على هذا الجهاز.':'6 من6 وحدات مكتملة'}</small></span><span aria-hidden="true">←</span></a>`;};
function updateCourseField(event){
 const el=event.target;if(!el.dataset.courseField)return;const q=findQuestion(el.dataset.courseField);if(!q)return;
 const mode=el.dataset.fieldMode,store=mode==='mock'?P.draft?.answers:UI.answers;if(!store)return;
 const a=E.parts(q,store[q.id]);if(!q.fields.some(f=>f.key===el.dataset.fieldKey))return;
 a[el.dataset.fieldKey]=el.value.slice(0,500);store[q.id]=JSON.stringify(a);
 if(mode==='mock'){
  save();const complete=draftQuestions().filter(q=>isAnswered(q,P.draft.answers[q.id])).length,label=$('#assessment-nav-label');
  if(label)label.innerHTML='<strong>السؤال '+(P.draft.index+1)+' من '+P.draft.questionIds.length+'</strong><small>'+(storageError?'الحفظ غير متاح':complete+' إجابات مكتملة')+'</small>';
  const host=$('.jt-progress-host');if(host)host.innerHTML=journeyExamProgress();
  $$('[data-act="mock-index"]').forEach(b=>{const item=draftQuestions()[Number(b.dataset.index)];if(item)b.classList.toggle('answered',isAnswered(item,P.draft.answers[item.id]));});
  $$('[data-act="submit-dialog"]').forEach(b=>b.classList.toggle('secondary',!assessmentReadyToSubmit()));
  journeyStyleButtons();window.dispatchEvent(new Event('tgn:ui-ready'));
 }
 experiencePersist();rememberWorkspace();
}
document.addEventListener('input',updateCourseField);
function studentRecommendations(){
 return `<details class="ux-reference t221-recommendations" id="student-recommendations">
  <summary><span>توصيات مهمة للطالب</span><small>ص 14</small></summary>
  <dl>
   <div><dt>اختيار المكتبة</dt><dd><bdi dir="ltr">math</bdi> للحسابات، و<bdi dir="ltr">NumPy</bdi> للمصفوفات، و<bdi dir="ltr">SymPy</bdi> للمعادلات الرمزية، و<bdi dir="ltr">Matplotlib</bdi> للرسم.</dd></div>
   <div><dt>استدعاء الدالة</dt><dd>استخدم الاسم الذي اخترته عند الاستيراد. مثلًا، إذا استوردت <bdi dir="ltr">NumPy</bdi> باسم <code dir="ltr">np</code>، فاكتب <code dir="ltr">np.array</code>.</dd></div>
   <div><dt>ترتيب المعاملات</dt><dd>اكتب <code dir="ltr">[a, b, c]</code> بدءًا بمعامل <bdi dir="ltr">x²</bdi>، ثم معامل <bdi dir="ltr">x</bdi>، ثم الحدّ الثابت.</dd></div>
   <div><dt>تدقيق الكود</dt><dd>راجع الأقواس والفهارس، وتحقّق من الأحرف الكبيرة والصغيرة في أسماء الدوال.</dd></div>
   <div><dt>مراجعة الحل</dt><dd>حلّ السؤال بنفسك أولًا، ثم قارن إجابتك بالحلّ وافهم سبب أي اختلاف.</dd></div>
  </dl>
  <div class="t221-note-end"><p>افهم الفكرة، طبّقها، ثم راجع الحل.</p>${link('/mock-exam/','اختبر جاهزيتك','text-button')}</div>
 </details>`;
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-act^="course-"]');
 if(!b||b.disabled)return;
 const act=b.dataset.act;
 if(act==='course-part')UI.values['past.part.'+b.dataset.group]=String(b.dataset.index);
 else if(act==='course-check'){
  const q=findQuestion(b.dataset.qid);
  UI.checked[q.id]=true;
  record(q.id,UI.answers[q.id]||'',correct(q,UI.answers[q.id]));
 }else if(act==='course-retry'){
  delete UI.checked[b.dataset.qid];
  delete UI.answers[b.dataset.qid];
 }else if(act==='course-builder-retry')delete UI.checked[b.dataset.check];
 else if(act==='course-home-array')UI.values['home.array']=b.dataset.value;
 else if(act==='course-case')UI.values.case=b.dataset.value;
 else if(act==='course-index')UI.values['array.index']=b.dataset.value;
 else if(act==='course-plot')UI.values['plot.fn']=b.dataset.value;
 else UI.checked[act]=true;
 render(true);
 experiencePersist();
});
const courseRender=render;
render=function(keep=false){courseRender(keep);const id=experienceLessonId(),l=lessons.find(l=>l.id===id),description=document.querySelector('.lesson-main .page-heading>p');if(l&&description)description.textContent=l.description;const start=$('#nav-start');if(start)start.href='#'+nextCourseRoute();if(path.startsWith('/results')){const copy=$('.performance-story>.section-heading .page-heading>p');const a=selectedAttempt();if(copy&&a)copy.textContent=(a.questionIds.length===22?'تدريب شامل من المذكرة · 40 درجة':'إعادة مركّزة · '+score(attemptQuestions(a),a.answers).total+' درجة')+' · '+new Date(a.at).toLocaleDateString('ar-BH',{timeZone:'Asia/Bahrain'});}const guidanceTarget=id==='plotting'?$('.lesson-tool'):path.startsWith('/results')?$('.performance-story'):path==='/'?$('.nb-final-copy'):null;if(guidanceTarget)guidanceTarget.insertAdjacentHTML('beforeend',studentRecommendations());if(path.startsWith('/mock-exam')&&P.draft)$$('[data-act="mock-index"]').forEach(b=>{const q=draftQuestions()[Number(b.dataset.index)];if(q)b.classList.toggle('answered',isAnswered(q,P.draft.answers[q.id]));});};

const exerciseCopy=Object.freeze({
 check:'تحقّق من إجابتك',
 response:'إجابتك',
 correct:'إجابتك صحيحة',
 incorrect:'إجابتك غير صحيحة',
 hint:'التلميح',
 retry:'أعد المحاولة',
 repeat:'أعد السؤال',
 showSolution:'اعرض الحل',
 solution:'الحل',
 explanation:'التفسير',
 next:'السؤال التالي',
 choose:'اختر إجابتك أولًا.',
 enter:'أدخل إجابتك أولًا.'
});

// The keys are question IDs and the order follows each question's source options.
const choiceHints={
 'guided-libraries-0':[null,'ابحث عن مكتبة تحلّ المعادلة مع إبقاء المجهول رمزًا.','حدّد هل المطلوب إيجاد قيمة المجهول أم رسم النتائج.'],
 'guided-libraries-1':['اقرأ سطر الاستيراد وحدّد الاسم المتاح قبل النقطة.',null,'حدّد اسم المكتبة واسم الدالة التي تحسب الجذر، ثم افصل بينهما بنقطة.'],
 'guided-libraries-2':['قارن الاسم قبل النقطة بالاسم المكتوب بعد as.','اكتب الاسم الذي اختاره سطر الاستيراد بعد as.',null],
 'guided-sympy-0':[null,'حدّد ما يجب تعريفه قبل أن تتمكّن من طلب الحل.','بعد تعريف المعادلة، ابحث عن الدالة التي تحسب قيمة المجهول قبل طباعتها.'],
 'guided-sympy-1':['تحقّق هل يستدعي السطر solve أم يربط طرفي المعادلة فقط.',null,'ابحث عن السطر الذي يستدعي solve لتحديد متى تظهر قائمة الحلول.'],
 'guided-sympy-2':[null,'جرّب عددًا موجبًا وآخر سالبًا على البعد نفسه من الصفر.','احسب حالتي القيمة داخل الأقواس قبل النظر إلى أمر الطباعة.'],
 'guided-arrays-0':['ابدأ عدّ الفهارس من صفر، ثم تحرّك خانة واحدة.',null,'عدّ من الصفر وتوقّف عند الفهرس المطلوب قبل الوصول إلى العنصر الأخير.'],
 'guided-arrays-1':['اقرأ اسم العملية multiply وحدّد الرمز الحسابي الذي تمثّله.','اربط كل عنصر بالعنصر الذي يحمل الفهرس نفسه في المصفوفة الأخرى.',null],
 'guided-arrays-2':['تحقّق هل أُنشئت القيم باستخدام np.array أم كقائمة بايثون عادية.',null,'اكتب عناصر القائمة بالترتيب، ثم كرّر القائمة كاملة بعد ذلك.'],
 'guided-roots-0':['اقرأ الإشارة الملاصقة للعدد أمام x واحتفظ بها.',null,'حدّد الحد الذي يحتوي على x، ثم اقرأ العدد أمامه بإشارته.'],
 'guided-roots-1':['حدّد أين دخلت المعاملات إلى الدالة، ثم عوّض بإحدى القيم التي خرجت منها لترى ما تمثّله.',null,'عوّض بإحدى القيم في مكان x، وتحقّق هل يصبح الطرف الأيسر صفرًا.'],
 'guided-roots-2':['أبقِ خانة للحدّ الخطي المفقود بين معامل x² والثابت.',null,'أبقِ معامل x² في الخانة الأولى، وضع صفرًا في خانة الحدّ المفقود.'],
 'guided-distance-0':[null,'اقرأ ترتيب الإحداثيين داخل [x, y] وحدّد مكان x.','حدّد المحور الذي يمثّله كل عدد، ثم اختر العدد الواقع على المحور الأفقي.'],
 'guided-distance-1':['استخدم مجموع مربعَي الفرقين الذي حسبته، ثم حوّله من مربع المسافة إلى طولها.','جرّب العملية العكسية للتربيع على 13.',null],
 'guided-distance-2':['بدّل ترتيب الطرح، ثم ربّع كل فرق ولاحظ ماذا يحدث لإشارته.',null,'بعد تبديل النقطتين، ربّع الفرقين وتحقّق هل أصبح أيّ منهما صفرًا.'],
 'guided-plotting-0':[null,'ارجع إلى سطر الاستيراد وطابق np مع اسم المكتبة قبل as.','تتبّع الاسم np إلى سطر استيراده قبل البحث عن دالة التوليد.'],
 'guided-plotting-1':['احسب x + 1 عند أصغر قيمة لـx وتحقّق من إشارتها.',null,'افحص قيم x + 1 في المجال نفسه لتحديد أين يمكن أن يتغيّر اتجاه الخط.'],
 'guided-plotting-2':[null,'جرّب التمييز بين الأمر الذي يعرض الرسم والأمر الذي يغيّر إعدادات الشبكة.','راجع سطر استيراد مكتبة الرسم واستخدم الاسم المختصر المكتوب بعد as.'],
 'check-libraries':[null,'راجع سطر الاستيراد. ما الاسم الذي أصبح متاحًا للاستخدام مباشرةً؟','اقرأ الاسم الذي يأتي بعد import وحدّد هل هو اسم مكتبة أم اسم دالة.','افصل بين جملة الاستيراد الموجودة في السؤال والاستدعاء الذي يمرّر العدد 9.'],
 'check-sympy':[null,'اطرح 6 من طرفَي كل معادلة، ثم تحقّق بالتعويض.','عوّض بكل قيمة في |a + 6| وتحقّق هل تحصل على 3.','حلّ أيضًا الحالة التي يكون فيها a + 6 مساويًا لـ -3.'],
 'check-arrays':[null,'بدّل الجمع إلى ضرب بين كل عنصر والعنصر المقابل له.','احسب قيمة واحدة جديدة لكل فهرس بدل ضمّ القائمتين.','ضع حاصل ضرب العنصرين عند الفهرس صفر أولًا، ثم حاصل ضرب الزوج التالي.'],
 'check-roots':[null,'انقل معامل أعلى قوّة إلى بداية القائمة، وضع الثابت في نهايتها.','اقرأ إشارة معامل x مباشرة من المعادلة قبل وضعه في الخانة الثانية.','استخدم أقواس القائمة المربّعة للاحتفاظ بترتيب المعاملات.'],
 'check-distance':[null,'ربّع الفرق الأفقي والفرق الرأسي قبل جمعهما.','خذ الجذر التربيعي للمجموع لتحوّل مربع المسافة إلى طول.','ربّع الفرقين أولًا، ثم اجمع المربعين داخل الجذر.'],
 'check-plotting':[null,'ابحث عن الدالة التي تضيف نصًا فوق الرسم بعد رسم النقاط.','طابق الاسم قبل النقطة مع الاسم المختصر لمكتبة الرسم.','أضف العنوان باستخدام دالة التنسيق قبل أمر عرض الرسم.'],
 'past-mcq-1':['فكّر في مثال برمجي يحسب الجذر التربيعي لمعرفة أين تُستخدم الرياضيات.',null,'ابحث عن استخدام للحساب في البرمجة قبل الوصول إلى مرحلة الرسم.','تتبّع كيف تتحوّل معادلة أو عملية حسابية إلى خطوات ينفّذها البرنامج.'],
 'past-mcq-2':['اقرأ real=True وتحقّق هل يحصر الرمز في الأعداد العشرية وحدها.','راجع الفرق بين المجموعة التي يدل عليها real ومجموعة الأعداد الصحيحة.',null,'حدّد المجموعة العددية المشار إليها بكلمة real.'],
 'past-mcq-3':[null,'حدّد التعبير الواقع داخل علامتَي القيمة المطلقة قبل تكوين المعادلة.','تحقّق أن التعبير x + 2 داخل القيمة المطلقة في الخيار الذي تحدّده.','طبّق القيمة المطلقة على الطرف الذي يحتوي على x + 2.'],
 'past-mcq-4':['اقرأ كيف جُمعت المعاملات الثلاثة داخل المتغيّر f.','انظر إلى الأقواس المربّعة حول المعاملات وابحث عن نوعها في المثال.','قارن الأقواس التي تحيط بالمعاملات بالأقواس التي تُستخدم لكتابة الصف.',null],
 'past-mcq-5':[null,'عدّ الإزاحة عن بداية المصفوفة لمعرفة فهرس العنصر الأول.','جرّب الفهرس السالب على مثال من ثلاثة عناصر لتلاحظ أنه يعدّ من النهاية.','حدّد الإزاحة عن البداية قبل الانتقال إلى أي عنصر آخر.'],
 'past-mcq-6':['ابحث عن صيغة تفصل اسم المكتبة عن اسم الدالة بكلمة import.','راجع موضع from في بداية جملة استيراد دالة من مكتبة.',null,'ضع اسم المكتبة بعد from واسم الدالة بعد import.'],
 'past-mcq-7':[null,'ابحث في سياق المذكرة عن الدالة التي تعيد عددًا عشريًا دون تحديد حدّين.','اسأل هل المطلوب توليد قيمة عشرية أم إعادة ترتيب عناصر موجودة.','راجع الفرق بين توليد عدد عشري دون وسائط واختيار عنصر من تسلسل.'],
 'past-mcq-8':['تحقّق أي مكتبة تأتي مع بايثون قبل تثبيت حزم المصفوفات.','تحقّق هل تحتاج إلى تثبيت مكتبة المعادلات الرمزية في بيئتك أم تأتي مع بايثون.','ميّز بين مكتبة الرسم التي تُثبّت منفصلة وأدوات بايثون القياسية.',null],
 'past-equation-1':['تحقّق هل يُعرَّف رمز جديد باستخدام Symbol أم يُستخدم الرمز a داخل معادلة.',null,'حدّد وظيفة Eq أولًا، ثم ابحث عن الدالة التي نستخدمها في الخطوة التالية للحل.','ابحث عن أمر الطباعة لتحدّد هل السطر يعرّف المعادلة أم يعرض ناتجًا.']
};
const fieldHints={
 'past-complete-1':{
  module:'راجع اسم المكتبة التي تنتمي إليها dist في صيغة السؤال.',
  variable:'طابق اسم متغيّر الناتج مع الاسم المستخدم في سطر الطباعة.',
  function:'اختر من مكتبة math الدالة التي تستقبل نقطتين وتحسب المسافة بينهما.',
  point1:'تحقّق أنك تمرّر النقطتين المختلفتين اللتين عرّفتهما في السطرين السابقين.',
  point2:'تحقّق أنك تمرّر النقطتين المختلفتين اللتين عرّفتهما في السطرين السابقين.'
 },
 'past-complete-2':{
  module:'طابق المكتبة المستوردة مع الاسم قبل النقطة في سطر حساب الجذور.',
  a:'اقرأ معامل الحدّ x²، حتى لو كان الرقم غير مكتوب.',
  b:'اقرأ معامل x واحتفظ بالإشارة المكتوبة أمامه.',
  c:'ابحث عن الحدّ الذي لا يحتوي على x وضعه في الخانة الأخيرة.',
  function:'اختر من المكتبة الدالة التي تستقبل معاملات كثيرة الحدود وتعيد جذورها.',
  coefficients:'اقرأ اسم المتغيّر الذي خُزّنت فيه قائمة المعاملات ومرّره إلى الدالة.'
 },
 'past-complete-3':{
  alias:'طابق الاسم المختصر مع الاسم المتكرّر قبل النقطة في الأسطر التالية.',
  constructor:'استخدم الدالة نفسها التي أنشأت بها المصفوفة الأولى.',
  multiply:'ابحث عن دالة NumPy التي تضرب العناصر ذات الفهرس نفسه.',
  operand:'طابق الوسيط الثاني مع اسم المصفوفة التي تحتوي على القيمتين 2 و5.'
 },
 'past-complete-4':{
  title:'انظر إلى وسيط النص وابحث عن الدالة التي تضعه عنوانًا فوق الرسم.',
  alias:'راجع الاسم المختصر الذي يأتي بعد as في استيراد pyplot.',
  grid:'حدّد الدالة التي تفعّل شبكة الرسم عند تمرير True.'
 },
 'past-debug-1':'قارن نوع القيمة داخل علامات الاقتباس بنوع القيمة المنطقية التي يتوقّعها real.',
 'past-debug-2':'قارن الاسم قبل النقطة في سطر الجذور بالاسم المختصر بعد as.',
 'past-debug-3':'عدّ الفهارس من الصفر واختر موضعًا يقع داخل حدود المصفوفة.',
 'past-debug-4':'افحص ما إذا كان نوع الأقواس يحفظ ترتيب معامل x² ثم x ثم الحد الثابت.',
 'past-debug-5':'طابق الاسم قبل linspace مع الاسم المختصر لمكتبة توليد البيانات.',
 'past-debug-6':'راجع ما إذا كان عرض الرسم في المثال يحتاج قيمة داخل أقواس show.',
 'past-debug-7':'قارن حالة الأحرف في اسم دالة إنشاء المصفوفة مع الاستدعاء الصحيح في الدرس.',
 'past-equation-2':{
  absolute:'حوّل علامتَي القيمة المطلقة إلى استدعاء دالة حول التعبير الداخلي.',
  expression:'انقل ما بين علامتَي القيمة المطلقة واكتب الضرب بين 2 وa صراحةً.',
  right:'اقرأ العدد الواقع يمين علامة المساواة وضعه وسيطًا ثانيًا في Eq.'
 },
 'past-equation-3':'استخدم الاسم المختصر بعد as قبل نقطة الاستدعاء وأبقِ تعريف الرمز الحقيقي.'
};
const exerciseExplanations={
 'check-libraries':{
  correct:'استوردت الدالة مباشرةً، لذلك تستدعيها باسمها sqrt(9).',
  solution:'يتيح from math import sqrt استدعاء الدالة باسمها مباشرةً. قيمة الناتج 3.0.'
 },
 'past-mcq-7':{
  correct:'تعيد random() عددًا عشريًا من الصفر شاملًا إلى الواحد غير شامل.',
  solution:'تعيد random() عددًا عشريًا في [0, 1) دون وسائط. تستخدم randint وchoice العشوائية أيضًا، وتعيد shuffle ترتيب العناصر.'
 },
 'past-mcq-2':{correct:'يحدّد real=True أن الرمز يمثّل عددًا حقيقيًا.'},
 'past-mcq-3':{correct:'تطبّق abs على x + 2، ثم تربط Eq الناتج بالطرف الآخر.'},
 'past-complete-1':{correct:'تحسب math.dist المسافة بين النقطتين المختلفتين وتحفظ النتيجة في d.'},
 'past-complete-2':{correct:'تستقبل roots المعاملات من أعلى قوّة إلى الثابت، وتعيد الجذرين 1 و2.'},
 'past-complete-3':{correct:'تنشئ array المصفوفتين، وتضرب multiply العناصر المتقابلة لتعطي [2, 10].'},
 'past-debug-1':{correct:'يتوقّع real القيمة المنطقية True دون علامات اقتباس.'},
 'past-debug-2':{correct:'يتوافق الاسم p قبل roots مع الاسم المختصر المُعرّف في الاستيراد.'},
 'past-debug-3':{correct:'يقع الفهرس المصحّح داخل حدود المصفوفة، فتستطيع قراءة العنصر.'},
 'past-debug-6':{correct:'يعرض plt.show() الرسم دون الحاجة إلى وسيط في هذا المثال.'},
 'past-debug-7':{correct:'يطابق array بحروف صغيرة الاسم الذي تتوقّعه NumPy.'},
 'past-equation-2':{correct:'تحسب abs القيمة المطلقة لـ 2*a - 4، وتساويها Eq بالعدد 2.'}
};
function exerciseHint(q,response){
 if(q.options)return choiceHints[q.id]?.[q.options.indexOf(response)]||q.hint||GUIDES[q.topic]?.hint;
 const hints=fieldHints[q.id];
 if(typeof hints==='string')return hints;
 const parts=E.parts(q,response);
 const field=q.fields.find(item=>!E.fieldCorrect(q,item,parts[item.key],parts));
 return hints?.[field?.key];
}
function exerciseLine(label,message){
 return `<b>${label}</b> · ${learningText(message)}`;
}
function exerciseNotice(id,ok,message){
 return `<section class="lg-answer-review">
  <div class="feedback ${ok?'success':'error'}" id="nb-feedback-${id}" tabindex="-1" role="status" aria-live="polite" aria-atomic="true">
   <span class="nb-feedback-symbol" aria-hidden="true">${ok?'✓':'✕'}</span>
   <div><strong>${ok?exerciseCopy.correct:exerciseCopy.incorrect}</strong>
    ${message?`<p>${exerciseLine(ok?exerciseCopy.explanation:exerciseCopy.hint,message)}</p>`:''}
   </div>
  </div>
 </section>`;
}
function exerciseAnswer(q){
 if(!q.fields)return `<strong>${learningText(q.answer)}</strong>`;
 const answers=E.parts(q,q.answer);
 return `<dl class="lg-solution-fields">${q.fields.map(field=>`
  <div><dt>${esc(field.label)}</dt><dd><code dir="ltr">${esc(answers[field.key])}</code></dd></div>`).join('')}</dl>`;
}
function exerciseSolution(answer,explanation,extra=''){
 return `<div class="lg-answer-reference"><b>${exerciseCopy.solution}</b><span class="lg-solution-divider" aria-hidden="true"> · </span>${answer}</div>
  <p class="lg-solution-explanation">${exerciseLine(exerciseCopy.explanation,explanation)}</p>${extra}`;
}
function exerciseDisclosure(id,solution,next=''){
 return `<details class="ux-reference lg-worked-answer" id="worked-answer-${id}">
  <summary>${exerciseCopy.showSolution}</summary>${solution}
  ${next?`<div class="actions lg-feedback-actions">${next}</div>`:''}
 </details>`;
}
function exerciseValidation(id){
 return `<p class="lg-answer-validation" id="answer-validation-${id}" role="status"></p>`;
}

/* Runs in the original application closure. Additive learning presentation,
   using the existing UI.values/answers/checked persistence and original bank. */
const GUIDES=globalThis.TGN221Learning;
function learningText(value){
 const source=String(value??'').replace(/([\u0600-\u06ff])(?=[A-Za-z0-9])/g,'$1 ').replace(/([A-Za-z0-9])(?=[\u0600-\u06ff])/g,'$1 ');
 const pattern=/[A-Za-z0-9_Δ√|+\-−×*=≈≤→\/()[\]{}'".,²³]+(?:[ \t]*[A-Za-z0-9_Δ√|+\-−×*=≈≤→\/()[\]{}'".,²³]+)*/g;let html='',at=0;
for(const match of source.matchAll(pattern)){
  const token=match[0];
  const codeWord=/^(?:[a-z]|np|plt|math|numpy|sympy|pyplot|sqrt|dist|array|roots|abs|Symbol|Eq|solve|print|linspace|plot|title|grid|show|que|True|False)\.?$/.test(token);
  const call=/^(?:import |from )|[a-z][\w]*\.[a-z_]|[a-z][\w]*[([]/i.test(token);
  const classes=[token.length<=25?'lg-short-token':'',codeWord||call?'lg-inline-code':''].filter(Boolean).join(' ');
  html+=esc(source.slice(at,match.index));
  html+=/[A-Za-z0-9Δ√]/.test(token)?`<bdi dir="ltr" class="${classes}">${esc(token)}</bdi>`:esc(token);
  at=match.index+token.length;
 }
 return html+esc(source.slice(at));
}
const learningStages=[['idea','افهم الفكرة'],['example','تتبّع المثال'],['practice','جرّب بنفسك'],['check','اختبر فهمك'],['summary','الخلاصة والامتحان']];
const learningStageKey=id=>'guide.stage.'+id;
const catalogOutcomes={
 libraries:'ميّز متى تكتب math.sqrt(9) ومتى تكتب sqrt(9).',
 sympy:'اكتب معادلة قيمة مطلقة باستخدام SymPy وتحقّق من حلَّيها.',
 arrays:'اقرأ قيمة بفهرسها واضرب عناصر مصفوفتين في المواضع نفسها.',
 roots:'رتّب المعاملات حسب قوّة x ثم تحقّق من الجذور بالتعويض.',
 distance:'احسب الفروق بين الإحداثيات للوصول إلى طول الخطّ بين النقطتين.',
 plotting:'ولّد قيم x واحسب ارتفاعاتها وارسم العلاقة باستخدام pyplot.'
};
function catalogRow(lesson,index){
 const {id,title,minutes}=lesson;
 const state=experienceLessonStatus(id);
 const kind=state.completed?'complete':state.visited?'started':'new';
 return `<a class="nb-index-row pm-row is-${kind}" href="#/learn/${id}/" aria-label="${esc(title+'، '+state.label)}">
  <span class="nb-index-no" dir="ltr">${String(index+1).padStart(2,'0')}</span>
  <span class="nb-index-name">${esc(title)}<small>${learningText(catalogOutcomes[id])}</small></span>
  <span class="vf-lesson-duration">${minutes} دقائق</span>
  <span class="pm-index-status">
   <strong>${state.label}</strong>
   ${state.visited&&!state.completed?`<span class="vf-lesson-detail">${esc(learningStages[learningStage(id)][1])}</span>`:''}
  </span>
  <span class="pm-state-icon" aria-hidden="true">← <span>${state.completed?'راجع الدرس':state.visited?'تابع الدرس':'ابدأ الدرس'}</span></span>
 </a>`;
}
function catalogEntry(){
 const pending=lessons.filter(({id})=>!P.completed.includes(id));
 const saved=pending.filter(({id})=>experience.lessons[id]?.visited)
  .sort((first,second)=>experience.lessons[second.id].updatedAt-experience.lessons[first.id].updatedAt)[0];
 const target=saved||pending[0];
 if(!target)return '';
 const route='/learn/'+target.id+'/';
 return `<a class="nb-continue t221-catalog-start" href="#${route}">
  <span class="nb-continue-dot" aria-hidden="true"></span>
  <span><strong>${saved?'تابع المراجعة':'ابدأ المراجعة'}</strong>
   <small>${esc(target.title)}${saved?' · '+learningStages[learningStage(target.id)][1]:''}</small>
  </span><span aria-hidden="true">←</span>
 </a>`;
}
catalogView=function(){
 const groups=[
  ['المكتبات والعمليات الأساسية',0,3],
  ['تطبيقات رياضية ورسم بياني',3,lessons.length]
 ];
 return `<div class="nb-width nb-catalog t221-catalog">
  <header class="page-heading t221-catalog-heading">
   <div class="t221-catalog-intro">
    <h1>فهرس الدروس</h1>
    <p>اختر المهارة التي تريد تطبيقها، أو ابدأ بالدرس الأول.</p>
    ${catalogEntry()}
   </div>
  </header>
  ${groups.map(([label,start,end])=>`<section class="t221-catalog-group" aria-labelledby="catalog-group-${start}">
   <h2 id="catalog-group-${start}">${label}</h2>
   <div class="nb-index-list pm-index">${lessons.slice(start,end).map((lesson,offset)=>catalogRow(lesson,start+offset)).join('')}</div>
  </section>`).join('')}
  <div class="nb-catalog-bottom"><span>طبّق ما راجعته على أسئلة المذكرة.</span>${link('/exam/','انتقل إلى ورقة الأسئلة','nb-quiet-link')}</div>
 </div>`;
};
const guideQuestions=Object.values(GUIDES).flatMap(g=>g.checks);
const beforeGuidedQuestionLookup=findQuestion;
findQuestion=id=>guideQuestions.find(q=>q.id===id)||beforeGuidedQuestionLookup(id);
function learningStage(id){const value=UI.values[learningStageKey(id)];if(value!==undefined&&Number.isInteger(Number(value))&&Number(value)>=0&&Number(value)<5)return Number(value);return P.completed.includes(id)?4:experience.lessons[id]?.step===1?3:0;}
function learningStageFromURL(id){if(!id)return;const section=new URLSearchParams(path.split('?')[1]||'').get('section'),index=learningStages.findIndex(x=>x[0]===section);if(index>=0)UI.values[learningStageKey(id)]=String(index);}
// Legacy 0/1 positions migrate to idea/check. New positions live in UI.values;
// completed lessons, checkpoints, practice attempts and storage versions stay intact.
const beforeGuidedMark=experienceMarkLesson;
experienceMarkLesson=function(){const id=experienceLessonId();if(!id||experienceResetting)return;learningStageFromURL(id);const stage=learningStage(id);UX.step=stage>=3?1:0;experience.lessons[id]={...(experience.lessons[id]||{}),visited:true,step:UX.step,updatedAt:Date.now()};};
const beforeGuidedScope=experienceScope;
experienceScope=function(){const id=experienceLessonId();return id?'lesson:'+id+':guided:'+learningStage(id):beforeGuidedScope();};
const beforeGuidedStatus=experienceLessonStatus;
experienceLessonStatus=function(id){const s=beforeGuidedStatus(id),stage=learningStage(id);return {...s,step:s.completed?5:s.visited?stage+1:0,percent:s.completed?100:s.visited?Math.min(80,stage*20):0,label:s.completed?'مكتمل':s.passed?'جاهز للإكمال':s.visited?'قيد المراجعة':'لم يبدأ',detail:s.completed?'اجتزت سؤال الفهم وثبّتّ الإكمال':s.visited?'الجزء '+(stage+1)+' من 5 · '+learningStages[stage][1]:'ابدأ بفهم الفكرة'};};
experienceLessonBar=function(id){
 const status=experienceLessonStatus(id),stage=learningStage(id);
 return `<section class="pm-lesson-position lg-position ${status.completed?'is-complete':'is-started'}" aria-label="موضعك داخل الدرس">
  <div class="pm-position-top"><strong>${status.completed?'الوحدة مكتملة':'مسار الوحدة'} <span class="lg-part-count">الجزء ${stage+1} من ${learningStages.length}</span></strong>
   <span class="pm-save-state">${storageError?'الحفظ غير متاح':'محفوظ على هذا الجهاز'}</span>
  </div>
 </section>`;
};
function learningButton(label,action,extra='',cls='button secondary'){return `<button type="button" class="${cls}" data-learn-action="${action}" ${extra}>${label}</button>`;}
function learningNavigator(id){
 const stage=learningStage(id);
 const shortLabels=['الفكرة','المثال','التجربة','الفهم','الخلاصة'];
 return `<nav class="lg-stage-nav" aria-label="أجزاء الدرس">${learningStages.map(([,label],i)=>`
  <button type="button" data-learn-action="stage" aria-label="${label}" data-stage="${i}" ${i===stage?'aria-current="step"':''}>
   <span class="lg-step-number" aria-hidden="true">${i+1}</span><span class="studio-stage-full">${label}</span><span class="studio-stage-short" aria-hidden="true">${shortLabels[i]}</span>
  </button>`).join('')}</nav>`;
}
function lessonExampleValue(value,kind='code'){
 const tag={code:'code',formula:'span',output:'samp'}[kind];
 return `<${tag} class="lg-example-value" data-kind="${kind}" dir="ltr">${esc(value)}</${tag}>`;
}
const lessonProofs={
 libraries:[['الاستيراد','from math import sqrt'],['الاستدعاء','sqrt(9)'],['الناتج','3.0','output']],
 sympy:[['الحالة الموجبة','a + 6 = 3 → a = −3'],['الحالة السالبة','a + 6 = −3 → a = −9'],['مجموعة الحلول','[-9, -3]','output']],
 arrays:[['الفهرس صفر','1 × 2 = 2','formula'],['الفهرس 1','2 × 5 = 10','formula'],['الناتج','[2, 10]','output']],
 roots:[['معامل x²','1','formula'],['معامل x','−3','formula'],['الحد الثابت','2','formula']],
 distance:[['الفرق الأفقي','Δx = 5 − 2 = 3','formula'],['الفرق الرأسي','Δy = 6 − 4 = 2','formula'],['طول الوتر','√(3² + 2²) = √13','formula']],
 plotting:[['أداة الرسم','pyplot → plt'],['إضافة العنوان','plt.title("My Plot")'],['عنوان الرسم','My Plot','output']]
};
function answerProof(id){
 return `<dl class="lg-answer-proof">${lessonProofs[id].map(([label,value,kind])=>`
  <div><dt>${learningText(label)}</dt><dd>${lessonExampleValue(value,kind)}</dd></div>`).join('')}</dl>`;
}
function miniHint(q){
 const open=!!UI.checked['hint.'+q.id];
 const hint=q.hint||GUIDES[q.topic]?.hint;
 if(!hint)return '';
 return `${learningButton(open?'أخفِ التلميح':'اعرض التلميح','hint',`data-qid="${q.id}" aria-expanded="${open}" aria-controls="hint-${q.id}"`,'text-button')}
  <p class="lg-hint" id="hint-${q.id}" ${!open?'hidden':''}>${exerciseLine(exerciseCopy.hint,hint)}</p>`;
}
const questionBeforeGuided=question;
function exerciseNext(q){
 if(q.group){
  const following=DATA.pastQuestions[DATA.pastQuestions.indexOf(q)+1];
  if(!following)return '';
  const part=DATA.pastQuestions.filter(item=>item.group===following.group).indexOf(following)+1;
  return link('/exam/?q='+following.group+'&part='+part,exerciseCopy.next,'button');
 }
 const index=GUIDES[q.topic].checks.indexOf(q);
 return index>=0?learningButton(exerciseCopy.next,'stage',`data-stage="${index+1}"`,'button'):'';
}
question=function(q){
 const mini=guideQuestions.some(item=>item.id===q.id);
 const final=lessonChecks[q.topic]?.id===q.id;
 const host=document.createElement('div');
 host.innerHTML=questionBeforeGuided(q);
 const panel=host.firstElementChild,actions=panel.querySelector('.actions');
 const selected=UI.answers[q.id],checked=!!UI.checked[q.id],ok=checked&&correct(q,selected);
 panel.classList.add('lg-checkpoint');
 panel.dataset.answerState=checked?(ok?'correct':'incorrect'):'pending';
 const title=panel.querySelector('h3');
 title.innerHTML=learningText(q.prompt);
 title.tabIndex=-1;
 if(mini||final)panel.insertAdjacentHTML('afterbegin',`<span class="lg-kicker">${mini?'وقفة فهم':'سؤال إتقان الوحدة'}</span>`);
 for(const choice of panel.querySelectorAll('.answer-option')){
  const text=choice.querySelector('bdi');
  text.dir='auto';text.innerHTML=learningText(text.textContent);
  if(!checked)continue;
  const chosen=choice.dataset.option===selected;
  if(!chosen)choice.classList.remove('correct','nb-choice-correct','nb-choice-incorrect');
  choice.querySelector('.nb-answer-state')?.remove();
 }
 if(!checked){
  const check=actions.querySelector('button');
  check.textContent=exerciseCopy.check;
  check.disabled=false;
  const instruction=panel.querySelector('.nb-answer-instruction');
  if(instruction)instruction.textContent=q.options?'اختر إجابتك، ثم تحقّق منها.':'أكمل إجابتك، ثم تحقّق منها.';
  actions.insertAdjacentHTML('beforebegin',exerciseValidation(q.id));
  if(mini||final)actions.insertAdjacentHTML('afterend',`<div class="lg-hint-control">${miniHint(q)}</div>`);
  return host.innerHTML;
 }

 const copy=exerciseExplanations[q.id];
 const next=exerciseNext(q);
 const proof=final?answerProof(q.topic):'';
 const retry=actions.querySelector('button');
 retry.textContent=ok?exerciseCopy.repeat:exerciseCopy.retry;
 retry.className=ok?'text-button':'button secondary';
 panel.querySelector('.feedback')?.remove();
 actions.classList.add('lg-feedback-actions');
 actions.insertAdjacentHTML('beforebegin',exerciseNotice(q.id,ok,ok?copy?.correct||q.explanation:exerciseHint(q,selected)));
 if(ok){
  actions.insertAdjacentHTML('afterbegin',next);
  actions.insertAdjacentHTML('beforebegin',proof);
 }else{
  const solution=exerciseSolution(exerciseAnswer(q),copy?.solution||q.explanation,proof||(q.fix||q.template?code(q.fix||q.code):''));
  actions.insertAdjacentHTML('beforeend',exerciseDisclosure(q.id,solution,next));
 }
 return host.innerHTML;
};
const announceLearningAward=journeyCelebrate;
journeyCelebrate=function(){
 const feedback=$('.lg-checkpoint .feedback.success');
 const questionId=feedback?.closest('.lg-checkpoint').dataset.question;
 const firstCorrect=newLearningAwards.length===1&&newLearningAwards[0]==='first-correct';
 if(!feedback||!firstCorrect||P.practice.at(-1)?.questionId!==questionId)return announceLearningAward();
 if(lastAwardAnnouncement!=='first-correct'){
  lastAwardAnnouncement='first-correct';
  feedback.querySelector('div').insertAdjacentHTML('beforeend','<small class="lg-first-correct">سُجّل إنجازك الأول في المراجعة.</small>');
 }
 return '';
};
const lessonEssentials = {
 libraries: {
  lead: 'المكتبة مجموعة أدوات جاهزة. طريقة الاستيراد تحدّد الاسم الذي تكتب به الدالة.',
  title: 'طريقتان لحساب جذر العدد 9',
  columns: ['الاستيراد', 'الاستدعاء'],
  rows: [['import math', 'math.sqrt(9)'], ['from math import sqrt', 'sqrt(9)']],
  value: '3.0',
  result: 'الاستدعاءان يستخدمان دالة الجذر نفسها. اكتب اسم المكتبة قبل النقطة عند استيرادها كاملة، واستدعِ sqrt باسمها عند استيرادها مباشرة. إذا اخترت اسمًا مختصرًا مثل np فاستخدمه عند الاستدعاء.'
 },
 sympy: {
  lead: 'القيمة المطلقة هي البعد عن الصفر. حتى يكون بُعد a + 6 عن الصفر ثلاثة، يمكن أن تكون قيمته 3 أو −3.',
  title: 'حلّ المعادلة |a + 6| = 3',
  columns: ['الحالة', 'بعد طرح 6'],
  rows: [['a + 6 = 3', 'a = -3'], ['a + 6 = -3', 'a = -9']],
  value: '[-9, -3]',
  result: 'في SymPy نعرّف المجهول باستخدام Symbol، ونكتب المساواة باستخدام Eq، ثم نطلب الحلّين باستخدام solve.'
 },
 arrays: {
  lead: 'المصفوفة قيم مرتّبة. الفهرس هو موضع القيمة ويبدأ من صفر. عند ضرب مصفوفتين باستخدام np.multiply نضرب القيم المتقابلة.',
  title: 'اضرب [1, 2] في [2, 5] عنصرًا بعنصر',
  value: '[2, 10]',
  result: 'كل قيمة في الناتج تأتي من ضرب عنصرين في الموضع نفسه. أمّا a[0] فيقرأ أول قيمة من المصفوفة الأصلية a، وهي 1.'
 },
 roots: {
  lead: 'جذر المعادلة هو قيمة تجعل طرفها الأيسر صفرًا. تأخذ np.roots معاملات الحدود مرتّبة من أعلى قوة إلى الثابت.',
  title: 'من المعادلة إلى جذورها',
  steps: [
   ['اقرأ المعادلة','ابدأ بمعامل أعلى قوة، ثم معامل x، ثم الحد الثابت.',[['x² − 3x + 2 = 0','formula']]],
   ['أرسل المعاملات إلى الدالة','انقل الإشارات وضع المعاملات في قائمة بالترتيب نفسه.',[['np.roots([1, -3, 2])','code']]],
   ['تحقّق من أحد الجذرين','عوّض بالعدد 2 وتحقّق من أن الطرف الأيسر يساوي صفرًا.',[['2² − 3 × 2 + 2 = 0','formula']]]
  ],
  value: '[2. 1.]',
  result: 'بالتعويض بأيٍّ من الجذرين 1 أو 2 يصبح الطرف الأيسر صفرًا. يمكن أن تظهر الجذور بترتيب مختلف.'
 },
 distance: {
  lead: 'المسافة بين نقطتين هي طول الخط المستقيم بينهما. نحسب الفرق الأفقي والفرق الرأسي، ثم نستخدمهما لحساب طول الوتر.',
  title: 'كم تبعد (5, 6) عن (2, 4)؟',
  steps: [
   ['احسب الفرق في كل اتجاه','اطرح الإحداثيين الأفقيين، ثم اطرح الإحداثيين الرأسيين.',[['Δx = 5 − 2 = 3','formula'],['Δy = 6 − 4 = 2','formula']]],
   ['ربّع الفرقين واجمعهما','بهذه الخطوة تحصل على مربّع المسافة.',[['3² + 2² = 13','formula']]],
   ['خذ الجذر لتحصل على المسافة','الجذر التربيعي يعطينا طول الخط المستقيم بين النقطتين.',[['√13 ≈ 3.606','formula']]]
  ],
  value: '√13 ≈ 3.606',
  result: 'هذا طول الوتر بين النقطتين. تحسب math.dist(a1, a2) المسافة نفسها مباشرة من الإحداثيات.'
 },
 plotting: {
  lead: 'كل نقطة في الرسم تجمع قيمة x مع قيمة y المقابلة لها. نولّد القيم باستخدام NumPy، ثم نرسم الأزواج باستخدام pyplot.',
  title: 'ارسم العلاقة y = |x + 1|',
  steps: [
   ['جهّز القيم الأفقية','ولّد 50 قيمة متساوية التباعد من 10 إلى 30 مع تضمين الطرفين.',[['x = np.linspace(10, 30)','code']]],
   ['احسب الارتفاع لكل قيمة','أضف 1 إلى القيمة الأفقية، ثم احسب القيمة المطلقة.',[['que = abs(x + 1)','code']]],
   ['ارسم الأزواج','مرّر القيم الأفقية وارتفاعاتها إلى دالة الرسم.',[['plt.plot(x, que)','code']]]
  ],
  value: '(10, 11) → (30, 31)',
  result: 'يظهر خط مستقيم لأن x + 1 موجبة في المجال كله. تضيف title العنوان، وتُظهر grid الشبكة، وتعرض show الرسم.'
 }
};

function workedComparison(id,active=-1){
 const {columns,rows}=lessonEssentials[id];
 return `<table class="lg-compare lg-code-comparison" data-example="${id}"><thead><tr>${columns.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((row,i)=>`<tr ${i===active?'data-active-method':''}>${row.map((value,index)=>`<td ${index===row.length-1?'data-emphasis':''}>${lessonExampleValue(value)}</td>`).join('')}</tr>`).join('')}</tbody>
 </table>`;
}
function workedSteps(steps){
 return `<ol class="lg-worked-steps">${steps.map(([title,explanation,values])=>`
      <li><div class="lg-step-layout">
       <div class="lg-step-copy"><strong>${esc(title)}</strong><p>${learningText(explanation)}</p></div>
       <div class="lg-step-values">${values.map(([value,kind])=>lessonExampleValue(value,kind)).join('')}</div>
      </div></li>`).join('')}</ol>`;
}
function guideIdea(id) {
 const lesson = lessons.find(item => item.id === id);
 const guide = GUIDES[id];
 const brief = lessonEssentials[id];
 const example = id==='arrays'?pairedCells(-1):brief.rows?workedComparison(id):workedSteps(brief.steps);
 const formulaExamples={sympy:[2],arrays:[2],roots:[0],distance:[0,1,2],plotting:[1]};
 const hasDiagram=id==='distance'||id==='plotting';
 const terms = guide.concepts.map((term,index) => {
  const rows=term.example.split(/[\n·]/).map(row=>row.trim());
  const hasArabic=/[\u0600-\u06ff]/.test(term.example);
  const reference=hasArabic
   ? `<ul class="lg-example-fragment lg-term-examples">${rows.map(row=>`<li>${learningText(row.replace(' → ',' · '))}</li>`).join('')}</ul>`
   : `<pre class="lg-example-fragment" dir="ltr">${lessonExampleValue(term.example,formulaExamples[id]?.includes(index)?'formula':'code')}</pre>`;
  return `<section class="lg-concept"><h3>${learningText(term.term)}</h3><p>${learningText(term.text)}</p>${reference}</section>`;
 }).join('');
 return `<section class="panel activity-panel lesson-tool lg-content" aria-labelledby="learning-part-title">
  <header class="lg-part-head"><h2 id="learning-part-title" tabindex="-1">${learningText(brief.title)}</h2></header>
  <div class="lg-learning-goal"><strong>هدف الدرس</strong><p>${learningText(lesson.objective)}</p></div>
  ${hasDiagram?`<div class="lg-worked-layout" data-topic="${id}">${example}${graphSVG(id)}</div>`:example}
  <div class="lg-example-reading">
   <div class="lg-reading-result"><strong>${id==='plotting'?'طرفا الخط':'الناتج'}</strong> ${lessonExampleValue(brief.value,'output')}</div>
   <p>${learningText(brief.result)}</p>
  </div>
  ${question(guide.checks[0])}
  <details class="ux-reference lg-concept-reference" id="full-context-${id}"><summary>المصطلحات وشرح المذكرة</summary>
   <div class="lg-concepts">${terms}</div><div class="lg-course-context"><p>${learningText(lesson.intro)}</p>
   <p>${learningText(guide.why)}</p>${guide.prerequisite ? link('/learn/'+guide.prerequisite+'/', 'راجع '+lessons.find(item => item.id===guide.prerequisite).title, 'text-button') : ''}</div>
  </details></section>`;
}
function traceIndex(id){return Math.max(0,Math.min(GUIDES[id].trace.length-1,Number(v('guide.trace.'+id,'0'))||0));}
function tracedCode(l,step){const host=document.createElement('div');host.innerHTML=code(l.code);host.querySelector('.code-window').classList.add('lg-code-window');host.querySelectorAll('.code-line').forEach((line,index)=>{if(step.lines.includes(index)){line.classList.add('highlighted');line.setAttribute('aria-current','step');}});return host.innerHTML;}
function pairedCells(index) {
 const rows=[['a',1,2],['b',2,5],['×','1 × 2','2 × 5'],['a × b',2,10]];
 return `<table class="lg-compare studio-array" dir="ltr"><caption dir="rtl">ضرب العناصر المتقابلة</caption><thead><tr><th> </th><th>[0]</th><th>[1]</th></tr></thead><tbody>${rows.map(([label,...values])=>`<tr><th scope="row">${label}</th>${values.map((n,i)=>`<td class="${i===index?'paired':''}">${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function studioOptions(key,choices,selected) {
 const label={import:'طريقة الاستيراد',pair:'زوج العناصر',root:'قيمة التعويض'}[key];
 return `<div class="chips" role="group" aria-label="${label}">${choices.map(([value,text])=>learningButton(learningText(text),'explore',`data-key="${key}" data-value="${value}" aria-pressed="${value===selected}"`,'chip')).join('')}</div>`;
}
function importExplorer(){
 const modes=[['module','المكتبة كاملة','import math','math.sqrt(9)','3.0'],['direct','دالة واحدة','from math import sqrt','sqrt(9)','3.0'],['alias','اسم مختصر','import numpy as np','np.array([1, 2])','[1 2]']];
 const mode=modes.find(m=>m[0]===v('studio.import'))||modes[0];
 const note={module:'ابدأ باسم المكتبة ثم اكتب اسم الدالة بعد النقطة.',direct:'استدعِ الدالة باسمها مباشرة.',alias:'استخدم الاسم المختصر np قبل اسم الدالة.'};
 return `${studioOptions('import',modes,mode[0])}
  <div role="status">
   <dl class="studio-flow">${['الاستيراد','الاستدعاء','الناتج'].map((label,i)=>`<div>
    <dt>${label}</dt><dd>${lessonExampleValue(mode[i+2],i===2?'output':'code')}</dd></div>`).join('')}</dl>
   <p class="lg-practice-note">${learningText(note[mode[0]])}</p>
  </div>`;
}
function rootTrial(){
 const x=Number(v('studio.root','1'));
 return `${studioOptions('root',[['1','1'],['2','2'],['3','3']],String(x))}
  <div class="function-output lg-practice-result" role="status">${lessonExampleValue(`${x}² − 3 × ${x} + 2 = ${x*x-3*x+2}`,'formula')}
   <p>${x===3?'الناتج 2، إذن 3 ليست جذرًا.':'الناتج صفر، إذن هذه القيمة جذر للمعادلة.'}</p>
  </div>`;
}
function plotPreview(index){
 const labels=['المحوران قبل إدخال البيانات','قيم x من 10 إلى 30','لكل قيمة أفقية ارتفاع يقابلها','وصلت plot النقاط بخط مستقيم','أضيف العنوان','ظهرت شبكة القراءة','عرضت show الشكل المكتمل'];
 const host=document.createElement('div');host.innerHTML=graphSVG('plotting');
 if(index<5)host.querySelector('.t221-grid').remove();
 if(index<4)[...host.querySelectorAll('text')].find(t=>t.textContent==='My Plot').remove();
 if(index<3)host.querySelectorAll('.t221-line,.t221-endpoints').forEach(node=>node.remove());
 const svg=host.querySelector('svg');svg.setAttribute('aria-label',labels[index]);
 if(index===1||index===2){
  for(let point=0;point<50;point++){
   const fraction=point/49;
   svg.insertAdjacentHTML('beforeend',`<circle cx="${50+252*fraction}" cy="${index===1?280:267-240*fraction}" r="2"/>`);
  }
 }
 const caption=host.querySelector('figcaption');caption.dir='rtl';caption.innerHTML=learningText(labels[index]);return host.innerHTML;
}
const traceNotes = {
 libraries: ['ابدأ باسم المكتبة ثم أضف الدالة بعد النقطة.', 'استوردنا sqrt باسمها، فنستدعيها مباشرة.', 'الاسم np يشير إلى NumPy.', 'نستخدم Symbol للمجهول، وEq للمساواة، وsolve للحل.', 'اختصرنا اسم أدوات الرسم إلى plt.', 'تحسب sqrt الجذر، وتعرضه print.', 'الاستدعاء المباشر يعطي الجذر نفسه.'],
 sympy: ['استورد الأدوات بأسمائها لتستخدمها مباشرة.', 'يمثّل a عددًا حقيقيًا مجهولًا.', 'اجمع طرفي المساواة في Eq واحفظها في e.', 'القيمة المطلقة تساوي 3 عندما يكون ما داخلها 3 أو −3.', 'تعرض print الحلّين المخزّنين في res.'],
 arrays: ['استخدم np للوصول إلى أدوات المصفوفات.', 'تحفظ a القيمتين بترتيبهما.', 'لكل عنصر في b عنصر يقابله في a.', 'تضرب np.multiply كل عنصر في العنصر المقابل له، ثم تعرض print الناتج.', 'يقرأ الفهرس صفر أول قيمة من a الأصلية.'],
 roots: ['استدعِ أداة الجذور من NumPy بالاسم np.', 'رتّب المعاملات من أعلى قوة إلى الثابت، مع إشاراتها.', 'تحفظ sol قيم x التي تجعل المعادلة صفرًا.', 'النقطة بعد كل عدد تدلّ على عرضه بصيغة عشرية.'],
 distance: ['سنستدعي dist من مكتبة math.', 'الإحداثي الأفقي أولًا، ثم الرأسي.', 'اكتب إحداثيي النقطة الثانية بالترتيب نفسه.', 'تحسب dist طول الوتر من الفرقين الأفقي والرأسي.', 'تعرض print المسافة؛ وتقريبها إلى ثلاث منازل هو 3.606.'],
 plotting: ['استخدم np لتجهيز القيم وplt لرسمها.', 'تولّد linspace خمسين قيمة متساوية التباعد، تشمل الطرفين.', 'أضف 1 إلى كل قيمة ثم خذ قيمتها المطلقة.', 'صِل كل نقطة بالتي تليها بالترتيب.', 'اكتب العنوان أعلى الرسم.', 'تساعد الشبكة على قراءة الإحداثيات.', 'اعرض الشكل بعد اكتمال تنسيقه.']
};
function traceValueTable(headers,rows){
 return `<table class="lg-compare lg-trace-values"><thead><tr>
  ${headers.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}
 </tr></thead><tbody>${rows.map(row=>`<tr>${row.map(value=>`<td>${lessonExampleValue(value,'formula')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function traceVisual(id,index){
 if(id==='libraries'&&[0,1,5,6].includes(index))return workedComparison(id,index===1||index===6?1:0);
 if(id==='arrays'&&index===3)return pairedCells(-1);
 if(id==='roots'&&index===1)return answerProof(id);
 if(id==='sympy'&&index===3)return traceValueTable(
  ['التعبير داخل القيمة المطلقة','قيمة المجهول'],[['a + 6 = 3','a = −3'],['a + 6 = −3','a = −9']]);
 if(id==='distance'&&index>=3)return `<div class="lg-distance-calculation">${workedSteps(lessonEssentials.distance.steps)}</div>`;
 if(id!=='plotting')return '';
 const samples=index===2?traceValueTable(['القيمة الأفقية x','الارتفاع que'],[['10','11'],['20','21'],['30','31']]):'';
 return samples+plotPreview(index);
}
function traceOutcome(lesson,guide){
 return `<div class="lg-trace-final">
  <strong>${lesson.id==='plotting'?'وصف الرسم الناتج':'الناتج المعروض'}</strong>
  ${lessonExampleValue(lesson.output,'output')}
  <p>${learningText(guide.result)}</p>
 </div>`;
}
const predictionPrompts={
 libraries:'ما القيمتان اللتان ستظهران عند استدعاء دالة الجذر بالطريقتين؟',
 sympy:'ما القيمتان اللتان تحققان |a + 6| = 3؟',
 arrays:'ما ناتج ضرب العناصر المتقابلة؟ وما قيمة a[0]؟',
 roots:'ما القيمتان اللتان تجعلان التعبير x² − 3x + 2 مساويًا للصفر؟',
 distance:'ما طول الوتر بعد تربيع الفرقين وجمعهما وأخذ الجذر؟',
 plotting:'ما الارتفاع عند x = 10 وعند x = 30؟ وكيف يظهر الخط بينهما؟'
};
function tracePrediction(lesson,guide){
 const {id,output}=lesson;
 return `<section class="lg-example-prediction" aria-labelledby="prediction-${id}">
  <h3 id="prediction-${id}">توقّع ناتج المثال</h3>
  <p>${learningText(predictionPrompts[id])}</p>
  <details class="ux-reference lg-trace-predict" id="trace-predict-${id}">
   <summary>اكشف الناتج وتحقّق من توقّعك</summary>
   <section class="lg-output">
    <h3>الناتج المرجعي</h3><pre dir="ltr">${lessonExampleValue(output,'output')}</pre>
    <p>${learningText(guide.result)}</p><h3>كيف أتحقّق؟</h3><p>${learningText(guide.verify)}</p>
    ${['plotting','distance'].includes(id)?graphSVG(id):''}
   </section>
  </details>
 </section>`;
}
function guideExample(id){
 const l=lessons.find(item=>item.id===id),g=GUIDES[id],index=traceIndex(id),step=g.trace[index],last=g.trace.length-1;
 const active=step.lines.map(i=>l.code.split('\n')[i]).join('\n');
 const body=traceNotes[id][index];
 const steps=g.trace.map((item,i)=>learningButton(i+1,'trace',`data-index="${i}" aria-label="الخطوة ${i+1}: ${esc(item.title)}" aria-pressed="${i===index}"`,'chip')).join('');
 const lineLabel=step.lines.length===1?'السطر':'الأسطر';
 return `<section class="panel activity-panel lesson-tool lg-content" aria-labelledby="learning-part-title"><header class="lg-part-head"><h2 id="learning-part-title" tabindex="-1">${learningText(g.exampleTitle)}</h2><p>${learningText(g.task)}</p></header>
 <div class="lg-trace-controls">
  <div class="lg-trace-meter"><label for="trace-progress-${id}">الخطوة ${index+1} من ${last+1}</label>
   <progress class="lg-trace-progress" id="trace-progress-${id}" value="${index+1}" max="${last+1}"></progress>
  </div>
  <nav class="lg-line-nav" aria-label="خطوات المثال">${steps}</nav>
  <div class="lg-trace-actions">
   ${learningButton('السابق','trace',`data-move="back" data-index="${index-1}" ${index===0?'disabled':''}`)}
   ${learningButton('التالي','trace',`data-move="next" data-index="${index+1}" ${index===last?'disabled':''}`)}
   ${learningButton('أعد المثال','trace',`data-move="reset" data-index="0" ${index===0?'disabled':''}`,'text-button')}
  </div>
 </div>
 <div class="lg-trace-layout"><div class="studio-listing">${tracedCode(l,step)}</div>
  <section class="lg-trace-explanation" aria-live="polite">
   <small>${lineLabel} ${step.lines.map(i=>i+1).join('، ')}</small>
   <h3>${learningText(step.title)}</h3><pre class="studio-active" dir="ltr"><code>${esc(active)}</code></pre>
   <p>${learningText(body)}</p><div class="lg-trace-effect"><strong>أثر الخطوة</strong><p>${learningText(step.effect)}</p></div>
   ${traceVisual(id,index)}
   ${index===last?traceOutcome(l,g):''}
  </section>
 </div>
 ${tracePrediction(l,g)}
 <details class="ux-reference studio-full-code"><summary>عرض الكود الكامل ونسخه</summary>${code(l.code)}</details>
 <details class="ux-reference"><summary>شرح الأسطر من المذكرة</summary><p>${learningText(step.body)}</p><dl class="t221-breakdown">${l.steps.map(([term,text])=>`<div><dt><code dir="auto">${esc(term)}</code></dt><dd>${learningText(text)}</dd></div>`).join('')}</dl></details><p class="lg-simulation-note">محاكاة توضيحية لمثال المذكرة.</p>${question(g.checks[1])}</section>`;
}
function distancePractice(){
 const options=[
  ['horizontal','الفرق الأفقي','Δx = 5 − 2 = 3','قارن الإحداثيين الأفقيين للنقطتين.'],
  ['vertical','الفرق الرأسي','Δy = 6 − 4 = 2','قارن الإحداثيين الرأسيين للنقطتين.'],
  ['square','التربيع','3² = 9, 2² = 4','ربّع طول كل ضلع.'],
  ['sum','الجمع','9 + 4 = 13','اجمع مربعي الضلعين لتحصل على مربع طول الوتر.'],
  ['root','الجذر','√13 ≈ 3.606','خذ الجذر التربيعي لتحصل على طول الوتر.'],
  ['distance','دالة المسافة','math.dist(a1, a2) ≈ 3.606','تجمع الدالة هذه الخطوات وتعطي طول الوتر بين النقطتين.']
 ];
 const [current,label,formula,explanation]=options.find(o=>o[0]===v('distance.triangle'))||options[0];
 return practiceCard('من ضلعي المثلث إلى الوتر',`
  <div class="lg-plot-workspace">
   <div>
    <div class="chips lg-distance-tools" role="group" aria-label="اختَر خطوة حساب المسافة">${options.map(([key,name])=>learningButton(name,'distance',`data-value="${key}" aria-pressed="${key===current}"`,'chip')).join('')}</div>
    <div class="function-output lg-practice-result" role="status"><small>${label}</small>${lessonExampleValue(formula,'formula')}<p>${explanation}</p></div>
   </div>
   <div class="lg-plot-preview" data-geometry="${current}">${graphSVG('distance',current==='root'||current==='distance')}</div>
  </div>`);
}
const practicePrompts={
 libraries:['غيّر الاستيراد، ثم استدعِ الدالة','بدّل بين صيغ الاستيراد ولاحظ متى تكتب اسم المكتبة قبل الدالة.'],
 sympy:['حلّ المعادلة وتحقّق بالتعويض','جرّب الحالتين وقارن قيمة الطرف الأيسر بعد التعويض بكل حلّ.'],
 arrays:['اختر فهرسًا وتتبّع العنصر','جرّب الوصول إلى عنصر أولًا، ثم اضرب العناصر التي تشترك في الموضع نفسه.'],
 roots:['رتّب المعاملات واختبر الجذور','انقل معاملات المعادلة بإشاراتها، ثم جرّب قيمة تجعل الطرف الأيسر صفرًا.'],
 distance:['احسب المسافة خطوة بخطوة','اختر الفرق الأفقي ثم الرأسي، وتتبّع كيف يدخل كل منهما في حساب المسافة.'],
 plotting:['ابنِ الرسم أمرًا بعد أمر','اختر أوامر الرسم بالترتيب وراقب متى يظهر الخط والعنوان والشبكة.']
};
function guidePractice(id){
 const g=GUIDES[id],[title,prompt]=practicePrompts[id];
 return `<section class="panel activity-panel lesson-tool lg-content" aria-labelledby="learning-part-title">
  <header class="lg-part-head"><h2 id="learning-part-title" tabindex="-1">${learningText(title)}</h2><p>${learningText(prompt)}</p></header>
  <div class="lg-laboratory">${lessonInteraction(id)}</div>
  ${question(g.checks[2])}
  <details class="ux-reference lg-mistakes"><summary>أخطاء شائعة وتصحيحها</summary>
   ${g.mistakes.map(mistakeComparison).join('')}
  </details>
 </section>`;
}
function guideFinalCheck(id){
 const q=lessonChecks[id],done=P.completed.includes(id);
 return `<section class="panel activity-panel lg-content" aria-labelledby="learning-part-title">
  <header class="lg-part-head"><h2 id="learning-part-title" tabindex="-1">اختبر فهمك</h2>
   <p>${done?'أعد السؤال لتراجع الفكرة وسبب الإجابة.':'اختر إجابتك ثم تحقّق منها. بعد الإجابة الصحيحة يمكنك تثبيت الإكمال من الخلاصة.'}</p>
  </header>${question(q)}</section>`;
}
const recapTopics={
 libraries:['اختيار الأداة','الاستيراد والاستدعاء','الاسم المختصر','نوع المكتبة'],
 sympy:['خطوات الحل','حالتا القيمة المطلقة','التحقّق من الحل','الاسم المختصر'],
 arrays:['الفهرسة','إنشاء المصفوفة','ضرب العناصر','القائمة والمصفوفة'],
 roots:['ترتيب المعاملات','معامل الحد المفقود','قراءة الجذور','نوع الجذور'],
 distance:['ترتيب الإحداثيات','حساب الفرقين','طول الوتر','دالة المسافة'],
 plotting:['قيم المحور الأفقي','قيم المحور الرأسي','أوامر الرسم','مجال الدالة']
};
function mistakeComparison(mistake){
 return `<div class="lg-mistake">
  <dl class="lg-mistake-pair">
   <div><dt>موضع الخطأ</dt><dd><pre dir="ltr"><code>${esc(mistake.bad)}</code></pre></dd></div>
   <div><dt>التصحيح</dt><dd><pre dir="ltr"><code>${esc(mistake.fix)}</code></pre></dd></div>
  </dl>
  <p>${learningText(mistake.why)}</p>
 </div>`;
}
function guideSummary(id){
 const lesson=lessons.find(item=>item.id===id);
 const guide=GUIDES[id];
 const q=DATA.pastQuestions.find(item=>item.id===guide.exam.id);
 const part=DATA.pastQuestions.filter(item=>item.group===q.group).findIndex(item=>item.id===q.id);
 return `<section class="panel activity-panel lesson-tool lg-content" aria-labelledby="learning-part-title">
  <header class="lg-part-head"><h2 id="learning-part-title" tabindex="-1">خلاصة ${esc(lesson.title)}</h2></header>
  <dl class="lg-summary-list lg-recap-grid">
   ${guide.summary.map((text,index)=>`<div><dt>${recapTopics[id][index]}</dt><dd>${learningText(text)}</dd></div>`).join('')}
  </dl>
  <details class="ux-reference"><summary>خطأ شائع وطريقة تصحيحه</summary>
   ${mistakeComparison(guide.mistakes[0])}<p>${learningText(lesson.takeaway)}</p>
  </details>
  <section class="lg-exam-bridge">
   <h3>كيف أفكّر في سؤال الامتحان؟</h3><p>${learningText(q.prompt)}</p>
   <ol>${guide.exam.strategy.map(text=>`<li>${learningText(text)}</li>`).join('')}</ol>
   <a class="button secondary" href="#/exam/?q=${q.group}&part=${part+1}">طبّق على السؤال الأصلي</a>
  </section>
  <a class="text-button" href="#/mock-exam/">الاختبار التجريبي</a>
  ${id==='plotting'?studentRecommendations():''}
  <details class="reference-page" id="lesson-reference">
   <summary><span>صفحة ${lesson.page} من المذكرة</span><small>تتضمّن الشرح والحلول</small></summary>
   <div>${image('/references/pages/'+id+'.webp','المرجع البصري لوحدة '+lesson.title)}</div>
  </details>
 </section>`;
}
function learningPartActions(stage,passed){
 const nextLabels=['تتبّع المثال','جرّب بنفسك','اختبر فهمك',passed?'انتقل إلى الخلاصة وثبّت الإكمال':'راجع الخلاصة'];
 return `<nav class="lg-part-actions" aria-label="التنقل داخل الدرس">
  ${stage>0?learningButton('الجزء السابق','stage',`data-stage="${stage-1}"`,'text-button'):''}
  ${stage<4?learningButton(nextLabels[stage],'stage',`data-stage="${stage+1}"`,'button lg-next-part'):''}
 </nav>`;
}
lessonView=function(id){
 const index=lessons.findIndex(lesson=>lesson.id===id);
 if(index<0)return catalogView();
 learningStageFromURL(id);experienceMarkLesson();
 const l=lessons[index],stage=learningStage(id),done=P.completed.includes(id),q=lessonChecks[id];
 const passed=!!UI.checked[q.id]&&correct(q,UI.answers[q.id]),next=lessons[index+1],previous=lessons[index-1];
 UX.route=path;
 const outcome=done?'تقدّمك محفوظ، ويمكنك العودة إلى أي جزء.':passed?'أجبت إجابة صحيحة. ثبّت الإكمال لتحديث تقدّمك.':'أجب إجابة صحيحة في سؤال الفهم لتتمكّن من تسجيل الإكمال.';
 const completeAction=done
  ?link(next?'/learn/'+next.id+'/':'/exam/',next?'ابدأ الوحدة التالية':'انتقل إلى ورقة الأسئلة','button')
  :passed?button('complete-lesson','تأكيد إكمال الوحدة',`data-id="${id}"`)
   :learningButton('انتقل إلى سؤال الفهم','stage','data-stage="3"','button');
 return `<div class="container lesson-layout lg-lesson">
  <aside class="lesson-sidebar">
   <a class="text-button px-catalog-return" href="#/learn/">العودة إلى الفهرس</a>
   <div class="sidebar-title">وحدات المراجعة</div>
   ${lessons.map((item,i)=>`<a class="sidebar-lesson ${item.id===id?'active':''}" href="#/learn/${item.id}/" ${item.id===id?'aria-current="page"':''}><span>${P.completed.includes(item.id)?'✓':i+1}</span>${esc(item.title)}</a>`).join('')}
  </aside>
  <article class="lesson-main">
   <header class="page-heading lg-lesson-heading">
    <span class="eyebrow">الوحدة ${index+1} من ${lessons.length} · ${l.minutes} دقائق للمراجعة</span>
    <h1>${esc(l.title)}</h1><p>${learningText(lessonEssentials[id].lead)}</p>
   </header>
   ${learningNavigator(id)}
   ${[guideIdea,guideExample,guidePractice,guideFinalCheck,guideSummary][stage](id)}
   ${stage===4?`<section class="lesson-complete panel"><div><h3>${done?'الوحدة مكتملة':'ثبّت إكمال الوحدة'}</h3><p>${outcome}</p></div>${completeAction}</section>`:''}
   ${learningPartActions(stage,passed)}
   <nav class="page-bottom-actions lg-unit-actions" aria-label="التنقل بين الوحدات">
    ${previous?link('/learn/'+previous.id+'/','الوحدة السابقة','text-button'):link('/learn/','الفهرس','text-button')}
    ${next?link('/learn/'+next.id+'/','الوحدة التالية','text-button'):link('/exam/','ورقة الأسئلة','text-button')}
   </nav>
  </article>
 </div>`;
};
// Correctly restore the same lesson and its current part from the existing store.
function learningResumeRoute(){if(P.draft)return '/mock-exam/';const last=experience.lastLearning||UX.lastContext,match=typeof last==='string'?/^\/learn\/([^/?]+)\//.exec(last):null;const current=match&&lessons.find(l=>l.id===match[1]&&!P.completed.includes(l.id));if(current)return '/learn/'+current.id+'/';return nextCourseRoute();}
notebookContinue=function(){const any=Object.values(experience.lessons).some(l=>l.visited)||P.completed.length||P.practice.length||P.draft;if(!any)return '';const route=learningResumeRoute(),id=route.split('/')[2],l=lessons.find(l=>l.id===id);return `<a class="nb-continue" href="#${route}"><span class="nb-continue-dot" aria-hidden="true"></span><span><strong>${P.draft?'أكمل اختبارك':l?'تابع من موضعك':'أكملت الأساسيات؛ اختبر فهمك'}</strong><small>${l?esc(l.title)+' · '+learningStages[learningStage(id)][1]:P.draft?'يمكنك تعديل إجاباتك قبل التسليم.':'ست وحدات مكتملة'}</small></span><span aria-hidden="true">←</span></a>`;};
const beforeGuidedHome=homeView;
homeView=function(){const host=document.createElement('div');host.innerHTML=beforeGuidedHome();const start=host.querySelector('.nx-action-gold');if(start)start.href='#'+learningResumeRoute();const indexCopy=host.querySelector('.nb-contents-heading>p');if(indexCopy)indexCopy.textContent='افهم الفكرة، تتبّع المثال، ثم جرّب واختبر فهمك.';return host.innerHTML;};
const beforeGuidedExam=guidedExamWorkspace;
guidedExamWorkspace=function(){const group=Math.max(0,Math.min(3,UI.exam||0)),params=new URLSearchParams(path.split('?')[1]||''),requested=Number(params.get('part')),items=DATA.pastQuestions.filter(q=>q.group===group+1);if(params.has('part')&&Number.isInteger(requested)&&requested>=1&&requested<=items.length&&UI.values['guide.exam.query']!==path){UI.values['past.part.'+group]=String(requested-1);UI.values['guide.exam.query']=path;}const host=document.createElement('div');host.innerHTML=beforeGuidedExam();const panel=host.querySelector('.practice-question'),q=panel&&findQuestion(panel.dataset.question);if(q){panel.insertAdjacentHTML('beforebegin',`<details class="ux-reference lg-exam-method" id="exam-thinking-${q.id}"><summary>أرشدني إلى طريقة التفكير</summary><ol>${GUIDES[q.topic].exam.strategy.map(text=>`<li>${learningText(text)}</li>`).join('')}</ol>${link('/learn/'+q.topic+'/?section=example','راجع شرح المثال','text-button')}</details>`);if(UI.checked[q.id])panel.insertAdjacentHTML('beforeend',`<p class="lg-exam-return">${link('/learn/'+q.topic+'/?section=practice','راجع الفكرة وجرّبها','text-button')}</p>`);}return host.innerHTML;};
function changeLearningStage(index){const id=experienceLessonId();if(!id||!Number.isInteger(index)||index<0||index>4)return;const previousStage=learningStage(id);experienceCaptureView();UI.values[learningStageKey(id)]=String(index);UX.step=index>=3?1:0;
 const stagePath='/learn/'+id+'/?section='+learningStages[index][0];
 if(path!==stagePath){
  if(!new URLSearchParams(path.split('?')[1]).has('section')) history.replaceState(null,'','#/learn/'+id+'/?section='+learningStages[previousStage][0]);
  history.pushState(null,'','#'+stagePath);
  path=stagePath;lastRenderedPath=path;UX.route=path;
 }
 render();experiencePersist();
 requestAnimationFrame(()=>{
  if(path!==stagePath)return;
  $('#learning-part-title')?.focus({preventScroll:true});
  $('.vf-learning-navigation')?.scrollIntoView({block:'start',behavior:'instant'});
 });
}
function showLearningChange(element){
 if(element&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  element.animate([{opacity:.78},{opacity:1}],{duration:160,easing:'ease-out'});
 }
}
document.addEventListener('click',event=>{const b=event.target.closest?.('[data-learn-action]');if(!b||b.disabled)return;const id=experienceLessonId();if(!id)return;const action=b.dataset.learnAction;if(action==='explore'){
 const allowed={import:['module','direct','alias'],pair:['0','1'],root:['1','2','3']};
 if(!allowed[b.dataset.key]?.includes(b.dataset.value))return;
 UI.values['studio.'+b.dataset.key]=b.dataset.value;render(true);experiencePersist();
 document.querySelector('[data-key="'+b.dataset.key+'"][aria-pressed="true"]')?.focus({preventScroll:true});return;
 }if(action==='stage'){changeLearningStage(Number(b.dataset.stage));return;}if(action==='hint'){const key='hint.'+b.dataset.qid;UI.checked[key]=!UI.checked[key];}else if(action==='trace'){const n=Number(b.dataset.index);if(!Number.isInteger(n)||n<0||n>=GUIDES[id].trace.length)return;UI.values['guide.trace.'+id]=String(n);}else if(action==='distance')UI.values['distance.triangle']=b.dataset.value;
 render(true);experiencePersist();if(action==='trace'){const move=b.dataset.move,control=move&&document.querySelector('.lg-trace-actions [data-move="'+move+'"]:not(:disabled)');(control||document.querySelector('.lg-line-nav [aria-pressed="true"]'))?.focus({preventScroll:true});showLearningChange($('.lg-trace-explanation'));}else if(action==='distance')document.querySelector('[data-learn-action="distance"][aria-pressed="true"]')?.focus({preventScroll:true});else if(action==='hint')document.querySelector('[data-learn-action="hint"][data-qid="'+CSS.escape(b.dataset.qid)+'"]')?.focus({preventScroll:true});
});
// Validate before the existing handlers record answers and scores.
document.addEventListener('click',event=>{
 const action=event.target.closest?.('[data-act="check-question"],[data-act="course-check"],[data-builder-check]');
 const panel=action?.closest('.lg-checkpoint,.lg-builder-question');
 if(!panel)return;
 const controls=panel.querySelectorAll('select,input,textarea');
 const q=action.dataset.qid&&findQuestion(action.dataset.qid);
 if(q?isAnswered(q,UI.answers[q.id]):Array.from(controls).every(control=>control.value.trim()))return;
 event.preventDefault();
 event.stopImmediatePropagation();
 const validation=panel.querySelector('.lg-answer-validation');
 validation.textContent=q&&!q.options?exerciseCopy.enter:exerciseCopy.choose;
 const control=Array.from(controls).find(item=>!item.value.trim())||panel.querySelector('.answer-option');
 if(control){
  control.setAttribute('aria-describedby',validation.id);
  control.focus();
 }
},true);
document.addEventListener('input',event=>{
 const field=event.target;
 const validation=field.closest?.('.lg-checkpoint,.lg-builder-question')?.querySelector('.lg-answer-validation');
 if(validation&&field.getAttribute('aria-describedby')===validation.id){
  validation.textContent='';
  field.removeAttribute('aria-describedby');
 }
});
// Move focus to feedback or the first available input after a retry.
document.addEventListener('click',event=>{
 const action=event.target.closest?.('[data-act="check-question"],[data-act="retry-question"],[data-act="course-check"],[data-act="course-retry"],[data-builder-check],[data-builder-retry]');
 const panel=action?.closest('.lg-checkpoint,.lg-builder-question');
 if(!panel||action.disabled)return;
 const currentPath=path;
 const submitted=action.hasAttribute('data-builder-check')||['check-question','course-check'].includes(action.dataset.act);
 const target=submitted?'.feedback':'.answer-option:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';
 requestAnimationFrame(()=>{
  if(path!==currentPath)return;
  const id=CSS.escape(panel.dataset.question);
  const element=document.querySelector(`[data-question="${id}"]`)?.querySelector(target);
  if(!element)return;
  const bounds=element.getBoundingClientRect();
  if(bounds.top<90||bounds.bottom>innerHeight-140)element.scrollIntoView({block:'center',behavior:'instant'});
  element.focus({preventScroll:true});
  if(submitted)showLearningChange(element);
 });
});
document.addEventListener('click',event=>{
 const control=event.target.closest?.('[data-feedback-next],[data-results-next]');
 if(!control)return;
 const result=control.dataset.resultsNext&&document.getElementById('review-'+control.dataset.resultsNext);
 if(result)result.open=true;
 const target=result?.querySelector('summary')||document.querySelector(`[data-question="${CSS.escape(control.dataset.feedbackNext||'')}"] h3`);
 if(!target)return;
 target.tabIndex=target.tagName==='SUMMARY'?0:-1;
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'center',behavior:'instant'});
});
// A changed answer invalidates earlier feedback for the existing builders.
document.addEventListener('input',event=>{const key=event.target.dataset?.bind;if(!key)return;for(const [prefix,check]of [['match.','course-match'],['import.','course-import'],['eq.','course-eq'],['coef.','course-coefficients']])if(key.startsWith(prefix))delete UI.checked[check];},true);
document.addEventListener('click',event=>{const b=event.target.closest?.('[data-act="course-part"]');if(!b||b.disabled||!path.startsWith('/exam'))return;if(new URLSearchParams(path.split('?')[1]||'').has('part')){notebookRememberLocation('/exam/?q='+(Number(b.dataset.group)+1));delete UI.values['guide.exam.query'];experiencePersist();}});
const beforeGuidedRender=render;
render=function(keep=false){const id=experienceLessonId();if(id)learningStageFromURL(id);beforeGuidedRender(keep);if(id){const description=$('.lesson-main .page-heading>p');if(description)description.innerHTML=learningText(lessonEssentials[id].lead);const duplicates=$$('.lesson-tool .t221-recommendations');if(learningStage(id)!==4)duplicates.forEach(n=>n.remove());else duplicates.slice(1).forEach(n=>n.remove());}
 const start=$('#nav-start');if(start)start.href='#'+learningResumeRoute();
 if(path.startsWith('/results'))$$('.revision-action a').forEach(a=>{const href=a.getAttribute('href');if(href?.startsWith('#/learn/')&&!href.includes('?'))a.setAttribute('href',href+'?section=example');});
};

/* Presentation only. Academic data, scoring, routes and storage are unchanged. */
function refineLessonComposition(){
 const main=$('.lg-lesson .lesson-main');if(!main)return;const id=experienceLessonId(),l=lessons.find(l=>l.id===id);if(!l)return;
 const heading=$('.lg-lesson-heading',main),meta=$('.eyebrow',heading);if(meta)meta.innerHTML='<span>الوحدة '+String(lessons.indexOf(l)+1).padStart(2,'0')+' من 06</span><span class="vf-duration">'+l.minutes+' دقائق للمراجعة</span>';
 const position=$('.lg-position',main),nav=$('.lg-stage-nav',main);if(position&&nav&&!nav.closest('.vf-learning-navigation')){const host=document.createElement('div');host.className='vf-learning-navigation';position.before(host);host.append(position,nav);}
 main.dataset.learningPart=learningStages[learningStage(id)][0];
 const output=$('.lg-output',main);if(output&&!output.querySelector('.vf-output-result')){const pre=$(':scope>pre',output),title=$(':scope>h3',output);if(pre&&title){const result=document.createElement('div');result.className='vf-output-result';title.before(result);result.append(title,pre);const prose=document.createElement('div');prose.className='vf-output-explanation';while(result.nextSibling)prose.append(result.nextSibling);output.append(prose);}}
}
function refineCatalogComposition(){
 for(const index of $$('.pm-index')){index.classList.add('vf-course-grid');for(const row of $$('.pm-row',index)){
  if(row.closest('.t221-catalog'))continue;
  const id=row.hash.split('/')[2],l=lessons.find(l=>l.id===id);if(!l||row.dataset.visualRefined)return;row.dataset.visualRefined='true';const state=experienceLessonStatus(id),number=$('.nb-index-no',row),status=$('.pm-index-status',row);
  const duration=document.createElement('span');duration.className='vf-lesson-duration';duration.textContent=l.minutes+' دقائق';number.after(duration);
  const detail=document.createElement('span');detail.className='vf-lesson-detail';detail.textContent=state.completed?'اجتزت سؤال الفهم':state.visited?state.detail:'فكرة، مثال، وتجربة قصيرة';status?.append(detail);
 }}
}
function refinePracticeWelcome(){
 const intro=$('.mock-intro');if(!intro||P.draft||intro.querySelector('.vf-practice-welcome'))return;const guidance=$('.px-exam-guidance',intro);if(!guidance)return;
 const welcome=document.createElement('div');welcome.className='vf-practice-welcome';while(intro.firstChild&&intro.firstChild!==guidance)welcome.append(intro.firstChild);intro.prepend(welcome);
 const action=$('[data-act="start-exam"]',welcome),facts=document.createElement('dl');facts.className='vf-practice-facts';facts.innerHTML='<div><dt>الفقرات</dt><dd>'+mockQuestions.length+'</dd></div><div><dt>مجموع الدرجات</dt><dd>'+mockQuestions.reduce((sum,q)=>sum+q.marks,0)+'</dd></div><div><dt>وقت مقترح</dt><dd><bdi dir="ltr">25–35</bdi><small>دقيقة</small></dd></div>';if(action)action.before(facts);else welcome.append(facts);
 const marking=$('#mock-marking',intro);if(marking)guidance.after(marking);
}
function refineExamComposition(){
 for(const tabs of $$('.exam-tabs'))tabs.classList.add('vf-exam-tabs');
 for(const completion of $$('.t221-completion')){
  completion.classList.add('vf-code-completion');completion.tabIndex=0;completion.setAttribute('role','region');completion.setAttribute('aria-label','كود البرنامج؛ يمكن تمريره أفقيًا عند الحاجة');
  if(!completion.nextElementSibling?.classList.contains('vf-code-hint')){const hint=document.createElement('p');hint.className='vf-code-hint';hint.textContent='يمكنك تمرير الكود أفقيًا لعرض السطر كاملًا.';completion.after(hint);}
 }
}
function refineResultsComposition(){
 for(const text of $$('.revision-action p'))text.innerHTML=learningText(text.textContent);
}
const renderBeforeVisualRefinement=render;
render=function(keep=false){renderBeforeVisualRefinement(keep);refineLessonComposition();refineCatalogComposition();refinePracticeWelcome();refineExamComposition();refineResultsComposition();};

/* One quiet invitation per page load. Refreshing offers the invitation again. */
(() => {
 const initialized = Symbol.for('tgn221.community.invite.initialized');
 if (window[initialized]) return;
 window[initialized] = true;

 const inviteUrl = 'https://chat.whatsapp.com/J7XzjPqa9M46z1OTnnagK7';
 const lifetime = 24000;
 const delay = 300;
 const quietPeriod = 1200;
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const routes = new Set(['/', '/learn', '/results']);

 const events = new AbortController();
 const observer = new MutationObserver(reconcile);
 let card, previousFocus, initialScroll;
 let readyAt = 0, lastActivity = 0, showTimer, expiryTimer, announcementTimer;
 let finished = false;

 function isBlocked() {
  const currentRoute = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
  const route = currentRoute.split('?')[0].replace(/\/+$/, '') || '/';
  return document.hidden || innerHeight < 500 || !routes.has(route) ||
   !!document.querySelector('dialog[open],#menu-toggle[aria-expanded=true],#toast:not([hidden]),#site.active-assessment') ||
   !!document.activeElement?.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])');
 }

 function dismiss(immediate = false) {
  if (finished) return;
  finished = true;
  clearTimeout(showTimer);
  clearTimeout(expiryTimer);
  clearTimeout(announcementTimer);
  observer.disconnect();
  events.abort();
  if (!card) return;

  const hadFocus = card.contains(document.activeElement);
  card.inert = true;
  card.dataset.leaving = 'true';
  if (hadFocus && !immediate) {
   const target = previousFocus?.isConnected && previousFocus !== document.body
    ? previousFocus : document.querySelector('#navigation .ed-brand');
   target?.focus({preventScroll:true});
  }
  if (immediate || motion.matches) card.remove();
  else setTimeout(() => card.remove(), 170);
 }

 function show() {
  if (finished || card || isBlocked()) return;

  previousFocus = document.activeElement;
  initialScroll = scrollY;
  card = document.createElement('aside');
  card.id = 'tgn-community-invite';
  card.dir = 'rtl';
  card.setAttribute('aria-labelledby', 'ci-title');
  card.innerHTML = `
   <a class="ci-join" href="${inviteUrl}" target="_blank" rel="noopener noreferrer">
    <span class="ci-brand" aria-hidden="true"></span>
    <span class="ci-copy"><span id="ci-title">مجتمع تقن</span>
     <span class="ci-link-label">انضم عبر واتساب<span class="ci-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg></span></span>
    </span><span class="ci-sr">، يفتح في تبويب جديد</span>
   </a>
   <button class="ci-close" type="button" aria-label="إغلاق دعوة المجتمع">
    <svg class="ci-timer" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
     <circle class="ci-ring-track" cx="20" cy="20" r="15"/>
     <circle class="ci-ring" cx="20" cy="20" r="15" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/>
     <path class="ci-cross" d="m16 16 8 8m-8 0 8-8"/>
    </svg>
   </button>
   <span class="ci-sr ci-announcement" role="status" aria-live="polite"></span>`;
  const brand = JSON.parse(document.getElementById('brand-assets')?.textContent || '{}');
  const logo = new Image(28, 28);
  logo.src = brand.whatsapp;
  logo.alt = '';
  card.querySelector('.ci-brand').append(logo);
  card.querySelector('.ci-close').addEventListener('click', () => dismiss());
  card.querySelector('.ci-join').addEventListener('click', () => setTimeout(dismiss, 0));
  card.addEventListener('focusin', event => {
   if (event.relatedTarget && !card.contains(event.relatedTarget)) previousFocus = event.relatedTarget;
  });
  document.body.append(card);

  if (!motion.matches) {
   card.querySelector('.ci-ring').animate([{strokeDashoffset:'0'},{strokeDashoffset:'100'}],
    {duration:lifetime,easing:'linear',fill:'forwards'});
  }
  expiryTimer = setTimeout(dismiss, lifetime);
  announcementTimer = setTimeout(() => {
   card.querySelector('.ci-announcement').textContent = 'يمكنك الانضمام إلى مجتمع تقن على واتساب.';
  }, 200);
 }

 function attempt() {
  showTimer = null;
  if (finished || isBlocked()) return;
  if (Date.now() - lastActivity < quietPeriod) { reconcile(); return; }
  show();
 }

 function reconcile() {
  if (finished) return;
  if (card) {
   if (isBlocked()) dismiss(true);
   return;
  }
  if (!document.documentElement.classList.contains('tgn-ready')) return;
  readyAt ||= Date.now();
  if (showTimer || isBlocked()) return;
  showTimer = setTimeout(attempt, Math.max(0, readyAt + delay - Date.now(), lastActivity + quietPeriod - Date.now()));
 }

 const options = {signal:events.signal};
 const passive = {...options,passive:true,capture:true};
 for (const type of ['pointerdown','wheel','touchstart']) {
  document.addEventListener(type, event => {
   if (card?.contains(event.target)) return;
   lastActivity = Date.now();
   reconcile();
  }, passive);
 }
 document.addEventListener('keydown', event => {
  if (card?.contains(event.target) && event.key === 'Escape') {
   event.preventDefault();
   dismiss();
  } else {
   lastActivity = Date.now();
   reconcile();
  }
 }, options);
 for (const type of ['focusin','visibilitychange']) document.addEventListener(type, reconcile, options);
 for (const type of ['resize','pageshow']) addEventListener(type, reconcile, options);
 addEventListener('hashchange', () => { if (card) dismiss(true); else reconcile(); }, options);
 addEventListener('scroll', () => {
  if (card && Math.abs(scrollY - initialScroll) > 72) dismiss();
  else { lastActivity = Date.now(); reconcile(); }
 }, {...options,passive:true});
 addEventListener('pagehide', () => { if (card) dismiss(true); }, options);
 observer.observe(document.body, {subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','aria-expanded']});
 observer.observe(document.documentElement, {attributes:true,attributeFilter:['class']});
 reconcile();
})();

// 13. INITIALIZATION
document.documentElement.style.setProperty('--hero-image',`url("${ASSETS['/brand/hero-cinematic.webp']||''}")`);
$$('[data-asset]').forEach(img=>img.src=ASSETS[img.dataset.asset]||'');
window.TGNExperience=Object.freeze({getSnapshot:()=>structuredClone(productSnapshot()),getLearningProgress:()=>structuredClone(getLearningProgress()),showCompletion:openCompletionPanel,closePanel:closeDialog,notify:toast});
initializeViewportStability();save();render();updateScroll();
// End of application. No framework, runtime loader, analytics, eval or network dependency.
})();

;
{const data=document.createElement("script");data.type="application/json";data.id="brand-assets";data.textContent="{\"logo\":\"./assets/brand-logo.png\",\"instagram\":\"./assets/brand-instagram.png\",\"whatsapp\":\"data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iTGF5ZXJfMSIgZGF0YS1uYW1lPSJMYXllciAxIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA3MjAgNzIwIj4KICA8ZGVmcz4KICAgIDxzdHlsZT4KICAgICAgLmNscy0xIHsKICAgICAgICBmaWxsOiAjMjVkMzY2OwogICAgICB9CiAgICA8L3N0eWxlPgogIDwvZGVmcz4KICA8cGF0aCBjbGFzcz0iY2xzLTEiIGQ9Ik0zNjAsMEMxNjEuMTgsMCwwLDE2MS4xOCwwLDM2MGMwLDY1LjQxLDE3LjQ1LDEyNi43NSw0Ny45NCwxNzkuNjFMMCw3MjBsMTg3LjAyLTQ0LjIxYzUxLjM0LDI4LjE4LDExMC4yOCw0NC4yMSwxNzIuOTgsNDQuMjEsMTk4LjgyLDAsMzYwLTE2MS4xOCwzNjAtMzYwUzU1OC44MiwwLDM2MCwwWk0zNjAsNjU1LjUyYy02MC4xNywwLTExNi4xMy0xNy45OC0xNjIuODItNDguODdsLTExMC40OSwyOC4xNCwzMC45OS0xMDUuNjFjLTMzLjUzLTQ3LjkzLTUzLjItMTA2LjI2LTUzLjItMTY5LjE5LDAtMTYzLjIxLDEzMi4zMS0yOTUuNTIsMjk1LjUyLTI5NS41MnMyOTUuNTIsMTMyLjMxLDI5NS41MiwyOTUuNTItMTMyLjMxLDI5NS41Mi0yOTUuNTIsMjk1LjUyWiIvPgogIDxwYXRoIGNsYXNzPSJjbHMtMSIgZD0iTTQ0NC4zNSw0MDcuNTJsODcuMSw0MS4wNmM0LDEuODgsNi41Niw1Ljk0LDYuMiwxMC4zNC0uOTQsMTEuNDYtNS41NCwzNC40My0yNi4xMyw1NS4wMi01OC4xMiw1OC4xMi0xNjIuNDktNy42NC0xNjYuNzQtMTAuMTgtMjUuNjctMTMuNzktNTAuMDYtMzIuMjQtNzMuMTktNTUuMzYtMjMuMTItMjMuMTItNDEuNTgtNDcuNTItNTUuMzctNzMuMTktMi41NS00LjI0LTY4LjMxLTEwOC42MS0xMC4xOC0xNjYuNzQsMjAuNTktMjAuNTksNDMuNTYtMjUuMTksNTUuMDItMjYuMTMsNC40MS0uMzYsOC40NiwyLjIsMTAuMzQsNi4ybDQxLjA3LDg3LjFjMS45NCw0LjEyLDEuMDksOS4wMi0yLjEzLDEyLjI0bC0zMC42MSwzMC42MWMtNi42Miw2LjYyLTguNTYsMTYuOTMtNCwyNS4xMSwxMS4xNywyMC4wMywyNi4xOSwzOS4zMiw0My41OSw1Ny4wNywxNy43NSwxNy40LDM3LjA0LDMyLjQzLDU3LjA3LDQzLjU5LDguMTgsNC41NiwxOC40OCwyLjYyLDI1LjExLTRsMzAuNjEtMzAuNjFjMy4yMi0zLjIyLDguMTItNC4wOCwxMi4yNC0yLjEzWiIvPgo8L3N2Zz4=\"}";document.body.append(data);}
;
/* Presentation and access only. Questions, grading and storage remain in the app. */
(()=>{
  const main=document.getElementById('main'),site=document.getElementById('site'),dialog=document.getElementById('dialog');
  const choiceActions=new Set(['select-type','mini-type','set-operator','preview-op','select-shape','select-block','answer','mock-answer','set-sum','comparison','select-function','classify','error-token','review-filter','loop-jump','range-value','mock-index']);
  const supportingActions=new Set(['review-results','open-booklet','open-source','source-dialog','restart-exam-dialog','reset-builder','retry-original','retry-question']);
  const variants=['primary','secondary','tertiary','danger','danger-confirm'];
  const classifications=new WeakMap();
  function classify(el,family,variant=''){
    const previous=classifications.get(el);
    if(previous?.family!==family||previous?.variant!==variant){
      el.classList.remove('ds-ready');
      if(previous)el.classList.remove('ds-family-'+previous.family);
      requestAnimationFrame(()=>{if(el.isConnected)el.classList.add('ds-ready');});
    }
    el.classList.add('ds-family-'+family);classifications.set(el,{family,variant});
    if(previous?.variant!==variant){for(const name of variants)el.classList.remove('ds-'+name);}
    if(variant){el.classList.add('ds-action','ds-'+variant);el.classList.remove('ds-control');}
  }
  function actions(){
    const route=(window.TGNExperience?.getSnapshot().route||location.hash.slice(1)||'/').split('?')[0].replace(/\/+$/,'')||'/';
    for(const el of document.querySelectorAll('a,button,input,select,textarea,summary')){
      const act=el.dataset.act||'',tag=el.tagName;
      if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA'){classify(el,'field');el.classList.add('ds-field');continue;}
      if(tag==='SUMMARY'){classify(el,'disclosure');el.classList.add('ds-disclosure');continue;}
      if(tag==='A'){
        if(el.matches('.skip-link')){classify(el,'skip-link');continue;}
        if(el.matches('.button,.ed-button,.nx-action')){classify(el,'action',el.matches('.secondary,.secondary-flat,.nx-action-dark')?'secondary':'primary');continue;}
        if(el.matches('.nb-quiet-link,.ed-text-link,.nb-colophon-links>a')){classify(el,'action',el.closest('.nb-colophon-links')?'secondary':'tertiary');continue;}
        if(el.matches('.nb-index-row,.sidebar-lesson,.nb-continue,.revision-action>a')||el.closest('.nb-exam-index')){classify(el,'item-link');el.classList.add('ds-item-link');continue;}
        if(el.closest('nav,.breadcrumbs,.breadcrumb')||el.matches('.ed-brand,.nb-footer-brand')){
          classify(el,'navigation');el.classList.add('ds-navigation');
          if(el.closest('.ed-nav-links')){const destination=el.hash.slice(1).replace(/\/+$/,'')||'/',active=destination==='/'?route==='/':route===destination||route.startsWith(destination+'/');el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');}
          continue;
        }
        classify(el,'text-link');el.classList.add('ds-link');continue;
      }
      if(act==='confirm-reset'){classify(el,'action','danger-confirm');el.classList.add('ds-danger');continue;}
      if(act==='reset-progress'){classify(el,'action','tertiary');el.classList.add('ds-reset-action');el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-controls','dialog');continue;}
      if(act==='open-source'&&el.closest('.px-source-panel')){classify(el,'action','secondary');continue;}
      if(el.matches('.modal-close,.icon-button,#menu-toggle')||el.dataset.journey==='dismiss-award'||el.dataset.notebook==='dismiss-toast'){
        classify(el,'icon');el.classList.add('ds-control','ds-icon');continue;
      }
      if(choiceActions.has(act)&&!el.matches('.button')){
        classify(el,act==='error-token'?'code-token':'choice');el.classList.add('ds-control','ds-choice');
        if(act==='error-token')el.classList.add('ds-code-token');
        if(!el.hasAttribute('aria-pressed')&&!el.matches('[role=radio],[role=tab]'))el.setAttribute('aria-pressed',String(el.matches('.selected,.active,.chosen,.current')));
        continue;
      }
      if(el.dataset.ux==='lesson-step'&&!el.matches('.button')||act==='exam-tab'||act==='exam-part'&&!el.matches('.button')){
        classify(el,'tab');el.classList.add('ds-control','ds-tab');continue;
      }
      if(el.matches('.button,.ed-button,.jt-capsule')&&!supportingActions.has(act)){
        classify(el,'action',el.matches('.danger')?'danger':el.matches('.secondary,.secondary-flat')?'secondary':'primary');continue;
      }
      if(supportingActions.has(act)||el.matches('.nb-quiet-link,.text-button,.ed-text-link,.copy-code')||el.dataset.notebook==='about'){
        classify(el,'action',act==='review-results'||act==='reset-builder'||act==='retry-original'||act==='retry-question'||act==='open-booklet'&&el.closest('.nb-source')?'secondary':'tertiary');continue;
      }
      classify(el,'control');el.classList.add('ds-control');
    }
  }
  function actionLabel(el,text){
    const label=el.querySelector('.jt-button-label');
    if(label){if(label.textContent!==text)label.textContent=text;}
    else if(el.textContent!==text)el.textContent=text;
  }
  function lineIcon(path,className){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
    svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('class',className);
    const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',path);svg.append(line);return svg;
  }
  function refineHeroArrows(){
    const forward=main.querySelector('.nx-hero-actions .jt-button-arrow');
    if(forward&&!forward.querySelector('svg'))forward.replaceChildren(lineIcon('M20 12H4m6-6-6 6 6 6','ds-arrow-icon'));
    const down=main.querySelector('.nx-hero-actions .nx-action-dark>i');
    if(down&&!down.querySelector('svg'))down.replaceChildren(lineIcon('M12 4v16m-6-6 6 6 6-6','ds-arrow-icon'));
  }
  function simplifyHome(){
    const home=main.querySelector('.nb-home');if(!home||home.classList.contains('ds-home-simplified'))return;
    home.classList.add('ds-home-simplified');
    const resume=home.querySelector('.nx-hero .nb-continue'),primary=home.querySelector('.nx-hero-actions .nx-action-gold');
    if(resume&&primary){primary.href=resume.href;actionLabel(primary,resume.hash.includes('/mock-exam')?'أكمل الاختبار':'تابع المراجعة');resume.remove();}
    const foot=home.querySelector('.nx-hero-foot'),count=foot?.querySelector('span:nth-child(2)');
    if(foot&&count){foot.replaceChildren(count);foot.classList.add('ds-hero-summary');}
    const section=home.querySelector('.nb-final-copy');
    if(section){
      section.querySelector('.nb-section-label').textContent='اختبار تجريبي';
      section.querySelector('h2').textContent='اختبر فهمك';
      section.querySelector('p').textContent='22 فقرة · 40 درجة';
      const start=section.querySelector('.nb-final-actions>.button');
      if(start){
        const resumed=start.textContent.includes('أكمل');start.classList.remove('secondary');
        if(!start.querySelector('.jt-button-label')&&primary?.querySelector('.jt-button-label')){start.innerHTML=primary.innerHTML;start.classList.add('jt-capsule');}
        actionLabel(start,resumed?'أكمل الاختبار':'ابدأ الاختبار');
      }
      const results=section.querySelector('.nb-final-actions>a[href="#/results/"]');
      if(results&&!results.textContent.includes('شوف نتائجك السابقة'))results.remove();
    }
  }
  function importantInformation(){
    simplifyHome();
    refineHeroArrows();
    for(const progress of main.querySelectorAll('.pm-overall'))if(!progress.classList.contains('px-progress')&&!progress.querySelector('.ds-progress-label')){
      const label=document.createElement('p');label.className='ds-progress-label';label.textContent='تقدّمك في المراجعة';progress.prepend(label);
    }
    const learning=main.querySelector('.nx-try-copy>.nb-quiet-link');
    if(learning){const title=document.createElement('h3');title.className='ds-lab-title';learning.before(title);title.append(learning);}
    const footer=document.querySelector('#footer .nb-colophon-bottom');
    /* Optional footer reference/about actions are intentionally commented out.
    if(footer&&!document.querySelector('.ds-footer-resources')){
      const resource=document.createElement('div');resource.className='ds-footer-resources';
      resource.innerHTML='<button type="button" data-act="open-booklet" class="nb-quiet-link">المذكرة الأصلية ↗</button>';footer.insertBefore(resource,footer.querySelector('[data-notebook=about]'));
    }
    if(footer&&!footer.querySelector('.ds-footer-utilities')){
      const group=document.createElement('div');group.className='ds-footer-utilities';group.setAttribute('role','group');group.setAttribute('aria-label','روابط وأدوات الموقع');
      const resource=footer.querySelector('.ds-footer-resources'),about=footer.querySelector('[data-notebook=about]'),reset=footer.querySelector('[data-act=reset-progress]');
      group.append(resource,about,reset);footer.insertBefore(group,footer.lastElementChild);
      const reference=resource.querySelector('button');reference.textContent='المذكرة الأصلية';reference.append(lineIcon('M7 17 17 7M7 7h10v10','ds-footer-external'));
    }
    */
    if(footer&&!footer.querySelector('.ds-footer-utilities')){
      const group=document.createElement('div');group.className='ds-footer-utilities';group.setAttribute('role','group');group.setAttribute('aria-label','أدوات التقدّم');
      const reset=footer.querySelector('[data-act=reset-progress]');if(reset)group.append(reset);footer.insertBefore(group,footer.lastElementChild);
    }
    storageStatus();
  }
  function storageStatus(){
    const unavailable=!document.getElementById('storage-alert').hidden,status=document.querySelector('.nb-colophon-bottom>span:first-child');
    if(window.TGNExperience){if(status){status.classList.add('ds-storage-status');status.setAttribute('role','status');}return;}
    if(status){
      status.classList.add('ds-storage-status');status.classList.toggle('is-unavailable',unavailable);status.setAttribute('role','status');
      const text=unavailable?'الحفظ غير متاح على هذا المتصفح؛ قد لا يُحفظ تقدّمك.':'تقدّمك محفوظ على هذا الجهاز.';
      if(status.textContent!==text)status.textContent=text;
      if(!status.querySelector('.ds-save-icon'))status.prepend(lineIcon(unavailable?'M12 6v8m0 4h.01':'M5 12l4 4L19 6','ds-save-icon'));
    }
    const hero=main.querySelector('.nx-hero-foot>span:last-child');if(hero&&unavailable&&hero.textContent.includes('محفوظ'))hero.textContent='الحفظ غير متاح على هذا المتصفح.';
  }
  new MutationObserver(storageStatus).observe(document.getElementById('storage-alert'),{attributes:true,attributeFilter:['hidden']});
  const release=()=>document.querySelectorAll('.ds-pressed').forEach(el=>el.classList.remove('ds-pressed'));
  document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('.ds-action,.ds-control');if(el&&!el.disabled&&e.button===0)el.classList.add('ds-pressed');},{passive:true});
  document.addEventListener('keydown',e=>{if(!['Enter',' '].includes(e.key))return;const el=e.target.closest?.('.ds-action,.ds-control');if(el&&!el.disabled)el.classList.add('ds-pressed');});
  for(const name of ['pointerup','pointercancel','keyup','blur'])addEventListener(name,release);
  // Busy feedback is tied to the actual asynchronous clipboard operation.
  const pendingCopies=new Map();let copyTrigger=null;
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('[data-act=copy]');if(!el)return;
    if(el.getAttribute('aria-busy')==='true'){e.preventDefault();e.stopImmediatePropagation();return;}
    copyTrigger=el;
  },true);
  addEventListener('tgn:copy-start',event=>{
    const el=copyTrigger&&Number(copyTrigger.dataset.id)===event.detail.index?copyTrigger:Array.from(document.querySelectorAll('[data-act=copy]')).find(e=>Number(e.dataset.id)===event.detail.index);
    if(!el)return;pendingCopies.set(el,{disabled:el.disabled,operation:event.detail.operation});el.setAttribute('aria-busy','true');el.disabled=true;
  });
  addEventListener('tgn:copy-done',event=>{
    for(const [el,entry]of pendingCopies)if(entry.operation===event.detail.operation){el.disabled=entry.disabled;el.removeAttribute('aria-busy');pendingCopies.delete(el);}
  });
  new MutationObserver(()=>{
    if(document.getElementById('toast').hidden)return;
    window.dispatchEvent(new Event('tgn:notice-ready'));
  }).observe(document.getElementById('toast'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  let keyboard=false;
  document.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Enter')keyboard=true;},true);
  document.addEventListener('pointerdown',()=>{keyboard=false;},true);
  function codeRegions(){
    for(const pre of main.querySelectorAll('pre')){
      if(pre.scrollWidth>pre.clientWidth+1){pre.tabIndex=0;pre.setAttribute('role','region');pre.setAttribute('aria-label','مثال برمجي؛ استخدم مفاتيح الأسهم للتمرير الأفقي');}
      else{pre.removeAttribute('tabindex');pre.removeAttribute('role');pre.removeAttribute('aria-label');}
    }
  }
  let scheduled=false;
  function refresh(){importantInformation();actions();codeRegions();window.dispatchEvent(new Event('tgn:ui-ready'));}
  // Complete presentation in the same render transaction, before the browser paints.
  addEventListener('tgn:state',refresh);
  new MutationObserver(()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;refresh();});}).observe(site,{childList:true,subtree:true});
  new MutationObserver(()=>{actions();window.dispatchEvent(new Event('tgn:ui-ready'));}).observe(dialog,{childList:true,subtree:true});
  addEventListener('resize',codeRegions);
  addEventListener('hashchange',()=>{if(!keyboard)return;requestAnimationFrame(()=>{if(dialog.open)return;const heading=main.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}});});
  refresh();
})();

;
/* Event-driven product feedback; all learning/persistence decisions come from TGNExperience. */
(()=>{
  'use strict';
  const api=window.TGNExperience;if(!api)return;
  const main=document.getElementById('main'),dialog=document.getElementById('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const animationJobs=new Set(),frames=new Map();let renderQueued=false,completionEvent=null,completionPanel=null,completionFocus=null;
  let flowCanvas=null,flowObserver=null,flowFrame=0,flowSequence=0;
  let previousProgress=api.getSnapshot().progress.percentage,pendingProgressFrom=null;
  const brandAssets=JSON.parse(document.getElementById('brand-assets')?.textContent||'{}'),brandSource=brandAssets.logo;
  function enhanceBrand(){
    if(!brandSource)return;
    for(const image of document.querySelectorAll('img[data-asset="/brand/tgn-logo.jpg"],.px-banner-logo')){
      if(image.classList.contains('px-brand-symbol'))continue;
      image.src=brandSource;image.classList.add('px-brand-symbol');image.alt=image.classList.contains('px-banner-logo')?'':'شعار تقن';
    }
    let favicon=document.querySelector('link[rel="icon"]');if(!favicon){favicon=document.createElement('link');favicon.rel='icon';document.head.append(favicon);}if(favicon.getAttribute('href')!==brandSource)favicon.href=brandSource;
  }
  function enhanceAuthorCredit(){
    const credit=document.querySelector('.nb-colophon-author');if(!credit||credit.classList.contains('px-author-credit'))return;
    credit.classList.add('px-author-credit');credit.innerHTML='<span class="px-author-name">إعداد: إبراهيم علي</span><small><span>مملكة البحرين</span><svg class="px-bahrain-flag" viewBox="0 0 36 24" aria-hidden="true" focusable="false"><rect width="36" height="24" fill="#ce1126"/><path d="M0 0H9L15 2.4 9 4.8 15 7.2 9 9.6 15 12 9 14.4 15 16.8 9 19.2 15 21.6 9 24H0Z" fill="#fff"/></svg></small>';
  }
  const escaped=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function icon(kind='new',extra=''){
    const paths=kind==='complete'?'<circle cx="12" cy="12" r="9.5"/><path class="px-check-path" d="m7 12 3 3 7-7"/>':kind==='started'?'<circle cx="12" cy="12" r="9.5"/><path d="M12 2.5a9.5 9.5 0 0 1 0 19Z" fill="currentColor" stroke="none" opacity=".2"/><path d="M12 7v5l3 2"/>':kind==='ready'?'<circle cx="12" cy="12" r="9.5"/><path d="M8 12h8m-3-3 3 3-3 3"/>':kind==='warning'?'<path d="m12 3 10 18H2Z"/><path d="M12 9v5m0 3h.01"/>':kind==='reset'?'<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>':kind==='arrow'?'<path d="M20 12H4m6-6-6 6 6 6"/>':kind==='play'?'<path d="m8 5 11 7-11 7Z"/>':kind==='pause'?'<path d="M8 5v14M16 5v14"/>':kind==='menu'?'<path d="M4 6h16M4 12h16M4 18h16"/>':kind==='close'?'<path d="m6 6 12 12M6 18 18 6"/>':'<circle cx="12" cy="12" r="9.5"/><path d="M8 12h8"/>';
    const resolved=kind==='info'?'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10h.01"/>':kind==='external'?'<path d="M7 17 17 7M7 7h10v10"/>':kind==='submit'?'<path d="M6 3h9l4 4v14H6ZM15 3v5h4M9 12h7M9 16h7"/>':paths;
    const tone=kind==='complete'?'px-check':kind==='ready'?'px-ready-icon':kind==='started'?'px-started':'px-new';
    return '<svg class="px-state-icon '+tone+' '+extra+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+resolved+'</svg>';
  }
  function stateKind(lesson){return lesson.completed?'complete':lesson.passed?'ready':lesson.visited?'started':'new';}
  function resultIcon(success,extra=''){
    return '<svg class="px-result-icon '+(success?'px-result-correct':'px-result-incorrect')+' '+extra+'" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="14.3" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16" cy="16" r="11.6" fill="currentColor"/><path d="'+(success?'m9.5 16 4.3 4.2 8.8-9.3':'m11.5 11.5 9 9m0-9-9 9')+'" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function enhanceLessonSteps(snapshot){
    const lesson=snapshot.lessons.find(l=>snapshot.route.startsWith('/learn/'+l.id+'/'));if(!lesson)return;
    for(const nav of main.querySelectorAll('.ux-stepper')){
      const caption=nav.querySelector(':scope>span');if(caption)caption.hidden=true;
      const panels=main.querySelectorAll('.lesson-main>section.activity-panel');
      for(const button of nav.querySelectorAll('[data-ux=lesson-step]')){
        const step=Number(button.dataset.step),label=step===0?'جرّب الفكرة':'تأكّد من فهمك';
        if(!button.classList.contains('px-lesson-step')){button.classList.add('px-lesson-step');button.innerHTML='<span class="px-step-number" aria-hidden="true">'+(step+1)+'</span><span class="px-step-label">'+label+'</span>';button.setAttribute('aria-label','الخطوة '+(step+1)+': '+label);}
        if(panels[step]){panels[step].id='lesson-'+lesson.id+'-step-'+step;button.setAttribute('aria-controls',panels[step].id);}
      }
    }
  }
  function progressSaveState(saved){return saved.state==='pending'&&saved.readingPending&&saved.progressSaved?'saved':saved.state;}
  function enhanceBanner(){
    const hero=main.querySelector('.nx-hero');if(!hero||hero.classList.contains('px-banner'))return;
    const copy=hero.querySelector('.nx-hero-copy'),heading=copy?.querySelector('h1'),subtitle=copy?.querySelector(':scope>p');if(!heading||!subtitle)return;
    hero.classList.add('px-banner');
    const brand=document.createElement('div');brand.className='px-banner-brand';
    const original=document.querySelector('#navigation img');
    if(original){const logo=original.cloneNode(false);logo.removeAttribute('id');logo.removeAttribute('data-asset');logo.className='px-banner-logo'+(brandSource?' px-brand-symbol':'');logo.alt='';logo.setAttribute('aria-hidden','true');logo.width=116;logo.height=116;logo.loading='eager';brand.append(logo);}
    const eyebrow=copy.querySelector('.nx-eyebrow');if(eyebrow){eyebrow.textContent='المكتبات والتطبيقات الرياضية بلغة بايثون';brand.append(eyebrow);}copy.prepend(brand);
    heading.classList.add('px-banner-course');heading.innerHTML='<span>تقن</span><bdi dir="ltr">221</bdi>';
    subtitle.classList.add('px-banner-subtitle');subtitle.textContent='مذكرة مراجعة الامتحان النهائي';
    const credit=document.createElement('div');credit.className='px-banner-credit';credit.innerHTML='<span class="px-banner-stripes" aria-hidden="true"><i></i><i></i><i></i></span><p class="px-banner-author"><strong>إعداد: إبراهيم علي</strong><span>مملكة البحرين <svg class="px-bahrain-flag" viewBox="0 0 36 24" aria-hidden="true" focusable="false"><rect width="36" height="24" fill="#ce1126"/><path d="M0 0H9L15 2.4 9 4.8 15 7.2 9 9.6 15 12 9 14.4 15 16.8 9 19.2 15 21.6 9 24H0Z" fill="#fff"/></svg></span></p>';subtitle.after(credit);
  }
  const previewGoals=Object.fromEntries(globalThis.TGN221Course.lessons.map(l=>[l.id,[l.objective,l.takeaway]]));
  const previewPointer=matchMedia('(hover:hover) and (pointer:fine)');
  let preview=null,previewRow=null,previewDismissed=null,previewOpenTimer=0,previewCloseTimer=0;
  function detachPreviewDescription(row){if(!row)return;const ids=(row.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!=='lesson-learning-preview');if(ids.length)row.setAttribute('aria-describedby',ids.join(' '));else row.removeAttribute('aria-describedby');}
  function hideLessonPreview(dismiss=false){
    clearTimeout(previewOpenTimer);clearTimeout(previewCloseTimer);
    if(dismiss)previewDismissed=previewRow;
    detachPreviewDescription(previewRow);previewRow=null;if(preview)preview.hidden=true;
  }
  function showLessonPreview(row){
    clearTimeout(previewOpenTimer);clearTimeout(previewCloseTimer);
    if(!row?.isConnected||row===previewDismissed||dialog.open)return;
    const id=row.hash.split('/')[2],lesson=api.getSnapshot().lessons.find(l=>l.id===id),goals=previewGoals[id];if(!lesson||!goals)return;
    if(!preview){preview=document.createElement('div');preview.id='lesson-learning-preview';preview.className='px-lesson-preview';preview.setAttribute('role','tooltip');preview.dir='rtl';preview.hidden=true;document.body.append(preview);
      preview.addEventListener('pointerenter',()=>clearTimeout(previewCloseTimer));preview.addEventListener('pointerleave',()=>{if(document.activeElement!==previewRow)hideLessonPreview();});
    }
    if(previewRow===row&&!preview.hidden)return;
    detachPreviewDescription(previewRow);previewRow=row;
    preview.innerHTML='<span class="px-preview-eyebrow">ما ستتعلّمه</span><strong>'+escaped(lesson.title)+'</strong><ul>'+goals.map(goal=>'<li>'+escaped(goal)+'</li>').join('')+'</ul>';
    preview.style.inlineSize=Math.min(316,innerWidth-32)+'px';preview.hidden=false;
    const box=row.getBoundingClientRect(),height=preview.getBoundingClientRect().height,nav=document.getElementById('navigation').getBoundingClientRect(),minTop=Math.max(12,nav.bottom+10);
    const above=box.top-height-12,below=box.bottom+12;
    const top=above>=minTop&&above+height<=innerHeight-12?above:below>=minTop&&below+height<=innerHeight-12?below:null;
    if(top===null){hideLessonPreview();return;}
    const width=preview.getBoundingClientRect().width;preview.style.left=Math.max(16,Math.min(innerWidth-width-16,box.left+(box.width-width)/2))+'px';preview.style.top=top+'px';row.setAttribute('aria-describedby',((row.getAttribute('aria-describedby')||'')+' '+preview.id).trim());
  }
  function enhanceLessonPreviews(){
    for(const example of main.querySelectorAll('.pm-index .nb-index-example'))example.remove();
    for(const row of main.querySelectorAll('.pm-index .pm-row')){const description=row.querySelector('.nb-index-name>small');if(!description)continue;description.id='lesson-summary-'+row.hash.split('/')[2];const ids=(row.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);if(!ids.includes(description.id))row.setAttribute('aria-describedby',[description.id,...ids].join(' '));}
    if(previewRow&&(!previewRow.isConnected||dialog.open))hideLessonPreview();
  }
  function enhanceAchievements(){
    for(const details of main.querySelectorAll('.jt-achievements')){
      const summary=details.querySelector('summary'),cards=details.querySelectorAll('.jt-award'),earned=details.querySelectorAll('.jt-award.is-earned').length;if(!summary||!cards.length)continue;
      const key=earned+'/'+cards.length;if(details.getAttribute('data-product-awards')===key)continue;
      details.setAttribute('data-product-awards',key);details.classList.toggle('px-has-awards',earned>0);summary.classList.add('px-achievement-summary');
      let count=summary.querySelector('.px-achievement-count');if(!count){count=document.createElement('span');count.className='px-achievement-count';summary.insertBefore(count,summary.querySelector('.jt-awards-open'));}
      count.innerHTML='<bdi dir="ltr">'+earned+'</bdi> <span>من '+cards.length+'</span>';
      const note=summary.querySelector(':scope>span:first-child>span:last-child>small');if(note)note.textContent=earned?'إنجازات حقّقتها مع تقدّمك':'تُفتح الإنجازات مع تقدّمك';
    }
  }
  function capsuleMarkup(p,sessionOnly){
    const full=p.total>0&&p.completed===p.total,text=p.completed+' من '+p.total+' وحدات مكتملة';
    return '<span class="px-liquid-pill'+(full?' is-full':'')+'" dir="rtl" role="progressbar" aria-label="'+(sessionOnly?'تقدّم هذه الجلسة':'تقدّمك في المراجعة')+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p.percentage+'" aria-valuetext="'+text+'، '+p.percentage+' بالمئة'+(sessionOnly?' في الجلسة الحالية':'')+'"><span class="px-liquid-well" aria-hidden="true"><span class="px-liquid-fill" style="width:'+p.percentage+'%"><svg class="px-liquid-meniscus" viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0C-4 22 22 30 10 52C-2 72 20 80 4 100"/></svg></span></span><span class="px-liquid-content" aria-hidden="true"><span class="px-liquid-count">'+(full?icon('complete'):'')+'<bdi dir="ltr">'+p.completed+'</bdi><span>من '+p.total+' وحدات مكتملة</span></span><bdi class="px-liquid-percentage" dir="ltr"><span>'+p.percentage+'</span><small>%</small></bdi></span></span>';
  }
  function progressMarkup(p,sessionOnly=false){return '<span class="px-progress-heading">'+(sessionOnly?'تقدّم هذه الجلسة':'تقدّمك في المراجعة')+'</span>'+capsuleMarkup(p,sessionOnly);}
  function timelineMarkup(lessons){
    const next=lessons.find(lesson=>!lesson.completed),names={libraries:'المكتبات',sympy:'المعادلات',arrays:'المصفوفات',roots:'الجذور',distance:'المسافة',plotting:'الرسم'};
    return '<span class="px-timeline-list" role="list" style="--lesson-count:'+lessons.length+'">'+lessons.map((lesson,index)=>{
      const kind=stateKind(lesson),current=lesson.id===next?.id;
      const state=lesson.completed?'مكتمل':lesson.passed?'جاهز لتأكيد الإكمال':lesson.visited?'قيد المراجعة':'لم يبدأ';
      const label='الوحدة '+(index+1)+': '+lesson.title+'، '+state+(current?'، التالية للمراجعة':'');
      const mark=kind==='new'?'<bdi dir="ltr">'+(index+1)+'</bdi>':icon(kind==='complete'?'complete':kind==='ready'?'ready':'started');
      return '<span class="px-timeline-step'+(lesson.completed&&lessons[index+1]?.completed?' is-linked':'')+'" role="listitem"><a class="px-timeline-stop is-'+kind+(current?' is-next':'')+'" href="#/learn/'+escaped(lesson.id)+'/"'+(current?' aria-current="step"':'')+' aria-label="'+escaped(label)+'" title="'+escaped(lesson.title+' · '+state)+'"><span class="px-timeline-marker" aria-hidden="true">'+mark+'</span><span class="px-timeline-name">'+escaped(names[lesson.id]||lesson.title)+'</span></a></span>';
    }).join('')+'</span>';
  }
  function enhanceTimeline(panel,snapshot){
    const host=panel.querySelector('.px-progress-timeline'),next=snapshot.lessons.find(lesson=>!lesson.completed);
    const key=snapshot.lessons.map(lesson=>lesson.id+':'+stateKind(lesson)).join('|');
    if(host.getAttribute('data-timeline-value')!==key){host.setAttribute('data-timeline-value',key);host.innerHTML=timelineMarkup(snapshot.lessons);}
    const link=panel.querySelector('.px-progress-next'),href=next?'#/learn/'+next.id+'/':'#/mock-exam/';
    const started=snapshot.lessons.some(lesson=>lesson.visited||lesson.completed);
    const text=next?(next.visited||next.passed?'أكمل: ':started?'تابع: ':'ابدأ: ')+next.title:snapshot.activeExam?'أكمل الاختبار':'اختبر فهمك';
    if(link.getAttribute('href')!==href)link.setAttribute('href',href);
    if(link.querySelector('.px-progress-next-label').textContent!==text)link.querySelector('.px-progress-next-label').textContent=text;
  }
  function animateCapsule(pill,from,to){
    const fill=pill.querySelector('.px-liquid-fill'),number=pill.querySelector('.px-liquid-percentage>span');
    const finish=()=>{fill.style.width=to+'%';number.textContent=String(to);pill.classList.remove('is-filling');};
    if(reduce.matches||document.hidden||from>=to){finish();return;}
    const started=performance.now(),job={id:0,finish};pill.classList.add('is-filling');
    // The semantic value stays authoritative; only the visible fill and number interpolate.
    function tick(now){
      if(!pill.isConnected||document.hidden){finish();frames.delete(pill);return;}
      const elapsed=Math.min(1,(now-started)/750);
      // Solve the x-coordinate of cubic-bezier(.22,1,.36,1) for synchronized motion.
      let low=0,high=1,t=elapsed;
      for(let i=0;i<12;i++){const x=3*(1-t)*(1-t)*t*.22+3*(1-t)*t*t*.36+t*t*t;if(x<elapsed)low=t;else high=t;t=(low+high)/2;}
      const value=from+(to-from)*(1-Math.pow(1-t,3));
      fill.style.width=value+'%';number.textContent=String(Math.round(value));
      if(elapsed<1)job.id=requestAnimationFrame(tick);else{finish();frames.delete(pill);}
    }
    fill.style.width=from+'%';number.textContent=String(from);frames.set(pill,job);job.id=requestAnimationFrame(tick);
  }
  function enhanceCapsules(snapshot){
    const p=snapshot.progress,sessionOnly=!!snapshot.persistence.protectedData;
    if(p.percentage>previousProgress&&pendingProgressFrom===null)pendingProgressFrom=previousProgress;
    if(p.percentage<previousProgress)pendingProgressFrom=null;
    const from=pendingProgressFrom??p.percentage;
    const key=p.completed+'/'+p.total+':'+sessionOnly;
    const summary=main.querySelector('.ds-hero-summary>span');if(summary)summary.classList.add('px-progress-summary');
    if(main.querySelector('.nb-home')&&!summary)return;
    const panels=main.querySelectorAll('.pm-overall,.px-progress-summary');
    for(const panel of panels){
      panel.classList.add('px-progress');
      if(panel.getAttribute('data-product-value')!==key){
        panel.setAttribute('data-product-value',key);panel.innerHTML=progressMarkup(p,sessionOnly)+'<span class="px-progress-timeline" role="navigation" aria-label="مسار وحدات المراجعة"></span><a class="px-progress-next"><span class="px-progress-next-icon" aria-hidden="true">'+icon('arrow')+'</span><span class="px-progress-next-label"></span></a><span class="px-progress-guidance"></span>';
        animateCapsule(panel.querySelector('.px-liquid-pill'),from,p.percentage);
      }
      enhanceTimeline(panel,snapshot);
      const saved=snapshot.persistence,state=progressSaveState(saved);
      const guidance=sessionOnly?'تقدّم هذه الجلسة؛ بيانات الجهاز السابقة لم تتغيّر.':state==='failed'?'تعذّر الحفظ على الجهاز؛ تقدّمك متاح في هذه الجلسة.':state==='pending'?'جارٍ حفظ التقدّم…':'';
      const note=panel.querySelector('.px-progress-guidance');if(note.textContent!==guidance)note.textContent=guidance;
      note.classList.toggle('is-unsaved',sessionOnly||saved.state==='failed');
    }
    if(panels.length)pendingProgressFrom=null;
    previousProgress=p.percentage;
  }
  function enhanceProgress(snapshot){
    const p=snapshot.progress;enhanceCapsules(snapshot);
    const heroAction=main.querySelector('.nx-hero-actions .ds-primary');
    if(heroAction&&p.completed===p.total&&!snapshot.activeExam){heroAction.setAttribute('href','#/mock-exam/');const label=heroAction.querySelector('.jt-button-label');if(label&&label.textContent!=='اختبر ما تعلّمت')label.textContent='اختبر ما تعلّمت';}
    for(const row of main.querySelectorAll('.pm-index .pm-row')){
      const id=row.hash.split('/')[2],lesson=snapshot.lessons.find(l=>l.id===id);if(!lesson)continue;
      const kind=stateKind(lesson),key=kind+':'+lesson.step;
      if(row.getAttribute('data-product-value')===key)continue;
      row.setAttribute('data-product-value',key);row.classList.toggle('px-ready',kind==='ready');
      const action=lesson.completed?'مراجعة مجددًا':lesson.passed?'تأكيد الإكمال':lesson.visited?'تابع المراجعة':'ابدأ الدرس';
      row.setAttribute('aria-label',lesson.title+'، '+lesson.label+'، '+action);
      const title=row.querySelector('.pm-index-status>strong');if(title)title.innerHTML=icon(kind)+escaped(lesson.label);
      const detail=row.querySelector('.pm-index-status>small');if(detail)detail.textContent=lesson.completed?'الوحدة مكتملة':lesson.passed?'اجتزت السؤال؛ أكّد الإكمال':lesson.visited?'الخطوة '+lesson.step+' من 3':'متاح للبدء';
      const track=row.querySelector('[role=progressbar]');if(track){track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','3');track.setAttribute('aria-valuenow',String(lesson.step));track.setAttribute('aria-valuetext',lesson.completed?'الوحدة مكتملة':'الخطوة '+lesson.step+' من 3');if(track.firstElementChild)track.firstElementChild.style.width=lesson.step/3*100+'%';}
      const end=row.querySelector('.pm-state-icon');if(end)end.innerHTML=icon('arrow')+'<span>'+action+'</span>';
    }
    const current=snapshot.lessons.find(l=>snapshot.route.startsWith('/learn/'+l.id+'/'));
    if(current){
      const position=main.querySelector('.pm-lesson-position');
      if(position){
        const track=position.querySelector('[role=progressbar]');if(track){track.setAttribute('aria-label','خطوات الوحدة');track.setAttribute('aria-valuemax','3');track.setAttribute('aria-valuenow',String(current.step));track.setAttribute('aria-valuetext','الخطوة '+current.step+' من 3؛ '+current.label);if(track.firstElementChild)track.firstElementChild.style.width=current.step/3*100+'%';}
        for(const mark of position.querySelectorAll('.pm-milestones>.done>span'))if(!mark.querySelector('svg'))mark.innerHTML=icon('complete');
        if(current.completed){const guidance=position.querySelector('.pm-step-guidance');if(guidance&&guidance.textContent!=='الوحدة مكتملة. يمكنك العودة لأي خطوة للمراجعة.')guidance.textContent='الوحدة مكتملة. يمكنك العودة لأي خطوة للمراجعة.';}
      }
      const complete=main.querySelector('.lesson-complete');
      if(complete){
        const heading=complete.querySelector('h3');if(current.completed&&heading&&!heading.querySelector('svg'))heading.innerHTML=icon('complete')+'<span>الوحدة مكتملة</span>';
        const button=complete.querySelector('[data-act=complete-lesson]');if(button&&!current.completed){const label=button.querySelector('.jt-button-label');if(label&&label.textContent!=='تأكيد إكمال الوحدة')label.textContent='تأكيد إكمال الوحدة';}
      }
    }
    for(const side of main.querySelectorAll('.pm-sidebar.is-complete>span'))if(!side.querySelector('svg'))side.innerHTML=icon('complete');
    for(const feedback of main.querySelectorAll('.feedback')){const mark=feedback.querySelector(':scope>span[aria-hidden]'),success=feedback.classList.contains('success');if(mark&&!mark.querySelector('.px-result-icon'))mark.innerHTML=resultIcon(success);}
    for(const state of main.querySelectorAll('.answer-option:is(.nb-choice-correct,.nb-choice-incorrect)>.nb-answer-state')){
      if(state.querySelector('.px-option-result'))continue;
      const correct=state.parentElement.classList.contains('nb-choice-correct');
      state.innerHTML=resultIcon(correct,'px-option-result')+'<span class="px-answer-label">'+(correct?'الإجابة الصحيحة':'إجابتك')+'</span>';
    }
    for(const state of main.querySelectorAll('.jt-tab-state'))if(!state.querySelector('svg')){const complete=state.closest('.jt-tab-complete'),started=state.closest('.jt-tab-started');state.innerHTML=(complete?resultIcon(true,'px-tab-result'):icon(started?'started':'new'))+'<span>'+(complete?'تمت المراجعة':started?'قيد المراجعة':'لم تبدأ بعد')+'</span>';}
  }
  function enhanceCorrections(){
    // Use the same filled SVG in every verified marking surface. Selection stays neutral.
    const clean=text=>text.replace(/[✓✔✕✖]/g,'').trim();
    const badge=(node,ok,text,extra='')=>{
      if(node.querySelector('.px-result-icon'))return;
      node.innerHTML=resultIcon(ok,'px-compact-result '+extra)+(text?'<span>'+escaped(text)+'</span>':'');
      node.classList.add('px-correction-state');
    };
    for(const mark of main.querySelectorAll('.nb-mini-mark'))badge(mark,mark.closest('.nb-choice-correct')!==null,'');
    for(const mark of main.querySelectorAll('.nb-slot-status'))badge(mark,mark.closest('.flow-slot.valid')!==null,'');
    for(const note of main.querySelectorAll('.nb-field-state')){
      const ok=note.classList.contains('is-correct');
      if(note.classList.contains('nb-inline-field-state')){
        if(!note.querySelector('.px-result-icon'))note.innerHTML=resultIcon(ok,'px-compact-result')+'<span class="nb-screen-reader">'+(ok?'إجابة صحيحة':'راجع القيمة')+'</span>';
      }else badge(note,ok,clean(note.textContent));
    }
    for(const cell of main.querySelectorAll('td.topic-correct,td.topic-error')){
      if(cell.querySelector('.px-result-icon'))continue;
      const text=clean(cell.textContent);cell.innerHTML='<span class="px-correction-state">'+resultIcon(cell.classList.contains('topic-correct'),'px-compact-result')+'<span>'+escaped(text)+'</span></span>';
    }
    for(const detail of main.querySelectorAll('.review-detail')){
      const state=detail.querySelector('summary>strong');if(state)badge(state,detail.classList.contains('correct'),clean(state.textContent));
    }
    for(const button of main.querySelectorAll('[data-act=exam-part]')){
      if(button.querySelector('.px-result-icon')||!/[✓↻]/.test(button.textContent))continue;
      const ok=button.textContent.includes('✓'),number=button.textContent.replace(/[✓↻]/g,'').trim();
      button.innerHTML='<span>'+escaped(number)+'</span>'+resultIcon(ok,'px-compact-result');button.classList.add('px-graded-part');
      button.setAttribute('aria-label','الجزء '+number+'، '+(ok?'إجابة صحيحة':'تحتاج مراجعة'));
    }
    for(const strength of main.querySelectorAll('.strengths-line>strong'))badge(strength,true,clean(strength.textContent));
    // An explored type or a saved exam choice is not a correct answer.
    for(const mark of main.querySelectorAll('.type-selector .type-card>span[aria-hidden]'))if(mark.textContent.trim()==='✓')mark.textContent='•';
    for(const note of document.querySelectorAll('#site .jt-progress-summary>strong,#dialog .nb-all-answered'))if(/^\s*✓/.test(note.textContent))note.textContent=clean(note.textContent);
  }
  function enhanceActions(){
    for(const button of main.querySelectorAll('[data-act=restart-exam-dialog]'))if(!button.classList.contains('px-restart-trigger')){button.classList.add('px-restart-trigger');button.innerHTML=icon('reset','px-ui-icon')+'<span>بدء اختبار جديد</span>';}
    for(const button of dialog.querySelectorAll('.px-source-panel [data-act="open-source"],.px-source-panel [data-act="open-booklet"]')){
      if(!button.querySelector('.px-source-external'))button.insertAdjacentHTML('beforeend',icon('external','px-source-external'));
    }
    for(const button of document.querySelectorAll('[data-act=reset-progress]')){
      if(!button.querySelector('.px-reset-icon')){
        const label=document.createElement('span');label.textContent=button.textContent.trim();
        button.innerHTML=icon('reset','px-reset-icon');button.append(label);
      }
    }
    for(const arrow of document.querySelectorAll('.ds-action>.jt-button-arrow')){
      const button=arrow.closest('.ds-action'),kind=button?.classList.contains('px-source-return')?'arrow':button?.dataset.act==='close-dialog'?'close':button?.dataset.act==='loop-play'?(button.textContent.includes('إيقاف')?'pause':'play'):'arrow';
      if(arrow.getAttribute('data-product-icon')===kind&&arrow.querySelector('.px-action-icon'))continue;
      arrow.setAttribute('data-product-icon',kind);arrow.innerHTML=icon(kind,'px-action-icon ds-arrow-icon');
    }
    for(const button of document.querySelectorAll('#menu-toggle,.modal-close,[data-notebook=dismiss-toast],[data-journey=dismiss-award]')){
      const kind=button.id==='menu-toggle'&&button.getAttribute('aria-expanded')!=='true'?'menu':'close';
      if(button.querySelector('.px-ui-icon')?.getAttribute('data-icon')===kind)continue;
      button.innerHTML=icon(kind,'px-ui-icon')+(button.id==='menu-toggle'?'<span class="px-menu-label">القائمة</span>':'');button.querySelector('svg').setAttribute('data-icon',kind);
    }
    for(const link of document.querySelectorAll('.nb-colophon-links a')){
      if(link.classList.contains('px-social-link'))continue;
      const instagram=link.hostname==='www.instagram.com',whatsapp=link.hostname==='wa.me';if(!instagram&&!whatsapp)continue;
      const name=instagram?'Instagram':'WhatsApp',source=instagram?brandAssets.instagram:brandAssets.whatsapp;if(!source)continue;
      link.classList.add('px-social-link',instagram?'px-social-instagram':'px-social-whatsapp');link.setAttribute('dir','ltr');link.setAttribute('lang','ar');link.relList.add('noopener');
      link.innerHTML='<img class="px-social-icon" src="'+source+'" alt="" aria-hidden="true" width="24" height="24"><span lang="en" class="px-social-label">'+name+'</span>'+icon('external','px-social-external')+'<span class="px-social-note" lang="ar"> يفتح في تبويب جديد</span>';
    }
    const identity=document.querySelector('.nb-colophon-bottom>span:last-child');if(identity)identity.setAttribute('lang','en');
  }
  function drawFlowLinks(canvas){
    if(!canvas?.isConnected)return;
    const svg=canvas.querySelector('.builder-connectors'),slots=[...canvas.querySelectorAll('.flow-slot')],alternative=canvas.querySelector('.builder-alternative');
    if(!svg||slots.length!==5||!alternative)return;
    const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
    const originX=bounds.x+canvas.clientLeft,originY=bounds.y+canvas.clientTop;
    const rect=element=>{const r=element.getBoundingClientRect();return {left:r.left-originX,right:r.right-originX,top:r.top-originY,bottom:r.bottom-originY,x:r.left-originX+r.width/2,y:r.top-originY+r.height/2};};
    const boxes=slots.map(rect),alternate=rect(alternative),shape=rect(alternative.querySelector('.flow-shape g')||alternative),width=canvas.clientWidth,height=canvas.clientHeight;
    const key=JSON.stringify([width,height,boxes,alternate,shape]);if(svg.getAttribute('data-flow-geometry')===key)return;
    svg.setAttribute('data-flow-geometry',key);const id=svg.getAttribute('data-flow-marker')||'tgn-flow-'+(++flowSequence);svg.setAttribute('data-flow-marker',id);
    svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    const marker=(name,color)=>'<marker id="'+id+'-'+name+'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 8 4 0 8Z" fill="'+color+'" stroke="none"/></marker>';
    const line=(path,yes=false)=>'<path class="px-flow-line '+(yes?'px-flow-yes':'')+'" d="'+path+'" marker-end="url(#'+id+'-'+(yes?'yes':'main')+')"/>';
    const label=(text,x,y,labelWidth)=>'<g class="px-flow-label" data-branch="'+text+'"><rect x="'+(x-labelWidth/2)+'" y="'+(y-11)+'" width="'+labelWidth+'" height="22" rx="5"/><text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" direction="ltr">'+text+'</text></g>';
    let paths='';for(let i=0;i<4;i++)paths+=line('M'+boxes[i].x+' '+(boxes[i].bottom+1)+'V'+(boxes[i+1].top-2),i===2);
    const decision=boxes[2],end=boxes[4],gap=shape.x-decision.right;
    paths+=line('M'+decision.right+' '+decision.y+'H'+shape.x+'V'+(shape.top-2));
    paths+=line('M'+shape.x+' '+(alternate.bottom+2)+'V'+end.y+'H'+(end.right+2));
    svg.innerHTML='<defs>'+marker('main','#376b8f')+marker('yes','#2d785c')+'</defs>'+paths+label('Yes',decision.x+54,(decision.bottom+boxes[3].top)/2,48)+label('No',decision.right+gap/2,decision.y-17,Math.min(48,Math.max(30,gap-8)));
  }
  function enhanceFlowBuilder(){
    const canvas=main.querySelector('.builder-canvas');
    if(canvas!==flowCanvas){
      flowObserver?.disconnect();flowCanvas=canvas;
      if(canvas&&'ResizeObserver'in window){flowObserver=new ResizeObserver(()=>{cancelAnimationFrame(flowFrame);flowFrame=requestAnimationFrame(()=>drawFlowLinks(flowCanvas));});flowObserver.observe(canvas);const alternative=canvas.querySelector('.builder-alternative');if(alternative)flowObserver.observe(alternative);}
    }
    if(canvas)drawFlowLinks(canvas);
  }
  function enhanceTrust(snapshot){
    const saved=snapshot.persistence,state=progressSaveState(saved),kind=state==='saved'?'complete':state==='pending'?'started':'warning';
    for(const target of document.querySelectorAll('.ds-storage-status,.pm-save-state')){
      const text=saved.protectedData?'تعذّر قراءة التقدّم المحفوظ؛ لم نغيّر البيانات الأصلية.':state==='saved'?(target.classList.contains('pm-save-state')?'محفوظ على هذا الجهاز':'تقدّمك محفوظ على هذا الجهاز.'):state==='pending'?'جارٍ حفظ التقدّم…':state==='failed'?'تعذّر الحفظ على هذا الجهاز.':'الحفظ المحلي على هذا المتصفح';
      if(target.getAttribute('data-product-save')===state&&target.textContent===text)continue;
      target.setAttribute('data-product-save',state);target.innerHTML=icon(kind,'ds-save-icon')+'<span>'+text+'</span>';target.classList.toggle('is-unavailable',state==='failed');
    }
    const alert=document.getElementById('storage-alert');if(!alert.hidden){alert.setAttribute('role','alert');const text=saved.protectedData?'تعذّر قراءة البيانات القديمة. لم تُستبدل؛ يمكنك متابعة العمل في هذه الجلسة.':'تعذّر حفظ التقدّم. تحقّق من إعدادات المتصفح؛ سيبقى عملك متاحًا في هذه الجلسة.';if(alert.textContent!==text)alert.textContent=text;}
    const completionSave=dialog.querySelector('.px-completion-save');
    if(completionSave){const text=state==='saved'?'تقدّمك محفوظ على هذا الجهاز.':state==='pending'?'جارٍ حفظ التقدّم…':'اكتملت الوحدة في هذه الجلسة. تعذّر حفظ التقدّم على الجهاز.';if(completionSave.textContent!==text)completionSave.textContent=text;completionSave.classList.toggle('px-save-failed',state==='failed');}
  }
  function enhanceDialog(){
    const heading=dialog.querySelector('.nb-dialog-heading'),panel=dialog.querySelector('.px-completion-panel');
    dialog.classList.toggle('px-completion-dialog',!!panel);
    if(heading&&!heading.querySelector('.px-dialog-icon')){
      const mark=document.createElement('div');mark.className='px-dialog-icon';mark.setAttribute('aria-hidden','true');mark.innerHTML=icon(dialog.dataset.tone==='danger'||dialog.dataset.tone==='restart'?'reset':dialog.dataset.tone==='warning'?'warning':dialog.dataset.tone==='submit'||dialog.dataset.tone==='source'?'submit':'info');heading.prepend(mark);
    }
    if(dialog.open&&panel&&panel!==completionPanel){completionPanel=panel;animateCompletion(panel);}
  }
  function reviewFlag(){
    return '<svg class="px-review-flag" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 21V4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5 4c4-3 8 3 14 0v11c-6 3-10-3-14 0Z" fill="currentColor"/></svg>';
  }
  function enhanceReviewFlags(){
    const label=(node,text)=>{if(node&&!node.querySelector('.px-review-flag'))node.innerHTML=reviewFlag()+'<span>'+text+'</span>';};
    for(const button of main.querySelectorAll('[data-act=flag]'))label(button,button.getAttribute('aria-pressed')==='true'?'للمراجعة':'علّم للمراجعة');
    label(main.querySelector('.jt-review>span'),'للمراجعة');
    for(const key of main.querySelectorAll('.key-review')){if(!key.querySelector('svg'))key.innerHTML=reviewFlag();}
    for(const node of document.querySelectorAll('#site .nav-legend>span,#dialog .submission-counts>div>span')){
      if(node.textContent.includes('⚑')){node.parentElement.classList.toggle('px-review-count',!!node.closest('.submission-counts'));label(node,'معلّم للمراجعة');}
    }
    for(const button of document.querySelectorAll('#site .question-numbers [data-act=mock-index],#dialog .question-numbers [data-act=mock-index]')){
      const mark=button.querySelector('small');button.classList.toggle('px-question-flagged',!!mark);
      if(mark&&!mark.querySelector('svg')){mark.classList.add('px-map-flag');mark.innerHTML=reviewFlag();}
    }
    for(const mark of dialog.querySelectorAll('.nx-overview-mark'))if(mark.textContent.trim()==='⚑'){mark.classList.add('px-overview-flag');mark.innerHTML=reviewFlag();}
    const grid=dialog.querySelector('.question-numbers');
    if(grid?.querySelector('.px-question-flagged')&&!dialog.querySelector('.px-map-legend')){
      const legend=document.createElement('p');legend.className='px-map-legend';legend.innerHTML=reviewFlag()+'<span>معلّم للمراجعة</span>';grid.after(legend);
    }
  }
  function enhanceNotice(){
    const toast=document.getElementById('toast');if(toast.hidden)return;
    const mark=toast.querySelector('.nb-toast-mark'),kind=toast.dataset.tone==='success'?'success':toast.dataset.tone==='error'?'error':'info';if(mark&&mark.getAttribute('data-notice-icon')!==kind){mark.setAttribute('data-notice-icon',kind);mark.innerHTML=kind==='success'?resultIcon(true,'px-toast-result'):icon(kind==='error'?'warning':'info');}
  }
  function refresh(){renderQueued=false;const snapshot=api.getSnapshot();enhanceBrand();enhanceAuthorCredit();enhanceBanner();enhanceProgress(snapshot);enhanceCorrections();enhanceLessonSteps(snapshot);enhanceLessonPreviews();enhanceAchievements();enhanceTrust(snapshot);enhanceDialog();enhanceNotice();enhanceActions();enhanceReviewFlags();enhanceFlowBuilder();}
  function schedule(){if(renderQueued)return;renderQueued=true;requestAnimationFrame(refresh);}
  function cancelMotion(){for(const [node,job]of frames){cancelAnimationFrame(job.id);job.finish();}frames.clear();for(const animation of animationJobs)animation.cancel();animationJobs.clear();for(const rays of dialog.querySelectorAll('.px-celebration-rays'))rays.remove();}
  function animateProgress(panel){
    const from=Number(panel.dataset.from),to=Number(panel.dataset.to),number=panel.querySelector('.px-animated-percentage'),fill=panel.querySelector('.px-course-track>span');
    const finish=()=>{if(number)number.textContent=to+'%';if(fill)fill.style.width=to+'%';};
    if(reduce.matches||!Number.isFinite(from)||from>=to){finish();return;}
    const started=performance.now(),job={id:0,finish};
    function tick(now){if(!panel.isConnected||document.hidden){finish();frames.delete(panel);return;}const elapsed=Math.min(1,(now-started)/700),eased=1-Math.pow(1-elapsed,3),value=from+(to-from)*eased;number.textContent=Math.round(value)+'%';fill.style.width=value+'%';if(elapsed<1)job.id=requestAnimationFrame(tick);else{finish();frames.delete(panel);}}
    number.textContent=from+'%';fill.style.width=from+'%';frames.set(panel,job);job.id=requestAnimationFrame(tick);
  }
  function animateCompletion(panel){
    panel.querySelector('.px-completion-emblem').innerHTML=icon('complete');animateProgress(panel.querySelector('.px-completion-progress'));
    if(!panel.classList.contains('px-course-complete')||reduce.matches)return;
    const rays=document.createElement('div');rays.className='px-celebration-rays';rays.setAttribute('aria-hidden','true');panel.querySelector('.px-completion-emblem').append(rays);
    for(let i=0;i<12;i++){
      const ray=document.createElement('i');rays.append(ray);const angle=i/12*Math.PI*2,x=Math.cos(angle)*92,y=Math.sin(angle)*80;
      const animation=ray.animate([{transform:'translate(0,0) rotate(0deg)',opacity:0},{opacity:.85,offset:.18},{transform:'translate('+x+'px,'+y+'px) rotate('+(i*27)+'deg)',opacity:0}],{duration:1700,delay:i*18,easing:'cubic-bezier(.2,0,.2,1)'});
      animationJobs.add(animation);animation.finished.then(()=>{animationJobs.delete(animation);ray.remove();}).catch(()=>{});
    }
  }
  addEventListener('tgn:lesson-completed',event=>{
    const detail=event.detail;if(!detail||detail.current.completed<=detail.previous.completed)return;
    completionEvent=detail;cancelMotion();refresh();completionFocus=main.querySelector('.lesson-complete h3')||main.querySelector('h1');
    for(const banner of main.querySelectorAll('.jt-new-award'))banner.remove();
    api.showCompletion(detail.id,detail.previous);enhanceDialog();
  });
  addEventListener('tgn:reset',()=>{
    completionEvent=null;completionPanel=null;completionFocus=null;cancelMotion();refresh();
    const failed=api.getSnapshot().persistence.state==='failed';api.notify(failed?'أُعيد الضبط في هذه الجلسة، لكن تعذّر حفظ التغيير على الجهاز.':'تمت إعادة ضبط التقدّم. يمكنك البدء من جديد.');
  });
  addEventListener('tgn:state',refresh);
  for(const event of ['tgn:ui-ready','tgn:notice-ready'])addEventListener(event,schedule);
  addEventListener('hashchange',()=>{if(dialog.open&&completionPanel){api.closePanel();main.focus({preventScroll:true});}});
  addEventListener('tgn:persistence',schedule);
  dialog.addEventListener('close',()=>{const completedPanel=!!completionPanel;cancelMotion();completionPanel=null;if(completedPanel&&!dialog.open&&completionFocus?.isConnected){completionFocus.tabIndex=-1;completionFocus.focus({preventScroll:true});}completionFocus=null;});
  dialog.addEventListener('keydown',event=>{
    if(!dialog.open||dialog.dataset.tone!=='source'||event.key!=='Tab')return;
    const buttons=[...dialog.querySelectorAll('button:not(:disabled)')].filter(button=>button.getClientRects().length);
    const first=buttons[0],last=buttons.at(-1);
    if((!event.shiftKey&&document.activeElement===last)||(event.shiftKey&&document.activeElement===first)){
      event.preventDefault();(event.shiftKey?last:first)?.focus();
    }
  });
  document.addEventListener('click',event=>{if(event.target.closest?.('.px-completion-next'))api.closePanel();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelMotion();});
  reduce.addEventListener('change',()=>{if(reduce.matches)cancelMotion();});
  const navigation=document.getElementById('navigation'),menu=document.getElementById('menu'),toggle=document.getElementById('menu-toggle'),smallNav=matchMedia('(max-width:1000px)');
  smallNav.addEventListener('change',()=>{if(!smallNav.matches&&toggle.getAttribute('aria-expanded')==='true')toggle.click();});
  navigation.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(smallNav.matches&&toggle.getAttribute('aria-expanded')==='true'&&!navigation.contains(document.activeElement))toggle.click();}));
  toggle.addEventListener('keydown',event=>{if(!['ArrowDown','ArrowUp'].includes(event.key))return;event.preventDefault();if(toggle.getAttribute('aria-expanded')!=='true')toggle.click();requestAnimationFrame(()=>{const links=[...menu.querySelectorAll('a')];(event.key==='ArrowUp'?links.at(-1):links[0])?.focus();});});
  main.addEventListener('pointerover',event=>{if(!previewPointer.matches||event.pointerType!=='mouse')return;const row=event.target.closest('.pm-index .pm-row');if(!row||row.contains(event.relatedTarget))return;if(previewRow&&previewRow!==row)hideLessonPreview();clearTimeout(previewCloseTimer);clearTimeout(previewOpenTimer);previewDismissed=null;previewOpenTimer=setTimeout(()=>showLessonPreview(row),320);});
  main.addEventListener('pointerout',event=>{const row=event.target.closest('.pm-index .pm-row');if(!row||row.contains(event.relatedTarget))return;clearTimeout(previewOpenTimer);previewDismissed=null;previewCloseTimer=setTimeout(()=>{if(document.activeElement!==previewRow&&!preview?.matches(':hover'))hideLessonPreview();},160);});
  main.addEventListener('focusin',event=>{const row=event.target.closest('.pm-index .pm-row');if(row&&row.matches(':focus-visible')){previewDismissed=null;requestAnimationFrame(()=>{if(document.activeElement===row)showLessonPreview(row);});}});
  main.addEventListener('focusout',event=>{if(event.target===previewRow&&!preview?.matches(':hover'))hideLessonPreview();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&previewRow)hideLessonPreview(true);});
  addEventListener('scroll',()=>hideLessonPreview(),{passive:true});addEventListener('resize',()=>hideLessonPreview());addEventListener('hashchange',()=>hideLessonPreview());
  refresh();
})();

;
/* Reveal only real, rendered application content; no artificial timer or percentage. */
(()=>{
  const screen=document.getElementById('tgn-loading'),main=document.getElementById('main');
  if(!screen||!main)return;
  main.setAttribute('aria-busy','true');
  let revealed=false;
  function ready(){
    if(revealed||!main.firstElementChild)return;
    revealed=true;observer.disconnect();
    Promise.resolve(window.TGNLoadingStylesReady).then(()=>document.fonts?.ready).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      main.removeAttribute('aria-busy');document.documentElement.classList.add('tgn-ready');
      screen.dispatchEvent(new Event('tgn:loading-ready'));
      screen.setAttribute('aria-hidden','true');screen.inert=true;screen.style.opacity='0';
      const remove=()=>screen.remove();
      if(matchMedia('(prefers-reduced-motion:reduce)').matches)remove();
      else{screen.addEventListener('transitionend',remove,{once:true});setTimeout(remove,200);}
    })));
  }
  const observer=new MutationObserver(ready);observer.observe(main,{childList:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();
