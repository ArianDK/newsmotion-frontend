import {clone,ico,wordmark,flag,artSvg,IMAGES,localizedData,VOICES,PAPERS,sampleStory,closing,words,secs,fmt,total,chunks,hexRgba,makeProject,rng} from './data.js';
import {LEGAL as LEGAL_EN, LEGAL_NB, MAIL, FAQ as FAQ_EN, FAQ_NB} from './content.js';
import {initializeSmoothScroll, nextNavState} from './scroll.js';
import {translateDOM, translateText} from './translations.js';
import {startWelcomeIntro} from './intro.js';
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const VIEWS={},MOUNT={};
// The URL is authoritative: a shared ?lang=en link must open in English,
// while every URL without that parameter opens in Bokmål.
const languageFromURL=()=>new URL(location.href).searchParams.get('lang')==='en'?'en':'nb';
let language=languageFromURL();
let {MOTIONS,FONTS,FX,TRACKS}=localizedData(language);
const refreshLabels=()=>{({MOTIONS,FONTS,FX,TRACKS}=localizedData(language))};
const legalCopy=()=>language==='nb'?LEGAL_NB:LEGAL_EN;
const faqCopy=()=>language==='nb'?FAQ_NB:FAQ_EN;
const text=value=>translateText(value,language);

/* ---------- state ---------- */
const S={paper:'dagsavisen',user:{name:'Arian Din-Kirkebø',ini:'AD',role:'admin'},projects:[],cur:null,url:'',menu:null,confirm:null,renderNext:false};
{const seed=makeProject('dagsavisen','https://www.dagsavisen.no/nyheter/eksempelartikkel',new Date('2026-11-12T10:05:00'));seed.done={sb:true,vo:false,vid:true};seed.mode='tts';S.projects.push(seed)}

/* ---------- timers ---------- */
const T={a:[],set(f,ms){const i=setTimeout(f,ms);this.a.push(i);return i},every(f,ms){const i=setInterval(f,ms);this.a.push(i);return i},clear(){this.a.forEach(i=>{clearTimeout(i);clearInterval(i)});this.a=[]}};
const CLEAN=[];
let toastT;function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},3200)}

/* ---------- routing ---------- */
const ROUTES=['home','login','app','storyboard','voiceover','result','privacy','terms','legal','faq','contact'];
const route=()=>{const h=location.hash.slice(1);return ROUTES.includes(h)?h:'home'};
const go=r=>{if(location.hash==='#'+r)render();else location.hash=r};
let lastRoute=null,activeTransition=null;
function render(keep){
 const r=route();
 if(['storyboard','voiceover','result'].includes(r)&&!S.cur){location.replace('#app');return}
 if(activeTransition){activeTransition.skipTransition();activeTransition=null}
 document.documentElement.classList.remove('page-transition','focus-shift','focus-to-login','focus-from-login','focus-to-home','focus-from-home');
 const animate=lastRoute!==null&&r!==lastRoute&&!keep&&document.visibilityState==='visible'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const update=()=>{
   if(route()!==r)return; // A newer navigation won while a snapshot was pending.
   T.clear();CLEAN.splice(0).forEach(f=>f());
   const y=window.scrollY,root=$('#root');
   const v=VIEWS[r]();root.innerHTML=v;
   document.body.dataset.route=r;
   document.documentElement.lang=language;
   document.title='NewsMotion';
   translateDOM(root,language);
   if(MOUNT[r])MOUNT[r]();
   measureHeaderActions();
   const steps=$('.stepper'),current=$('.step[aria-current="step"]');
   if(steps&&current)steps.scrollLeft+=current.getBoundingClientRect().left-steps.getBoundingClientRect().left-(steps.clientWidth-current.clientWidth)/2;
   window.__nmLenis?.resize();
   if(r!==lastRoute&&!keep){
     if(window.__nmLenis)window.__nmLenis.scrollTo(0,{immediate:true});
     else window.scrollTo(0,0);
   }else if(keep)window.scrollTo(0,y);
   window.__nmLenis?.reset();
   lastRoute=r;
 };
 if(animate&&document.startViewTransition){
   document.documentElement.classList.add('page-transition','focus-shift');
   if(r==='login')document.documentElement.classList.add('focus-to-login');
   if(lastRoute==='login')document.documentElement.classList.add('focus-from-login');
   if(r==='home')document.documentElement.classList.add('focus-to-home');
   if(lastRoute==='home')document.documentElement.classList.add('focus-from-home');
   const transition=document.startViewTransition(update);
   activeTransition=transition;
   const clear=()=>{
     if(activeTransition===transition){activeTransition=null;document.documentElement.classList.remove('page-transition','focus-shift','focus-to-login','focus-from-login','focus-to-home','focus-from-home')}
   };
   transition.finished.then(clear,clear);
 }else update();
}
window.addEventListener('hashchange',()=>{S.menu=null;render()});
window.addEventListener('popstate',()=>{
 const next=languageFromURL();
 if(language!==next){language=next;refreshLabels();render(true)}
});
// Localize small UI updates (validation, status, menus, toasts) that occur
// after a page render. The translator only changes known interface strings.
const translations=new MutationObserver(changes=>{
 for(const change of changes){
  if(change.type==='characterData')translateDOM(change.target.parentElement,language);
  else for(const node of change.addedNodes)if(node.nodeType===1||node.nodeType===3)translateDOM(node.nodeType===1?node:node.parentElement,language);
 }
});
translations.observe(document.body,{subtree:true,childList:true,characterData:true});

/* ---------- shared chrome ---------- */
function footer(){return `<footer class="foot"><div class="wrap foot-in"><div class="foot-brand">${wordmark()}<p>${flag()} Made in Norway</p></div><nav class="foot-nav" aria-label="Footer links"><a href="#privacy">Legal &amp; Privacy</a><a href="#faq">FAQ</a><a href="#contact">Contact</a><button type="button" class="foot-lang" data-act="language" aria-label="${language==='nb'?'Bytt til engelsk':'Switch to Norwegian Bokmål'}">${language==='nb'?'Bytt Språk':'Switch language'}<span aria-hidden="true">${language==='nb'?'English':'Norsk'}</span></button></nav><p class="copy">© 2026 NewsMotion</p></div></footer>`}
function headerHtml(){
 const pp=PAPERS[S.paper];
 const pm=S.menu==='paper'?`<div class="menu" role="menu"><div class="cap2">Newsroom</div>${Object.entries(PAPERS).map(([k,v])=>`<button class="it" role="menuitemradio" aria-checked="${k===S.paper}" data-act="setpaper" data-k="${k}"><i class="dot" style="background:${v.dotColor||v.accent}"></i>${v.name}${k===S.paper?`<span class="ck">${ico('check',16)}</span>`:''}</button>`).join('')}<hr><p class="small" style="padding:4px 12px 8px">Administrators can switch newsroom. Members see only their own.</p></div>`:'';
 const um=S.menu==='user'?`<div class="menu" role="menu"><div class="who"><b>${esc(S.user.name)}</b><span class="pill" style="margin-top:6px">${text(S.user.role)}</span></div><hr><a class="it" role="menuitem" href="#app" data-act="projects">Projects</a><button class="it" role="menuitem" data-act="logout">Log out</button></div>`:'';
 return `<div class="wrap appbar-in"><a class="brand" href="#app" data-act="brand-top" aria-label="NewsMotion, new video">${wordmark()}</a><div class="appbar-right">
 <div class="dd"><button class="papersw" data-act="menu" data-m="paper" aria-haspopup="menu" aria-expanded="${S.menu==='paper'}" data-paper="${S.paper}" aria-label="Switch newsroom"><i class="dot" style="background:${pp.dotColor||pp.accent}"></i><span>${pp.name}</span>${ico('chev',14)}</button>${pm}</div>
 <div class="dd"><button class="avatar" data-act="menu" data-m="user" aria-haspopup="menu" aria-expanded="${S.menu==='user'}" aria-label="Account menu">${S.user.ini}</button>${um}</div></div></div>`}
