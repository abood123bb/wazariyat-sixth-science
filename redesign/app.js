const subjects=[['islamic','التربية الإسلامية','☾','القرآن والتفسير والحديث والأحكام'],['arabic','اللغة العربية','أ','الأدب والنصوص والقواعد والإنشاء'],['english','اللغة الإنكليزية','A','Grammar • Reading • Writing'],['math','الرياضيات','∑','المسائل والحلول الرياضية'],['physics','الفيزياء','ϟ','القوانين والتجارب والتعاليل'],['chemistry','الكيمياء','⚗','المعادلات والتفاعلات والتجارب'],['biology','الأحياء','✳','الفراغات والتعاريف والرسومات']];
let all=[],chaptersData=null,active='',activeType='all',activeChapter='all';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const visible=()=>all.filter(q=>q.verified&&q.frequencyEligible!==false&&q.answer&&q.question);
const items=id=>visible().filter(q=>q.subject===id);
const chapterFor=q=>chaptersData?.questionChapterMap?.[q.id]||'unmapped';
const subjectChapters=id=>chaptersData?.subjects?.[id]?.chapters||[];
function renderSubjects(){
 const host=$('#subjects');if(!host)return;
 host.innerHTML=subjects.map(([id,name,symbol,description],i)=>'<button type="button" class="subject" data-subject="'+id+'"><span class="subject-no">'+String(i+1).padStart(2,'0')+'</span><span class="subject-symbol">'+symbol+'</span><span class="subject-copy"><b>'+name+'</b><small>'+description+'</small><em>'+items(id).length+' سؤالاً للمراجعة</em></span><span class="chev">‹</span></button>').join('');
 host.querySelectorAll('[data-subject]').forEach(btn=>btn.addEventListener('click',()=>{const s=subjects.find(x=>x[0]===btn.dataset.subject);openSubject(s[0],s[1]);}));
}
Promise.all([fetch('./data/questions.json').then(r=>{if(!r.ok)throw Error('questions');return r.json();}),fetch('./data/chapters.json').then(r=>{if(!r.ok)throw Error('chapters');return r.json();})]).then(([d,c])=>{all=d.questions||[];chaptersData=c;$('#verifiedCount').textContent=visible().length;renderSubjects();$('#globalSearch').disabled=false;updateStudyStats();}).catch(()=>{$('#subjects').innerHTML='<p class="empty">تعذر تحميل فهرس المواد. حدّث الصفحة.</p>';});
function openSubject(id,name){active=id;activeType='all';activeChapter='all';document.body.classList.add('booklet-mode');$('#questionsPanel').hidden=false;$('#globalResultsPanel').hidden=true;$('#subjectTitle').textContent=name;$('#search').value='';renderChapterFilters();renderCategoryFilters();renderQuestions();window.scrollTo({top:0,behavior:'smooth'});}
$('#back').onclick=()=>{activeType='all';activeChapter='all';document.body.classList.remove('booklet-mode');$('#questionsPanel').hidden=true;window.scrollTo({top:0,behavior:'smooth'});};$('#search').oninput=renderQuestions;$('#globalSearch').oninput=renderGlobal;
function normalizeSearch(value){return String(value??'').toLowerCase().normalize('NFD').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/\u0640/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();}
function text(q){return normalizeSearch(q.question+' '+(q.questionArabic||'')+' '+(q.answer||'')+' '+(q.answerArabic||'')+' '+(q.concept||'')+' '+(q.appearances||[]).map(a=>a.year+' '+(a.round||'')).join(' '));}
function info(q){if(q.recordKind==='curriculum-practice')return ['تدريب منهجي','ليس ظهوراً وزارياً','سؤال تدريبي من موضوعات المنهج الحالي، ولا يدخل في إحصاء التكرار الوزاري.'];const s=q.reportedStats||{},e=q.exactRepeatStats;if(s.statKind==='lesson_volume')return [s.questionCount+' سؤالاً في الدرس','إحصاء الدرس','هذا عدد أسئلة الدرس/الموضوع، وليس تكرار نص هذا السؤال.'];if(e?.count!=null)return ['تكرار حرفي: '+e.count+' ظهوراً','تكرار حرفي','العدد بحسب المصدر المستقل.'];if(s.questionCount==null)return ['عدد التكرار غير موثق','غير محسوب','المصدر لا يتيح عدداً واضحاً.'];if(Number(s.questionCount)===1)return ['ظهور موثق: نسخة واحدة','ظهور واحد','هذا السؤال موثق في نسخة واحدة، وليس تكراراً مثبتاً.'];if(q.matchType==='verbatim')return ['تكرار السؤال نفسه: '+s.questionCount+' ظهوراً','نص السؤال','العدد بحسب المصدر المذكور.'];if(q.matchType==='near-verbatim')return ['تكرار بصيغ متقاربة: '+s.questionCount+' ظهوراً','صياغات متقاربة','قد تختلف صياغة السؤال بين النسخ.'];return ['تكرار الفكرة: '+s.questionCount+' ظهوراً','تكرار الفكرة','العدد للفكرة أو النمط، وليس بالضرورة للنص نفسه.'];}
function order(a,b){const rank=q=>q.reportedStats?.statKind==='lesson_volume'?3:q.matchType==='verbatim'?0:q.matchType==='near-verbatim'?1:2;return rank(a)-rank(b)||(Number(b.exactRepeatStats?.count??b.reportedStats?.questionCount??0)-Number(a.exactRepeatStats?.count??a.reportedStats?.questionCount??0));}
const typeLabels={fill_blank:"املأ الفراغات",reading:"قطعة / فهم",reading_passage:"قطعة خارجية كاملة",grammar:"قواعد وتحويل",writing:"إنشاء / كتابة",literature:"الأدب والنصوص",definition:"تعريف",comparison:"مقارنة",reasoning:"تعليل وتفسير",diagram:"رسم وتخطيط",problem:"مسألة وحل",experiment:"تجربة وكشف",equation:"معادلة كيميائية",function_location:"موقع ووظيفة",short_answer:"سؤال وجواب"};
function weakIds(){try{return JSON.parse(localStorage.getItem("wazariyat-weak-v1")||"[]")}catch(e){return []}}
function saveWeakIds(ids){try{localStorage.setItem("wazariyat-weak-v1",JSON.stringify([...new Set(ids)]))}catch(e){}updateStudyStats()}
function toggleWeak(id){const ids=weakIds();saveWeakIds(ids.includes(id)?ids.filter(x=>x!==id):ids.concat(id))}
function weakButton(q){const saved=weakIds().includes(q.id);return '<div class="card-actions"><button type="button" class="save-weak'+(saved?' saved':'')+'" data-weak-id="'+esc(q.id)+'">'+(saved?'✓ ضمن أسئلتي الصعبة':'＋ أراجعها مرة ثانية')+'</button></div>'}
function card(q,n,global){
 const f=info(q),s=q.reportedStats||{},apps=q.appearances||[],sub=subjects.find(x=>x[0]===q.subject)?.[1]||q.subject;
 const kind=q.questionType||"short_answer",kindLabel=typeLabels[kind]||"سؤال وجواب";
 let ap='';
 const sourceLine='';
 let answerMarkup='';
 if(kind==="reading_passage"&&Array.isArray(q.subQuestions)){
   const sub=q.subQuestions.map((item,i)=>'<div class="subqa"><div class="subq">'+esc(item.question)+'</div>'+(item.questionArabic?'<div class="translation"><b>ترجمة السؤال</b><p>'+esc(item.questionArabic)+'</p></div>':'')+'<div class="suba"><b>Answer:</b> '+esc(item.answer)+'</div>'+(item.answerArabic?'<div class="translation"><b>ترجمة الجواب</b><p>'+esc(item.answerArabic)+'</p></div>':'')+'</div>').join('');
   answerMarkup='<section class="passage-panel"><div class="passage-heading">Passage • مضمون القطعة</div><p>'+esc(q.passageSummary||"")+'</p>'+(q.passageSummaryArabic?'<div class="translation"><b>ترجمة ملخص القطعة</b><p>'+esc(q.passageSummaryArabic)+'</p></div>':'')+'<small>هذا ملخص للقطعة المنشورة، وليس بديلاً عن نص الورقة الأصلي.</small></section><section class="answer-block"><div class="answer-heading"><b>أسئلة القطعة وأجوبتها</b><small>Reading Comprehension</small></div><div class="subqa-list">'+sub+'</div>'+'</section>';
 }else if(kind==="diagram"){
   const labels=Array.isArray(q.diagramLabels)?q.diagramLabels.map((label,i)=>'<li><b>'+(i+1)+'.</b> '+esc(label)+'</li>').join(''):"";
   answerMarkup='<section class="answer-block diagram-answer"><div class="answer-heading"><b>الرسم الوزاري والتأشيرات</b><small>سؤال رسم وارد في نسخة وزارية</small></div><figure class="diagram-figure"><img class="biology-diagram" src="'+esc(q.diagramImage||"")+'" alt="'+esc(q.concept||"رسم أحياء")+'" loading="lazy"><figcaption>الرسم الوزاري المرتبط بهذا السؤال.</figcaption></figure><ol class="diagram-labels">'+labels+'</ol><div class="format-note">'+esc(q.diagramNote||"رسم تعليمي للتدريب")+'</div>'+'</section>';
 }else if(kind==="fill_blank"&&Array.isArray(q.blankItems)){
   const blanks=q.blankItems.map((item,i)=>'<div class="blank-item"><div class="blank-prompt"><span>'+(i+1)+'.</span> '+esc(item.prompt)+'</div>'+(item.promptArabic?'<div class="translation"><b>ترجمة الجملة</b><p>'+esc(item.promptArabic)+'</p></div>':'')+'<div class="blank-answer"><b>الجواب:</b> <u>'+esc(item.answer)+'</u></div>'+(item.answerArabic?'<div class="translation"><b>معنى الجواب</b><p>'+esc(item.answerArabic)+'</p></div>':'')+'</div>').join('');
   const bank=Array.isArray(q.wordBank)?'<div class="word-bank"><b>Word Bank:</b> '+q.wordBank.map(esc).join(' • ')+'</div>':'';
   answerMarkup='<section class="answer-block"><div class="answer-heading"><b>حل الفراغات</b></div>'+bank+'<div class="blank-list">'+blanks+'</div>'+'</section>';
 }else{
   const heading=kind==="fill_blank"?"مفاتيح الفراغات":kind==="literature"?"جواب الأدب والنصوص":kind==="writing"?"نموذج الكتابة":kind==="grammar"?"الحل والتحويل":"الجواب";
   answerMarkup='<section class="answer-block"><div class="answer-heading"><b>'+heading+'</b></div><div class="answer-body">'+esc(q.answer)+'</div>'+(q.answerArabic?'<div class="translation translation-answer"><b>ترجمة الجواب</b><p>'+esc(q.answerArabic)+'</p></div>':'')+'</section>';
 }
 return '<article class="q-card"><div class="q-top"><span class="q-number">'+String(n).padStart(2,'0')+'</span><span class="q-type">'+esc(kindLabel)+'</span><span class="repeat-badge"><b>'+esc(f[0])+'</b><small>تكرار موثق</small></span></div>'+(global?'<div class="q-meta subject-chip">'+esc(sub)+'</div>':'')+'<h3 class="q-title">'+esc(q.question)+'</h3>'+(q.questionArabic?'<div class="translation translation-question"><b>ترجمة السؤال</b><p>'+esc(q.questionArabic)+'</p></div>':'')+answerMarkup+weakButton(q)+'<div class="question-separator"><span>✦</span><i></i><span>✦</span></div></article>';
}
const categoryLabels={
 islamic:{quran:"القرآن والحفظ",tafsir:"التفسير",tajweed:"أحكام التلاوة",hadith:"الحديث الشريف",fiqh:"الأحكام الفقهية",ethics:"التهذيب والسلوك",economy:"الاقتصاد الإسلامي",direct:"أسئلة مباشرة"},
 arabic:{literature:"الأدب والنصوص",grammar:"القواعد",reading:"المطالعة والفهم",writing:"الإنشاء",fill_blank:"الفراغات",direct:"أسئلة مباشرة"},
 english:{grammar:"Grammar",fill_blank:"Vocabulary & Blanks",reading:"Reading",reading_passage:"Reading Passages",literature:"Literature",writing:"Writing",direct:"Other Questions"},
 math:{problem:"المسائل والحلول",proof:"البراهين والاشتقاق",direct:"أسئلة رياضية أخرى"},
 physics:{problem:"المسائل والحسابات",proof:"إثباتات القوانين",definition:"التعاريف",reasoning:"التعاليل",experiment:"التجارب والأنشطة",applications:"التطبيقات العملية",comparison:"المقارنات",diagram:"الرسومات والمخططات",direct:"المفاهيم والقوانين"},
 chemistry:{fill_blank:"الفراغات",problem:"المسائل والحسابات",equation:"المعادلات الكيميائية",experiment:"الكشف والتجارب",definition:"التعاريف",reasoning:"التعاليل",comparison:"المقارنات",diagram:"الرسومات",direct:"أسئلة كيميائية أخرى"},
 biology:{fill_blank:"الفراغات",definition:"التعاريف",comparison:"المقارنات",reasoning:"التعاليل",diagram:"الرسومات والتأشيرات",function_location:"الموقع والوظيفة",problem:"المسائل الوراثية",direct:"أسئلة أحيائية أخرى"}
};
function categoryFor(q){
 const t=q.questionType||"short_answer", c=(q.concept||"")+" "+(q.question||""), s=q.subject;
 if(s==="islamic"){
  if(/اكتب (?:من سورة|ما حفظت سورة)|اضبط أواخر/.test(c))return "quran";
  if(/أحكام التلاوة/.test(c))return "tajweed";
  if(/قال تعالى|تفسير سورة|ما تفسير الآية|المقصود بالآية/.test(c))return "tafsir";
  if(/حديثاً|حديثا|حديث شريف|اكتب حديث/.test(c))return "hadith";
  if(/حقوق الزوجين|التحريم المؤبد|التحريم المؤقت|تعدد الزوجات|النفقة|المحرمات|الزواج/.test(c))return "fiqh";
  if(/الاقتصاد|الوظائف الاقتصادية|الأسعار|الاسعار|التوازن في توزيع|التكافل الاجتماعي/.test(c))return "economy";
  if(/التكبر|الغضب|القناعة|كظم الغيظ|محاسبة النفس|حسن الخلق|أصحاب الكهف|نبأ الفاسق|العدل/.test(c))return "ethics";
  if(t==="definition")return "direct";
  return "direct";
 }
 if(s==="arabic"){
  if(t==="literature")return "literature";
  if(t==="grammar"||/القواعد|النفي|الاستفهام|التقديم والتأخير|الإعراب|أعرب|لام الجحود/.test(c))return "grammar";
  if(t==="writing")return "writing";
  if(t==="reading"||t==="reading_passage")return "reading";
  if(t==="fill_blank")return "fill_blank";
  return "direct";
 }
 if(s==="english"){
  if(t==="literature")return "literature";
  if(t==="grammar"||(/Grammar|Rewrite|reported speech|suggestion|passive form/i.test(c)))return "grammar";
  if(t==="fill_blank")return "fill_blank";
  if(t==="reading"||t==="reading_passage")return "reading";
  if(t==="writing")return "writing";
  return "direct";
 }
 if(s==="math"){
  if(t==="problem"||/حل المعادلة|جد المساحة|جد التكامل|احسب|أوجد/.test(c))return "problem";
  if(t==="proof")return "proof";
  return "direct";
 }
 if(s==="physics"){
  if(t==="problem"||/احسب|جد مقدار|أوجد مقدار|مسألة/.test(c))return "problem";
  if(t==="proof")return "proof";
  if(/الفائدة العملية|الفائدة العلمية|تطبيقات عملية/.test(c))return "applications";
  if(t==="definition"||/ما المقصود|ماذا يقصد|عرّف/.test(c))return "definition";
  if(t==="reasoning"||/^علّل|علل:|سبب تولّد/.test(c))return "reasoning";
  if(/وضح بنشاط|اذكر نشاط|اشرح نشاط|تجربة/.test(c))return "experiment";
  if(t==="comparison")return "comparison";
  if(t==="diagram")return "diagram";
  return "direct";
 }
 if(s==="chemistry"){
  if(t==="fill_blank")return "fill_blank";
  if(t==="problem"||/احسب|جد مقدار|احسب قيمة/.test(c))return "problem";
  if(t==="equation"||/اكتب معادلة|وازن المعادلة|المعادلة الكيميائية/.test(c))return "equation";
  if(/الكشف عن|كيف يتم الكشف|نشاط عملي|تجربة/.test(c))return "experiment";
  if(t==="definition"||/عرّف|عرف قانون|ما هي العناصر الانتقالية/.test(c))return "definition";
  if(t==="reasoning"||/علّل|علل|لماذا/.test(c))return "reasoning";
  if(t==="comparison"||/قارن|ما الفرق/.test(c))return "comparison";
  if(t==="diagram")return "diagram";
  return "direct";
 }
 if(s==="biology"){
  if(t==="fill_blank")return "fill_blank";
  if(t==="definition"||/عرّف|عرف /.test(c))return "definition";
  if(t==="comparison"||/قارن|الفروق بين/.test(c))return "comparison";
  if(t==="reasoning"||/علّل|علل|ما أسباب|أسباب استخدام/.test(c))return "reasoning";
  if(t==="diagram"||/ارسم|خطط|أشر على|تأشير/.test(c))return "diagram";
  if(t==="problem")return "problem";
  if(/موقع ووظيفة|موقع واهمية|موقع وأهمية|موقع وأهمية|ما موقع|ما وظيفة/.test(c))return "function_location";
  return "direct";
 }
 return "direct";
}
function chapterItems(){
 const list=items(active);
 return activeChapter==='all'?list:list.filter(q=>chapterFor(q)===activeChapter);
}
function renderChapterFilters(){
 const host=$('#chapterFilters');if(!host)return;
 const list=items(active),defs=[{id:'all',label:'الكل',kind:'all'},...subjectChapters(active)];
 const unmapped=list.filter(q=>chapterFor(q)==='unmapped').length;
 if(unmapped)defs.push({id:'unmapped',label:'غير مصنف',kind:'section'});
 host.innerHTML=defs.map(c=>{const count=c.id==='all'?list.length:list.filter(q=>chapterFor(q)===c.id).length;return '<button type="button" class="chapter-chip'+(activeChapter===c.id?' active':'')+'" data-chapter="'+c.id+'"><span>'+esc(c.label)+'</span><b>'+count+'</b></button>';}).join('');
 host.querySelectorAll('[data-chapter]').forEach(btn=>btn.addEventListener('click',()=>{activeChapter=btn.dataset.chapter;activeType='all';renderChapterFilters();renderCategoryFilters();renderQuestions();}));
}
function renderCategoryFilters(){
 const host=$('#categoryFilters');if(!host)return;
 const list=chapterItems(),labels=categoryLabels[active]||{};
 const present=[...new Set(list.map(categoryFor))];
 const defs=[['all','كل الأنواع'],...Object.entries(labels).filter(([key])=>present.includes(key))];
 if(activeType!=='all'&&!present.includes(activeType))activeType='all';
 host.innerHTML=defs.map(([type,label])=>{const count=type==='all'?list.length:list.filter(q=>categoryFor(q)===type).length;return '<button type="button" class="category-chip'+(activeType===type?' active':'')+'" data-type="'+type+'"><span>'+label+'</span><b>'+count+'</b></button>';}).join('');
 host.querySelectorAll('[data-type]').forEach(btn=>btn.addEventListener('click',()=>{activeType=btn.dataset.type;renderCategoryFilters();renderQuestions();}));
}
function renderQuestions(){
 const term=normalizeSearch($('#search').value);
 const list=chapterItems().filter(q=>(activeType==='all'||categoryFor(q)===activeType)&&(!term||text(q).includes(term))).sort(order);
 const drawings=list.filter(q=>q.questionType==='diagram');
 const normal=list.filter(q=>q.questionType!=='diagram');
 const drawingHost=$('#chapterDrawings');
 if(drawingHost){drawingHost.hidden=!drawings.length;drawingHost.innerHTML=drawings.length?'<div class="drawings-head"><b>رسومات هذا الفصل</b><span>'+drawings.length+' رسومات وزارية</span></div><div class="drawings-list">'+drawings.map((q,i)=>card(q,i+1,false)).join('')+'</div>':'';}
 $('#subjectCount').textContent=list.length+' سؤالاً · '+drawings.length+' رسومات';
 $('#questions').innerHTML=normal.length?normal.map((q,i)=>card(q,i+1,false)).join(''):(activeType==='diagram'?'':'<div class="empty">ماكو أسئلة بهذا الفصل حالياً.</div>');
}
function renderGlobal(){const t=normalizeSearch($('#globalSearch').value);if(!t){$('#globalResultsPanel').hidden=true;return;}const list=visible().filter(q=>text(q).includes(t)).sort(order).slice(0,40);$('#globalResultsPanel').hidden=false;$('#globalResultsTitle').textContent='نتائج البحث ('+list.length+')';$('#globalResults').innerHTML=list.length?list.map((q,i)=>card(q,i+1,true)).join(''):'<div class="empty">ما لقينا سؤال مطابق.</div>';}
let deferred;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#install').hidden=false;});$('#install').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('#install').hidden=true;}};if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));


