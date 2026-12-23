const COURSES = window.__COURSES__ || [];
let view = {name:"library"};
let selFmt = "course";
let selLvl = "intermediate";
// Sidebar accordion: the set of expanded module ids is persisted per course so it is
// retained across navigation, deep links, and reloads (see getExpanded/setExpanded).
let revealAnswer = false; // review mode: is the current card's answer shown
let pendingSel = null;    // notes: the text currently selected in a lesson

const IC = {
  chevL:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  chevR:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  arrow:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  check:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  book:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  map:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M9 4v13"/><path d="M15 7v13"/></svg>',
  quiz:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  spark:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .962 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0z"/></svg>',
  grad:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>',
  upload:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
  doc:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5"/></svg>',
  copy:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
  bolt:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>',
  chat:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/></svg>',
  star:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  compass:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  list:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>',
  wrench:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  play:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M6 4l14 8-14 8z"/></svg>',
  pause:'<svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  refresh:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>',
  brain:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></svg>',
  award:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
  note:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5z"/><path d="M15 3v6h6"/></svg>',
  chart:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="3" y1="3" y2="21"/><line x1="3" x2="21" y1="21" y2="21"/><rect x="7" y="11" width="3" height="7"/><rect x="12" y="7" width="3" height="11"/><rect x="17" y="13" width="3" height="5"/></svg>',
};

/* ---------- storage ---------- */
const UPLOAD_KEY = "course-library:uploads";
function getUploads(){ try{ return JSON.parse(localStorage.getItem(UPLOAD_KEY)||"{}"); }catch{ return {}; } }
function saveUploads(o){ localStorage.setItem(UPLOAD_KEY, JSON.stringify(o)); }
function allCourses(){
  const up = getUploads();
  const out = COURSES.slice();
  const have = new Set(out.map(c => c.slug));
  Object.values(up).forEach(c => { if(!have.has(c.slug)){ const x = Object.assign({}, c); x._uploaded = true; out.push(x); } });
  return out;
}
function getDone(slug){ try{ return new Set(JSON.parse(localStorage.getItem("course-progress:"+slug)||"[]")); }catch{ return new Set(); } }
function setDone(slug,set){ try{ localStorage.setItem("course-progress:"+slug, JSON.stringify([...set])); }catch{} }
// Sidebar accordion state, persisted per course.
function getExpanded(slug){ try{ return new Set(JSON.parse(localStorage.getItem("course-accordion:"+slug)||"[]")); }catch{ return new Set(); } }
function setExpanded(slug,set){ try{ localStorage.setItem("course-accordion:"+slug, JSON.stringify([...set])); }catch{} }
function expandModule(slug,mid){ const s=getExpanded(slug); s.add(mid); setExpanded(slug,s); return s; }
function toggleExpanded(slug,mid){ const s=getExpanded(slug); s.has(mid)?s.delete(mid):s.add(mid); setExpanded(slug,s); return s; }
// On first entry to a course, seed the accordion so module 1 is open rather than all collapsed.
function seedExpanded(slug){ const c=allCourses().find(x=>x.slug===slug); if(c && c.modules.length && !localStorage.getItem("course-accordion:"+slug)) setExpanded(slug, new Set([c.modules[0].id])); }

/* ---------- helpers ---------- */
function esc(s){ const d=document.createElement("div"); d.textContent = s==null?"":s; return d.innerHTML; }
function cur(){ return allCourses().find(c => c.slug===view.slug); }
function totalLessons(c){ return c.modules.reduce((n,m) => n+m.lessons.length, 0); }
function pct(c){ const t=totalLessons(c); return t ? Math.round(getDone(c.slug).size/t*100) : 0; }
function moduleDone(c,m){ const d=getDone(c.slug); return m.lessons.length>0 && m.lessons.every(l => d.has(l.id)); }
function findModule(c,id){ return c.modules.find(m => m.id===id); }
function findLesson(c,mid,lid){ const m=findModule(c,mid); return m && m.lessons.find(l => l.id===lid); }
function seqFor(c){ const s=[]; c.modules.forEach(m => { m.lessons.forEach(l => s.push({type:"lesson",mid:m.id,lid:l.id})); s.push({type:"quiz",mid:m.id}); }); return s; }
function seqIndex(){ const s=seqFor(cur());
  if(view.name==="lesson") return s.findIndex(x => x.type==="lesson" && x.lid===view.lid);
  if(view.name==="quiz")   return s.findIndex(x => x.type==="quiz"   && x.mid===view.mid);
  return -1; }
function scrollTop(){ window.scrollTo({top:0,behavior:"smooth"}); }

/* ---------- navigation ---------- */
function openLibrary(){ view={name:"library"}; render(); scrollTop(); }
function openGenerate(){ view={name:"generate"}; render(); scrollTop(); }
function openCourse(slug){ view={name:"outline", slug}; seedExpanded(slug); render(); scrollTop(); }
function openOutline(scrollMid){ view={name:"outline", slug:view.slug}; render();
  if(scrollMid){ const el=document.getElementById("blk-"+scrollMid); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); } else scrollTop(); }
function openMap(){ view={name:"map", slug:view.slug}; render(); scrollTop(); }
function openProjects(){ view={name:"projects", slug:view.slug}; render(); scrollTop(); }
function openProject(pid){ view={name:"project", slug:view.slug, pid}; render(); scrollTop(); }
function openReview(){ revealAnswer=false; view={name:"review", slug:view.slug}; render(); scrollTop(); }
function openCertificate(){ view={name:"certificate", slug:view.slug}; render(); scrollTop(); }
function openNotes(){ view={name:"notes", slug:view.slug}; render(); scrollTop(); }
function openGlossary(){ view={name:"glossary", slug:view.slug}; render(); scrollTop(); }
function openDashboard(){ view={name:"dashboard"}; render(); scrollTop(); }
function openLesson(mid,lid){ expandModule(view.slug,mid); view={name:"lesson", slug:view.slug, mid, lid}; render(); scrollTop(); }
function openQuiz(mid){ expandModule(view.slug,mid); view={name:"quiz", slug:view.slug, mid}; render(); scrollTop(); }
function openSeqItem(s){ s.type==="lesson" ? openLesson(s.mid,s.lid) : openQuiz(s.mid); }
function goNext(){ const s=seqFor(cur()), i=seqIndex(); if(i>=0 && i<s.length-1) openSeqItem(s[i+1]); }
function goPrev(){ const s=seqFor(cur()), i=seqIndex(); if(i>0) openSeqItem(s[i-1]); }
function toggleDone(lid){ const s=getDone(view.slug); s.has(lid)?s.delete(lid):s.add(lid); setDone(view.slug,s); render(); }
function toggleModule(mid){ const s=toggleExpanded(view.slug, mid); render();
  if(s.has(mid) && view.name==="outline"){ const el=document.getElementById("blk-"+mid); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); } }
function openModuleFromMap(mid){ expandModule(view.slug, mid); openOutline(mid); }

/* ---------- routing (hash-based, deep-linkable, back/forward aware) ---------- */
let _routingInternal = false;
function hashForView(v){
  if(!v || v.name==="library") return "#/";
  if(v.name==="generate") return "#/generate";
  if(v.name==="dashboard") return "#/dashboard";
  const base = "#/course/"+encodeURIComponent(v.slug||"");
  switch(v.name){
    case "outline":     return base;
    case "map":         return base+"/map";
    case "projects":    return base+"/projects";
    case "project":     return base+"/project/"+encodeURIComponent(v.pid||"");
    case "review":      return base+"/review";
    case "certificate": return base+"/certificate";
    case "notes":       return base+"/notes";
    case "glossary":    return base+"/glossary";
    case "lesson":      return base+"/lesson/"+encodeURIComponent(v.mid||"")+"/"+encodeURIComponent(v.lid||"");
    case "quiz":        return base+"/quiz/"+encodeURIComponent(v.mid||"");
    default:            return base;
  }
}
function viewFromHash(){
  const raw=(location.hash||"").replace(/^#\/?/,"");
  const seg=raw.split("/").filter(Boolean).map(decodeURIComponent);
  if(!seg.length) return {name:"library"};
  if(seg[0]==="generate") return {name:"generate"};
  if(seg[0]==="dashboard") return {name:"dashboard"};
  if(seg[0]==="course" && seg[1]){
    const slug=seg[1];
    if(!allCourses().some(c => c.slug===slug)) return {name:"library"};   // unknown slug → home
    const sub=seg[2];
    if(!sub) return {name:"outline", slug};
    if(sub==="map"||sub==="projects"||sub==="review"||sub==="certificate"||sub==="notes"||sub==="glossary") return {name:sub, slug};
    if(sub==="project" && seg[3]) return {name:"project", slug, pid:seg[3]};
    if(sub==="lesson" && seg[3] && seg[4]) return {name:"lesson", slug, mid:seg[3], lid:seg[4]};
    if(sub==="quiz" && seg[3]) return {name:"quiz", slug, mid:seg[3]};
    return {name:"outline", slug};
  }
  return {name:"library"};
}
// Write the current view into the URL (only when it actually changes, to avoid loops).
function syncHash(){
  const want=hashForView(view);
  const have=location.hash || "#/";
  if(have===want || (have==="" && want==="#/")) return;
  _routingInternal=true;
  location.hash=want;
}
// Restore view from the URL (browser back/forward, deep link, manual edit).
function applyHash(){
  if(_routingInternal){ _routingInternal=false; return; }   // this change came from syncHash
  const v=viewFromHash();
  view=v;
  if(v.name==="lesson"||v.name==="quiz") expandModule(v.slug, v.mid);
  else if(v.name==="outline") seedExpanded(v.slug);
  if(v.name==="review") revealAnswer=false;
  render(); scrollTop();
}
window.addEventListener("hashchange", applyHash);

/* ---------- upload / generate ---------- */
function pickFile(){ const i=document.getElementById("fileInput"); if(i) i.click(); }
function validCourse(c){ return c && typeof c==="object" && c.slug && c.title && Array.isArray(c.modules) && c._bodies; }
function onUploadFiles(files){
  if(!files || !files.length) return;
  const up = getUploads();
  const have = new Set(COURSES.map(c => c.slug));
  let added=0; const errs=[];
  const read = f => new Promise(res => {
    const fr=new FileReader();
    fr.onload=()=>{ try{ const c=JSON.parse(fr.result);
        if(!validCourse(c)) errs.push(f.name+": not a course bundle");
        else if(have.has(c.slug)||up[c.slug]) errs.push(f.name+': "'+c.slug+'" is already in the library');
        else { up[c.slug]=c; have.add(c.slug); added++; }
      }catch{ errs.push(f.name+": invalid JSON"); } res(); };
    fr.onerror=()=>{ errs.push(f.name+": could not read file"); res(); };
    fr.readAsText(f);
  });
  Promise.all([...files].map(read)).then(()=>{
    if(added){ try{ saveUploads(up); }catch{ toast("Storage is full — remove a course and try again."); return; } }
    render();
    if(added) toast(added+" course"+(added>1?"s":"")+" added"+(errs.length?" · "+errs.length+" skipped":""));
    else if(errs.length) toast(errs[0]);
  });
}
function removeCourse(slug){
  const up=getUploads(); if(up[slug]){ delete up[slug]; saveUploads(up); }
  render(); toast("Course removed from library");
}
function setLvl(l,el){ selLvl=l; document.querySelectorAll(".lvl").forEach(b=>b.classList.remove("active")); el.classList.add("active"); }
function doGenerate(){
  const t=(document.getElementById("gtopic").value||"").trim();
  if(!t){ toast("Enter a topic first"); const i=document.getElementById("gtopic"); if(i) i.focus(); return; }
  const prompt = 'Use the course-builder skill to create a course on "'+t+'". '+
    'Include interactive stepped diagrams where they aid understanding, and at least 5 '+
    'end-to-end, interview-ready projects, each with a definition-of-done checklist.';
  document.getElementById("genOut").innerHTML =
    '<div class="gen-out"><h2 class="lib-h">Give this to your AI agent</h2>'+
    '<p>This page works offline, so your agent does the building. Copy the prompt and paste it there.</p>'+
    '<div class="gen-pre" id="genPrompt">'+esc(prompt)+'</div>'+
    '<button class="btn btn-dark" onclick="copyText(document.getElementById(\'genPrompt\').textContent,this)">Copy prompt</button>'+
    '<p>When it finishes, run <code>uv run course-builder build courses/</code> and reload this page. The new course appears in My Learning.</p>'+
    '<p>Already have a course file? <button class="tlink" onclick="openLibrary()">Go to My Learning</button> and upload it.</p></div>';
}
function copyText(text, btn){
  const ok=()=>{ if(btn){ const o=btn.innerHTML; btn.innerHTML=IC.check+" Copied"; setTimeout(()=>btn.innerHTML=o,1400); } };
  const fb=()=>{ const ta=document.createElement("textarea"); ta.value=text; ta.style.position="fixed"; ta.style.opacity="0"; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); ok(); }catch{ toast("Press Ctrl/Cmd+C to copy"); } document.body.removeChild(ta); };
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok).catch(fb); else fb();
}
let toastTimer;
function toast(msg){ let t=document.getElementById("toast"); if(!t){ t=document.createElement("div"); t.id="toast"; t.className="toast"; document.body.appendChild(t); }
  t.textContent=msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2600); }

