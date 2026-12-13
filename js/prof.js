const K='step:prof',KU='step:prof:ui';let D=ld(K,{list:[],rows:[]}),U=ld(KU,{}),cls=U.cls||'',fm=U.fm||(cls.startsWith('g:')?'g':'c'),qs='',sel=null,ed=null;const svU=()=>localStorage[KU]=JSON.stringify({cls,fm,t:U.t,cible:U.cible});D.seances??=[];D.seances.forEach(S=>{delete S.cl;delete S.gr});const sv=()=>localStorage[K]=JSON.stringify(D);
const GS=v=>[...new Set((Array.isArray(v)?v:String(v??'').split('|')).map(x=>String(x).trim()).filter(Boolean))];
const inSel=(x,c)=>!c||(c.startsWith('g:')?(x.gr||[]).includes(c.slice(2)):x.classe==c);
const sub=(a,b)=>{const x=a.split(' '),y=b.split(' ');return x.every(t=>y.includes(t))||y.every(t=>x.includes(t))};
function toList(R){const h=R[0].map(norm),ci=h.findIndex(x=>x.includes('classe')),ni=h.findIndex(x=>x=='nom'),pi=h.findIndex(x=>x.startsWith('prenom')),ei=h.findIndex(x=>x.includes('eleve')||x.includes('nom')),gi=h.findIndex(x=>x=='groupes'||x=='groupe');
if(ci<0||(ni<0&&ei<0))return[];return R.slice(1).map(r=>({n:(ni>=0&&pi>=0?r[ni]+' '+r[pi]:r[ei>=0?ei:ni]||'').trim(),c:(r[ci]||'').trim(),g:gi>=0?GS(r[gi]):[]})).filter(e=>e.n)}
function scan(){let best=[];for(const k of Object.keys(localStorage)){if(k.startsWith('step:'))continue;try{let v=JSON.parse(localStorage[k]);if(!Array.isArray(v))v=Object.values(v).find(Array.isArray)||(typeof v=='object'?Object.values(v):[]);
const L=v.filter(o=>o&&typeof o=='object').map(o=>{const e=Object.entries(o),g=re=>(e.find(([a])=>re.test(norm(a)))||[])[1]||'';return{n:(g(/^nom$/)&&g(/prenom/)?g(/^nom$/)+' '+g(/prenom/):g(/eleve|nom|name/)),c:g(/classe|class/),g:GS(g(/^groupes?$/))}}).filter(e=>e.n&&e.c);if(L.length>best.length)best=L}catch{}}return best}
/* Une séance élève (clé : élève + date + objectif + séance imposée) → 1 ajoutée, 2 mise à jour, 0 ignorée */
function addS(s){if(!s.nom||!s.date)return 0;s.k=tk(s.nom,s.prenom);const i=D.rows.findIndex(x=>x.k==s.k&&x.date==s.date&&x.obj==s.obj&&(x.sid||'')==(s.sid||''));if(i<0){D.rows.push(s);return 1}D.rows[i]=s;return 2}
const objS=o=>{const s={};F.forEach(([n,k])=>s[k]=String(o[k]??o[n]??'').trim());return s};
function rowsIn(R,c){const h=R[0].map(x=>String(x??'').trim());
 if(h.includes('FCE1')&&h.includes('NOM')){R.slice(1).forEach(r=>{const s={};F.forEach(([n,k])=>{const j=h.indexOf(n);s[k]=j<0?'':String(r[j]??'').trim()});c[addS(s)]++})}
 else{const L=toList(R);if(L.length){D.list=L;c.l=L.length}}}