let headerActionsObserver=null;
function measureHeaderActions(){
 headerActionsObserver?.disconnect();headerActionsObserver=null;
 const header=$('.appbar-in'),actions=header?.querySelector('.appbar-right');
 if(!actions)return;
 const update=()=>header.style.setProperty('--header-actions-width',`${actions.getBoundingClientRect().width}px`);
 update();
 if('ResizeObserver' in window){headerActionsObserver=new ResizeObserver(update);headerActionsObserver.observe(actions)}
}
function refreshHeader(){const h=$('.appbar');if(h){h.innerHTML=headerHtml();measureHeaderActions()}}
const STEPS=[['app','Article URL','link'],['storyboard','Storyboard','doc'],['voiceover','Voice recording','mic'],['result','Final video','film']];
function stepper(cur){
 const i=STEPS.findIndex(s=>s[0]===cur);
 return `<div class="wrap stepper-wrap"><nav class="stepper" aria-label="Progress">${STEPS.map((s,k)=>{
  const body=`${ico(s[2],18)}<span>${s[1]}</span>`;
  const sep=k?'<i class="step-sep"></i>':'';
  if(k===i)return sep+`<span class="step" aria-current="step">${body}</span>`;
  if(k<i)return sep+`<a class="step done" href="#${s[0]}">${body}</a>`;
  return sep+`<span class="step">${body}</span>`}).join('')}</nav></div>`}
function shell(inner,cur,wide,extra=''){
 return `<div class="app" data-paper="${S.paper}"><header class="appbar" data-paper="${S.paper}">${headerHtml()}</header>${stepper(cur)}<main class="page${wide?' wide':''}" id="main">${inner}</main>${extra}${footer()}</div>`}
function setPhone(el,img,motion,text,fx){
 const a=$('.art',el);a.innerHTML=artSvg(IMAGES[img].art);a.dataset.motion=motion;
 a.classList.remove('swap');void a.offsetWidth;a.classList.add('swap');
 const c=$('.cap span',el);if(c){c.textContent=text;replay(c)}}
function replay(c){c.style.animation='none';void c.offsetWidth;c.style.animation=''}
const phoneHtml=(attrs='')=>`<div class="phone" ${attrs}><div class="art" data-motion="none"></div><div class="cap"><span></span></div></div>`;

/* ---------- LANDING ---------- */
VIEWS.home=()=>{
const story=sampleStory(language),SENT=story.scenes.map(s=>esc(s.text));
return `<div class="lp">
 <header class="lp-bar"><div class="wrap lp-nav"><a href="#home" class="brand" data-act="brand-top" aria-label="NewsMotion home">${wordmark()}</a></div></header>
 <section class="hero">
  <div class="wrap hero-main">
   <div class="hero-grid">
    <div class="hero-copy">
     <div class="edition-line up"><span>For the newsroom</span><span>Stories in motion</span></div>
     <h1 class="display"><span class="ln"><span>Every story,</span></span><span class="ln"><span style="--d:.14s"><em>in motion.</em></span></span></h1>
     <p class="hero-deck up" style="--d:.45s">Paste a link to your article. NewsMotion builds a storyboard from its text and images, adds your voice or a synthetic one, and renders a vertical video for social. The editor approves every step.</p>
     <div class="hero-byline up" style="--d:.55s"><span>Article in</span><i></i><span>Video out</span><i></i><span>Editor in control</span></div>
     <div class="row hero-actions up" style="--d:.6s"><a class="btn btn-primary btn-lg" href="#login">Sign in ${ico('arrow')}</a><button class="btn btn-ghost btn-lg" data-act="scroll" data-t="#flow">Read the process</button></div>
     <ul class="facts up" style="--d:.75s"><li>30 s – 3 min</li><li>9:16 vertical</li><li>Easy voiceover or synthetic voice</li></ul>
    </div>
    <div class="demo" aria-label="Example: an article becomes a vertical video">
     <article class="news"><p class="kicker">${esc(story.kicker)}</p><h2 class="news-h">${esc(story.title)}</h2><p class="by">${esc(story.byline)}</p>
      <p class="t"><span class="s" data-s="0">${SENT[0]}</span> <span class="s" data-s="1">${SENT[1]}</span> <span class="s" data-s="2">${SENT[2]}</span></p>
      <p class="t"><span class="s" data-s="3">${SENT[3]}</span> <span class="s" data-s="4">${SENT[4]}</span> ${esc(story.readMore)}</p></article>
     <div class="devcol"><div class="device"><div class="phone" id="hero-phone"><div class="segs">${SENT.map(()=>'<i><b></b></i>').join('')}</div><div class="art" data-motion="none"></div><div class="cap"><span></span></div></div></div><div class="demo-lab"><span>Storyboard</span><span id="hero-t">5 scenes</span></div></div>
    </div>
   </div>
  </div>
  <button class="cue" data-act="scroll" data-t="#flow" aria-label="Scroll to explore"><span>Scroll to explore</span><i></i></button>
 </section>

 <section class="sec" id="flow"><div class="wrap">
  <div class="sec-head" data-rv><p class="eyebrow">The process / 01 — 04</p><h2 class="h2" style="margin-top:14px">From article link to finished video</h2><p class="sub">Four steps. Each one can be edited before you move on.</p></div>
  <div class="flow">
   <div data-rv><span class="n">STEP 1</span><h3>Paste the article link</h3><p>NewsMotion reads the article's text and images. No copying, no export.</p><div class="mini"><div class="u">https://www.yourpaper.com/article/…</div><div class="b">Continue ${ico('arrow',12)}</div></div></div>
   <div data-rv style="--d:.1s"><span class="n">STEP 2</span><h3>Shape the storyboard</h3><p>Scenes with narration, image and motion are drafted for you. Rewrite, reorder and restyle captions.</p><div class="mini"><div class="sc"><i></i><span></span></div><div class="sc"><i style="background:linear-gradient(160deg,#c9863f,#4b3a2a)"></i><span></span></div><div class="sc"><i style="background:linear-gradient(160deg,#4a6f98,#14273d)"></i><span></span></div></div></div>
   <div data-rv style="--d:.2s"><span class="n">STEP 3</span><h3>Add the voice</h3><p>Record the voiceover in the browser, or pick a synthetic voice. Scene timing follows the audio.</p><div class="mini"><div class="wave" aria-hidden="true">${[30,55,40,80,62,90,45,70,35,60,50,28,40,20,34,22,30,18,26,16,24,14].map((h,k)=>`<i style="height:${h}%;--k:${k}"></i>`).join('')}</div></div></div>
   <div data-rv style="--d:.3s"><span class="n">STEP 4</span><h3>Publish the video</h3><p>Rendered vertically with captions and optional background music, ready to download.</p><div class="mini vid"><div class="phone" style="background:linear-gradient(160deg,#35567f,#14273d)"></div><div class="t"><span style="width:90%"></span><span style="width:70%"></span><span style="width:40%;background:var(--accent)"></span></div></div></div>
  </div>
 </div></section>

 <section class="sec" id="features" style="padding-top:0"><div class="wrap feat">
  <div><h2 class="h2">The editor stays in control.</h2><p class="sub">AI drafts. Your newsroom decides what goes out. Every scene, every word and every caption stays editable.</p></div>
  <ul>
   <li data-rv><span class="ic">${ico('layers',22)}</span><div><h3>A storyboard, not a black box</h3><p>Every scene shows its narration, its image and its motion. Change one scene and only that scene is rendered again.</p></div></li>
   <li data-rv style="--d:.08s"><span class="ic">${ico('mic',22)}</span><div><h3>Your voice, timed automatically</h3><p>Record the full voiceover and NewsMotion checks it against the script, scene by scene. Re-record one scene without starting over.</p></div></li>
   <li data-rv style="--d:.16s"><span class="ic">${ico('wave',22)}</span><div><h3>A synthetic voice when there is no time</h3><p>Pick a voice and go straight to rendering. Same storyboard, same captions, same result page.</p></div></li>
   <li data-rv style="--d:.24s"><span class="ic">${ico('type',22)}</span><div><h3>Captions and sound in your style</h3><p>Choose font, colour, size and effect for captions. Add background music that ducks under the voice.</p></div></li>
  </ul>
 </div></section>

 <section class="sec" id="about"><div class="wrap">
  <div class="trust"><div data-rv><p class="big">A sharper way to tell the whole story.</p></div><p class="sub" data-rv style="font-size:1.08rem;margin:0;--d:.12s">Designed with the pace of a newsroom in mind: make the video, check the details, and keep the editorial decision where it belongs.</p></div>
  <div class="cols3">
   <div data-rv><h3>Norwegian first</h3><p>Narration, captions and voices are made with Norwegian stories in mind.</p></div>
   <div data-rv style="--d:.1s"><h3>Editors decide</h3><p>Nothing goes out until a person has reviewed the storyboard, the voice and the final video.</p></div>
   <div data-rv style="--d:.2s"><h3>AI you can see</h3><p>We show where AI is used and explain it in plain language in our <a href="#legal">AI &amp; Legal notice</a>.</p></div>
  </div>
 </div></section>

 <section class="ctaband band"><div class="wrap in"><h2 class="h2" data-rv style="max-width:16ch">Ready to see your next story in motion?</h2><div data-rv style="--d:.12s"><a class="btn btn-primary btn-lg" href="#login">Sign in ${ico('arrow')}</a></div></div></section>
 ${footer()}
</div>`;};
MOUNT.home=()=>{
 const ph=$('#hero-phone'),segs=$$('.segs i',ph),sents=$$('.news .s');let i=0,sub=0;
 const scenes=sampleStory(language).scenes,caps=scenes.map(s=>chunks(s.text,4));
 const show=()=>{
  const sc=scenes[i];setPhone(ph,sc.img,sc.motion,caps[i][sub]);
  segs.forEach((s,k)=>{s.className=k<i?'done':k===i?'on':'';s.style.setProperty('--dur',(caps[i].length*2.1)+'s')});
  sents.forEach((s,k)=>s.classList.toggle('on',k===i));
 };
 show();
 T.every(()=>{sub++;if(sub>=caps[i].length){sub=0;i=(i+1)%scenes.length}show()},2100);

 /* Scroll state: tuck the masthead away on downward travel from the first
    scroll, bring it back on upward travel. One passive rAF-throttled listener. */
 const lp=$('.lp'),bar=$('.lp-bar');
 const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 let raf=0,navState={y:window.scrollY,travel:0,hidden:false};
 const onScroll=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const y=window.scrollY;
  bar.classList.toggle('stuck',y>8);lp.classList.toggle('scrolled',y>40);
  navState=nextNavState(navState,{y});
  bar.classList.toggle('nav-hidden',navState.hidden)})};
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();
 CLEAN.push(()=>{window.removeEventListener('scroll',onScroll);if(raf)cancelAnimationFrame(raf)});

 /* reveals: only below-the-fold blocks, each plays once */
 if(!reduce&&'IntersectionObserver' in window){
  lp.classList.add('rv-on');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  $$('[data-rv]',lp).forEach(el=>io.observe(el));
  CLEAN.push(()=>io.disconnect());
 }
};

