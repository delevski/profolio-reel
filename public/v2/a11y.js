(function(){
  var he=document.documentElement.lang==='he';
  var T=he?{open:'כלי נגישות',title:'נגישות',close:'סגירה',tp:'הגדלת טקסט',tm:'הקטנת טקסט',c:'ניגודיות גבוהה',l:'הדגשת קישורים',f:'גופן קריא',s:'ריווח טקסט',m:'עצירת אנימציות',k:'סמן גדול',r:'איפוס',st:'הצהרת נגישות',stu:'/he/accessibility'}
  :{open:'Accessibility tools',title:'Accessibility',close:'Close',tp:'Larger text',tm:'Smaller text',c:'High contrast',l:'Highlight links',f:'Readable font',s:'Text spacing',m:'Stop animations',k:'Large cursor',r:'Reset',st:'Accessibility statement',stu:'/en/accessibility'};
  var KEY='ordel-a11y',root=document.documentElement,S={};
  try{S=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
  var flags={contrast:'a11y-contrast',links:'a11y-links',font:'a11y-font',spacing:'a11y-spacing',nomotion:'a11y-nomotion',cursor:'a11y-cursor'};
  function apply(){
    ['a11y-text-1','a11y-text-2','a11y-text-3'].forEach(function(c){root.classList.remove(c)});
    if(S.text)root.classList.add('a11y-text-'+S.text);
    for(var k in flags)root.classList.toggle(flags[k],!!S[k]);
    document.querySelectorAll('[data-a11y]').forEach(function(b){var k=b.dataset.a11y;if(flags[k])b.setAttribute('aria-pressed',S[k]?'true':'false')});
  }
  function build(){
    if(document.getElementById('a11y-btn'))return;
    var link=document.createElement('link');link.rel='stylesheet';link.href='/v2/a11y.css';document.head.appendChild(link);
    var b=document.createElement('button');b.id='a11y-btn';b.type='button';b.className='a11y-btn';b.setAttribute('aria-label',T.open);b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','a11y-panel');
    b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4.5" r="2.2"/><path d="M4 8.5h16v2.2h-6.2v3.1l2.4 6.7h-2.3L12 15.4l-1.9 5.1H7.8l2.4-6.7v-3.1H4z"/></svg>';
    var p=document.createElement('div');p.id='a11y-panel';p.className='a11y-panel';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label',T.title);
    var h='<h2>'+T.title+'</h2><div class="a11y-grid">'+
    '<button type="button" data-act="tp">'+T.tp+' +</button><button type="button" data-act="tm">'+T.tm+' −</button>'+
    [['contrast',T.c],['links',T.l],['font',T.f],['spacing',T.s],['nomotion',T.m],['cursor',T.k]].map(function(x){return '<button type="button" data-a11y="'+x[0]+'" aria-pressed="false">'+x[1]+'</button>'}).join('')+
    '<button type="button" class="a11y-wide" data-act="reset">'+T.r+'</button></div><a href="'+T.stu+'">'+T.st+'</a>';
    p.innerHTML=h;
    document.body.appendChild(b);document.body.appendChild(p);
    function toggle(o){p.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false');if(o){var f=p.querySelector('button');f&&f.focus()}else b.focus()}
    b.addEventListener('click',function(){toggle(p.hidden)});
    p.addEventListener('keydown',function(e){if(e.key==='Escape'){toggle(false)}});
    p.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t)return;
      if(t.dataset.a11y){S[t.dataset.a11y]=!S[t.dataset.a11y]}
      else if(t.dataset.act==='tp')S.text=Math.min(3,(S.text||0)+1);
      else if(t.dataset.act==='tm')S.text=Math.max(0,(S.text||0)-1);
      else if(t.dataset.act==='reset')S={};
      save();apply();
    });
    apply();
  }
  apply();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
