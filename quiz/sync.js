/* 错题即时同步：答题后立刻更新「错题本」角标；跨标签页/多窗口自动同步；停在错题本时自动刷新列表 */
(function(){
  function S(){ try{ return JSON.parse(localStorage.getItem('eng-quiz:state')||'{}') }catch(e){ return {} } }
  function wrongCount(){ var s=S(), n=0; Object.keys(s).forEach(function(k){ if(s[k]&&s[k].s==='no') n++; }); return n; }
  function activeTab(){ var b=document.querySelector('#tabs .tab.on'); return b?b.dataset.t:''; }
  function badge(){
    var b=document.querySelector('#tabs .tab[data-t="wrong"]');
    if(!b) return;
    var n=wrongCount();
    var sp=b.querySelector('.wcount');
    if(!sp){ sp=document.createElement('span'); sp.className='wcount'; b.appendChild(sp); }
    sp.textContent=n?String(n):'';
    b.title=n?('错题本：共 '+n+' 道错题（实时同步）'):'错题本：暂无错题';
  }
  function stamp(){
    var stats=document.getElementById('stats');
    if(!stats) return;
    var el=document.getElementById('syncStamp');
    if(!el || el.parentNode!==stats){ el=document.createElement('span'); el.id='syncStamp'; el.className='stat'; stats.appendChild(el); }
    var d=new Date(), p=function(x){return (x<10?'0':'')+x};
    el.textContent='🔄 错题已同步 '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
  }
  function onWrongTab(){ return activeTab()==='wrong'; }
  var last=localStorage.getItem('eng-quiz:state')||'';
  function sync(){
    var now=localStorage.getItem('eng-quiz:state')||'';
    badge();
    if(onWrongTab()){
      stamp();
      if(now!==last){
        last=now;
        var wb=document.querySelector('#tabs .tab[data-t="wrong"]');
        if(wb){ wb.click(); }
      }
    }
    last=now;
  }
  window.addEventListener('storage', function(e){
    if(!e.key||e.key.indexOf('eng-quiz:')===0) sync();
  });
  document.addEventListener('click', function(e){
    var t=e.target&&e.target.closest?e.target.closest('#tabs .tab'):null;
    if(!t) return;
    setTimeout(function(){ badge(); if(onWrongTab()) stamp(); last=localStorage.getItem('eng-quiz:state')||''; }, 30);
  }, true);
  setInterval(function(){ sync(); }, 800);
  badge();
})();