/* ---------- LOGIN ---------- */
VIEWS.login=()=>`<div class="app login-page">${publicHeader(false)}<div class="login"><section class="login-art"><div><h1 class="display"><span>Your next story</span><em>starts here.</em></h1><p class="sub">Video tools for Norwegian newsrooms. Create, edit and publish news videos with text, images and voice.</p></div></section>
 <main class="login-main"><div class="signin"><div class="box"><form class="box-in" id="loginform" novalidate autocomplete="off"><h1>Preview sign-in</h1><p class="muted" style="margin:0 0 24px">This is a demo; no account is required.</p><label class="lbl" for="email">Demo email (not sent)</label><input id="email" class="inp" type="email" autocomplete="email" placeholder="name@example.com"><label class="lbl login-password-label" for="demo-password">Password</label><div class="login-password-wrap"><input id="demo-password" class="inp" type="password" autocomplete="off" placeholder="••••••••" aria-describedby="password-help"><button class="login-eye" type="button" data-act="password-visibility" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2.5 12s3.5-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.5 5.5-9.5 5.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.5"/></svg></button></div><p class="login-assist" id="password-help">Optional demo field; nothing is sent or saved.</p><p class="hint" id="emailhint" aria-live="polite"></p><button class="btn btn-primary" type="submit">Continue to demo ${ico('arrow',16)}</button><button class="btn btn-ghost alt" type="button" data-act="demo-login">Continue as demo user</button></form><div class="secured">Frontend demo · no live authentication</div></div><p class="small" style="text-align:center;margin-top:16px"><a href="#home">Back to start</a> · <a href="#privacy">Privacy</a> · <a href="#terms">Terms</a></p></div></main></div>${footer()}</div>`;