function updateStudyStats(){const count=weakIds().length;const node=$('#weakCount');if(node)node.textContent=count;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-weak-id]');if(!b)return;toggleWeak(b.dataset.weakId);const saved=weakIds().includes(b.dataset.weakId);b.classList.toggle('saved',saved);b.textContent=saved?'✓ ضمن أسئلتي الصعبة':'＋ أراجعها مرة ثانية';});
let quizItems=[],quizIndex=0,quizMode='mixed',quizCorrect=0,quizScopeLabel='';
function shuffle(list){return list.map(x=>({x,k:Math.random()})).sort((a,b)=>a.k-b.k).map(x=>x.x)}
function startQuiz(weakOnly=false,sourcePool=null,scopeLabel=''){const base=sourcePool||visible();const pool=weakOnly?base.filter(q=>weakIds().includes(q.id)):base;quizMode=weakOnly?'weak':sourcePool?'chapter':'mixed';quizScopeLabel=scopeLabel;if(!pool.length){const message=quizMode==='chapter'?'ماكو أسئلة اختبار متاحة بهذا الفصل حالياً.':'بعد ما عندك أسئلة صعبة 🌟';const detail=quizMode==='chapter'?'اختار فصلاً آخر أو راجع أسئلة هذا الفصل أولاً.':'من تضغط «أراجعها مرة ثانية» على أي سؤال، راح نضيفه هنا.';$('#quizContent').innerHTML='<div class="quiz-empty"><h2>'+message+'</h2><p>'+detail+'</p></div>';$('#quizModal').hidden=false;return;}quizItems=shuffle(pool).slice(0,Math.min(5,pool.length));quizIndex=0;quizCorrect=0;renderQuizQuestion();$('#quizModal').hidden=false;}
function quizAnswerMarkup(q){if(q.questionType==='reading_passage'&&Array.isArray(q.subQuestions)){return '<div class="quiz-answer">'+esc(q.passageSummary||'')+'</div>'+q.subQuestions.map((x,i)=>'<div class="quiz-answer"><b>'+(i+1)+'. '+esc(x.question)+'</b><p>'+esc(x.answer)+'</p>'+(x.answerArabic?'<p>'+esc(x.answerArabic)+'</p>':'')+'</div>').join('');}if(q.questionType==='fill_blank'&&Array.isArray(q.blankItems)){return '<div class="quiz-answer">'+q.blankItems.map((x,i)=>'<p>'+(i+1)+'. '+esc(x.prompt)+'<br><b>'+esc(x.answer)+'</b></p>').join('')+'</div>';}return '<div class="quiz-answer">'+esc(q.answer||'')+'</div>'+(q.answerArabic?'<div class="quiz-answer">'+esc(q.answerArabic)+'</div>':'');}
function renderQuizQuestion(){const q=quizItems[quizIndex];if(!q){$('#quizContent').innerHTML='<div class="quiz-finish"><div class="quiz-finish-icon">✦</div><h2>خلص الاختبار!</h2><p>جاوبت صح على <b>'+quizCorrect+'</b> من <b>'+quizItems.length+'</b>.</p><p>الأسئلة اللي تحتاج مراجعة محفوظة بقائمة «أسئلتي الصعبة».</p><button class="study-primary" id="finishQuiz">رجوع للتطبيق</button></div>';$('#finishQuiz').onclick=closeQuiz;return;}const sub=subjects.find(s=>s[0]===q.subject)?.[1]||'';$('#quizContent').innerHTML='<div class="quiz-progress"><span>السؤال '+(quizIndex+1)+' من '+quizItems.length+'</span><span>'+esc(sub)+'</span></div>'+(quizMode==='chapter'?'<div class="quiz-scope-label">اختبار الفصل: '+esc(quizScopeLabel)+'</div>':'')+'<div class="quiz-progress-track"><i style="width:'+((quizIndex+1)/quizItems.length*100)+'%"></i></div><div class="quiz-question"><span>جاوب من ذاكرتك</span><h2>'+esc(q.question)+'</h2>'+(q.questionArabic?'<p class="translation">'+esc(q.questionArabic)+'</p>':'')+'</div><button id="showQuizAnswer" class="study-primary quiz-reveal">ورّيني الجواب</button><div id="quizAnswer" hidden><div class="quiz-answer-label">الجواب</div>'+quizAnswerMarkup(q)+'<div class="quiz-grade"><button id="quizKnow" class="study-primary">عرفتها ✓</button><button id="quizMiss" class="study-secondary">نسيتها، أراجعها</button></div></div>';$('#showQuizAnswer').onclick=()=>{$('#quizAnswer').hidden=false;$('#showQuizAnswer').hidden=true;};$('#quizKnow').onclick=()=>{quizCorrect++;saveWeakIds(weakIds().filter(id=>id!==q.id));quizIndex++;renderQuizQuestion();};$('#quizMiss').onclick=()=>{saveWeakIds(weakIds().concat(q.id));quizIndex++;renderQuizQuestion();};}
function closeQuiz(){$('#quizModal').hidden=true;}
$('#startQuiz').onclick=()=>startQuiz(false);$('#reviewWeak').onclick=()=>startQuiz(true);$('#testChapter').onclick=()=>{const chapter=subjectChapters(active).find(c=>c.id===activeChapter);const label=activeChapter==='all'?'كل فصول '+(subjects.find(s=>s[0]===active)?.[1]||'المادة'):chapter?.label||'الفصل المحدد';const pool=chapterItems().filter(q=>q.questionType!=='diagram'&&(q.answer||q.blankItems||q.subQuestions));startQuiz(false,pool,label);};$('#closeQuiz').onclick=closeQuiz;$('#quizModal').addEventListener('click',e=>{if(e.target.id==='quizModal')closeQuiz();});updateStudyStats();
