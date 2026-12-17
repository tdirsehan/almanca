'use strict';
const $=s=>document.querySelector(s),app=$('#app'),pop=$('#popup');
const paths={
 pause:'M8 5v14M16 5v14',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15M15 6v15',repeat:'M4 10a8 8 0 0 1 14-3l2 2m0-5v5h-5M20 14a8 8 0 0 1-14 3l-2-2m0 5v-5h5',
 chart:'M4 20V10h3v10z M11 20V4h3v16z M18 20v-7h3v7z',right:'M5 12h14m-6-6 6 6-6 6',left:'M20 12H4m6 6-6-6 6-6',chev:'M9 5l7 7-7 7',
 check:'M4 12l5 5L20 6',lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5z M12 14v3',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',chat:'M3 5q0-2 3-2h12q3 0 3 3v8q0 3-3 3h-6l-6 4v-4q-3 0-3-3zM8 9h8m-8 4h4',
 mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8',
 cup:'M6 4h12v4q0 7-6 7T6 8zM6 6H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v5m-4 1h8', x:'M6 6l12 12M6 18 18 6',
 bolt:'M14 2L4 14h7l-1 8 10-13h-7z',fire:'M12 22c-6 0-9-6-7-12l3 2c-1-4 4-6 3-10 6 3 5 7 6 8l2-2c4 8-1 14-7 14Z',
 flag:'M5 22V4q3-3 7-1t8 0v11q-4 2-8 0t-7 1',target:'M20 11a8.5 8.5 0 1 1-7-7M16 12a4 4 0 1 1-4-4m0 4 9-10m-1 1v4h-4V3',
 school:'M2 9l10-6 10 6-10 5zM6 12v5q6 5 12 0v-5M22 10v7',time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',pen:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4',
 star:'M12 2l3 7 7 .6-5.4 5 1.7 7L12 18l-6.3 3.6 1.7-7L2 9.6 9 9z',
 down:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',play:'M7 4v16l13-8z',stop:'M6 6h12v12H6z',case:'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 12v3',note:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3'
};
function ic(id,s=21){return '<svg width="'+s+'" height="'+s+'" class="i '+id+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'}
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(txt,act,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+txt+'</button>';
const ico=(id,name,act,cls='')=>btn(ic(id),act,'round '+cls,'aria-label="'+name+'" title="'+name+'"');
const next=(label,act)=>btn(label+ic('right'),act,'primary');
const bar=(v,total)=>'<div class="bar"><b style="width:'+Math.min(100,100*v/total)+'%"></b></div>';
const no=n=>String(n+1).padStart(2,'0');
const day=(offset=0)=>{let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const storage='rotam.de.1';
let bridges,data,cuts,active,chosen,session,question,ans='',matched=[],pair=-1,seq=[],tokens=[],correct=null,model='',saving=true,msgTimer;
let st={progress:{},mistakes:{},stats:skills.map(()=>[0,0]),days:{},goal:30,mute:false,attempts:[],plan:{},run:null};
try{Object.assign(st,JSON.parse(localStorage.getItem(storage)||'{}'))}catch{saving=false}
if(st.run?.i===0&&!st.run.draft)st.run=null;
// Progress, unfinished answers and reading positions share a single backup.
let page=null,scrollJob,restoring=false,stale=false;
window.addEventListener('storage',e=>{
 if(e.key!==storage||e.newValue===JSON.stringify(st))return;
 stale=true;
 if(!document.hidden)showStale()
});
function showStale(){
 if(!stale)return;
 stopAudio();stopRecord();
 box('İlerlemen başka sekmede değişti','<p>Son kayda dönmek için sayfayı yenile. Bu sekme eski kaydı geri yazmayacak.</p>'+next('Son kaydı aç','reload'))
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)showStale()});

function save(){
 if(stale){saving=false;return}
 try{localStorage.setItem(storage,JSON.stringify(st));saving=true}
 catch{saving=false;toast('Tarayıcıya kaydedilemedi. Çıkmadan önce İlerlemem bölümünden yedek al.')}
}
const bookId=(kind,n,m=0)=>kind+'-'+n+'-'+m;
const taskNames=['Ders 1','Ders 2','Sınav','Tekrar'];
function savedPlaces(){
 const all=Object.entries(st.places||{}).map(([id,p])=>({
  id,n:p.n,at:p.at,title:p.kind==='talk'?'Konuşma görevi':'Ders '+(p.m+1)+' · Anlatım'
 }));
 const r=st.run;
 if(r){
  const index=r.feedback?r.i-1:r.i;
  all.push({id:'run',n:r.n,at:r.at||0,title:taskNames[r.m]+' · '+(index===r.list.length?'Sonuç':'Soru '+(index+1)+' / '+r.list.length)});
 }
 return all.sort((a,b)=>b.at-a.at);
}
function resumePanel(places){
 if(!places.length)return '';
 return '<section class="lastPlace"><div>'+ic('pause',19)+'<span>Yarım kalan çalışma</span></div>'+
 places.map(({id,title,n},i)=>btn('<span><b>'+bands[band(n)]+' · Seviye '+(n+1)+' · '+data[n].title+'</b><small>'+title+'</small></span>'+ic('chev',18),'open:'+id,'place')).join('')+'</section>'
}
function openPlace(id){
 if(id==='run')return resume();
 const p=st.places?.[id];if(!p)return home();
 if(p.kind==='talk')talk(p.n,p.free);else learn(p.n,p.m)
}
function clearPlace(kind,n,m){
 if(st.places)delete st.places[bookId(kind,n,m)]
}
function checkpoint(){
 if(!page||restoring||stale)return;
 const p=page;
 p.at=Date.now();p.y=window.scrollY||0;
 p.open=[...app.querySelectorAll('details')].map(el=>el.open);
 if(p.kind==='quiz'){
  session.at=p.at;
  Object.assign(p,{ans,seq:[...seq],matched:matched.map(a=>[...a]),pair});
  if($('#input'))p.caret=$('#input').selectionStart;
 }else if(p.kind==='talk'){
  p.draft=$('#draft').value;p.caret=$('#draft').selectionStart;
  p.ticks=[...app.querySelectorAll('.criterion')].map(el=>el.checked);
  p.follow=$('#follow')?.textContent||'';
 }else{
  const audio=app.querySelector('audio');
  if(audio&&audio.readyState)p.audio=audio.currentTime
 }
 save();
}
function restoreView(p){
 restoring=true;page=p;
 const y=p.y||0;
 app.querySelectorAll('details').forEach((el,i)=>el.open=!!p.open?.[i]);
 if(p.kind==='talk'){
  const el=$('#draft');el.value=p.draft||'';
  el.dispatchEvent(new Event('input'));
  app.querySelectorAll('.criterion').forEach((el,i)=>el.checked=!!p.ticks?.[i]);
  if($('#follow'))$('#follow').textContent=p.follow||''
 }
 const area=$('#input')||$('#draft');
 if(area&&Number.isInteger(p.caret))area.setSelectionRange(p.caret,p.caret);
 const audio=app.querySelector('audio');
 if(audio&&p.audio>0){audio.currentTime=p.audio}
 restoring=false;
 if(y>0)window.scrollTo(0,y);
 checkpoint()
}
function openText(kind,n,m=0,free=false){
 const id=bookId(kind,n,m);
 st.places??={};
 const p=st.places[id]??={kind,n,m};
 p.free=free;restoreView(p)
}
function pauseNow(){
 checkpoint();
 const spokenView=page?.kind==='talk';
 if(!saving)return box('Kalıcı kayıt kapalı','<p>Bu sekmede devam edebilirsin. Kapatmadan önce yedek indir.</p>'+btn('Yedek indir','backup','primary')+btn('Rotama dön','home','link'));
 if(spokenView&&(rec?.state==='recording'||clip)){
  return box('Ses kaydı saklanmıyor','<p>Yazdığın not ve işaretlediğin ölçütler kaydedildi. Ara verirsen ses kaydın silinecek.</p>'+next('Ara ver ve çık','paused')+btn('Çalışmaya dön','close','link'))
 }
 paused()
}
function paused(){home();toast('Çalışman kaydedildi. Aynı tarayıcıda kaldığın yerden devam edebilirsin.')}
function rememberMove(){
 if(!page)return;
 const view=page;clearTimeout(scrollJob);
 scrollJob=setTimeout(()=>{if(view===page)checkpoint()},150)
}
window.addEventListener('scroll',rememberMove,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()});
app.addEventListener('input',checkpoint);
app.addEventListener('change',checkpoint);
app.addEventListener('toggle',checkpoint,true);
app.addEventListener('timeupdate',rememberMove,true);
function shuffleSaved(d,arr,avoid=false){
 if(!Array.isArray(d.order)||d.order.length!==arr.length||new Set(d.order).size!==arr.length||
  !d.order.every(i=>Number.isInteger(i)&&i>=0&&i<arr.length)){
  d.order=mix(range(arr.length));
  if(avoid&&d.order.every((x,i)=>x===i))d.order.reverse()
 }
 return d.order.map(i=>arr[i])
}
function restoreAnswer(d,k){
 if(k<=1){
  const hit=[...app.querySelectorAll('.option')].find(el=>el.lastChild.textContent===d.ans);
  if(hit){hit.classList.add('active');ans=d.ans;$('#check').disabled=false}
 }else if(k<4){
  $('#input').value=d.ans||'';$('#input').dispatchEvent(new Event('input'))
 }else if(k===4){
  const valid=x=>[0,1,2].includes(x);
  for(const [x,y] of d.matched||[]){
   if(valid(x)&&valid(y)&&!$('#m0'+x).disabled&&!$('#m1'+y).disabled){selectPair(0,x);selectPair(1,y)}
  }
  if(valid(d.pair)&&!$('#m0'+d.pair).disabled)selectPair(0,d.pair)
 }else{
  seq=Array.isArray(d.seq)?[...new Set(d.seq.filter(i=>Number.isInteger(i)&&tokens[i]))]:[];form()
 }
 restoreView(d)
}
function validPlaces(x){
 if(x.run){
  const s=x.run;
  if(!s.list.length||s.i>s.list.length||s.m>3||(s.feedback&&(!s.i||typeof s.feedback.ok!=='boolean')))return false;
  if(s.draft&&(!Array.isArray(s.draft.matched)||s.draft.matched.some(a=>!Array.isArray(a))))return false
 }
 return Object.entries(x.places||{}).every(([id,p])=>p&&['talk','learn'].includes(p.kind)&&Number.isInteger(p.n)&&data[p.n]&&[0,1].includes(p.m)&&id===bookId(p.kind,p.n,p.m)&&(!p.draft||typeof p.draft==='string'))
}
function toast(s){$('#toast').textContent=s;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#toast').textContent='',3600)}
const level=n=>st.progress[n]||{};
function here(){let i=range(80).find(n=>!level(n).pass);return i??80}
const xp=()=>Object.values(st.days).reduce((a,b)=>a+b,0);
function award(x){st.days[day()]=(st.days[day()]||0)+x}
function streak(){let i=st.days[day()]?0:1,n=0;while(st.days[day(-i++)])n++;return n}
const due=()=>Object.keys(st.plan).filter(k=>st.plan[k].on<=day()&&!st.mistakes[k]);
const misses=()=>Object.keys(st.mistakes);
function head(tab){
 const tabs=['Derslerim','Tekrar','İlerlemem'];
 return '<header><div class="wrap">'+btn('<img alt="" src="fox.svg">Almanca <em>Rotam</em>','home','brand')+
 '<nav>'+tabs.map((t,i)=>btn(ic(['map','repeat','chart'][i])+t+(i===1&&misses().length?'<small>'+misses().length+'</small>':''),['home','review','stats'][i],tab===i?'on':'')).join('')+'</nav><div class="counters">'+btn(ic('fire',24)+streak()+' gün','stats','hot')+btn(ic('bolt',23)+xp()+' XP','stats','energy')+ico(st.mute?'mute':'sound','Bildirim sesini '+(st.mute?'aç':'kapat'),'mute')+'</div></div></header>'
}
function paint(html,tab=-1,top=true){
 page=null;clearTimeout(scrollJob);stopAudio();stopRecord();if(pop.open)pop.close();
 app.innerHTML=(tab>=0?head(tab):'')+'<main class="'+(tab<0?'focus':'wrap')+'">'+html+'</main>';
 if(top)window.scrollTo(0,0)
}
function box(title,body){
 pop.innerHTML='<div class="line"><h2>'+title+'</h2>'+ico('x','Kapat','close')+'</div>'+body;pop.showModal();
}
function soundBtn(n,j,s=0){return ico('sound',s?'Yavaş dinle':'Almanca dinle','audio:'+n+':'+j+':'+s,'listen')}
function statCard(){
 const d=st.days[day()]||0;
 return '<section class="panel goal"><div class="line"><h3>Günlük hedef</h3>'+ico('pen','Günlük hedefi değiştir','goal')+'</div><div class="flex"><div class="ring" style="--done:'+Math.min(360,360*d/st.goal)+'deg">'+ic(d>=st.goal?'check':'target',34)+'</div><div><strong>'+d+' <small>/ '+st.goal+' XP</small></strong><p>'+(d>=st.goal?'Bugünkü hedefin tamam!':st.goal-d+' XP daha kazan.')+'</p></div></div><div class="week">'+range(7).map(i=>{const a=i-6;return '<div class="'+(st.days[day(a)]?'full ':'')+(i===6?'today':'')+'"><i>'+(st.days[day(a)]?ic('check',15):'')+'</i>'+['Pz','Pt','Sa','Ça','Pe','Cu','Ct'][(new Date().getDay()+i+1)%7]+'</div>'}).join('')+'</div></section>'
}
function home(b=band(Math.min(here(),79)),top=true){
 const places=savedPlaces();chosen=b;const n=Math.min(79,here()),p=level(n),count=here(),cur=data[n],base=b*20;
 const k=count===80?'Tüm rota tamamlandı':cur.title;
 const rows=range(20).map(i=>{
  const a=base+i,done=a<count,lock=a>count,open=!done&&!lock;
  const t=data[a],j=level(a);
  let c=done?'done':lock?'locked':'current';
  return btn('<span class="medal">'+(done?ic('check',24):i===19?ic('cup',23):no(a))+'</span><span class="rowtext"><small>'+(i===19?'BÖLÜM FİNALİ':'SEVİYE '+(a+1))+'</small><b>'+t.title+'</b><span>'+(done?'Sınav · %'+j.high:open?(j.a?1+(j.b?1:0):0)+' / 2 ders · Konuşma · Sınav':'2 ders · Konuşma · Sınav')+'</span></span>'+(lock?ic('lock',19):open?'<span class="go">'+ic('play',18)+'</span>':ic('chev')),'level:'+a,'row '+c);
 }).join('');
 const tip=cur.words[5],word='<section class="panel phrase"><div class="line"><h3>'+ic('school',23)+' Kampüste Almanca</h3></div><div class="line"><strong lang="de">'+tip[0]+'</strong>'+soundBtn(n,5)+'</div><p>'+tip[1]+'</p>'+btn('Sesli pratik yap '+ic('right',17),'lab:'+n,'link')+'</section>';
 const hero='<section class="hero"><div class="eyebrow"><span class="flagDE"></span> '+bands[band(n)]+' · '+labels[band(n)]+' <span> / </span> '+(n+1)+'. seviye</div><h1>'+(count===80?'Geschafft!':count===0&&!xp()?'Hallo!':'Willkommen!')+'</h1><h2>'+k+'</h2><p>'+(count===80?'İş Almancası pratiğine devam et.':p.b?'Konuşma görevini ve sınavı tamamla.':p.a?'Sırada kısa bir diyalog var.':'Dinle, tekrar et ve kendi cümleni kur.')+'</p>'+next(places.length?'Kaldığın yerden devam et':count===80?'Tekrar yap':p.a||p.b?'Devam et':'Derse başla',places.length?'open:'+places[0].id:count===80?'review':'start:'+n)+'</section>';
 paint(hero+resumePanel(places)+'<div class="layout"><section><div class="line heading"><h2>Öğrenme rotam</h2><span>'+count+' / 80 seviye</span></div><div class="tabs">'+bands.map((name,i)=>btn(name+' <span>'+labels[i]+'</span>','band:'+i,b===i?'active':'')).join('')+'</div><div class="panel route">'+rows+'</div></section><aside>'+statCard()+word+'<section class="panel"><h3>'+ic('case')+' İş Almancası</h3><p>Her 20 seviyede bir genel sınav ve konuşma görevi var.</p>'+btn('Hedefleri incele '+ic('right',18),'goals','link')+'</section></aside></div>',0,top)
 if(b===band(n)&&count>1&&count<80){
 const list=$('.route'),rows=list.querySelectorAll('.row');
 const earlier=Array.from(rows).slice(0,count-base);
 if(earlier.length>1){
 const det=document.createElement('details');det.innerHTML='<summary>Geçtiğim seviyeler ('+earlier.length+')</summary>';
 list.insertBefore(det,list.firstChild);earlier.forEach(row=>det.append(row))
 }
}
}
function pickLevel(n){
 if(n>here())return box(bands[band(n)]+' · Seviye '+(n+1),'<h3>'+data[n].title+'</h3><p>'+data[n].talk+'</p><p>Önce '+n+'. seviyenin sınavını geçmelisin.</p>'+next('Mevcut seviyeye dön','level:'+here()));
 active=n;const p=level(n);
 const actions=[['book','Sözcükler ve kural','3 kısa ses · 4 alıştırma','learn:'+n+':0',p.a,true],['chat','Diyalog ve kampüs','3 örnek · 5 alıştırma','learn:'+n+':1',p.b,p.a],['mic','Konuşma görevi','Dinle, sesini kaydet ve değerlendir','talk:'+n,p.talk,p.b],['cup',(n+1)%20?'Seviye sınavı':bands[band(n)]+' bölüm finali',((n+1)%20?'10':'23')+' soru · Geçiş %80','exam:'+n,p.pass,p.talk]];
 box('Seviye '+(n+1),'<h3>'+data[n].title+'</h3>'+actions.map(([icon,t,sub,act,done,on])=>btn(ic(icon,25)+'<span>'+t+'<small>'+sub+'</small></span>'+ic(done?'check':on?'chev':'lock',20),act,'item '+(done?'ok':''),on?'':'disabled')).join('')+(st.run?next('Yarım kalan çalışmaya dön','resume'):''));
}
function start(n){const p=level(n);if(!p.a)learn(n,0);else if(!p.b)learn(n,1);else if(!p.talk)talk(n);else exam(n)}
function topLine(n,title,act='home'){return '<div class="line top">'+ico('left','Geri',act)+'<b>'+bands[band(n)]+' · Seviye '+(n+1)+'</b><span>'+title+'</span>'+btn(ic('pause',16)+'Ara ver','pause','pauseBtn')+'</div>'}
function learn(n,m){
 active=n;const d=data[n];paint(topLine(n,'Ders '+(m+1)+' / 2')+'<article><div class="tag">'+ic(m?'chat':'book')+(m?'Diyalog ve kampüs':'Sözcükler ve kural')+'</div><h1>'+d.title+'</h1><p class="rule">'+(m?'Önce dinle. Ardından metne bakmadan aynı anlamı kendi sözlerinle söyle.':d.rule)+'</p>'+
 range(3).map(i=>{const j=m*3+i,w=d.words[j];return (j===5?'<h3 class="sub">'+ic('school')+' Kampüste Almanca</h3>':'')+'<div class="example">'+soundBtn(n,j)+'<div><b lang="de">'+w[0]+'</b><p>'+w[1]+'</p></div>'+btn('0,75×','audio:'+n+':'+j+':1','slow','aria-label="Yavaş dinle"')+'</div>'}).join('')+
 (m?'<p class="rule">'+d.task+'</p>':n===0?'<details><summary>Alfabeyi dinle ve hecele</summary><p>A B C D E F G · H I J K L M N · O P Q R S T · U V W X Y Z</p><audio controls preload="none" src="alphabet.mp3"></audio><p>M ve N seslerini Mutter (anne) ve Nase (burun) örneklerinde duyacaksın. “P wie Peter”, Peter adındaki P demektir.</p><p>Ä (açık e), Ö (ö), Ü (ü), ß (ss). W Türkçedeki v, J ise y gibi duyulur. “z” genellikle ts okunur. Örneklerdeki büyük harfler isimlerin başladığı yeri gösterir.</p></details>':'')+
 (m?'':'<details class="bridge"><summary>İngilizceyle karşılaştır</summary><p>'+bridges[n]+'</p></details>')+next('Alıştırmalara geç','quiz:'+n+':'+m)+'</article>');openText('learn',n,m)
}
function exam(n){
 const end=(n+1)%20===0;
 box(end?bands[band(n)]+' bölüm finali':'Seviye sınavı','<p>'+(end?'Son 20 seviyenin tamamından 23 soru var. En az 19 doğru yapmalısın.':'10 sorudan en az 8 doğru yapmalısın. Önceki derslerden de soru gelebilir.')+'</p><p>Dikte için sesini aç. Büyük harf ve noktalama puanı etkilemez. Yanlışları sonradan tekrar edebilirsin.</p>'+next('Sınava başla','quiz:'+n+':2'))
}

document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')stopAudio()},true);
let ac,player,source,request=0,cache={};
function stopAudio(){
 request++;
 if(source){try{source.stop()}catch{}source=null}
 if(player){player.pause();player=null}
 document.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'));
}
function context(){ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}
function chime(ok){
 if(st.mute)return;
 try{const a=context();(ok?[523,660,784]:[310,245]).forEach((hz,i)=>{
 const o=a.createOscillator(),g=a.createGain(),at=a.currentTime+.078*i;o.frequency.value=hz;g.gain.setValueAtTime(.055,at);g.gain.exponentialRampToValueAtTime(.0001,at+.28);o.connect(g).connect(a.destination);o.start(at);o.stop(at+.3)})}catch{}
}
async function audio(n,j,slow,b){
 if(rec?.state==='recording')return toast('Önce kaydı bitir.');document.querySelectorAll('audio').forEach(el=>el.pause());
 stopAudio();const id=request;const file=j===5?'uni'+band(n):'de'+Math.floor(n/5);
 const [offset,duration]=cuts[j===5?16+band(n):Math.floor(n/5)][j===5?n%20:n%5*5+j];
 b.classList.add('playing');
 try{
  const a=context();cache[file]??=fetch(file+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(r=>a.decodeAudioData(r));
  const buffer=await cache[file];if(id!==request)return;
  source=a.createBufferSource();source.buffer=buffer;source.playbackRate.value=slow?.75:1;source.connect(a.destination);source.onended=()=>{if(id===request)b.classList.remove('playing')};source.start(0,offset,duration);
 }catch{delete cache[file];b.classList.remove('playing');if(id===request)toast('Ses yüklenemedi. Bağlantını kontrol edip yeniden dene.')}
}
function begin(n,m,list){
 if(st.run?.i===0&&!st.run.draft)st.run=null;
 if(st.run&&st.run.n===n&&st.run.m===m&&m<3){clearPlace('learn',n,m);return resume()}
 if(st.run)return box('Yarım kalan çalışma','<p>Yeni bir soru setine geçersen önceki setin yarım kalan yanıtları silinir. Kazandığın puanlar korunur.</p>'+next('Devam et','resume')+btn('Öncekini kapat ve yeni çalışmaya başla','replace:'+n+':'+m,'link'));
 if(m<2)clearPlace('learn',n,m);
 session={n,m,list:list||build(n,m),i:0,ok:0,earned:0,wrong:[]};st.run=session;save();ask()
}
function ask(){
 const index=session.feedback?session.i-1:session.i;
 const draft=session.draft??={kind:'quiz'};
 draft.kind='quiz';
 question=session.list[index];const {k,n,j}=question,d=data[n],w=d.words[j],s=session;
 ans='';matched=[];pair=-1;seq=[];correct=null;model=solution(question,data);
 const heading=['Türkçe karşılığını seç.','Metni oku ve soruyu yanıtla.','Almancasını yaz.','Duyduğunu Almanca yaz.','Eşleri bul.','Cümleyi sıraya koy.'][k];
 let html='';
 if(k===0||k===1){
 html=(k===1?'<div class="quote" lang="de">'+d.words.slice(3,5).map(w=>'<p>'+w[0]+'</p>').join('')+'</div><h3>'+d.read[0]+'</h3>':'<div class="prompt" lang="de">'+w[0]+soundBtn(n,j)+'</div>')+
 shuffleSaved(draft,choices(question,data).sort()).map((v,i)=>btn('<i>'+String.fromCharCode(65+i)+'</i>'+v,'choice:'+i,'option')).join('');
 }else if(k===2||k===3){
 html=(k===3?'<div class="track">'+btn(ic('sound',25)+' Dinle','audio:'+n+':'+j+':0','secondary')+btn('0,75× Yavaş','audio:'+n+':'+j+':1','secondary')+'</div>':'<div class="prompt">'+w[1]+'</div>')+
 '<textarea id="input" rows="2" lang="de" spellcheck="false" autocomplete="off" autocorrect="off" placeholder="Almanca yaz…" aria-label="Almanca yanıt"></textarea><div class="letters">'+[...'äöüß'].map((ch,i)=>btn(ch,'letter:'+i,'slow')).join('')+'</div>'+
 (s.m<2?'<details><summary>İpucu</summary><p>'+w[0].split(' ').map(t=>t.slice(0,1)+'…').join(' ')+'</p></details>':'')+'<p class="minor">Örneklerdeki kalıbı kullan. ä, ö, ü, ß yerine ae, oe, ue, ss yazabilirsin.</p>';
 }else if(k===4){
 const order=shuffleSaved(draft,[0,1,2],true);
 html='<p>Soldan bir ifade, ardından sağdan karşılığını seç.</p><div class="pairs">'+[[0,1,2],order].map((arr,c)=>'<div>'+arr.map(i=>btn(d.words[i][c],'pair:'+c+':'+i,'option','id="m'+c+i+'"')).join('')+'</div>').join('')+'</div><div id="paired"></div>'+btn('Baştan eşleştir','clear','link');
 }else{
 tokens=shuffleSaved(draft,w[0].split(' '),true);
 html='<p>'+w[1]+'</p><div id="formed" aria-live="polite"></div><div class="tokens">'+tokens.map((t,i)=>btn(t,'add:'+i,'token','id="t'+i+'"')).join('')+'</div>'+btn('Temizle','clear','link')
 }
 paint(topLine(s.n,(index+1)+' / '+s.list.length,'exit')+bar(s.i,s.list.length)+'<article><div class="tag">'+ic(['book','book','pen','sound','repeat','note'][k])+[ 'Ders 1','Ders 2','Sınav','Tekrar'][s.m]+' · '+skills[k]+'</div><h2>'+heading+'</h2><div id="answer">'+html+'</div><div id="feedback" role="status"></div><div id="go">'+btn('Kontrol et','check','primary','id="check" disabled')+btn('Bilmiyorum','skip','link')+'</div></article>');
 if($('#input'))$('#input').oninput=e=>{ans=e.target.value;$('#check').disabled=!norm(ans)}
 restoreAnswer(draft,k);
 if(s.feedback){correct=s.feedback.ok;showFeedback(false);if(draft.y)window.scrollTo(0,draft.y)}
}
function selectPair(c,i){
 if(c===0){
 if(pair>=0)$('#m0'+pair).classList.remove('active');pair=i;$('#m0'+i).classList.add('active');
 }else if(pair<0){toast('Önce soldan bir ifade seç.')}
 else{
 const a=$('#m0'+pair),b=$('#m1'+i);
 matched.push([pair,i]);a.disabled=b.disabled=true;a.classList.remove('active');
 for(const el of [a,b])el.innerHTML='<i>'+matched.length+'</i>'+el.textContent;
 $('#paired').innerHTML=matched.map(([x,y])=>'<p>'+data[question.n].words[x][0]+' → '+data[question.n].words[y][1]+'</p>').join('');
 pair=-1;$('#check').disabled=matched.length!==3
 }
}
function form(){
 $('#formed').innerHTML=seq.map((i,j)=>btn(tokens[i],'remove:'+j,'token')).join('')||'<span>Kelimelere sırayla dokun.</span>';
 tokens.forEach((t,i)=>$('#t'+i).disabled=seq.includes(i));
 ans=seq.map(i=>tokens[i]).join(' ');$('#check').disabled=seq.length!==tokens.length;
}
function grade(skip){
 if(correct!==null)return;
 const s=session,q=question,k=q.k,id=key(q);
 correct=!skip&&(k===4?matched.length===3&&matched.every(([a,b])=>a===b):norm(ans)===norm(model));
 const pts=s.m===3?3:5;
 if(correct){s.ok++;s.earned+=pts;award(pts);delete st.mistakes[id];
 const rank=st.plan[id]?.rank||0;
 if(!st.plan[id]||st.plan[id].on<=day())st.plan[id]={on:day([1,3,7,14,30][Math.min(rank,4)]),rank:rank+1,q}
 }else{st.mistakes[id]=q;delete st.plan[id];s.wrong.push(q)}
 st.stats[k][0]+=+correct;st.stats[k][1]++;s.i++;s.feedback={ok:correct};st.run=s;checkpoint();stopAudio();chime(correct);
 showFeedback(true)
}
function showFeedback(focus){
 const s=session,q=question,k=q.k,pts=s.m===3?3:5;
 $('#answer').inert=true;
 const d=data[q.n],w=d.words[q.j],detail=k===4?model:k===1?model+' · '+d.words[3][1]+' '+d.words[4][1]:w.join(' · ');
 $('#feedback').innerHTML='<div class="result '+(correct?'yes':'no')+'"><b>'+(correct?'Doğru! +'+pts+' XP':'Tekrar listene eklendi')+'</b><div class="line"><span>'+detail+'</span>'+(k===4?'':soundBtn(q.n,k===1?4:q.j))+'</div>'+(!correct&&s.m!==2?'<p>'+d.rule+'</p>':'')+'</div>';
 $('#go').innerHTML=next(s.i===s.list.length?'Sonucu gör':'Devam','advance');if(focus){$('#go button').focus({preventScroll:true});$('#go').scrollIntoView({block:'nearest'})}else if(!page.y)$('#go').scrollIntoView({block:'nearest'})
}
function finish(){
 const {n,m,list,ok,earned,wrong}=session;st.run=null;
 const success=m===3|| (m===2?pass(ok,list.length):ok>=Math.ceil(list.length*.6));
 const p=st.progress[n]??={};
 let title=success?'Ders tamamlandı!':'Bir kez daha deneyelim',action='quiz:'+n+':'+m,label='Yeniden dene',extra='',bonus=0;
 if(m===3){title='Tekrar tamamlandı';action='review';label='Tekrara dön'}
 else if(m===2){
 const pct=Math.round(ok*100/list.length);
 st.attempts.unshift({date:day(),n,pct});p.high=Math.max(p.high||0,pct);
 if(success){if(!p.pass){bonus=25;award(bonus)}p.pass=true;title=(n+1)%20===0?bands[band(n)]+' rotası tamamlandı!':'Seviyeyi geçtin!';action=n===79?'stats':'start:'+(n+1);label=n===79?'Gelişimimi gör':'Sonraki seviye';
 if((n+1)%20===0)extra='<p>Bu sonuç programdaki görevleri gösterir. Konuşmanı gerçek bir görüşmede de sınamalısın.</p>'}
 else extra='<p>Geçmek için '+Math.ceil(list.length*.8)+' doğru gerekiyor.</p>'
 }else if(success){
 p[m?'b':'a']=true;label=m?'Konuşma görevine geç':'İkinci derse geç';action=m?'talk:'+n:'learn:'+n+':1'
 }else extra='<p>Dersi tamamlamak için en az '+Math.ceil(list.length*.6)+' doğru gerekiyor.</p>'+btn('Konuyu yeniden çalış','learn:'+n+':'+m,'link');
 save();paint('<article class="celebrate">'+ic(success?'cup':'repeat',64)+'<h1>'+title+'</h1><h2>'+ok+' / '+list.length+' doğru · +'+(earned+bonus)+' XP</h2>'+extra+
 (wrong.length?'<details><summary>'+wrong.length+' sorunun yanıtını incele</summary>'+wrong.map(q=>'<p>'+skills[q.k]+' · '+solution(q,data)+'</p>').join('')+'</details>'+btn('Yanlışlarımı çalış','errors','link'):'')+next(label,action)+btn('Rotama dön','home','link')+'</article>');if(success)chime(true)
}
function resume(){session=st.run;if(!session)return home();if(!session.feedback&&session.i===session.list.length)finish();else ask()}

function writing(n){
 const b=band(n);
 const prompts=['Seçtiğin sözcüğü kullanarak kısa bir cümle yaz. İstersen örnekteki adı veya nesneyi değiştir.','Bir meslektaşına iki cümlelik bir not yaz. İsteğini belirt ve bir soru sor.','Bir meslektaşına 50–70 kelimelik e-posta yaz. Durumu, gerekçeni ve sonraki adımı belirt.','80–120 kelimelik bir yönetici notu yaz. İki seçenek sun, çekinceni açıkla ve birini gerekçelendir.'];
 const mini=['Bir ifadeyi değiştirerek yeniden söyle.','Kısa bir gerekçe ekle ve karşı tarafa bir soru sor.','Önce durumu açıkla, sonra nedenini ve sonucu söyle.','Önce itirazı özetle, ardından somut bir kanıt sun ve uygulanabilir bir alternatif öner.'];
 const stem=['Ich heiße … · Ich lerne …','Ich möchte …, weil … · Könnten Sie …?','Der Grund dafür ist … · Deshalb schlage ich vor, dass …','Ich verstehe Ihren Einwand. Allerdings … · Unter der Voraussetzung, dass …'];
 return '<details class="workshop"><summary>Serbest yazma ve konuşma desteği</summary><p>'+prompts[b]+'</p><textarea id="draft" spellcheck="true" lang="de" rows="5" placeholder="Almanca notun…" aria-label="Almanca çalışma notu"></textarea><p class="minor" id="wc">0 kelime · Taslak bu tarayıcıda görev bitene kadar saklanır.</p><h3>Cümleye nasıl başlarım?</h3><p lang="de">'+stem[b]+'</p><p>'+mini[b]+'</p><p class="minor">Notu yüksek sesle oku. Ardından metne bakmadan aynı fikri anlat. Serbest metin otomatik puanlanmaz.</p></details>'
}
document.addEventListener('input',e=>{if(e.target.id==='draft')$('#wc').textContent=(e.target.value.trim().split(/\s+/).filter(Boolean).length)+' kelime · Taslak bu tarayıcıda görev bitene kadar saklanır.'});
let rec,stream,clip,timer,recEpoch=0;
function stopRecord(){
 recEpoch++;if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());stream=rec=null;clearTimeout(timer);
 if(clip)URL.revokeObjectURL(clip);clip=null
}
async function record(){
 if(rec?.state==='recording'){rec.stop();return}
 stopRecord();stopAudio();const id=recEpoch;const b=$('#record');b.disabled=true;
 try{
  const mic=await navigator.mediaDevices.getUserMedia({audio:true});
  if(id!==recEpoch){mic.getTracks().forEach(t=>t.stop());return}
  stream=mic;const pieces=[];rec=new MediaRecorder(stream);
  rec.ondataavailable=e=>pieces.push(e.data);
  rec.onstop=()=>{
   mic.getTracks().forEach(t=>t.stop());if(id!==recEpoch)return;
   clearTimeout(timer);clip=URL.createObjectURL(new Blob(pieces,{type:rec.mimeType}));
   $('#replay').innerHTML='<audio controls src="'+clip+'"></audio>';b.innerHTML=ic('mic')+' Yeniden kaydet';b.classList.remove('recording');
  };
  rec.start();$('#replay').innerHTML='';b.innerHTML=ic('stop')+' Kaydı bitir';b.classList.add('recording');timer=setTimeout(()=>{if(rec?.state==='recording')rec.stop()},240000);
 }catch{stopRecord();$('#replay').textContent='Mikrofon kullanılamıyor. Görevi sesli yapıp kendini değerlendirebilirsin.'}
 finally{b.disabled=false}
}
const follow=[
 ['Wie heißen Sie?','Was lernen Sie?','Wo arbeiten Sie?'],
 ['Könnten Sie mir ein Beispiel geben?','Wann passt es Ihnen?','Könnten Sie das wiederholen?'],
 ['Welche Alternative schlagen Sie vor?','Was war dabei besonders schwierig?','Wie würden Sie das begründen?'],
 ['Was spricht gegen Ihren Vorschlag?','Wie würden Sie den Erfolg messen?','Welche Annahme ist am unsichersten?']
];
function talk(n,free=false){
 active=n;const d=data[n],b=band(n),guide=['Her ifadeyi iki kez söyle.','30–45 saniye konuş.','60–90 saniye konuş.','İki ila üç dakika konuş.'][b];
 const criteria=['Görevi Almanca sesli yaptım.','Ana fikrimi anlaşılır biçimde söyledim.',b===0?'En az bir ifadeyi okumadan söyledim.':b===1?'Bir gerekçe ekledim.':b===2?'Bir takip sorusuna cevap verdim.':'İki seçeneği tartıp bir itirazı karşıladım.'];
 paint(topLine(n,'Konuşma')+'<article><div class="tag">'+ic('mic')+' Konuşma atölyesi</div><h2>'+d.title+'</h2><p>'+d.talk+' '+guide+'</p><div class="example">'+soundBtn(n,5)+'<div><b lang="de">'+d.words[5][0]+'</b><p>'+d.words[5][1]+'</p></div></div><p>'+d.task+'</p>'+
 writing(n)+(n>5?btn('Takip sorusu al '+ic('chat'),'follow','link')+'<div id="follow"></div>':'')+
 btn(ic('mic')+' Sesimi kaydet','record','secondary','id="record"')+'<div id="replay"></div><p class="minor">Kayıt isteğe bağlıdır. Yalnızca bu ekranda dinlenir, sayfadan ayrılınca silinir. Mikrofon olmadan da sesli çalışabilirsin.</p>'+
 '<h3>Kendini değerlendir</h3>'+criteria.map((t,i)=>'<label><input type="checkbox" class="criterion">'+t+'</label>').join('')+
 '<p class="minor">İlk madde ve en az bir diğer maddeyi tamamla. Bu öz değerlendirme, otomatik telaffuz ölçümü değildir.</p>'+next(free?'Çalışmayı kaydet':'Kaydet ve sınava geç','spoken:'+n+':'+Number(free))+'</article>');openText('talk',n,0,free)
}
function spoken(n,free){
 const boxes=[...document.querySelectorAll('.criterion')],score=boxes.filter(c=>c.checked).length;
 if(!boxes[0].checked||score<2)return toast('Önce sesli görevi yap ve en az iki ölçütü işaretle.');
 if(rec?.state==='recording')return toast('Önce kaydı bitirip dinle.');
 clearPlace('talk',n,0);page=null;const p=st.progress[n]??={};if(!p.spoken)award(10);p.spoken=score;if(p.b)p.talk=true;save();stopRecord();home(band(n));if(!free&&p.talk)exam(n);else toast('Konuşma çalışman kaydedildi.')
}
function review(){
 const errors=misses(),dates=due(),total=Object.keys(st.plan).length;
 paint('<div class="heading"><h1>Tekrar zamanı</h1><p>Yanlışlarını hemen, doğru bildiklerini 1, 3, 7, 14 ve 30 gün arayla çalış.</p></div><div class="two">'+
 [['repeat','Yanlışlarım',errors.length,'errors'],['time','Bugünün tekrarı',dates.length,'due']].map(([icn,t,v,a])=>'<section class="panel"><h2>'+ic(icn,26)+t+'</h2><p>'+v+' soru</p>'+btn(v?'Çalışmaya başla':'Bekleyen soru yok',a,'primary',v?'':'disabled')+'</section>').join('')+'</div>'+
 '<section class="panel below"><div class="line"><h2>Sesli sözlüğüm</h2><span>'+total+' planlı soru</span></div><p>İlerlemenle birlikte yeni örnekler eklenir.</p><input id="search" type="search" placeholder="Almanca veya Türkçe ara" aria-label="Sözlükte ara"><div id="dict"></div></section>',1);
 const draw=()=>{const val=$('#search').value.toLocaleLowerCase('tr');const list=data.slice(0,Math.min(here()+1,80)).flatMap((d,n)=>d.words.map(([de,tr],j)=>({n,j,de,tr}))).filter(w=>(w.de+' '+w.tr).toLocaleLowerCase('tr').includes(val)||w.de.toLowerCase().includes(val.toLowerCase()));
 $('#dict').innerHTML=list.map(w=>'<div class="example">'+soundBtn(w.n,w.j)+'<div><b lang="de">'+w.de+'</b><p>'+w.tr+'</p></div></div>').join('')||'<p>Bu ifade henüz sözlüğünde yok.</p>'};$('#search').oninput=draw;draw()
}
function stats(){
 const c=here(),oral=Object.values(st.progress).filter(p=>p.spoken),attempts=st.attempts;
 paint('<div class="heading"><h1>İlerlemem</h1><p>'+c+' / 80 seviye tamamlandı · '+Object.keys(st.days).length+' çalışma günü</p>'+bar(c,80)+'</div><div class="layout"><div><section class="panel"><h2>Gelişim tablosu</h2><p>Ders, sınav ve tekrarlardaki doğru yanıtlar</p>'+
 skills.map((t,i)=>{const [a,b]=st.stats[i];return '<div class="skill"><div class="line"><b>'+t+'</b><span>'+a+' / '+b+(b?' · %'+Math.round(100*a/b):'')+'</span></div>'+bar(a,b||1)+'</div>'}).join('')+
 '<h3 class="sub">'+ic('mic')+' Konuşma öz değerlendirmesi</h3><p>'+oral.length+' / 80 görev · '+(oral.length?(oral.reduce((v,p)=>v+p.spoken,0)/oral.length).toFixed(1).replace('.',',')+' / 3 ölçüt':'İlk kaydını bekliyor')+'</p>'+btn('Konuşma çalış','lab:'+Math.min(c,79),'link')+'</section>'+
 '<section class="panel below"><h2>Sınav geçmişim</h2>'+(attempts.length?attempts.map(a=>'<p class="line"><span>'+a.date+' · '+(a.n+1)+'. seviye</span><b>%'+a.pct+'</b></p>').join(''):'<p>İlk sınavından sonra sonuçların burada görünecek.</p>')+'</section></div><aside>'+statCard()+
 '<section class="panel"><h3>'+ic('cup')+' Rozetlerim</h3>'+bands.map((t,i)=>'<p class="line">'+t+' · '+labels[i]+ic(c>=(i+1)*20?'cup':'lock')+'</p>').join('')+btn('Bölüm hedefleri','goals','link')+'</section>'+
 '<section class="panel"><h3>İlerlemeyi sakla</h3><p>'+(saving?'Kayıt bu cihazın tarayıcısında tutulur. Başka cihaza geçmek için yedek al.':'Kalıcı kayıt devre dışı. Çıkmadan önce yedek al.')+'</p>'+btn(ic('down')+' Yedek indir','backup','secondary')+'<label class="link">Yedekten yükle<input hidden type="file" id="restore" accept=".json"></label></section></aside></div>',2);
 $('#restore').onchange=restore
}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,st})],{type:'application/json'}));a.download='almanca-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let imported;
async function restore(e){
 try{
 const f=e.target.files[0];if(!f)return;if(f.size>3e6)throw Error();
 const {st:x,version}=JSON.parse(await f.text());
 const validQ=q=>q&&Number.isInteger(q.n)&&data[q.n]&&Number.isInteger(q.k)&&skills[q.k]&&Number.isInteger(q.j)&&data[q.n].words[q.j];
 const num=v=>Number.isSafeInteger(v)&&v>=0;
 if(version!==1||!num(x.goal)||!x.goal||!x.progress||!Array.isArray(x.attempts)||x.stats.length!==6||!x.stats.every(t=>Array.isArray(t)&&t.length===2&&t.every(num))||!Object.values(x.days).every(num)||!Object.values(x.mistakes).every(validQ)||!Object.values(x.plan).every(p=>validQ(p.q)&&num(p.rank))||!x.attempts.every(a=>num(a.n)&&data[a.n]&&num(a.pct)&&/^\d{4}-\d\d-\d\d$/.test(a.date))||!Object.values(x.progress).every(p=>p&&(!p.spoken||num(p.spoken))&&(!p.pass||num(p.high)))||(x.run&&(!x.run.list.every(validQ)||!num(x.run.i)||!num(x.run.m)||!num(x.run.n)||!data[x.run.n]||!num(x.run.ok)||!num(x.run.earned)||!x.run.wrong.every(validQ))))throw Error();
 if(!validPlaces(x))throw Error();
 imported=x;box('Yedeği yükle','<p>Bu tarayıcıdaki mevcut ilerlemenin yerini seçtiğin yedek alacak.</p>'+next('Yedeği kullan','confirm'))
 }catch{toast('Yedek okunamadı. Almanca Rotam dosyasını seç.')}
}
function goals(){box('A1’den B2’ye',bands.map((t,i)=>'<h3>'+t+' · '+(i*20+1)+'–'+(i*20+20)+'</h3><p>'+['Bir öğrenciye kendini tanıt, zaman ve yer sor, kısa yanıtlar ver.','Bir ziyaret planla, basit e-posta yaz, randevu değiştir ve gerekçe sun.','Araştırma bulgularını sun, sorunu ve çözümünü bağlantılı cümlelerle açıkla.','Bir kararı savun, alternatifleri tart, beklenmedik bir itiraza karşılık ver ve uzlaş.'][i]+'</p>').join('')+'<p>Bu rota bir çalışma programıdır. Her bölüm sonunda bir konuşma partneriyle hazırlıksız görüşme yap. Anlaşılırlık, akıcılık ve karşılıklı etkileşim için geri bildirim al. Uygulama resmî dil yeterliği ölçmez.</p>'+next('Anladım','close'))}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const [act,...args]=b.dataset.act.split(':'),[n,m,i]=args.map(Number);
 if(stale&&act!=='reload')return showStale();
 switch(act){
 case 'home':if(page)checkpoint();home();break;
 case 'open':openPlace(args[0]);break;
 case 'pause':pauseNow();break;
 case 'paused':paused();break;
 case 'review':review();break;
 case 'stats':stats();break;
 case 'goals':goals();break;
 case 'band':home(n,false);document.querySelector('.tabs').scrollIntoView({block:'nearest'});break;
 case 'level':pickLevel(n);break;
 case 'start':start(n);break;
 case 'close':pop.close();break;
 case 'exit':box('Ara vermek ister misin?','<p>Yanıtladığın sorular kaydedildi. Kaldığın sorudan devam edebilirsin.</p>'+next('Rotama dön','home')+btn('Çalışmaya devam et','close','link'));break;
 case 'goal':box('Günlük hedef','<p>Her doğru yanıt 5 XP, tekrar 3 XP, ilk sınav başarısı 25 XP kazandırır.</p>'+[15,30,60,100].map(v=>btn(v+' XP '+(v===st.goal?ic('check'):''),'setgoal:'+v,'item')).join(''));break;
 case 'setgoal':st.goal=n;save();if($('#restore'))stats();else home(chosen,false);break;
 case 'mute':st.mute=!st.mute;save();b.innerHTML=ic(st.mute?'mute':'sound');b.title='Bildirim sesini '+(st.mute?'aç':'kapat');b.setAttribute('aria-label',b.title);toast(st.mute?'Bildirim sesi kapalı. Ders sesleri dinlenebilir.':'Bildirim sesi açık.');break;
 case 'learn':learn(n,m);break;
 case 'talk':talk(n);break;
 case 'lab':talk(n,true);break;
 case 'record':record();break;
 case 'spoken':spoken(n,m);break;
 case 'follow':{const el=$('#follow'),a=follow[band(active)];let j=a.indexOf(el.textContent);el.textContent=a[j<0?Math.floor(Math.random()*3):(j+1)%3];break}
 case 'exam':exam(n);break;
 case 'audio':audio(n,m,i,b);break;
 case 'quiz':begin(n,m);break;
 case 'resume':resume();break;
 case 'replace':st.run=null;save();if(m===3)review();else begin(n,m);break;
 case 'choice':document.querySelectorAll('.option').forEach(el=>el.classList.toggle('active',b===el));ans=b.lastChild.textContent;$('#check').disabled=false;break;
 case 'pair':selectPair(n,m);break;
 case 'add':seq.push(n);form();break;
 case 'remove':seq.splice(n,1);form();break;
 case 'clear':if(question.k===4){session.draft={kind:'quiz',order:session.draft.order};ask()}else{seq=[];form()}break;
 case 'letter':{const a=$('#input');a.setRangeText(b.textContent,a.selectionStart,a.selectionEnd,'end');a.focus();a.dispatchEvent(new Event('input'));break}
 case 'check':grade(false);break;
 case 'skip':grade(true);break;
 case 'advance':if(session.feedback){delete session.feedback;delete session.draft;resume()}break;
 case 'errors':case 'due':{const list=act==='errors'?Object.values(st.mistakes):due().map(k=>st.plan[k].q);if(list.length)begin(list[0].n,3,mix(list).slice(0,10));break}
 case 'backup':backup();break;
 case 'confirm':st=imported;save();stats();break;
 case 'reload':location.reload();break
 }
 if(['choice','pair','add','remove','letter','clear','follow'].includes(act))checkpoint()
});
document.addEventListener('keydown',e=>{if(!pop.open&&e.key==='Enter'&&!e.isComposing&&e.target.id==='input'){e.preventDefault();if(!$('#check').disabled)grade(false)}});
window.addEventListener('pagehide',()=>{checkpoint();stopAudio();stopRecord()});
Promise.all(['kurs.txt','campus.txt','times.json','bridges.txt'].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error();return r.text()}))).then(([a,b,c,en])=>{
 bridges=en.trim().split('\n');
 data=parse(a,b);cuts=JSON.parse(c);home();if(!saving)toast('Kalıcı kayıt kapalı. İlerlemem bölümünden yedek alabilirsin.')
}).catch(err=>{console.error(err);app.innerHTML='<main class="focus">Dersler yüklenemedi. '+next('Yeniden dene','reload')+'</main>'});

