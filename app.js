"use strict";
const $=id=>document.getElementById(id);
const CFG={apiKey:"AIzaSyA-EBwaK-ohdAoHN6WEjVDGMncLNidVBsw",databaseURL:"https://treinos-5d88a-default-rtdb.firebaseio.com",projectId:"treinos-5d88a",loginDomain:"treinos-5d88a.firebaseapp.com"};
const AUTH_KEY="fenille.auth.v3", cacheKey=uid=>"fenille.account.v3."+uid;
const catalog=new Map(CATALOG.map(x=>[x.code,x]));
const clone=x=>JSON.parse(JSON.stringify(x)), arr=x=>Array.isArray(x)?x.filter(v=>v!=null):Object.values(x||{}), str=(x,n=500)=>String(x??"").slice(0,n);
const iso=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const uid=()=>globalThis.crypto?.randomUUID?.()||"p"+Date.now().toString(36)+Math.random().toString(36).slice(2);
const validUser=u=>/^[a-z0-9._-]{3,32}$/.test(u);
const asEmail=u=>u+"@"+CFG.loginDomain;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let cacheWarning=false;
const write=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true}catch{cacheWarning=true;return false}};
const remove=key=>{try{localStorage.removeItem(key)}catch{}};
let token=read(AUTH_KEY,null), profile=null, isAdmin=false, state={plans:[],sessions:{},dirty:{}}, selected="", viewSnapshot=null, syncTimer=null, syncFlight=null, retryTimer=null, pendingRender=false, generation=0;
let editTarget=null,draft=[],memberList={};
let toastTimer;
function toast(msg){$("toast").textContent=msg;$("toast").classList.remove("hidden");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.add("hidden"),3600)}
function show(el,yes){el.classList.toggle("hidden",!yes)}
function errorText(e){const s=e?.message||String(e);if(/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(s))return"Usuário ou senha incorretos.";if(/EMAIL_EXISTS/.test(s))return"Usuário já cadastrado.";if(/TOO_MANY_ATTEMPTS/.test(s))return"Muitas tentativas. Aguarde e tente novamente.";if(/USER_DISABLED|TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND/.test(s))return"Conta ou sessão indisponível. Entre novamente.";if(/PERMISSION_DENIED|Permission denied|401|403/.test(s))return"Acesso negado. Confira as regras e a autorização no Firebase.";if(e?.network)return"Sem conexão com o Firebase. Tente novamente.";return s}
function loginError(msg){$("loginError").textContent=msg;show($("loginError"),!!msg)}
async function request(url,opts={}){
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),12000);let res;
 try{res=await fetch(url,{...opts,signal:ctrl.signal,cache:"no-store",referrerPolicy:"no-referrer"});}
 catch(e){const err=new Error("Falha de conexão");err.network=true;throw err}finally{clearTimeout(timeout)}
 let json;try{json=await res.json()}catch{json=null}
 if(!res.ok){const err=new Error(json?.error?.message||json?.error||("HTTP "+res.status));err.status=res.status;throw err}return json
}
const authCall=(action,body)=>request("https://identitytoolkit.googleapis.com/v1/accounts:"+action+"?key="+CFG.apiKey,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
function authData(raw,username,old={}){return{uid:raw.localId||raw.user_id||old.uid,username,access:raw.idToken||raw.id_token,refresh:raw.refreshToken||raw.refresh_token||old.refresh,expires:Date.now()+Number(raw.expiresIn||raw.expires_in||3600)*1000}}
function saveToken(v){token=v;if(v)write(AUTH_KEY,v);else remove(AUTH_KEY)}
let refreshFlight=null;
async function access(force=false){
 if(!token?.uid)throw Error("Entre novamente.");
 if(!force&&Date.now()<token.expires-60000)return token.access;
 if(refreshFlight)return refreshFlight;
 const prev=token;
 refreshFlight=(async()=>{const raw=await request("https://securetoken.googleapis.com/v1/token?key="+CFG.apiKey,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"refresh_token",refresh_token:prev.refresh})});if(token?.uid!==prev.uid)throw Error("Sessão alterada.");saveToken(authData(raw,prev.username,prev));return token.access})();
 try{return await refreshFlight}finally{refreshFlight=null}
}
async function db(path,method="GET",value,attempt=0){
 const t=await access(), url=CFG.databaseURL+"/"+path.split("/").map(encodeURIComponent).join("/")+".json?auth="+encodeURIComponent(t);
 const opt={method};if(value!==undefined){opt.headers={"Content-Type":"application/json"};opt.body=JSON.stringify(value)}
 try{return await request(url,opt)}catch(e){if(e.status===401&&attempt===0){await access(true);return db(path,method,value,1)}throw e}
}
function setStatus(msg,kind=""){ $("syncText").textContent=msg;$("syncDot").className="sync-dot"+(kind?" "+kind:"") }
function persistCache(){if(token&&profile)write(cacheKey(token.uid),{profile,admin:isAdmin,state});if(cacheWarning)setStatus("Armazenamento local indisponível","warn")}
function normalizeItem(it){
 if(Array.isArray(it))it={name:it[0],group:it[1],code:it[2],sets:4,reps:"8–12",warmup:true};
 let image=str(it?.image,1000);if(image&&!/^https:\/\//i.test(image))image="";
 return{name:str(it?.name,100)||"Exercício",group:str(it?.group,80),code:catalog.has(it?.code)?it.code:"custom",sets:Math.min(12,Math.max(1,parseInt(it?.sets)||4)),reps:str(it?.reps,40)||"8–12",warmup:it?.warmup!==false,image}
}
function normalizePlan(p){return{key:/^[\w-]{1,60}$/.test(p?.key||"")?p.key:uid(),short:str(p?.short,50)||"Treino",day:str(p?.day,30)||"Livre",focus:str(p?.focus,150),items:arr(p?.items).slice(0,60).map(normalizeItem)}}
function normalizePlans(v){const keys=new Set();return arr(v).slice(0,15).map(normalizePlan).map(p=>{if(keys.has(p.key))p.key=uid();keys.add(p.key);return p})}
function normalizeSession(s,k,plans,allowRevisions=true){
 if(!s||typeof s!=="object"||!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||!/^[\w-]{1,60}$/.test(s.plan))return null;
 const snapshot=s.snapshot?normalizePlan(s.snapshot):plans.find(p=>p.key===s.plan);
 if(!snapshot)return null;
 const items={};for(const [i,r] of Object.entries(s.items||{})){if(!/^\d+$/.test(i)||!snapshot.items[Number(i)]||!r)continue;items[i]={note:str(r.note,4000),sets:arr(r.sets).slice(0,12).map(x=>({kg:str(x?.kg,30),reps:str(x?.reps,30),done:!!x?.done}))}}
 const normalized={date:s.date,plan:s.plan,snapshot:clone(snapshot),items,note:str(s.note,4000),saved:!!s.saved,updatedAt:Number(s.updatedAt)||0};
 if(allowRevisions&&s.revisions){const revisions=arr(s.revisions).slice(-10).map(r=>{const n=normalizeSession(r,k,plans,false);return n?{...n,correctedAt:Number(r.correctedAt)||0}:null}).filter(Boolean);if(revisions.length)normalized.revisions=revisions}
 return normalized
}
function normalizedSessions(raw,plans){const out={};for(const [k,s] of Object.entries(raw||{})){const n=normalizeSession(s,k,plans);if(n)out[n.date+"_"+n.plan]=n}return out}
function cacheLoad(){const c=read(cacheKey(token.uid),null);if(!c)return false;profile=c.profile;isAdmin=!!c.admin;const p=normalizePlans(c.state?.plans);state={plans:p,sessions:normalizedSessions(c.state?.sessions,p),dirty:c.state?.dirty||{}};return !!profile}
async function verifyProfile(){
 const id=token.uid;const [adm,p]=await Promise.all([db("admins/"+id),db("profiles/"+id)]);
 isAdmin=adm===true;
 if(isAdmin&&!p){profile={username:token.username,name:"Administrador",active:true,createdAt:Date.now()};await db("profiles/"+id,"PUT",profile)}
 else profile=p;
 if(!profile||profile.active!==true&&!isAdmin)throw Error("Conta não autorizada ou desativada. Procure o administrador.");
}
async function connect(){
 const local=cacheLoad();try{await verifyProfile();await synchronize(true);openApp()}catch(e){if(e.network&&local&&profile){openApp();setStatus("Offline · registros neste aparelho","warn");return}clearAccount(false);loginError(errorText(e))}
}
function clearAccount(erase=true){
 generation++;clearTimeout(syncTimer);clearTimeout(retryTimer);if(erase&&token?.uid)remove(cacheKey(token.uid));saveToken(null);profile=null;isAdmin=false;state={plans:[],sessions:{},dirty:{}};selected="";viewSnapshot=null;syncFlight=null;for(const d of document.querySelectorAll("dialog[open]"))d.close();show($("app"),false);show($("timerBar"),false);show($("authScreen"),true)
}
function openApp(){show($("authScreen"),false);show($("app"),true);show($("timerBar"),true);$("accountName").textContent=profile?.name||token.username;$("adminBtn").hidden=!isAdmin;$("date").value=iso();selectDefault();render();if(Object.keys(state.dirty).length)scheduleSync()}
function selectDefault(){if(state.plans.some(p=>p.key===selected))return;const names=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];const day=names[new Date().getDay()];selected=(state.plans.find(p=>p.day.toLowerCase().startsWith(day))||state.plans[0])?.key||""}
$("loginForm").onsubmit=async e=>{e.preventDefault();loginError("");const username=$("loginUser").value.trim().toLowerCase(),password=$("loginPassword").value;if(!validUser(username)){loginError("Use de 3 a 32 caracteres: letras, números, ponto, hífen ou sublinhado.");return}$("loginBtn").disabled=true;$("loginBtn").textContent="Entrando…";try{const raw=await authCall("signInWithPassword",{email:asEmail(username),password,returnSecureToken:true});saveToken(authData(raw,username));$("loginPassword").value="";await connect()}catch(err){loginError(errorText(err))}finally{$("loginBtn").disabled=false;$("loginBtn").textContent="Entrar"}};
async function synchronize(initial=false){
 if(!token||!profile)return;if(syncFlight)return syncFlight;const g=generation,id=token.uid;
 syncFlight=(async()=>{setStatus("Sincronizando…");try{
  if(!initial)await verifyProfile();
  // A per-session queue prevents a stale device from overwriting other sessions.
  for(const k of Object.keys(state.dirty)){if(g!==generation)return;const version=state.dirty[k],s=state.sessions[k];if(!s){delete state.dirty[k];continue}await db("records/"+id+"/sessions/"+k,"PUT",s);if(g!==generation)return;if(state.dirty[k]===version)delete state.dirty[k];persistCache()}
  const raw=await db("records/"+id);if(g!==generation)return;
  const newPlans=normalizePlans(raw?.plans),newSessions=normalizedSessions(raw?.sessions,newPlans);
  for(const k of Object.keys(state.dirty)){if(state.sessions[k])newSessions[k]=state.sessions[k]}
  // Keep live input references when unchanged; do not replace an active form mid-typing.
  const activeKey=selected?sessionKey():null;
  const editing=document.activeElement?.matches("#exerciseList input,#exerciseList textarea,#sessionNote");
  for(const [k,local] of Object.entries(state.sessions)){if(newSessions[k]&&JSON.stringify(local)===JSON.stringify(newSessions[k]))newSessions[k]=local;else if(k===activeKey&&editing)newSessions[k]=local;else if(k===activeKey&&!meaningful(local)&&!newSessions[k]&&JSON.stringify(state.plans)===JSON.stringify(newPlans))newSessions[k]=local;}
  const before=JSON.stringify(state.plans), beforeRecords=JSON.stringify(state.sessions);state.plans=newPlans;state.sessions=newSessions;persistCache();setStatus(Object.keys(state.dirty).length?"Sincronização pendente":"Backup atualizado",""+(Object.keys(state.dirty).length?"warn":"ok"));
  if(!initial&&(before!==JSON.stringify(newPlans)||beforeRecords!==JSON.stringify(newSessions))){if(!document.activeElement?.matches("input,textarea,select")){selectDefault();render()}else pendingRender=true}
 }catch(e){if(g!==generation)return;if(e.network){setStatus("Offline · alterações pendentes","warn");if(initial)throw e}else{setStatus(errorText(e),"warn");if(initial)throw e;if(/Conta não autorizada|Conta ou sessão indisponível|USER_DISABLED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND/.test(e.message)){clearAccount(false);loginError(errorText(e))}}}finally{if(g===generation)syncFlight=null}})();
 return syncFlight;
}
function scheduleSync(){clearTimeout(syncTimer);if(!token)return;setStatus("Salvo no aparelho · sincronização pendente","warn");syncTimer=setTimeout(()=>synchronize(),900)}
$("syncBtn").onclick=()=>synchronize();
window.addEventListener("online",()=>synchronize());window.addEventListener("offline",()=>setStatus("Offline · registros neste aparelho","warn"));window.addEventListener("focus",()=>{if(token&&profile)synchronize()});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&token&&profile)synchronize()});setInterval(()=>{if(token&&profile&&document.visibilityState==="visible")synchronize()},25000);
document.addEventListener("focusout",()=>{if(pendingRender)setTimeout(()=>{if(!document.activeElement?.matches("input,textarea,select")){pendingRender=false;selectDefault();render();synchronize()}},150)});
const currentPlan=()=>state.plans.find(p=>p.key===selected)||null;
function sessionKey(){return ($("date").value||iso())+"_"+selected}
function plan(){return state.sessions[sessionKey()]?.snapshot||viewSnapshot||currentPlan()}
function session(){let s=state.sessions[sessionKey()];if(!s&&plan()){s={date:$("date").value||iso(),plan:selected,snapshot:clone(plan()),items:{},note:"",saved:false,updatedAt:0};state.sessions[sessionKey()]=s}return s}
function blankRecord(n){return{note:"",sets:Array.from({length:n},()=>({kg:"",reps:"",done:false}))}}
function record(i){const s=session(),n=plan().items[i].sets;let r=s.items[i];if(!r)r=s.items[i]=blankRecord(n);while(r.sets.length<n)r.sets.push({kg:"",reps:"",done:false});return r}
function mark(){const s=session();if(!s)return;s.updatedAt=Date.now();state.dirty[sessionKey()]=uid();persistCache();scheduleSync()}
function meaningful(s){return !!(s?.saved||s?.note||Object.values(s?.items||{}).some(i=>i.note||arr(i.sets).some(x=>x.done||x.kg||x.reps)))}
function cleanEmpty(){const s=state.sessions[sessionKey()];if(s&&!meaningful(s)&&!state.dirty[sessionKey()])delete state.sessions[sessionKey()]}
function label(it,j){if(it.warmup&&it.sets>=3){if(j===0)return"Aquecimento";if(j===1)return"Ajuste";return"Válida "+(j-1)}return"Série "+(j+1)}
function notion(it,j){return !it.warmup||it.sets<3||j>=2}
function progress(){const p=plan();if(!p)return;let n=0,v=0,total=0,valid=0;for(let i=0;i<p.items.length;i++){const it=p.items[i];total+=it.sets;record(i).sets.slice(0,it.sets).forEach((x,j)=>{if(notion(it,j))valid++;if(x.done){n++;if(notion(it,j))v++}})}const pct=total?Math.round(n/total*100):0;$("fill").style.width=pct+"%";$("progressText").textContent=n+"/"+total+" séries";$("validCount").textContent=v+"/"+valid+" válidas";document.querySelector(".track").setAttribute("aria-valuenow",pct)}
function create(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function btn(txt,fn,cls="quiet"){const e=create("button",cls,txt);e.type="button";e.onclick=fn;return e}
function render(){
 if(!profile)return;const tabs=$("tabs");tabs.replaceChildren();state.plans.forEach(p=>{const b=btn("",()=>{cleanEmpty();selected=p.key;viewSnapshot=null;render();window.scrollTo(0,0)},"tab");b.setAttribute("role","tab");b.setAttribute("aria-selected",String(p.key===selected));b.append(create("small","",p.day.toUpperCase()),document.createTextNode(p.short));tabs.append(b)});
 const p=plan();show($("noPlan"),!p);show($("workoutArea"),!!p);if(!p)return;
 $("dayName").textContent=p.day;$("workout").textContent=p.short;$("focus").textContent=p.focus;
 const actual=currentPlan();show($("snapshotMsg"),!actual||JSON.stringify(actual)!==JSON.stringify(p));$("snapshotMsg").textContent="Ficha original desta sessão (preservada no histórico).";
 const list=$("exerciseList");const open=new Set([...list.querySelectorAll("details[open]")].map(e=>e.dataset.index));list.replaceChildren();
 p.items.forEach((it,i)=>{const r=record(i),d=create("details","ex");d.dataset.index=i;d.classList.toggle("done",r.sets.slice(0,it.sets).every(x=>x.done));d.open=open.has(String(i));
 const sm=create("summary"),head=create("div","exhead"),ref=catalog.get(it.code),photo=it.image||ref?.asset||"",can=!!ref&&!ref.staticOnly,thumb=photo?create("img","thumb"):can?create("canvas","thumb"):create("div","thumb custom-placeholder","Exercício");
 if(photo){thumb.src=photo;thumb.alt=it.name;thumb.loading="lazy";thumb.referrerPolicy="no-referrer";thumb.onerror=()=>{thumb.removeAttribute("src");thumb.alt="Imagem indisponível"}}else if(can){thumb.width=300;thumb.height=190;draw(thumb,it.code,.72)}
 const tx=create("div","extext");tx.append(create("div","exname",it.name),create("div","meta",(it.group?it.group+" · ":"")+it.sets+" × "+it.reps));const dots=create("div","dots");r.sets.slice(0,it.sets).forEach(x=>dots.append(create("span","dot"+(x.done?" checked":""))));tx.append(dots);head.append(thumb,tx,create("div","chev","›"));sm.append(head);d.append(sm);
 const detail=create("div","detail"),demo=create("div","demo");
 let im=null;if(photo){im=create("img");im.src=photo;im.alt="Referência visual de "+it.name;im.loading="lazy";im.referrerPolicy="no-referrer";im.onerror=()=>{im.alt="Imagem indisponível."};demo.append(im)}
 if(can){const cv=create("canvas");cv.width=900;cv.height=570;cv.dataset.code=it.code;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;cv.dataset.playing=photo||reduced?"0":"1";show(cv,!photo);draw(cv,it.code,.35);demo.append(cv);const foot=create("div","demofoot"),caption=create("span","",photo?"Ilustração de referência":"Movimento esquemático");const pbtn=btn(photo?"Ver animação ▶":cv.dataset.playing==="1"?"Pausar ❚❚":"Animar ▶",()=>{if(photo){const anim=cv.classList.contains("hidden");show(cv,anim);show(im,!anim);cv.dataset.playing=anim?"1":"0";pbtn.textContent=anim?"Ver imagem":"Ver animação ▶";caption.textContent=anim?"Movimento esquemático":"Ilustração de referência"}else{cv.dataset.playing=cv.dataset.playing==="1"?"0":"1";pbtn.textContent=cv.dataset.playing==="1"?"Pausar ❚❚":"Animar ▶"}},"play");foot.append(caption,pbtn);demo.append(foot)}
 else if(photo){const foot=create("div","demofoot");foot.append(create("span","","Ilustração de referência"));demo.append(foot)}
 else demo.append(create("div","custom-placeholder","Sem imagem ou animação cadastrada. Consulte a orientação do seu instrutor."));
 const timed=/\b(?:s|seg|min)\b/i.test(it.reps);detail.append(demo,create("p","hint",timed?"Meta: "+it.reps+" · registre a duração em segundos.":"Meta: "+it.reps+" repetições · registre a carga e as repetições realizadas."));
 const grid=create("div","sets");["Série","kg",timed?"Seg":"Reps","Feita"].forEach(t=>grid.append(create("div","th",t)));
 r.sets.slice(0,it.sets).forEach((s,j)=>{const lab=create("div","setlabel"+(notion(it,j)?" valid":""),(j+1)+". "+label(it,j));lab.append(create("small","",it.reps+(timed?"":" reps")));grid.append(lab);
 for(const f of ["kg","reps"]){const input=create("input","setinput");input.type="text";input.inputMode=f==="kg"?"decimal":"numeric";input.placeholder="—";input.autocomplete="off";input.maxLength=30;input.value=s[f];input.setAttribute("aria-label",it.name+" "+label(it,j)+" "+(f==="kg"?"carga em kg":timed?"duração em segundos":"repetições"));input.oninput=()=>{s[f]=input.value;mark()};grid.append(input)}
 const check=btn(s.done?"✓":"○",()=>{s.done=!s.done;check.textContent=s.done?"✓":"○";check.setAttribute("aria-pressed",String(s.done));dots.children[j].classList.toggle("checked",s.done);d.classList.toggle("done",r.sets.slice(0,it.sets).every(x=>x.done));mark();progress()},"check");check.setAttribute("aria-pressed",String(s.done));check.setAttribute("aria-label",label(it,j)+" concluída");grid.append(check)});
 const note=create("textarea","note");note.value=r.note;note.placeholder="Fadiga, execução, observações…";note.maxLength=4000;note.oninput=()=>{r.note=note.value;mark()};detail.append(grid,create("label","note-label","Observações deste exercício"),note);d.append(detail);list.append(d)});
 $("sessionNote").value=session().note;$("sessionNote").oninput=()=>{session().note=$("sessionNote").value;mark()};progress()
}
$("date").onchange=()=>{viewSnapshot=null;if(!$("date").value)$("date").value=iso();render()};$("save").onclick=()=>{if(session()){session().saved=true;mark();toast("Sessão salva. Backup será sincronizado.")}};
function download(name,data,type){const a=document.createElement("a");const link=URL.createObjectURL(new Blob([data],{type}));a.href=link;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(link),2000)}
function sortedSessions(s){return Object.values(s||{}).filter(meaningful).sort((a,b)=>b.date.localeCompare(a.date)||a.plan.localeCompare(b.plan))}
function count(s){const p=s.snapshot;return [Object.values(s.items||{}).reduce((n,i)=>n+arr(i.sets).filter(x=>x.done).length,0),p?.items?.reduce((n,i)=>n+i.sets,0)||0]}
function history(){const list=$("historyList");list.replaceChildren();const ss=sortedSessions(state.sessions);if(!ss.length)list.append(create("div","empty","Nenhum treino registrado ainda."));for(const s of ss){const [n,total]=count(s),d=create("div","historyitem"),text=create("div");text.append(create("b","",s.snapshot.short+" · "+s.date.split("-").reverse().join("/")),create("small","",n+"/"+total+" séries"+(s.saved?" · salva":"")));if(s.revisions?.length){text.append(create("br"),btn("Ver versão anterior",()=>showRevisions(s),"quiet revision-link"))}d.append(text,btn("Abrir",()=>{cleanEmpty();selected=s.plan;viewSnapshot=s.snapshot;$("date").value=s.date;$("history").close();render();window.scrollTo(0,0)}));list.append(d)}}
function showRevisions(s){const root=$("revisionContent");root.replaceChildren();for(const r of [...(s.revisions||[])].reverse()){const card=create("section","editor-plan");card.append(create("h3","",r.snapshot.short+" · "+r.date.split("-").reverse().join("/")));if(r.correctedAt)card.append(create("p","sub","Versão arquivada em "+new Date(r.correctedAt).toLocaleString("pt-BR")));for(const [i,exercise] of Object.entries(r.items||{})){const it=r.snapshot.items[i];if(!it)continue;const el=create("div","editor-item");el.append(create("b","",it.name));for(const [j,x] of arr(exercise.sets).entries())el.append(create("p","sub",label(it,j)+": "+(x.kg||"—")+" kg × "+(x.reps||"—")+" reps"+(x.done?" ✓":"")));if(exercise.note)el.append(create("p","sub",exercise.note));card.append(el)}if(r.note)card.append(create("p","sub",r.note));root.append(card)}$("history").close();$("revisionDialog").showModal()}
$("historyBtn").onclick=()=>{history();$("history").showModal()};
$("exportCSV").onclick=()=>{const rows=[["Data","Treino","Exercício","Série","Carga (kg)","Repetições/segundos","Concluída","Observação exercício","Observação sessão"]];for(const s of sortedSessions(state.sessions)){for(const [i,r] of Object.entries(s.items)){const it=s.snapshot.items[i];if(!it)continue;r.sets.forEach((x,j)=>rows.push([s.date,s.snapshot.short,it.name,label(it,j),x.kg,x.reps,x.done?"Sim":"Não",r.note,s.note]))}}if(rows.length===1){toast("Ainda não há registros.");return}download("Historico_Treinos.csv","\uFEFF"+rows.map(r=>r.map(x=>'"'+String(x??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(";")).join("\r\n"),"text/csv;charset=utf-8")};
function legacy(){for(const k of ["fenille.upperlower.v2","fenille.upperlower.v1","fenille.v2"]){const a=read(k,null);if(a?.sessions&&Object.values(a.sessions).some(meaningful))return a}return null}
$("backupBtn").onclick=()=>{show($("legacyNotice"),!!legacy());$("backup").showModal()};
$("exportJSON").onclick=()=>download("Backup_Treino_Fenille_"+iso()+".json",JSON.stringify({format:"fenille.v3",plans:state.plans,sessions:Object.fromEntries(sortedSessions(state.sessions).map(s=>[s.date+"_"+s.plan,s]))},null,2),"application/json");
function template(){
 const names=[["UA","Upper A","Segunda","Peitoral, costas, ombros e braços",["inclineMachine","dumbbellPress","pulldown","cableRow","lateral","frontRaise","curl","tricepsBar","declineCrunch"]],["LA","Lower A","Terça","Quadríceps",["legPress","hack","legExtension","lyingCurl","standingCalf","machineCrunch"]],["UB","Upper B","Quinta","Peitoral, costas, ombros e braços",["flatMachine","fly","neutralPull","supportedRow","lateral","reverseFly","cableCurl","tricepsRope"]],["LB","Lower B","Sexta","Posteriores e glúteos",["seatedCurl","hipThrust","legPress","lyingCurl","abductor","seatedCalf","floorCrunch"]]];
 return names.map(([key,short,day,focus,codes])=>({key,short,day,focus,items:codes.map(code=>normalizeItem({...catalog.get(code),sets:4,reps:"8–12",warmup:true}))}))
}
async function importBackup(b){
 if(!b||typeof b!=="object"||!b.sessions)throw Error("Arquivo inválido: não contém sessões.");
 const incoming=normalizePlans(b.plans||template()),sessions=normalizedSessions(b.sessions,incoming);if(!Object.keys(sessions).length&&!arr(b.plans).length)throw Error("Nenhum registro válido encontrado.");
 if(!confirm("Importar "+Object.keys(sessions).length+" sessões para a conta "+profile.name+"? Registros locais e da nuvem existentes serão preservados; conflitos não serão substituídos."))return;
 // Refresh first to detect remote conflicts. If offline, do not import ambiguous histories.
 await verifyProfile();await synchronize();const remote=await db("records/"+token.uid+"/sessions");const known={...normalizedSessions(remote,state.plans),...state.sessions};
 const usePlans=incoming.length&&(!state.plans.length||confirm("Substituir a ficha atual pela ficha do arquivo? O histórico antigo permanece."));
 if(usePlans){await db("records/"+token.uid+"/plans","PUT",incoming);state.plans=incoming;selectDefault()}
 let n=0,skip=0;for(const [k,s] of Object.entries(sessions)){if(meaningful(known[k])){skip++;continue}state.sessions[k]=s;state.dirty[k]=uid();n++}
 persistCache();await synchronize();selectDefault();render();toast(n+" sessões importadas · "+skip+" já existentes");$("backup").close()
}
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>15e6)throw Error("Arquivo muito grande.");await importBackup(JSON.parse(await f.text()))}catch(err){toast(errorText(err))}finally{e.target.value=""}};
$("importLegacy").onclick=async()=>{try{await importBackup(legacy())}catch(e){toast(errorText(e))}};
function makeField(label,value,onchange,opts={}){const l=create("label","field");l.append(create("span","",label));let x;if(opts.options){x=create("select");for(const [v,t] of opts.options){const o=create("option","",t);o.value=v;x.append(o)}x.value=value;x.onchange=()=>onchange(x.value)}else{x=create("input");x.type=opts.type||"text";x.value=value??"";if(opts.min!==undefined)x.min=opts.min;if(opts.max!==undefined)x.max=opts.max;if(opts.maxLength)x.maxLength=opts.maxLength;x.oninput=()=>onchange(x.value)}l.append(x);return l}
function lowerBPreset(existing){
 const all=[...(existing?.items||[]),...state.plans.flatMap(p=>p.items)];
 const seq=["legExtension","squatFree","seatedCurl","hipThrust","abductor","standingCalfSingle","rowerCrunch"];
 return {key:existing?.key||"LB",short:existing?.short||"Lower B",day:existing?.day||"Sexta",focus:"Quadríceps, posteriores, glúteos, panturrilhas e abdômen",items:seq.map(code=>{
  const match=all.find(x=>x.code===code),ref=catalog.get(code);return normalizeItem(match?{...match,name:ref.name,group:ref.group}: {...ref,sets:4,reps:"8–12",warmup:true})
 })}
}
function matchExercise(oldItem,newItem){if(oldItem.code!=="custom"&&oldItem.code===newItem.code)return true;return oldItem.name.trim().toLowerCase()===newItem.name.trim().toLowerCase()&&oldItem.group.trim().toLowerCase()===newItem.group.trim().toLowerCase()}
function correctSessionData(old,newPlan){
 const oldCopy=clone(old);delete oldCopy.revisions;const used=new Set(),items={};
 newPlan.items.forEach((it,i)=>{const index=old.snapshot.items.findIndex((oldIt,j)=>!used.has(j)&&matchExercise(oldIt,it));if(index<0)return;used.add(index);const r=old.items[index];if(r){items[i]=clone(r);items[i].sets=items[i].sets.slice(0,it.sets);while(items[i].sets.length<it.sets)items[i].sets.push({kg:"",reps:"",done:false})}});
 const revisions=[...(old.revisions||[]),{...oldCopy,correctedAt:Date.now()}].slice(-10);
 return{...old,snapshot:clone(newPlan),items,revisions,updatedAt:Date.now()}
}
function setupEditorMode(mode){const correcting=mode==="session";show($("addPlan"),!correcting);show($("loadTemplate"),!correcting);show($("sessionOptions"),correcting);show($("planEditorHint"),!correcting);show($("lowerBPreset"),correcting&&draft[0]?.key==="LB");$("savePlans").textContent=correcting?"Salvar correção":"Salvar ficha";$("alsoUpdatePlan").checked=correcting&&draft[0]?.key==="LB"}
function openSessionEditor(){const p=plan();if(!p)return;editTarget={id:token.uid,name:profile.name,mode:"session",sessionKey:sessionKey(),date:$("date").value};draft=[clone(p)];$("editorTarget").textContent="Corrigir "+p.short+" • "+$("date").value.split("-").reverse().join("/");setupEditorMode("session");editorRender();$("editor").showModal()}
$("editSessionBtn").onclick=openSessionEditor;
$("lowerBPreset").onclick=()=>{if(!confirm("Aplicar a sequência: extensora, agachamento livre, flexora, elevação pélvica, abdutora, panturrilha unilateral e remador?"))return;draft=[lowerBPreset(draft[0])];$("alsoUpdatePlan").checked=true;editorRender();toast("Sequência pronta. Clique em Salvar correção.")};
let catalogTarget=null;
const fold=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function categoryMatch(entry,group){
 if(!group)return true;const g=fold(entry.group),q=fold(group);
 if(q==="pernas e gluteos")return /quadriceps|posterior|gluteo|panturrilha|perna/.test(g);
 if(q==="ombros")return /ombro|deltoide/.test(g);
 return g.includes(q)
}
function filterCatalog(query,group,visual){const terms=fold(query).split(/\s+/).filter(Boolean);return CATALOG.filter(x=>categoryMatch(x,group)&&(!visual||x.visual===visual)&&terms.every(term=>fold(x.name+" "+x.group+" "+(x.aliases||"")).includes(term))).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"))}
function openCatalog(target=null){catalogTarget=target;$("catalogSearch").value="";$("catalogGroup").value="";$("catalogVisual").value="";
 $("catalogContext").textContent=target?(target.i===null?"Escolha um exercício para adicionar.":"Escolha um exercício para substituir o atual."):"Referências ilustradas para montar qualquer ficha.";$("customExercise").classList.toggle("hidden",!target);renderCatalog();$("exerciseCatalog").showModal()
}
function previewExercise(x){$("catalogPreviewName").textContent=x.name;$("catalogPreviewPhoto").src=x.asset;$("catalogPreviewPhoto").alt=x.name;$("catalogPreviewGroup").textContent=x.group+" · Referência "+(x.visual||"visual");$("catalogPreview").showModal()}
function chooseExercise(x){if(!catalogTarget)return;const {pi,i}=catalogTarget,p=draft[pi];if(!p)return;
 if(i===null){const item=x?normalizeItem({name:x.name,group:x.group,code:x.code,sets:x.sets||4,reps:x.reps||"8–12",warmup:x.warmup??true}):normalizeItem({name:"Novo exercício",code:"custom",sets:4,reps:"8–12",warmup:true});p.items.push(item)}
 else if(x){const old=p.items[i];p.items[i]=normalizeItem({...old,name:x.name,group:x.group,code:x.code,image:"",...(x.reps?.includes(" s")?{reps:x.reps,warmup:false}:/\b(?:s|seg|min)\b/i.test(old.reps)?{reps:x.reps||"8–12",warmup:x.warmup??true}:{})})}
 else{p.items[i]=normalizeItem({...p.items[i],name:"Novo exercício",code:"custom",group:"",image:""})}
 $("exerciseCatalog").close();editorRender()
}
function renderCatalog(){
 const root=$("catalogCards");root.replaceChildren();const list=filterCatalog($("catalogSearch").value,$("catalogGroup").value,$("catalogVisual").value);$("catalogCount").textContent=list.length+" de "+CATALOG.length+" exercícios";
 if(!list.length){root.append(create("div","empty catalog-empty","Nenhum exercício encontrado."));return}
 for(const x of list){const card=create("article","catalog-card"),photo=create("img","catalog-photo");photo.src=x.asset;photo.alt=x.name;photo.loading="lazy";const imgButton=btn("",()=>previewExercise(x),"catalog-image-btn");imgButton.setAttribute("aria-label","Ampliar imagem de "+x.name);imgButton.append(photo);card.append(imgButton);
 const info=create("div","catalog-info");info.append(create("div","catalog-name",x.name),create("div","catalog-group",x.group));if(catalogTarget)info.append(btn(catalogTarget.i===null?"Adicionar":"Substituir",()=>chooseExercise(x),"primary"));else info.append(btn("Ver referência",()=>previewExercise(x),"quiet"));card.append(info);root.append(card)}
}
$("browseCatalogBtn").onclick=()=>openCatalog();
$("catalogSearch").oninput=renderCatalog;$("catalogGroup").onchange=renderCatalog;$("catalogVisual").onchange=renderCatalog;
$("customExercise").onclick=()=>chooseExercise(null);
function editorRender(){const root=$("editorList");root.replaceChildren();
 draft.forEach((p,pi)=>{const box=create("section","editor-plan"),head=create("div","toolsrow");head.append(create("h3","",p.short||"Novo treino"));if(editTarget?.mode!=="session")head.append(btn("Remover treino",()=>{if(confirm("Remover este treino da ficha? O histórico será mantido.")){draft.splice(pi,1);editorRender()}},"quiet danger"));box.append(head);const g=create("div","edit-grid");
 g.append(makeField("Nome do treino",p.short,v=>p.short=v,{maxLength:50}),makeField("Dia",p.day,v=>p.day=v,{maxLength:30}));box.append(g,makeField("Foco do treino",p.focus,v=>p.focus=v,{maxLength:150}));
 p.items.forEach((it,i)=>{const item=create("div","editor-item"),row=create("div","toolsrow");row.append(create("h4","","Exercício "+(i+1)),btn("↑",()=>{if(i>0){[p.items[i-1],p.items[i]]=[it,p.items[i-1]];editorRender()}}),btn("↓",()=>{if(i<p.items.length-1){[p.items[i+1],p.items[i]]=[it,p.items[i+1]];editorRender()}}),btn("Excluir",()=>{p.items.splice(i,1);editorRender()},"quiet danger"));
 item.append(row,btn("Escolher no banco de exercícios",()=>openCatalog({pi,i})),makeField("Exercício / referência",it.code,v=>{if(it.code!==v)it.image="";it.code=v;if(v!=="custom"){it.name=catalog.get(v).name;it.group=catalog.get(v).group}editorRender()},{options:[["custom","Personalizado (sem referência)"],...CATALOG.map(x=>[x.code,x.name]).sort((a,b)=>a[1].localeCompare(b[1],"pt-BR"))]}),makeField("Nome",it.name,v=>it.name=v,{maxLength:100}),makeField("Grupo muscular",it.group,v=>it.group=v,{maxLength:80}));const eg=create("div","edit-grid");eg.append(makeField("Séries",it.sets,v=>it.sets=v,{type:"number",min:1,max:12}),makeField("Repetições",it.reps,v=>it.reps=v,{maxLength:40}));item.append(eg);const check=create("label","field"),cb=create("input");cb.type="checkbox";cb.checked=it.warmup;cb.onchange=()=>it.warmup=cb.checked;check.append(cb,document.createTextNode("  Primeiras 2 séries: aquecimento e ajuste"));item.append(check,makeField("URL HTTPS de imagem (opcional)",it.image,v=>it.image=v,{maxLength:1000}));box.append(item)});
 box.append(btn("+ Adicionar exercício",()=>openCatalog({pi,i:null})));root.append(box)});
 if(!draft.length)root.append(create("p","empty","Adicione um treino para começar."));
}
async function openEditor(id,name){
 try{editTarget={id,name,mode:"plan"};let plans;if(id===token.uid)plans=state.plans;else plans=normalizePlans(await db("records/"+id+"/plans"));draft=clone(plans);$("editorTarget").textContent="Ficha de "+name;setupEditorMode("plan");editorRender();$("editor").showModal()}catch(e){toast(errorText(e))}
}
$("editBtn").onclick=$("newPlanBtn").onclick=()=>openEditor(token.uid,profile.name);
$("addPlan").onclick=()=>{if(draft.length>=15){toast("Limite de 15 treinos.");return}draft.push({key:uid(),short:"Novo treino",day:"Livre",focus:"",items:[]});editorRender()};
$("loadTemplate").onclick=()=>{if(!draft.length||confirm("Substituir a ficha em edição pelo modelo Upper/Lower?")){draft=template();editorRender()}};
$("savePlans").onclick=async()=>{const b=$("savePlans");b.disabled=true;try{await verifyProfile();if(editTarget.id!==token.uid&&!isAdmin)throw Error("Acesso negado.");if(draft.some(p=>!p.short.trim()||p.items.some(x=>!x.name.trim()||Number(x.sets)<1||Number(x.sets)>12||x.image&&!/^https:\/\//i.test(x.image))))throw Error("Confira nomes, séries (1–12) e URLs HTTPS.");const p=normalizePlans(draft);
 if(editTarget.mode==="session"){
  const old=state.sessions[editTarget.sessionKey];if(!old||!p[0]||old.plan!==p[0].key)throw Error("Sessão não encontrada. Abra o treino novamente.");
  if(!p[0].items.length)throw Error("Mantenha ao menos um exercício.");
  if(!confirm("Corrigir esta sessão? Somente exercícios correspondentes manterão as cargas. Os registros anteriores ficarão disponíveis no histórico."))return;
  const revised=correctSessionData(old,p[0]);
  if($("alsoUpdatePlan").checked){const next=clone(state.plans),idx=next.findIndex(x=>x.key===p[0].key);if(idx<0)next.push(p[0]);else next[idx]=p[0];await db("records/"+token.uid+"/plans","PUT",next);state.plans=next}
  state.sessions[editTarget.sessionKey]=revised;state.dirty[editTarget.sessionKey]=uid();persistCache();$("editor").close();render();scheduleSync();await synchronize();toast("Sessão corrigida. Versão anterior preservada.");return;
 }
 await db("records/"+editTarget.id+"/plans","PUT",p.length?p:null);if(editTarget.id===token.uid){cleanEmpty();state.plans=p;viewSnapshot=null;selectDefault();persistCache();render()}$("editor").close();toast("Ficha atualizada na nuvem.")}catch(e){toast(errorText(e))}finally{b.disabled=false}};
async function members(){const root=$("members");root.replaceChildren(create("p","sub","Carregando…"));try{memberList=await db("profiles")||{};root.replaceChildren();for(const [id,m] of Object.entries(memberList)){const c=create("div","member-card"),t=create("div");t.append(create("b","",m.name||m.username),create("small","sub",m.username+" · "+(m.active?"Ativo":"Bloqueado")));c.append(t);const buttons=create("div","toolsrow");buttons.append(btn("Ficha",()=>{$("admin").close();openEditor(id,m.name)}),btn("Histórico",()=>memberHistory(id,m.name)));
 if(id!==token.uid)buttons.append(btn(m.active?"Bloquear":"Ativar",async()=>{if(!confirm((m.active?"Bloquear":"Ativar")+" "+m.name+"?"))return;try{await db("profiles/"+id+"/active","PUT",!m.active);await members()}catch(e){toast(errorText(e))}},m.active?"quiet danger":"quiet"));c.append(buttons);root.append(c)}if(!Object.keys(memberList).length)root.append(create("p","empty","Nenhum usuário cadastrado."))}catch(e){root.replaceChildren(create("p","error",errorText(e)))}}
$("adminBtn").onclick=async()=>{$("admin").showModal();await members()};
$("createUser").onsubmit=async e=>{e.preventDefault();if(!isAdmin)return;const b=$("createBtn"),name=$("newName").value.trim(),user=$("newUser").value.trim().toLowerCase(),password=$("newPassword").value;if(!name||!validUser(user)||password.length<8){toast("Confira nome, usuário e senha.");return}b.disabled=true;let created=null;try{await verifyProfile();if(!isAdmin)throw Error("Acesso negado.");const a=await authCall("signUp",{email:asEmail(user),password,returnSecureToken:true});created=a.localId;await db("profiles/"+created,"PUT",{username:user,name,active:true,createdAt:Date.now()});e.target.reset();toast("Usuário cadastrado.");await members()}catch(err){toast(created?"Conta criada, mas autorização falhou. UID: "+created+" — confira Firebase.":errorText(err))}finally{b.disabled=false}};
async function memberHistory(id,name){try{const d=await db("records/"+id),p=normalizePlans(d?.plans),ss=sortedSessions(normalizedSessions(d?.sessions,p));$("memberTitle").textContent="Histórico · "+name;const root=$("memberRecords");root.replaceChildren();if(!ss.length)root.append(create("p","empty","Sem registros."));for(const s of ss){const det=create("details","editor-plan"),[done,total]=count(s);det.append(create("summary","",s.date.split("-").reverse().join("/")+" · "+s.snapshot.short+" · "+done+"/"+total));for(const [i,r] of Object.entries(s.items)){const it=s.snapshot.items[i];if(!it)continue;const div=create("div","editor-item");div.append(create("strong","",it.name));for(const [j,x] of r.sets.entries())div.append(create("p","sub",label(it,j)+": "+(x.kg||"—")+" kg × "+(x.reps||"—")+" reps"+(x.done?" ✓":"")));if(r.note)div.append(create("p","sub",r.note));det.append(div)}if(s.note)det.append(create("p","",s.note));root.append(det)}$("admin").close();$("memberHistory").showModal()}catch(e){toast(errorText(e))}}
$("accountBtn").onclick=()=>{$("accountInfo").textContent=profile.name+" · "+token.username+(isAdmin?" · Administrador":"");$("account").showModal()};
$("changePasswordBtn").onclick=()=>{$("passwordForm").reset();$("account").close();$("passwordDialog").showModal()};
$("passwordForm").onsubmit=async e=>{e.preventDefault();const p=$("passwordNew").value,b=$("passwordSave");if(p.length<8||p!==$("passwordConfirm").value){toast("Confira as duas senhas e use pelo menos 8 caracteres.");return}b.disabled=true;try{const t=await access();const raw=await authCall("update",{idToken:t,password:p,returnSecureToken:true});saveToken(authData(raw,token.username,token));e.target.reset();$("passwordDialog").close();toast("Senha alterada.")}catch(e){toast(errorText(e)+" Se necessário, entre novamente.")}finally{b.disabled=false}};
$("logout").onclick=async()=>{await synchronize();if(Object.keys(state.dirty).length&&!confirm("Há registros pendentes. Sair vai remover o cache deste aparelho. Exporte o backup antes de sair. Deseja continuar mesmo assim?"))return;clearAccount(true)};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
let duration=90,remaining=90,end=0,running=false;
function timeUI(){$("clock").textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0");$("start").textContent=running?"Pausar":"Iniciar"}
$("start").onclick=()=>{if(running){remaining=Math.max(0,Math.ceil((end-Date.now())/1000));running=false}else{if(!remaining)remaining=duration;end=Date.now()+remaining*1000;running=true}timeUI()};$("plus").onclick=()=>{remaining+=30;if(running)end+=30000;timeUI()};$("reset").onclick=()=>{running=false;remaining=duration;timeUI()};setInterval(()=>{if(!running)return;remaining=Math.max(0,Math.ceil((end-Date.now())/1000));if(!remaining){running=false;toast("Descanso concluído.");navigator.vibrate?.([150,80,150])}timeUI()},150);
if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).catch(()=>{});
if(token?.uid){$("loginBtn").disabled=true;$("loginBtn").textContent="Verificando sessão…";connect().finally(()=>{$("loginBtn").disabled=false;$("loginBtn").textContent="Entrar"})}