/* ---------- view: library ---------- */
// --- Global app shell: full-width top header + collapsible sidebar (matches mockup) ---
var IC_SEARCH='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>';
function shellOpen(active){
  const link=(label,on,key)=>'<button class="sn-link'+(active===key?" active":"")+'" onclick="'+on+'">'+label+'</button>';
  return '<div class="app app-'+active+'"><header class="snav">'+
    '<button class="sn-brand" onclick="openLibrary()" aria-label="My Learning"><span class="brand-mark">'+IC.grad+'</span></button>'+
    link("My Learning","openLibrary()","library")+link("Create","openGenerate()","generate")+link("Dashboard","openDashboard()","dashboard")+
    '</header><div class="appbody">';
}
function hashHue(t){ var h=0; for(var i=0;i<t.length;i++) h=(h*31+t.charCodeAt(i))>>>0; return h%360; }
function nextUp(c){
  const d=getDone(c.slug);
  for(let i=0;i<c.modules.length;i++){ const m=c.modules[i]; for(const l of m.lessons) if(!d.has(l.id)) return {m:m,l:l,i:i}; }
  return null;
}
function resumeCourse(slug){
  const c=allCourses().find(function(x){ return x.slug===slug; }); if(!c) return;
  const n=nextUp(c); openCourse(slug); if(n) openLesson(n.m.id,n.l.id);
}
const COVERS=["#B5301F","#1D50AE","#146B48","#85235F","#A04800","#0B6577"];
function coverOf(c){
  const used=[];
  for(const o of allCourses()){
    let i=hashHue(o.slug||o.title||"")%COVERS.length;
    if(used.length%COVERS.length===0) used.length=0;
    while(used.includes(i)) i=(i+1)%COVERS.length;
    used.push(i);
    if(o.slug===c.slug) return COVERS[i];
  }
  return COVERS[hashHue(c.slug||c.title||"")%COVERS.length];
}
function levelOf(c){ return c.difficulty ? c.difficulty.charAt(0).toUpperCase()+c.difficulty.slice(1) : ""; }
function mostLessons(c){ return Math.max.apply(null,[1].concat(c.modules.map(function(m){ return m.lessons.length; }))); }
function blocksHTML(c,m){
  const dn=getDone(c.slug), n=nextUp(c);
  return m.lessons.map(function(l){ return '<i'+(dn.has(l.id)?' class="on"':n&&n.l===l?' class="next"':"")+'></i>'; }).join("");
}
function artHTML(c){
  return '<div class="bk-art'+(totalLessons(c)>14?" bk-rows":"")+'" style="--n:'+mostLessons(c)+'" aria-hidden="true">'+
    c.modules.map(function(m){ return '<span style="--l:'+m.lessons.length+'">'+blocksHTML(c,m)+'</span>'; }).join("")+'</div>';
}
function bookHTML(c,title){
  return '<div class="bk'+((c.title||"").length>34?" bk-long":"")+'" style="--cv:'+coverOf(c)+'">'+title+artHTML(c)+'</div>';
}
function featuredHTML(c){
  const n=nextUp(c), dn=getDone(c.slug), started=dn.size>0;
  const rows=c.modules.slice(0,6).map(function(m,i){
    const md=m.lessons.filter(function(l){ return dn.has(l.id); }).length, full=md===m.lessons.length, cur=n&&n.m===m;
    return '<li class="ft-mod'+(full?" done":cur?" cur":"")+'"><span class="ft-dot">'+(full?IC.check:(i+1))+'</span>'+
      '<span class="ft-mod-t">'+esc(m.title)+'</span><span class="ft-mod-n">'+(md&&!full?md+' of ':'')+m.lessons.length+(md&&!full?' done':' lesson'+(m.lessons.length===1?"":"s"))+'</span></li>';
  }).join("");
  const more=c.modules.length>6 ? '<p class="ft-more">and '+(c.modules.length-6)+' more module'+(c.modules.length===7?"":"s")+'</p>' : "";
  const mins=n.l.estimatedMinutes ? '<span class="ft-min">'+n.l.estimatedMinutes+' minutes</span>' : "";
  return '<section class="ft" onclick="resumeCourse(\''+c.slug+'\')">'+
    bookHTML(c,'<h2 class="bk-title">'+esc(c.title)+'</h2>')+
    '<div class="ft-page"><p class="ft-k">Module '+(n.i+1)+' of '+esc(c.title)+'</p>'+
    '<h3 class="ft-next'+(n.l.title.length>26?" long":"")+'">'+esc(n.l.title)+'</h3>'+
    '<div class="ft-act"><button class="ft-go" type="button">'+(started?"Resume lesson":"Start lesson")+'</button>'+mins+'</div>'+
    '<h4 class="ft-path">Your path <span>'+dn.size+' of '+totalLessons(c)+' lessons done</span></h4><ol class="ft-mods">'+rows+'</ol>'+more+'</div></section>';
}
function cardHTML(c){
  const tot=totalLessons(c); const p=pct(c);
  const x = c._uploaded ? '<button class="kc-x" title="Remove from library" aria-label="Remove '+esc(c.title)+' from library" onclick="event.stopPropagation();removeCourse(\''+c.slug+'\')">Remove</button>' : "";
  const st = p>=100 ? "done" : p>0 ? "progress" : "new";
  const hay=((c.title||"")+" "+(c.subtitle||"")+" "+(c.topic||"")+" "+(c.difficulty||"")).toLowerCase().replace(/[<>"]/g,"");
  const nm=c.modules.length;
  return '<div class="kc" data-status="'+st+'" data-search="'+hay+'" onclick="openCourse(\''+c.slug+'\')">'+
    '<div class="bk" style="--cv:'+coverOf(c)+'">'+artHTML(c)+'</div>'+
    '<div class="kc-main"><h3 class="kc-t"><button type="button">'+esc(c.title)+'</button></h3><p class="kc-sub">'+esc(c.subtitle||"")+'</p></div>'+
    '<div class="kc-meta"><p class="kc-foot">'+(c.difficulty?esc(levelOf(c))+", ":"")+nm+' module'+(nm===1?"":"s")+', '+tot+' lesson'+(tot===1?"":"s")+'</p>'+
    '<p class="kc-st">'+(p>=100?"Completed":p>0?p+"% done":"Not started")+'</p>'+x+'</div></div>';
}
var catQ="", catTab="all";
function filterCatalog(q){ catQ=(q||"").trim().toLowerCase(); applyCatalog(); }
function setCatTab(t){
  catTab=t;
  document.querySelectorAll(".home-tab").forEach(function(b){ b.classList.toggle("active", b.getAttribute("data-tab")===t); });
  applyCatalog();
}
function applyCatalog(){
  var any=false;
  document.querySelectorAll(".catalog .kc:not(.kc-new)").forEach(function(e){
    var show=(!catQ || (e.getAttribute("data-search")||"").indexOf(catQ)>=0) && (catTab==="all" || e.getAttribute("data-status")===catTab);
    e.style.display = show ? "" : "none"; if(show) any=true;
  });
  var none=document.getElementById("catNone");
  if(none) none.style.display = any ? "none" : "";
}
function libraryHTML(){
  const courses=allCourses();
  const cards=courses.map(cardHTML).join("");
  const empty='<div class="empty"><div class="bk" style="--cv:'+COVERS[0]+'" aria-hidden="true"><div class="bk-art" style="--n:3"><span><i></i><i></i><i></i></span><span><i></i><i></i><i></i></span><span><i></i><i></i></span></div></div><div class="empty-txt"><h3>No courses yet</h3>'+
    '<p>Generate one with your AI coding agent using the course-builder skill, or upload a course file you already have.</p>'+
    '<div class="empty-actions"><button class="btn btn-dark" onclick="openGenerate()">Generate course</button>'+
    '<button class="btn" onclick="pickFile()">Upload course</button></div></div></div>';
  catQ=""; catTab="all";
  let done=0, total=0; const cnt={all:courses.length,progress:0,new:0,done:0};
  courses.forEach(function(c){ const p=pct(c); done+=getDone(c.slug).size; total+=totalLessons(c); cnt[p>=100?"done":p>0?"progress":"new"]++; });
  const tab=(k,l)=>'<button class="home-tab'+(k==="all"?" active":"")+'" data-tab="'+k+'" onclick="setCatTab(\''+k+'\')">'+l+'<i>'+cnt[k]+'</i></button>';
  const now=new Date(), hr=now.getHours(), streak=currentStreak();
  const hello=hr<12?"Good morning":hr<18?"Good afternoon":"Good evening";
  const nc=courses.length+' course'+(courses.length===1?"":"s");
  const sub=!courses.length ? "Your shelf is empty. Build your first course below." :
    courses.length===1 ? (done&&streak>0?'<b>'+streak+'-day</b> streak':"Ready when you are.") :
    done ? '<b>'+done+'</b> of <b>'+total+'</b> lessons done across '+nc+(streak>0?', <b>'+streak+'-day</b> streak':"") :
    '<b>'+total+'</b> lessons across '+nc+', ready when you are.';
  const feat=courses.find(function(c){ const p=pct(c); return p>0&&p<100&&nextUp(c); })||courses.find(function(c){ return pct(c)===0&&nextUp(c); });
  const add='<div class="kc kc-new" onclick="openGenerate()"><div class="bk bk-blank" aria-hidden="true">+</div><div class="kc-main"><h3 class="kc-t"><button type="button">Create a course</button></h3>'+
    '<p class="kc-sub">Give your AI agent a topic or source files and it builds the course.</p>'+
    '<button type="button" class="kc-up" onclick="event.stopPropagation();pickFile()">or upload a course file</button></div></div>';
  return shellOpen("library")+'<main><div class="page home" id="dropzone">'+
    '<input type="file" id="fileInput" accept=".json,application/json" multiple style="display:none" onchange="onUploadFiles(this.files)">'+
    '<div class="sheet"><div class="home-in"><div class="home-top"><h1 class="home-h">'+hello+'</h1><p class="home-sub">'+sub+'</p>'+
    '<p class="home-date">'+now.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"})+'</p></div>'+
    (courses.length ? (feat?featuredHTML(feat):"") : empty)+'</div></div>'+
    (courses.length ? '<div class="shelf"><div class="home-in"><div class="lib-head"><h2 class="lib-h">Library</h2>'+
      '<div class="home-tabs">'+tab("all","All")+tab("progress","In progress")+tab("new","Not started")+tab("done","Completed")+'</div>'+
      '<label class="home-search">'+IC_SEARCH+'<input type="text" placeholder="Search courses" aria-label="Search courses" oninput="filterCatalog(this.value)"></label>'+
      '<div class="home-actions"><button class="btn" onclick="pickFile()">Upload</button>'+
      '<button class="btn btn-dark" onclick="openGenerate()">New course</button></div></div>'+
      '<div class="catalog">'+cards+add+'</div><p id="catNone" class="cat-none" style="display:none">No courses match.</p></div></div>' : "")+
    '</div></main></div></div>';
}

/* ---------- view: generate ---------- */
function generateHTML(){
  const n=allCourses().length;
  return shellOpen("generate")+'<main><div class="page gen"><div class="home-in">'+
    '<h1 class="lesson-h1">What do you want to learn?</h1>'+
    '<p class="l-sub">Type a topic. You get a prompt to give your AI agent, which builds the course.</p>'+
    '<div class="gen-row"><input id="gtopic" class="gen-input" placeholder="For example, how batteries work" aria-label="Topic" autocomplete="off">'+
    '<button class="ft-go gen-btn" onclick="doGenerate()">Generate</button></div>'+
    '<p class="gen-note">You have '+n+' course'+(n===1?"":"s")+' in your library. Guides and roadmaps are coming soon.</p>'+
    '<div id="genOut"></div></div></div></main></div></div>';
}

/* ---------- view: course ---------- */
function courseTabs(c){
  const v=view.name;
  const tab=(active,on,label,badge)=>
    '<button class="sn-link ctab'+(active?" active":"")+'"'+(active?' aria-current="page"':"")+' onclick="'+on+'">'+label+(badge?'<i>'+badge+'</i>':"")+'</button>';
  return '<nav class="ctabs" aria-label="Course">'+
    tab(v==="outline"||v==="lesson"||v==="quiz","openOutline()","Outline","")+
    tab(v==="projects"||v==="project","openProjects()","Projects","")+
    tab(v==="review","openReview()","Review",dueCards(c).length)+
    ((c.glossary||[]).length?tab(v==="glossary","openGlossary()","Glossary",""):"")+
    tab(v==="notes","openNotes()","Notes",noteCount(c))+
  '</nav>';
}
function courseTopbar(c){
  const v=view.name;
  const back=v==="project"?["openProjects()","Back to projects"]:v==="lesson"||v==="quiz"?["openOutline()","Back to outline"]:["openLibrary()","All courses"];
  return '<header class="snav cnav"><button class="sn-brand" onclick="openLibrary()" aria-label="My Learning"><span class="brand-mark">'+IC.grad+'</span></button>'+
    '<button class="sn-link back" onclick="'+back[0]+'">'+IC.chevL+back[1]+'</button>'+courseTabs(c)+
    '<span class="cn-pct">'+pct(c)+'% complete</span></header>';
}
function courseSidebar(c){
  const d=getDone(c.slug), exp=getExpanded(c.slug);
  const curMid=(view.name==="lesson"||view.name==="quiz") ? view.mid : null;
  let h='<aside aria-label="Course content"><button class="side-title" onclick="openOutline()"><span class="bk" style="--cv:'+coverOf(c)+'">'+artHTML(c)+'</span>'+
    '<span class="side-t"><b>'+esc(c.title)+'</b><span>'+d.size+' of '+totalLessons(c)+' lessons done</span></span></button>'+
    '<label class="home-search side-search">'+IC_SEARCH+'<input type="text" placeholder="Search lessons" aria-label="Search lessons" oninput="filterSide(this.value)"></label>';
  c.modules.forEach((m,i) => {
    const open = exp.has(m.id) || m.id===curMid;
    h+='<div class="mod-acc'+(open?" open":"")+'">'+
      '<button class="mod-head" aria-expanded="'+open+'" onclick="toggleModule(\''+m.id+'\')"><span class="mod-num">'+(i+1)+'</span>'+
      '<span class="mod-name">'+esc(m.title)+'</span>'+
      '<span class="chev'+(open?" down":"")+'">'+IC.chevR+'</span></button><div class="mod-lessons">';
    m.lessons.forEach(l => {
      const cur = view.name==="lesson" && view.lid===l.id;
      const ld = d.has(l.id);
      h+='<button class="sub-lesson'+(cur?" current":"")+'"'+(cur?' aria-current="page"':"")+' onclick="openLesson(\''+m.id+'\',\''+l.id+'\')">'+
        '<span class="sub-dot'+(ld?" done":"")+'">'+(ld?IC.check:"")+'</span>'+
        '<span class="sub-name">'+esc(l.title)+'</span></button>';
    });
    h+='</div></div>';
  });
  return h+'</aside>';
}
function tailRow(title,body){
  return '<section class="tl"><h2>'+title+'</h2><div class="tl-b">'+body+'</div></section>';
}
function filterSide(q){
  q=(q||"").trim().toLowerCase();
  const a=document.querySelector(".layout>aside"); if(!a) return;
  a.classList.toggle("searching", !!q);
  a.querySelectorAll(".sub-lesson").forEach(function(b){ b.style.display = !q || b.textContent.toLowerCase().indexOf(q)>=0 ? "" : "none"; });
}
function studyPlanHTML(c){
  const plan=c.studyPlan;
  if(!plan || !plan.length) return "";
  return tailRow("Study plan", '<ol class="plan">'+plan.map(w =>
    '<li><span class="plan-wk"><b>Week '+w.week+'</b>'+(w.hours?'<span>'+w.hours+' hour'+(w.hours===1?"":"s")+'</span>':"")+'</span>'+
    '<div><p>'+esc(w.focus)+'</p>'+(w.items&&w.items.length?'<ul>'+w.items.map(i=>'<li>'+esc(i)+'</li>').join("")+'</ul>':"")+'</div></li>'
  ).join("")+'</ol>');
}
function nextStepsHTML(c){
  const ns=c.nextSteps;
  if(!ns || !ns.length) return "";
  return tailRow("Where to go next", '<ul class="nextsteps">'+ns.map(s => '<li><b>'+esc(s.title)+'</b>'+(s.why?'<p>'+esc(s.why)+'</p>':"")+'</li>').join("")+'</ul>');
}
function sourceLink(s){
  const t=esc(s.title||s.id);
  return s.url && /^https?:\/\//i.test(s.url) ? '<a href="'+esc(s.url).replace(/"/g,"&quot;")+'" target="_blank" rel="noopener">'+t+'</a>' : t;
}
function sourcesHTML(c){
  const src=c.sources;
  if(!src || !src.length) return "";
  return tailRow("Sources", '<ol class="sources">'+src.map(s => '<li><span>'+sourceLink(s)+'</span>'+(s.kind?'<span class="src-kind">'+esc(s.kind)+'</span>':"")+'</li>').join("")+'</ol>');
}
function basedOnHTML(c,l){
  const cited=l.sources;
  if(!cited || !cited.length) return "";
  const byId={}; (c.sources||[]).forEach(s => { byId[s.id]=s; });
  const items=cited.map(r => sourceLink(byId[r.id]||{id:r.id})+(r.loc?' ('+esc(r.loc)+')':"")).join("; ");
  return '<p class="based-on">Based on '+items+'</p>';
}
function roadmapLabel(){
  const b=document.querySelector(".rm-expand"); if(!b) return;
  b.textContent=[...document.querySelectorAll(".rm-mod")].every(x=>x.open)?"Collapse all":"Expand all";
}
function landingStart(){
  const c=cur(), d=getDone(c.slug);
  for(const m of c.modules) for(const l of m.lessons) if(!d.has(l.id)){ openLesson(m.id,l.id); return; }
  const m=c.modules[0]; if(m && m.lessons[0]) openLesson(m.id,m.lessons[0].id);
}
function roadmapExpand(){
  const ds=[...document.querySelectorAll(".rm-mod")]; const open=!ds.every(x=>x.open);
  ds.forEach(x=>{ x.open=open; });
}
function filterRoadmap(q){
  q=(q||"").trim().toLowerCase();
  let shown=0;
  document.querySelectorAll(".rm-mod").forEach(function(dt){
    let any=false;
    dt.querySelectorAll(".rm-lesson").forEach(function(r){
      const show=!q || r.textContent.toLowerCase().indexOf(q)>=0;
      r.style.display=show?"":"none"; if(show) any=true;
    });
    dt.style.display=any?"":"none"; if(any) shown++;
    if(q && any) dt.open=true;
  });
  document.getElementById("rmNone").style.display=shown?"none":"";
}
function outlineHTML(c){
  const d=getDone(c.slug), k=courseCounts(c);
  const nq=c.modules.filter(m=>m.quiz && m.quiz.questions && m.quiz.questions.length).length;
  const many=(n,w)=>n+' '+w+(n===1?"":"s");
  const inc=(t,n)=>n?'<li class="ft-mod"><span class="ft-mod-t">'+t+'</span><span class="ft-mod-n">'+n+'</span></li>':"";
  const facts=[c.difficulty?esc(levelOf(c)):"", k.hours?many(k.hours,"hour"):"", d.size?d.size+' of '+many(k.lessons,"lesson")+' done':""].filter(Boolean).join(", ");
  let h='<div class="sheet"><div class="home-in"><section class="ft co" style="--cv:'+coverOf(c)+'"><div class="ft-page">'+
    (facts?'<p class="ft-k">'+facts+'</p>':"")+
    '<h1 class="ft-next long">'+esc(c.title)+'</h1><p class="co-sub">'+esc(c.subtitle||"")+'</p>'+
    '<div class="ft-act"><button class="ft-go" type="button" onclick="landingStart()">'+(d.size?"Continue learning":"Start learning")+'</button>'+
    '<button class="tlink" type="button" onclick="document.getElementById(\'roadmap\').scrollIntoView({behavior:\'smooth\'})">Course content</button></div>'+
    '<h2 class="ft-path">What\'s included</h2><ul class="ft-mods">'+
    inc("Lessons", k.lessons+' in '+many(c.modules.length,"module"))+inc("Quizzes",nq)+inc("Challenges",k.challenges)+inc("Projects",k.projects)+'</ul></div>'+
    '<div class="bk" style="--cv:'+coverOf(c)+'">'+artHTML(c)+'</div></section>';
  const learn=(c.outcomes||[]).length ? '<div class="learn"><h2 class="lib-h">What you\'ll learn</h2><ul>'+c.outcomes.map(o=>'<li>'+esc(o)+'</li>').join("")+'</ul></div>' : "";
  const about=(c.audience?'<h3>Who it\'s for</h3><p>'+esc(c.audience)+'</p>':"")+
    ((c.prerequisites||[]).length?'<h3>Prerequisites</h3><ul>'+c.prerequisites.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':"");
  if(learn||about) h+='<section class="co-about">'+learn+(about?'<div class="about">'+about+'</div>':"")+'</section>';
  h+='</div></div><section class="shelf" id="roadmap"><div class="home-in"><div class="lib-head"><h2 class="lib-h">Course content</h2>'+
    '<p class="rm-count">'+many(c.modules.length,"module")+', '+many(k.lessons,"lesson")+(nq?', '+(nq===1?"1 quiz":nq+" quizzes"):"")+'</p>'+
    '<label class="home-search">'+IC_SEARCH+'<input type="text" placeholder="Search lessons" aria-label="Search lessons" oninput="filterRoadmap(this.value)"></label>'+
    '<button class="btn rm-expand" onclick="roadmapExpand()">'+(c.modules.length===1?"Collapse all":"Expand all")+'</button></div><div class="rm-list">';
  c.modules.forEach((m,mi) => {
    h+='<details class="rm-mod" id="blk-'+m.id+'"'+(mi===0?" open":"")+' ontoggle="roadmapLabel()"><summary><span class="rm-n">'+(mi+1)+'</span>'+
      '<span class="rm-t">'+esc(m.title)+'</span><span class="rm-c">'+many(m.lessons.length,"lesson")+'</span><span class="chev">'+IC.chevR+'</span></summary><div class="rm-body">'+
      (m.summary?'<p class="rm-sum">'+esc(m.summary)+'</p>':"");
    m.lessons.forEach(l => {
      const done=d.has(l.id), meta=[typeLabel(l), l.estimatedMinutes?l.estimatedMinutes+' min':""].filter(Boolean).join(", ");
      h+='<button class="rm-lesson" onclick="openLesson(\''+m.id+'\',\''+l.id+'\')"><span class="sub-dot'+(done?" done":"")+'">'+(done?IC.check:"")+'</span>'+
        '<span class="rm-l">'+esc(l.title)+'</span><span class="rm-k">'+meta+'</span></button>';
    });
    if(m.quiz && m.quiz.questions && m.quiz.questions.length)
      h+='<button class="rm-lesson" onclick="openQuiz(\''+m.id+'\')"><span class="sub-dot"></span><span class="rm-l">Module quiz</span><span class="rm-k">'+many(m.quiz.questions.length,"question")+'</span></button>';
    h+='</div></details>';
  });
  h+='</div><p id="rmNone" class="cat-none" style="display:none">No lessons match.</p></div></section>';
  h+=outlineProjectsHTML(c);
  const faq=(c.faq||[]).map(f=>'<details class="faq"><summary>'+esc(f.q)+'<span class="chev">'+IC.chevR+'</span></summary><div class="read">'+marked.parse(String(f.a||""))+'</div></details>').join("");
  const tail=studyPlanHTML(c)+(faq?tailRow("Questions",faq):"")+nextStepsHTML(c)+sourcesHTML(c);
  if(tail) h+='<div class="'+(k.projects?"shelf":"sheet")+' tail"><div class="home-in">'+tail+'</div></div>';
  return h;
}
function lessonHTML(c){
  const m=findModule(c,view.mid), l=findLesson(c,view.mid,view.lid);
  const body=(c._bodies && c._bodies[l.id]) || "*Lesson content missing.*";
  const objs=(l.objectives||[]).map(o=>"<li>"+esc(o)+"</li>").join("");
  const d=getDone(c.slug).has(l.id);
  const s=seqFor(c), i=seqIndex();
  const mi=c.modules.indexOf(m)+1, li=m.lessons.findIndex(x=>x.id===l.id)+1, type=typeLabel(l);
  return '<div class="lesson"><p class="l-k"><span>Module '+mi+': '+esc(m.title)+'</span><span>Lesson '+li+' of '+m.lessons.length+'</span>'+
    (l.estimatedMinutes?'<span>'+l.estimatedMinutes+' minutes</span>':"")+(type?'<span>'+type+'</span>':"")+'</p>'+
    '<h1 class="lesson-h1">'+esc(l.title)+'</h1>'+
    (objs?'<div class="obj"><h2>You will learn to</h2><ul>'+objs+'</ul></div>':"")+
    '<article class="read">'+marked.parse(body)+'</article>'+basedOnHTML(c,l)+
    '<div class="pager">'+
      '<button class="btn" '+(i<=0?"disabled":"")+' onclick="goPrev()">'+IC.chevL+' Previous</button>'+
      '<button class="btn btn-dark'+(d?" done":"")+'" onclick="toggleDone(\''+l.id+'\')">'+(d?IC.check+" Completed":"Mark as done")+'</button>'+
      '<button class="btn" '+(i>=s.length-1?"disabled":"")+' onclick="goNext()">Next '+IC.chevR+'</button>'+
    '</div></div>';
}
function quizShellHTML(c){
  const m=findModule(c,view.mid), mi=c.modules.indexOf(m)+1, s=seqFor(c), n=m.quiz.questions.length;
  return '<div class="lesson quiz"><p class="l-k"><span>Module '+mi+' quiz</span><span>'+n+' question'+(n===1?"":"s")+'</span></p>'+
    '<h1 class="lesson-h1">'+esc(m.title)+'</h1><p class="l-sub">Pick the best answer to each question.</p>'+
    '<div class="quiz-body" id="quizBody"></div><div class="score" id="score" aria-live="polite"></div>'+
    '<div class="pager"><button class="btn" onclick="goPrev()">'+IC.chevL+' Previous</button>'+
    '<button class="btn btn-dark" '+(seqIndex()>=s.length-1?"disabled":"")+' onclick="goNext()">Next '+IC.chevR+'</button></div></div>';
}
function mountQuiz(c){
  const m=findModule(c,view.mid), qb=document.getElementById("quizBody");
  let answered=0, correct=0;
  m.quiz.questions.forEach((q,qi) => {
    const card=document.createElement("div"); card.className="q";
    card.innerHTML='<p class="q-prompt"><span class="q-n">'+(qi+1)+'</span><span>'+esc(q.prompt)+'</span></p>';
    const opts=[];
    q.options.forEach((opt,oi) => {
      const b=document.createElement("button"); b.className="opt"; b.textContent=opt;
      b.onclick=()=>{ if(b.classList.contains("locked")) return;
        opts.forEach(o=>o.classList.add("locked"));
        const right=oi===q.answerIndex;
        if(right){ b.classList.add("correct"); correct++; } else { b.classList.add("wrong"); opts[q.answerIndex].classList.add("correct"); }
        answered++;
        const ex=document.createElement("div"); ex.className="explain";
        ex.innerHTML="<b>"+(right?"Correct.":"Not quite.")+"</b> "+esc(q.explanation);
        card.appendChild(ex);
        document.getElementById("score").textContent="Score: "+correct+" / "+answered+" answered";
        if(answered===m.quiz.questions.length) recordQuiz(c.slug, m.quiz.id, correct, answered); };
      opts.push(b); card.appendChild(b);
    });
    qb.appendChild(card);
  });
}
function mapHTML(c){
  const W=900, cx=W/2;
  const modW=250, modH=56, lesW=264, lesH=54, lesGap=10, gapX=54, bandPad=48;
  let y=0;
  const nodes=[], lessons=[], conns=[];
  c.modules.forEach((m,i) => {
    const right = i%2===0, n=m.lessons.length, dir = right?1:-1;
    const blockH = n*lesH + (n-1)*lesGap;
    const bandH = Math.max(modH+bandPad, blockH+bandPad);
    const cyy = y + bandH/2;
    nodes.push({cy:cyy, mid:m.id, label:m.title});
    const blockTop = cyy - blockH/2;
    const lx = right ? cx+modW/2+gapX : cx-modW/2-gapX-lesW;
    const mEdge = right ? cx+modW/2 : cx-modW/2;
    m.lessons.forEach((l,j) => {
      const ly = blockTop + j*(lesH+lesGap), lcy = ly + lesH/2;
      lessons.push({x:lx, y:ly, mid:m.id, lid:l.id, label:l.title});
      const lEdge = right ? lx : lx+lesW;
      const c1 = mEdge + dir*gapX*0.5, c2 = lEdge - dir*gapX*0.5;
      conns.push("M "+mEdge+" "+cyy+" C "+c1+" "+cyy+", "+c2+" "+lcy+", "+lEdge+" "+lcy);
    });
    y += bandH;
  });
  const H = y + 24;
  const firstCy=nodes[0].cy, lastCy=nodes[nodes.length-1].cy;
  let svg='<svg class="map-svg" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">';
  svg+='<line x1="'+cx+'" y1="'+firstCy+'" x2="'+cx+'" y2="'+lastCy+'" stroke="#16263F" stroke-width="3"/>';
  conns.forEach(p => svg+='<path d="'+p+'" fill="none" stroke="#8A97A8" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>');
  lessons.forEach(l => svg+='<foreignObject x="'+l.x+'" y="'+l.y+'" width="'+lesW+'" height="'+lesH+'"><button xmlns="http://www.w3.org/1999/xhtml" class="mapbox lesbox" onclick="openLesson(\''+l.mid+'\',\''+l.lid+'\')">'+esc(l.label)+'</button></foreignObject>');
  nodes.forEach(nd => svg+='<foreignObject x="'+(cx-modW/2)+'" y="'+(nd.cy-modH/2)+'" width="'+modW+'" height="'+modH+'"><button xmlns="http://www.w3.org/1999/xhtml" class="mapbox modbox" onclick="openModuleFromMap(\''+nd.mid+'\')">'+esc(nd.label)+'</button></foreignObject>');
  svg+='</svg>';
  return '<div class="wide"><h1 class="lesson-h1">Course map</h1><p class="l-sub">Pick a module or a lesson to open it.</p><div class="map-wrap" tabindex="0">'+svg+'</div></div>';
}

/* ---------- render ---------- */
function outlineProjectsHTML(c){
  const n=(c.projects||[]).length;
  if(!n) return "";
  return '<section class="sheet" id="projects"><div class="home-in"><div class="lib-head"><h2 class="lib-h">Projects</h2>'+
    '<p class="rm-count">'+n+' to build from start to finish</p></div>'+projRows(c)+'</div></section>';
}
function projMeta(pr){
  return [pr.capstone?"Capstone":esc(levelOf(pr)), pr.estimatedHours?'about '+pr.estimatedHours+' hour'+(pr.estimatedHours===1?"":"s"):""].filter(Boolean).join(", ");
}
function projRows(c){
  return '<div class="proj-list">'+(c.projects||[]).slice().sort((a,b)=>(a.capstone?1:0)-(b.capstone?1:0)).map((pr,i)=>
    '<button class="pcard" onclick="openProject(\''+pr.id+'\')"><span class="rm-n">'+(i+1)+'</span>'+
    '<span class="pc-main"><b class="pcard-title">'+esc(pr.title)+'</b><span class="pcard-sum">'+esc(pr.summary)+'</span></span>'+
    '<span class="pc-meta">'+projMeta(pr)+'</span></button>').join("")+'</div>';
}
function projectsHTML(c){
  const n=(c.projects||[]).length;
  return '<div class="wide"><h1 class="lesson-h1">Projects</h1>'+
    '<p class="l-sub">'+(n?n+' to build from start to finish.':'This course has no projects yet.')+'</p>'+(n?projRows(c):"")+'</div>';
}
function projectHTML(c){
  const projects = c.projects || [];
  const idx = projects.findIndex(p => p.id===view.pid);
  const pr = projects[idx]; if(!pr) return projectsHTML(c);
  const ul = arr => '<ul>'+arr.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul>';
  const ol = arr => '<ol class="psteps">'+arr.map(s=>'<li>'+esc(s)+'</li>').join("")+'</ol>';
  const section = (title,body) => body ? '<h2>'+title+'</h2>'+body : "";
  const fact = (k,arr) => arr&&arr.length ? '<div><dt>'+k+'</dt><dd>'+arr.map(esc).join(", ")+'</dd></div>' : "";
  const facts=fact("Skills",pr.skills)+fact("Tools",pr.techStack), meta=projMeta(pr);
  return '<div class="lesson"><p class="l-k"><span>Project '+(idx+1)+' of '+projects.length+'</span>'+(meta?'<span>'+meta+'</span>':"")+'</p>'+
    '<h1 class="lesson-h1">'+esc(pr.title)+'</h1>'+
    '<p class="l-sub">'+esc(pr.summary)+'</p>'+
    (facts?'<dl class="pfacts">'+facts+'</dl>':"")+
    '<div class="read">'+
    section("The scenario", '<p>'+esc(pr.scenario)+'</p>')+
    section("Requirements", ul(pr.requirements))+
    section("Build it step by step", ol(pr.milestones))+
    section("Stretch goals", pr.stretchGoals&&pr.stretchGoals.length?ul(pr.stretchGoals):"")+
    section("Deliverables", pr.deliverables&&pr.deliverables.length?ul(pr.deliverables):"")+
    dodHTML(c,pr)+
    section("How to talk about this in an interview", ul(pr.interviewAngle))+'</div>'+
    '<div class="pager">'+
      '<button class="btn" '+(idx<=0?"disabled":"")+' onclick="openProject(\''+(projects[idx-1]||{}).id+'\')">'+IC.chevL+' Previous</button>'+
      '<button class="btn" onclick="openProjects()">All projects</button>'+
      '<button class="btn" '+(idx>=projects.length-1?"disabled":"")+' onclick="openProject(\''+(projects[idx+1]||{}).id+'\')">Next '+IC.chevR+'</button>'+
    '</div></div>';
}

/* ---------- lesson enhancement: interactive diagrams ---------- */
function enhanceLesson(){
  const art=document.querySelector("article.read");
  if(art){ enhanceDiagrams(art); enhanceChecks(art); enhanceQuizzes(art); enhanceFills(art); enhanceChallenges(art); enhanceLive(art); highlightCode(art); enhanceRunnable(art); enhanceCallouts(art); enhanceZoom(art); enhanceSectionNav(art); applyHighlights(art); }
}
// A sticky "section tab" rail built from the lesson's real H2 headings — the
// data-honest version of the mockup's lesson tabs (jump + scroll-spy active).
function enhanceSectionNav(art){
  const hs=[].slice.call(art.querySelectorAll("h2"));
  if(hs.length<2) return;
  const nav=document.createElement("nav"); nav.className="sectnav";
  const btns=hs.map(function(h,i){
    if(!h.id) h.id="sec-"+i;
    const b=document.createElement("button"); b.className="sectpill"; b.type="button"; b.textContent=h.textContent;
    b.onclick=function(){ h.scrollIntoView({behavior:"smooth",block:"start"}); };
    nav.appendChild(b); return b;
  });
  art.parentNode.insertBefore(nav, art);
  if("IntersectionObserver" in window){
    let active=-1;
    const io=new IntersectionObserver(function(ents){
      ents.forEach(function(e){ if(e.isIntersecting){ const i=hs.indexOf(e.target);
        if(i>=0 && i!==active){ active=i; btns.forEach((x,j)=>x.classList.toggle("on",j===i)); } } });
    },{rootMargin:"-90px 0px -70% 0px"});
    hs.forEach(h=>io.observe(h));
    btns[0].classList.add("on");
  }
}
function enhanceDiagrams(art){
  art.querySelectorAll("pre > code.language-diagram").forEach(code => {
    let spec; try{ spec=JSON.parse(code.textContent); }catch(e){ return; }
    const el=buildDiagram(spec);
    const pre=code.parentElement; pre.parentNode.replaceChild(el, pre);
  });
}
// Inline check-questions: ```check { "q": "...", "a": "...", "hint": "..." } ``` → collapsible "Show answer".
function enhanceChecks(art){
  art.querySelectorAll("pre > code.language-check").forEach(code => {
    let spec; try{ spec=JSON.parse(code.textContent); }catch(e){ return; }
    if(!spec || !spec.q) return;
    const box=document.createElement("div"); box.className="lesson-check";
    const ans=document.createElement("div"); ans.className="lc-a"; ans.hidden=true;
    ans.innerHTML=marked.parse(String(spec.a||""));
    const btn=document.createElement("button"); btn.className="lc-toggle"; btn.type="button";
    btn.textContent="Show answer";
    btn.onclick=()=>{ ans.hidden=!ans.hidden; btn.textContent=ans.hidden?"Show answer":"Hide answer"; };
    box.innerHTML='<div class="lc-q"><span>'+esc(spec.q)+'</span></div>'+
      (spec.hint?'<div class="lc-hint">Hint: '+esc(spec.hint)+'</div>':"");
    box.appendChild(btn); box.appendChild(ans);
    const pre=code.parentElement; pre.parentNode.replaceChild(box, pre);
  });
}
// Callouts: GitHub-style "> [!NOTE]" admonitions OR educative-style "> **Note:** ..." blockquotes.
function enhanceCallouts(art){
  const VAR={ note:"note", tip:"tip", warning:"warning", "watch out":"warning", caution:"warning",
              important:"key", key:"key", "key idea":"key" };
  const LABEL={ note:"Note", tip:"Tip", warning:"Warning", key:"Key idea" };
  art.querySelectorAll("blockquote").forEach(bq => {
    const text=(bq.textContent||"").trim();
    const adm=text.match(/^\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]/i);
    let variant=null, marker=false;
    if(adm){ variant=VAR[adm[1].toLowerCase()]; marker=true; }
    else {
      const strong=bq.querySelector("strong");
      const s=strong ? strong.textContent.replace(/:\s*$/,"").trim().toLowerCase() : "";
      if(VAR[s]) variant=VAR[s];
    }
    if(!variant) return;
    bq.classList.add("callout","callout-"+variant);
    if(marker){
      const p=bq.querySelector("p");
      if(p) p.innerHTML=p.innerHTML.replace(/^\s*\[![A-Za-z]+\]\s*(<br\s*\/?>)?\s*/i,"");
      const lab=document.createElement("div"); lab.className="callout-label"; lab.textContent=LABEL[variant]||"Note";
      bq.insertBefore(lab, bq.firstChild);
    }
  });
}
// Click an image to zoom it (lightbox); inline SVG diagrams stay interactive.
function enhanceZoom(art){
  art.querySelectorAll("img").forEach(img => {
    img.classList.add("zoomable");
    img.addEventListener("click", () => {
      const ov=document.createElement("div"); ov.className="lightbox";
      const big=document.createElement("img"); big.src=img.src; big.alt=img.alt||"";
      ov.appendChild(big); ov.onclick=()=>ov.remove();
      document.body.appendChild(ov);
    });
  });
}
// ---------- offline syntax highlighting ----------
var HL_LANG = {
  go: { line:["//"], block:true, sq:true,
        kw:"break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var".split(" "),
        ty:"bool string int int8 int16 int32 int64 uint uintptr uint8 uint16 uint32 uint64 byte rune float32 float64 complex64 complex128 error any comparable".split(" "),
        lit:"true false nil iota".split(" ") },
  bash:{ line:["#"], block:false, sq:true,
        kw:"if then else elif fi for while do done case esac in function return export local readonly set echo cd exit".split(" "), ty:[], lit:["true","false"] },
  json:{ line:[], block:false, sq:false, kw:[], ty:[], lit:["true","false","null"] },
  sql:{ line:["--"], block:true, sq:true,
        kw:"select from where group by order having limit insert update delete into values set join left right inner outer on as and or not null create table index primary key".split(" "), ty:[], lit:["true","false","null"] }
};
HL_LANG.sh = HL_LANG.bash; HL_LANG.shell = HL_LANG.bash; HL_LANG.golang = HL_LANG.go;
HL_LANG.js = { line:["//"], block:true, sq:true,
  kw:"const let var function return if else for while do switch case break continue new class extends typeof instanceof in of await async yield throw try catch finally import export default delete void".split(" "),
  ty:[], lit:"true false null undefined this".split(" ") };
HL_LANG.javascript = HL_LANG.js; HL_LANG.ts = HL_LANG.js; HL_LANG.typescript = HL_LANG.js;

HL_LANG.python = { line:["#"], block:false, sq:true,
  kw:"def return if elif else for while in not and or is import from as class try except finally raise with lambda pass break continue yield global nonlocal assert del async await".split(" "),
  ty:"int str float bool list dict set tuple bytes object".split(" "), lit:"True False None self".split(" ") };
HL_LANG.py = HL_LANG.python;

var LANG_FILE={python:"main.py",py:"main.py",go:"main.go",golang:"main.go",bash:"shell",sh:"shell",shell:"shell",
  json:"data.json",sql:"query.sql",js:"script.js",javascript:"script.js",ts:"main.ts",typescript:"main.ts"};
function highlightCode(art){
  art.querySelectorAll("pre > code").forEach(code => {
    if(code.dataset.hl) return;
    var cls=code.className||"";
    if(/language-(diagram|check|quiz|fill|challenge|live|output)/.test(cls)) return;
    var m=cls.match(/language-([\w-]+)/);
    var lang=m?m[1].toLowerCase():"go";                         // course is Go-first; default to go
    var spec=HL_LANG[lang]||HL_LANG.go;
    code.innerHTML=tokenizeCode(code.textContent, spec);
    code.dataset.hl="1";
    buildCodeCard(code.parentElement, code, lang);
  });
}

function tokenizeCode(src, spec){
  var kw=new Set(spec.kw), ty=new Set(spec.ty), lit=new Set(spec.lit);
  // build a combined matcher: comments, strings, numbers, identifiers
  var parts=[];
  if(spec.block) parts.push("\\/\\*[\\s\\S]*?\\*\\/");
  (spec.line||[]).forEach(function(p){ parts.push(escapeRe(p)+"[^\\n]*"); });
  var commentRe = parts.length ? "("+parts.join("|")+")" : "([^\\s\\S])";
  var strParts=['`[^`]*`','"(?:\\\\.|[^"\\\\])*"'];
  if(spec.sq) strParts.push("'(?:\\\\.|[^'\\\\])*'");
  var re=new RegExp(commentRe+"|("+strParts.join("|")+")|(\\b0[xX][0-9a-fA-F]+\\b|\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)|([A-Za-z_]\\w*)","g");
  var out="", last=0, mt;
  while((mt=re.exec(src))){
    if(mt[0]===""){ re.lastIndex++; continue; }
    out+=esc(src.slice(last, mt.index));
    last=re.lastIndex;
    if(mt[1]) out+='<span class="tk-c">'+esc(mt[1])+'</span>';
    else if(mt[2]) out+='<span class="tk-s">'+esc(mt[2])+'</span>';
    else if(mt[3]) out+='<span class="tk-n">'+esc(mt[3])+'</span>';
    else if(mt[4]){
      var w=mt[4], rest=src.slice(re.lastIndex);
      if(kw.has(w)) out+='<span class="tk-k">'+esc(w)+'</span>';
      else if(ty.has(w)) out+='<span class="tk-t">'+esc(w)+'</span>';
      else if(lit.has(w)) out+='<span class="tk-l">'+esc(w)+'</span>';
      else if(/^\s*\(/.test(rest)) out+='<span class="tk-f">'+esc(w)+'</span>'; // function call
      else out+=esc(w);
    }
  }
  out+=esc(src.slice(last));
  return out;
}
function escapeRe(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }

// Wrap a highlighted <pre> in a "code card": filename bar + line-number gutter + copy.
function buildCodeCard(pre, code, lang){
  if(!pre || pre.dataset.card) return;
  pre.dataset.card="1";
  var n=code.textContent.replace(/\n+$/,"").split("\n").length;
  var card=document.createElement("div"); card.className="codecard"; card.dataset.lang=lang;
  var bar=document.createElement("div"); bar.className="codebar";
  var name=document.createElement("span"); name.className="codename"; name.textContent=LANG_FILE[lang]||lang;
  var copy=document.createElement("button"); copy.type="button"; copy.className="codecopy"; copy.innerHTML=IC.copy+"<span>Copy</span>";
  copy.onclick=function(){ copyText(code.textContent, copy); };
  bar.appendChild(name); bar.appendChild(copy);
  var body=document.createElement("div"); body.className="codebody";
  var gutter=document.createElement("div"); gutter.className="codegutter";
  var g=""; for(var i=1;i<=n;i++) g+="<div>"+i+"</div>"; gutter.innerHTML=g;
  pre.parentNode.insertBefore(card, pre);
  card.appendChild(bar); card.appendChild(body);
  body.appendChild(gutter); body.appendChild(pre);
}

function mdInline(s){ return marked.parseInline ? marked.parseInline(String(s==null?"":s)) : esc(s); }
function widgetSpec(code){ try{ return JSON.parse(code.textContent); }catch(e){ return null; } }
function swapPre(code, node){ const pre=code.parentElement; pre.parentNode.replaceChild(node, pre); }
function isJSLang(l){ return l==="js" || l==="javascript"; }

function quizCard(s, tag, done){
  const ans=new Set([].concat(s.answer));
  const multi=ans.size>1;
  const box=document.createElement("div"); box.className="lesson-quiz";
  box.innerHTML='<div class="lw-tag">'+esc(tag)+'</div><div class="lc-q"><span>'+mdInline(s.q)+'</span></div>'+
    (multi?'<div class="lc-hint">Select all that apply.</div>':"");
  const picked=new Set(), opts=[];
  const grade=()=>{
    opts.forEach((o,k)=>{ o.classList.add("locked"); o.classList.remove("sel");
      if(ans.has(k)) o.classList.add("correct"); else if(picked.has(k)) o.classList.add("wrong"); });
    const right=picked.size===ans.size && [...picked].every(k=>ans.has(k));
    const ex=document.createElement("div"); ex.className="explain";
    ex.innerHTML="<b>"+(right?"Correct.":"Not quite.")+"</b> "+mdInline(s.explain||"");
    box.appendChild(ex);
    if(check) check.remove();
    if(done) done(right);
  };
  let check=null;
  s.options.forEach((opt,k)=>{
    const b=document.createElement("button"); b.type="button"; b.className="opt"; b.innerHTML=mdInline(opt);
    b.onclick=()=>{ if(b.classList.contains("locked")) return;
      if(multi){ picked.has(k)?picked.delete(k):picked.add(k); b.classList.toggle("sel"); }
      else { picked.add(k); grade(); } };
    opts.push(b); box.appendChild(b);
  });
  if(multi){ check=document.createElement("button"); check.type="button"; check.className="lc-toggle"; check.textContent="Check answer";
    check.onclick=()=>{ if(picked.size) grade(); }; box.appendChild(check); }
  return box;
}
function isQuizSpec(s){ return !!(s && s.q && Array.isArray(s.options)); }
function enhanceQuizzes(art){
  art.querySelectorAll("pre > code.language-quiz").forEach(code => {
    const s=widgetSpec(code);
    if(isQuizSpec(s)) swapPre(code, quizCard(s, "Quiz"));
  });
  art.querySelectorAll("pre > code.language-quizset").forEach(code => {
    const s=widgetSpec(code);
    const qs=s && Array.isArray(s.questions) ? s.questions.filter(isQuizSpec) : [];
    if(!qs.length) return;
    const set=document.createElement("div"); set.className="lesson-quizset";
    set.innerHTML='<div class="lw-tag">Quick win</div>'+(s.title?'<h4 class="qs-title">'+mdInline(s.title)+'</h4>':"");
    const score=document.createElement("div"); score.className="qs-score";
    let right=0, seen=0;
    const show=()=>{
      const all=seen===qs.length;
      score.textContent=right+" / "+qs.length+" correct"+(all ? (right===qs.length ? ". Clean sweep." : ". The explanations above cover the ones you missed.") : "");
      score.classList.toggle("done", all);
    };
    qs.forEach((q,k)=>set.appendChild(quizCard(q, "Question "+(k+1)+" of "+qs.length, ok=>{ seen++; if(ok) right++; show(); })));
    show(); set.appendChild(score);
    swapPre(code, set);
  });
}
function enhanceFills(art){
  art.querySelectorAll("pre > code.language-fill").forEach(code => {
    const s=widgetSpec(code);
    if(!s || !s.q || !Array.isArray(s.answers) || !s.answers.length) return;
    const norm=x=>String(x).trim().toLowerCase();
    const box=document.createElement("div"); box.className="lesson-quiz";
    box.innerHTML='<div class="lw-tag">Fill in the blank</div><div class="lc-q"><span>'+mdInline(s.q)+'</span></div>';
    const row=document.createElement("div"); row.className="fill-row";
    const inp=document.createElement("input"); inp.type="text"; inp.className="fill-in"; inp.placeholder="Your answer";
    const btn=document.createElement("button"); btn.type="button"; btn.className="lc-toggle"; btn.textContent="Check";
    const show=document.createElement("button"); show.type="button"; show.className="lc-toggle"; show.textContent="Show answer";
    const out=document.createElement("div"); out.className="explain"; out.hidden=true;
    const reveal=ok=>{ out.hidden=false;
      out.innerHTML="<b>"+(ok?"Correct.":"Answer:")+"</b> "+(ok?"":"<code>"+esc(s.answers[0])+"</code> ")+mdInline(s.explain||""); };
    btn.onclick=()=>{ const ok=s.answers.some(a=>norm(a)===norm(inp.value));
      inp.classList.toggle("ok",ok); inp.classList.toggle("no",!ok);
      if(ok) reveal(true); else { out.hidden=false; out.innerHTML="<b>Not quite.</b> Try again, or show the answer."; } };
    inp.onkeydown=e=>{ if(e.key==="Enter") btn.onclick(); };
    show.onclick=()=>reveal(false);
    row.appendChild(inp); row.appendChild(btn); row.appendChild(show);
    box.appendChild(row); box.appendChild(out);
    swapPre(code, box);
  });
}

function runJS(src, calls, cb, wait){
  const body='self.onmessage=function(e){var o=[];var f=function(a){return [].map.call(a,function(x){return typeof x==="object"&&x!==null?JSON.stringify(x):String(x);}).join(" ");};'+
    'console.log=console.info=console.warn=console.error=function(){o.push(f(arguments));};var r=[];'+
    'try{var t=(0,eval)(e.data.src+"\\n;["+e.data.calls.map(function(c){return "function(){return ("+c+")}";}).join(",")+"]");'+
    't.forEach(function(fn){try{r.push({v:JSON.stringify(fn())});}catch(x){r.push({e:String(x)});}});}catch(x){o.push(String(x));}'+
    'setTimeout(function(){postMessage({out:o.join("\\n"),res:r});},e.data.wait!=null?e.data.wait:(e.data.calls.length?0:150));};';
  let w;
  try{ w=new Worker(URL.createObjectURL(new Blob([body],{type:"text/javascript"}))); }catch(e){ cb(null); return; }
  const timer=setTimeout(()=>{ w.terminate(); cb({out:"Timed out after 3s (infinite loop?)",res:[]}); },3000);
  w.onmessage=e=>{ clearTimeout(timer); w.terminate(); cb(e.data); };
  w.onerror=()=>{ clearTimeout(timer); w.terminate(); cb(null); };
  w.postMessage({src:src,calls:calls||[],wait:wait});
}

function enhanceRunnable(art){
  art.querySelectorAll(".codecard").forEach(card => {
    if(card.dataset.run) return;
    const lang=card.dataset.lang||"";
    const next=card.nextElementSibling;
    const outCode=next && next.tagName==="PRE" && next.querySelector("code.language-output");
    const live=isJSLang(lang);
    if(!outCode && !live) return;
    card.dataset.run="1";
    const expected=outCode ? outCode.textContent.replace(/\n+$/,"") : null;
    if(outCode) next.remove();
    const code=card.querySelector("pre > code");
    const bar=card.querySelector(".codebar");
    const run=document.createElement("button"); run.type="button"; run.className="coderun"; run.innerHTML=IC.play+"<span>Run</span>";
    bar.insertBefore(run, bar.lastChild);
    const out=document.createElement("div"); out.className="codeout"; out.hidden=true;
    card.appendChild(out);
    const show=(label,text)=>{ out.hidden=false; out.innerHTML='<div class="codeout-h">'+label+'</div><pre>'+esc(text||"(no output)")+'</pre>'; };
    if(live){ code.contentEditable="true"; code.spellcheck=false; card.classList.add("editable"); }
    run.onclick=()=>{
      if(!live){ show("Output", expected); return; }
      show("Output", "Running…");
      runJS(code.textContent, [], r=>{ if(r) show("Output", r.out); else show("Expected output", expected); });
    };
  });
}

function liveSource(s, values){
  return s.controls.map(c=>"const "+c.name+" = "+JSON.stringify(values[c.name])+";\n").join("")+s.code;
}
function enhanceLive(art){
  art.querySelectorAll("pre > code.language-live").forEach(code => {
    const s=widgetSpec(code);
    if(!s || !Array.isArray(s.controls) || !s.controls.length || typeof s.code!=="string") return;
    const box=document.createElement("div"); box.className="lesson-live";
    box.innerHTML='<div class="lw-tag">Try it live</div>'+(s.title?'<h4 class="ch-title">'+mdInline(s.title)+'</h4>':"")+
      (s.prompt?'<div class="ch-prompt">'+mdInline(s.prompt)+'</div>':"");
    const out=document.createElement("div"); out.className="codeout";
    out.innerHTML='<div class="codeout-h">Output</div><pre></pre>';
    const values={};
    let seq=0, timer=null;
    const run=()=>{
      const mine=++seq;
      runJS(liveSource(s, values), [], r=>{
        if(mine===seq) out.querySelector("pre").textContent=r ? (r.out||"(no output)") : "Live code cannot run in this browser.";
      }, 0);
    };
    s.controls.forEach(c=>{
      const range=c.type==="range";
      const row=document.createElement("label"); row.className="live-row";
      const name=document.createElement("span"); name.className="live-label"; name.textContent=c.label||c.name;
      const input=document.createElement("input"); input.className="live-in"; input.type=range?"range":"text";
      const shown=document.createElement("span"); shown.className="live-val";
      if(range){ input.min=c.min; input.max=c.max; input.step=c.step||"any"; }
      else input.spellcheck=false;
      input.value=c.value;
      const read=()=>{ values[c.name]=range?Number(input.value):input.value; shown.textContent=range?input.value:""; };
      read();
      input.addEventListener("input", ()=>{ read(); clearTimeout(timer); timer=setTimeout(run, 120); });
      row.appendChild(name); row.appendChild(input); row.appendChild(shown); box.appendChild(row);
    });
    box.appendChild(out);
    swapPre(code, box);
    run();
  });
}
function enhanceChallenges(art){
  art.querySelectorAll("pre > code.language-challenge").forEach(code => {
    const s=widgetSpec(code);
    if(!s || !s.prompt) return;
    const lang=String(s.lang||"").toLowerCase();
    const tests=Array.isArray(s.tests)?s.tests:[];
    const hints=Array.isArray(s.hints)?s.hints:[];
    const box=document.createElement("div"); box.className="lesson-challenge";
    box.innerHTML='<div class="lw-tag ch">Challenge</div>'+(s.title?'<h3 class="ch-title">'+esc(s.title)+'</h3>':"")+
      '<div class="ch-prompt">'+marked.parse(String(s.prompt))+'</div>';
    const ta=document.createElement("textarea"); ta.className="ch-code"; ta.spellcheck=false;
    ta.value=s.starter||""; ta.rows=Math.min(22, Math.max(6, ta.value.split("\n").length+1));
    ta.onkeydown=e=>{ if(e.key==="Tab"){ e.preventDefault(); const a=ta.selectionStart; ta.setRangeText("  ", a, ta.selectionEnd, "end"); } };
    box.appendChild(ta);
    const row=document.createElement("div"); row.className="ch-actions";
    const res=document.createElement("div"); res.className="ch-results"; res.hidden=true;
    const mk=(label,cls)=>{ const b=document.createElement("button"); b.type="button"; b.className=cls; b.textContent=label; row.appendChild(b); return b; };
    if(isJSLang(lang) && tests.length){
      mk("Run tests","btn btn-dark").onclick=()=>{
        res.hidden=false; res.innerHTML="Running…";
        runJS(ta.value, tests.map(t=>t.call), r=>{
          if(!r){ res.innerHTML="Could not run code in this browser. Compare with the solution instead."; return; }
          let pass=0;
          const rows=tests.map((t,k)=>{ const got=r.res[k]||{e:r.out||"did not run"};
            const ok=got.e===undefined && got.v===JSON.stringify(t.expect); if(ok) pass++;
            return '<div class="ch-test '+(ok?"ok":"no")+'"><code>'+esc(t.call)+'</code><span>'+(ok?"passed":"expected "+esc(JSON.stringify(t.expect))+", got "+esc(got.e!==undefined?got.e:String(got.v)))+'</span></div>'; }).join("");
          res.innerHTML='<div class="ch-score '+(pass===tests.length?"ok":"no")+'">'+pass+" / "+tests.length+' tests passed</div>'+rows+
            (r.out?'<div class="codeout-h">Console</div><pre>'+esc(r.out)+'</pre>':"");
        });
      };
    }
    if(s.starter!=null) mk("Reset","btn").onclick=()=>{ ta.value=s.starter||""; };
    if(hints.length){
      let shown=0;
      const hb=mk("Show hint (0/"+hints.length+")","btn");
      const hl=document.createElement("ol"); hl.className="ch-hints"; hl.hidden=true;
      hb.onclick=()=>{ if(shown>=hints.length) return; hl.hidden=false;
        const li=document.createElement("li"); li.innerHTML=mdInline(hints[shown]); hl.appendChild(li); shown++;
        hb.textContent="Show hint ("+shown+"/"+hints.length+")"; hb.disabled=shown>=hints.length; };
      box.appendChild(row); box.appendChild(hl);
    } else box.appendChild(row);
    box.appendChild(res);
    if(s.solution){
      const sol=document.createElement("div"); sol.className="ch-solution"; sol.hidden=true;
      const pre=document.createElement("pre"); const c=document.createElement("code");
      if(lang) c.className="language-"+lang; c.textContent=s.solution; pre.appendChild(c);
      sol.appendChild(pre);
      if(s.explain){ const ex=document.createElement("div"); ex.className="ch-explain"; ex.innerHTML=marked.parse(String(s.explain)); sol.appendChild(ex); }
      const sb=mk("Show solution","btn");
      sb.onclick=()=>{ sol.hidden=!sol.hidden; sb.textContent=sol.hidden?"Show solution":"Hide solution"; };
      box.appendChild(sol);
    }
    if(s.expectedOutput){ const eo=document.createElement("div"); eo.className="codeout";
      eo.innerHTML='<div class="codeout-h">Expected output</div><pre>'+esc(s.expectedOutput)+'</pre>'; box.insertBefore(eo, row); }
    swapPre(code, box);
  });
}

const LESSON_TYPES={ challenge:"Challenge", project:"Project", "case-study":"Case study" };
function typeLabel(l){ return LESSON_TYPES[l.type]||""; }
function courseCounts(c){
  const bodies=Object.values(c._bodies||{}).join("\n");
  const n=re=>(bodies.match(re)||[]).length;
  const codeLangs=n(/^```(?!diagram|check|quiz|fill|challenge|live\s*$|output)[a-zA-Z]/gm);
  return {
    lessons: totalLessons(c),
    quizzes: c.modules.filter(m=>m.quiz && m.quiz.questions && m.quiz.questions.length).length + n(/^```(quiz|quizset|fill|check)\s*$/gm),
    challenges: n(/^```challenge\s*$/gm),
    playgrounds: n(/^```output\s*$/gm) + n(/^```live\s*$/gm) + Math.max(0, n(/^```(js|javascript)\s*$/gm) - n(/^```(js|javascript)\s*\n(?:(?!```)[\s\S])*```\s*\n+```output/gm)),
    illustrations: n(/^```diagram\s*$/gm) + n(/<figure class=["']diagram["']/g),
    snippets: codeLangs,
    projects: (c.projects||[]).length,
    hours: c.estimatedMinutes ? Math.max(1, Math.round(c.estimatedMinutes/60)) : 0
  };
}

function buildDiagram(spec){
  const steps=spec.steps||[]; const vb=spec.viewBox||"0 0 600 320"; const shared=spec.shared||"";
  let i=0, playing=false, timer=null;
  const root=document.createElement("figure"); root.className="diagram dplayer";
  const canvas=document.createElement("div"); canvas.className="dcanvas";
  const cap=document.createElement("figcaption"); cap.className="dcap";
  const ctrls=document.createElement("div"); ctrls.className="dctrls";
  const playBtn=document.createElement("button"); playBtn.className="dbtn";
  const prevBtn=document.createElement("button"); prevBtn.className="dbtn"; prevBtn.innerHTML=IC.chevL; prevBtn.setAttribute("aria-label","Previous step");
  const nextBtn=document.createElement("button"); nextBtn.className="dbtn"; nextBtn.innerHTML=IC.chevR; nextBtn.setAttribute("aria-label","Next step");
  const dots=document.createElement("div"); dots.className="ddots";
  const lbl=document.createElement("span"); lbl.className="dlbl";
  steps.forEach((s,k)=>{ const d=document.createElement("button"); d.className="ddot"; d.setAttribute("aria-label","Step "+(k+1)); d.onclick=()=>{stop();i=k;frame();}; dots.appendChild(d); });
  function frame(){
    canvas.innerHTML='<svg viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg">'+shared+(steps[i]&&steps[i].svg||"")+'</svg>';
    cap.textContent=(steps[i]&&steps[i].caption)||"";
    lbl.textContent=(i+1)+" / "+steps.length;
    [...dots.children].forEach((d,k)=>d.classList.toggle("on",k===i));
    playBtn.innerHTML=playing?IC.pause:IC.play; playBtn.setAttribute("aria-label",playing?"Pause":"Play");
  }
  function next(){ i=(i+1)%steps.length; frame(); }
  function prev(){ i=(i-1+steps.length)%steps.length; frame(); }
  function play(){ playing=true; frame(); timer=setInterval(()=>{ i=(i+1)%steps.length; frame(); }, 1800); }
  function stop(){ playing=false; if(timer){clearInterval(timer);timer=null;} frame(); }
  playBtn.onclick=()=>{ playing?stop():play(); };
  prevBtn.onclick=()=>{ stop(); prev(); };
  nextBtn.onclick=()=>{ stop(); next(); };
  ctrls.appendChild(playBtn); ctrls.appendChild(prevBtn); ctrls.appendChild(dots); ctrls.appendChild(nextBtn); ctrls.appendChild(lbl);
  root.appendChild(canvas); root.appendChild(cap); root.appendChild(ctrls);
  frame();
  return root;
}

/* ---------- lesson AI tutor (offline prompt bridge) ---------- */

/* ---------- spaced-repetition review (SM-2) ---------- */
function reviewCards(c){
  const cards=[];
  c.modules.forEach((m,mi) => (m.quiz && m.quiz.questions || []).forEach(q => {
    cards.push({ id:c.slug+":"+q.id, front:q.prompt, back:q.options[q.answerIndex]+" — "+q.explanation, src:"Module "+(mi+1) });
  }));
  (c.glossary||[]).forEach((g,i) => cards.push({ id:c.slug+":g"+i, front:g.term, back:g.definition, src:"Glossary" }));
  cardStore(c.slug).forEach(cc => cards.push({ id:c.slug+":"+cc.id, front:cc.front, back:cc.back, src:cc.src||"My card" }));
  return cards;
}
function reviewState(slug){ try{ return JSON.parse(localStorage.getItem("course-review:"+slug)||"{}"); }catch{ return {}; } }
function saveReviewState(slug,s){ try{ localStorage.setItem("course-review:"+slug, JSON.stringify(s)); }catch{} }
function dueCards(c){ const st=reviewState(c.slug), now=Date.now();
  return reviewCards(c).filter(card => { const s=st[card.id]; return !s || new Date(s.due).getTime()<=now; }); }
function rateCard(cardId, quality){
  const c=cur(); const st=reviewState(c.slug); let s=st[cardId]||{ef:2.5,interval:0,reps:0};
  if(quality<3){ s.reps=0; s.interval=1; }
  else { s.reps++; s.interval = s.reps===1?1 : s.reps===2?6 : Math.round(s.interval*s.ef);
         s.ef=Math.max(1.3, s.ef+(0.1-(5-quality)*(0.08+(5-quality)*0.02))); }
  s.due=new Date(Date.now()+s.interval*86400000).toISOString();
  st[cardId]=s; saveReviewState(c.slug, st); revealAnswer=false; render();
}
function glossaryHTML(c){
  const terms=(c.glossary||[]).slice().sort((a,b)=>a.term.localeCompare(b.term, c.language||"en"));
  if(!terms.length) return '<div class="wide"><h1 class="lesson-h1">Glossary</h1><p class="l-sub">This course has no glossary.</p></div>';
  return '<div class="wide"><h1 class="lesson-h1">Glossary</h1><p class="l-sub">'+terms.length+' key term'+(terms.length>1?"s":"")+' in this course.</p><dl class="glossary">'+
    terms.map(g=>'<div><dt>'+esc(g.term)+'</dt><dd>'+esc(g.definition)+'</dd></div>').join("")+'</dl></div>';
}
function ankiText(c){
  const flat=s=>String(s||"").replace(/\s+/g," ").trim();
  return ["#separator:tab","#html:false","#deck:"+flat(c.title)]
    .concat(reviewCards(c).map(k=>flat(k.front)+"\t"+flat(k.back))).join("\n")+"\n";
}
function downloadAnki(){
  const c=cur(); const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([ankiText(c)],{type:"text/plain"}));
  a.download=c.slug+"-anki.txt"; document.body.appendChild(a); a.click(); a.remove();
}
function reviewHTML(c){
  const n=reviewCards(c).length;
  return '<div class="wide"><h1 class="lesson-h1">Review</h1>'+reviewBodyHTML(c)+
    (n?'<div class="rev-export"><button class="btn" onclick="downloadAnki()">Export to Anki</button><p>Saves all '+n+' card'+(n===1?"":"s")+' as a text file. In Anki choose File, then Import.</p></div>':"")+'</div>';
}
function reviewBodyHTML(c){
  const due=dueCards(c);
  if(!reviewCards(c).length) return '<p class="l-sub">This course has no review cards yet.</p>';
  if(!due.length) return '<p class="l-sub">Nothing is due right now. Cards come back after a few days, so you see them just before you forget them.</p>';
  const card=due[0], act='" onclick="rateCard(\''+card.id+'\',';
  return '<p class="l-sub">'+due.length+' card'+(due.length===1?"":"s")+' due. Answer in your head, then check.</p>'+
    '<div class="rev-card" style="--cv:'+coverOf(c)+'"><p class="rev-src">'+card.src+'</p><p class="rev-q">'+esc(card.front)+'</p>'+
    (revealAnswer ? '<p class="rev-a">'+esc(card.back)+'</p><div class="rev-rate"><span>How well did you know it?</span><button class="btn'+act+'1)">Again</button>'+
      '<button class="btn'+act+'3)">Hard</button><button class="btn'+act+'4)">Good</button><button class="btn'+act+'5)">Easy</button></div>' :
      '<button class="btn rev-reveal" onclick="revealAnswer=true;render()">Show answer</button>')+'</div>';
}

/* ---------- project workspace (definition of done, repo) ---------- */
function dodHTML(c,pr){
  const items=dodItems(pr); const w=projWork(c.slug)[pr.id]||{}; const checks=w.done||[];
  const n=checks.filter(Boolean).length;
  const rows=items.map((it,k)=>'<label class="dod"><input type="checkbox" '+(checks[k]?"checked":"")+' onchange="toggleDoD(\''+pr.id+'\','+k+')"><span>'+esc(it)+'</span></label>').join("");
  return '<div class="work"><h2>Your progress <span>'+n+' of '+items.length+' done</span></h2>'+
    '<div class="dod-list">'+rows+'</div>'+
    '<label class="repo">Link to your code or demo<input class="repo-input" type="url" placeholder="https://" value="'+esc(w.repo||"")+'" oninput="setRepo(\''+pr.id+'\',this.value)"></label>'+
    '<p class="work-note">Saved on this device.</p></div>';
}
function projWork(slug){ try{ return JSON.parse(localStorage.getItem("course-projwork:"+slug)||"{}"); }catch{ return {}; } }
function saveProjWork(slug,w){ try{ localStorage.setItem("course-projwork:"+slug, JSON.stringify(w)); }catch{} }
function dodItems(pr){ return (pr.definitionOfDone && pr.definitionOfDone.length) ? pr.definitionOfDone : pr.requirements; }
function projDone(c,pr){ const w=projWork(c.slug)[pr.id]||{}; const items=dodItems(pr); const checks=w.done||[]; return items.length>0 && items.every((_,k)=>checks[k]); }
function toggleDoD(pid,idx){ const c=cur(); const w=projWork(c.slug); const e=w[pid]||{done:[]}; e.done=e.done||[]; e.done[idx]=!e.done[idx]; w[pid]=e; saveProjWork(c.slug,w); render(); }
function setRepo(pid,val){ const c=cur(); const w=projWork(c.slug); const e=w[pid]||{done:[]}; e.repo=val; w[pid]=e; saveProjWork(c.slug,w); }

/* ---------- completion certificate ---------- */
function courseStats(c){
  const lessons=totalLessons(c), doneL=getDone(c.slug).size;
  const projects=(c.projects||[]).length; const doneP=(c.projects||[]).filter(p=>projDone(c,p)).length;
  return { lessons, doneL, projects, doneP, complete: lessons>0 && doneL>=lessons && projects>0 && doneP>=projects };
}
function downloadCert(){
  const svg=document.getElementById("certSvg"); if(!svg) return;
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(svg);
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([xml],{type:"image/svg+xml"}));
  a.download=cur().slug+"-certificate.svg"; document.body.appendChild(a); a.click(); a.remove();
}
function printCert(){
  const svg=document.getElementById("certSvg"); if(!svg) return;
  const xml=new XMLSerializer().serializeToString(svg);
  const c=cur(); const title=(c&&c.title)||"Certificate";
  const ifr=document.createElement("iframe");
  ifr.setAttribute("aria-hidden","true");
  ifr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(ifr);
  const doc=ifr.contentWindow.document;
  doc.open();
  doc.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(title)+'</title>'+
    '<style>html,body{margin:0}body{display:flex;align-items:center;justify-content:center}'+
    'svg{width:96%;height:auto}@page{size:landscape;margin:0}</style></head><body>'+xml+'</body></html>');
  doc.close();
  let printed=false;
  const go=()=>{ if(printed)return; printed=true; try{ ifr.contentWindow.focus(); ifr.contentWindow.print(); }catch(e){} setTimeout(()=>ifr.remove(), 1500); };
  ifr.onload=go; setTimeout(go, 400);
}
function setCertName(){ const n=prompt("Name to print on the certificate:", localStorage.getItem("course-cert-name")||""); if(n!=null){ localStorage.setItem("course-cert-name", n); render(); } }
function wrapWords(t,max){
  const out=[]; let line="";
  String(t).split(/\s+/).forEach(w=>{ if(line && (line+" "+w).length>max){ out.push(line); line=w; } else line=line?line+" "+w:w; });
  if(line) out.push(line);
  return out;
}
function certificateHTML(c){
  const st=courseStats(c), d=getDone(c.slug);
  const name=localStorage.getItem("course-cert-name")||"Your Name";
  const date=new Date().toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"});
  const many=(n,w)=>n+' '+w+(n===1?"":"s");
  const text=(y,size,fill,t,bold)=>'<text x="290" y="'+y+'" font-size="'+size+'" fill="'+fill+'"'+(bold?' font-weight="600"':"")+'>'+esc(t)+'</text>';
  const u=Math.min(34, 170/mostLessons(c), 500/c.modules.length);
  const blocks=c.modules.map((m,i)=>m.lessons.map((l,j)=>'<rect x="'+(36+j*u).toFixed(1)+'" y="'+(544-(c.modules.length-i)*u).toFixed(1)+'" width="'+(u*.86).toFixed(1)+'" height="'+(u*.86).toFixed(1)+'" fill="#FFFFFF" fill-opacity="'+(d.has(l.id)?1:.3)+'"/>').join("")).join("");
  const big=wrapWords(c.title,31).length<4, size=big?32:24, lines=wrapWords(c.title,big?31:42);
  const nameSize=Math.max(16, Math.min(58, Math.floor(490/(name.length*.54))));
  const after=334+lines.length*size*1.14;
  const cert=
    '<svg id="certSvg" viewBox="0 0 820 580" xmlns="http://www.w3.org/2000/svg" direction="ltr" font-family="Jost, Futura, \'Century Gothic\', \'Trebuchet MS\', sans-serif">'+
    '<rect width="820" height="580" fill="#FFFFFF"/><rect x=".5" y=".5" width="819" height="579" fill="none" stroke="#C9D2DB"/>'+
    '<rect width="242" height="580" fill="'+coverOf(c)+'"/>'+blocks+
    text(78,22,"#16263F","Certificate of completion",true)+
    text(176,19,"#45536A","This certifies that")+
    text(236,nameSize,"#16263F",name,true)+
    text(292,19,"#45536A","completed the course")+
    lines.map((t,i)=>text((334+i*size*1.14).toFixed(0),size,"#16263F",t,true)).join("")+
    text(after.toFixed(0),17,"#45536A",[many(c.modules.length,"module"),many(st.lessons,"lesson"),st.projects?many(st.projects,"project"):""].filter(Boolean).join(", "))+
    text(518,17,"#16263F",date)+text(542,15,"#45536A","Built with course-builder")+'</svg>';
  const note=st.complete ? "You finished every lesson and project." :
    st.doneL+' of '+many(st.lessons,"lesson")+(st.projects?' and '+st.doneP+' of '+many(st.projects,"project"):"")+' done. You can already preview and download it.';
  return '<div class="wide"><h1 class="lesson-h1">Certificate</h1><p class="l-sub">'+note+'</p>'+
    '<div class="cert-wrap">'+cert+'</div>'+
    '<div class="cert-actions"><button class="btn btn-dark" onclick="downloadCert()">Download</button>'+
      '<button class="btn" onclick="printCert()">Print or save as PDF</button><button class="btn" onclick="setCertName()">Set name</button></div></div>';
}

/* ---------- notes & highlights ---------- */
function noteStore(slug){ try{ return JSON.parse(localStorage.getItem("course-notes:"+slug)||"{}"); }catch{ return {}; } }
function saveNoteStore(slug,s){ try{ localStorage.setItem("course-notes:"+slug, JSON.stringify(s)); }catch{} }
function noteCount(c){ const s=noteStore(c.slug); return Object.values(s).reduce((n,a)=>n+(a?a.length:0),0); }
function cardStore(slug){ try{ return JSON.parse(localStorage.getItem("course-cards:"+slug)||"[]"); }catch{ return []; } }
function saveCardStore(slug,a){ try{ localStorage.setItem("course-cards:"+slug, JSON.stringify(a)); }catch{} }

function rerender(){ const y=window.scrollY; render(); window.scrollTo(0,y); }

function onLessonSelect(){
  if(view.name!=="lesson") return;
  const sel=window.getSelection(); const art=document.querySelector("article.read");
  if(!sel || sel.isCollapsed || !art){ hideSelBar(); return; }
  const txt=sel.toString().replace(/\s+/g," ").trim();
  const anchor=sel.anchorNode;
  const inArt = anchor && art.contains(anchor.nodeType===3?anchor.parentNode:anchor);
  if(!txt || txt.length<2 || !inArt){ hideSelBar(); return; }
  pendingSel={ text:txt };
  showSelBar(sel.getRangeAt(0).getBoundingClientRect());
}
function selBar(){
  let tb=document.getElementById("selbar");
  if(!tb){
    tb=document.createElement("div"); tb.id="selbar"; tb.className="selbar";
    tb.innerHTML='<button onclick="addNote(false)">'+IC.spark+' Highlight</button>'+
      '<button onclick="addNote(true)">Note</button>'+
      '<button onclick="addCardFromSel()">'+IC.brain+' Card</button>';
    document.body.appendChild(tb);
  }
  return tb;
}
function showSelBar(rect){
  const tb=selBar(); tb.style.display="flex";
  const top=Math.max(8, rect.top+window.scrollY-44), left=Math.max(8, rect.left+window.scrollX);
  tb.style.top=top+"px"; tb.style.left=left+"px";
}
function hideSelBar(){ const tb=document.getElementById("selbar"); if(tb) tb.style.display="none"; }
function addNote(withNote){
  if(!pendingSel) return;
  const c=cur(), lid=view.lid, store=noteStore(c.slug); const arr=store[lid]||(store[lid]=[]);
  let note=""; if(withNote){ note=(prompt('Note for: "'+pendingSel.text.slice(0,60)+(pendingSel.text.length>60?"…":"")+'"',"")||"").trim(); }
  arr.push({ id:"n"+Date.now(), text:pendingSel.text, note:note, ts:Date.now() });
  saveNoteStore(c.slug, store); pendingSel=null;
  hideSelBar(); window.getSelection().removeAllRanges(); rerender();
}
function addCardFromSel(){
  if(!pendingSel) return;
  const c=cur(), l=findLesson(c,view.mid,view.lid);
  const front=(prompt("Front of card (question/cue):", "From "+l.title)||"").trim();
  if(front===""){ hideSelBar(); return; }
  const cards=cardStore(c.slug); cards.push({ id:"c"+Date.now(), front:front, back:pendingSel.text, src:l.title });
  saveCardStore(c.slug, cards); pendingSel=null;
  hideSelBar(); window.getSelection().removeAllRanges(); toast("Added to Review");
}
function openNoteEditor(hid){
  const c=cur(), lid=view.lid, store=noteStore(c.slug), arr=store[lid]||[];
  const h=arr.find(x=>x.id===hid); if(!h) return;
  const res=prompt('Edit note (blank keeps highlight only). Type "delete" to remove the highlight.', h.note||"");
  if(res===null) return;
  if(res.trim().toLowerCase()==="delete"){ store[lid]=arr.filter(x=>x.id!==hid); }
  else { h.note=res.trim(); }
  saveNoteStore(c.slug, store); rerender();
}
function deleteNote(lid,hid){
  const c=cur(), store=noteStore(c.slug); store[lid]=(store[lid]||[]).filter(x=>x.id!==hid);
  saveNoteStore(c.slug, store); rerender();
}
function applyHighlights(art){
  const c=cur(), lid=view.lid, hs=(noteStore(c.slug)[lid]||[]);
  hs.forEach(h => {
    const walker=document.createTreeWalker(art, NodeFilter.SHOW_TEXT, null);
    let node;
    while(node=walker.nextNode()){
      if(node.parentElement.closest("mark.hl")) continue;
      const idx=node.nodeValue.indexOf(h.text);
      if(idx>=0){
        try{
          const range=document.createRange();
          range.setStart(node, idx); range.setEnd(node, idx+h.text.length);
          const mark=document.createElement("mark");
          mark.className="hl"+(h.note?" has-note":""); mark.dataset.hid=h.id;
          if(h.note) mark.title=h.note;
          mark.addEventListener("click", e => { e.stopPropagation(); openNoteEditor(h.id); });
          range.surroundContents(mark);
        }catch(e){ /* selection spanned formatting; shown in the digest instead */ }
        break;
      }
    }
  });
}
function notesHTML(c){
  const store=noteStore(c.slug);
  const rows=[];
  c.modules.forEach(m => m.lessons.forEach(l => {
    (store[l.id]||[]).forEach(h => rows.push({ mid:m.id, l, h }));
  }));
  let out='<div class="wide"><h1 class="lesson-h1">Notes</h1>';
  if(!rows.length) return out+'<p class="l-sub">Select any text in a lesson to highlight it or add a note. Everything you mark is listed here.</p></div>';
  out+='<p class="l-sub">'+rows.length+' highlight'+(rows.length>1?"s":"")+' in this course.</p><div class="note-list">';
  rows.forEach(r => {
    out+='<div class="note-item"><blockquote class="note-quote">'+esc(r.h.text)+'</blockquote>'+
      (r.h.note?'<p class="note-text">'+esc(r.h.note)+'</p>':"")+
      '<p class="note-foot"><button class="tlink note-jump" onclick="openLesson(\''+r.mid+'\',\''+r.l.id+'\')">'+esc(r.l.title)+'</button>'+
      '<button class="tlink note-del" onclick="deleteNote(\''+r.l.id+'\',\''+r.h.id+'\')">Remove</button></p></div>';
  });
  return out+'</div></div>';
}

/* ---------- learning dashboard ---------- */
function todayKey(){ return new Date().toISOString().slice(0,10); }
function activitySet(){ try{ return new Set(JSON.parse(localStorage.getItem("cb-activity")||"[]")); }catch{ return new Set(); } }
function recordActivity(){ try{ const s=activitySet(); const t=todayKey(); if(!s.has(t)){ s.add(t); localStorage.setItem("cb-activity", JSON.stringify([...s])); } }catch{} }
function currentStreak(){
  const s=activitySet(); if(!s.size) return 0;
  let streak=0; const d=new Date();
  // allow the streak to count even if today isn't logged yet (start from yesterday)
  if(!s.has(todayKey())) d.setDate(d.getDate()-1);
  for(;;){ const k=d.toISOString().slice(0,10); if(s.has(k)){ streak++; d.setDate(d.getDate()-1); } else break; }
  return streak;
}
function quizStore(slug){ try{ return JSON.parse(localStorage.getItem("course-quiz:"+slug)||"{}"); }catch{ return {}; } }
function recordQuiz(slug, qid, correct, total){
  try{ const s=quizStore(slug); const prev=s[qid];
    if(!prev || correct/total >= prev.correct/prev.total){ s[qid]={correct,total,ts:Date.now()}; localStorage.setItem("course-quiz:"+slug, JSON.stringify(s)); }
  }catch{}
}
function quizAccuracy(c){
  const s=quizStore(c.slug); let cor=0,tot=0; Object.values(s).forEach(r=>{cor+=r.correct;tot+=r.total;});
  return { taken:Object.keys(s).length, totalQuizzes:c.modules.length, correct:cor, total:tot, pct: tot?Math.round(cor/tot*100):null };
}
function cardsMastered(c){
  const st=reviewState(c.slug); const ids=new Set(reviewCards(c).map(x=>x.id));
  let n=0; ids.forEach(id=>{ const s=st[id]; if(s && s.reps>=2) n++; }); return n;
}
function pctStr(a,b){ return b? Math.round(a/b*100)+"% done" : ""; }
function estimateFinish(c){
  const st=courseStats(c); const remaining=st.lessons-st.doneL;
  if(remaining<=0) return "Every lesson done";
  const active=activitySet().size;
  if(st.doneL<1 || active<1) return "";
  const days=Math.ceil(remaining/(st.doneL/active));
  const d=new Date(); d.setDate(d.getDate()+days);
  return "On track for "+d.toLocaleDateString(undefined,{month:"short",day:"numeric"});
}
function dashboardHTML(){
  const courses=allCourses();
  let lessonsDone=0, lessonsTotal=0, projShipped=0, projTotal=0, cardsDue=0, mastered=0, highlights=0, started=0;
  courses.forEach(c => {
    const st=courseStats(c);
    lessonsDone+=st.doneL; lessonsTotal+=st.lessons; projShipped+=st.doneP; projTotal+=st.projects;
    cardsDue+=dueCards(c).length; mastered+=cardsMastered(c); highlights+=noteCount(c);
    if(st.doneL>0 || st.doneP>0) started++;
  });
  const streak=currentStreak();
  const fig=(big,of,label,sub)=>'<div class="dash-fig"><p class="dash-big">'+big+(of?'<span> of '+of+'</span>':"")+'</p><p class="dash-label">'+label+'</p><p class="dash-sub">'+sub+'</p></div>';
  let h=shellOpen("dashboard")+'<main><div class="page"><div class="sheet"><div class="home-in"><h1 class="lesson-h1">Dashboard</h1>'+
    '<p class="l-sub">Your progress across every course, kept on this device.</p>';
  if(!courses.length) return h+'<p class="l-sub">You have no courses yet. <button class="tlink" onclick="openGenerate()">Create one</button> to see your progress here.</p></div></div></div></main></div></div>';
  h+='<div class="dash-figs">'+
      fig(lessonsDone, lessonsTotal, "lessons done", pctStr(lessonsDone,lessonsTotal))+
      fig(projShipped, projTotal, "projects done", pctStr(projShipped,projTotal))+
      fig(streak, 0, streak===1?"day in a row":"days in a row", streak?"":"Learn today to start")+
      fig(mastered, 0, "cards mastered", cardsDue?cardsDue+" due now":"None due")+
      fig(highlights, 0, highlights===1?"highlight":"highlights", started+" course"+(started===1?"":"s")+" started")+
    '</div></div></div><div class="shelf"><div class="home-in"><div class="lib-head"><h2 class="lib-h">By course</h2></div><div class="catalog">';
  courses.forEach(c => {
    const st=courseStats(c), acc=quizAccuracy(c), cm=cardsMastered(c);
    const facts=[st.doneL+' of '+st.lessons+' lessons', st.projects?st.doneP+' of '+st.projects+' projects':"", cm?cm+' card'+(cm===1?"":"s")+' mastered':"", acc.pct!=null?acc.pct+'% of quiz answers right':""].filter(Boolean).join(", ");
    h+='<div class="kc" onclick="openCourse(\''+c.slug+'\')"><div class="bk" style="--cv:'+coverOf(c)+'">'+artHTML(c)+'</div>'+
      '<div class="kc-main"><h3 class="kc-t"><button type="button">'+esc(c.title)+'</button></h3><p class="kc-sub">'+facts+'</p></div>'+
      '<div class="kc-meta"><p class="kc-foot">'+pctStr(st.doneL,st.lessons)+'</p><p class="kc-st">'+estimateFinish(c)+'</p></div></div>';
  });
  return h+'</div></div></div></div></main></div></div>';
}

const RTL_LANGS=["ar","he","fa","ur","ps","sd","yi","dv","ckb","ug"];
function render(){
  const app=document.getElementById("app");
  recordActivity();
  syncHash();
  if(view.name==="library"){ app.innerHTML=libraryHTML(); afterRender(); return; }
  if(view.name==="generate"){ app.innerHTML=generateHTML(); afterRender(); return; }
  if(view.name==="dashboard"){ app.innerHTML=dashboardHTML(); afterRender(); return; }
  const c=cur();
  if(!c){ view={name:"library"}; syncHash(); app.innerHTML=libraryHTML(); afterRender(); return; }
  let main;
  if(view.name==="lesson") main=lessonHTML(c);
  else if(view.name==="quiz") main=quizShellHTML(c);
  else if(view.name==="map") main=mapHTML(c);
  else if(view.name==="projects") main=projectsHTML(c);
  else if(view.name==="project") main=projectHTML(c);
  else if(view.name==="review") main=reviewHTML(c);
  else if(view.name==="certificate") main=certificateHTML(c);
  else if(view.name==="notes") main=notesHTML(c);
  else if(view.name==="glossary") main=glossaryHTML(c);
  else main=outlineHTML(c);
  const lang=c.language||"en";
  const dir=RTL_LANGS.indexOf(lang.toLowerCase().split("-")[0])>=0?"rtl":"ltr";
  const mainTag='<main lang="'+esc(lang)+'" dir="'+dir+'"';
  app.innerHTML = view.name==="outline" ? courseTopbar(c)+mainTag+' class="landing">'+main+'</main>'
    : courseTopbar(c)+'<div class="layout">'+courseSidebar(c)+mainTag+'>'+main+'</main></div>';
  const curSub=document.querySelector(".sub-lesson.current"); if(curSub) curSub.scrollIntoView({block:"nearest"});
  if(view.name==="quiz") mountQuiz(c);
  if(view.name==="lesson") enhanceLesson();
  if(view.name==="map"){ const w=document.querySelector(".map-wrap"); w.scrollLeft=(w.scrollWidth-w.clientWidth)/2; }
  afterRender();
}
function afterRender(){
  if(view.name!=="library") return;
  const dz=document.getElementById("dropzone");
  if(!dz) return;
  ["dragenter","dragover"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("drag"); }));
  ["dragleave","drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("drag"); }));
  dz.addEventListener("drop", e => { if(e.dataTransfer && e.dataTransfer.files.length) onUploadFiles(e.dataTransfer.files); });
}

document.addEventListener("mouseup", () => setTimeout(onLessonSelect, 0));
document.addEventListener("mousedown", e => {
  const tb=document.getElementById("selbar");
  if(tb && tb.style.display!=="none" && !tb.contains(e.target)) hideSelBar();
});
document.addEventListener("scroll", hideSelBar, true);

// Boot from the URL so deep links and refreshes land on the right view.
(function boot(){
  const v=viewFromHash();
  view=v;
  if(v.name==="lesson"||v.name==="quiz") expandModule(v.slug, v.mid);
  else if(v.name==="outline") seedExpanded(v.slug);
  render();
})();
