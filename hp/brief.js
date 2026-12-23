/* Progressive steps. The same complete form remains available without this script.
   The existing handlers continue to own file selection, tracking and submission. */
(function(d){
  'use strict';
  d.addEventListener('DOMContentLoaded',function(){
    var help=d.querySelector('.hlp-btn'),cta=d.querySelector('.inner-cta');
    if(help&&cta)cta.parentNode.replaceChild(help,cta);
  });
  var form=d.getElementById('orderForm');
  if(!form||!('hidden' in form))return;
  function find(q){return form.querySelector(q);}
  var progress=find('.brief-steps'),tabs=progress.querySelectorAll('button');
  var steps=form.querySelectorAll('fieldset'),map=[0,1,1,1,2],current=0;
  var back=find('#brief-back'),next=find('#brief-next'),send=find('#submitBtn');
  var summary=find('.brief-summary'),status=find('#status'),note=find('#services');
  var fields=['#q1','#q2','#q5'];

  /* A one-time, same-tab handoff from the short form. Never put notes into a URL. */
  try{
    var previous=JSON.parse(sessionStorage.getItem('bh-project-transfer'));
    sessionStorage.removeItem('bh-project-transfer');
    var first=find('input[data-want]:checked');
    if(previous&&first&&first.getAttribute('data-want')===previous.service&&Date.now()-previous.time<60000&&!note.value)
      note.value=previous.message;
  }catch(ignored){}

  function selection(){
    var chosen=form.querySelectorAll('.s1 input:checked'),labels=[];
    for(var i=0;i<chosen.length;i++)labels.push(chosen[i].nextElementSibling.textContent);
    return labels;
  }
  function clear(){
    status.className='cstatus';status.textContent='';
    if(status.parentNode!==form)form.appendChild(status);
  }
  function render(n,focus){
    current=n;clear();
    for(var i=0;i<steps.length;i++)steps[i].hidden=map[i]!==n;
    for(i=0;i<tabs.length;i++){
      if(i===n)tabs[i].setAttribute('aria-current','step');
      else tabs[i].removeAttribute('aria-current');
      tabs[i].className=i<n?'completed':'';
    }
    back.hidden=n===0;next.hidden=n===2;send.hidden=n!==2;
    find('.cnote').hidden=n===0;
    summary.hidden=n!==2;summary.textContent=n===2?selection().join(' · '):'';
    if(focus){
      var heading=find(fields[n]);
      try{heading.focus({preventScroll:true});}catch(ignored){heading.focus();}
      var top=progress.getBoundingClientRect().top;
      if(top<10||top>innerHeight*.25||form.getBoundingClientRect().bottom>innerHeight)progress.scrollIntoView({block:'start'});
    }
  }
  function invalid(n,el,text){
    if(n!==current)render(n,true);
    var group=find(fields[n]).parentNode;
    group.appendChild(status);
    status.textContent=text;status.className='cstatus show';
    el.focus();
    return false;
  }
  function valid(n){
    if(n>0&&!selection().length)return invalid(0,find('.s1 input'),'Choose one or more services, or select “Not sure yet”.');
    if(n>1&&!/\S/.test(note.value))return invalid(1,note,'Please tell us in a few words what you need.');
    if(n>2){
      if(!/\S/.test(find('#name').value))return invalid(2,find('#name'),'Please add your name.');
      var email=find('#email');
      if(!email.value||(email.validity&&!email.validity.valid))return invalid(2,email,'Please enter an email address so we can reply.');
    }
    return true;
  }
  function go(n){
    if(send.disabled||n===current)return;
    if(n<current||valid(n))render(n,true);
  }
  function tab(el,i){el.addEventListener('click',function(){go(i);});}
  for(var i=0;i<tabs.length;i++)tab(tabs[i],i);
  next.addEventListener('click',function(){go(current+1);});
  back.addEventListener('click',function(){go(current-1);});
  form.addEventListener('input',clear);
  form.addEventListener('change',clear);
  form.addEventListener('submit',function(e){
    var last=current===2;
    if(last&&!send.disabled&&valid(3))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(!last)go(current+1);
  },true);
  progress.hidden=false;render(0,false);
})(document);
