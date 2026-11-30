// Shared demo fixtures, newsroom settings, illustration generators, and formatting helpers.
const clone=o=>JSON.parse(JSON.stringify(o));
/* ---------- icons ---------- */
const P={
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 10 18.7l1-1"/>',
 doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 prev:'<path d="M15 5l-7 7 7 7"/>', next:'<path d="M9 5l7 7-7 7"/>',
 play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
 pause:'<path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h9a6 6 0 0 1 0 12h-3"/>',
 redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9h-9a6 6 0 0 0 0 12h3"/>',
 chev:'<path d="M6 9l6 6 6-6"/>', check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 reset:'<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>', wave:'<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>',
 music:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>',
 rec:'<circle cx="12" cy="12" r="6" fill="currentColor"/>', stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 scissors:'<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5L20 17M8 16.5L20 7"/>',
 type:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'
};
const ico=(n,s=18)=>`<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const wordmark=()=>`<span class="wm" role="img" aria-label="NewsMotion">NewsM<svg class="wm-o" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9.6 7.4v9.2l7.4-4.6z" fill="currentColor"/></svg>tion</span>`;
const flag=()=>`<svg class="flag" viewBox="0 0 22 16" aria-hidden="true"><rect width="22" height="16" fill="#BA0C2F"/><path d="M0 8h22M8 0v16" stroke="#fff" stroke-width="4"/><path d="M0 8h22M8 0v16" stroke="#00205B" stroke-width="2"/></svg>`;

