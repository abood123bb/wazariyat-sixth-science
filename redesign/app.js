const subjects=[['islamic','التربية الإسلامية','☾','القرآن والتفسير والحديث والأحكام'],['arabic','اللغة العربية','أ','الأدب والنصوص والقواعد والإنشاء'],['english','اللغة الإنكليزية','A','Grammar • Reading • Writing'],['math','الرياضيات','∑','المسائل والحلول الرياضية'],['physics','الفيزياء','ϟ','القوانين والتجارب والتعاليل'],['chemistry','الكيمياء','⚗','المعادلات والتفاعلات والتجارب'],['biology','الأحياء','✳','الفراغات والتعاريف والرسومات']];
let all=[],sources=null,active='',activeType='all',activeYear='all';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const visible=()=>all.filter(q=>q.verified&&q.frequencyEligible!==false&&q.answer&&q.question);
Promise.all([fetch('./data/questions.json').then(r=>r.json()),fetch('./data/sources.json').then(r=>r.json())]).then(([d,s])=>{all=d.questions||[];sources=s;$('#verifiedCount').textContent=visible().length;renderSubjects();renderSources();$('#globalSearch').disabled=false;}).catch(()=>{$('#subjects').innerHTML='<p class="empty">تعذر تحميل الأسئلة. حدّث الصفحة.</p>';});
function source(id){return sources?.subjects?.find(x=>x.id===id)}
function items(id){return visible().filter(q=>q.subject===id)}
function renderSubjects(){const box=$('#subjects');box.innerHTML='';subjects.forEach((s,i)=>{const b=document.createElement('button');b.className='subject';b.innerHTML='<span class="subject-no">0'+(i+1)+'</span><span class="subject-symbol">'+esc(s[2])+'</span><span class="subject-copy"><b>'+esc(s[1])+'</b><small>'+esc(s[3])+'</small><em>'+items(s[0]).length+' سؤال/موضوع متاح حالياً</em></span><span class="chev">‹</span>';b.onclick=()=>openSubject(s[0],s[1]);box.append(b);});}
function sourceLinks(s){
 const links=[
  ['نسخ المادة مع الأجوبة',s.indexUrl],
  ['أرشيف جميع السنوات والأدوار',s.archiveUrl],
  ['أرشيف السادس العلمي 2014',s.archive2014Url],
  ['أرشيف السادس العلمي 2015',s.archive2015Url],
  ['فهرس التكرارات',s.repeatIndexUrl],
  ['ملف التكرارات PDF',s.repeatPdfUrl],
  ['أجوبة مركز الفحص 2014–2021',s.answerArchiveUrl],
  [s.answerBundleLabel||'أرشيف الأجوبة النموذجية — مركز الفحص',s.answerBundleUrl],
  ['أرشيف 2021',s.year2021Url],
  ['أرشيف 2022',s.year2022Url],
  ['أرشيف 2023',s.year2023Url],
  ['أرشيف 2025 حسب المادة',s.year2025Url],
  ['أسئلة 2026 المتاحة',s.year2026Url],
  ['ملازمنا',s.mlazemnaUrl],
  ...(s.currentSyllabusLinks||[]).map(x=>[x.label,x.url])
 ];
 if(s.id==='islamic')links.push(
  ['صورة ورقة الإسلامية 2014',s.year2014ScanImageUrl],
  ['توثيق الإسلامية 2014',s.year2014DorarArchiveUrl],
  ['منشور صورة الإسلامية 2015 (لم تُقرأ)',s.year2015FirstRoundFacebookPostUrl],
  ['توثيق الإسلامية 2015 — الدور الثاني',s.year2015SecondRoundPaperUrl]
 );
 for(let year=2014;year<=2026;year++){const url=sources?.darwinVersionIndex?.yearPages?.[year];if(url)links.push(['أرشيف '+year+' — نسخ العلمي المتاحة',url]);}
 const seen=new Set();
 return links.filter(([label,url])=>url&&!seen.has(url)&&seen.add(url));
}
function linkButtons(links){
 return links.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+' ↗</a>').join('');
}
function yearSourceDetails(s,year){
 const pages=s['year'+year+'ArchivePages']||[];
 return pages.length?'<details class="year-source"><summary>نسخ '+year+' المتاحة ('+pages.length+')</summary><div class="source-actions">'+linkButtons(pages.map(x=>[x.label,x.url]))+'</div></details>':'';
}
function sourcePanel(s){
 return '<details class="source-card active-source"><summary><b>مصادر '+esc(s.name)+'</b><small>'+esc(s.coverageNote||'')+'<br>'+esc(s.answerNote||'')+'</small></summary><div class="source-actions">'+linkButtons(sourceLinks(s))+'</div>'+[2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026].map(y=>yearSourceDetails(s,y)).join('')+'</details>';
}
function renderSources(){return;}
function openSubject(id,name){active=id;activeType='all';document.body.classList.add('booklet-mode');$('#questionsPanel').hidden=false;$('#globalResultsPanel').hidden=true;$('#subjectTitle').textContent=name;$('#subjectCount').textContent=items(id).length+' سؤالاً موثقاً';$('#search').value='';activeYear='all';const s=source(id);renderCategoryFilters();renderYearFilters();renderQuestions();window.scrollTo({top:0,behavior:'smooth'});}
$('#back').onclick=()=>{activeType='all';document.body.classList.remove('booklet-mode');$('#questionsPanel').hidden=true;window.scrollTo({top:0,behavior:'smooth'});};$('#search').oninput=renderQuestions;$('#globalSearch').oninput=renderGlobal;
function text(q){return (q.question+' '+(q.questionArabic||'')+' '+(q.answer||'')+' '+(q.answerArabic||'')+' '+(q.concept||'')+' '+(q.appearances||[]).map(a=>a.year+' '+(a.round||'')).join(' ')).toLowerCase();}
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
   answerMarkup='<section class="answer-block diagram-answer"><div class="answer-heading"><b>الرسم الوزاري والتأشيرات</b><small>سؤال رسم وارد في نسخة وزارية</small></div><figure class="diagram-figure"><img class="biology-diagram" src="'+esc(q.diagramImage||"")+'" alt="'+esc(q.concept||"رسم أحياء")+'" loading="lazy"><figcaption>قصاصة أصلية من كتاب الأحياء الوزاري المستخدم، مطابقة لموضوع الرسم.</figcaption></figure><ol class="diagram-labels">'+labels+'</ol><div class="format-note">'+esc(q.diagramNote||"رسم تعليمي للتدريب")+'</div>'+'</section>';
 }else if(kind==="fill_blank"&&Array.isArray(q.blankItems)){
   const blanks=q.blankItems.map((item,i)=>'<div class="blank-item"><div class="blank-prompt"><span>'+(i+1)+'.</span> '+esc(item.prompt)+'</div>'+(item.promptArabic?'<div class="translation"><b>ترجمة الجملة</b><p>'+esc(item.promptArabic)+'</p></div>':'')+'<div class="blank-answer"><b>الجواب:</b> <u>'+esc(item.answer)+'</u></div>'+(item.answerArabic?'<div class="translation"><b>معنى الجواب</b><p>'+esc(item.answerArabic)+'</p></div>':'')+'</div>').join('');
   const bank=Array.isArray(q.wordBank)?'<div class="word-bank"><b>Word Bank:</b> '+q.wordBank.map(esc).join(' • ')+'</div>':'';
   answerMarkup='<section class="answer-block"><div class="answer-heading"><b>حل الفراغات</b><small>'+esc(q.answerType||"")+'</small></div>'+bank+'<div class="blank-list">'+blanks+'</div>'+'</section>';
 }else{
   const heading=kind==="fill_blank"?"مفاتيح الفراغات":kind==="literature"?"جواب الأدب والنصوص":kind==="writing"?"نموذج الكتابة":kind==="grammar"?"الحل والتحويل":"الجواب";
   answerMarkup='<section class="answer-block"><div class="answer-heading"><b>'+heading+'</b><small>'+esc(q.answerType||"نوع الجواب غير محدد")+'</small></div><div class="answer-body">'+esc(q.answer)+'</div>'+(q.answerArabic?'<div class="translation translation-answer"><b>ترجمة الجواب</b><p>'+esc(q.answerArabic)+'</p></div>':'')+(q.questionFormatNote?'<div class="format-note">'+esc(q.questionFormatNote)+'</div>':'')+'</section>';
 }
 return '<article class="q-card"><div class="q-top"><span class="q-number">'+String(n).padStart(2,'0')+'</span><span class="q-type">'+esc(kindLabel)+'</span><span class="repeat-badge"><b>'+esc(f[0])+'</b><small>تكرار موثق</small></span></div>'+(global?'<div class="q-meta subject-chip">'+esc(sub)+'</div>':'')+'<h3 class="q-title">'+esc(q.question)+'</h3>'+(q.questionArabic?'<div class="translation translation-question"><b>ترجمة السؤال</b><p>'+esc(q.questionArabic)+'</p></div>':'')+'<div class="q-meta">'+(s.yearRange?'<span class="tag">'+esc(s.yearRange)+'</span>':'')+'</div>'+answerMarkup+weakButton(q)+'<div class="question-separator"><span>✦</span><i></i><span>✦</span></div></article>';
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
function renderCategoryFilters(){
 const host=$('#categoryFilters'); if(!host)return;
 const list=items(active), labels=categoryLabels[active]||{};
 const present=[...new Set(list.map(categoryFor))];
 const defs=[['all','كل الأقسام'],...Object.entries(labels).filter(([key])=>present.includes(key))];
 if(activeType!=='all'&&!present.includes(activeType))activeType='all';
 host.innerHTML=defs.map(([type,label])=>{
   const count=type==='all'?list.length:list.filter(q=>categoryFor(q)===type).length;
   return '<button type="button" class="category-chip'+(activeType===type?' active':'')+'" data-type="'+type+'"><span>'+label+'</span><b>'+count+'</b></button>';
 }).join('');
 host.querySelectorAll('[data-type]').forEach(btn=>btn.addEventListener('click',()=>{activeType=btn.dataset.type;renderCategoryFilters();renderQuestions();}));
}
function renderYearFilters(){
 const host=$('#yearFilters');if(!host)return;
 const list=items(active);
 const years=[...new Set(list.flatMap(q=>(q.appearances||[]).map(a=>Number(a.year)).filter(y=>y>=2014&&y<=2026)))].sort((a,b)=>b-a);
 const defs=[['all','كل السنوات'],['curriculum','المنهج الحالي'],...years.map(y=>[String(y),String(y)])];
 if(activeYear!=='all'&&activeYear!=='curriculum'&&!years.includes(Number(activeYear)))activeYear='all';
 host.innerHTML=defs.map(([year,label])=>{
  const count=year==='all'?list.length:year==='curriculum'?list.filter(q=>q.recordKind==='curriculum-practice').length:list.filter(q=>(q.appearances||[]).some(a=>Number(a.year)===Number(year))).length;
  return '<button type="button" class="year-chip'+(activeYear===year?' active':'')+'" data-year="'+year+'"><span>'+label+'</span><b>'+count+'</b></button>';
 }).join('');
 host.querySelectorAll('[data-year]').forEach(btn=>btn.addEventListener('click',()=>{activeYear=btn.dataset.year;renderYearFilters();renderQuestions();}));
}
function renderQuestions(){const term=$('#search').value.trim().toLowerCase(),list=items(active).filter(q=>(activeType==='all'||categoryFor(q)===activeType)&&(activeYear==='all'||(activeYear==='curriculum'?q.recordKind==='curriculum-practice':(q.appearances||[]).some(a=>Number(a.year)===Number(activeYear))))&&(!term||text(q).includes(term))).sort(order);$('#subjectCount').textContent=list.length+' سؤالاً';$('#questions').innerHTML=list.length?list.map((q,i)=>card(q,i+1,false)).join(''):'<div class="empty">ماكو سؤال بهذا القسم حالياً. راح يظهر هنا من نضيف أسئلة موثقة من النسخ الوزارية.</div>';}
function renderGlobal(){const t=$('#globalSearch').value.trim().toLowerCase();if(!t){$('#globalResultsPanel').hidden=true;return;}const list=visible().filter(q=>text(q).includes(t)).sort(order).slice(0,40);$('#globalResultsPanel').hidden=false;$('#globalResultsTitle').textContent='نتائج البحث ('+list.length+')';$('#globalResults').innerHTML=list.length?list.map((q,i)=>card(q,i+1,true)).join(''):'<div class="empty">ما لقينا سؤال مطابق.</div>';}
let deferred;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#install').hidden=false;});$('#install').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('#install').hidden=true;}};if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));


