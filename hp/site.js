/* Home page script and quote flow. Written in old-style JavaScript (ES5) on purpose,
   so the menu and the quote buttons also work on older iPads and filtered phones. */
(function(d,w){
'use strict';
function one(s){return d.querySelector(s);}
function each(s,f){var l=d.querySelectorAll(s);for(var i=0;i<l.length;i++)f(l[i],i);}
var burger=one('.menu'),nav=one('#nav'),header=one('header');

function menu(open){
  burger.setAttribute('aria-expanded',String(open));
  burger.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  if(open)nav.className+=' visible';else nav.className=nav.className.replace(/\s*\bvisible\b/g,'');
}
function isOpen(){return /\bvisible\b/.test(nav.className);}
if(burger&&nav){
  burger.addEventListener('click',function(){menu(!isOpen());});
  d.addEventListener('click',function(e){if(!burger.contains(e.target))menu(false);});
  d.addEventListener('keydown',function(e){if((e.key==='Escape'||e.keyCode===27)&&isOpen()){menu(false);burger.focus();}});
  d.addEventListener('focusin',function(e){if(!header.contains(e.target))menu(false);});
}

/* quote window: builds a WhatsApp / email message; no dialog support → the full project form */
var dialog=one('dialog[aria-labelledby="quote-title"]'),form=one('#request');
var notes={
 website:'Most business sites go live within days.',
 store:'Built around your catalog and checkout needs.',
 redesign:'Share your current site and what you want to change. I’ll review it and send a plan in writing.',
 app:'I’ll quote your app based on what your team and customers need to do.',
 transfer:'Share your current site address and I’ll quote the move.',
 seo:'Monthly reports are included. The minimum term is three months.',
 phone:'Tell me how you handle calls now.',
 assistant:'Let me know if you want chat on your website, WhatsApp, or both.',
 slideshow:'Tell me the song, the language and the date of your event.',
 other:'Tell me what you want customers to do. I’ll suggest the simplest option.'
};
var placeholders={
 website:'I run a painting business in Monsey and want more quote requests…',
 store:'I run a bakery and want people to order online for Friday pickup…',
 slideshow:'Tell me about your song, language, and event date…',
 redesign:'Our current site is at … Customers have trouble finding …',
 app:'Our team needs a way to manage customer bookings…',
 transfer:'My current website is…',
 seo:'I’d like people searching for … in … to find my business.',
 phone:'I’d like a separate number for …',
 assistant:'I’d like it to answer questions about … in English or Yiddish.',
 other:'My business is … and I’d like help with …'
};
function refresh(){
  var project=form.elements.project,id=project.value;
  var label=project.options[project.selectedIndex].textContent;
  var extra=form.elements.message.value.replace(/^\s+|\s+$/g,'');
  var current=one('#request input[value="'+id+'"]');
  if(current)current.checked=true;
  one('#project-count').textContent=form.elements.message.value.length+' / 650';
  var tip=one('#estimate');
  if(tip.textContent!==notes[id])tip.textContent=notes[id]||'';
  form.elements.message.placeholder=placeholders[id]||'Tell me a little about your business and what you need…';
  var lines=['Hi, I’d like to discuss a project.',id==='other'?'Can you help me choose the right service?':'Project: '+label,extra,'Could you send me your recommendation, price, and timeline?'];
  var body=[];for(var i=0;i<lines.length;i++)if(lines[i])body.push(lines[i]);
  body=body.join('\n');
  one('#email').href='mailto:info@bhwebs.com?subject='+encodeURIComponent('Quote request · '+label)+'&body='+encodeURIComponent(body);
  one('#whatsapp').href='https://wa.me/18455870531?text='+encodeURIComponent(body);
  one('#brief').href='/order'+'?want='+encodeURIComponent(id);
}
var canDialog=!!(dialog&&typeof dialog.showModal==='function');
each('[data-quote]',function(el){
  if(canDialog)el.setAttribute('aria-haspopup','dialog');
  el.addEventListener('click',function(e){
    if(!canDialog){
      if(el.tagName==='BUTTON')w.location.href='/order'+'?want='+encodeURIComponent(el.getAttribute('data-quote')||'other');
      return;
    }
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    var q=el.getAttribute('data-quote');
    if(q)form.elements.project.value=q;
    refresh();
    dialog.showModal();
    dialog.scrollTop=0;form.scrollTop=0;
  });
});
if(form){
  function update(e){
    if(e.target.name==='choice')form.elements.project.value=e.target.value;
    refresh();
  }
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  one('#brief').addEventListener('click',function(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    try{
      var message=form.elements.message.value;
      sessionStorage.removeItem('bh-project-transfer');
      if(message)sessionStorage.setItem('bh-project-transfer',JSON.stringify({time:Date.now(),service:form.elements.project.value,message:message}));
    }catch(ignored){}
  });
  form.addEventListener('submit',function(e){e.preventDefault();});
  refresh();
}
if(canDialog){
  if(d.body.hasAttribute('data-open-project'))dialog.showModal();
  one('.project-start .close').addEventListener('click',function(){dialog.close();});
  dialog.addEventListener('click',function(e){
    if(e.target!==dialog)return;
    var b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
}

/* the star line in the hero: average of the rated reviews, every approved review counted (same rule as before) */
try{
  if(!one('#hrAvg'))return;
  var x=new XMLHttpRequest();
  x.open('GET','https://reviews.bhwebs.com/list',true);
  x.onload=function(){
    if(x.status!==200)return;
    var data;try{data=JSON.parse(x.responseText);}catch(e){return;}
    if(!data||!data.length)return;
    var sum=0,rated=0;
    for(var k=0;k<data.length;k++){var s=parseInt(data[k].stars,10)||0;if(s>0){sum+=s;rated++;}}
    if(data.length>=3&&rated&&sum/rated>=4.5){
      one('#hrAvg').innerHTML=(sum/rated).toFixed(1);
      one('#hrN').innerHTML=data.length;
    }
  };
  x.send();
}catch(e){}
})(document,window);

/* Independent of the immersive stage. Keep project browsing and navigation on old devices. */
(function(d,w){
  'use strict';
  var root=d.documentElement, hero=d.querySelector('.hero'), list=d.querySelector('.sites'), rail=d.querySelector('.rail');
  if(!hero||!list||!rail)return;
  var buttons=rail.querySelectorAll('button'),bar=rail.querySelector('i'), sections=d.querySelectorAll('#work,#services,#about');
  var links=d.querySelectorAll('#nav a'),queued=false;
  function paint(){
    queued=false;
    var scrolled=w.pageYOffset>60, bottom=hero.getBoundingClientRect().bottom;
    d.body.classList.toggle('past',scrolled);
    // Avoid covering the scene arrows while they are still in view.
    var ask=d.querySelector('.hlp-btn');
    if(ask)ask.style.visibility=bottom>w.innerHeight-100?'hidden':'';
    for(var i=0;i<sections.length;i++){
      var box=sections[i].getBoundingClientRect();
      links[i===2?3:i].classList.toggle('active',box.top<=100&&box.bottom>100);
    }
    var max=list.scrollWidth-list.clientWidth;
    var f=Math.min(1,list.clientWidth/list.scrollWidth);
    bar.style.width=f*100+'%';
    bar.style.transform='translateX('+list.scrollLeft/list.clientWidth*100+'%)';
    buttons[0].disabled=list.scrollLeft<=1;
    buttons[1].disabled=list.scrollLeft>=max-1;
  }
  function request(){if(!queued){queued=true;w.requestAnimationFrame(paint);}}
  function step(dir){
    var x=list.scrollLeft+dir*(list.children[1].offsetLeft-list.children[0].offsetLeft);
    if(list.scrollTo&&'scrollBehavior' in root.style) list.scrollTo({left:x,behavior:root.classList.contains('paused')?'auto':'smooth'});
    else list.scrollLeft=x;
  }
  buttons[0].onclick=function(){step(-1);};
  buttons[1].onclick=function(){step(1);};
  rail.hidden=false;
  list.addEventListener('scroll',request,{passive:true});
  w.addEventListener('scroll',request,{passive:true});
  w.addEventListener('resize',request);
  w.addEventListener('load',request);
  paint();
  var items=d.querySelectorAll('.offer details');
  function toggle(){
    if(this.open)for(var j=0;j<items.length;j++)if(items[j]!==this)items[j].open=false;
  }
  for(var i=0;i<items.length;i++)items[i].addEventListener('toggle',toggle);
  if('IntersectionObserver' in w){
    var reveal=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){entry.target.classList.add('seen');reveal.unobserve(entry.target);}
      });
    },{threshold:.08});
    var toShow=d.querySelectorAll('.section-title,.sites,.review blockquote,.slide-copy,.bio,.side,.contact h2');
    for(var n=0;n<toShow.length;n++)reveal.observe(toShow[n]);
  }
  list.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse'||root.classList.contains('paused'))return;
    var fig=e.target.closest('.stage');
    if(!fig)return;
    var b=fig.getBoundingClientRect();
    fig.style.setProperty('--rx',(0.5-(e.clientY-b.top)/b.height)*5+'deg');
    fig.style.setProperty('--ry',((e.clientX-b.left)/b.width-0.5)*6+'deg');
  });
  list.addEventListener('pointerout',function(e){
    var fig=e.target.closest('.stage');
    if(fig&&!fig.contains(e.relatedTarget))fig.removeAttribute('style');
  });
})(document,window);
