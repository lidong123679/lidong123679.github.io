/* 期末复习模块：复习计划 / 模拟考试（定时+评分）/ 考前速记
   只用用户提供的资料：词汇选词填空 44 题、完型填空 3 篇 30 空、汉译英 8 句 */
(function(){
var $=function(id){return document.getElementById(id)};
var V=window.QUIZ_VOCAB||{groups:[]};
var C=window.QUIZ_CLOZE||{passages:[]};
var T=window.QUIZ_TRANSLATE||{items:[],phrases:[],fixes:[]};
var DUR=40; // 模拟卷限时（分钟）
var PTS={v:3,c:3,t:20};
var active=false, xsub='plan', cur=null, tick=null;

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pad(n){return (n<10?'0':'')+n}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parseDay(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2])}
function addDays(str,n){var d=parseDay(str);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function daysBetween(a,b){return Math.round((parseDay(b)-parseDay(a))/86400000)}
function fmtSec(sec){sec=Math.max(0,Math.round(sec));return pad(Math.floor(sec/60))+':'+pad(sec%60)}
function store(k,d){try{var v=localStorage.getItem('eng-quiz:'+k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function save(k,v){try{localStorage.setItem('eng-quiz:'+k,JSON.stringify(v))}catch(e){}}
function pct(a,b){return b?Math.round(a/b*100):0}

function norm(s){
return String(s==null?'':s).toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ')
.replace(/^[\s.,;:!?"']+|[\s.,;:!?"']+$/g,'').trim();
}
function sameAns(a,b){ return norm(a).replace(/\s+/g,'') !== '' && norm(a).replace(/\s+/g,'')===norm(b).replace(/\s+/g,''); }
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
var STOP={a:1,an:1,the:1,to:1,of:1,in:1,on:1,and:1,or:1,is:1,are:1,was:1,were:1,be:1,been:1,i:1,you:1,he:1,she:1,it:1,we:1,they:1,my:1,your:1,his:1,her:1,its:1,our:1,their:1,this:1,that:1,these:1,those:1,for:1,with:1,at:1,by:1,from:1,as:1,but:1,so:1,not:1,no:1,do:1,does:1,did:1,will:1,would:1,can:1,could:1,should:1,have:1,has:1,had:1,am:1,me:1,him:1,us:1,them:1,very:1,more:1};
function diffScore(ref, userText){
var ws=String(ref).match(/[A-Za-z']+/g)||[], tot=0, hit=0;
ws.forEach(function(w){ var lw=w.toLowerCase(); if(STOP[lw]) return; tot++; if(wordHit(lw,userText)) hit++; });
return {hit:hit,tot:tot,pct:tot?Math.round(hit/tot*100):0};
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
function snippet(passage,n){
var i=passage.indexOf('{'+n+'}'); if(i<0) return '';
var s=passage.slice(Math.max(0,i-58),i).replace(/\{\d+\}/g,'____');
var e=passage.slice(i+('{'+n+'}').length,i+62).replace(/\{\d+\}/g,'____');
return (i>58?'…':'')+s+' ____ '+e+(i+62<passage.length?'…':'');
}
function allVocab(){ var a=[]; V.groups.forEach(function(g){ a=a.concat(g.items) }); return a; }
function findVocab(id){ var a=allVocab(); for(var i=0;i<a.length;i++) if(a[i].id===id) return a[i]; return null; }
function findPass(id){ for(var i=0;i<C.passages.length;i++) if(C.passages[i].id===id) return C.passages[i]; return null; }
function findTr(id){ for(var i=0;i<T.items.length;i++) if(T.items[i].id===id) return T.items[i]; return null; }
function getState(){ return store('state',{}) }
function getLog(){ return store('log',{}) }
function getSrs(){ return store('srs',{}) }

function mastery(){
var s=getState(); var all=allVocab(); var vt=all.length, vo=0;
all.forEach(function(q){ if(s[q.id]&&s[q.id].s==='ok') vo++; });
var ct=0, co=0;
C.passages.forEach(function(p){ p.answers.forEach(function(a,i){ ct++; var r=s[p.id+'#'+(i+1)]; if(r&&r.s==='ok') co++; }); });
var tt=T.items.length, to=0;
T.items.forEach(function(q){ if(s[q.id]&&s[q.id].s==='ok') to++; });
return {v:{t:vt,ok:vo}, c:{t:ct,ok:co}, tr:{t:tt,ok:to}};
}
function todayByType(){
var log=getLog(); var e=log[todayStr()]||{}; var ids=Object.keys(e.ids||{}); var r={v:0,c:0,tr:0};
ids.forEach(function(k){
if(k.charAt(0)==='x') k=k.slice(1);
if(k.charAt(0)==='v') r.v++;
else if(k.indexOf('#')>0) r.c++;
else if(k.charAt(0)==='t') r.tr++;
});
return r;
}

function sm2e(e,good){
var q=good?4:2, t=todayStr();
e.ef=Math.max(1.3, +(e.ef+(0.1-(5-q)*(0.08+(5-q)*0.02))).toFixed(3));
if(!good){ e.reps=0; e.iv=0; e.lapses=(e.lapses||0)+1; e.due=t; }
else { e.reps=(e.reps||0)+1; e.iv=e.reps===1?1:(e.reps===2?6:Math.round((e.iv||1)*e.ef)); e.due=addDays(t,e.iv); }
e.last=t;
}
function gradeSrs(srs,id,ok){
var e=srs[id], t=todayStr();
if(!ok){ if(!e) srs[id]={ef:2.5,reps:0,iv:0,lapses:1,due:t,last:t}; else sm2e(e,false); }
else if(e){ sm2e(e,true); }
}

function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function newPaper(){
return {
v:shuffle(allVocab().map(function(x){return x.id})).slice(0,10),
c:shuffle(C.passages.map(function(x){return x.id}))[0],
t:shuffle(T.items.map(function(x){return x.id})).slice(0,2)
};
}
function startExam(){
var now=Date.now();
cur={paper:newPaper(), ans:{}, start:now, dl:now+DUR*60000, sub:false};
save('examcur',cur);
xsub='mock'; renderExam(); window.scrollTo(0,0);
}

function submitExam(auto){
if(!cur||cur.sub) return;
var p=cur.paper, ans=cur.ans||{};
var s=getState(), srs=getSrs(), log=getLog(), t=todayStr();
var le=log[t]||{ids:{},ok:{}};
var rv=0, rc=0, rt=0, items=[];
p.v.forEach(function(id){
var q=findVocab(id); if(!q) return;
var txt=String(ans[id]||'').trim(); var ok=sameAns(txt,q.ans); if(ok) rv+=PTS.v;
s[id]={s:ok?'ok':'no',txt:txt}; gradeSrs(srs,id,ok);
le.ids['x'+id]=1; if(ok) le.ok['x'+id]=1; else delete le.ok['x'+id];
items.push({type:'v',id:id,q:q,txt:txt,ok:ok,pts:ok?PTS.v:0});
});
var pp=findPass(p.c);
if(pp){ pp.answers.forEach(function(a,i){
var qid=pp.id+'#'+(i+1);
var txt=String(ans[qid]||'').trim(); var ok=sameAns(txt,a); if(ok) rc+=PTS.c;
s[qid]={s:ok?'ok':'no',txt:txt}; gradeSrs(srs,qid,ok);
le.ids['x'+qid]=1; if(ok) le.ok['x'+qid]=1; else delete le.ok['x'+qid];
items.push({type:'c',id:qid,q:pp,n:i+1,txt:txt,ok:ok,pts:ok?PTS.c:0,ans:a,mean:pp.meanings[i]});
}); }
p.t.forEach(function(id){
var q=findTr(id); if(!q) return;
var txt=String(ans[id]||'').trim(); var sc=diffScore(q.en,txt); var pts=Math.round(sc.pct/100*PTS.t); var ok=pts>=Math.round(PTS.t*0.6);
rt+=pts;
s[id]={s:ok?'ok':'no',txt:txt}; gradeSrs(srs,id,ok);
le.ids['x'+id]=1; if(ok) le.ok['x'+id]=1; else delete le.ok['x'+id];
items.push({type:'t',id:id,q:q,txt:txt,ok:ok,pts:pts,sc:sc});
});
log[t]=le; save('log',log); save('state',s); save('srs',srs);
var total=rv+rc+rt;
var sec=Math.round((Math.min(Date.now(),cur.dl)-cur.start)/1000);
cur.sub=true; cur.res={v:rv,c:rc,t:rt,total:total,sec:sec,items:items,auto:!!auto};
save('examcur',cur);
var list=store('exams',[]);
list.unshift({d:todayStr(),total:total,v:rv,c:rc,t:rt,sec:sec});
save('exams',list.slice(0,20));
xsub='mock';
renderExam();
window.scrollTo(0,0);
}

function pill(k,label){ return '<button class="xp'+(xsub===k?' on':'')+'" data-xsub="'+k+'">'+label+'</button>'; }

function renderExam(){
if(!active) return;
[].forEach.call($('tabs').children, function(c){ c.classList.toggle('on', c.dataset.t==='exam'); });
$('chips').style.display='none';
var m=mastery(), exams=store('exams',[]);
var saved=store('examdate',''), ed=saved||addDays(todayStr(),14);
var dl=daysBetween(todayStr(), ed);
$('stats').innerHTML='<span class="stat">📅 '+(dl>0?('距期末 <b>'+dl+'</b> 天'):(dl===0?'<b>今天考试</b>':'日期已过'))+'</span>'
+'<span class="stat">词汇掌握 <b>'+pct(m.v.ok,m.v.t)+'%</b></span>'
+'<span class="stat">完型 <b>'+pct(m.c.ok,m.c.t)+'%</b></span>'
+'<span class="stat">翻译 <b>'+pct(m.tr.ok,m.tr.t)+'%</b></span>'
+(exams.length?'<span class="stat">最近模考 <b>'+exams[0].total+'</b> 分</span>':'');
var h='<div class="xpills">'+pill('plan','🎯 复习计划')+pill('mock','📝 模拟考试')+pill('cheat','📖 考前速记')+'</div>';
if(xsub==='plan') h+=renderPlan();
else if(xsub==='cheat') h+=renderCheat();
else h+= cur ? (cur.sub ? renderReport() : renderPaper()) : renderIntro();
$('view').innerHTML=h;
updateTimer();
}

function renderPlan(){
var m=mastery(), t=todayStr();
var saved=store('examdate',''); var ed=saved||addDays(t,14);
var days=daysBetween(t,ed); var dn=days>0?days:1;
var tv=todayByType();
var rem={v:m.v.t-m.v.ok, c:m.c.t-m.c.ok, tr:m.tr.t-m.tr.ok};
function goal(r){ return Math.max(1, Math.ceil(r/dn)); }
var gv=goal(rem.v), gc=goal(rem.c), gt=goal(rem.tr);
var h='';
h+='<div class="card"><div class="xcount-top">';
if(days>0) h+='<div><span class="xcount-n">'+days+'</span><span class="xcount-u">天后期末英语考试</span></div>';
else if(days===0) h+='<div><span class="xcount-n">今天</span><span class="xcount-u">就是考试日，把下面的错题速记过一遍！</span></div>';
else h+='<div><span class="xcount-u">考试日期（'+esc(ed)+'）已经过了，在右边改成新的日期</span></div>';
h+='<label class="xdatel">考试日期 <input type="date" id="xdate" value="'+esc(ed)+'"></label></div>';
h+='<div class="exp">'+(saved?'':'还没设考试日期，先按 14 天后估算；在上面选好真实日期，每天的任务量会自动跟着变。')+'</div></div>';

h+='<div class="card"><b>📌 今日任务</b><div class="exp">按“还没掌握的题 ÷ 剩下的天数”自动算出来的，做完打勾，想多刷不限。</div>';
var rows=[['vocab','词汇选词填空',tv.v,gv,rem.v],['cloze','完型填空（空数）',tv.c,gc,rem.c],['translate','汉译英（句数）',tv.tr,gt,rem.tr]];
rows.forEach(function(a){
var p=Math.min(100,Math.round(a[2]/a[3]*100));
h+='<div class="xtask"><div class="xtask-top"><span>'+(a[2]>=a[3]?'✅ ':'')+'<b>'+a[1]+'</b>　今日 <b>'+a[2]+'</b> / 目标 '+a[3]+'　<span class="exp">还剩 '+a[4]+' 道没掌握</span></span><button class="btn" data-xgo="'+a[0]+'">去刷</button></div><div class="xbar"><i style="width:'+p+'%"></i></div></div>';
});
h+='</div>';

h+='<div class="card"><b>📊 掌握情况</b>';
[['词汇（44 题）',m.v,'vocab'],['完型（30 空）',m.c,'cloze'],['翻译（8 句）',m.tr,'translate']].forEach(function(a){
var p=pct(a[1].ok,a[1].t);
h+='<div class="xtask"><div class="xtask-top"><span><b>'+a[0]+'</b>　已掌握 <b>'+a[1].ok+'</b> / '+a[1].t+'（'+p+'%）</span><button class="btn" data-xgo="'+a[2]+'">去刷</button></div><div class="xbar"><i style="width:'+p+'%"></i></div></div>';
});
h+='</div>';

var arr=[['词汇',m.v],['完型',m.c],['翻译',m.tr]].map(function(a){ return {n:a[0], p:pct(a[1].ok,a[1].t)}; });
arr.sort(function(a,b){ return a.p-b.p });
if(arr[0].p>=90) h+='<div class="banner">🎉 三部分掌握度都在 90% 以上了：每天保持一套模拟卷 + 翻一遍考前速记就行。</div>';
else h+='<div class="banner">🎯 现在最薄弱的是 <b>'+arr[0].n+'（'+arr[0].p+'%）</b>，今天优先补它，再拿一套模拟卷检验。</div>';

var ex=store('exams',[]);
if(ex.length){
var best=Math.max.apply(null, ex.map(function(e){return e.total}));
h+='<div class="card"><b>🧾 最近模考</b><table><tr><th>日期</th><th>总分</th><th>词汇</th><th>完型</th><th>翻译</th><th>用时</th></tr>';
ex.slice(0,5).forEach(function(e){ h+='<tr><td>'+esc(e.d)+'</td><td><b>'+e.total+'</b></td><td>'+e.v+'/30</td><td>'+e.c+'/30</td><td>'+e.t+'/40</td><td>'+fmtSec(e.sec)+'</td></tr>'; });
h+='</table><div class="exp">最好成绩 '+best+' 分</div></div>';
}
h+='<div class="row"><button class="btn solid" data-xsub="mock">📝 去做一套模拟卷</button><button class="btn" data-xsub="cheat">📖 考前速记</button></div>';
return h;
}

function renderIntro(){
return '<div class="card"><b>📝 期末模拟卷</b>'
+'<div class="exp">只用你发我的资料组卷，题型顺序和你给的一样：词汇选词填空 → 完型填空 → 汉译英。</div>'
+'<ul class="xlist">'
+'<li>一、选词填空 10 题（44 题里随机抽）× 3 分 = 30 分</li>'
+'<li>二、完型填空 1 篇 10 空（3 篇里随机抽一篇）× 3 分 = 30 分</li>'
+'<li>三、汉译英 2 句（8 句里随机抽）× 20 分 = 40 分（按实词覆盖率估分，60% 及以上算达标）</li>'
+'<li>限时 '+DUR+' 分钟，时间到自动交卷；交卷后分数、逐题解析立刻出来，错题自动进错题本、排好 SM-2 复习。</li>'
+'</ul>'
+'<div class="row"><button class="btn solid" data-xstart="1">开始模拟考试（限时 '+DUR+' 分钟）</button></div></div>';
}

function renderPaper(){
var p=cur.paper, ans=cur.ans||{};
var left=Math.max(0,Math.round((cur.dl-Date.now())/1000));
var h='';
h+='<div class="card xtbar"><span>⏱ 剩余 <b id="xtimer">'+fmtSec(left)+'</b></span><span class="exp">满分 100 · 词汇 30 + 完型 30 + 翻译 40 · 到点自动交卷</span></div>';
h+='<div class="card"><b>答题卡</b><div class="xsheet">';
var idx=1;
p.v.forEach(function(id){ h+='<span class="xcell'+(ans[id]?' done':'')+'" data-xc="'+esc(id)+'">'+(idx++)+'</span>'; });
h+='<span class="xsep"></span>';
for(var n=1;n<=10;n++){ var qid=p.c+'#'+n; h+='<span class="xcell'+(ans[qid]?' done':'')+'" data-xc="'+esc(qid)+'">'+n+'</span>'; }
h+='<span class="xsep"></span>';
for(var j=0;j<p.t.length;j++){ h+='<span class="xcell'+(ans[p.t[j]]?' done':'')+'" data-xc="'+esc(p.t[j])+'">译'+(j+1)+'</span>'; }
h+='</div><div class="exp">蓝框=已经写了，空格=还没写。写完点最下面的“交卷”。</div></div>';

h+='<div class="card"><div class="qhead"><span class="badge">一、选词填空</span><span class="tag">10 题 · 每题 3 分</span></div><div class="exp">每空填一个单词的适当形式（名词单复数、动词时态、形容词别写错）。</div>';
p.v.forEach(function(id,i){
var q=findVocab(id); if(!q) return;
h+='<div class="xq"><div class="xq-t"><span class="xno">'+(i+1)+'.</span> '+esc(q.en)+'</div><input class="qin xin" data-xv="'+esc(id)+'" value="'+esc(ans[id]||'')+'" placeholder="填单词" autocomplete="off" autocapitalize="off" spellcheck="false"></div>';
});
h+='</div>';

var pp=findPass(p.c);
if(pp){
var txt=esc(pp.passage).replace(/\{(\d+)\}/g,'<span class="xblank">($1)</span>');
h+='<div class="card"><div class="qhead"><span class="badge">二、完型填空</span><span class="tag">'+esc(pp.tag)+' · '+esc(pp.title)+'</span><span class="tag">10 空 · 每空 3 分</span></div>';
h+='<div class="passage">'+txt+'</div><div class="xgrid">';
for(var n2=1;n2<=10;n2++){
var qid2=pp.id+'#'+n2;
h+='<label class="xgitem"><span class="xno">('+n2+')</span><input class="qin xin" data-xv="'+esc(qid2)+'" value="'+esc(ans[qid2]||'')+'" placeholder="第 '+n2+' 空" autocomplete="off" autocapitalize="off" spellcheck="false"></label>';
}
h+='</div></div>';
}

h+='<div class="card"><div class="qhead"><span class="badge">三、汉译英</span><span class="tag">2 句 · 每句 20 分</span></div>';
p.t.forEach(function(id,i){
var q=findTr(id); if(!q) return;
h+='<div class="xq"><div class="xq-t"><span class="xno">'+(i+1)+'.</span> '+esc(q.zh)+' <span class="tag">'+esc(q.hint)+'</span></div><textarea class="ta" data-xv="'+esc(id)+'" placeholder="写下英文译文（尽量用上提示词）…">'+esc(ans[id]||'')+'</textarea></div>';
});
h+='</div>';
h+='<div class="row"><button class="btn solid" data-xsubmit="1">交卷并看成绩</button><button class="btn" data-xgive="1">放弃本套</button></div>';
return h;
}

function renderReport(){
var r=cur.res||{}, items=r.items||[];
var right=items.filter(function(x){return x.ok}).length;
var h='<div class="card xscore">';
h+='<div><span class="xscore-n">'+r.total+'</span><span class="xscore-d"> / 100 分</span></div>';
h+='<div class="exp">用时 '+fmtSec(r.sec)+(r.auto?'　·　⏰ 时间到，已自动交卷':'　·　✔ 已交卷')+'</div>';
h+='<div class="xparts"><div class="xpart"><span>词汇</span><b>'+r.v+'/30</b></div><div class="xpart"><span>完型</span><b>'+r.c+'/30</b></div><div class="xpart"><span>翻译</span><b>'+r.t+'/40</b></div></div>';
h+='<div class="exp">共 '+items.length+' 题，做对/达标 '+right+' 题；错题已经自动放进错题本，并按 SM-2 排好复习时间。</div>';
h+='<div class="row"><button class="btn solid" data-xagain="1">🔄 再来一套</button><button class="btn" data-xwrong="1">📕 去错题本</button><button class="btn" data-xsub="plan">🎯 回复习计划</button></div></div>';

h+='<div class="card"><b>逐题解析</b>';
items.forEach(function(x){
if(x.type==='v'){
var q=x.q;
var sent=esc(q.en).replace(/______/g,'<b class="zw">'+esc(q.ans)+'</b>');
h+='<div class="xres"><div>'+(x.ok?'<span class="ok">✓ 对</span>':'<span class="no">✗ 错</span>')+'　<b>第 '+q.no+' 题</b>　你写：'+(x.txt?'<span'+(x.ok?'':' class="no"')+'>'+esc(x.txt)+'</span>':'<span class="no">（空）</span>')+'　正确：<span class="zw">'+esc(q.ans)+'</span></div>';
h+='<div class="xres-q">'+sent+'</div><div class="exp">译文：'+esc(q.zh)+'　·　'+esc(q.pos)+'</div></div>';
} else if(x.type==='c'){
var pp=x.q;
h+='<div class="xres"><div>'+(x.ok?'<span class="ok">✓ 对</span>':'<span class="no">✗ 错</span>')+'　<b>'+esc(pp.tag)+' 第 '+x.n+' 空</b>　你写：'+(x.txt?'<span'+(x.ok?'':' class="no"')+'>'+esc(x.txt)+'</span>':'<span class="no">（空）</span>')+'　正确：<span class="zw">'+esc(x.ans)+'</span>（'+esc(x.mean)+'）</div>';
h+='<div class="exp">'+esc(snippet(pp.passage,x.n))+'</div></div>';
} else if(x.type==='t'){
var q2=x.q;
h+='<div class="xres"><div>'+(x.ok?'<span class="ok">✓ 达标</span>':'<span class="no">✗ 没达标</span>')+'　<b>第 '+q2.no+' 句</b>　得分 '+x.pts+'/20　实词覆盖率 '+x.sc.pct+'%（'+x.sc.hit+'/'+x.sc.tot+'）</div>';
h+='<div class="xres-q">'+esc(q2.zh)+' <span class="tag">'+esc(q2.hint)+'</span></div>';
h+='<div class="exp">你写：'+(x.txt?esc(x.txt):'（空）')+'</div>';
h+='<div class="exp">参考译文：'+esc(q2.en)+'</div>';
if(x.txt) h+='<div class="exp">逐词对比（绿=写到了，红=漏了/写错）：<div style="line-height:1.9">'+diffHtml(q2.en,x.txt)+'</div></div>';
h+='</div>';
}
});
h+='</div>';
return h;
}

function renderCheat(){
var s=getState();
var wv=[], wc=[], wt=[];
allVocab().forEach(function(q){ if(s[q.id]&&s[q.id].s==='no') wv.push(q); });
C.passages.forEach(function(p){ p.answers.forEach(function(a,i){ var r=s[p.id+'#'+(i+1)]; if(r&&r.s==='no') wc.push({p:p,n:i+1,a:a,m:p.meanings[i]}); }); });
T.items.forEach(function(q){ if(s[q.id]&&s[q.id].s==='no') wt.push(q); });
var h='<div class="banner">考前最后 1 小时看这一页：错题速记 + 重点短语 + 原稿易错点 + 语法盯防清单。</div>';
h+='<div class="card"><b>🔁 我的错题速记</b>';
if(!wv.length&&!wc.length&&!wt.length) h+='<div class="exp">现在还没有错题（答对或自评“会”的题会自动移出错题本）。先做一套模拟卷查漏吧。</div>';
if(wv.length){
h+='<div class="xsec">选词填空错题（'+wv.length+' 题）</div><table><tr><th>题</th><th>答案</th><th>译文 / 词性</th></tr>';
wv.forEach(function(q){ h+='<tr><td>第'+q.no+'题</td><td class="zw">'+esc(q.ans)+'</td><td>'+esc(q.zh)+'<div class="exp">'+esc(q.pos)+'</div></td></tr>'; });
h+='</table>';
}
if(wc.length){
h+='<div class="xsec">完型填空错题（'+wc.length+' 空）</div><table><tr><th>空</th><th>答案</th><th>句摘 / 释义</th></tr>';
wc.forEach(function(x){ h+='<tr><td>'+esc(x.p.tag)+' ('+x.n+')</td><td class="zw">'+esc(x.a)+'</td><td>'+esc(snippet(x.p.passage,x.n))+'<div class="exp">'+esc(x.m)+'</div></td></tr>'; });
h+='</table>';
}
if(wt.length){
h+='<div class="xsec">汉译英错题（'+wt.length+' 句）</div>';
wt.forEach(function(q){ h+='<div class="xq"><div class="xq-t"><span class="xno">'+q.no+'.</span> '+esc(q.zh)+' <span class="tag">'+esc(q.hint)+'</span></div><div><b>'+esc(q.en)+'</b></div><div class="exp">关键词：'+esc(q.keys)+'</div></div>'; });
}
h+='</div>';
if(T.phrases&&T.phrases.length){
h+='<div class="card"><b>💡 重点短语与句型（'+T.phrases.length+' 条）</b><table><tr><th>短语 / 句型</th><th>释义</th><th>例句</th></tr>';
T.phrases.forEach(function(x){ h+='<tr><td>'+esc(x.a)+'</td><td>'+esc(x.b)+'</td><td>'+esc(x.c)+'</td></tr>'; });
h+='</table></div>';
}
if(T.fixes&&T.fixes.length){
h+='<div class="card"><b>✍️ 翻译原稿易错点（批改记录）</b><table><tr><th>句</th><th>问题</th><th>正确写法</th></tr>';
T.fixes.forEach(function(x){ h+='<tr><td>'+esc(x.a)+'</td><td>'+esc(x.b)+'</td><td>'+esc(x.c)+'</td></tr>'; });
h+='</table></div>';
}
h+='<div class="card"><b>⚠️ 语法盯防清单（写翻译/作文逐条对照）</b><ul class="xlist">'
+'<li>主谓一致：主语是单数第三人称，动词记得加 s/es</li>'
+'<li>每句必须有谓语动词，别漏 be / 助动词</li>'
+'<li>will / can / should 后面用动词原形</li>'
+'<li>被动语态：be + 过去分词，别漏 be</li>'
+'<li>冠词 a / an / the 别漏；元音开头单词前用 an</li>'
+'<li>we / us / our、I / me / my 别混</li>'
+'<li>比较级：短词加 -er，长词用 more + 原形，别写 more bigger</li>'
+'<li>拼写：companies / according / instructions 这类易拼错词</li>'
+'<li>句首字母大写、句末别忘标点</li>'
+'</ul></div>';
h+='<div class="card"><b>📝 翻译 '+T.items.length+' 句参考译文</b><table><tr><th>中文</th><th>英文</th></tr>';
T.items.forEach(function(q){ h+='<tr><td>'+esc(q.zh)+'</td><td>'+esc(q.en)+'</td></tr>'; });
h+='</table></div>';
return h;
}

function updateTimer(){
var el=$('xtimer'); if(!el||!cur||cur.sub) return;
el.textContent=fmtSec(Math.max(0,Math.round((cur.dl-Date.now())/1000)));
}

function onClick(e){
if(!active) return;
var t=e.target.closest('[data-xsub],[data-xstart],[data-xsubmit],[data-xgive],[data-xagain],[data-xwrong],[data-xgo]');
if(!t) return;
if(t.dataset.xsub){ xsub=t.dataset.xsub; renderExam(); window.scrollTo(0,0); return; }
if(t.dataset.xstart){ if(cur && !cur.sub && !window.confirm('上一套还没交卷，重新开一套会丢掉它的作答，确定吗？')) return; startExam(); return; }
if(t.dataset.xgive){ if(window.confirm('放弃本套？已经写的内容不会记成绩。')){ cur=null; save('examcur',null); renderExam(); } return; }
if(t.dataset.xsubmit){ if(!window.confirm('确定交卷？交卷后不能再改。')) return; submitExam(false); return; }
if(t.dataset.xagain){ startExam(); return; }
if(t.dataset.xwrong){ var wb=document.querySelector('.tab[data-t="wrong"]'); if(wb){ active=false; wb.click(); window.scrollTo(0,0); } return; }
if(t.dataset.xgo){ var gb=document.querySelector('.tab[data-t="'+t.dataset.xgo+'"]'); if(gb){ active=false; gb.click(); window.scrollTo(0,0); } return; }
}

function onInput(e){
if(!active) return;
var el=e.target; var k=el && el.dataset ? el.dataset.xv : null;
if(!k||!cur||cur.sub) return;
cur.ans=cur.ans||{}; cur.ans[k]=el.value;
save('examcur',cur);
var cell=document.querySelector('.xcell[data-xc="'+k.replace(/"/g,'')+'"]');
if(cell) cell.classList.toggle('done', !!el.value.trim());
}

function onChange(e){
var el=e.target;
if(el && el.id==='xdate' && el.value){ save('examdate', el.value); renderExam(); }
}

function mount(){
var tabs=$('tabs');
var tb=document.createElement('button');
tb.className='tab'; tb.dataset.t='exam'; tb.textContent='🎯 期末复习';
tabs.insertBefore(tb, tabs.firstChild);
tb.addEventListener('click', function(e){ e.stopPropagation(); e.preventDefault(); active=true; renderExam(); window.scrollTo(0,0); });
tabs.addEventListener('click', function(e){ var b=e.target.closest('.tab'); if(b && b.dataset.t!=='exam') active=false; });
$('view').addEventListener('click', onClick);
$('view').addEventListener('input', onInput);
$('view').addEventListener('change', onChange);
document.addEventListener('keydown', function(e){
if(!active) return;
var tag=(e.target&&e.target.tagName)||'';
if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return;
if(e.code==='Space'||e.key==='1'||e.key==='2') e.stopPropagation();
}, true);
cur=store('examcur', null);
if(cur && (cur.sub||!cur.paper)) { if(cur.sub&&!cur.paper) cur=null; }
xsub=(cur && !cur.sub) ? 'mock' : 'plan';
if(!tick) tick=setInterval(function(){
if(cur && !cur.sub){
var left=Math.round((cur.dl-Date.now())/1000);
if(left<=0) submitExam(true); else updateTimer();
}
},1000);
active=true; renderExam();
}
mount();
})();