/* ---------- sample imagery (illustrations standing in for article photos) ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296}}
const ART={
 city(){const r=rng(11);let s='<rect width="270" height="480" fill="#223f63"/><rect y="140" width="270" height="340" fill="#35567f" opacity=".7"/><rect y="270" width="270" height="210" fill="#d9946a" opacity=".5"/><circle cx="196" cy="300" r="46" fill="#f4b27c"/>';
  let x=-10;while(x<270){const w=26+r()*30,h=90+r()*190,y=480-h;s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#0f2037"/>`;
   for(let wy=y+10;wy<468;wy+=15)for(let wx=x+6;wx<x+w-8;wx+=10)if(r()>.66)s+=`<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="4" height="6" fill="#f3d58a" opacity=".85"/>`;x+=w+2}
  return s},
 portrait(){const r=rng(5);let s='<rect width="270" height="480" fill="#7d96b1"/><rect y="250" width="270" height="230" fill="#4f6783" opacity=".6"/>';
  for(let i=0;i<14;i++)s+=`<circle cx="${(r()*270).toFixed(0)}" cy="${(30+r()*300).toFixed(0)}" r="${(10+r()*26).toFixed(0)}" fill="#f3e3c7" opacity="${(.08+r()*.14).toFixed(2)}"/>`;
  s+='<path d="M-20 480c0-92 50-132 155-132s155 40 155 132z" fill="#e2711f"/><path d="M92 480V360M178 480V360" stroke="#e9eef2" stroke-width="9" opacity=".9"/><rect x="118" y="300" width="34" height="60" rx="14" fill="#c08c75"/><ellipse cx="135" cy="248" rx="50" ry="62" fill="#d4a58c"/><path d="M85 242c-4-52 28-78 56-76 34 2 52 30 46 78-10-26-30-40-52-40-22 0-40 12-50 38z" fill="#3b2d29"/>';
  return s},
 site(){let s='<rect width="270" height="480" fill="#c4d3e3"/><rect y="230" width="270" height="250" fill="#e6d8c4" opacity=".8"/><rect y="400" width="270" height="80" fill="#5b6b7d"/>';
  s+='<g fill="none" stroke="#3b4d63" stroke-width="3">';for(let i=0;i<4;i++)s+=`<rect x="${150+0}" y="${240+i*40}" width="100" height="40"/>`;s+='<path d="M150 240v160M200 240v160M250 240v160"/></g>';
  s+='<g stroke="#e8a020" stroke-width="5" fill="none"><path d="M70 410V90M64 410V90"/><path d="M20 100h200M20 100l50-40 50 40M70 60l110 40"/></g><g stroke="#e8a020" stroke-width="2" fill="none">';
  for(let y=100;y<410;y+=22)s+=`<path d="M64 ${y}l6 22M70 ${y}l-6 22"/>`;s+='</g><path d="M190 100v110" stroke="#2b3a4d" stroke-width="2"/><rect x="180" y="210" width="20" height="14" fill="#2b3a4d"/><rect x="10" y="94" width="26" height="18" fill="#6a7b8e"/>';
  return s},
 fjord(){let s='<rect width="270" height="480" fill="#1c3b5e"/><rect y="120" width="270" height="200" fill="#4a6f98" opacity=".55"/><rect y="230" width="270" height="100" fill="#e3a67a" opacity=".6"/><circle cx="82" cy="250" r="34" fill="#f6c895"/>';
  s+='<path d="M0 300l50-70 40 40 60-110 70 100 50-50v220H0z" fill="#2f4d70"/><path d="M0 340l70-60 50 40 70-80 80 90v150H0z" fill="#213a58"/><path d="M0 380l60-30 90 20 120-40v150H0z" fill="#14273d"/>';
  s+='<rect y="360" width="270" height="120" fill="#0f2238"/><g stroke="#f6c895" stroke-width="2" opacity=".5"><path d="M60 372h46M70 384h28M66 398h36"/></g><path d="M170 392h40l-8 10h-26z" fill="#e2e8ef"/><path d="M190 372v20" stroke="#e2e8ef" stroke-width="2"/>';
  return s}
};
const artCache={};
const artSvg=k=>artCache[k]||(artCache[k]=`<svg viewBox="0 0 270 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[k]()}</svg>`);
const IMAGES=[
 {art:'city',cap:'Oslo i kveldslys'},{art:'portrait',cap:'Veileder og lærling i verkstedet'},
 {art:'site',cap:'Byggeplass med kran'},{art:'fjord',cap:'Fjorden i kveldslys'}
];
const MOTIONS=[['auto','auto'],['zoom-in','Zoom in'],['zoom-out','Zoom out'],['pan-left','Pan left'],['pan-right','Pan right'],['pan-up','Pan up'],['none','Static']];
const FONTS=[
 {id:'dejavu',label:'Current NewsMotion (DejaVu Sans)',css:'var(--font-ui)',w:700},
 {id:'serif',label:'Noto Serif Bold',css:'var(--font-display)',w:700},
 {id:'cond',label:'Open Sans Extra Bold',css:'var(--font-ui)',w:800}
];
const FX=[['pop','Pop-in spring'],['fade','Fade in'],['slide','Slide up'],['type','Typewriter'],['none','None']];
const VOICES=['Maja E','Jon','Ingrid','Henrik'];
const TRACKS=['Breaking News Investigation','Quiet Fjord','Morning Edition'];

// UI labels only: IDs, font styling, and original English fixtures stay unchanged.
const LOCALIZED_LABELS=Object.freeze({
 en:Object.freeze({
  MOTIONS:Object.freeze(Object.fromEntries(MOTIONS)),
  FONTS:Object.freeze(Object.fromEntries(FONTS.map(f=>[f.id,f.label]))),
  FX:Object.freeze(Object.fromEntries(FX)),
  TRACKS:Object.freeze(Object.fromEntries(TRACKS.map(t=>[t,t])))
 }),
 nb:Object.freeze({
  MOTIONS:Object.freeze({auto:'Automatisk','zoom-in':'Zoom inn','zoom-out':'Zoom ut','pan-left':'Panorer til venstre','pan-right':'Panorer til høyre','pan-up':'Panorer opp',none:'Statisk'}),
  FONTS:Object.freeze({dejavu:'Nåværende NewsMotion (DejaVu Sans)',serif:'Noto Serif fet',cond:'Open Sans ekstra fet'}),
  FX:Object.freeze({pop:'Sprett inn',fade:'Ton inn',slide:'Gli opp',type:'Skrivemaskin',none:'Ingen'}),
  TRACKS:Object.freeze({'Breaking News Investigation':'Nyhetsgranskning','Quiet Fjord':'Stille fjord','Morning Edition':'Morgenutgaven'})
 })
});
// Fresh collections per call so switching language cannot change the shared fixtures.
function localizedData(locale='nb'){
 const labels=LOCALIZED_LABELS[locale]||LOCALIZED_LABELS.en;
 return {
  MOTIONS:MOTIONS.map(([id])=>[id,labels.MOTIONS[id]]),
  FONTS:FONTS.map(f=>({...f,label:labels.FONTS[f.id]})),
  FX:FX.map(([id])=>[id,labels.FX[id]]),
  TRACKS:TRACKS.map(t=>labels.TRACKS[t])
 };
}

/* ---------- newspapers (theming) ---------- */
const PAPERS={
 newsmotion:{name:'NewsMotion',domain:'',accent:'#B50D1A',dotColor:'var(--fjord)',cls:'sans',example:'https://example.com/artikkel'},
 dagsavisen:{name:'Dagsavisen',domain:'dagsavisen.no',accent:'#C8161D',cls:'serif',example:'https://www.dagsavisen.no/nyheter/eksempelartikkel'},
 frifagbevegelse:{name:'Frifagbevegelse',domain:'frifagbevegelse.no',accent:'#0F5E9C',dotColor:'#FF6900',cls:'sans',example:'https://frifagbevegelse.no/nyheter/eksempelartikkel'}
};

