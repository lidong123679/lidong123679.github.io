/* 15 选 10 词库增强：不改原 exam.js，只给完型填空（练习页 + 模拟卷）加 15 个选项。
   题库：10 个答案词 + 5 个干扰项；每个词只能用一次。 */
(function(){
var C=window.QUIZ_CLOZE; if(!C||!C.passages) return;
var BANKS={
  c1:["reflection","devices","lowest","number","widely","complex","websites","attention","negative","digital","citizen","positive","themes","improve","book"],
  c2:["platform","competitors","traffic","costs","advantage","networking","attractive","research","profit","customers","sales","advertising","asset","opportunity","awareness"],
  c3:["murmur","nervous","soak","though","friendly","littered","respect","redden","ignore","astonished","musters","silently","resemble","rumple","find"]
};
var NOTES={
  c2:"15 选 10：10 个是答案词，5 个是干扰项（costs 成本、platform 平台、networking 社交网络、sales 销售额、profit 利润），每个选项只能用一次。"
};
function L(i){ return String.fromCharCode(65+i); }
function norm(s){ return String(s==null?'':s).trim().toLowerCase().replace(/\s+/g,' '); }
C.passages.forEach(function(p){
  var b=BANKS[p.id]; if(!b) return;
  for(var i=0;i<p.answers.length;i++){ if(b.indexOf(p.answers[i])<0) return; }
  p.options=b;
  p.key=p.answers.map(function(a){ return b.indexOf(a); });
  p.bank=p.key.map(function(k){ return L(k); });
  if(NOTES[p.id]) p.note=[NOTES[p.id]];
});
function findPass(id){ for(var i=0;i<C.passages.length;i++) if(C.passages[i].id===id) return C.passages[i]; return null; }
function getState(){ try{ return JSON.parse(localStorage.getItem('eng-quiz:state')||'{}') }catch(e){ return {} } }
function setState(s){ try{ localStorage.setItem('eng-quiz:state', JSON.stringify(s)) }catch(e){} }
var sel=null; // {pid, idx} 已点选待填的词

function usedWords(pid, scope){
  var p=findPass(pid), used={};
  if(!p) return used;
  for(var n=1;n<=p.answers.length;n++){
    var qid=pid+'#'+n;
    var inp=scope.querySelector('input[data-blank="'+qid+'"],input[data-xv="'+qid+'"]');
    var v=inp?inp.value:(getState()[qid]||{}).txt;
    if(v) used[norm(v)]=1;
  }
  return used;
}
function refreshBank(bank, scope){
  var pid=bank.dataset.pid; var used=usedWords(pid, scope);
  var chips=bank.querySelectorAll('.x15opt');
  [].forEach.call(chips, function(c){
    var w=c.dataset.word;
    var isUsed=!!used[norm(w)];
    c.disabled=isUsed;
    c.classList.toggle('used', isUsed);
    c.classList.toggle('sel', !!(sel&&sel.pid===pid&&sel.idx===+c.dataset.opt));
  });
}
function makeBank(pid, mode, scope){
  var p=findPass(pid); var bank=document.createElement('div');
  bank.className='wbank'; bank.dataset.pid=pid; bank.dataset.mode=mode;
  var head=document.createElement('div'); head.className='wbhead';
  head.innerHTML='<b>词库 · 15 选 10</b><span class="exp">每个词只能用一次（5 个干扰项用不上）；先点词，再点空，点已填的空可取消</span>';
  bank.appendChild(head);
  var opts=document.createElement('div'); opts.className='wopts';
  p.options.forEach(function(w, i){
    var c=document.createElement('button');
    c.type='button'; c.className='x15opt wopt'; c.dataset.opt=i; c.dataset.word=w;
    c.textContent=L(i)+'. '+w;
    opts.appendChild(c);
  });
  bank.appendChild(opts);
  refreshBank(bank, scope);
  return bank;
}
function makeBlankBtn(inp, mode){
  var qid = mode==='cloze' ? inp.dataset.blank : inp.dataset.xv;
  inp.style.display='none';
  var btn=document.createElement('button');
  btn.type='button';
  btn.className='blkbtn x15blk'+(inp.value?' filled':'')+(inp.classList.contains('ok')?' ok':'')+(inp.classList.contains('no')?' no':'');
  btn.dataset.qid=qid; btn.dataset.mode=mode;
  btn.textContent=inp.value || qid.split('#')[1];
  if(inp.disabled) btn.disabled=true;
  inp.parentNode.insertBefore(btn, inp.nextSibling);
  return btn;
}
function enhanceCloze(){
  var boxes=document.querySelectorAll('.passage[id^="passage-"]');
  if(!boxes.length) return;
  var view=document.getElementById('view');
  var banner=view.querySelector('.banner');
  if(banner && !banner.dataset.x15){
    banner.dataset.x15='1';
    banner.innerHTML='<b>完型填空（15 选 10）</b>：从每篇下面的 15 个词里选 10 个填进原文的 10 个空，每个词只能用一次（有 5 个干扰项用不上）。先点词库里的词，再点文章里的空；点已填的空可取消。做完点“提交检查”。3 篇都汇总在这一页。';
  }
  [].forEach.call(boxes, function(box){
    if(box.dataset.x15) return;
    var first=box.querySelector('input[data-blank]');
    if(!first) return;
    var pid=first.dataset.blank.split('#')[0]; var p=findPass(pid);
    if(!p||!p.options) return;
    box.dataset.x15='1';
    var bank=makeBank(pid, 'cloze', view);
    box.parentNode.insertBefore(bank, box);
    [].forEach.call(box.querySelectorAll('input[data-blank]'), function(inp){ makeBlankBtn(inp, 'cloze'); });
  });
}
function enhanceExam(){
  var grid=document.querySelector('.xgrid');
  if(!grid || grid.dataset.x15) return;
  var first=grid.querySelector('input[data-xv]');
  if(!first || first.dataset.xv.indexOf('#')<0) return;
  var pid=first.dataset.xv.split('#')[0]; var p=findPass(pid);
  if(!p||!p.options) return;
  grid.dataset.x15='1';
  var view=document.getElementById('view');
  var bank=makeBank(pid, 'exam', view);
  grid.parentNode.insertBefore(bank, grid);
  [].forEach.call(grid.querySelectorAll('input[data-xv]'), function(inp){
    var old=inp.parentNode.querySelector('.xno');
    var btn=makeBlankBtn(inp, 'exam');
    if(old){ old.style.display='none'; btn.textContent='('+inp.dataset.xv.split('#')[1]+') '+(inp.value||'选词'); inp.parentNode.insertBefore(old, inp); }
  });
}
function enhance(){
  enhanceCloze(); enhanceExam();
  var view=document.getElementById('view');
  if(view && view.innerHTML.indexOf('3 篇里随机抽一篇')>=0){
    view.innerHTML=view.innerHTML.replace('3 篇里随机抽一篇','3 篇随机抽 1 篇（15 选 10 词库）');
  }
}
document.addEventListener('click', function(e){
  var el=e.target;
  if(!el||!el.closest) return;
  var chip=el.closest('.x15opt');
  if(chip){
    e.preventDefault(); e.stopPropagation();
    if(chip.disabled) return;
    var bank=chip.closest('.wbank'); var pid=bank.dataset.pid; var idx=+chip.dataset.opt;
    sel=(sel&&sel.pid===pid&&sel.idx===idx)?null:{pid:pid, idx:idx};
    var scope=document.getElementById('view');
    refreshBank(bank, scope);
    return;
  }
  var blk=el.closest('.x15blk');
  if(blk){
    e.preventDefault(); e.stopPropagation();
    if(blk.disabled) return;
    var qid=blk.dataset.qid, mode=blk.dataset.mode, bpid=qid.split('#')[0];
    var p=findPass(bpid); if(!p||!p.options) return;
    var view=document.getElementById('view');
    var bank=view.querySelector('.wbank[data-pid="'+bpid+'"]');
    if(mode==='cloze'){
      var st=getState(); var r=st[qid]||{};
      if(r.s) return;
      if(r.txt){ delete st[qid]; setState(st); var inpC=view.querySelector('input[data-blank="'+qid+'"]'); if(inpC) inpC.value=''; blk.textContent=qid.split('#')[1]; blk.classList.remove('filled'); }
      else {
        if(!sel||sel.pid!==bpid) return;
        var w=p.options[sel.idx]; if(w==null) return;
        st[qid]={txt:w}; setState(st); sel=null;
        var inp=view.querySelector('input[data-blank="'+qid+'"]'); if(inp) inp.value=w;
        blk.textContent=w; blk.classList.add('filled');
      }
    } else {
      var inp2=view.querySelector('input[data-xv="'+qid+'"]'); if(!inp2) return;
      if(inp2.value){
        inp2.value='';
        inp2.dispatchEvent(new Event('input',{bubbles:true}));
        blk.textContent='('+qid.split('#')[1]+') 选词'; blk.classList.remove('filled');
      } else {
        if(!sel||sel.pid!==bpid) return;
        var w2=p.options[sel.idx]; if(w2==null) return;
        inp2.value=w2;
        inp2.dispatchEvent(new Event('input',{bubbles:true}));
        sel=null;
        blk.textContent='('+qid.split('#')[1]+') '+w2; blk.classList.add('filled');
      }
    }
    if(bank) refreshBank(bank, view);
    return;
  }
}, true);
var viewEl=document.getElementById('view');
if(viewEl){
  var mo=new MutationObserver(function(){ enhance(); });
  mo.observe(viewEl, {childList:true});
}
enhance();
})();