async function imp(files){const c={0:0,1:0,2:0,l:0};for(const f of files){try{const buf=await f.arrayBuffer(),u=new Uint8Array(buf);
 if(u[0]==0x50&&u[1]==0x4B){for(const R of await XL.read(buf))if(R.length)rowsIn(R,c)}
 else{const t=new TextDecoder().decode(buf).replace(/^\ufeff/,'');if(/^\s*[\[{]/.test(t)){const j=JSON.parse(t),L=Array.isArray(j)?j:j.seances||[];L.forEach(o=>c[addS(objS({...(j.eleve||{}),...o}))]++)}
  else{const R=csvIn(t);if(R.length)rowsIn(R,c)}}}catch(e){toast(f.name+' : '+e.message)}}
sv();draw();toast([c.l&&`Liste : ${c.l} élèves`,(c[1]+c[2])&&`${c[1]} séance(s) ajoutée(s), ${c[2]} mise(s) à jour`].filter(Boolean).join(' · ')||'Fichier non reconnu')}
/* Résultat reçu par QR code */
function recoit(txt){const r=SEQ.lire(txt);if(!r)return{ok:false,msg:"Ce QR code n'est pas un résultat Step EPS"};if(r.t=='b')return recoitQR(r.o);if(r.t!='r')return{ok:false,msg:"C'est le QR d'une séance : il se scanne dans l'appli élève"};
 /* v1 : une séance (d = valeurs de F) ; v2 : QR du carnet (c = NOM, Prénom, Classe ; d = séances sans l'identité ; p = [n° du QR, nombre de QR]) */
 const lignes=r.o.v==2&&Array.isArray(r.o.c)?r.o.d.map(L=>[...r.o.c,...L]):[r.o.d];let n=0,m=0,s={};
 for(const L of lignes){s={};F.forEach(([,k],i)=>s[k]=String(L[i]??'').trim());const x=addS(s);if(x==1)n++;else if(x==2)m++}
 if(!n&&!m)return{ok:false,msg:'Résultat incomplet'};sv();draw();const qui=`${s.nom} ${s.prenom} (${s.classe})`;
 if(r.o.v!=2)return{ok:true,msg:`✔ ${qui}${s.sti?' – '+s.sti:''}${m?' · mis à jour':''}`};
 return{ok:true,msg:`✔ ${qui}${r.o.p?` · QR ${r.o.p[0]}/${r.o.p[1]}`:''} : ${n?n+' séance'+(n>1?'s':'')+' ajoutée'+(n>1?'s':''):''}${n&&m?', ':''}${m?m+' déjà reçue'+(m>1?'s':''):''}`}}
function build(){const G={};D.rows.forEach(s=>(G[s.k]??=[]).push(s));const used=new Set(),out=[];
const find=(g,k)=>D.list.find((e,i)=>!used.has(i)&&tk(e.n)==k)||D.list.find((e,i)=>!used.has(i)&&sub(tk(e.n),k));
for(const k in G){const g=G[k],s=g[0],e=find(g,k);if(e)used.add(D.list.indexOf(e));
const st=!D.list.length?'sans liste':!e?'non reconnu':norm(e.c).replace(/ /g,'')!=norm(s.classe).replace(/ /g,'')?'classe ≠ '+e.c:'reconnu';
out.push({id:e?.id,nom:e?e.n:s.nom+' '+s.prenom,classe:e?e.c:s.classe,gr:e?.g||[],g:g.sort((x,y)=>y.date>x.date?1:-1),st})}
D.list.forEach((e,i)=>{if(!used.has(i))out.push({id:e.id,nom:e.n,classe:e.c,gr:e.g||[],g:[],st:'aucune séance'})});return out.sort((a,b)=>a.classe.localeCompare(b.classe)||a.nom.localeCompare(b.nom))}
function draw(){const all=build(),cl=[...new Set(all.map(x=>x.classe))].sort(),gp=[...new Set(all.flatMap(x=>x.gr))].sort(),A=all.filter(x=>inSel(x,cls)&&(!qs||norm(x.nom).includes(qs))),n=x=>x.g.length,okp=x=>n(x)?Math.round(x.g.filter(s=>calc(s).v=='validé').length/n(x)*100):'–';
if(fm=='g'&&!gp.length)fm='c';if(cls&&!(cls.startsWith('g:')?gp.includes(cls.slice(2)):cl.includes(cls)))cls='';
const nb=f=>all.filter(x=>inSel(x,f)).length,chip=(v,l)=>`<button type="button" class="chip ${v==cls?'on':''}" data-cls="${esc(v)}" aria-pressed="${v==cls}">${esc(l)} <small>${nb(v)}</small></button>`;
$('#fm').innerHTML=`<button type="button" data-fm="c" class="${fm=='c'?'on':''}" aria-pressed="${fm=='c'}">Par classe</button><button type="button" data-fm="g" class="${fm=='g'?'on':''}" aria-pressed="${fm=='g'}" ${gp.length?'':'disabled title="Aucun groupe dans la liste"'}>Par groupe${gp.length?'':' (aucun)'}</button>`;
$('#chips').innerHTML=chip('',fm=='g'?'Tous les élèves':'Toutes les classes')+(fm=='g'?gp.map(g=>chip('g:'+g,g)):cl.map(c=>chip(c,c))).join('');
$('#ftit').textContent=cls?(cls.startsWith('g:')?'Groupe '+cls.slice(2):'Classe '+cls):(fm=='g'?'Tous les élèves':'Toutes les classes');
document.querySelectorAll('[data-fm]').forEach(b=>b.onclick=()=>{if(fm!=b.dataset.fm){fm=b.dataset.fm;cls='';sel=null;svU();draw()}});
document.querySelectorAll('[data-cls]').forEach(b=>b.onclick=()=>{cls=b.dataset.cls;sel=null;svU();draw()});
$('#st').innerHTML=`<div><b>${A.length}</b>élèves</div><div><b>${A.filter(n).length}</b>avec séances</div><div><b>${A.reduce((t,x)=>t+n(x),0)}</b>séances</div><div><b>${A.filter(x=>x.st=='non reconnu'||x.st.startsWith('classe')).length}</b>à vérifier</div>`;
$('#tb').innerHTML=(A.length?'':`<tr><td colspan="6"><small>${D.list.length||D.rows.length?'Aucun élève pour ce filtre.':'Importe la liste (bouton du bandeau) ou les séances des élèves ci-dessus.'}</small></td></tr>`)+A.map((x,i)=>`<tr class="c" data-i="${all.indexOf(x)}"><td><b>${esc(x.nom)}</b></td><td>${esc(x.classe)}</td><td>${n(x)}</td><td>${n(x)?new Date(x.g[0].date).toLocaleDateString('fr-FR'):'–'}</td><td>${okp(x)}${n(x)?' %':''}</td><td><span class="pill ${x.st=='reconnu'?'ok':x.st=='aucune séance'||x.st=='sans liste'?'':x.st=='non reconnu'?'ko':'warn'}">${esc(x.st)}</span></td></tr>`).join('');
const d=all[sel];$("#dt").hidden=!d;$("#dt").innerHTML=d?`<h2>${esc(d.nom)} · ${esc(d.classe)}</h2>`+(d.g.map(s=>{const c=calc(s);return`<p style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${new Date(s.date).toLocaleDateString('fr-FR')}</b> · ${OBJ[s.obj]||''} · FC moy. ${c.m} / visée ${c.t} <span class="pill ${vc(c.v)}">${c.v}</span> · forme ${s.fd}→${s.ff}${s.sid?`<br><span class="pill" style="background:var(--v)">${esc(s.sti||'séance imposée')}</span> <small>séries ${esc(s.sr)}/${esc(s.sn)} · FC par série : ${esc(String(s.fcs||'–').replace(/-/g,' · '))}</small>`:''}<br><small>${esc(s.res)}</small></p>`}).join('')||'<small>Aucune séance reçue.</small>'):'';
document.querySelectorAll('tr.c').forEach(r=>r.onclick=()=>{sel=+r.dataset.i;draw();$('#dt').scrollIntoView({behavior:'smooth'})});
$('#ls').textContent=D.list.length?`Liste active : ${D.list.length} élèves`:'Aucune liste importée';drawSI()}
$('#q').oninput=e=>{qs=norm(e.target.value);sel=null;draw()};$('#f').onchange=e=>{imp(e.target.files);e.target.value=''};
const dz=$('#dz');dz.onclick=()=>$('#f').click();$('#fi').onclick=()=>$('#f').click();dz.ondragover=e=>e.preventDefault();dz.ondrop=e=>{e.preventDefault();imp(e.dataTransfer.files)};
const core=()=>new Promise(r=>{if(window.EPS?.all)return r(1);const x=document.createElement('script');x.src='../MesAppsEPS_Prof/eps-core.js';x.onload=()=>r(!!window.EPS?.all);x.onerror=()=>r(0);document.head.append(x)});
async function sync(quiet){let L=[];try{if(await core())L=(await EPS.all()).map(e=>({n:((e.nom||'')+' '+(e.prenom||'')).trim(),c:e.classe||'',id:e.id,g:GS(e.groupes)})).filter(e=>e.n)}catch{}
if(!L.length)L=scan();if(L.length){D.list=L;sv();draw();quiet||toast(`${L.length} élèves récupérés depuis MesAppsEPS Prof`)}else quiet||toast("Liste introuvable : utilise le bouton « Import des élèves depuis MesAppsEPS » du bandeau")}
$('#sc').onclick=()=>sync();
const compile=()=>{const b=build().filter(x=>x.g.length);return b.length?[[...HEAD,'Statut'],...b.flatMap(x=>x.g.map(s=>[...rowOf(s),x.st]))]:null};
$('#ex').onclick=()=>{const R=compile();if(!R)return toast('Rien à exporter');dl('Step_compile.csv',csvOut(R))};
$('#exx').onclick=()=>{const R=compile();if(!R)return toast('Rien à exporter');dl('Step_compile.xlsx',XL.write(R,'Step'),XL.MIME)};
$('#scan').onclick=()=>SEQ.scanner({titre:'Scanner les QR des élèves',continu:true,onCode:recoit});
$('#rz').onclick=()=>{if(confirm('Effacer les séances importées (la liste est conservée) ?')){D.rows=[];sel=null;sv();draw()}};draw();if(!D.list.length||D.list.some(e=>e.id))sync(1);
$('#ps').onclick=async()=>{if(!await core())return toast('MesAppsEPS Prof introuvable');let n=0;
for(const x of build()){if(!x.id||!x.g.length)continue;const v=x.g.filter(s=>calc(s).v=='validé').length;
try{await EPS.setExt('step',x.id,{seances:x.g.length,validees_pct:Math.round(v/x.g.length*100),derniere_seance:x.g[0].date});n++}catch{}}
toast(n?`Résumé Step ajouté à ${n} fiches élèves`:'Aucun élève reconnu à mettre à jour')};
/* ── Séances imposées : création, QR code, suivi des retours ── */
function drawSI(){const el=$('#si');if(!el)return;const cl=[...new Set(D.list.map(e=>e.c).filter(Boolean))].sort(),gp=[...new Set(D.list.flatMap(e=>e.g||[]))].sort(),nb=S=>new Set(D.rows.filter(r=>r.sid==S.id).map(r=>r.k)).size;
 el.innerHTML=`<h2>Séances imposées</h2><small>Crée une séance : l'élève la charge en scannant le QR code, son chronomètre séquencé se lance, puis il te renvoie son bilan.</small>`+(ed?formSI(cl,gp):
 D.seances.map((S,i)=>`<div class="sit"><div><b>${esc(S.t)}</b> <br><small>${OBJ[S.o]||''} · ${S.i} % · ${SEQ.fmtL(SEQ.duree(S))} — ${SEQ.resume(S)}</small>${SEQ.frise(S)}${S.ench?`<p class="ej">🎵 Enchaînement à suivre : <b>${esc(S.ench.nom)}</b> <small>(${S.ench.b.length} bloc${S.ench.b.length>1?'s':''})</small> <button type="button" class="del" data-sxe="${i}" aria-label="Retirer l'enchaînement de la séance">✕</button></p>`:''}<small><b>${nb(S)}</b> retour(s) élève</small></div>
 <div class="bt"><button data-sl="${i}">▶ Lancer</button><button class="alt" data-sq="${i}">QR code</button><button class="alt" data-se="${i}">Modifier</button><button class="alt" data-sc="${i}">Dupliquer</button><button class="alt" data-sp="${i}">Partager…</button><button class="del" data-sx="${i}" aria-label="Supprimer la séance">✕</button></div></div>`).join('')
 +`<div class="bt" style="margin-top:12px"><button id="snew" type="button">+ Nouvelle séance</button><button class="alt" id="simp" type="button">📂 Importer un modèle</button><a class="btn alt" href="${BIB.SITE}" target="_blank" rel="noopener">📚 Bibliothèque VinZ'Neuron ↗</a></div><input type="file" id="simpf" accept=".json,application/json" multiple hidden>`);bindSI()}
function formSI(cl,gp){const S=ed,d=v=>v?SEQ.fmt(v):'',o=(a,v)=>a.map(([k,l])=>`<option value="${esc(k)}" ${String(v)==String(k)?'selected':''}>${esc(l)}</option>`).join('');
 return`<form id="qf" style="margin-top:12px"><h2>${S.id?'Modifier la séance':'Nouvelle séance'}</h2>
 <label>Titre<input id="qt" maxlength="40" required placeholder="ex : Step cardio – séance 3" value="${esc(S.t)}"></label>
 <label>Objectif<select id="qo">${o(Object.entries(OBJ),S.o)}</select></label>
 <label>Intensité visée : <span id="vqi">${S.i}</span> %<input type="range" id="qi" min="50" max="100" step="5" value="${S.i}"></label>
 <div class="g"><label>Séries<input type="number" id="qn" min="1" max="30" required value="${S.n}"></label><label>Répétitions par série<input type="number" id="qrp" min="1" max="50" required value="${S.rp||1}"></label></div>
 <div class="g"><label>Temps de travail<input id="qw" required placeholder="ex : 4:00" value="${d(S.w)}"></label><label id="lqr">Récup entre répétitions<input id="qr" placeholder="ex : 0:30" value="${d(S.r)}"></label><label>Récup entre séries<input id="qR" placeholder="ex : 2:00" value="${d(S.R)}"></label></div>
 <div class="g"><label>Échauffement (facultatif)<input id="qe" placeholder="ex : 5:00" value="${d(S.e)}"></label><label>Retour au calme (facultatif)<input id="qrc" placeholder="ex : 3:00" value="${d(S.rc)}"></label></div>
 <small>Durées : 45 (secondes), 1:30 ou 4 min.</small>
 <label>Enchaînement à suivre (facultatif)<select id="qen"><option value="">Aucun</option>${S.ench&&!E.enchs.some(x=>x.id==S.ench.id)?`<option value="_ed" selected>${esc(S.ench.nom)}</option>`:''}${E.enchs.map(x=>`<option value="${esc(x.id)}" ${S.ench?.id==x.id?'selected':''}>${esc(x.nom)} (${x.b.length} bloc${x.b.length>1?'s':''})</option>`).join('')}</select></label>
 <small>Crée et sauvegarde tes enchaînements dans l'onglet « Enchaînements » : l'élève le reçoit avec la séance, dans le QR code.</small>
 <label>Consignes pour les élèves (facultatif)<textarea id="qc" maxlength="200" rows="2" placeholder="ex : Bloc de 4 temps, montée jambe droite puis gauche…">${esc(S.c)}</textarea></label>
 <div class="res" id="qp" aria-live="polite"></div><div class="bt"><button>Enregistrer et afficher le QR code</button><button type="button" class="alt" id="qk">Annuler</button></div></form>`}
function lireSI(){const v=id=>$('#'+id).value.trim(),S={k:'S',v:1,id:ed.id||Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:v('qt'),o:+v('qo'),i:+v('qi'),
 n:+v('qn'),rp:+v('qrp')||1,w:SEQ.dur(v('qw')),r:SEQ.dur(v('qr')),R:SEQ.dur(v('qR')),e:SEQ.dur(v('qe')),rc:SEQ.dur(v('qrc')),c:v('qc')};
 const bad=['w','r','R','e','rc'].filter(k=>isNaN(S[k]));for(const k of Object.keys(S))if(S[k]===''||S[k]===0||Number.isNaN(S[k]))delete S[k];if(S.rp==1)delete S.r;
 const en=v('qen'),x=en=='_ed'?ed.ench:E.enchs.find(e=>e.id==en);if(x)S.ench={id:x.id,nom:x.nom,b:x.b.map(L=>[...L])};return{S,bad}}
/* Séance → contenu du QR : l'enchaînement voyage en code compact (« nom|codes », 1 caractère par pas) */
function pourQR(S){const o={...S};delete o.ench;if(S.ench?.b?.length){const X=[];o.x=String(S.ench.nom).slice(0,30).replace(/\|/g,'/')+'|'+PASC.enc(S.ench.b,X);if(X.length)o.xp=X}return o}
/* Utiliser une séance : on choisit la classe ou le groupe au moment d'afficher le QR code (la séance elle-même ne garde aucune classe) */
function qrSI(S){const cl=[...new Set(D.list.map(e=>e.c).filter(Boolean))].sort(),gp=[...new Set(D.list.flatMap(e=>e.g||[]))].sort();
 if(!cl.length&&!gp.length)return montreQR(S,'');const der=U.cible??cls,o=document.createElement('div');o.className='ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 const ch=(v,l)=>`<button type="button" class="chip ${v==der?'on':''}" data-ci="${esc(v)}">${esc(l)}</button>`;
 o.innerHTML=`<div class="ovb"><h2>Utiliser « ${esc(S.t)} »</h2><p><small>Pour quelle classe ou quel groupe affiches-tu cette séance ?</small></p>
 <h3 class="cih">Classes</h3><div class="chips">${ch('','Toutes les classes')}${cl.map(c=>ch(c,c)).join('')}</div>${gp.length?`<h3 class="cih">Groupes</h3><div class="chips">${gp.map(g=>ch('g:'+g,g)).join('')}</div>`:''}
 <div class="bt" style="margin-top:14px"><button type="button" class="alt" id="cix">Annuler</button></div></div>`;
 document.body.append(o);o.onclick=e=>{if(e.target==o)o.remove()};o.querySelector('#cix').onclick=()=>o.remove();
 o.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{U.cible=b.dataset.ci;svU();o.remove();montreQR(S,U.cible)})}
function montreQR(S,cible){const x={...S};if(cible.startsWith('g:'))x.gr=cible.slice(2);else if(cible)x.cl=cible;const lab=x.gr?'groupe '+x.gr:x.cl?'classe '+x.cl:'';
 SEQ.montrerQR({titre:S.t,sous:`${OBJ[S.o]||''} · intensité ${S.i} % · ${SEQ.fmtL(SEQ.duree(S))}${lab?' · '+esc(lab):''}${S.ench?' · 🎵 '+esc(S.ench.nom):''}<br><small>${SEQ.resume(S)}</small>`,texte:SEQ.lien('s',pourQR(x)),
 aide:"Les élèves scannent ce code dans StepCarnet (« Scanner le QR code de la séance ») ou avec l'appareil photo de leur téléphone."})}
function bindSI(){const q=id=>$('#'+id),A=x=>document.querySelectorAll(x);
 if(q('snew'))q('snew').onclick=async()=>{if(D.list.some(e=>e.id)||!D.list.length)await sync(1);ed={t:'',o:2,i:80,n:3,rp:1,w:240,r:30,R:120};drawSI()};
 A('[data-sq]').forEach(b=>b.onclick=()=>qrSI(D.seances[+b.dataset.sq]));
 /* Utiliser la séance sur l'appareil du prof (projetée devant la classe) : même chrono que StepCarnet, sans saisie de FC */
 A('[data-sl]').forEach(b=>b.onclick=()=>{const S=D.seances[+b.dataset.sl];chrono({...S},r=>toast(r.sr>=S.n?`Séance « ${S.t} » terminée ✔`:`Séance arrêtée après ${r.sr} série${r.sr>1?'s':''} sur ${S.n}`),{fc:false,arret:'Arrêter la séance maintenant ?'})});
 A('[data-sp]').forEach(b=>b.onclick=()=>{const S=D.seances[+b.dataset.sp];BIB.menu(BIB.modele({nom:S.t,desc:S.c||'',seances:[S],enchainements:S.ench?[S.ench]:[]}),{biblio:true})});
 A('[data-sxe]').forEach(b=>b.onclick=()=>{const S=D.seances[+b.dataset.sxe];if(confirm(`Retirer l'enchaînement « ${S.ench.nom} » de cette séance ?`)){delete S.ench;sv();drawSI()}});
 if(q('simp')){q('simp').onclick=()=>q('simpf').click();q('simpf').onchange=async e=>{for(const f of e.target.files){try{window.ENCH_IMPORT(BIB.lire(JSON.parse(await f.text())))}catch(er){toast(f.name+' : '+er.message)}}e.target.value=''}}
 A('[data-se]').forEach(b=>b.onclick=()=>{ed={...D.seances[+b.dataset.se]};drawSI();q('si').scrollIntoView({behavior:'smooth'})});
 A('[data-sc]').forEach(b=>b.onclick=()=>{const S=D.seances[+b.dataset.sc];ed={...S,id:undefined,t:(S.t+' (copie)').slice(0,40)};drawSI()});
 A('[data-sx]').forEach(b=>b.onclick=()=>{if(confirm('Supprimer cette séance ? (les résultats déjà reçus sont conservés)')){D.seances.splice(+b.dataset.sx,1);sv();drawSI()}});
 if(!q('qf'))return;const u=()=>{q('vqi').textContent=q('qi').value;q('lqr').hidden=(+q('qrp').value||1)<2;const{S,bad}=lireSI();
  q('qp').innerHTML=bad.length?'<b>Durée illisible</b> : écris 45, 1:30 ou 4 min.':!(S.w>0)?'Indique le temps de travail.':`Durée totale : <b>${SEQ.fmtL(SEQ.duree(S))}</b> · ${SEQ.resume(S)}${SEQ.frise(S)}<small>travail · récupération · échauffement / retour au calme</small>`};
 q('qf').oninput=u;u();q('qk').onclick=()=>{ed=null;drawSI()};
 q('qf').onsubmit=e=>{e.preventDefault();const{S,bad}=lireSI();if(bad.length||!(S.w>0)||!(S.n>0))return toast('Vérifie les durées de la séance');
  const i=D.seances.findIndex(x=>x.id==S.id);i<0?D.seances.unshift(S):D.seances[i]=S;ed=null;sv();drawSI();qrSI(S)}}
/* Résultat reçu par lien (QR lu avec l'appareil photo) */
function lienRecu(){if(!/[#&]r=/.test(location.hash))return;if(window.onglet)onglet('b');const r=recoit(location.hash);history.replaceState(null,'',location.pathname+location.search);toast(r.msg)}
lienRecu();addEventListener('hashchange',lienRecu);

/* ── Onglets : Séances / Bilans élèves ── */
function onglet(t){U.t=t;svU();document.querySelectorAll('[data-tab]').forEach(e=>e.hidden=e.dataset.tab!=t);document.querySelectorAll('nav [data-t]').forEach(b=>{b.classList.toggle('on',b.dataset.t==t);b.setAttribute('aria-current',b.dataset.t==t?'page':'false')});scrollTo(0,0)}
document.querySelectorAll('nav [data-t]').forEach(b=>b.onclick=()=>onglet(b.dataset.t));onglet(['s','e','b'].includes(U.t)?U.t:'s');

/* ── Outil d'enchaînement (js/enchainement.js, commun avec StepCarnet) et modèles de la bibliothèque ── */
window.ENCH_BIBLIO=true;window.PAS_EDIT=true;   /* formulaire « Créer un pas » (pas personnalisés) */
window.ENCH_CIBLES=()=>D.seances.map(S=>[S.id,`Séance imposée : ${S.t}${S.ench?' (déjà : '+S.ench.nom+')':''}`]);
window.ENCH_ASSOCIE=(v,lien)=>{const S=D.seances.find(x=>x.id==v);if(!S)return'';S.ench=lien;sv();drawSI();return`séance « ${S.t} » (le QR code de la séance le transmet aux élèves)`};
/* Modèle importé (fichier ou bibliothèque) : séances ajoutées aux séances imposées, blocs et enchaînements à l'outil */
window.ENCH_IMPORT=m=>{m.seances.forEach(S=>D.seances.unshift({...S,id:Date.now().toString(36)+Math.random().toString(36).slice(2,5)}));ajouteModele(m);sv();drawSI();
 toast(`${BIB.resume(m)} importé(s) ✔`);onglet(m.seances.length?'s':'e')};
drawE();BIB.depuisLien(window.ENCH_IMPORT);addEventListener('hashchange',()=>BIB.depuisLien(window.ENCH_IMPORT));
