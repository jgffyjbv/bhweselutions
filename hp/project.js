/* Shared project picker. Keep the native select as the source of choices and
   leave the full form's checkbox names/values untouched for submission. */
(function(d){
  'use strict';
  var icons={
    website:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 9h18M6.5 6.5h.1m2.9 0h.1M9 9v11',
    store:'M4 9h16l1 11H3L4 9ZM8 11V7a4 4 0 1 1 8 0v4',
    app:'m7.5 6.5-5 5.5 5 5.5M16.5 6.5l5 5.5-5 5.5M14 4l-4 16',
    redesign:'m12 4-7 0q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-7M9 15l1-4 8-8a2.12 2.12 0 0 1 3 3l-8 8-4 1ZM16 5l3 3',
    transfer:'M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4',
    seo:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5L21 21M7 12l2.4-2.5 2 1.9 2.6-3',
    phone:'M6 3h2l2.1 5.1-2.2 2.1a14 14 0 0 0 6 6l2.2-2.3L21 16v2a3 3 0 0 1-3.4 3C10.5 19.9 4.1 13.5 3 6.4A3 3 0 0 1 6 3Z',
    assistant:'M10 5c1 6 2 7 8 8-6 1-7 2-8 8-1-6-2-7-8-8 6-1 7-2 8-8ZM18 2c.5 3 1 3.5 4 4-3 .5-3.5 1-4 4-.5-3-1-3.5-4-4 3-.5 3.5-1 4-4Z',
    slideshow:'M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2Zm5 3.5 5.5 3.5-5.5 3.5Z',
    other:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9.3 9a2.8 2.8 0 0 1 5.5.6c0 2.1-2.8 2.4-2.8 4.3M12 17h.01',
    booking:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4M16 3v4m-8 8 2 2 5-4'
  };
  var label=d.querySelector('.project-select'),i;
  if(label){
    var select=label.querySelector('select'),list=d.createElement('div');
    list.className='project-options';
    list.setAttribute('role','radiogroup');
    list.setAttribute('aria-labelledby','service-question');
    for(i=0;i<select.options.length;i++){
      var o=select.options[i],chip=d.createElement('label'),value=d.createElement('input'),title=d.createElement('span');
      chip.className='project-option';
      value.type='radio';value.name='choice';value.value=o.value;value.checked=o.selected;
      title.textContent=o.textContent;
      chip.appendChild(value);chip.appendChild(title);list.appendChild(chip);
    }
    label.parentNode.insertBefore(list,label);label.hidden=true;
  }
  var inputs=d.querySelectorAll('.project-option input, #orderForm .s1 .chip input');
  for(i=0;i<inputs.length;i++){
    var input=inputs[i],key=input.name==='choice'?input.value:input.getAttribute('data-want')||'booking';
    if(!icons[key])continue;
    var svg=d.createElementNS('http://www.w3.org/2000/svg','svg'),path=d.createElementNS(svg.namespaceURI,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    path.setAttribute('d',icons[key]);svg.appendChild(path);
    var text=input.nextElementSibling;
    text.insertBefore(svg,text.firstChild);
  }
})(document);
