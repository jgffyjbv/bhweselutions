/* bhwebs.com question helper (Dec 12 2026, his ask "put a bot on my site too").
   A round "Ask a question" button → a small chat that answers from the live home page
   (POST /helper/ask = the bhwebs-helper Worker, workers/helper/). "Talk to Avrumy" sends
   name + email + note to the site's own contact endpoint, same inbox as the contact form.
   ES5 only (old iPads / filtered phones). Model text is only ever set with textContent. */
(function (w, d) {
  if (!d.addEventListener || !w.XMLHttpRequest || !w.JSON) return;
  if (w.__bhHelper) return; w.__bhHelper = 1;

  var PHONE = '(845) 576-6607';
  var API = (/(^|\.)bhwebs\.com$/.test(location.hostname) ? '' : 'https://bhwebs.com') + '/helper/ask';
  var CONTACT = 'https://reviews.bhwebs.com/contact';
  var KEY = 'bh-helper';
  var HELLO = 'Hi! I\'m the automatic helper on this site. Ask me about websites, online stores, slideshow videos, prices or timing, in English or Yiddish. Want Avrumy himself? Tap "Talk to Avrumy".';
  var CHIPS = ['What does a website cost?', 'Do you make slideshows?', 'Can you move my Wix site?', 'I sell products. What do I need?'];

  var css =
    '.hlp-btn{position:fixed;right:24px;bottom:24px;z-index:46;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;height:56px;padding:0 22px 0 18px;border:1px solid var(--line,#e3e7f0);border-radius:999px;background:var(--card,#fff);color:var(--ink,#11161f);font:700 15.5px/1 var(--sans,-apple-system,"Segoe UI",Arial,sans-serif);cursor:pointer;-webkit-box-shadow:0 12px 30px -12px rgba(17,22,31,.45);box-shadow:0 12px 30px -12px rgba(17,22,31,.45);-webkit-transition:-webkit-transform .15s;transition:transform .15s}' +
    '.hlp-btn:hover{-webkit-transform:scale(1.04);transform:scale(1.04)}' +
    '.hlp-btn svg{width:24px;height:24px;margin-right:10px;color:#43822a;-webkit-flex:none;flex:none}' +
    '[data-theme=dark] .hlp-btn svg{color:#9fd47a}' +
    '.hlp-btn:focus-visible{outline:3px solid var(--focus,#376d22);outline-offset:3px}' +
    '.hlp{position:fixed;right:24px;bottom:92px;z-index:150;display:none;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;width:390px;height:600px;max-height:calc(100vh - 120px);border:1px solid var(--line,#e3e7f0);border-radius:22px;background:var(--card,#fff);color:var(--ink,#11161f);font-family:var(--sans,-apple-system,"Segoe UI",Arial,sans-serif);overflow:hidden;-webkit-box-shadow:0 30px 70px -20px rgba(17,22,31,.5);box-shadow:0 30px 70px -20px rgba(17,22,31,.5)}' +
    '.hlp.on{display:-webkit-box;display:-webkit-flex;display:flex}' +
    '.hlp-h{-webkit-flex:none;flex:none;position:relative;padding:18px 60px 16px 20px;border-bottom:1px solid var(--line,#e3e7f0)}' +
    '.hlp-h b{display:block;font-family:var(--serif,Georgia,serif);font-weight:500;font-size:22px;line-height:1.15;letter-spacing:-.01em}' +
    '.hlp-h small{display:block;margin-top:5px;font-size:13px;line-height:1.4;color:var(--ink2,#5c6672)}' +
    '.hlp-x{position:absolute;top:12px;right:12px;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--ink,#11161f);font-size:26px;line-height:44px;cursor:pointer}' +
    '.hlp-x:hover{background:var(--bg2,#f6f7fb)}' +
    '.hlp-log{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px 16px 6px}' +
    '.hlp-m{max-width:86%;margin:0 0 10px;padding:11px 14px 12px;border-radius:18px;font-size:15.5px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}' +
    '.hlp-m.b{background:var(--bg2,#f6f7fb);border:1px solid var(--line,#e3e7f0);border-bottom-left-radius:6px}' +
    '.hlp-m.u{margin-left:auto;background:var(--ink,#11161f);color:var(--bg,#fff);border-bottom-right-radius:6px}' +
    '.hlp-m a{color:var(--link,#376d22);font-weight:700}' +
    '.hlp-m.u a{color:inherit}' +
    '.hlp-dots span{display:inline-block;width:7px;height:7px;margin-right:4px;border-radius:50%;background:var(--ink2,#5c6672);-webkit-animation:hlpb 1s infinite;animation:hlpb 1s infinite}' +
    '.hlp-dots span:nth-child(2){-webkit-animation-delay:.15s;animation-delay:.15s}.hlp-dots span:nth-child(3){-webkit-animation-delay:.3s;animation-delay:.3s}' +
    '@-webkit-keyframes hlpb{0%,80%,100%{opacity:.25}40%{opacity:1}}@keyframes hlpb{0%,80%,100%{opacity:.25}40%{opacity:1}}' +
    '.hlp-chips{padding:2px 0 6px}' +
    '.hlp-chips button{display:inline-block;margin:0 6px 8px 0;padding:9px 14px;border:1.5px solid var(--line2,#ccd3e1);border-radius:999px;background:var(--card,#fff);color:var(--ink,#11161f);font-weight:600;font-size:14px;line-height:1.2;font-family:inherit;cursor:pointer;text-align:left}' +
    '.hlp-chips button:hover{border-color:var(--ink,#11161f)}' +
    '.hlp-f{-webkit-flex:none;flex:none;padding:10px 14px 12px;border-top:1px solid var(--line,#e3e7f0)}' +
    '.hlp-row{display:-webkit-box;display:-webkit-flex;display:flex}' +
    '.hlp-in{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-width:0;height:48px;padding:0 16px;border:1.5px solid var(--line2,#ccd3e1);border-radius:999px;background:var(--bg,#fff);color:var(--ink,#11161f);font-size:16px;line-height:1;font-family:inherit}' +
    '.hlp-in:focus{outline:0;border-color:var(--ink,#11161f)}' +
    '.hlp-go{-webkit-flex:none;flex:none;margin-left:8px;height:48px;padding:0 20px;border:0;border-radius:999px;background:#43822a;color:#fff;font-weight:700;font-size:15.5px;line-height:1;font-family:inherit;cursor:pointer}' +
    '.hlp-go[disabled]{opacity:.55;cursor:default}' +
    '.hlp-alt{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;margin-top:9px;font-size:13.5px;color:var(--ink2,#5c6672)}' +
    '.hlp-alt button{padding:6px 0;border:0;background:none;color:var(--link,#376d22);font-weight:800;font-size:14.5px;line-height:1.2;font-family:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.hlp-alt a{color:inherit}' +
    '.hlp-ho{padding:2px 0 4px}' +
    '.hlp-ho p{margin:0 0 10px;font-size:15px;line-height:1.45}' +
    '.hlp-ho label{display:block;margin:0 0 4px;font-size:13px;font-weight:800}' +
    '.hlp-ho input,.hlp-ho textarea{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:11px 14px;border:1.5px solid var(--line2,#ccd3e1);border-radius:12px;background:var(--bg,#fff);color:var(--ink,#11161f);font-size:16px;line-height:1.35;font-family:inherit}' +
    '.hlp-ho textarea{height:76px;resize:vertical}' +
    '.hlp-ho .hlp-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
    '.hlp-ho .hlp-err{color:var(--err-ink,#8c1d18);font-weight:700}' +
    '.hlp-ho .hlp-row button{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto}' +
    '.hlp-ho .hlp-back{-webkit-box-flex:0;-webkit-flex:none;flex:none;margin:0 8px 0 0;height:48px;padding:0 18px;border:1.5px solid var(--line2,#ccd3e1);border-radius:999px;background:transparent;color:var(--ink,#11161f);font-weight:700;font-size:15px;line-height:1;font-family:inherit;cursor:pointer}' +
    '@media (max-width:760px){' +
      '.hlp-btn{right:14px;bottom:78px;bottom:calc(78px + env(safe-area-inset-bottom));width:54px;height:54px;padding:0;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center}' +
      '.hlp-btn span{display:none}.hlp-btn svg{margin:0}' +
      '.hlp{top:0;right:0;bottom:0;left:0;width:auto;height:auto;max-height:none;border:0;border-radius:0}' +
      '.hlp-f{padding-bottom:12px;padding-bottom:calc(12px + env(safe-area-inset-bottom))}' +
      '.hlp-open .mbar{display:none}' +
    '}' +
    '@media print{.hlp,.hlp-btn{display:none!important}}';

  var st = d.createElement('style'); st.appendChild(d.createTextNode(css)); (d.head || d.documentElement).appendChild(st);

  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.appendChild(d.createTextNode(text)); return e; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ m: msgs.slice(-30), open: isOpen })); } catch (e) {} }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }

  /* button */
  var btn = el('button', 'hlp-btn');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'hlp');
  btn.setAttribute('aria-label', 'Ask a question');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.9-.9L3 20.5l1.5-4.6A8.3 8.3 0 0 1 3 11.5 8.6 8.6 0 0 1 12 3a8.6 8.6 0 0 1 9 8.5z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg><span>Ask a question</span>';

  /* panel */
  var box = el('div', 'hlp');
  box.id = 'hlp';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Ask a question');
  var head = el('div', 'hlp-h');
  head.appendChild(el('b', '', 'Ask a question'));
  head.appendChild(el('small', '', 'An automatic helper. Avrumy reads every message you send him.'));
  var x = el('button', 'hlp-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
  head.appendChild(x);
  var log = el('div', 'hlp-log'); log.setAttribute('aria-live', 'polite');
  var foot = el('div', 'hlp-f');
  var form = el('form', 'hlp-row');
  var input = el('input', 'hlp-in'); input.type = 'text'; input.maxLength = 600; input.placeholder = 'Type your question'; input.setAttribute('aria-label', 'Your question'); input.setAttribute('dir', 'auto'); input.setAttribute('autocomplete', 'off');
  var go = el('button', 'hlp-go', 'Send'); go.type = 'submit';
  form.appendChild(input); form.appendChild(go);
  var alt = el('div', 'hlp-alt');
  var talk = el('button', '', 'Talk to Avrumy'); talk.type = 'button';
  var call = el('a', '', 'or call ' + PHONE); call.href = 'tel:8455766607';
  alt.appendChild(talk); alt.appendChild(call);
  foot.appendChild(form); foot.appendChild(alt);
  box.appendChild(head); box.appendChild(log); box.appendChild(foot);
  d.body.appendChild(box); d.body.appendChild(btn);

  var msgs = [], isOpen = false, busy = false, openedAt = '', chipsEl = null;

  /* safe links: bhwebs.com/… pages and the phone number only */
  function fill(node, text) {
    var re = /(https?:\/\/)?(www\.)?bhwebs\.com(\/[A-Za-z0-9\-\/#]*[A-Za-z0-9\/])?|\(845\) ?576-6607|845-576-6607/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) node.appendChild(d.createTextNode(text.slice(last, m.index)));
      var a = d.createElement('a');
      if (m[0].indexOf('576') > -1 && m[0].indexOf('bhwebs') < 0) { a.href = 'tel:8455766607'; }
      else { a.href = m[3] || '/'; }
      a.appendChild(d.createTextNode(m[0]));
      node.appendChild(a);
      last = re.lastIndex;
    }
    if (last < text.length) node.appendChild(d.createTextNode(text.slice(last)));
  }
  function bubble(role, text) {
    var b = el('div', 'hlp-m ' + (role === 'user' ? 'u' : 'b'));
    b.setAttribute('dir', 'auto');
    fill(b, text);
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  }
  function chips() {
    chipsEl = el('div', 'hlp-chips');
    for (var i = 0; i < CHIPS.length; i++) {
      var c = el('button', '', CHIPS[i]); c.type = 'button';
      c.onclick = (function (q) { return function () { ask(q); }; })(CHIPS[i]);
      chipsEl.appendChild(c);
    }
    log.appendChild(chipsEl);
  }
  function render() {
    log.innerHTML = '';
    bubble('assistant', HELLO);
    for (var i = 0; i < msgs.length; i++) bubble(msgs[i].role, msgs[i].content);
    if (!msgs.length) chips();
  }

  function open() {
    if (isOpen) return;
    isOpen = true; openedAt = openedAt || new Date().toISOString();
    box.className = 'hlp on'; btn.setAttribute('aria-expanded', 'true');
    d.documentElement.className += ' hlp-open';
    log.scrollTop = log.scrollHeight;
    try { input.focus(); } catch (e) {}
    save();
  }
  function close() {
    isOpen = false;
    box.className = 'hlp'; btn.setAttribute('aria-expanded', 'false');
    d.documentElement.className = d.documentElement.className.replace(/\s*hlp-open/g, '');
    try { btn.focus(); } catch (e) {}
    save();
  }

  function ask(q) {
    q = String(q || '').replace(/^\s+|\s+$/g, '');
    if (!q || busy) return;
    if (chipsEl && chipsEl.parentNode) chipsEl.parentNode.removeChild(chipsEl);
    msgs.push({ role: 'user', content: q }); bubble('user', q); save();
    input.value = ''; busy = true; go.disabled = true;
    var wait = el('div', 'hlp-m b hlp-dots'); wait.innerHTML = '<span></span><span></span><span></span>'; wait.setAttribute('aria-label', 'Writing');
    log.appendChild(wait); log.scrollTop = log.scrollHeight;
    var xhr = new XMLHttpRequest(), done = false;
    function finish(text) {
      if (done) return; done = true; busy = false; go.disabled = false;
      if (wait.parentNode) wait.parentNode.removeChild(wait);
      msgs.push({ role: 'assistant', content: text }); bubble('assistant', text); save();
    }
    xhr.open('POST', API, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 30000;
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4 || done) return;
      var r = null; try { r = JSON.parse(xhr.responseText); } catch (e) { r = null; }
      finish(r && r.reply ? String(r.reply) : 'Sorry, I can\'t answer right now. Tap "Talk to Avrumy", or call or text ' + PHONE + '.');
    };
    xhr.ontimeout = xhr.onerror = function () { finish('Sorry, I can\'t answer right now. Tap "Talk to Avrumy", or call or text ' + PHONE + '.'); };
    var send = [];
    for (var i = Math.max(0, msgs.length - 10); i < msgs.length; i++) send.push(msgs[i]);
    xhr.send(JSON.stringify({ messages: send, page: location.pathname }));
  }

  /* "Talk to Avrumy": name + email (+ phone) + note → the site's contact endpoint */
  function handoff() {
    if (d.getElementById('hlp-ho')) { d.getElementById('hlp-name').focus(); return; }
    if (chipsEl && chipsEl.parentNode) chipsEl.parentNode.removeChild(chipsEl);
    var f = el('form', 'hlp-ho'); f.id = 'hlp-ho'; f.setAttribute('novalidate', '');
    f.appendChild(el('p', '', 'Leave your name and email and Avrumy will get back to you, usually within hours.'));
    function field(id, label, type, ac) {
      var l = el('label', '', label); l.setAttribute('for', id); f.appendChild(l);
      var i = el(type === 'area' ? 'textarea' : 'input'); i.id = id; if (type !== 'area') i.type = type;
      if (ac) i.setAttribute('autocomplete', ac); i.setAttribute('dir', 'auto'); f.appendChild(i); return i;
    }
    var nm = field('hlp-name', 'Name *', 'text', 'name');
    var em = field('hlp-email', 'Email *', 'email', 'email');
    var ph = field('hlp-phone', 'Phone (if you want)', 'tel', 'tel');
    var nt = field('hlp-note', 'What do you need?', 'area', 'off');
    var hp = el('input', 'hlp-hp'); hp.name = '_honey'; hp.tabIndex = -1; hp.setAttribute('autocomplete', 'off'); hp.setAttribute('aria-hidden', 'true'); f.appendChild(hp);
    var er = el('p', 'hlp-err'); er.style.display = 'none'; f.appendChild(er);
    var row = el('div', 'hlp-row');
    var back = el('button', 'hlp-back', 'Back'); back.type = 'button';
    var sb = el('button', 'hlp-go', 'Send to Avrumy'); sb.type = 'submit';
    row.appendChild(back); row.appendChild(sb); f.appendChild(row);
    log.appendChild(f); log.scrollTop = log.scrollHeight;
    foot.style.display = 'none';
    try { nm.focus(); } catch (e) {}
    function trim(v) { return String(v || '').replace(/^\s+|\s+$/g, ''); }
    function shut() { if (f.parentNode) f.parentNode.removeChild(f); foot.style.display = ''; }
    back.onclick = function () { shut(); try { input.focus(); } catch (e) {} };
    f.onsubmit = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      var name = trim(nm.value), email = trim(em.value);
      if (!name || !/^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$/.test(email)) {
        er.textContent = 'Please add your name and email so Avrumy can reach you.'; er.style.display = ''; return false;
      }
      if (hp.value) { shut(); bubble('assistant', 'Thanks! Avrumy got your message.'); return false; }
      var asked = [];
      for (var i = 0; i < msgs.length && asked.length < 8; i++) {
        if (msgs[i].role === 'user') asked.push('- ' + msgs[i].content.replace(/https?:\/\/\S+/g, '').slice(0, 300));
      }
      var note = trim(nt.value);
      var message = (note || '(no note)') + (asked.length ? '\n\nAsked the site helper:\n' + asked.join('\n') : '');
      sb.disabled = true; sb.textContent = 'Sending…'; er.style.display = 'none';
      var xhr = new XMLHttpRequest(), done = false;
      function fail() {
        if (done) return; done = true; sb.disabled = false; sb.textContent = 'Send to Avrumy';
        er.textContent = 'Something went wrong. Please try again, or call or text ' + PHONE + '.'; er.style.display = '';
      }
      xhr.open('POST', CONTACT, true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Accept', 'application/json');
      xhr.timeout = 25000;
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4 || done) return;
        var r = null; try { r = JSON.parse(xhr.responseText); } catch (x) { r = null; }
        if (xhr.status >= 200 && xhr.status < 300 && r && r.ok === true) {
          done = true; shut();
          var first = name.split(/\s+/)[0];
          var t = 'Thanks, ' + first + '! Avrumy got your message and will get back to you, usually within hours.';
          msgs.push({ role: 'assistant', content: t }); bubble('assistant', t); save();
        } else fail();
      };
      xhr.ontimeout = xhr.onerror = fail;
      xhr.send(JSON.stringify({
        name: name, email: email, phone: trim(ph.value), business: '', existing_site: '',
        message: message, landing_page: 'Site helper on ' + location.pathname,
        loaded_at: openedAt || new Date(Date.now() - 60000).toISOString(), submitted_at: new Date().toISOString()
      }));
      return false;
    };
  }

  btn.onclick = function () { if (isOpen) close(); else open(); };
  x.onclick = close;
  talk.onclick = handoff;
  form.onsubmit = function (e) { if (e && e.preventDefault) e.preventDefault(); ask(input.value); return false; };
  d.addEventListener('keydown', function (e) { if (isOpen && (e.key === 'Escape' || e.keyCode === 27)) close(); });

  var saved = load();
  if (saved && saved.m && saved.m.length) msgs = saved.m;
  render();
  if (saved && saved.open && w.innerWidth > 760) open();
})(window, document);
