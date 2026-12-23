const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY="codepath.tracker.v1",D={name:"",focus:"DSA & Problem Solving",style:"gentle",theme:"rose",tasks:[],skills:[],habits:[],sessions:0,badges:[],dream:"",videos:[]};
let S;try{S={...D,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){S={...D}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.toLocaleDateString("en-CA")};
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nm=()=>S.name.trim()||"friend";
const streak=h=>{let n=0,o=h.days[day()]?0:1;while(h.days[day(o)]){n++;o++}return n};

function toast(t){const e=document.createElement("div");e.className="toast";e.textContent=t;$("#toasts").append(e);setTimeout(()=>e.remove(),3400)}
function confetti(x,y){if(reduce)return;const c=["var(--acc)","var(--accd)","#f2c46d","#9bb89f","#a99bd8"];for(let i=0;i<22;i++){const e=document.createElement("span");e.className="cf";e.style.cssText=`left:${x}px;top:${y}px;background:${c[i%5]};--dx:${(Math.random()-.5)*260}px;--dy:${-60-Math.random()*180}px`;document.body.append(e);setTimeout(()=>e.remove(),1000)}}
function num(el,to,fmt){const from=+el.dataset.v||0;el.dataset.v=to;if(reduce||from===to){el.textContent=fmt(to);return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/700),e=1-Math.pow(1-p,3);el.textContent=fmt(Math.round(from+(to-from)*e));if(p<1)requestAnimationFrame(f)})(t0)}

/* ---------- render ---------- */
function renderLists(){
  $("#tl").innerHTML=S.tasks.length?S.tasks.map(t=>`<li class="${t.done?"done":""}" data-id="${t.id}"><button class="chk" aria-label="Toggle task"></button><span>${esc(t.t)}</span><button class="x" aria-label="Delete task">&times;</button></li>`).join(""):'<li class="empty">No tasks yet. Add something you\'d like to accomplish!</li>';
  $("#sl").innerHTML=S.skills.length?S.skills.map(s=>`<li data-id="${s.id}"><label class="sk" style="flex:1"><div><span>${esc(s.t)}</span><b>${s.p}%</b></div><div class="pbar"><i style="width:${s.p}%"></i></div><input type="range" min="0" max="100" step="5" value="${s.p}" aria-label="Progress for ${esc(s.t)}"></label><button class="x" aria-label="Delete skill">&times;</button></li>`).join(""):'<li class="empty">Add a skill you are working on.</li>';
  const wk=[...Array(7)].map((_,i)=>day(6-i)),wd=d=>new Date(d+"T00:00").toLocaleDateString("en",{weekday:"narrow"});
  $("#hl").innerHTML=S.habits.length?S.habits.map(h=>`<li data-id="${h.id}"><div class="hb"><div><span>${esc(h.t)}</span><span class="streak">${streak(h)} day streak</span><button class="x" aria-label="Delete habit">&times;</button></div><div class="dots">${wk.map((d,i)=>`<button data-d="${d}" class="${h.days[d]?"on":""} ${i==6?"td":""}" aria-label="${d}" aria-pressed="${!!h.days[d]}">${wd(d)}</button>`).join("")}</div></div></li>`).join(""):'<li class="empty">Add a small routine to build.</li>';
}
function stats(){
  const td=S.tasks.filter(t=>t.done).length,tt=S.tasks.length,ht=S.habits.filter(h=>h.days[day()]).length,hn=S.habits.length;
  const lp=S.skills.length?Math.round(S.skills.reduce((a,s)=>a+s.p,0)/S.skills.length):0,tot=tt+hn,dp=tot?Math.round(100*(td+ht)/tot):0;
  num($("#s1"),td,v=>v+"/"+tt);num($("#s2"),lp,v=>v+"%");num($("#s3"),ht,v=>v+"/"+hn);num($("#s4"),dp,v=>v+"%");
  $("#pb").style.width=(tt?100*td/tt:0)+"%";
  $("#plant").style.setProperty("--g",dp/100);
  $("#plantTxt").textContent=dp>=100&&tot?`Fully bloomed! ${nm()}, you did everything you planned today.`:`Your plant is ${dp}% grown. It grows as you finish tasks and tick habits.`;
  const days=[...Array(7)].map((_,i)=>day(6-i)),v=days.map(d=>S.tasks.filter(t=>t.doneAt===d).length+S.habits.filter(h=>h.days[d]).length),mx=Math.max(3,...v);
  $("#chart").innerHTML=v.map((n,i)=>`<div class="bar"><span>${n}</span><i style="--h:${n/mx*100}%"></i><span>${new Date(days[i]+"T00:00").toLocaleDateString("en",{weekday:"short"})}</span></div>`).join("");
  const B=[["1","First step","Finish a task",td>=1],["5","Getting going","Finish 5 tasks",td>=5],["3","On a roll","3-day habit streak",S.habits.some(h=>streak(h)>=3)],["25","Deep focus","Finish a focus session",S.sessions>=1],["100","Skill sprout","Reach 100% on a skill",S.skills.some(s=>s.p>=100)],["*","Full bloom","100% day with 3+ items",tot>=3&&dp>=100]];
  $("#badges").innerHTML=B.map(b=>`<div class="bd ${b[3]?"ok":""}"><b>${b[0]}</b><strong>${b[1]}</strong><small>${b[2]}</small></div>`).join("");
  B.forEach(b=>{if(b[3]&&!S.badges.includes(b[1])){S.badges.push(b[1]);toast("Milestone unlocked: "+b[1]);confetti(innerWidth/2,innerHeight/2)}});
  save();
}
function greet(){const h=new Date().getHours();$("#greet").textContent=(h<12?"Good morning":h<18?"Good afternoon":"Good evening")+(S.name.trim()?", "+nm():"")+"!"}
const render=()=>{renderLists();stats();greet()};