function updateStudyStats(){const count=weakIds().length;const node=$('#weakCount');if(node)node.textContent=count;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-weak-id]');if(!b)return;toggleWeak(b.dataset.weakId);const saved=weakIds().includes(b.dataset.weakId);b.classList.toggle('saved',saved);b.textContent=saved?'✓ ضمن أسئلتي الصعبة':'＋ أراجعها مرة ثانية';});
let quizItems=[],quizIndex=0,quizMode='mixed',quizCorrect=0;
function shuffle(list){return list.map(x=>({x,k:Math.random()})).sort((a,b)=>a.k-b.k).map(x=>x.x)}
function startQuiz(weakOnly=false){const pool=weakOnly?visible().filter(q=>weakIds().includes(q.id)):visible();if(!pool.length){$('#quizContent').innerHTML='<div class="quiz-empty"><h2>بعد ما عندك أسئلة صعبة 🌟</h2><p>من تضغط «أراجعها مرة ثانية» على أي سؤال، راح نضيفه هنا.</p></div>';$('#quizModal').hidden=false;return;}quizItems=shuffle(pool).slice(0,Math.min(5,pool.length));quizIndex=0;quizCorrect=0;quizMode=weakOnly?'weak':'mixed';renderQuizQuestion();$('#quizModal').hidden=false;}
function renderQuizQuestion(){const q=quizItems[quizIndex];if(!q){$('#quizContent').innerHTML='<div class="quiz-finish"><div class="quiz-finish-icon">✦</div><h2>خلص الاختبار!</h2><p>جاوبت صح على <b>'+quizCorrect+'</b> من <b>'+quizItems.length+'</b>.</p><p>الأسئلة اللي تحتاج مراجعة محفوظة بقائمة «أسئلتي الصعبة».</p><button class="study-primary" id="finishQuiz">رجوع للتطبيق</button></div>';$('#finishQuiz').onclick=closeQuiz;return;}const sub=subjects.find(s=>s[0]===q.subject)?.[1]||'';$('#quizContent').innerHTML='<div class="quiz-progress"><span>السؤال '+(quizIndex+1)+' من '+quizItems.length+'</span><span>'+esc(sub)+'</span></div><div class="quiz-progress-track"><i style="width:'+((quizIndex+1)/quizItems.length*100)+'%"></i></div><div class="quiz-question"><span>جاوب من ذاكرتك</span><h2>'+esc(q.question)+'</h2></div><button id="showQuizAnswer" class="study-primary quiz-reveal">ورّيني الجواب</button><div id="quizAnswer" hidden><div class="quiz-answer-label">الجواب</div><div class="quiz-answer">'+esc(q.answer)+'</div>'+(q.answerArabic?'<div class="quiz-answer">'+esc(q.answerArabic)+'</div>':'')+'<div class="quiz-grade"><button id="quizKnow" class="study-primary">عرفتها ✓</button><button id="quizMiss" class="study-secondary">نسيتها، أراجعها</button></div></div>';$ ('#showQuizAnswer').onclick=()=>{$('#quizAnswer').hidden=false;$('#showQuizAnswer').hidden=true;};$('#quizKnow').onclick=()=>{quizCorrect++;saveWeakIds(weakIds().filter(id=>id!==q.id));quizIndex++;renderQuizQuestion();};$('#quizMiss').onclick=()=>{saveWeakIds(weakIds().concat(q.id));quizIndex++;renderQuizQuestion();};}
function closeQuiz(){$('#quizModal').hidden=true;}
$('#startQuiz').onclick=()=>startQuiz(false);$('#reviewWeak').onclick=()=>startQuiz(true);$('#closeQuiz').onclick=closeQuiz;$('#quizModal').addEventListener('click',e=>{if(e.target.id==='quizModal')closeQuiz();});updateStudyStats();