/* ---------- sample story ---------- */
const BASE=[
 {img:0,motion:'auto',text:'Stadig flere voksne velger å ta fagbrev, ofte mange år etter at de startet i yrkeslivet.'},
 {img:1,motion:'auto',text:'Mange tar utdanningen ved siden av full jobb, kveldstid og i helger, fordi de ønsker mer trygghet.'},
 {img:2,motion:'zoom-out',text:'Arbeidsgivere forteller at fagbrevet gir tryggere medarbeidere og gjør det lettere å ta på seg mer ansvar.'},
 {img:1,motion:'pan-left',text:'Fagforeningene mener det må bli lettere å få permisjon og betalt opplæring for dem som vil videre.'},
 {img:3,motion:'auto',text:'Flere ordninger er på plass, men mange opplever fortsatt at det er vanskelig å finne tid og penger.'}
];
// The front-page article and its animated video preview share the same
// five scene texts. Keep the English and Bokmål versions aligned by index.
const FRONT_STORY={
 nb:{kicker:'Nyheter · Arbeidsliv',title:'Voksne tar fagbrev i stadig større grad',byline:'Eksempelartikkel',readMore:'Les hele saken …',scenes:BASE},
 en:{kicker:'News · Working life',title:'More adults are earning trade certificates',byline:'Sample article',readMore:'Read the full story …',scenes:[
  {img:0,motion:'auto',text:'More adults are choosing to earn a trade certificate, often many years after entering working life.'},
  {img:1,motion:'auto',text:'Many study alongside full-time jobs, taking classes in the evenings and on weekends because they want greater job security.'},
  {img:2,motion:'zoom-out',text:'Employers say trade certificates help workers build confidence and make it easier for them to take on greater responsibility.'},
  {img:1,motion:'pan-left',text:'Unions say it should be easier for people seeking further qualifications to take leave and receive paid training.'},
  {img:3,motion:'auto',text:'More support schemes are available, but many people still struggle to find the time and money.'}
 ]}
};
const sampleStory=locale=>FRONT_STORY[locale==='en'?'en':'nb'];
const closing=p=>PAPERS[p.paper].domain?`Les hele saken på ${PAPERS[p.paper].name}.no`:'Les hele saken på nett';
const words=t=>(t.trim().match(/\S+/g)||[]).length;
const secs=t=>Math.max(2.2,words(t)/2.7);
const fmt=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const total=p=>p.scenes.reduce((a,s)=>a+secs(s.text),0)+secs(closing(p));
const chunks=(t,n=4)=>{const w=t.trim().split(/\s+/).filter(Boolean);const o=[];for(let i=0;i<w.length;i+=n)o.push(w.slice(i,i+n).join(' '));return o.length?o:['…']};
const hexRgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};

function makeProject(paper,url,created){
 const p={id:'prj_'+Math.random().toString(16).slice(2,14),paper,url:url||'',title:'Voksne tar fagbrev i stadig større grad',subtitle:'Flere velger å ta fagbrev som voksne, mens de står i jobb',
  author:'Arian Din-Kirkebø',created:created||new Date(),scenes:clone(BASE),caption:{font:'dejavu',fx:'pop',color:'#FFFFFF',bg:PAPERS[paper].accent,size:68,opacity:.69},
  voice:'Maja E',mode:null,done:{sb:true,vo:false,vid:false}};
 p.orig={scenes:clone(p.scenes),caption:clone(p.caption)};return p;
}

export {clone,ico,wordmark,flag,artSvg,IMAGES,MOTIONS,FONTS,FX,VOICES,TRACKS,LOCALIZED_LABELS,localizedData,PAPERS,BASE,sampleStory,closing,words,secs,fmt,total,chunks,hexRgba,makeProject,rng};
