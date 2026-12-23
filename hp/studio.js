(function(){
 'use strict';
 const header=document.querySelector('.s-bar'),section=document.getElementById('existing');
 const links=document.querySelectorAll('.s-jump a');
 function position(){
   header.classList.toggle('stuck',window.scrollY>10);
   if(section){
     let existing=section.getBoundingClientRect().top<innerHeight*.36;
     links[0].setAttribute('aria-current',String(!existing));
     links[1].setAttribute('aria-current',String(existing));
   }
 }
 position();addEventListener('scroll',position,{passive:true});addEventListener('resize',position);
 window.addEventListener('DOMContentLoaded',()=>{
   const help=document.querySelector('.studio-help'),launcher=document.querySelector('.hlp-btn');
   if(!help||!launcher)return;
   help.hidden=false;
   help.addEventListener('click',()=>launcher.click());
 });
 const frame=document.querySelector('.r-frame');
 if(!frame)return;
 const range=frame.querySelector('input');
 function render(){
    const value=Number(range.value);
    frame.style.setProperty('--split',value+'%');
    range.setAttribute('aria-valuetext',value+'% original, '+(100-value)+'% redesign');
 }
 range.addEventListener('input',render);
 for(const button of document.querySelectorAll('[data-compare]')){
    button.addEventListener('click',()=>{
       range.value=button.dataset.compare;
       render();
    });
 }
 render();
})();