/* ---------- FRONT PAGE ---------- */
const validUrl=v=>{try{const u=new URL(v);if(!/^https?:$/.test(u.protocol))return false;const d=PAPERS[S.paper].domain;return d?(u.hostname===d||u.hostname.endsWith('.'+d)):true}catch(e){return false}};
const fdate=d=>new Date(d).toLocaleString(language==='nb'?'nb-NO':'en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
function projectsHtml(){
 if(!S.projects.length)return `<div class="card empty">No projects have been created yet.</div>`;
 return S.projects.map(p=>{
  const del=S.confirm===p.id?`<div class="confirm"><span>Delete?</span><button class="btn btn-primary" style="min-height:32px;padding:0 12px" data-act="delyes" data-id="${p.id}">Delete</button><button class="btn btn-ghost" style="min-height:32px;padding:0 12px" data-act="delno">Keep</button></div>`:`<button class="del" data-act="del" data-id="${p.id}" aria-label="Delete project">${ico('trash',17)}</button>`;
  return `<article class="proj card"><button class="thumb" data-act="open" data-id="${p.id}" data-to="storyboard" aria-label="Open storyboard">${artSvg(IMAGES[p.scenes[0].img].art)}</button>
  <div style="min-width:0"><a class="proj-title" href="#storyboard" data-act="open" data-id="${p.id}" data-to="storyboard">${esc(p.title)}</a><div class="meta">${esc(p.author)} · ${PAPERS[p.paper].name}</div><div class="meta">${language==='nb'?'Opprettet':'Created'} ${fdate(p.created)}</div></div>
  <div class="proj-actions"><button class="ib" data-act="open" data-id="${p.id}" data-to="storyboard" title="Storyboard" aria-label="Open storyboard">${ico('doc',18)}</button><button class="ib" data-act="open" data-id="${p.id}" data-to="voiceover" ${p.done.vo?'':'disabled'} title="Voice recording" aria-label="Open voice recording">${ico('mic',18)}</button><button class="ib" data-act="open" data-id="${p.id}" data-to="result" ${p.done.vid?'':'disabled'} title="Final video" aria-label="Open final video">${ico('film',18)}</button></div>${del}</article>`}).join('')}
VIEWS.app=()=>{
 const p=PAPERS[S.paper];
 return shell(`<div class="page-head page-head--new"><p class="eyebrow">The newsroom desk / New story</p><h1 class="h1">New video</h1><p class="sub">${language==='nb'?(p.name==='NewsMotion'?'Lag en stående nyhetsvideo av en artikkel.':`Lag en stående nyhetsvideo av en artikkel fra ${p.name}.`):`Create a vertical news video from a ${p.name==='NewsMotion'?'news':p.name} article.`}</p></div>
 <section class="panel" data-paper="${S.paper}"><div class="panel-band"><span class="panel-name ${p.cls}">${p.name}</span><span class="panel-tag">Article to video</span></div>
 <form class="panel-body" id="urlform" novalidate><label class="lbl" for="url">${language==='nb'?`Nettadresse til artikkel${p.name==='NewsMotion'?'':' fra '+p.name}`:(p.name==='NewsMotion'?'Article':p.name+' article')+' URL'}</label><input id="url" class="inp" type="url" inputmode="url" autocomplete="off" placeholder="https://www.${p.domain||'example.com'}/…" value="${esc(S.url)}"><p class="hint" id="urlhint" aria-live="polite"></p>
 <div class="row"><button class="btn btn-paper" id="urlgo" type="submit" disabled>Continue ${ico('arrow')}</button><button type="button" class="btn btn-quiet" data-act="example">Use an example link</button></div></form></section>
 <section class="recent" id="recent"><h2 class="eyebrow">Recent projects</h2>${projectsHtml()}</section>`,'app');
};
MOUNT.app=()=>{checkUrl()};
function checkUrl(){
 const i=$('#url');if(!i)return;const v=i.value.trim(),ok=validUrl(v);
 $('#urlgo').disabled=!ok;const h=$('#urlhint');
 if(!v){h.textContent='';h.className='hint'}
 else if(!ok){h.textContent=PAPERS[S.paper].domain?(language==='nb'?`Dette ser ikke ut som en lenke fra ${PAPERS[S.paper].name}. Bruk en nettadresse fra ${PAPERS[S.paper].domain}.`:`This doesn't look like a ${PAPERS[S.paper].name} link. Use a URL from ${PAPERS[S.paper].domain}.`):text('Enter a full web address starting with https://');h.className='hint bad'}
 else{h.textContent='Looks good.';h.className='hint'}
}
function generate(){
 const body=$('#urlform');const steps=['Reading the article','Picking images','Drafting scenes','Rendering scene previews'];
 body.className='gen';body.innerHTML=`<h2 class="h3">Generating storyboard</h2><ol>${steps.map((s,i)=>`<li data-i="${i}"><i>${ico('check',12)}</i>${s}</li>`).join('')}</ol>`;
 const lis=$$('li',body);let k=0;
 const tick=()=>{lis.forEach((l,j)=>{l.className=j<k?'done':j===k?'on':''});if(k>=steps.length){const p=makeProject(S.paper,$('#url')?S.url:'');S.projects.unshift(p);S.cur=p;S.url='';go('storyboard');return}k++;T.set(tick,k===1?500:850)};
 tick();
}

/* ---------- STORYBOARD ---------- */
const fontOf=id=>FONTS.find(f=>f.id===id)||FONTS[0];
function sceneHtml(p,i){
 const s=p.scenes[i];
 return `<div class="insert"><button class="ib" data-act="add" data-i="${i}" aria-label="${text('Insert a scene here')}">${ico('plus',16)}</button></div>
 <article class="scene card" data-i="${i}"><div class="scene-form"><div class="scene-h"><button class="ib" data-act="rm" data-i="${i}" aria-label="${text('Remove scene')} ${i+1}">${ico('x',16)}</button><h3>${text('Scene')} ${i+1}</h3></div>
 <label class="lbl" for="img-${i}">Image</label><select class="inp" id="img-${i}" data-bind="img" data-i="${i}">${IMAGES.map((m,k)=>`<option value="${k}" ${k===s.img?'selected':''}>${language==='nb'?'Bilde':'img'}${k+1} — ${m.cap}</option>`).join('')}</select>
 <label class="lbl" for="mo-${i}">Motion</label><select class="inp" id="mo-${i}" data-bind="motion" data-i="${i}">${MOTIONS.map(m=>`<option value="${m[0]}" ${m[0]===s.motion?'selected':''}>${m[1]}</option>`).join('')}</select>
 <label class="lbl" for="tx-${i}">Narration</label><textarea class="inp" id="tx-${i}" rows="4" data-bind="text" data-i="${i}">${esc(s.text)}</textarea>
 <div class="status" data-st="${i}"><span class="st"><i></i>video: ready</span><span class="st"><i></i>overlay: ready</span></div></div>
 <div class="pv"><button class="ib" data-act="img" data-d="-1" data-i="${i}" aria-label="Previous image">${ico('prev',16)}</button>${phoneHtml(`data-ph="${i}"`)}<button class="ib" data-act="img" data-d="1" data-i="${i}" aria-label="Next image">${ico('next',16)}</button></div></article>`}
const ctrlSel=(k,lab,val,idLabel)=>`<div><span class="lbl" id="l-${k}">${text(lab)}</span><div class="sel" role="group" aria-labelledby="l-${k}"><button class="ib" data-act="${k}" data-d="-1" aria-label="${text('Previous')} ${text(lab).toLocaleLowerCase(language==='nb'?'nb-NO':'en-GB')}">${ico('prev',16)}</button><output id="o-${k}">${val}</output><button class="ib" data-act="${k}" data-d="1" aria-label="${text('Next')} ${text(lab).toLocaleLowerCase(language==='nb'?'nb-NO':'en-GB')}">${ico('next',16)}</button></div></div>`;
VIEWS.storyboard=()=>{
 const p=S.cur,c=p.caption;
 const act=`<div class="actionbar"><div class="wrap ab-in"><div class="ab-left"><button class="btn btn-soft" data-act="ai-voice">${ico('wave')} AI voice</button><div class="sel voice" role="group" aria-label="Voice"><button class="ib" data-act="voice" data-d="-1" aria-label="Previous voice">${ico('prev',16)}</button><output id="o-voice">${p.voice}</output><button class="ib" data-act="voice" data-d="1" aria-label="Next voice">${ico('next',16)}</button></div></div><div class="ab-right"><a class="btn btn-ghost" href="#app">Back</a><button class="btn btn-primary" data-act="to-vo">Voiceover recording ${ico('arrow')}</button></div></div></div>`;
 return shell(`<div class="sb" data-fx="${c.fx}">
 <div class="sb-head"><div><p class="eyebrow">Storyboard · Example article</p><h1 class="h1">${esc(p.title)}</h1><p class="sub">${esc(p.subtitle)}</p></div>
  <div class="sb-side"><div class="meter" id="meter"></div><button class="btn btn-ghost" id="resetsb" data-act="reset-sb" disabled>${ico('reset',16)} Reset to original</button></div></div>
 <section class="capstyle card" aria-labelledby="capH"><div class="capstyle-h"><h2 class="h3" id="capH">Caption style</h2><span class="small" style="margin:0">Applies to every scene</span></div><div class="ctrl-grid">
  ${ctrlSel('font','Font',fontOf(c.font).label)}
  ${ctrlSel('fx','Caption effect',(FX.find(f=>f[0]===c.fx)||FX[0])[1])}
  <div><label class="lbl" for="c-color">Font color</label><div class="colorbox"><input type="color" id="c-color" value="${c.color.toLowerCase()}" data-bind="cap" data-k="color" aria-label="Font colour picker"><input class="hex" id="c-colorx" value="${c.color}" maxlength="7" data-bind="cap" data-k="color" data-hex="1" aria-label="Font colour hex"></div></div>
  <div><label class="lbl" for="c-bg">Caption background color</label><div class="colorbox"><input type="color" id="c-bg" value="${c.bg.toLowerCase()}" data-bind="cap" data-k="bg" aria-label="Background colour picker"><input class="hex" id="c-bgx" value="${c.bg}" maxlength="7" data-bind="cap" data-k="bg" data-hex="1" aria-label="Background colour hex"></div></div>
  <div><label class="lbl" for="c-size">Font size</label><div class="range"><input type="range" id="c-size" min="32" max="120" value="${c.size}" data-bind="cap" data-k="size"><output id="o-size">${c.size} px</output></div></div>
  <div><label class="lbl" for="c-opacity">Background opacity</label><div class="range"><input type="range" id="c-opacity" min="0" max="1" step="0.01" value="${c.opacity}" data-bind="cap" data-k="opacity"><output id="o-opacity">${c.opacity.toFixed(2)}</output></div><p class="small">0 = transparent · 1 = opaque</p></div>
 </div></section>
 <div id="scenes">${p.scenes.map((_,i)=>sceneHtml(p,i)).join('')}<div class="insert"><button class="ib" data-act="add" data-i="${p.scenes.length}" aria-label="Add a scene at the end">${ico('plus',16)}</button></div></div></div>`,'storyboard',true,act);
};
function applyCaption(){
 const c=S.cur.caption,sb=$('.sb');if(!sb)return;const f=fontOf(c.font);
 sb.style.setProperty('--cap-color',c.color);sb.style.setProperty('--cap-bg',hexRgba(c.bg,c.opacity));sb.style.setProperty('--cap-size',c.size);
 sb.style.setProperty('--cap-font',f.css);sb.style.setProperty('--cap-w',f.w);sb.dataset.fx=c.fx;
}
function paintScene(i){const s=S.cur.scenes[i],el=$(`[data-ph="${i}"]`);if(el)setPhone(el,s.img,s.motion,chunks(s.text,4)[0])}
function busy(i){
 const el=i==null?$$('[data-st]'):[$(`[data-st="${i}"]`)];
 el.forEach(e=>{if(!e)return;e.innerHTML='<span class="st busy"><i></i>video: ready</span><span class="st busy"><i></i>overlay: updating</span>';clearTimeout(e._t);e._t=setTimeout(()=>{e.innerHTML='<span class="st"><i></i>video: ready</span><span class="st"><i></i>overlay: ready</span>'},900)});
 dirty();
}
function dirty(){
 const p=S.cur,b=$('#resetsb');if(b)b.disabled=JSON.stringify({s:p.scenes,c:p.caption})===JSON.stringify(p.orig);
 meter();
}
function meter(){
 const p=S.cur,t=total(p),el=$('#meter');if(!el)return;
 const st=t<30?['warn',`Short. Add narration to reach 0:30.`]:t>180?['warn','Over 3:00. Trim some scenes.']:['ok','Within the 0:30 – 3:00 range.'];
 el.innerHTML=`<div class="meter-top"><span>Estimated length</span><b>${fmt(t)}</b></div><div class="track"><div class="zone"></div><div class="mk" style="left:calc(${Math.min(100,t/180*100)}% - 2px)"></div></div><div class="meter-scale"><span>0:00</span><span>0:30</span><span>3:00</span></div><p class="small"><span class="pill ${st[0]}"><i></i>${st[1]}</span></p>`;
}
MOUNT.storyboard=()=>{applyCaption();S.cur.scenes.forEach((_,i)=>paintScene(i));dirty();};
function cycle(arr,cur,d){return (cur+d+arr.length)%arr.length}

/* ---------- VOICEOVER ---------- */
let V=null;
function freshV(p){return {pid:p.id,rec:false,has:false,t:0,peaks:[],play:false,pt:0,stash:null,include:false,tr:0,mvol:25,duck:true,mplay:false,mp:0,ver:[],busy:false}}
const lines=p=>p.scenes.map(s=>s.text).concat([closing(p)]);
VIEWS.voiceover=()=>{
 const p=S.cur;if(!V||V.pid!==p.id)V=freshV(p);
 const L=lines(p);if(V.ver.length!==L.length)V.ver=L.map(()=> 'pending');
 const sent=L.map((t,i)=>`<span class="sent" data-sent="${i}">${esc(t)}</span>`).join(' ');
 return shell(`<div class="page-head"><p class="eyebrow">Voice recording</p><h1 class="h1" style="margin-top:10px">Record the voiceover</h1><p class="sub">Read the script aloud. NewsMotion checks your recording against each scene. In this prototype the microphone is simulated.</p></div>
 <div class="vo-grid"><div class="vo-col">
  <section class="card card-p"><h2 class="h3">Final voiceover script</h2><p class="script" id="script">${sent}</p></section>
  <section class="card card-p"><div class="recwrap"><div class="rec" id="recbox"><canvas id="wave" aria-label="Recording waveform"></canvas><div class="line"></div><div class="timer"><i></i><span id="rtime">0:00</span></div></div><div class="undo"><button class="ib" id="b-undo" data-act="undo" aria-label="Undo take" disabled>${ico('undo',16)}</button><button class="ib" id="b-redo" data-act="redo" aria-label="Redo take" disabled>${ico('redo',16)}</button></div></div>
  <div class="recbtns"><button class="btn btn-primary" id="b-rec" data-act="rec">${ico('rec',16)} Record</button><button class="btn btn-ghost" id="b-play" data-act="play" disabled>${ico('play',14)} Play</button><button class="btn btn-ghost" id="b-reset" data-act="vreset" disabled>Reset</button><label class="chk"><input type="checkbox" id="inc" data-bind="inc"> Include background music in playback <small>Preview only</small></label></div></section>
  <section class="card card-p"><div class="music-top"><div><p class="eyebrow">Background music</p><h2 class="h3" style="margin-top:6px" id="mname">${TRACKS[V.tr]}</h2></div><div class="sel"><button class="ib" data-act="mprev" aria-label="Previous track">${ico('prev',16)}</button><button class="ib" data-act="mnext" aria-label="Next track">${ico('next',16)}</button></div></div>
  <div class="music-bar"><button class="ib" id="b-mplay" data-act="mplay" aria-label="Play music preview">${ico('play',14)}</button><canvas id="mwave" aria-label="Music waveform"></canvas></div>
  <div class="mix"><div><label class="lbl" for="mvol" style="margin:0">Background music volume</label></div><div class="range" style="min-width:200px"><input type="range" id="mvol" min="0" max="100" value="${V.mvol}" data-bind="mvol"><output id="o-mvol">${V.mvol}%</output></div>
  <div><span class="lbl" style="margin:0">Ducking</span><p class="small" style="margin:2px 0 0">Lowers the music while the voice speaks.</p></div><label class="chk" style="justify-self:end"><input type="checkbox" id="duck" data-bind="duck" ${V.duck?'checked':''}> On</label></div></section>
 </div>
 <aside class="vo-col"><section class="card card-p"><h2 class="h3">Voice-over verification</h2><div class="vlist" id="vlist"></div><p class="vstat" id="vstat">Record a voice-over to begin verification.</p><button class="btn btn-ghost" id="b-retry" data-act="retry" style="margin-top:12px" disabled>${ico('reset',16)} Retry verification</button></section></aside></div>
 <div class="navrow"><a class="btn btn-ghost" href="#storyboard">Back</a><button class="btn btn-primary" id="b-cont" data-act="vcont" disabled>Continue ${ico('arrow')}</button></div>`,'voiceover',true);
};
function pill(st){return st==='verified'?'<span class="pill ok"><i></i>Verified</span>':st==='checking'?'<span class="pill warn"><i></i>Checking</span>':'<span class="pill">Pending</span>'}
function vlist(){
 const p=S.cur,L=lines(p);
 $('#vlist').innerHTML=L.map((t,i)=>`<div class="vrow ${V.ver[i]==='verified'?'ok':V.ver[i]==='checking'?'chk2':''}"><div class="vrow-h"><b>${i<p.scenes.length?text('Scene')+' '+(i+1):text('Closing')}</b>${pill(V.ver[i])}</div><div class="vrow-a"><button class="btn btn-primary" data-act="vrec" data-i="${i}" ${V.busy?'disabled':''}>Record</button><button class="btn btn-ghost" data-act="vplay" data-i="${i}" ${V.ver[i]==='verified'?'':'disabled'}>Play</button><button class="btn btn-ghost" data-act="vres" data-i="${i}" ${V.ver[i]==='pending'?'disabled':''}>Reset</button></div><p>${esc(t)}</p></div>`).join('');
 const all=V.ver.every(v=>v==='verified'),any=V.ver.some(v=>v!=='pending');
 $('#b-cont').disabled=!all;$('#b-retry').disabled=V.busy||!V.has;
 $('#vstat').textContent=all?'All scenes match the script. Ready to continue.':V.busy?'Checking your recording against the script…':any?'Some scenes still need a take.':'Record a voice-over to begin verification.';
}
function drawWave(cv,peaks,o={}){
 if(!cv)return;const dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
 if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 const cs=getComputedStyle(cv),c1=cs.getPropertyValue('--wv').trim()||'#7f93ab',c2=cs.getPropertyValue('--wv2').trim()||'#e5505b';
 const bw=3,gap=2,n=Math.max(1,Math.floor(w/(bw+gap)));
 let src;if(o.fit&&peaks.length){src=[];for(let k=0;k<n;k++)src.push(peaks[Math.floor(k*peaks.length/n)])}else src=peaks.slice(-n);
 src.forEach((v,k)=>{const bh=Math.max(3,v*h*.86);g.fillStyle=(o.pos!=null&&k/n<=o.pos)?c2:c1;g.fillRect(k*(bw+gap),(h-bh)/2,bw,bh)});
}
const musicPeaks=i=>{const r=rng(40+i*7);const a=[];let v=.4;for(let k=0;k<160;k++){v=Math.max(.12,Math.min(.95,v+(r()-.5)*.35));a.push(v)}return a};
function redrawVoice(){
 drawWave($('#wave'),V.peaks,{pos:V.play?V.pt/Math.max(.1,V.t):null,fit:!V.rec&&V.has});
 drawWave($('#mwave'),musicPeaks(V.tr),{fit:true,pos:V.mplay||V.mp?V.mp:null});
}
function sentHi(t){const L=lines(S.cur);let acc=0,idx=-1;for(let i=0;i<L.length;i++){acc+=secs(L[i]);if(t<acc){idx=i;break}}$$('.sent').forEach((s,i)=>s.classList.toggle('on',i===idx))}
function setRecUi(){
 const rb=$('#b-rec');rb.innerHTML=V.rec?`${ico('stop',16)} Stop`:`${ico('rec',16)} ${V.has?'Record again':'Record'}`;
 $('#recbox').classList.toggle('live',V.rec);
 $('#b-play').disabled=!V.has||V.rec;$('#b-play').innerHTML=V.play?`${ico('pause',14)} Pause`:`${ico('play',14)} Play`;
 $('#b-reset').disabled=(!V.has&&!V.rec);$('#b-undo').disabled=!V.has||V.rec;$('#b-redo').disabled=!V.stash||V.rec;
 $('#rtime').textContent=fmt(V.play?V.pt:V.t);
}
function startRec(){
 V.rec=true;V.has=false;V.peaks=[];V.t=0;V.play=false;V.ver=V.ver.map(()=>'pending');vlist();setRecUi();
 const lim=total(S.cur)+2;
 T.every(()=>{if(!V.rec)return;V.t+=.07;const a=.18+.55*Math.abs(Math.sin(V.t*2.7))*(.6+.4*Math.random())+.12*Math.random();V.peaks.push(Math.min(.95,a));sentHi(V.t);redrawVoice();$('#rtime').textContent=fmt(V.t);if(V.t>=lim)stopRec()},70);
}
function stopRec(){if(!V.rec)return;V.rec=false;V.has=V.t>.5;V.stash=null;setRecUi();redrawVoice();$$('.sent').forEach(s=>s.classList.remove('on'));if(V.has)verifyAll()}
function verifyAll(){
 V.busy=true;let i=0;const n=V.ver.length;V.ver=V.ver.map(()=>'pending');
 const step=()=>{if(i>0)V.ver[i-1]='verified';if(i<n)V.ver[i]='checking';vlist();if(i>=n){V.busy=false;vlist();return}i++;T.set(step,420)};
 step();
}
function playTake(){
 if(V.play){V.play=false;setRecUi();redrawVoice();return}
 V.play=true;if(V.pt>=V.t)V.pt=0;setRecUi();
 T.every(()=>{if(!V.play)return;V.pt+=.07;sentHi(V.pt);redrawVoice();$('#rtime').textContent=fmt(V.pt);if(V.pt>=V.t){V.play=false;V.pt=0;$$('.sent').forEach(s=>s.classList.remove('on'));setRecUi();redrawVoice()}},70);
}
MOUNT.voiceover=()=>{vlist();setRecUi();redrawVoice();if(V.has){$('#b-retry').disabled=V.busy}
 window.onresize=()=>{if(route()==='voiceover')redrawVoice()};
 if(V.mplay)musicTick();
};
function musicTick(){V.mplay=true;T.every(()=>{if(!V.mplay)return;V.mp+=.004;if(V.mp>=1){V.mp=0;V.mplay=false;const b=$('#b-mplay');if(b)b.innerHTML=ico('play',14)}redrawVoice()},60)}

/* ---------- RESULT ---------- */
let R=null,PL=null;
function sceneTimes(p){const a=[];let t=0;p.scenes.forEach((s,i)=>{const d=secs(s.text);a.push({t0:t,d,img:s.img,motion:s.motion,text:s.text});t+=d});const d=secs(closing(p));a.push({t0:t,d,img:3,motion:'zoom-in',text:closing(p)});return {a,total:t+d}}
VIEWS.result=()=>{
 const p=S.cur;
 if(S.renderNext||!R||R.pid!==p.id){R={pid:p.id,phase:S.renderNext||!p.done.vid?'render':'done',pct:p.done.vid&&!S.renderNext?100:0}}
 S.renderNext=false;
 return R.phase==='render'?renderHtml(p):doneHtml(p);
};
function renderHtml(p){return shell(`<div class="page-head"><h1 class="h1">Creating video</h1></div><section class="card render"><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(R.pct)}" id="pbar"><b id="pfill" style="width:${R.pct}%"></b></div><p id="pmsg" style="margin:0 0 14px">Preparing scenes</p><a href="#storyboard" style="color:var(--accent-text)">Back to storyboard</a></section>`,'result')}
function doneHtml(p){
 const st=sceneTimes(p),vo=lines(p).join(' ');
 return shell(`<div class="page-head"><p class="eyebrow">Final video</p><h1 class="h1" style="margin-top:10px">Your video</h1></div>
 <div class="res-grid"><div class="player"><div class="device"><div class="phone" id="plphone" data-fx="${p.caption.fx}"><div class="segs">${st.a.map(()=>'<i><b></b></i>').join('')}</div><div class="art" data-motion="none"></div><div class="cap"><span></span></div></div></div>
 <div class="pl-ctl"><button class="ib" id="plbtn" data-act="plplay" aria-label="Play">${ico('play',14)}</button><input type="range" id="plseek" min="0" max="${Math.round(st.total*10)}" value="0" aria-label="Seek" data-bind="seek"><output id="pltime">0:00 / ${fmt(st.total)}</output></div></div>
 <div class="res-side"><section class="card card-p"><h2 class="h3">Voice-over text</h2><p class="muted" style="margin:10px 0 0">${esc(vo)}</p></section>
 <dl class="dl"><dt>Format</dt><dd>9:16 vertical, 1080 × 1920</dd><dt>Length</dt><dd>${fmt(st.total)}</dd><dt>Voice</dt><dd>${p.mode==='tts'?text('AI voice')+' · '+esc(p.voice):text('Recorded voiceover')}</dd><dt>Newsroom</dt><dd>${PAPERS[p.paper].name}</dd></dl>
 <div class="row"><button class="btn btn-primary" data-act="download">${ico('download',16)} Download video</button><a class="btn btn-ghost" href="#storyboard">Back</a><a class="btn btn-quiet" href="#app">New video</a></div></div></div>`,'result',true);
}
MOUNT.result=()=>{
 const p=S.cur;
 if(R.phase==='render'){
  const msg=['Preparing scenes','Rendering video','Mixing audio','Finalising'];let pct=R.pct;
  T.every(()=>{pct=Math.min(100,pct+2+Math.random()*3);$('#pfill').style.width=pct+'%';$('#pbar').setAttribute('aria-valuenow',Math.round(pct));$('#pmsg').textContent=msg[pct<28?0:pct<72?1:pct<95?2:3];
   R.pct=pct;
   if(pct>=100){T.clear();p.done.vid=true;T.set(()=>{R.phase='done';render(true)},300)}},120);
 }else{
  const st=sceneTimes(p);PL={t:0,play:false,i:-1,st};
  const ph=$('#plphone'),c=p.caption,f=fontOf(c.font);
  ph.style.setProperty('--cap-color',c.color);ph.style.setProperty('--cap-bg',hexRgba(c.bg,c.opacity));ph.style.setProperty('--cap-size',c.size);ph.style.setProperty('--cap-font',f.css);ph.style.setProperty('--cap-w',f.w);
  plShow(true);
 }
};
function plShow(force){
 const ph=$('#plphone');if(!ph)return;const {st,t}=PL;
 let i=st.a.findIndex((s,k)=>t<s.t0+s.d||k===st.a.length-1);
 const s=st.a[i],rel=(t-s.t0)/s.d,ch=chunks(s.text,4),sub=Math.min(ch.length-1,Math.floor(rel*ch.length));
 const key=i+':'+sub;
 if(force||PL.key!==key){const imgChanged=PL.i!==i;PL.key=key;
  if(imgChanged||force){setPhone(ph,s.img,PL.play||force?s.motion:'none',ch[sub])}else{const cs=$('.cap span',ph);cs.textContent=ch[sub];replay(cs)}
  PL.i=i;$$('.segs i',ph).forEach((e,k)=>{e.className=k<i?'done':'';if(k===i){e.className='';e.firstElementChild.style.width=Math.round(rel*100)+'%'}else e.firstElementChild.style.width=''})}
 else{const seg=$$('.segs i',ph)[i];if(seg)seg.firstElementChild.style.width=Math.round(rel*100)+'%'}
 $('#plseek').value=Math.round(t*10);$('#pltime').textContent=fmt(t)+' / '+fmt(st.total);
}
function plPlay(){
 if(PL.play){PL.play=false;$('#plbtn').innerHTML=ico('play',14);return}
 if(PL.t>=PL.st.total-.2)PL.t=0;PL.play=true;$('#plbtn').innerHTML=ico('pause',14);
 T.every(()=>{if(!PL.play)return;PL.t+=.1;if(PL.t>=PL.st.total){PL.t=PL.st.total-.01;PL.play=false;$('#plbtn').innerHTML=ico('play',14)}plShow()},100);
}

/* ---------- LEGAL ---------- */

const ph=t=>esc(t).replace(/\[(.+?)\]/g,'<mark class="ph">[$1]</mark>');
VIEWS.privacy=()=>legalView('privacy');VIEWS.terms=()=>legalView('terms');VIEWS.legal=()=>legalView('legal');
const publicHeader=(showSignIn=true)=>`<header class="appbar"><div class="wrap appbar-in"><a class="brand" href="#home" aria-label="NewsMotion home">${wordmark()}</a>${showSignIn?'<div class="appbar-right"><a class="btn btn-ghost" style="background:transparent;color:#fff;border-color:#2C4562" href="#login">Sign in</a></div>':''}</div></header>`;

/* ---------- FAQ + CONTACT ---------- */

VIEWS.faq=()=>`<div class="app">${publicHeader()}<main class="page legal"><p class="eyebrow">FAQ</p><h1 class="h1" style="margin-top:12px">Frequently asked questions</h1><p class="sub">Short answers about how NewsMotion works. Can't find yours? <a href="#contact">Contact the team</a>.</p>
 <div class="faq">${faqCopy().map((f,i)=>`<details class="faq-i" name="faq"${i===0?' open':''}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></main>${footer()}</div>`;
VIEWS.contact=()=>`<div class="app">${publicHeader()}<main class="page"><div class="contact-grid">
 <div><p class="eyebrow">Contact</p><h1 class="h1" style="margin-top:12px">Talk to the team</h1><p class="sub">Ask a question, tell us about your newsroom or request a demo. Write to us and we will pick it up from there.</p>
  <div class="mailbox"><span class="lbl">Email</span><div class="mailrow"><code id="mailaddr">${MAIL}</code><button class="btn btn-ghost" type="button" data-act="copymail">Copy address</button></div></div></div>
 <form class="card card-p cform" id="cform" novalidate>
  <div><label class="lbl" for="c-name">Your name</label><input class="inp" id="c-name" autocomplete="name" data-bind="mail"></div>
  <div><label class="lbl" for="c-paper">Newspaper</label><input class="inp" id="c-paper" autocomplete="organization" data-bind="mail"></div>
  <div><label class="lbl" for="c-topic">What is it about?</label><select class="inp" id="c-topic" data-bind="mail"><option value="demo">Demo for our newsroom</option><option value="pricing">Pricing</option><option value="support">Support</option><option value="other">Something else</option></select></div>
  <div><label class="lbl" for="c-msg">Message</label><textarea class="inp" id="c-msg" rows="6" data-bind="mail"></textarea></div>
  <div><a class="btn btn-primary" id="c-mail" href="mailto:${MAIL}">Write email ${ico('arrow')}</a><p class="hint">This opens your email app with the message filled in. If nothing opens, copy our address and write to us from your own email.</p></div>
 </form></div></main>${footer()}</div>`;
MOUNT.contact=()=>BIND.mail();
function mailHref(){
 const g=id=>(($('#'+id)||{}).value||'').trim(),l=[];
 if(g('c-name'))l.push(text('Name')+': '+g('c-name'));if(g('c-paper'))l.push(text('Newspaper')+': '+g('c-paper'));if(l.length)l.push('');l.push(g('c-msg'));
 return `mailto:${MAIL}?subject=${encodeURIComponent('NewsMotion: '+($('#c-topic')?.selectedOptions[0]?.textContent||''))}&body=${encodeURIComponent(l.join('\n'))}`}

function legalView(k){
 const LEGAL=legalCopy(),d=LEGAL[k];
 return `<div class="app">${publicHeader()}
 <main class="page legal"><nav class="legal-tabs" aria-label="Legal pages">${Object.entries(LEGAL).map(([id,v])=>`<a href="#${id}" ${id===k?'aria-current="page"':''}>${v.title}</a>`).join('')}</nav>
 <p class="eyebrow">Last updated 12 November 2026</p><h1 class="h1" style="margin-top:12px">${d.title}</h1><p class="sub">${d.intro}</p>
 <div class="draft">${ico('info',20)}<span>Draft for legal review. Text in brackets must be completed or confirmed before launch.</span></div>
 ${d.sec.map(s=>`<h2>${s[0]}</h2>${s[1].map(t=>`<p>${ph(t)}</p>`).join('')}`).join('')}</main>${footer()}</div>`}

/* ---------- actions ---------- */
const byId=id=>S.projects.find(p=>p.id===id);
const ACT={
 language(){
  const inputs=$$('input[id],textarea[id],select[id]').map(el=>({id:el.id,value:el.value,checked:el.checked}));
  const url=new URL(location.href),next=language==='nb'?'en':'nb';
  if(next==='en')url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  history.replaceState(history.state,'',url.pathname+url.search+url.hash);
  language=next;refreshLabels();render(true);
  for(const {id,value,checked} of inputs){const el=document.getElementById(id);if(el){el.value=value;if(el.type==='checkbox')el.checked=checked}}
  if(route()==='contact')BIND.mail();
  if(route()==='app')checkUrl();
 },
 menu(t){const m=t.dataset.m;S.menu=S.menu===m?null:m;refreshHeader()},
 setpaper(t){S.paper=t.dataset.k;S.menu=null;S.url='';render(true)},
 logout(){S.menu=null;go('home')},
 projects(){S.menu=null;refreshHeader();if(route()==='app'){setTimeout(()=>$('#recent')&&$('#recent').scrollIntoView({behavior:'smooth'}),0)}},
 'brand-top'(t,e){if(route()!==t.hash.slice(1))return;e.preventDefault();
  const immediate=matchMedia('(prefers-reduced-motion: reduce)').matches||document.visibilityState!=='visible';
  if(window.__nmLenis)window.__nmLenis.scrollTo(0,{immediate});
  else if(immediate)window.scrollTo(0,0);
  else window.scrollTo({top:0,behavior:'smooth'});
 },
 scroll(t){const e=$(t.dataset.t);if(!e)return;
  if(window.__nmLenis)window.__nmLenis.scrollTo(e,{offset:-($('.lp-bar')?.offsetHeight||0)-12});
  else e.scrollIntoView({behavior:'smooth',block:'start'});
 },
 'demo-login'(){go('app')},
 'password-visibility'(t){const field=$('#demo-password');if(!field)return;const show=field.type==='password';field.type=show?'text':'password';t.setAttribute('aria-pressed',String(show));t.setAttribute('aria-label',text(show?'Hide password':'Show password'))},
 async copymail(){const el=$('#mailaddr');try{await navigator.clipboard.writeText(MAIL);toast('Address copied')}catch(e){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Press Ctrl+C or ⌘C to copy the address')}},
 example(){const i=$('#url');i.value=PAPERS[S.paper].example;S.url=i.value;checkUrl();i.focus()},
 open(t,e){const p=byId(t.dataset.id);if(!p)return;e.preventDefault();S.cur=p;S.paper=p.paper;go(t.dataset.to)},
 del(t){S.confirm=t.dataset.id;$('#recent').innerHTML='<h2 class="eyebrow">Recent projects</h2>'+projectsHtml()},
 delno(){S.confirm=null;$('#recent').innerHTML='<h2 class="eyebrow">Recent projects</h2>'+projectsHtml()},
 delyes(t){S.projects=S.projects.filter(p=>p.id!==t.dataset.id);if(S.cur&&S.cur.id===t.dataset.id)S.cur=null;S.confirm=null;$('#recent').innerHTML='<h2 class="eyebrow">Recent projects</h2>'+projectsHtml();toast('Project deleted')},
 /* storyboard */
 font(t){const c=S.cur.caption,i=cycle(FONTS,FONTS.findIndex(f=>f.id===c.font),+t.dataset.d);c.font=FONTS[i].id;$('#o-font').textContent=FONTS[i].label;applyCaption();busy();replayAll()},
 fx(t){const c=S.cur.caption,i=cycle(FX,FX.findIndex(f=>f[0]===c.fx),+t.dataset.d);c.fx=FX[i][0];$('#o-fx').textContent=FX[i][1];applyCaption();busy();replayAll()},
 voice(t){const p=S.cur;p.voice=VOICES[cycle(VOICES,VOICES.indexOf(p.voice),+t.dataset.d)];$('#o-voice').textContent=p.voice},
 img(t){const i=+t.dataset.i,s=S.cur.scenes[i];s.img=cycle(IMAGES,s.img,+t.dataset.d);$('#img-'+i).value=s.img;paintScene(i);busy(i)},
 rm(t){const p=S.cur;if(p.scenes.length<=1){toast('A video needs at least one scene.');return}p.scenes.splice(+t.dataset.i,1);render(true)},
 add(t){const p=S.cur,i=+t.dataset.i,prev=p.scenes[Math.max(0,i-1)];p.scenes.splice(i,0,{img:cycle(IMAGES,prev.img,1),motion:'auto',text:''});render(true);const e=$('#tx-'+i);if(e){e.focus();e.scrollIntoView({block:'center'})}},
 'reset-sb'(){const p=S.cur;p.scenes=clone(p.orig.scenes);p.caption=clone(p.orig.caption);render(true)},
 'ai-voice'(){const p=S.cur;p.mode='tts';S.renderNext=true;go('result')},
 'to-vo'(){go('voiceover')},
 /* voiceover */
 rec(){V.rec?stopRec():startRec()},
 play(){playTake()},
 vreset(){if(V.rec){V.rec=false}V.stash=V.has?{peaks:V.peaks,t:V.t}:null;V.has=false;V.peaks=[];V.t=0;V.pt=0;V.play=false;V.ver=V.ver.map(()=> 'pending');V.busy=false;T.clear();vlist();setRecUi();redrawVoice();$$('.sent').forEach(s=>s.classList.remove('on'))},
 undo(){V.stash={peaks:V.peaks,t:V.t};V.has=false;V.peaks=[];V.t=0;V.ver=V.ver.map(()=> 'pending');T.clear();V.busy=false;vlist();setRecUi();redrawVoice()},
 redo(){if(!V.stash)return;V.peaks=V.stash.peaks;V.t=V.stash.t;V.has=true;V.stash=null;setRecUi();redrawVoice();verifyAll()},
 mprev(){V.tr=cycle(TRACKS,V.tr,-1);$('#mname').textContent=TRACKS[V.tr];V.mp=0;redrawVoice()},
 mnext(){V.tr=cycle(TRACKS,V.tr,1);$('#mname').textContent=TRACKS[V.tr];V.mp=0;redrawVoice()},
 mplay(){if(V.mplay){V.mplay=false;$('#b-mplay').innerHTML=ico('play',14)}else{V.mplay=true;$('#b-mplay').innerHTML=ico('pause',14);musicTick();toast('Preview only. Audio playback is simulated in this prototype.')}},
 vrec(t){const i=+t.dataset.i;V.has=true;V.ver[i]='checking';V.busy=true;vlist();T.set(()=>{V.ver[i]='verified';V.busy=false;vlist()},1300)},
 vplay(t){const scene=+t.dataset.i<S.cur.scenes.length;if(language==='nb')toast(`Spiller av opptak for ${scene?'scene '+(+t.dataset.i+1):'avslutningen'} (simulert).`);else toast('Playing take for '+(scene?'scene '+(+t.dataset.i+1):'the closing')+' (simulated).')},
 vres(t){const i=+t.dataset.i;V.ver[i]='pending';vlist()},
 retry(){verifyAll()},
 vcont(){const p=S.cur;p.done.vo=true;p.mode='voice';S.renderNext=true;go('result')},
 /* result */
 plplay(){plPlay()},
 download(){toast('Downloads are turned off in this prototype.')}
};
function replayAll(){$$('.sb .cap span').forEach(replay)}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act]');
 if(t&&ACT[t.dataset.act]){ACT[t.dataset.act](t,e);return}
 if(S.menu&&!e.target.closest('.dd')){S.menu=null;refreshHeader()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.menu){S.menu=null;refreshHeader()}});
const BIND={
 img(t){const i=+t.dataset.i;S.cur.scenes[i].img=+t.value;paintScene(i);busy(i)},
 motion(t){const i=+t.dataset.i;S.cur.scenes[i].motion=t.value;paintScene(i);busy(i)},
 text(t){const i=+t.dataset.i;S.cur.scenes[i].text=t.value;paintScene(i);busy(i)},
 cap(t){
  const c=S.cur.caption,k=t.dataset.k;
  if(k==='color'||k==='bg'){let v=t.value.trim();if(t.dataset.hex){if(!v.startsWith('#'))v='#'+v;if(!/^#[0-9a-fA-F]{6}$/.test(v))return;$('#c-'+k).value=v.toLowerCase()}else{$('#c-'+k+'x').value=v.toUpperCase()}c[k]=v.toUpperCase()}
  if(k==='size'){c.size=+t.value;$('#o-size').textContent=c.size+' px'}
  if(k==='opacity'){c.opacity=+t.value;$('#o-opacity').textContent=c.opacity.toFixed(2)}
  applyCaption();busy()},
 mail(){const a=$('#c-mail');if(a)a.href=mailHref()},
 inc(t){V.include=t.checked},
 mvol(t){V.mvol=+t.value;$('#o-mvol').textContent=V.mvol+'%'},
 duck(t){V.duck=t.checked},
 seek(t){if(!PL)return;PL.t=+t.value/10;plShow(true)}
};
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.bind&&BIND[t.dataset.bind])BIND[t.dataset.bind](t,e);if(t.id==='url'){S.url=t.value;checkUrl()}});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='urlform'&&validUrl($('#url').value.trim()))generate();
 if(e.target.id==='loginform'){const v=$('#email').value.trim(),h=$('#emailhint');if(!/^\S+@\S+\.\S+$/.test(v)){h.textContent='Enter a valid email address.';h.className='hint bad';return}go('app')}
});
render();
initializeSmoothScroll();
startWelcomeIntro({route:route(),language,wordmark,root:$('#root')});
})();
