/* Envoi d'une séance Step (date + séance imposée ou objectif) vers SuiviProf : colonne « 📲 Bilan d'application »
   Critères : intensité d'effort, nombre de séries, durée des séries, FC moyenne observée, bilan (icône). */
(function(){
const ICO={'validé':'✅','intensité insuffisante':'⬇️','intensité excessive':'⬆️','non évalué':'➖'};
function groupes(){const G={};for(const x of build()){for(const s of x.g){const k=s.date+'|'+(s.sid||'obj'+s.obj);(G[k]??={date:s.date,sid:s.sid,obj:s.obj,sti:s.sti,L:[]}).L.push({x,s})}}
 return Object.entries(G).map(([k,g])=>Object.assign(g,{k})).sort((a,b)=>b.date.localeCompare(a.date))}
function bilan(x,s){const c=calc(s),S=s.sid&&(D.seances||[]).find(q=>q.id==s.sid),nf=fcl(s).length;
 const series=s.sid&&s.sn?`${s.sr||nf}/${s.sn}`:String(nf||'–');
 const dur=S?(S.rp>1?`${S.rp}×${SEQ.fmtL(S.w)}`:SEQ.fmtL(S.w)):'–';
 const ok=c.v=='validé'?'ok':c.v=='non évalué'?'':'ko';
 return{it:[['Intensité',(s.int?s.int+' %':'–')],['Séries',series],['Durée série',dur],['FC moy.',c.m?c.m+' bpm':'–',ok],['Bilan',ICO[c.v]||c.v,ok]],
  x:['Bilan : '+(ICO[c.v]||'')+' '+c.v,c.t?`FC visée : ${c.t} bpm (FC max ${c.mx})`:'',s.fcs?'FC par série : '+String(s.fcs).replace(/-/g,' · '):'',OBJ[s.obj]?'Objectif : '+OBJ[s.obj]:'',s.fd||s.ff?`Forme : ${s.fd||'–'} → ${s.ff||'–'}`:'',s.res?'Ressentis : '+s.res:''].filter(Boolean).join('\n')}}
function envoyer(g){const nom=(g.sti||OBJ[g.obj]||'Step')+' '+SPSend.frD(g.date).slice(0,5);
 SPSend.open({app:'step',appn:'Suivi Step',ic:'🏃',date:g.date,key:g.k,nom:'Step · '+nom,show:5,
  rows:g.L.map(({x,s})=>{const[nm,...pr]=String(x.nom).split(' ');return{e:{id:x.id,nom:s.nom||nm,prenom:s.prenom||pr.join(' '),classe:x.classe},v:bilan(x,s)}}),
  done:m=>toast(m)})}
window.spStep=()=>{const G=groupes();SPSend.pick({titre:'📤 Envoyer une séance vers SuiviProf',list:G.map(g=>({lab:`${SPSend.frD(g.date)} · ${g.sti||OBJ[g.obj]||'séance libre'} · ${g.L.length} élève(s)`,
  sub:[...new Set(g.L.map(o=>o.x.classe))].join(', '),go:()=>envoyer(g)}))})};
document.getElementById('sps')?.addEventListener('click',()=>spStep());
SPSend.auto(()=>spStep());
})();