/* ---------- events ---------- */
function bindAdd(form,input,fn){form.addEventListener("submit",e=>{e.preventDefault();const v=input.value.trim();if(!v)return;fn(v);input.value="";save();render()})}
bindAdd($("#tf"),$("#ti"),t=>S.tasks.push({id:uid(),t,done:false}));
bindAdd($("#sf"),$("#si"),t=>S.skills.push({id:uid(),t,p:0}));
bindAdd($("#hf"),$("#hi"),t=>S.habits.push({id:uid(),t,days:{}}));
const idOf=e=>e.target.closest("li")?.dataset.id;
$("#tl").addEventListener("click",e=>{const id=idOf(e),t=S.tasks.find(x=>x.id===id);if(!t)return;
  if(e.target.closest(".x"))S.tasks=S.tasks.filter(x=>x!==t);
  else if(e.target.closest(".chk")){t.done=!t.done;t.doneAt=t.done?day():null;if(t.done){const r=e.target.getBoundingClientRect();confetti(r.left+12,r.top+12)}}
  else return;save();render()});
$("#sl").addEventListener("input",e=>{const s=S.skills.find(x=>x.id===idOf(e));if(!s)return;s.p=+e.target.value;const li=e.target.closest("li");li.querySelector("b").textContent=s.p+"%";li.querySelector(".pbar i").style.width=s.p+"%";stats()});
$("#sl").addEventListener("click",e=>{if(e.target.closest(".x")){S.skills=S.skills.filter(x=>x.id!==idOf(e));save();render()}});
$("#hl").addEventListener("click",e=>{const h=S.habits.find(x=>x.id===idOf(e));if(!h)return;
  if(e.target.closest(".x"))S.habits=S.habits.filter(x=>x!==h);
  else if(e.target.dataset.d){const d=e.target.dataset.d;if(h.days[d])delete h.days[d];else{h.days[d]=1;const r=e.target.getBoundingClientRect();confetti(r.left+15,r.top+15)}}
  else return;save();render()});

