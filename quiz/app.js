(function(){
var $=function(id){return document.getElementById(id)};
var V=window.QUIZ_VOCAB||{groups:[]};
var C=window.QUIZ_CLOZE||{passages:[]};
var T=window.QUIZ_TRANSLATE||{items:[]};
var W=window.QUIZ_WORDS||{list:[]};
var curTab='vocab', curGroup=V.groups.length?V.groups[0].id:null, curPass=C.passages.length?C.passages[0].id:null;
var revealed={}, rvTxt={}, rvRev={};
var curTheme=store('theme','light');
var TYPE_NAME={vocab:'选词填空',cloze:'完型填空',translate:'汉译英'};
function pad(n){return (n<10?'0':'')+n}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function store(k,d){try{var v=localStorage.getItem('eng-quiz:'+k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function save(k,v){try{localStorage.setItem('eng-quiz:'+k,JSON.stringify(v))}catch(e){}}
function getState(){return store('state',{})}
function setState(s){save('state',s)}
function getLog(){return store('log',{})}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function addDays(str,n){var p=str.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function md(s){return s.slice(5)}
function dayCount(e){return e&&e.ids?Object.keys(e.ids).length:0}
function markToday(qid,ok){
var log=getLog(); var t=todayStr(); var e=log[t]||{ids:{},ok:{}};
e.ids[qid]=1; if(ok) e.ok[qid]=1; else delete e.ok[qid];
log[t]=e; save('log',log);
}
function streakOf(log){
var n=0; var d=new Date(); var t=todayStr();
if(dayCount(log[t])===0){ d=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1) }
while(true){
var s=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
if(dayCount(log[s])>0){ n++; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1) } else break;
}
return n;
}
function computeBest(log){
var ds=Object.keys(log).filter(function(k){return dayCount(log[k])>0}).sort();
var best=0,cur=0,prev=null;
ds.forEach(function(k){
if(prev && addDays(prev,1)===k) cur++; else cur=1;
if(cur>best) best=cur; prev=k;
});
return best;
}
function norm(s){
return String(s==null?'':s).toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ')
.replace(/^[\s.,;:!?"']+|[\s.,;:!?"']+$/g,'').trim();
}
function sameAns(a,b){ return norm(a).replace(/\s+/g,'') !== '' && norm(a).replace(/\s+/g,'')===norm(b).replace(/\s+/g,''); }
function applyTheme(t){
if(t==='dark') document.documentElement.dataset.theme='dark'; else document.documentElement.removeAttribute('data-theme');
var b=$('themeBtn'); if(b) b.textContent=(t==='dark'?'☀️ 亮色':'🌙 暗色');
}
function speak(txt){
try{
if(!('speechSynthesis' in window)) return;
window.speechSynthesis.cancel();
var u=new SpeechSynthesisUtterance(String(txt));
u.lang='en-US'; u.rate=0.92;
var vs=window.speechSynthesis.getVoices()||[];
for(var i=0;i<vs.length;i++){ if(/^en[-_]US/i.test(vs[i].lang)){ u.voice=vs[i]; break; } }
window.speechSynthesis.speak(u);
}catch(e){}
}
function spk(txt){ return '<button class="spk" data-say="'+esc(txt)+'" title="朗读" aria-label="朗读">🔊</button>'; }
function getSrs(){ return store('srs',{}); }
function saveSrs(s){ save('srs',s); }
function sm2(id,good){
var srs=getSrs(); var e=srs[id]||{ef:2.5,reps:0,iv:0,lapses:0};
var q=good?4:2;
e.ef=Math.max(1.3, +(e.ef+(0.1-(5-q)*(0.08+(5-q)*0.02))).toFixed(3));
if(!good){ e.reps=0; e.iv=0; e.lapses=(e.lapses||0)+1; e.due=todayStr(); }
else { e.reps=(e.reps||0)+1; e.iv=e.reps===1?1:(e.reps===2?6:Math.round((e.iv||1)*e.ef)); e.due=addDays(todayStr(), e.iv); }
e.last=todayStr(); srs[id]=e; saveSrs(srs); return e;
}
function noteResult(id,ok){
var srs=getSrs();
if(ok){ if(srs[id]) sm2(id,true); }
else { if(srs[id]) sm2(id,false); else { srs[id]={ef:2.5,reps:0,iv:0,lapses:1,due:todayStr(),last:todayStr()}; saveSrs(srs); } }
}
function dueList(){
var srs=getSrs(), st=getState(), t=todayStr(), out=[];
Object.keys(srs).forEach(function(id){ if(srs[id] && srs[id].due<=t && !(st[id]&&st[id].s==='no')) out.push(id); });
return out;
}
function dueLabel(e){
if(!e) return '';
var t=todayStr();
if(e.due<=t) return '<span class="due today">今天复习</span>';
var d=Math.round((new Date(e.due.replace(/-/g,'/'))-new Date(t.replace(/-/g,'/')))/86400000);
return '<span class="due soon">'+d+' 天后复习</span>';
}
function wordHit(refWord, userText){
var w=String(refWord||'').toLowerCase().replace(/[^a-z']/g,''); if(!w) return false;
var ut=String(userText||'').toLowerCase();
if(ut.indexOf(w)>=0) return true;
if(w.length<2) return false;
if(ut.indexOf(w+'s')>=0||ut.indexOf(w+'es')>=0||ut.indexOf(w+'d')>=0||ut.indexOf(w+'ed')>=0||ut.indexOf(w+'ing')>=0) return true;
if(w.slice(-1)==='e'&&ut.indexOf(w.slice(0,-1))>=0) return true;
if(w.slice(-1)==='s'&&ut.indexOf(w.slice(0,-1))>=0) return true;
return false;
}
function diffHtml(ref, userText){
var parts=String(ref).split(/(\s+)/);
return parts.map(function(p){
if(!p.trim()) return esc(p);
var core=p.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g,'');
if(!core) return esc(p);
var i=p.indexOf(core), pre=p.slice(0,i), suf=p.slice(i+core.length);
return esc(pre)+(wordHit(core,userText)?'<span class="w hit">'+esc(core)+'</span>':'<span class="w miss">'+esc(core)+'</span>')+esc(suf);
}).join('');
}
var STOP={a:1,an:1,the:1,to:1,of:1,in:1,on:1,and:1,or:1,is:1,are:1,was:1,were:1,be:1,been:1,i:1,you:1,he:1,she:1,it:1,we:1,they:1,my:1,your:1,his:1,her:1,its:1,our:1,their:1,this:1,that:1,these:1,those:1,for:1,with:1,at:1,by:1,from:1,as:1,but:1,so:1,not:1,no:1,do:1,does:1,did:1,will:1,would:1,can:1,could:1,should:1,have:1,has:1,had:1,am:1,me:1,him:1,us:1,them:1,very:1,more:1};
function diffScore(ref, userText){
var ws=String(ref).match(/[A-Za-z']+/g)||[], tot=0, hit=0;
ws.forEach(function(w){ var lw=w.toLowerCase(); if(STOP[lw]) return; tot++; if(wordHit(lw,userText)) hit++; });
return {hit:hit,tot:tot,pct:tot?Math.round(hit/tot*100):0};
}
function grammarHints(userText){
var s=String(userText||'').trim(); var out=[];
if(!s) return out;
if(/^[a-z]/.test(s)) out.push('句首第一个字母要大写');
if(/(^|\s)i(\s|[,']|$)/.test(s)) out.push('“我”写作 I，永远大写');
if(/\ba\s+[aeiouAEIOU]/.test(s)) out.push('a 后面跟元音开头单词，要用 an');
if(/\ban\s+[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/.test(s)) out.push('an 后面跟辅音开头单词，要用 a');
if(!/[.!?]$/.test(s)) out.push('句末别忘加标点（. ! ?）');
return out;
}
function allVocab(){ var a=[]; V.groups.forEach(function(g){ a=a.concat(g.items) }); return a; }
function findVocab(id){ var a=allVocab(); for(var i=0;i<a.length;i++) if(a[i].id===id) return a[i]; return null; }
function findPass(id){ for(var i=0;i<C.passages.length;i++) if(C.passages[i].id===id) return C.passages[i]; return null; }
function findTr(id){ for(var i=0;i<T.items.length;i++) if(T.items[i].id===id) return T.items[i]; return null; }
function totalBlanks(p){ return p.answers.length; }
function snippet(passage,n){
var i=passage.indexOf('{'+n+'}');
if(i<0) return '';
var s=passage.slice(Math.max(0,i-58),i).replace(/\{\d+\}/g,'____');
var e=passage.slice(i+('{'+n+'}').length,i+62).replace(/\{\d+\}/g,'____');
return (i>58?'…':'')+s+' ____ '+e+(i+62<passage.length?'…':'');
}
function syncTabs(){[].forEach.call($('tabs').children,function(c){c.classList.toggle('on',c.dataset.t===curTab)})}
document.addEventListener('click',function(e){
var b=e.target.closest('[data-say]');
if(b){ e.preventDefault(); speak(b.dataset.say); }
});
function bindTheme(){
var b=$('themeBtn'); if(!b) return;
b.onclick=function(e){ e.preventDefault(); curTheme=(curTheme==='dark'?'light':'dark'); save('theme',curTheme); applyTheme(curTheme); };
}
document.addEventListener('change',function(e){
var f=e.target; if(!f||f.id!=='impFile'||!f.files||!f.files[0]) return;
var r=new FileReader();
r.onload=function(){
try{
var j=JSON.parse(r.result);
if(!j||!j.data) throw new Error('bad file');
if(!window.confirm('导入会覆盖当前本机进度，确定吗？')) return;
Object.keys(j.data).forEach(function(k){ try{ localStorage.setItem(k,j.data[k]); }catch(e){} });
location.reload();
}catch(err){ alert('备份文件读不出来，请确认选的是导出的 .json 文件'); }
};
r.readAsText(f.files[0]);
});
function exportProgress(){
var dump={};
for(var i=0;i<localStorage.length;i++){
var k=localStorage.key(i);
if(k&&k.indexOf('eng-quiz:')===0){ dump[k]=localStorage.getItem(k); }
}
var blob=new Blob([JSON.stringify({app:'eng-quiz',v:1,time:new Date().toISOString(),data:dump},null,1)],{type:'application/json'});
var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='英语题库备份-'+todayStr()+'.json';
document.body.appendChild(a); a.click(); a.remove();
setTimeout(function(){ URL.revokeObjectURL(a.href); },3000);
}
function init(){
applyTheme(curTheme); bindTheme();
$('tabs').onclick=function(e){
var b=e.target.closest('.tab'); if(!b) return;
curTab=b.dataset.t; syncTabs(); render(); window.scrollTo(0,0);
};
$('chips').onclick=function(e){
var b=e.target.closest('.chip'); if(!b) return;
if(b.dataset.wm){ curWMode=b.dataset.wm; wQuiz={w:null,opts:[],ans:0,picked:-1}; render(); return; }
if(curTab==='cloze'){ curPass=b.dataset.p; }
else { curGroup=b.dataset.g; }
render();
};
var v=$('view');
function st(){return getState()}
function setSt(s){setState(s)}
v.onclick=function(e){
var t=e.target.closest('[data-check],[data-retry],[data-reveal],[data-self],[data-subcloze],[data-showans],[data-resetp],[data-rewrite],[data-rvchk],[data-rvrev],[data-rvself],[data-rvback],[data-export],[data-wrev],[data-wrate],[data-wopt],[data-wnext],[data-wdel]');
if(!t) return;
var s=st();
if(t.dataset.rewrite){
var rid=t.dataset.rewrite; if(s[rid]) s[rid].rv=false; setSt(s); render(); return;
}
if(t.dataset.check){
var id=t.dataset.check; var it=findVocab(id); if(!it) return;
var inp=v.querySelector('input[data-in="'+id+'"]');
var val=inp?inp.value:'';
var ok=sameAns(val,it.ans);
s[id]={s:ok?'ok':'no',txt:val}; setSt(s); markToday(id,ok); noteResult(id,ok); render(); return;
}
if(t.dataset.subcloze){
var p=findPass(t.dataset.subcloze); if(!p) return;
for(var n=1;n<=totalBlanks(p);n++){
var qid=p.id+'#'+n;
var inp=v.querySelector('input[data-blank="'+qid+'"]');
var val=inp?inp.value:'';
if(!norm(val)){ delete s[qid]; continue; }
var ok=sameAns(val,p.answers[n-1]);
s[qid]={s:ok?'ok':'no',txt:val}; markToday(qid,ok); noteResult(qid,ok);
}
setSt(s); render(); return;
}
if(t.dataset.resetp){
var pid=t.dataset.resetp;
Object.keys(s).forEach(function(k){ if(k.indexOf(pid+'#')===0) delete s[k] });
setSt(s); render(); return;
}
if(t.dataset.showans){
revealed['ans-'+t.dataset.showans]=!revealed['ans-'+t.dataset.showans]; render(); return;
}
if(t.dataset.reveal){
var tid=t.dataset.reveal; var it2=findTr(tid); if(!it2) return;
var ta=v.querySelector('textarea[data-tr="'+tid+'"]'); var val2=ta?ta.value:'';
s[tid]=s[tid]||{}; s[tid].txt=val2; s[tid].rv=true; setSt(s); render(); return;
}
if(t.dataset.self){
var id2=t.dataset.self; var r=s[id2]||{}; r.s=t.dataset.v; s[id2]=r; setSt(s); markToday(id2, t.dataset.v==='ok'); noteResult(id2, t.dataset.v==='ok'); render(); return;
}
if(t.dataset.retry){
var id3=t.dataset.retry;
if(s[id3]){ delete s[id3]; setSt(s); }
delete revealed['ans-'+id3];
render(); return;
}
if(t.dataset.chkTr){ render(); return; }
if(t.dataset.export){ exportProgress(); return; }
if(t.dataset.wrev){ wRev[t.dataset.wrev]=true; render(); return; }
if(t.dataset.wrate){
var cw=wNext(); if(!cw) return;
wsm2(cw.w, t.dataset.wrate==='ok'); delete wRev[cw.w]; render(); return;
}
if(t.dataset.wopt){
if(!wQuiz.w||wQuiz.picked>=0) return;
wQuiz.picked=+t.dataset.wopt;
var okw=(wQuiz.picked===wQuiz.ans);
wsm2(wQuiz.w.w, okw);
render(); return;
}
if(t.dataset.wnext){ wQuiz={w:null,opts:[],ans:0,picked:-1}; render(); return; }
if(t.dataset.wdel){
var ws0=getWsrs(); delete ws0[t.dataset.wdel]; saveWsrs(ws0); render(); return;
}
if(t.dataset.rvchk){
var rid2=t.dataset.rvchk; var val3='';
var inp3=v.querySelector('[data-rvin="'+rid2+'"]'); if(inp3) val3=inp3.value;
var right = false, ansTxt='';
if(rid2.indexOf('v')===0){ var vq=findVocab(rid2); if(!vq) return; right=sameAns(val3,vq.ans); ansTxt=vq.ans; }
else if(rid2.indexOf('#')>0){ var pp=findPass(rid2.split('#')[0]); var nn=+rid2.split('#')[1]; if(!pp) return; right=sameAns(val3,pp.answers[nn-1]); ansTxt=pp.answers[nn-1]; }
if(right){ s[rid2]={s:'ok',txt:val3}; noteResult(rid2,true); markToday(rid2,true); }
else { s[rid2]={s:'no',txt:val3}; noteResult(rid2,false); markToday(rid2,false); }
setSt(s); delete rvTxt[rid2]; render(); return;
}
if(t.dataset.rvrev){ var rvid=t.dataset.rvrev; rvRev[rvid]=true; render(); return; }
if(t.dataset.rvback){ var rvid2=t.dataset.rvback; delete rvRev[rvid2]; render(); return; }
if(t.dataset.rvself){
var rvid3=t.dataset.rvself; var v3=t.dataset.v;
var txt3=rvTxt[rvid3]||''; s[rvid3]={s:(v3==='ok'?'ok':'no'),txt:txt3};
noteResult(rvid3, v3==='ok'); markToday(rvid3, v3==='ok'); setSt(s); delete rvRev[rvid3]; delete rvTxt[rvid3]; render(); return;
}
};
v.oninput=function(e){
var el=e.target;
if(el.dataset.rvin){ rvTxt[el.dataset.rvin]=el.value; return; }
if(el.dataset.txt){
var s=st(); var id=el.dataset.txt; var r=s[id]||{};
r.txt=el.value; s[id]=r; setSt(s);
}
};
v.onkeydown=function(e){
if(e.key!=='Enter'||e.shiftKey) return;
var el=e.target;
if(el.tagName==='TEXTAREA'){ if(!(e.ctrlKey||e.metaKey)) return; }
if(el.dataset.in){ var b=v.querySelector('[data-check="'+el.dataset.in+'"]'); if(b){ e.preventDefault(); b.click(); } }
else if(el.dataset.blk){ var p=el.dataset.blk.split('#')[0]; var sb=v.querySelector('[data-subcloze="'+p+'"]'); if(sb){ e.preventDefault(); sb.click(); } }
else if(el.dataset.rvin){ var card=el.closest('.rvbox'); var rb=card&&card.querySelector('[data-rvchk],[data-rvrev]'); if(rb){ e.preventDefault(); rb.click(); } }
else if(el.dataset.tr){ var tb=v.querySelector('[data-reveal="'+el.dataset.tr+'"]'); if(tb){ e.preventDefault(); tb.click(); } }
};
render();
document.addEventListener('keydown',function(e){
if(curTab!=='words') return;
var tag=(e.target&&e.target.tagName)||'';
if(tag==='INPUT'||tag==='TEXTAREA') return;
if(e.code==='Space'){ e.preventDefault();
if(curWMode==='card'){ var cw=wNext(); if(!cw) return; if(!wRev[cw.w]){ wRev[cw.w]=true; render(); } }
else if(curWMode==='quiz'){ if(wQuiz.w&&wQuiz.picked>=0){ wQuiz={w:null,opts:[],ans:0,picked:-1}; render(); } }
} else if(e.key==='1'&&curWMode==='card'){ var c1=wNext(); if(c1&&wRev[c1.w]){ wsm2(c1.w,true); delete wRev[c1.w]; render(); } }
else if(e.key==='2'&&curWMode==='card'){ var c2=wNext(); if(c2&&wRev[c2.w]){ wsm2(c2.w,false); delete wRev[c2.w]; render(); } }
});
}
function render(){
var log=getLog(); var dq=dueList().length;
$('streak').innerHTML='🔥 连续打卡 <b>'+streakOf(log)+'</b> 天　·　今天已练 <b>'+dayCount(log[todayStr()])+'</b> 题'+(dq?'　·　📅 今日待复习 <b>'+dq+'</b> 道（去错题本）':'');
if(curTab==='vocab') renderVocab();
else if(curTab==='cloze') renderCloze();
else if(curTab==='translate') renderTranslate();
else if(curTab==='words') renderWords();
else if(curTab==='wrong') renderWrong();
else renderLog();
}
function renderVocab(){
var s=getState(); var all=allVocab();
var done=0,ok=0; all.forEach(function(q){ if(s[q.id]&&s[q.id].s){done++; if(s[q.id].s==='ok') ok++} });
$('stats').innerHTML='<span class="stat">共 <b>'+all.length+'</b> 题</span><span class="stat">已做 <b>'+done+'</b></span><span class="stat">正确 <b>'+ok+'</b></span><span class="stat">正确率 <b>'+(done?Math.round(ok/done*100):0)+'%</b></span>';
$('chips').style.display='flex';
$('chips').innerHTML=V.groups.map(function(g){return '<button class="chip'+(g.id===curGroup?' on':'')+'" data-g="'+g.id+'">'+esc(g.title)+'</button>'}).join('');
var g=null; V.groups.forEach(function(x){ if(x.id===curGroup) g=x });
if(!g){ $('view').innerHTML='<div class="card">题库还没同步。</div>'; return; }
var h='<div class="banner"><b>选词填空</b>：每空填一个单词的适当形式（名词单复数、动词时态、形容词别写错）。填完点“检查”，答对自动进打卡，答错自动进错题本。</div>';
if(g.id==='g2') h+='<div class="lead"><b>开篇例句</b>　His success with the project will take his career to new heights.<br>译文：他在这个项目上的成功把他的事业推向了新的高度。　重点短语：take … to new heights 把……推向新的高度</div>';
g.items.forEach(function(q){
var r=s[q.id]||{};
var cls=''; if(r.s) cls=r.s;
var sentence=esc(q.en).replace(/______/g,'<span class="blank"></span>');
h+='<div class="card">';
h+='<div class="qhead"><span class="badge">'+TYPE_NAME.vocab+'</span><span class="tag">第 '+q.no+' 题</span>'+(q.note?'<span class="tag">原稿有改动</span>':'')+'<span class="src">'+esc(g.title)+'</span></div>';
h+='<div class="qtext" style="font-weight:500">'+sentence+'</div>';
h+='<div class="exp">译文：'+esc(q.zh)+'</div>';
if(r.s){
h+='<div class="row"><input class="qin '+cls+'" data-in="'+q.id+'" value="'+esc(r.txt||'')+'" disabled>';
h+='</div>';
h+='<div class="exp">'+(r.s==='ok'?'<span class="ok">✅ 答对了</span>':'<span class="no">❌ 没写对</span>')+'　正确答案：<span class="zw">'+esc(q.ans)+'</span>'+spk(q.ans)+'　<span>'+esc(q.pos)+'</span></div>';
if(q.note) h+='<div class="exp">※ '+esc(q.note)+'</div>';
h+='<div class="row"><button class="btn" data-retry="'+q.id+'">重做</button><button class="btn" data-say="'+esc(q.en.replace(/______/g,q.ans))+'">🔊 读句子</button></div>';
} else {
h+='<div class="row"><input class="qin" data-in="'+q.id+'" placeholder="填单词（注意词形）" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn solid" data-check="'+q.id+'">检查</button></div>';
}
h+='</div>';
});
$('view').innerHTML=h;
}
function renderCloze(){
var s=getState(); var total=C.passages.length*10;
var done=0,ok=0; Object.keys(s).forEach(function(k){ if(k.indexOf('c')===0&&k.indexOf('#')>0&&s[k]&&s[k].s){done++; if(s[k].s==='ok') ok++} });
$('stats').innerHTML='<span class="stat">共 <b>'+C.passages.length+'</b> 篇 · <b>'+total+'</b> 空</span><span class="stat">已做 <b>'+done+'</b> 空</span><span class="stat">正确 <b>'+ok+'</b></span><span class="stat">正确率 <b>'+(done?Math.round(ok/done*100):0)+'%</b></span>';
$('chips').style.display='flex';
$('chips').innerHTML=C.passages.map(function(p){return '<button class="chip'+(p.id===curPass?' on':'')+'" data-p="'+p.id+'">'+esc(p.tag)+' · '+esc(p.title)+'</button>'}).join('');
var p=findPass(curPass); if(!p){ $('view').innerHTML='<div class="card">题库还没同步。</div>'; return; }
var n=p.answers.length, checked=0, right=0;
for(var i=1;i<=n;i++){ var r=s[p.id+'#'+i]; if(r&&r.s){checked++; if(r.s==='ok') right++;} }
var h='<div class="banner"><b>完型填空</b>：直接在原文的 10 个空里写单词（注意单复数、时态），空着不填的空不会算错；点“提交检查”看对了几空，没把握可以点“显示答案与译文”。</div>';
h+='<div class="card">';
h+='<div class="qhead"><span class="badge">'+esc(p.tag)+'</span><span class="badge">完型填空 · 10 空</span><span class="tag">'+esc(p.topic)+'</span><span class="src">'+esc(p.src)+'</span></div>';
h+='<div class="qtext" style="font-size:16px">'+esc(p.title)+'</div>';
if(checked) h+='<div class="exp">已检查：填了 <b>'+checked+'</b> 空，对 <b>'+right+'</b> 空'+(right===n&&checked===n?'　<span class="ok">全对，太棒了！</span>':'')+'</div>';
h+='<div class="passage" id="passage"></div>';
h+='<div class="row"><button class="btn solid" data-subcloze="'+p.id+'">提交检查</button><button class="btn" data-resetp="'+p.id+'">清空重做</button><button class="btn" data-showans="'+p.id+'">'+(revealed['ans-'+p.id]?'收起答案与译文':'显示答案与译文')+'</button></div>';
if(revealed['ans-'+p.id]){
h+='<div class="ansbox">';
h+='<b>原文（红色为答案）</b>';
var hi=esc(p.passage);
for(var k=n;k>=1;k--){ var w=p.answers[k-1]; hi=hi.replace('{'+k+'}','<span class="zw">'+esc(w)+'</span>'); }
h+='<div class="qtext" style="font-weight:400;line-height:1.95;margin:6px 0">'+hi+'</div>';
if(p.note&&p.note.length) p.note.forEach(function(x){ h+='<div class="exp">'+esc(x)+'</div>' });
h+='<details class="ansd" open><summary>答案与释义</summary><table><tr><th>空</th><th>答案</th>'+(p.bank?'<th>词库选项</th>':'')+'<th>释义</th></tr>';
for(var j=0;j<n;j++){
h+='<tr><td>'+(j+1)+'</td><td class="zw">'+esc(p.answers[j])+spk(p.answers[j])+'</td>'+(p.bank?'<td>'+esc(p.bank[j])+'</td>':'')+'<td>'+esc(p.meanings[j])+'</td></tr>';
}
h+='</table></details>';
h+='<details class="ansd"><summary>整体译文</summary><div class="kv" style="line-height:1.9">'+esc(p.translation)+'</div></details>';
h+='<details class="ansd"><summary>逐句对照与重点词句（'+p.sentences.length+' 句）</summary>';
p.sentences.forEach(function(x){
h+='<div class="sent"><div class="e">['+(x.n<10?'0':'')+x.n+'] '+esc(x.en)+'</div><div class="z">译　'+esc(x.zh)+'</div><div class="w">词句　'+x.words.map(esc).join('　·　')+'</div></div>';
});
h+='</details>';
h+='</div>';
}
h+='</div>';
$('view').innerHTML=h;
var box=$('passage'); var parts=p.passage.split(/(\{\d+\})/g);
parts.forEach(function(seg){
var m=seg.match(/^\{(\d+)\}$/);
if(m){
var bi=+m[1], qid=p.id+'#'+bi, r=s[qid]||{};
var inp=document.createElement('input');
inp.className='blk'+(r.s?' '+r.s:'');
inp.dataset.blank=qid; inp.dataset.blk=qid;
inp.value=r.txt||'';
inp.placeholder=String(bi);
inp.autocomplete='off'; inp.autocapitalize='off'; inp.spellcheck=false;
if(r.s) inp.disabled=true;
box.appendChild(inp);
} else if(seg){ box.appendChild(document.createTextNode(seg)); }
});
}
function missing(ref,user){
var rw=ref.toLowerCase().match(/[a-z']+/g)||[]; var ut=(user||'').toLowerCase(); var uw=ut.match(/[a-z']+/g)||[]; var set={}; uw.forEach(function(w){set[w]=1});
var out=[];
rw.forEach(function(w){
if(w.length<2) return;
if(out.indexOf(w)>=0) return;
if(set[w]) return;
if(set[w+'s']||set[w+'es']||(w.slice(-1)==='s'&&set[w.slice(0,-1)])) return;
if(ut.indexOf(w)>=0) return;
out.push(w);
});
return out;
}
function renderTranslate(){
var s=getState(); var items=T.items;
var done=0,ok=0; items.forEach(function(q){ if(s[q.id]&&s[q.id].s){done++; if(s[q.id].s==='ok') ok++} });
$('chips').style.display='none';
$('stats').innerHTML='<span class="stat">共 <b>'+items.length+'</b> 句</span><span class="stat">已做 <b>'+done+'</b></span><span class="stat">会 <b>'+ok+'</b></span>';
var h='<div class="banner"><b>汉译英</b>：先自己把中文翻译成英文（括号里是原题给的提示词，尽量用上），写完点“对答案”对照译文；系统会先帮你标出参考译文里你可能漏掉/写错的词，再自己评 ✅/❌。</div>';
items.forEach(function(q){
var r=s[q.id]||{};
h+='<div class="card">';
h+='<div class="qhead"><span class="badge">汉译英</span><span class="tag">第 '+q.no+' 句</span><span class="tag">'+esc(q.hint)+'</span></div>';
h+='<div class="qtext" style="font-size:16.5px">'+esc(q.zh)+'</div>';
if(!r.rv){
h+='<div class="row" style="display:block"><textarea class="ta" data-tr="'+q.id+'" data-txt="'+q.id+'" placeholder="写下你的英文译文…">'+esc(r.txt||'')+'</textarea></div>';
h+='<div class="row"><button class="btn solid" data-reveal="'+q.id+'">对答案</button></div>';
} else {
h+='<div class="ansbox">';
h+='<div><b>参考译文：</b><span style="color:var(--main);font-weight:600">'+esc(q.en)+'</span>'+spk(q.en)+'</div>';
if(r.txt){
var sc=diffScore(q.en,r.txt);
h+='<div class="exp">逐词对比（<span class="ok">绿色=你写到了</span>，<span class="miss">红色=漏掉/写错</span>）：<div style="margin-top:3px;line-height:1.9">'+diffHtml(q.en,r.txt)+'</div></div>';
h+='<div class="exp">实词覆盖率 <b>'+sc.pct+'%</b>（'+sc.hit+'/'+sc.tot+' 个实词）　你写的：'+esc(r.txt)+'</div>';
var gh=grammarHints(r.txt);
if(gh.length) h+='<div class="gtip">✏️ 语法小提醒：'+esc(gh.join('；'))+'</div>';
} else {
h+='<div class="exp">这次没写内容，直接看了答案。</div>';
}
h+='<div class="exp">关键词：'+esc(q.keys)+'</div>';
if(!r.s){
h+='<div class="row"><span style="font-size:13px;color:var(--mut)">对照完，自己评：</span><button class="btn okb" data-self="'+q.id+'" data-v="ok">✅ 我会</button><button class="btn nob" data-self="'+q.id+'" data-v="no">❌ 不会（进错题本）</button><button class="btn" data-rewrite="'+q.id+'">返回重写</button></div>';
} else {
h+='<div class="row">'+(r.s==='ok'?'<span class="ok">已自评：✅ 会</span>':'<span class="no">已自评：❌ 不会</span>')+'<button class="btn" data-retry="'+q.id+'">重做</button></div>';
}
h+='</div>';
}
h+='</div>';
});
if(T.phrases&&T.phrases.length){
h+='<div class="card"><b>重点短语与句型</b><table><tr><th>短语 / 句型</th><th>释义</th><th>例句</th></tr>';
T.phrases.forEach(function(x){ h+='<tr><td>'+esc(x.a)+'</td><td>'+esc(x.b)+'</td><td>'+esc(x.c)+'</td></tr>' });
h+='</table></div>';
}
$('view').innerHTML=h;
}
var curWMode='card', wRev={}, wQuiz={w:null,opts:[],ans:0,picked:-1};
var wLoaded=!!(W.list&&W.list.length), wLoading=false, wFailed=false;
function normCet(list){
var out=[];
list.forEach(function(x){
var w=x['单词'];
if(!w||!/^[A-Za-z][A-Za-z'\-]*$/.test(w)) return;
if(x['CEFR等级']==='A1'||x['CEFR等级']==='A2') return;
out.push({w:w,p:x['英式音标']||'',m:(x['释义']||'').trim(),e:(x['例句']||'').trim(),ec:(x['例句翻译']||'').trim(),c:x['CEFR等级']||'',six:x['六级']?1:0});
});
return out;
}
function loadWords(cb){
if(wLoaded){ cb(true); return; }
if(wLoading) return;
wLoading=true; wFailed=false;
fetch('https://fastly.jsdelivr.net/gh/exam-data/CETVocabulary@main/cet_full_list.json')
.then(function(r){ return r.json(); })
.then(function(d){
var arr=d['四六级词汇词频排序表']||[];
W={source:'exam-data/CETVocabulary',list:normCet(arr)};
window.QUIZ_WORDS=W; wLoaded=W.list.length>0; wLoading=false;
cb(wLoaded);
})
.catch(function(){ wLoading=false; wFailed=true; cb(false); });
}
function getWsrs(){ return store('wsrs',{}); }
function saveWsrs(s){ save('wsrs',s); }
function wsm2(word,good){
var s=getWsrs(); var e=s[word]||{ef:2.5,reps:0,iv:0,due:todayStr()};
var q=good?4:2;
e.ef=Math.max(1.3, +(e.ef+(0.1-(5-q)*(0.08+(5-q)*0.02))).toFixed(3));
if(!good){ e.reps=0; e.iv=0; e.due=todayStr(); }
else { e.reps=(e.reps||0)+1; e.iv=e.reps===1?1:(e.reps===2?6:Math.round((e.iv||1)*e.ef)); e.due=addDays(todayStr(),e.iv); }
e.last=todayStr(); s[word]=e; saveWsrs(s); markToday('w_'+word, good);
}
function findWord(w){ var L=W.list||[]; for(var i=0;i<L.length;i++) if(L[i].w===w) return L[i]; return null; }
function wNext(){
var s=getWsrs(), t=todayStr(), L=W.list||[];
var due=null;
L.forEach(function(x){ var e=s[x.w]; if(e&&e.due<=t&&e.last!==t){ if(!due||e.due<due.d) due={x:x,d:e.due}; } });
if(due) return due.x;
for(var i=0;i<L.length;i++){ if(!s[L[i].w]) return L[i]; }
var best=null;
L.forEach(function(x){ var e=s[x.w]; if(e&&(!best||e.due<best.d)) best={x:x,d:e.due}; });
return best?best.x:null;
}
function buildQuiz(){
var L=W.list||[]; var s=getWsrs(); var t=todayStr();
var pool=L.filter(function(x){ var e=s[x.w]; return e&&(e.due<=t||e.reps<3); });
if(!pool.length) pool=L.slice(0,300);
var pick=pool[Math.floor(Math.random()*pool.length)];
var opts=[pick.m]; var guard=0;
while(opts.length<4&&guard++<120){
var other=L[Math.floor(Math.random()*L.length)];
if(other.w!==pick.w&&other.m&&opts.indexOf(other.m)<0&&other.m!==pick.m) opts.push(other.m);
}
for(var i=opts.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var tmp=opts[i]; opts[i]=opts[j]; opts[j]=tmp; }
wQuiz={w:pick, opts:opts, ans:opts.indexOf(pick.m), picked:-1};
}
function renderWords(){
if(!wLoaded){
$('stats').innerHTML='<span class="stat">词库加载中…</span>';
$('chips').style.display='none';
$('view').innerHTML='<div class="card">正在从 GitHub（exam-data/CETVocabulary，走 jsDelivr CDN）加载四级词库…'+(wFailed?'<div class="exp">加载失败：检查一下网络后刷新页面；本地版 D:\\英语题库 里有离线词库。</div>':'')+'</div>';
loadWords(function(ok){ if(curTab==='words') render(); });
return;
}
var L=W.list||[]; var s=getWsrs(); var t=todayStr();
var learned=0,known=0,newb=0,todayN=0;
Object.keys(s).forEach(function(w){ var e=s[w]; learned++; if(e.reps>=3) known++; if(e.reps===0) newb++; if(e.last===t) todayN++; });
$('stats').innerHTML='<span class="stat">词库 <b>'+L.length+'</b> 词</span><span class="stat">学过 <b>'+learned+'</b></span><span class="stat">已掌握 <b>'+known+'</b></span><span class="stat">生词本 <b>'+newb+'</b></span><span class="stat">今日 <b>'+todayN+'</b>/20</span>';
$('chips').style.display='flex';
$('chips').innerHTML=[['card','🎴 翻卡背词'],['quiz','✅ 四选一测验'],['list','📕 生词本（'+newb+'）']].map(function(a){return '<button class="chip'+(curWMode===a[0]?' on':'')+'" data-wm="'+a[0]+'">'+a[1]+'</button>'}).join('');
var h='<div class="banner"><b>四级词库</b>：来自 GitHub 开源词表 exam-data/CETVocabulary（四六级大纲词表，按真题词频排序，已去掉初中基础词）。点 🔊 听读音，空格键快进。</div>';
if(!L.length){ $('view').innerHTML=h+'<div class="card">词库没加载出来。</div>'; return; }
if(curWMode==='card'){
var cw=wNext();
if(!cw){ $('view').innerHTML=h+'<div class="card">词库刷完了，厉害！</div>'; return; }
var e=s[cw.w]||{}; var rk=0; for(var i=0;i<L.length;i++){ if(L[i].w===cw.w){ rk=i+1; break; } }
h+='<div class="card"><div class="qhead"><span class="badge">四级词库</span><span class="tag">词频第 '+rk+' 位</span>'+(cw.six?'<span class="tag">六级</span>':'')+(cw.c?'<span class="tag">CEFR '+esc(cw.c)+'</span>':'')+(e.reps?'<span class="tag">已复习 '+(e.reps)+' 次</span>':'<span class="tag">新词</span>')+'</div>';
h+='<div style="font-size:30px;font-weight:700;letter-spacing:.5px;margin:6px 0 2px">'+esc(cw.w)+spk(cw.w)+'</div>';
h+='<div class="exp" style="font-size:14px">'+esc(cw.p||'')+'</div>';
if(!wRev[cw.w]){
h+='<div class="row"><button class="btn solid" data-wrev="'+esc(cw.w)+'">看释义（空格键）</button></div>';
} else {
h+='<div class="ansbox"><div class="qtext" style="font-size:16px;color:var(--main)">'+esc(cw.m)+'</div>';
if(cw.e) h+='<div class="ansent"><b>'+esc(cw.e)+'</b>'+spk(cw.e)+'<br><span style="font-size:12.5px">'+esc(cw.ec||'')+'</span></div>';
h+='<div class="row"><button class="btn okb" data-wrate="ok">✅ 认识（1）</button><button class="btn nob" data-wrate="no">❌ 不认识（2）</button></div></div>';
}
h+='</div>';
} else if(curWMode==='quiz'){
if(!wQuiz.w) buildQuiz();
var q=wQuiz;
h+='<div class="card"><div class="qhead"><span class="badge">四选一测验</span><span class="tag">选正确释义</span></div>';
h+='<div style="font-size:30px;font-weight:700;margin:6px 0 2px">'+esc(q.w.w)+spk(q.w.w)+'</div>';
h+='<div class="exp">'+esc(q.w.p||'')+'</div>';
q.opts.forEach(function(o,i){
var cls='';
if(q.picked>=0){ if(i===q.ans) cls=' okb'; else if(i===q.picked) cls=' nob'; }
h+='<div class="row"><button class="btn'+cls+'" data-wopt="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button></div>';
});
if(q.picked>=0){
var okq=q.picked===q.ans;
h+='<div class="exp">'+(okq?'<span class="ok">✅ 答对了</span>':'<span class="no">❌ 没答对</span>')+'　正确答案：'+esc(q.w.m)+'</div>';
if(q.w.e) h+='<div class="ansent">'+esc(q.w.e)+'<br><span style="font-size:12.5px">'+esc(q.w.ec||'')+'</span></div>';
h+='<div class="row"><button class="btn solid" data-wnext="1">下一题（空格键）</button></div>';
}
h+='</div>';
} else {
var ws=Object.keys(s).filter(function(w){ return s[w].reps===0; });
if(!ws.length) h+='<div class="card">生词本是空的。翻卡或测验里点了“不认识/答错”的词会进这里。</div>';
else {
h+='<div class="card"><table><tr><th>单词</th><th>释义</th><th>下次复习</th><th></th></tr>';
ws.forEach(function(w){ var x=findWord(w); if(!x) return;
h+='<tr><td><b>'+esc(w)+'</b>'+spk(w)+'<div style="font-size:11.5px;color:var(--mut)">'+esc(x.p||'')+'</div></td><td>'+esc(x.m)+'</td><td>'+esc(s[w].due)+'</td><td><button class="btn" data-wdel="'+esc(w)+'">移出</button></td></tr>';
});
h+='</table></div>';
}
}
$('view').innerHTML=h;
}
function reviewCard(id,e){
var h='';
if(id.indexOf('v')===0){
var q=findVocab(id); if(!q) return '';
h+='<div class="card"><div class="qhead"><span class="badge">选词填空</span><span class="tag">第 '+q.no+' 题</span><span class="tag">已复习 '+(e.reps||0)+' 次</span><span class="src">'+dueLabel(e)+'</span></div>';
h+='<div class="qtext" style="font-weight:500">'+esc(q.en).replace(/______/g,'<span class="blank"></span>')+'</div>';
h+='<div class="exp">译文：'+esc(q.zh)+'</div>';
h+='<div class="rvbox"><div class="row"><input class="qin" data-rvin="'+id+'" value="'+esc(rvTxt[id]||'')+'" placeholder="凭记忆再写一次" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn solid" data-rvchk="'+id+'">检查</button></div></div>';
h+='</div>'; return h;
}
if(id.indexOf('#')>0){
var p=findPass(id.split('#')[0]); var n=+id.split('#')[1]; if(!p) return '';
h+='<div class="card"><div class="qhead"><span class="badge">完型填空</span><span class="tag">'+esc(p.tag)+' · '+esc(p.title)+'</span><span class="tag">第 '+n+' 空</span><span class="src">'+dueLabel(e)+'</span></div>';
h+='<div class="ansent">'+esc(snippet(p.passage,n))+'</div>';
h+='<div class="rvbox"><div class="row"><input class="qin" data-rvin="'+id+'" value="'+esc(rvTxt[id]||'')+'" placeholder="填这个词" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn solid" data-rvchk="'+id+'">检查</button></div></div>';
h+='</div>'; return h;
}
if(id.indexOf('t')===0){
var q2=findTr(id); if(!q2) return '';
h+='<div class="card"><div class="qhead"><span class="badge">汉译英</span><span class="tag">第 '+q2.no+' 句</span><span class="tag">'+esc(q2.hint)+'</span><span class="src">'+dueLabel(e)+'</span></div>';
h+='<div class="qtext" style="font-size:16px">'+esc(q2.zh)+'</div>';
if(!rvRev[id]){
h+='<div class="rvbox"><textarea class="ta" data-rvin="'+id+'" placeholder="再翻一次…">'+esc(rvTxt[id]||'')+'</textarea><div class="row"><button class="btn solid" data-rvrev="'+id+'">对答案</button></div></div>';
} else {
h+='<div class="rvbox"><div><b>参考译文：</b><span style="color:var(--main);font-weight:600">'+esc(q2.en)+'</span>'+spk(q2.en)+'</div>';
if(rvTxt[id]){
var sc2=diffScore(q2.en,rvTxt[id]);
h+='<div class="exp">逐词对比：<div style="margin-top:3px;line-height:1.9">'+diffHtml(q2.en,rvTxt[id])+'</div></div>';
h+='<div class="exp">实词覆盖率 <b>'+sc2.pct+'%</b>（'+sc2.hit+'/'+sc2.tot+'）　你写的：'+esc(rvTxt[id])+'</div>';
}
h+='<div class="row"><button class="btn okb" data-rvself="'+id+'" data-v="ok">✅ 记得</button><button class="btn nob" data-rvself="'+id+'" data-v="no">❌ 忘了（回错题本）</button><button class="btn" data-rvback="'+id+'">返回重写</button></div></div>';
}
h+='</div>'; return h;
}
return '';
}
function renderWrong(){
var s=getState(); var srs=getSrs(); var due=dueList();
var top='';
if(due.length){
top+='<div class="card" style="border-color:#f0d28b"><b>📅 今日待复习（'+due.length+' 道 · 间隔重复排期）</b><div class="exp">按 SM-2 遗忘曲线排的复习：答对下次隔得更久（1 天 → 6 天 → 越来越久），答错就回到错题本重新排队。</div>';
due.forEach(function(id){ top+=reviewCard(id, srs[id]); });
top+='</div>';
}
var h='',cnt=0;
Object.keys(s).forEach(function(id){
if(!s[id]||s[id].s!=='no') return;
if(id.indexOf('v')===0){
var q=findVocab(id); if(!q) return; cnt++;
h+='<div class="card"><div class="qhead"><span class="badge">选词填空</span><span class="tag">第 '+q.no+' 题</span></div>';
h+='<div class="qtext" style="font-weight:500">'+esc(q.en).replace(/______/g,'<span class="blank"></span>')+'</div>';
h+='<div class="exp">译文：'+esc(q.zh)+'</div>';
h+='<div class="exp">你写的：<span class="no">'+esc(s[id].txt||'（空）')+'</span>　正确答案：<span class="ok">'+esc(q.ans)+'</span>'+spk(q.ans)+'　'+esc(q.pos)+'</div>';
if(q.note) h+='<div class="exp">※ '+esc(q.note)+'</div>';
h+='<div class="row"><button class="btn" data-retry="'+id+'">重做 / 移出错题本</button></div></div>';
} else if(id.indexOf('#')>0){
var p=findPass(id.split('#')[0]); var n=+id.split('#')[1]; if(!p) return; cnt++;
h+='<div class="card"><div class="qhead"><span class="badge">完型填空</span><span class="tag">'+esc(p.tag)+' · '+esc(p.title)+'</span><span class="tag">第 '+n+' 空</span></div>';
h+='<div class="ansent">'+esc(snippet(p.passage,n))+'</div>';
h+='<div class="exp">你写的：<span class="no">'+esc(s[id].txt||'（空）')+'</span>　正确答案：<span class="ok">'+esc(p.answers[n-1])+'</span>'+spk(p.answers[n-1])+'　'+esc(p.meanings[n-1])+'</div>';
h+='<div class="row"><button class="btn" data-retry="'+id+'">重做 / 移出错题本</button></div></div>';
} else if(id.indexOf('t')===0){
var q2=findTr(id); if(!q2) return; cnt++;
h+='<div class="card"><div class="qhead"><span class="badge">汉译英</span><span class="tag">第 '+q2.no+' 句</span><span class="tag">'+esc(q2.hint)+'</span></div>';
h+='<div class="qtext" style="font-size:16px">'+esc(q2.zh)+'</div>';
if(s[id].txt) h+='<div class="exp">你写的：'+esc(s[id].txt)+'</div>';
h+='<div class="exp">参考译文：<span class="ok">'+esc(q2.en)+'</span>'+spk(q2.en)+'</div>';
h+='<div class="exp">关键词：'+esc(q2.keys)+'</div>';
h+='<div class="row"><button class="btn" data-retry="'+id+'">重做 / 移出错题本</button></div></div>';
}
});
$('stats').innerHTML='<span class="stat">错题 <b>'+cnt+'</b> 道</span><span class="stat">今日待复习 <b>'+due.length+'</b> 道</span><span class="stat">复习库共 <b>'+Object.keys(srs).length+'</b> 道</span>';
$('chips').style.display='none';
$('view').innerHTML='<div class="banner">答错或自评“不会”的题会自动进这里，共 <b>'+cnt+'</b> 道；重做对了会进“间隔复习库”，按 1 天 → 6 天 → … 到期再来提醒你复习。</div>'+top+(h||(top?'':'<div class="card">错题本是空的，继续保持！</div>'));
}
function renderLog(){
var log=getLog(); $('chips').style.display='none';
var streak=streakOf(log), best=computeBest(log);
var days=Object.keys(log).filter(function(k){return dayCount(log[k])>0}).length;
var totalQ=0,totalOk=0;
Object.keys(log).forEach(function(k){ totalQ+=dayCount(log[k]); totalOk+=Object.keys(log[k].ok||{}).length; });
$('stats').innerHTML='<span class="stat">🔥 连续打卡 <b>'+streak+'</b> 天</span><span class="stat">最长连续 <b>'+best+'</b> 天</span><span class="stat">累计打卡 <b>'+days+'</b> 天</span><span class="stat">累计练题 <b>'+totalQ+'</b></span>';
var today=todayStr();
var h='<div class="banner">在【词汇】【完型填空】里点过“检查/提交”或给【汉译英】评过一次 ✅/❌，就算打卡一天。每天来刷几题，连续打卡越久越不容易忘～</div>';
h+='<div class="card"><b>最近 14 天</b><div class="heat">';
for(var i=13;i>=0;i--){
var ds=addDays(today,-i); var n=dayCount(log[ds]);
var lv=n===0?0:(n<5?1:(n<12?2:3));
h+='<div class="hcol'+(ds===today?' now':'')+'" title="'+ds+' 练了 '+n+' 题"><div class="hcell lv'+lv+'">'+(n||'')+'</div><div class="hdate">'+ds.slice(8)+'</div></div>';
}
h+='</div><div class="legend"><span><i class="dot lv0"></i>没练</span><span><i class="dot lv1"></i>1~4 题</span><span><i class="dot lv2"></i>5~11 题</span><span><i class="dot lv3"></i>12 题以上</span></div></div>';
var ks=Object.keys(log).filter(function(k){return dayCount(log[k])>0}).sort().reverse();
h+='<div class="card"><b>全部打卡记录</b>';
if(!ks.length) h+='<div class="exp">还没有记录，去刷题就开始打卡啦。</div>';
else {
h+='<table><tr><th>日期</th><th>练了</th><th>答对</th><th>正确率</th></tr>';
ks.forEach(function(k){ var n=dayCount(log[k]), o=Object.keys(log[k].ok||{}).length; h+='<tr><td>'+k+'</td><td>'+n+' 题</td><td>'+o+' 题</td><td>'+(n?Math.round(o/n*100):0)+'%</td></tr>'; });
h+='</table>';
}
h+='</div>';
var srs=getSrs(); var ids=Object.keys(srs).filter(function(id){return srs[id]});
ids.sort(function(a,b){ return srs[a].due<srs[b].due?-1:(srs[a].due>srs[b].due?1:0) });
h+='<div class="card"><b>📅 间隔重复复习计划（SM-2）</b>';
if(!ids.length) h+='<div class="exp">还没有排期：答错的题会进错题本；在错题本里重做对了，就会按 1 天 → 6 天 → 越来越久的节奏排下次复习，到日子会提醒你。</div>';
else {
h+='<table><tr><th>题目</th><th>题目类型</th><th>复习次数</th><th>下次复习</th></tr>';
ids.slice(0,30).forEach(function(id){
var label='', type='';
if(id.indexOf('v')===0){ var q=findVocab(id); label='选词填空 · 第 '+q.no+' 题'; type='选词'; }
else if(id.indexOf('#')>0){ var p=findPass(id.split('#')[0]); var n=+id.split('#')[1]; label=p.tag+' · 第 '+n+' 空'; type='完型'; }
else if(id.indexOf('t')===0){ var q2=findTr(id); label='汉译英 · 第 '+q2.no+' 句'; type='翻译'; }
var e=srs[id];
h+='<tr><td>'+esc(label)+'</td><td>'+type+'</td><td>'+(e.reps||0)+' 次</td><td>'+(e.due<=today?'<span class="no">今天该复习</span>':esc(e.due))+'</td></tr>';
});
h+='</table>';
}
h+='</div>';
h+='<div class="card"><b>💾 进度备份（换设备/换浏览器用）</b><div class="exp">进度默认只存在本机浏览器里。可以把进度导出成一份 .json 备份，到手机或另一台电脑上导入接着刷。</div><div class="row"><button class="btn solid" data-export="1">导出进度备份</button><label class="btn" style="cursor:pointer">导入备份<input type="file" id="impFile" accept=".json,application/json" style="display:none"></label></div></div>';
$('view').innerHTML=h;
}
init();
})();