/* ---------- focus timer ---------- */
const C=2*Math.PI*54,ring=$("#ringp");ring.style.strokeDasharray=C;let left=1500,run=null;
function paint(){$("#tt").textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");ring.style.strokeDashoffset=C*(1-left/1500)}
$("#tgo").onclick=()=>{if(run){clearInterval(run);run=null;$("#tgo").textContent="Resume";return}
  $("#tgo").textContent="Pause";run=setInterval(()=>{left--;if(left<=0){clearInterval(run);run=null;left=1500;S.sessions++;$("#tgo").textContent="Start";toast("Focus session complete. Nice work, "+nm()+"!");confetti(innerWidth/2,innerHeight/2);stats()}paint()},1000)};
$("#trs").onclick=()=>{clearInterval(run);run=null;left=1500;$("#tgo").textContent="Start";paint()};paint();

/* ---------- motivation: stories, affirmations, breathing ---------- */
const TONE={gentle:["Be kind to yourself today.","Soft progress is still progress.","You are allowed to go at your own pace."],energetic:["Let's go, you've got this!","Momentum is on your side today.","Small wins, big energy!"],direct:["Do the next small thing.","Stop deliberating. Open the editor.","Consistency beats intensity."]};
const AFF={gentle:["You don't have to be perfect. Just keep showing up.","One small step is still a step forward.","Today's effort is planting tomorrow's skills."],energetic:["You're building something real, one commit at a time!","Every problem you solve makes the next one easier!","Show up today and tomorrow's you will say thanks!"],direct:["Pick one task. Finish it. Repeat.","Progress comes from practice, not from planning.","Write the code. Fix the bug. Learn the lesson."]};
const dpNow=()=>{const t=S.tasks.length+S.habits.length,d=S.tasks.filter(x=>x.done).length+S.habits.filter(h=>h.days[day()]).length;return t?Math.round(100*d/t):0};
const V=c=>`<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${c}</svg>`;
const sc0=()=>V(Array.from({length:28},(_,i)=>`<circle cx="${(i*67)%400}" cy="${(i*41)%170+10}" r="${1.2+i%3*.7}" fill="var(--accd)" style="animation:tw ${2+i%4}s ${i%5*.4}s infinite"/>`).join("")+`<g style="animation:shoot 3.5s 1s infinite"><line x1="40" y1="20" x2="10" y2="6" stroke="var(--accd)" stroke-width="2" stroke-linecap="round"/></g><circle cx="330" cy="62" r="22" fill="#f2c46d" opacity=".85" style="animation:float 6s ease-in-out infinite"/>`);
const sc1=()=>{const n=6+Math.min(6,S.tasks.filter(t=>t.done).length);return V(Array.from({length:n},(_,i)=>{const r=Math.floor(i/4),c=i%4;return `<rect x="${40+c*80+(r%2)*40}" y="${170-r*28}" width="74" height="24" rx="5" fill="${i%2?"var(--acc)":"var(--accd)"}" opacity=".85" style="animation:drop .5s ${i*.3}s both"/>`}).join(""))};
const sc2=()=>V(`<circle cx="200" cy="150" r="38" fill="#f2c46d" style="animation:sunup 4s ease-out both"/><polygon points="0,200 0,130 90,70 180,150 260,90 400,170 400,200" fill="var(--acc)" opacity=".7"/><polygon points="0,200 0,170 120,120 220,175 330,115 400,160 400,200" fill="var(--accd)" opacity=".55"/>`);
const sc3=()=>V(`<defs><radialGradient id="gl"><stop offset="0" stop-color="#f2c46d"/><stop offset="1" stop-color="#f2c46d00"/></radialGradient></defs><circle cx="380" cy="40" r="55" fill="url(#gl)" style="animation:float 5s ease-in-out infinite"/><path id="rd" d="M-10 195C120 160 150 125 210 112S310 80 410 44" fill="none" stroke="var(--accd)" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round" style="animation:dash 2s linear infinite"/><circle r="7" fill="var(--accd)"><animateMotion dur="6s" repeatCount="indefinite"><mpath href="#rd"/></animateMotion></circle>`);
const sc4=()=>{const p=dpNow(),C=377;return V(`<circle cx="200" cy="108" r="60" fill="none" stroke="var(--line)" stroke-width="12"/><circle cx="200" cy="108" r="60" fill="none" stroke="var(--accd)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 200 108)" stroke-dasharray="${C}" style="--o:${C*(1-p/100)};stroke-dashoffset:var(--o);animation:ring 1.6s ease-out both"/><text x="200" y="117" text-anchor="middle" font-family="Playfair Display,serif" font-size="28" fill="var(--ink)">${p}%</text>`+[60,150,330,350].map((x,i)=>`<circle cx="${x}" cy="${150-i*25}" r="5" fill="var(--acc)" style="animation:float ${3+i}s ${i*.5}s ease-in-out infinite"/>`).join(""))};
let M=[],cur=0;
const stories=()=>{const n=nm(),f=S.focus,td=S.tasks.filter(t=>t.done).length,ht=S.habits.filter(h=>h.days[day()]).length,dr=S.dream.trim();return[
 {t:"The first line",p:`${n}, remember the first time your code actually ran? You didn't know half of what you know now. You just kept going.`,s:sc0},
 {t:"Big topics, small bricks",p:`${f} can feel huge. Nobody learned it in one sitting, and you don't have to either. One concept today is one brick laid.`,s:sc1},
 {t:"The 2 a.m. bug",p:`Every developer you admire has stared at an error that made no sense. What set them apart was staying curious, and the sun always came up after.`,s:sc2},
 dr?{t:"Your why",p:`You told me you're working toward ${dr}. Every task you finish today is a step down that road, ${n}.`,s:sc3}:{t:"Future you",p:`A year from now, ${n} will look back at this week and be glad you showed up on the days that felt ordinary.`,s:sc3},
 {t:"Today so far",p:`You've finished ${td} task${td==1?"":"s"} and ticked ${ht} habit${ht==1?"":"s"} today. That's real, and it counts.`,s:sc4}
].concat(M.map(m=>({t:m.cap||"A moment that matters",p:`This is who you're doing it for. Keep going, ${n}.`,m})))};
const BG=["--soft2","--s1","--s2","--s3","--soft2"];
function buildSegs(){$("#segs").innerHTML=stories().map(()=>'<div class="seg"><i></i></div>').join("")}
function show(i){const L=stories();if($$(".seg").length!=L.length)buildSegs();cur=(i+L.length)%L.length;const it=L[cur],st=$("#story"),sg=$$(".seg");
  sg.forEach((x,k)=>{x.className="seg";x.style.removeProperty("--d");void x.offsetWidth;x.classList.add(k<cur?"done":k==cur?"on":"x")});
  if(it.m&&it.m.type=="video")sg[cur].style.setProperty("--d","12s");
  st.classList.toggle("media",!!it.m);
  $("#scene").innerHTML=it.m?(it.m.type=="video"?`<video src="${it.m.url}" autoplay muted loop playsinline></video>`:`<img src="${it.m.url}" alt="${esc(it.m.cap||"Your moment")}">`):it.s();
  st.style.setProperty("--bg2",`var(${BG[cur%5]})`);
  $("#sb").innerHTML=`<h3>${esc(it.t)}</h3><p>${esc(it.p)}</p><em>${TONE[S.style][cur%3]}</em>`;
  $("#sb").style.animation="none";void $("#sb").offsetWidth;$("#sb").style.animation=""}
$("#segs").addEventListener("animationend",()=>show(cur+1));
$("#story").addEventListener("click",e=>{const r=e.currentTarget.getBoundingClientRect();show(cur+(e.clientX<r.left+r.width/2?-1:1))});

/* ---------- my moments (photos and videos stay on this device, in IndexedDB) ---------- */
const db=new Promise((res,rej)=>{try{const r=indexedDB.open("codepath-bloom",1);r.onupgradeneeded=()=>r.result.createObjectStore("m",{keyPath:"id"});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const tx=async(mode,fn)=>{const d=await db;return new Promise((res,rej)=>{const t=d.transaction("m",mode),r=fn(t.objectStore("m"));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})};
function renderM(){$("#mg").innerHTML=M.length?M.map(m=>`<figure data-id="${m.id}">${m.type=="video"?`<video src="${m.url}" muted loop playsinline></video>`:`<img src="${m.url}" alt="${esc(m.cap||"Your moment")}">`}<figcaption>${esc(m.cap||"")}</figcaption><button class="x" aria-label="Remove">&times;</button></figure>`).join(""):'<p class="hint">Add a photo or a short clip of the people, places or goals you are working toward. They appear in your stories and stay on this device only.</p>'}
async function loadM(){try{M.forEach(m=>URL.revokeObjectURL(m.url));const all=await tx("readonly",s=>s.getAll());M=(all||[]).sort((a,b)=>a.at-b.at).map(m=>({...m,url:URL.createObjectURL(m.blob)}))}catch(e){M=[]}renderM();buildSegs();show(Math.min(cur,stories().length-1))}
$("#mf").addEventListener("change",async e=>{let ok=0;for(const f of e.target.files){if(!/^(image|video)\//.test(f.type)){toast("Please choose a photo or a video.");continue}if(f.size>60e6){toast("That file is over 60 MB. Try a shorter clip.");continue}
  try{await tx("readwrite",s=>s.put({id:uid(),type:f.type.startsWith("video")?"video":"image",blob:f,cap:$("#mc").value.trim(),at:Date.now()}));ok++}catch(err){toast("This browser could not save that file.")}}
  e.target.value="";if(ok){$("#mc").value="";await loadM();toast("Added to your stories")}});
$("#mg").addEventListener("click",async e=>{const b=e.target.closest(".x");if(!b)return;try{await tx("readwrite",s=>s.delete(b.parentNode.dataset.id))}catch(err){}await loadM()});
$("#mg").addEventListener("mouseover",e=>{if(e.target.tagName=="VIDEO")e.target.play()});
$("#mg").addEventListener("mouseout",e=>{if(e.target.tagName=="VIDEO")e.target.pause()});

/* ---------- my playlist (YouTube links) ---------- */
function renderV(){$("#vg").innerHTML=S.videos.length?S.videos.map(id=>`<div class="vid" data-id="${id}"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Saved video" loading="lazy" allowfullscreen></iframe><button class="x" aria-label="Remove video">&times;</button></div>`).join(""):'<p class="hint">Paste a YouTube link to a talk, a song or a coding story that lifts you up.</p>'}
$("#vf").addEventListener("submit",e=>{e.preventDefault();const m=$("#vi").value.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);if(!m){toast("That doesn't look like a YouTube link.");return}if(S.videos.length>=4&&!S.videos.includes(m[1])){toast("You can keep up to 4. Remove one first.");return}if(!S.videos.includes(m[1]))S.videos.push(m[1]);$("#vi").value="";save();renderV()});
$("#vg").addEventListener("click",e=>{const b=e.target.closest(".x");if(b){S.videos=S.videos.filter(v=>v!==b.parentNode.dataset.id);save();renderV()}});
let ty;function type(txt){clearInterval(ty);const el=$("#aff");let i=0;if(reduce){el.textContent=txt;return}el.textContent="";ty=setInterval(()=>{el.textContent=txt.slice(0,++i);if(i>=txt.length)clearInterval(ty)},28)}
$("#more").onclick=()=>{const a=AFF[S.style];type(a[Math.floor(Math.random()*a.length)])};
let inh=true;setInterval(()=>{inh=!inh;$("#bl").textContent=inh?"Breathe in...":"Breathe out..."},4000);

/* ---------- live bits ---------- */
const clock=()=>{$("#clock").textContent=new Date().toLocaleString([], {weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",second:"2-digit"});if(new Date().getSeconds()==0)greet()};clock();setInterval(clock,1000);
const hm=$("#heroMsg");const msgs=["A little progress every day adds up to something wonderful.",()=>`Ready when you are, ${nm()}. What's the one thing for today?`,()=>`${S.focus} is waiting, one small step at a time.`];let mi=0;
setInterval(()=>{mi=(mi+1)%3;hm.style.transition="opacity .5s";hm.style.opacity=0;setTimeout(()=>{const m=msgs[mi];hm.textContent=typeof m=="function"?m():m;hm.style.opacity=1},500)},9000);
for(let i=0;i<10;i++){const p=document.createElement("span");p.className="pt";p.style.cssText=`left:${Math.random()*100}%;width:${8+Math.random()*12}px;height:${8+Math.random()*12}px;--dx:${(Math.random()-.5)*120}px;animation-duration:${9+Math.random()*9}s;animation-delay:-${Math.random()*14}s`;$("#petals").append(p)}
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("in")),{threshold:.12});$$(".rv").forEach(e=>io.observe(e));
const links=$$(".side nav a"),spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")=="#"+e.target.id))}),{rootMargin:"-40% 0px -55% 0px"});
["top","planner","skills","habits","motivate","miles","settings"].forEach(id=>spy.observe($("#"+id)));
document.documentElement.style.scrollBehavior=reduce?"auto":"smooth";

/* ---------- settings ---------- */
function applyTheme(){document.documentElement.dataset.theme=S.theme;$$(".th").forEach(b=>b.classList.toggle("on",b.dataset.t==S.theme))}
$("#themes").addEventListener("click",e=>{const b=e.target.closest(".th");if(!b)return;S.theme=b.dataset.t;save();applyTheme()});
$("#nm").value=S.name;$("#dr").value=S.dream||"";$("#fc").value=S.focus;$("#st").value=S.style;
$("#save").onclick=e=>{S.name=$("#nm").value;S.focus=$("#fc").value;S.style=$("#st").value;S.dream=$("#dr").value;save();render();show(cur);$("#more").click();toast(`Saved. Nice to meet you, ${nm()}!`);confetti(e.clientX,e.clientY)};
applyTheme();render();buildSegs();show(0);$("#more").click();renderM();renderV();loadM();