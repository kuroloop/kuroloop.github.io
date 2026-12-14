/* KL-IIFE */(function(){window.__klAppRan=1;
const BUCKETS=['Reminder 2','Reminder 1','Reminder 0','Collection 1','Collection 2','Collection 3','Collection 4','Collection 5','Collection 6','Collection 7'];
/* Target default. Jika sheet "Target" dikirim server (res.targets), data sheet menggantikannya.
   ['p',0.37] = target repay rate 37% ; ['n',22000000] = target nominal repay bucket ; ['a',22000000] = target nominal repay per agent per bulan */
let TARGETS={};
let UNK=[],RAW=[],LIVE=[],RAW0=[],LIVE0=[],SRC='all';try{SRC=localStorage.getItem('klSrc')||'all'}catch(e){}
/* Akun terbatas (kolom Akses bucket di tab Akun): hanya bucket itu, tanpa AI Insights */
const UBK=()=>USER&&USER.bk&&USER.bk.length?USER.bk.map(x=>String(x).replace(/ AI$/,'')):null;
let ABK=null,ABV=BUCKETS;function activeB(){const ub=UBK();if(ub){const v=BUCKETS.filter(b=>ub.includes(b));if(S.bucket&&S.bucket!=='all'&&!v.includes(S.bucket))S.bucket='all';if(S.mb&&!v.includes(S.mb)&&v.length)S.mb=v[0];if(S.pjb&&S.pjb!=='all'&&!v.includes(S.pjb))S.pjb='all';return v}if(SRC==='all'&&MGR==='all')return BUCKETS;if(ABK!==RAW){ABK=RAW;const h=new Set(RAW.map(r=>r.bucket));ABV=BUCKETS.filter(b=>h.has(b))}const v=ABV;if(S.bucket&&S.bucket!=='all'&&!v.includes(S.bucket))S.bucket='all';if(S.mb&&!v.includes(S.mb)&&v.length)S.mb=v[0];return v}
function srcApply(){const f=r=>(SRC==='all'||(SRC==='ven'?r.vendor:!r.vendor))&&(MGR==='all'||String(r.manager||'').trim()===MGR);RAW=RAW0.filter(f);LIVE=LIVE0.filter(f)}
let charts={},S={pm:'d',tab:'ring',month:'',bucket:'all',mb:'Reminder 2',view:'team',team:'all'};
const NICO={"jam":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3.5 2\"/>","adm":"<circle cx=\"12\" cy=\"8\" r=\"3.5\"/><path d=\"M5 20a7 7 0 0114 0\"/><path d=\"M17.5 3.5l1 1 2-2\"/>","ring": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"9\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"5\" rx=\"1.5\"/><rect x=\"14\" y=\"12\" width=\"7\" height=\"9\" rx=\"1.5\"/><rect x=\"3\" y=\"16\" width=\"7\" height=\"5\" rx=\"1.5\"/>", "ana": "<path d=\"M3 3v18h18\"/><path d=\"M7 15l4-4 3 3 5-6\"/>", "team": "<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20a6.5 6.5 0 0113 0\"/><circle cx=\"17\" cy=\"9\" r=\"2.5\"/><path d=\"M16 14.5a5 5 0 016 5\"/>", "matrix": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18M3 15h18M9 3v18M15 3v18\"/>", "rt": "<path d=\"M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z\"/><path d=\"M10 7v10\" stroke-dasharray=\"2 2\"/>", "lb": "<path d=\"M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z\"/><path d=\"M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3\"/>", "ai": "<path d=\"M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z\"/><path d=\"M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z\"/>"};
const TABS=[['ring','Ringkasan'],['ana','Analisis'],['team','Team'],['matrix','Agent'],['rt','Range Ticket'],['lb','Real-time leaderboard'],['jam','Per jam'],['ai','AI Insights'],['adm','Admin']];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
const pc=(v,d=2)=>v==null?'-':(v*100).toFixed(d)+'%';
const sum=rs=>rs.reduce((o,r)=>(o.a+=+r.assign||0,o.r+=+r.repay||0,o),{a:0,r:0});
const rate=o=>o.a>0?o.r/o.a:null;
const sumAR=o=>Object.values(o).reduce((t,x)=>({a:t.a+x.a,r:t.r+x.r}),{a:0,r:0});
const todayWIB=()=>new Date(Date.now()+252e5).toISOString().slice(0,10);
const daysIn=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
const prevM=m=>{let y=+m.slice(0,4),n=+m.slice(5,7)-1;if(!n){n=12;y--}return y+'-'+String(n).padStart(2,'0')};
const months=()=>{if(ALLM&&ALLM.length)return ALLM.slice();const s=[...new Set(RAW.map(r=>r.date.slice(0,7)))].sort().reverse();return s.length?s:[todayWIB().slice(0,7)]};
/* Muat per bulan: ALLM = daftar semua bulan di server, MPART = data bulan yang sudah dimuat */
let ALLM=null,MPART={},MLIVE=null,MREQ=false,MLEGACY=false;
let MN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const mName=m=>LANG==='zh'?m.slice(0,4)+'年'+MN[+m.slice(5,7)-1]:MN[+m.slice(5,7)-1]+' '+m.slice(0,4);
const toast=t=>{const e=$('toast');e.textContent=trS(t);e.style.display='block';setTimeout(()=>e.style.display='none',2800)};
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* Status berdasar target bucket bulan terpilih */
function stat(b,o){
  const t=(TARGETS[S.month]||{})[b];if(!t)return{c:'neu',ach:null,t:null};if(t[0]==='a')return{c:'neu',ach:null,t:null,pa:t[1]};
  const v=t[0]==='p'?rate(o):o.r;if(v==null)return{c:'neu',ach:null,t};
  const ach=v/t[1];return{c:ach>=1?'ok':ach>=.9?'warn':'bad',ach,t};
}
const statLbl=s=>!s.t?'Tanpa target':s.ach==null?'-':s.ach>=1?'Tercapai':s.ach>=.9?'Mendekati':'Di bawah';
function dBadge(x,unit){if(x==null||!isFinite(x))return '<span class="dl mut">-</span>';
  const u=x>=0;return `<span class="dl ${u?'up':'dn'}">${u?'▲':'▼'} ${Math.abs(x).toFixed(1)}${unit}</span>`}
const chips=(list,cur,fn,all)=>(all?`<button class="chip ${cur==='all'?'on':''}" data-onclick="0" data-h0a0="${fn}">Semua</button>`:'')+list.map(b=>`<button class="chip ${b===cur?'on':''}" data-onclick="1" data-h1a0="${fn}" data-h1a1="${b}">${esc(b)}</button>`).join('');
const setB=b=>{S.bucket=b;render()},setMB=b=>{if(S.mb!==b&&S.team!=='all'&&!RAW.some(r=>r.bucket===b&&r.group===S.team))S.team='all';S.mb=b;render()},setTab=t=>{if(S.tab===t)return;S.tab=t;S.from=null;render();if(window.scrollTo)window.scrollTo({top:0,behavior:'smooth'})},setView=v=>{S.view=v;S.team='all';render()};
const inM=r=>r.date.startsWith(S.month);

let CHL=0;function mkChart(id,cfg){if(!window.Chart){if(!CHL){CHL=1;const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';sc.onload=()=>render();document.head.appendChild(sc)}const c=$(id);if(c&&c.parentNode)c.parentNode.insertAdjacentHTML('beforeend','<p class="mut" style="position:absolute;inset:0;display:grid;place-items:center">Memuat grafik...</p>');return}if(charts[id])charts[id].destroy();const c=$(id);if(!c)return;
  Chart.defaults.color=css('--mut');if(Chart.defaults.animation)Chart.defaults.animation.duration=350;Chart.defaults.font.family='-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif';charts[id]=new Chart(c,cfg)}

/* ===== RINGKASAN ===== */
function vRing(){
  const isAI=r=>/ AI$/.test(r.rtb||''),mon=RAW.filter(inM),hasH=mon.some(r=>!isAI(r)),hasA=mon.some(isAI);if(!S.hm||(S.hm==='h'&&!hasH&&hasA)||(S.hm==='a'&&!hasA&&hasH))S.hm=hasH?'h':'a';const AIM=S.hm==='a',kind=r=>AIM?isAI(r):!isAI(r),f=r=>kind(r)&&(S.bucket==='all'||r.bucket===S.bucket);
  const rows=RAW.filter(r=>inM(r)&&f(r)),cut=Math.max(0,...rows.map(r=>+r.date.slice(8)));
  const pm=prevM(S.month),prow=RAW.filter(r=>r.date.startsWith(pm)&&+r.date.slice(8)<=cut&&f(r));
  const c=sum(rows),p=sum(prow),cr=rate(c),pr=rate(p);
  const pct=(x,y)=>y>0?(x-y)/y*100:null;
  let h=`${UNK.length?'<div class="card"><b>Ada bucket di data yang tidak dikenali:</b> '+esc(UNK.join(', '))+'<br><span class="mut">Nama bucket di sheet harus salah satu dari: '+BUCKETS.join(', ')+'. Baris dengan nama lain tidak ikut dihitung.</span></div>':''}<div class="row">${chips(activeB(),S.bucket,'setB',true)}${hasA?`<span class="sp"></span><nav class="seg"><button class="${!AIM?'on':''}" data-onclick="2" ${hasH?'':'disabled'}>Human</button><button class="${AIM?'on':''}" data-onclick="3">AI</button></nav>`:''}</div>
  <div class="mut" style="margin:-4px 0 10px">${AIM?'Angka di bawah hanya AI. Bandingkan dengan Human di tabel Performa AI.':'Angka di bawah hanya Human (tanpa AI). Performa AI ada di tabel terpisah.'}</div>
  <div class="kpis">
   <div class="kpi"><span class="kico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></span><span class="mut">Repay rate</span><b>${pc(cr)}</b>${dBadge(cr!=null&&pr!=null?(cr-pr)*100:null,' poin')} <span class="mut">vs ${mName(pm)} (tgl 1-${cut})</span></div>
   <div class="kpi"><span class="kico" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/></svg></span><span class="mut">Total assign</span><b title="${rp(c.a)}">${rpS(c.a)}</b>${dBadge(pct(c.a,p.a),'%')} <span class="mut">periode sama</span></div>
   <div class="kpi"><span class="kico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v18M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.8 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3"/></svg></span><span class="mut">Total repay</span><b title="${rp(c.r)}">${rpS(c.r)}</b>${dBadge(pct(c.r,p.r),'%')} <span class="mut">periode sama</span></div>${(()=>{const n1=rows.reduce((n,r)=>n+(+r.newTicket||0),0),n0=prow.reduce((n,r)=>n+(+r.newTicket||0),0);return `<div class="kpi"><span class="kico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/></svg></span><span class="mut">Total new ticket</span><b>${n1.toLocaleString('id-ID')}</b>${dBadge(pct(n1,n0),'%')} <span class="mut">periode sama</span></div>`})()}</div>
  <div class="card"><h2>Pencapaian vs target, ${mName(S.month)} · ${AIM?'AI':'Human'}</h2><div class="bgrid">`;
  const low=[],agn=[];
  activeB().filter(b=>!AIM||mon.some(r=>r.bucket===b&&isAI(r))).forEach(b=>{const o=sum(RAW.filter(r=>inM(r)&&r.bucket===b&&kind(r))),s=stat(b,o),t=s.t;
    const ta=(TARGETS[S.month]||{})[b];if(ta&&ta[0]==='a'){const A={};RAW.filter(r=>inM(r)&&r.bucket===b&&kind(r)).forEach(r=>A[r.agent]=(A[r.agent]||0)+(+r.repay||0));const v=Object.values(A),k=v.filter(x=>x<ta[1]).length;if(v.length)agn.push('<b>'+b+'</b>: '+k+' dari '+v.length+' agent masih di bawah target '+rp(ta[1])+' per agent.')}
    if(s.ach!=null&&s.ach<1)low.push({b,s,o});
    const main=o.a<=0&&o.r<=0?'<span class="mut">Belum ada data</span>':t&&t[0]==='n'?rp(o.r):pc(rate(o));
    const sub=s.pa?'Target per agent '+rp(s.pa):!t?'Belum ada target':t[0]==='p'?`Target ${pc(t[1],1)}`:`Target ${rp(t[1])}`;
    h+=`<div class="bk ${s.c} clk" role="button" tabindex="0" title="${b}" data-onclick="4" data-h4a0="${b}" data-onkeydown="5"><span class="mut">${b}</span><br><b>${main}</b><div class="bar"><i style="width:${Math.min((s.ach||0)*100,100)}%"></i></div>
    <span class="mut">${sub}${s.ach!=null?' · '+Math.round(s.ach*100)+'%':''}</span></div>`});
  h+=`</div></div>`;
  {const ar=RAW.filter(r=>inM(r)&&isAI(r)&&(S.bucket==='all'||r.bucket===S.bucket));
   if(ar.length){const bs=BUCKETS.filter(b=>ar.some(r=>r.bucket===b)),nt=x=>x.reduce((n,r)=>n+(+r.newTicket||0),0),dl=(x,y)=>x!=null&&y!=null?`<span class="tx ${x>=y?'ok':'bad'}">${x>=y?'+':''}${((x-y)*100).toFixed(2)} poin</span>`:'-';
    let tb='',TA=[],TH=[];
    bs.forEach(b=>{const xa=ar.filter(r=>r.bucket===b),xh=RAW.filter(r=>inM(r)&&r.bucket===b&&!isAI(r)),A=sum(xa),H=sum(xh);TA=TA.concat(xa);TH=TH.concat(xh);
     tb+=`<tr><td class="bc">${b} AI</td><td>${nt(xa).toLocaleString('id-ID')}</td><td>${rp(A.a)}</td><td>${rp(A.r)}</td><td><b>${pc(rate(A))}</b></td><td>${pc(rate(H))}</td><td>${dl(rate(A),rate(H))}</td></tr>`});
    const A=sum(TA),H=sum(TH);
    tb+=`<tr class="tot"><td>TOTAL AI</td><td>${nt(TA).toLocaleString('id-ID')}</td><td>${rp(A.a)}</td><td>${rp(A.r)}</td><td><b>${pc(rate(A))}</b></td><td>${pc(rate(H))}</td><td>${dl(rate(A),rate(H))}</td></tr>`;
    h+=`<div class="card"><h2>Performa AI, ${mName(S.month)}</h2><div class="mut" style="margin-bottom:8px">Terpisah dari Human. Kolom Human = bucket yang sama tanpa AI, sebagai pembanding.</div><div class="tw"><table><thead><tr><th>Bucket</th><th>New tickets</th><th>New assign amount</th><th>Repaid amount</th><th>Repay rate AI</th><th>Repay rate Human</th><th>Selisih AI vs Human</th></tr></thead><tbody>${tb}</tbody></table></div></div>`}}
  low.sort((a,b)=>a.s.ach-b.s.ach);
  h+=(S.bucket!=='all'?attnDetail(S.bucket):`<div class="card"><h2 style="display:flex;justify-content:space-between;align-items:center;gap:8px">Perlu perhatian <button class="chip" data-onclick="6">&#128276; ${ALN} alert</button></h2>${low.length||agn.length?'<ul class="ins">'+agn.map(x=>'<li>'+x+'</li>').join('')+low.map(x=>{const t=x.s.t;
    const v=t[0]==='p'?pc(rate(x.o)):rp(x.o.r),tg=t[0]==='p'?pc(t[1],1):rp(t[1]);
    const gap=t[0]==='p'?`kurang ${rp(Math.max(0,t[1]*x.o.a-x.o.r))} repay untuk capai target`:`kurang ${rp(t[1]-x.o.r)} dari target`;
    return `<li><b>${x.b}</b>: ${v} dari target ${tg} (${Math.round(x.s.ach*100)}%), ${gap}.</li>`}).join('')+'</ul>':'<span class="mut">Semua bucket yang punya target sudah tercapai.</span>'}</div>`)+`
  <div class="card"><h2>Tren repay rate harian ${S.bucket==='all'?'(semua bucket)':S.bucket}</h2><div class="cv"><canvas id="cTrend"></canvas></div></div>`;
  $('view').innerHTML=h;
  const lab=[...new Set(rows.map(r=>+r.date.slice(8)))].sort((a,b)=>a-b);
  const ds=[],byG={};rows.forEach(r=>{(byG[r.group]=byG[r.group]||{})[+r.date.slice(8)]=byG[r.group][+r.date.slice(8)]||{a:0,r:0};const x=byG[r.group][+r.date.slice(8)];x.a+=+r.assign||0;x.r+=+r.repay||0});
  const pal=['#0a84ff','#30d158','#ff9f0a','#bf5af2','#64d2ff','#ff375f'];
  Object.keys(byG).slice(0,6).forEach((g,i)=>ds.push({label:g,data:lab.map(d=>{const x=byG[g][d];return x&&x.a>0?+(x.r/x.a*100).toFixed(2):null}),borderColor:pal[i],backgroundColor:pal[i],tension:.3,spanGaps:true,borderWidth:1.5,pointRadius:2}));
  const t=(TARGETS[S.month]||{})[S.bucket];
  if(t&&t[0]==='p')ds.push({label:trS('Target'),data:lab.map(()=>t[1]*100),borderColor:css('--bad'),borderDash:[6,5],pointRadius:0,borderWidth:2});
  mkChart('cTrend',{type:'line',data:{labels:lab,datasets:ds},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
    scales:{y:{beginAtZero:true,ticks:{callback:v=>v+'%'},grid:{color:css('--line')}},x:{grid:{display:false}}},plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+(c.parsed.y??'-')+'%'}}}}});
}

/* ===== TEAM ===== */
function vTeam(){
  const md=RAW.filter(inM).map(r=>r.date).sort(),lastD=md.length?md[md.length-1]:S.month+'-'+String(daysIn(S.month)).padStart(2,'0');
  if(S.tpm!==S.month){S.ts=S.month+'-01';S.te=lastD;S.tpm=S.month}
  const rows=RAW.filter(r=>r.date>=S.ts&&r.date<=S.te&&(S.bucket==='all'||r.bucket===S.bucket)),M={};
  rows.forEach(r=>{const k=r.bucket+'||'+r.group,x=M[k]=M[k]||{b:r.bucket,g:r.group,m:r.manager||'-',a:0,r:0,nt:0,ct:0};x.a+=+r.assign||0;x.r+=+r.repay||0;x.nt+=+r.newTicket||0;x.ct+=+r.completedTicket||0});
  const by={};Object.values(M).forEach(x=>(by[x.b]=by[x.b]||[]).push(x));
  const TH='<thead><tr><th>No</th><th>Bucket</th><th>Team</th><th>Manager</th><th>New tickets</th><th>Completed</th><th>New assign amount</th><th>Repaid amount</th><th>Complete rate</th><th>Repay rate</th><th>Gap performance</th></tr></thead>';
  const tbl=(t,body)=>`<div class="card"><h2 style="text-transform:uppercase">${t}</h2><div class="tw dk"><table>${TH}<tbody>${body}</tbody></table></div></div>`;
  const grp=(L,b,label,onlyTot)=>{const S2=[...L].sort((x,y)=>(rate(y)||0)-(rate(x)||0)),top=rate(S2[0])||0,tot=sumAR(S2);let h='',no=0;
    if(!onlyTot)S2.forEach((x,i)=>{const r=rate(x),st=stat(b,x),col=st.t&&st.t[0]==='p'?st.c:'ok';
      h+=`<tr><td>${++no}</td><td class="bc">${b}</td><td><a class="lnk" href="#" data-b="${b}" data-g="${esc(x.g)}" data-onclick="7">${esc(x.g)}</a></td><td class="mut">${esc(x.m)}</td><td>${x.nt}</td><td>${x.ct}</td><td>${rp(x.a)}</td><td><span class="tx ${col}">${rp(x.r)}</span></td><td>${pc(x.nt>0?x.ct/x.nt:null)}</td><td><span class="tx ${col}">${pc(r)}</span></td><td>${i?'<span class="tx bad">'+pc((r||0)-top)+'</span>':'-'}</td></tr>`});
    const nt=S2.reduce((n,x)=>n+x.nt,0),ct=S2.reduce((n,x)=>n+x.ct,0);
    return h+`<tr class="tot"><td></td><td></td><td>TOTAL ${label}</td><td></td><td>${nt}</td><td>${ct}</td><td>${rp(tot.a)}</td><td><span class="tx ok">${rp(tot.r)}</span></td><td>${pc(nt>0?ct/nt:null)}</td><td><span class="tx ok">${pc(rate(tot))}</span></td><td>-</td></tr>`};
  const ttl=`Team weekly performance ${S.ts} s/d ${S.te}`;let plain='',tables='';
  const flush=()=>{if(plain){tables+=tbl(ttl,plain);plain=''}};
  BUCKETS.filter(b=>by[b]).forEach(b=>{const L=by[b],types=[...new Set(L.map(x=>ctOf(x.g)))];
    if(!types.some(Boolean)){plain+=grp(L,b,'BUCKET '+b);return}
    flush();
    ['FL','FRL','RL',''].filter(t=>types.includes(t)).forEach(t=>{const sub=L.filter(x=>ctOf(x.g)===t);tables+=tbl(`${ttl} · ${b} · ${t?CTL[t]:'Lainnya'}`,grp(sub,b,b+(t?' '+t:'')))});
    if(types.filter(Boolean).length>1)tables+=tbl(`Total bucket ${b} (semua call type)`,grp(L,b,'BUCKET '+b,true))});
  flush();
  if(!tables)tables=tbl(ttl,'<tr><td colspan="11" class="mut">Tidak ada data untuk periode ini.</td></tr>');
  const T={};rows.forEach(r=>{if(!r.group)return;const o=T[r.group]=T[r.group]||{},x=o[r.date]=o[r.date]||{a:0,r:0};x.a+=+r.assign||0;x.r+=+r.repay||0});
  const hasD=new Set(rows.map(r=>r.date)),dates=[];for(let d=ts(S.ts),e=ts(S.te),i=0;d<=e&&i<400;d++,i++){const x=dstr(d);if(hasD.has(x))dates.push(x)}
  const pal=['#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#6366f1'],ds=[];let cards='';
  Object.keys(T).sort().forEach((g,i)=>{const c=pal[i%pal.length];let n=0,f=null,l=null;
    const data=dates.map(d=>{const x=T[g][d];if(!x||x.a<=0)return null;const v=x.r/x.a;n++;if(f==null)f=v;l=v;return +(v*100).toFixed(2)});
    ds.push({label:g,data,borderColor:c,backgroundColor:c,borderWidth:2.5,tension:.35,pointRadius:4,spanGaps:true});
    const df=f!=null?(l-f)*100:0,up=df>=0;
    cards+=`<div class="tc"><b>${esc(g)}</b><div class="mut">Data aktif: ${n} hari</div><div class="row" style="justify-content:space-between;margin:10px 0 0"><span class="pill ${up?'ok':'bad'}">${up?'&#x2197; Naik (+':'&#x2198; Turun ('}${df.toFixed(2)}%)</span><b style="font-size:12px">Rate Akhir: ${l!=null?pc(l):'-'}</b></div></div>`});
  const t=(TARGETS[S.month]||{})[S.bucket];if(t&&t[0]==='p')ds.push({label:trS('Target'),data:dates.map(()=>t[1]*100),borderColor:css('--bad'),borderDash:[6,5],pointRadius:0,borderWidth:2});
  const lbl=S.bucket==='all'?'All':S.bucket;
  $('view').innerHTML=`<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0;text-transform:uppercase">Filter team performance</h2><button class="chip" data-onclick="8">&#x26F6; Fullscreen</button></div>
  <div class="mut">Pilih Bucket (Reminder 2 s/d Collection 7)</div><div class="row" style="margin:6px 0 14px">${['all',...activeB()].map(x=>`<button class="chip ${x===S.bucket?'on cy':''}" data-onclick="9" data-h9a0="${x}">${x==='all'?'All':x}</button>`).join('')}</div>
  <div class="g2"><div><div class="mut">Mulai Tanggal</div><input type="date" id="tp-s" value="${S.ts}"></div><div><div class="mut">Sampai Tanggal</div><input type="date" id="tp-e" value="${S.te}"></div></div>
  <div class="row" style="justify-content:flex-end;margin:12px 0 0"><button class="chip on cy" data-onclick="10">Terapkan Filter</button></div></div>
  ${tables}
  <div class="card"><h2 style="text-transform:uppercase">Grafik progress &amp; comparison rate masing-masing team</h2><div class="cv" style="height:450px"><canvas id="cTeam"></canvas></div></div>
  <div class="card"><h2 style="text-transform:uppercase">Analisis trajektori / progress team (${lbl})</h2><div class="tcards">${cards||'<span class="mut">Tidak ada data.</span>'}</div></div>`;
  mkChart('cTeam',{type:'line',data:{labels:dates.map(d=>d.slice(5)),datasets:ds},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
    scales:{y:{beginAtZero:true,ticks:{callback:v=>v+'%'},grid:{color:css('--line')}},x:{grid:{display:false}}},plugins:{legend:{position:'top',labels:{boxWidth:10,usePointStyle:true,font:{size:11}}},tooltip:{callbacks:{label:c=>c.dataset.label+': '+(c.parsed.y==null?'-':c.parsed.y+'%')}}}}});
}

const CTL={FL:'FL · First Loan',FRL:'FRL · FL + RL',RL:'RL · Reloan'},CTORD=['FL','FRL','RL',''],ctOf=g=>(String(g).match(/\((FL|FRL|RL)\)$/)||[])[1]||'';
/* ===== AGENT MATRIX ===== */
function prodHtml(){
  const b=S.mb,rows=RAW.filter(r=>inA(r)&&r.bucket===b),r0=S.team==='all'?rows:rows.filter(r=>r.group===S.team),ty=CTORD.filter(k=>r0.some(r=>ctOf(r.group)===k));
  return ty.some(Boolean)?ty.map(k=>prodOne(r0.filter(r=>ctOf(r.group)===k),k?' · '+CTL[k]:' · Lainnya',k)).join(''):prodOne(r0,'','');
}
function prodOne(rs,sfx,ck){
  const b=S.mb;
  const days=[...new Set(rs.map(r=>r.date))].sort();
  const ag={};rs.forEach(r=>{const a=ag[r.agent]=ag[r.agent]||{n:r.agent,d:{}},k=r.date,x=a.d[k]=a.d[k]||{c:0,k:0,h:0,n:0};x.c+=+r.totalCall||0;x.k+=+r.connectedCall||0;x.h+=+r.handleTimes||0;x.n++});
  const agg=o=>Object.values(o).reduce((t,x)=>({c:t.c+x.c,k:t.k+x.k,h:t.h+x.h,n:t.n+x.n}),{c:0,k:0,h:0,n:0});
  const list=Object.values(ag).map(a=>({...a,tot:agg(a.d)})).sort((x,y)=>String(x.n).localeCompare(String(y.n)));
  const all={};list.forEach(a=>Object.entries(a.d).forEach(([d,x])=>{const y=all[d]=all[d]||{c:0,k:0,h:0,n:0};y.c+=x.c;y.k+=x.k;y.h+=x.h;y.n+=x.n}));
  const rel=vals=>{const v=vals.filter(x=>x!=null),mn=Math.min(...v),mx=Math.max(...v);return x=>x==null?'':x>=mn+(mx-mn)*.65?'ok':x<=mn+(mx-mn)*.35?'bad':'warn'};
  const MS=[['ht','Handle Times'],['call','Total Call'],['ans','Answer Rate']];
  const val=(m,x)=>!x?null:m==='ans'?(x.c>0?x.k/x.c:null):m==='ht'?(x.n&&x.h>0?x.h/x.n:null):(x.c>0?x.c:null);
  const fmt=(m,v)=>v==null?'-':m==='ans'?pc(v):m==='ht'?Math.round(v):Math.round(v).toLocaleString('id-ID');
  const RD={},RS={};MS.forEach(([m])=>{RD[m]={};days.forEach(d=>RD[m][d]=rel(list.map(a=>val(m,a.d[d]))));RS[m]=rel(list.map(a=>val(m,a.tot)))});
  const td=(i,inner,mut,ex)=>`<td class="${i?'':'gl'}${mut?' mut':''}${ex?' '+ex:''}">${inner}</td>`;
  const grp=(x,cl,st)=>MS.map(([m],i)=>{const v=val(m,x);return td(i,v==null?'-':cl?`<span class="pill mp ${cl(m,v)}">${fmt(m,v)}</span>`:fmt(m,v),v==null,st?'b'+(i+1):'')}).join('');
  let t=`<div class="card"><h2 style="text-transform:uppercase">Produktivitas harian - per agent${sfx?' · '+b+sfx:''} (${days.length} hari data)</h2>
  <p class="mut">Handle times = rata-rata per hari, dalam detik. Total call = jumlah panggilan. Answer rate = connected call / total call. Warna relatif per hari: hijau tinggi, kuning menengah, merah rendah.</p>
  <div class="tw pg"><table><thead><tr><th class="s1" rowspan="2">No</th><th class="s2" rowspan="2">Agent Name (${b})</th><th class="gl bh" colspan="3">Bulan</th>${days.map(d=>`<th class="gl" colspan="3">${d.slice(5,7)}/${d.slice(8)}</th>`).join('')}</tr>
  <tr>${[0,...days].map((_,g)=>MS.map(([,l],i)=>`<th class="${i?'':'gl'}${g?'':' b'+(i+1)}">${l}</th>`).join('')).join('')}</tr></thead><tbody>
  <tr class="tot"><td class="s1">TOTAL</td><td class="s2">PRODUKTIVITAS TEAM (${S.team==='all'?'SEMUA'+(ck?' '+ck:''):esc(S.team)})</td>${MS.map(([m],i)=>td(i,`<span class="tb">${fmt(m,val(m,agg(all)))}</span>`,false,'b'+(i+1))).join('')}${days.map(d=>grp(all[d])).join('')}</tr>`;
  list.forEach((a,k)=>{t+=`<tr><td class="s1 mut">${k+1}</td><td class="s2">${esc(a.n)}</td>${grp(a.tot,(m,v)=>RS[m](v),1)}${days.map(d=>grp(a.d[d],(m,v)=>RD[m][d](v)||'warn')).join('')}</tr>`});
  return t+(list.length?'':`<tr><td colspan="${3*days.length+5}" class="mut">Belum ada data untuk bucket ini.</td></tr>`)+`</tbody></table></div></div>`;
}
function fs(){const e=$('view');document.fullscreenElement?document.exitFullscreen():e.requestFullscreen&&e.requestFullscreen()}
const inA=r=>r.date>=S.as&&r.date<=S.ae;
function vMatrix(){
  const md=RAW.filter(inM).map(r=>r.date).sort();if(S.apm!==S.month){S.as=S.month+'-01';S.ae=md.length?md[md.length-1]:S.month+'-'+String(daysIn(S.month)).padStart(2,'0');S.apm=S.month}
  const b=S.mb,rows=RAW.filter(r=>inA(r)&&r.bucket===b),n=daysIn(S.month),t=(TARGETS[S.month]||{})[b],mm=S.month.slice(5,7),pad=d=>String(d).padStart(2,'0');
  const teams=[...new Set(rows.map(r=>r.group))].sort();if(S.team!=='all'&&!teams.includes(S.team))S.team='all';const rs=S.team==='all'?rows:rows.filter(r=>r.group===S.team);
  const ag={};rs.forEach(r=>{const a=ag[r.agent]=ag[r.agent]||{n:r.agent,g:r.group,m:r.manager||'-',d:{}},k=r.date,x=a.d[k]=a.d[k]||{a:0,r:0};x.a+=+r.assign||0;x.r+=+r.repay||0});
  const SO=S.msort||'name',sv=a=>t&&t[0]==='a'?a.tot.r:(rate(a.tot)==null?-1:rate(a.tot)),list=Object.values(ag).map(a=>({...a,tot:sumAR(a.d)})).sort((x,y)=>SO==='desc'?sv(y)-sv(x):SO==='asc'?sv(x)-sv(y):String(x.n).localeCompare(String(y.n))),days=[...new Set(rs.map(r=>r.date))].sort();
  const ty=CTORD.filter(k=>list.some(a=>ctOf(a.g)===k)),parts=ty.some(Boolean)?ty.map(k=>[k,list.filter(a=>ctOf(a.g)===k)]):[['',list]];
  let h=`${S.from==='team'?'<div class="row"><button class="chip" data-onclick="11">&#8592; Kembali ke Team</button><b>'+esc(S.team)+'</b></div>':''}<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2 style="margin:0;text-transform:uppercase">Filter matrix agent &amp; tanggal</h2><button class="chip" data-onclick="12">&#x26F6; Fullscreen</button></div>
  <div class="mxf"><div><div class="mut">Pilih Bucket (Wajib)</div><div class="row" style="margin:6px 0 0">${activeB().map(x=>`<button class="chip ${x===b?'on am':''}" data-onclick="13" data-h13a0="${x}">${x}</button>`).join('')}<span class="vl"></span><span class="mut">Team:</span>
  <select data-onchange="14" aria-label="Team"><option value="all">Semua Team</option>${teams.map(x=>`<option ${x===S.team?'selected':''}>${esc(x)}</option>`).join('')}</select></div></div>
  <div><div class="g2"><div><div class="mut">Mulai Tanggal</div><input type="date" id="ag-s" value="${S.as}"></div><div><div class="mut">Sampai Tanggal</div><input type="date" id="ag-e" value="${S.ae}"></div></div><div class="row" style="justify-content:flex-end;margin:10px 0 0"><button class="chip on" data-onclick="15">Terapkan Filter</button></div></div></div></div>`;
  const mk=(ck,LL)=>{
  const th={};days.forEach(d=>{const v=LL.map(a=>a.d[d]).filter(x=>x&&x.a>0).map(x=>x.r/x.a);th[d]=v.length?{lo:Math.min(...v),hi:Math.max(...v)}:null});
  const cls=(v,d)=>{if(t&&t[0]==='p'){const q=v/t[1];return q>=1?'ok':q>=.9?'warn':'bad'}const k=th[d];if(!k)return 'warn';const hi=k.lo+(k.hi-k.lo)*.65,lo=k.lo+(k.hi-k.lo)*.35;return v>=hi?'ok':v<=lo?'bad':'warn'};
  const bcls=r=>t&&t[0]==='p'?(r/t[1]>=1?'ok':r/t[1]>=.9?'warn':'bad'):(r>=.35?'ok':r>=.2?'warn':'bad');
  const cell=(x,d)=>!x||x.a<=0?'<td class="mut">-</td>':`<td><span class="pill mp ${cls(x.r/x.a,d)}">${pc(x.r/x.a)}</span></td>`;
  const nom=t&&t[0]==='a',all={};LL.forEach(a=>Object.entries(a.d).forEach(([d,x])=>{const y=all[d]=all[d]||{a:0,r:0};y.a+=x.a;y.r+=x.r}));
  const ms=months().map(m=>`<option value="${m}" ${m===S.month?'selected':''}>${mName(m)}</option>`).join('');
  let h=`<div class="card"><h2 style="text-transform:uppercase">Rate harian - per agent${ck?' · '+b+' · '+CTL[ck]:''} (${days.length} hari data)</h2>
  <p class="mut">${t&&t[0]==='p'?'Warna sel mengikuti target '+b+' ('+pc(t[1],1)+'): hijau capai, kuning 90-99%, merah di bawah 90%.':nom?'Target '+b+' nominal per agent ('+rp(t[1])+'/bulan), status ada di kolom Repay Bulan. Warna sel relatif per hari.':'Belum ada target '+b+'. Warna sel relatif per hari: hijau tinggi, merah rendah.'}</p>
  <div class="tw mx"><table><thead><tr><th>No</th><th>Agent Name (${b})</th><th>Team</th><th>Manager</th><th><span class="sorth">${nom?'Repay Bulan':'Repay Rate'}<button class="sortb ${SO!=='name'?'on':''}" data-onclick="16" title="${SO==='desc'?'Tertinggi ke terendah':SO==='asc'?'Terendah ke tertinggi':'Urut nama A-Z'}" aria-label="Urutkan repay rate">${SO==='desc'?'&#9660;':SO==='asc'?'&#9650;':'&#8693;'}</button></span></th>${days.map(d=>`<th>${d.slice(5,7)}/${d.slice(8)}</th>`).join('')}</tr></thead><tbody>
  <tr class="tot"><td>TOTAL</td><td>RATE HARIAN TEAM</td><td>${S.team==='all'?'Semua'+(ck?' '+ck:''):esc(S.team)}</td><td></td><td><span class="tb">${pc(rate(sumAR(all)))}</span></td>${days.map(d=>`<td>${all[d]&&all[d].a>0?pc(all[d].r/all[d].a):'-'}</td>`).join('')}</tr>`;
  LL.forEach((a,i)=>{const r=rate(a.tot),q=nom?a.tot.r/t[1]:r,c=r==null?'neu':nom?(q>=1?'ok':q>=.9?'warn':'bad'):bcls(r);
    h+=`<tr><td class="mut">${i+1}</td><td>${AGW.has(b+'|'+a.n)?`<span class="warnm" title="${AL.days}+">&#9888;</span> `:''}${esc(a.n)}</td><td class="mut" title="${esc(a.g)}">${esc(a.g)}</td><td class="mut">${esc(a.m)}</td><td><span class="pill mp ${c}">${nom?rp(a.tot.r)+' ('+Math.round(q*100)+'%)':pc(r)}</span></td>${days.map(d=>cell(a.d[d],d)).join('')}</tr>`});
    return h+(LL.length?'':`<tr><td colspan="${days.length+5}" class="mut">Belum ada data untuk bucket ini.</td></tr>`)+`</tbody></table></div></div>`};
  $('view').innerHTML=h+parts.map(([k,L])=>mk(k,L)).join('')+prodHtml();
}

/* ===== LEADERBOARD ===== */
function vLb(){
  const team=S.view==='team',today=todayWIB(),cur=S.month===today.slice(0,7),bs=S.bucket==='all'?BUCKETS:[S.bucket];
  const mgr={};RAW.forEach(r=>{if(r.manager&&r.manager!=='-')mgr[r.group]=r.manager});
  const teams=[...new Set(RAW.filter(r=>inM(r)&&(S.bucket==='all'||r.bucket===S.bucket)).map(r=>r.group))].filter(Boolean).sort();
  if(!team&&S.team!=='all'&&!teams.includes(S.team))S.team='all';
  const hr=cur?(LIVE.find(r=>r.hour&&r.hour!=='-')||{}).hour:null,upd=hr?`${+today.slice(8)} ${MN[+today.slice(5,7)-1].toUpperCase()} ${String(hr).split(' ').pop()}`:'-';
  let body='',body2='',parts=[];
  const Z=()=>({a:0,r:0,nt:0,ct:0,c:0,k:0,h:0,hn:0,pt:0,pr:0});
  bs.forEach(b=>{const M={},add=(r,k)=>{if(r.bucket!==b||(!team&&S.team!=='all'&&r.group!==S.team))return;const e=team?r.group:r.agent;if(!e||e==='-')return;
      const x=M[e]=M[e]||{n:e,par:team?(mgr[r.group]||r.manager||'-'):r.group,m:Z(),t:Z()};const y=x[k];y.a+=+r.assign||0;y.r+=+r.repay||0;y.nt+=+r.newTicket||0;y.ct+=+r.completedTicket||0;y.c+=+r.totalCall||0;y.k+=+r.connectedCall||0;if(+r.handleTimes){y.h+=+r.handleTimes;y.hn++}y.pt+=+r.ptp||0;y.pr+=+r.ptpRepay||0};
    RAW.filter(r=>inM(r)&&(!cur||r.date<today)).forEach(r=>add(r,'m'));if(cur)LIVE.forEach(r=>add(r,'t'));
    const L=Object.values(M).filter(x=>x.m.a+x.t.a>0).map(x=>({...x,p:Object.fromEntries(Object.keys(x.m).map(k=>[k,x.m[k]+x.t[k]]))}));if(!L.length)return;
    const ty=CTORD.filter(k=>L.some(x=>ctOf(team?x.n:x.par)===k)),spl=ty.some(Boolean),flush=()=>{if(body)parts.push({t:'',b1:body,b2:body2});body='';body2=''};
    if(spl)flush();
    (spl?ty:['*']).forEach(tk=>{const L2=spl?L.filter(x=>ctOf(team?x.n:x.par)===tk):L;
    const rk=(f,key)=>[...L2].sort((x,y)=>(rate(f(y))||0)-(rate(f(x))||0)).forEach((x,i)=>x[key]=i+1);
    rk(x=>x.t,'rt');rk(x=>x.m,'rm');rk(x=>x.p,'rp');
    const P=[...L2].sort((x,y)=>x.rp-y.rp),top=rate(P[0].p)||0,N=L2.length;
    const nf=v=>v?Math.round(v).toLocaleString('id-ID'):'<span class="mut">-</span>',pd=o=>`<td class="bl">${nf(o.c)}</td><td>${o.c?pc(o.k/o.c):'<span class="mut">-</span>'}</td><td>${o.hn?nf(o.h/o.hn):'<span class="mut">-</span>'}</td><td><b>${nf(o.pt)}</b></td><td>${o.pt?pc(o.pr/o.pt):'<span class="mut">-</span>'}</td>`,cr=o=>o.nt>0?pc(o.ct/o.nt):'<span class="mut">-</span>',bd=(rank,v)=>`<span class="lbp ${rank<=2?'g':rank===N&&N>2?'r':'a'}">${pc(v||0)}</span>`;
    const lab=spl?b+' · '+(tk?CTL[tk]:'Lainnya'):b;body+=`<tr class="grp"><td colspan="14">${lab} <span class="mut">(${N} ${team?'TEAMS':'AGENTS'})</span></td></tr>`;body2+=`<tr class="grp"><td colspan="18">${lab} <span class="mut">(${N} ${team?'TEAMS':'AGENTS'})</span></td></tr>`;
    P.forEach(x=>{body+=`<tr class="lbr${!team&&x.rp<=3?' t'+x.rp:''}"><td class="mut">${!team&&x.rp===1?'&#x1F451;':'#'+x.rp}</td><td>${team?`<a class="lnk" href="#" data-b="${b}" data-g="${esc(x.n)}" data-onclick="17"><b>${esc(x.n)}</b></a>`:`<b>${esc(x.n)}</b>`}</td><td class="mut">${esc(x.par)}</td>
      <td>${x.t.a>0?bd(x.rt,rate(x.t)):'<span class="mut">-</span>'}</td><td>${rp(x.t.a)}</td><td>${cr(x.t)}</td><td>${x.t.a>0?'#'+x.rt:'-'}</td>
      <td class="bl">${cr(x.m)}</td><td>${x.m.a>0?bd(x.rm,rate(x.m)):'<span class="mut">-</span>'}</td><td>${x.m.a>0?'#'+x.rm:'-'}</td>
      <td class="bl">${cr(x.p)}</td><td>${bd(x.rp,rate(x.p))}</td><td>#${x.rp}</td><td>${x.rp===1?'<span class="up">tetap</span>':'<span class="dn">-'+rp(Math.max(0,top*x.p.a-x.p.r))+'</span>'}</td></tr>`;
      body2+=`<tr class="lbr"><td class="mut">#${x.rp}</td><td><b>${esc(x.n)}</b></td><td class="mut">${esc(x.par)}</td>${[x.t,x.m,x.p].map(o=>pd(o)).join('')}</tr>`});
    if(spl)flush()})});
  if(body)parts.push({t:'',b1:body,b2:body2});
  const tab1=(parts.length?parts:[{t:'',b1:'<tr><td colspan="14" class="mut">Belum ada data.</td></tr>',b2:'<tr><td colspan="18" class="mut">Belum ada data.</td></tr>'}]).map(p=>{const bd1=p.b1;return `<div class="tw lbt"><table><thead><tr class="gh"><th colspan="3"></th><th colspan="4">Today</th><th colspan="3" class="bl">Monthly</th><th colspan="4" class="bl">Proyeksi</th></tr>
  <tr><th>Rank</th><th>${team?'TL':'Agent'}</th><th>${team?'Manager':'Team'}</th><th>Repay rate</th><th>New assign</th><th>Complete rate</th><th>Rank</th><th class="bl">Complete rate</th><th>Repay rate</th><th>Rank</th><th class="bl">Complete rate</th><th>Repay rate</th><th>Rank</th><th>Gap</th></tr></thead>
  <tbody>${bd1}</tbody></table></div>`}).join('');
  const tab2=(parts.length?parts:[{t:'',b1:'',b2:'<tr><td colspan="18" class="mut">Belum ada data.</td></tr>'}]).map(p=>{const bd2=p.b2;return `<div class="tw lbt"><table><thead><tr class="gh"><th colspan="3"></th><th colspan="5" class="bl">Today</th><th colspan="5" class="bl">Monthly</th><th colspan="5" class="bl">Proyeksi</th></tr>
  <tr><th>Rank</th><th>${team?'TL':'Agent'}</th><th>${team?'Manager':'Team'}</th>${[0,1,2].map(()=>'<th class="bl">Total call</th><th>Answer rate</th><th>Handle time</th><th>PTP</th><th>PTP rate</th>').join('')}</tr></thead>
  <tbody>${bd2}</tbody></table></div>`}).join('');
  $('view').innerHTML=`<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><h2 style="margin:0">&#x26A1; Real-time leaderboard <span class="upd">PERFORMANCE UPDATE: ${upd}</span></h2><div class="mut">Live Data Update (Bulan: ${mName(S.month)})</div></div><button class="chip" data-onclick="18">&#x26F6; Fullscreen</button></div>
  <div class="row" style="justify-content:space-between;align-items:flex-end;margin:14px 0 12px"><div class="row" style="align-items:flex-end;margin:0;gap:16px"><div><div class="mut">Pilih Bucket (Reminder 2 s/d Collection 7)</div><div class="row" style="margin:6px 0 0">${['all',...activeB()].map(x=>`<button class="chip ${x===S.bucket?'on rs':''}" data-onclick="19" data-h19a0="${x}">${x==='all'?'All':x}</button>`).join('')}</div></div>
  ${team?'':`<div><div class="mut">Filter Team (Agent View)</div><select style="margin-top:6px" data-onchange="20" aria-label="Team"><option value="all">Semua Team</option>${teams.map(x=>`<option ${x===S.team?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`}</div>
  <nav class="seg"><button class="${team?'on rs':''}" data-onclick="21">TEAM VIEW</button><button class="${team?'':'on rs'}" data-onclick="22">AGENT VIEW</button></nav></div>
  ${cur?'':'<p class="mut">Bulan lampau: kolom Today kosong dan Monthly berisi sebulan penuh.</p>'}
${tab1}
  <p class="mut">Monthly = sampai kemarin. Proyeksi = monthly + today (repay dan assign dijumlahkan). Gap = tambahan repay agar rate proyeksi menyamai #1.</p></div>
  <div class="card"><h2 style="margin:0 0 4px">Productivity &amp; PTP</h2><div class="mut" style="margin-bottom:12px">Urutan dan rank mengikuti leaderboard di atas.</div>
${tab2}
  <p class="mut">Answer rate = connected call / total call. Handle time = rata-rata per agent per hari. PTP rate = PTP repay / PTP. Proyeksi = monthly + today.</p></div>`;
}

/* ===== ANALISIS ===== */
const ts=d=>Date.parse(d+'T00:00:00Z')/864e5,dstr=x=>new Date(x*864e5).toISOString().slice(0,10);
const fmtD=d=>{const x=new Date(d+'T00:00:00Z');return LANG==='zh'?MN[x.getUTCMonth()]+x.getUTCDate()+'日':x.getUTCDate()+' '+MN[x.getUTCMonth()].slice(0,3)};
const sg=v=>(v>=0?'+':'')+v.toFixed(2);
const mt=rs=>rs.reduce((o,r)=>(o.a+=+r.assign||0,o.r+=+r.repay||0,o.c+=+r.totalCall||0,o.k+=+r.connectedCall||0,o.nt+=+r.newTicket||0,o.h+=+r.handleTimes||0,o.n++,o),{a:0,r:0,c:0,k:0,nt:0,h:0,n:0});
function decomp(cur,prev,kf){
  const M={},add=(rs,i)=>rs.forEach(r=>{const k=kf(r);if(!k||k==='-')return;const x=M[k]=M[k]||{k,a:[0,0],r:[0,0]};x.a[i]+=+r.assign||0;x.r[i]+=+r.repay||0});
  add(prev,0);add(cur,1);const V=Object.values(M),A0=V.reduce((n,x)=>n+x.a[0],0)||1,A1=V.reduce((n,x)=>n+x.a[1],0)||1,R0=V.reduce((n,x)=>n+x.r[0],0)/A0;
  return V.map(x=>{const r0=x.a[0]>0?x.r[0]/x.a[0]:0,r1=x.a[1]>0?x.r[1]/x.a[1]:0,w0=x.a[0]/A0,w1=x.a[1]/A1;
    return{k:x.k,r0,r1,has0:x.a[0]>0,has1:x.a[1]>0,perf:w0*(r1-r0)*100,mix:(w1-w0)*(r1-R0)*100,tot:(w0*(r1-r0)+(w1-w0)*(r1-R0))*100}});
}
function dtable(t,D){
  const dn=D.filter(x=>x.tot<-.005).sort((a,b)=>a.tot-b.tot).slice(0,5),up=D.filter(x=>x.tot>.005).sort((a,b)=>b.tot-a.tot).slice(0,5);
  const row=x=>`<tr><td>${esc(x.k)}</td><td>${x.has0?pc(x.r0):'-'}</td><td>${x.has1?pc(x.r1):'-'}</td><td>${sg(x.perf)}</td><td>${sg(x.mix)}</td><td><span class="pill ${x.tot<0?'bad':'ok'}">${sg(x.tot)}</span></td></tr>`;
  return `<div class="card"><h2>${t}</h2><div class="tw"><table><thead><tr><th>Nama</th><th>Rate sebelum</th><th>Rate sekarang</th><th>Efek rate</th><th>Efek porsi assign</th><th>Kontribusi total</th></tr></thead><tbody>`+
   (dn.length?`<tr class="grp"><td colspan="6">Menarik rate turun</td></tr>`+dn.map(row).join(''):'')+(up.length?`<tr class="grp"><td colspan="6">Mendorong rate naik</td></tr>`+up.map(row).join(''):'')+
   (dn.length||up.length?'':'<tr><td colspan="6" class="mut">Tidak ada perubahan berarti.</td></tr>')+`</tbody></table></div></div>`;
}
let ANA=[];
const rpS=v=>v==null?'-':Math.abs(v)>=1e9?'Rp '+(v/1e9).toFixed(2)+' M':Math.abs(v)>=1e6?'Rp '+(v/1e6).toFixed(1)+' jt':rp(v);
function spark(vals,col){const v=vals.map((x,i)=>[i,x]).filter(x=>x[1]!=null);if(v.length<2)return '';const ys=v.map(x=>x[1]),mn=Math.min(...ys),mx=Math.max(...ys),W=140,H=34,n=vals.length-1||1;
  const pt=v.map(([i,x])=>[(i/n*W).toFixed(1),(H-4-(mx>mn?(x-mn)/(mx-mn):.5)*(H-8)).toFixed(1)]),l=pt[pt.length-1];
  return `<svg width="140" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" points="${pt.map(q=>q.join(',')).join(' ')}"/><circle cx="${l[0]}" cy="${l[1]}" r="3" fill="${col}"/></svg>`}
function anaDet(x){const e=$('ana-det');if(!e)return;if(!x){e.innerHTML='<span class="mut">Tidak ada perubahan berarti.</span>';return}
  const dom=Math.abs(x.perf)>=Math.abs(x.mix);
  e.innerHTML=`<b style="font-size:16px">${esc(x.k)}</b><div class="mut" style="margin:4px 0 10px">${x.tot<0?'Menarik rate total turun':'Mendorong rate total naik'} ${sg(x.tot)} poin</div>
  <div class="kv"><span class="mut">Rate sebelum</span><b>${x.has0?pc(x.r0):'-'}</b></div><div class="kv"><span class="mut">Rate sekarang</span><b>${x.has1?pc(x.r1):'-'}</b></div>
  <div class="kv"><span class="mut">Efek rate sendiri</span><b class="${x.perf<0?'dn':'up'}">${sg(x.perf)} poin</b></div><div class="kv"><span class="mut">Efek porsi assign</span><b class="${x.mix<0?'dn':'up'}">${sg(x.mix)} poin</b></div>
  <p style="margin:12px 0 0;font-size:13px"><b>Penyebab utama:</b> ${dom?(x.perf<0?'rate-nya sendiri turun.':'rate-nya sendiri naik.'):(x.mix<0?'perubahan porsi assign-nya menekan rate total.':'perubahan porsi assign-nya mengangkat rate total.')}</p>`}
/* Minggu kerja: Senin s/d Sabtu, dipotong di batas bulan. Minggu (hari) tidak masuk. */
function weeksOf(m){const n=daysIn(m),W=[];let s=1;while(s<=n){const dw=new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7)-1,s)).getUTCDay();if(dw===0){s++;continue}
  const e=Math.min(n,s+(6-dw));const p=d=>m+'-'+String(d).padStart(2,'0');W.push({s:p(s),e:p(e),a:s,b:e});s=e+2}return W}
function wLabel(w,i){const mo=MN[+w.s.slice(5,7)-1].slice(0,3);return 'W'+(i+1)+' ('+w.a+(w.a!==w.b?'-'+w.b:'')+' '+mo+')'}
function vAna(){
  const f=r=>S.bucket==='all'||r.bucket===S.bucket,all=RAW.filter(f),mon=all.filter(inM),dates=[...new Set(mon.map(r=>r.date))].sort();
  const K=S.akpi||'rate',D=S.adim||'team',bn=S.bucket==='all'?'semua bucket':S.bucket;
  let h=`<div class="row">${chips(activeB(),S.bucket,'setB',true)}<span class="sp"></span><nav class="seg"><button class="${S.pm==='d'?'on':''}" data-onclick="23">Harian</button><button class="${S.pm==='w'?'on':''}" data-onclick="24">Mingguan</button></nav></div>`+(S.pm==='w'?`<div class="row"><span class="mut">Minggu (Senin-Sabtu):</span>${weeksOf(S.month).map((w,i)=>`<button class="chip ${i===S.wk?'on':''}" data-onclick="25" data-h25a0="${i}">${wLabel(w,i)}</button>`).join('')}</div>`:'');
  if(!dates.length){$('view').innerHTML=h+'<div class="card mut">Belum ada data di bulan ini untuk pilihan ini.</div>';return}
  const last=dates[dates.length-1],L=ts(last);let cur,prev,cl,pl,cd,pd;
  if(S.pm==='d'){const q=[...new Set(all.map(r=>r.date))].sort().filter(d=>d<last).pop();cur=all.filter(r=>r.date===last);prev=q?all.filter(r=>r.date===q):[];cl=fmtD(last);pl=q?fmtD(q):'-';cd=new Set([last]);pd=new Set(q?[q]:[])}
  else{const WK=weeksOf(S.month),li=WK.map((w,i)=>w.s<=last?i:-1).filter(i=>i>=0).pop();if(S.wk==null||S.wkm!==S.month||S.wk>=WK.length){S.wk=li==null?0:li;S.wkm=S.month}const w=WK[S.wk];let pw;if(S.wk>0)pw=WK[S.wk-1];else{const PW=weeksOf(prevM(S.month));pw=PW[PW.length-1]}
    const inw=(r,x)=>r.date>=x.s&&r.date<=x.e&&new Date(r.date+'T00:00:00Z').getUTCDay()!==0;cur=all.filter(r=>inw(r,w));prev=pw?all.filter(r=>inw(r,pw)):[];cl=fmtD(w.s)+(w.s!==w.e?' - '+fmtD(w.e):'');pl=pw?fmtD(pw.s)+(pw.s!==pw.e?' - '+fmtD(pw.e):''):'-';cd=new Set(cur.map(r=>r.date));pd=new Set(prev.map(r=>r.date))}
  const c=mt(cur),p=mt(prev),hp=prev.length>0,ar=x=>x.c>0?x.k/x.c:null,ud=v=>v>=0?'naik':'turun',nf=v=>Math.abs(v).toFixed(1);
  const KP={rate:['Repay rate',x=>rate(x),v=>pc(v),1],assign:['New assign',x=>x.a||null,rpS,0],repay:['Repay',x=>x.r||null,rpS,0],call:['Total call',x=>x.c||null,v=>Math.round(v).toLocaleString('id-ID'),0],ans:['Answer rate',ar,v=>pc(v),1],ht:['Handle time',x=>x.n&&x.h?x.h/x.n:null,v=>Math.round(v).toLocaleString('id-ID'),0]};
  const byD={};mon.forEach(r=>(byD[r.date]=byD[r.date]||[]).push(r));const dm={};dates.forEach(d=>dm[d]=mt(byD[d]));
  const delta=(k)=>{const g=KP[k][1],x=g(c),y=g(p);if(x==null||y==null)return null;return KP[k][3]?(x-y)*100:(y?(x-y)/y*100:null)};
  const cr=rate(c),pr=rate(p),dr=hp&&cr!=null&&pr!=null?(cr-pr)*100:null,up=dr!=null&&dr>=0;
  const tg=S.bucket!=='all'?(TARGETS[S.month]||{})[S.bucket]:null,mr=rate(sum(mon));
  let tgH='';if(tg&&tg[0]==='p'&&mr!=null){const q=mr/tg[1],cc=q>=1?'ok':q>=.9?'warn':'bad';tgH=`<div class="mut" style="margin-top:12px">Bulan berjalan ${pc(mr)} dari target ${pc(tg[1],1)} <span class="pill ${cc}">${Math.round(q*100)}%</span></div><div class="pbar"><i style="width:${Math.min(q*100,100)}%;background:var(--${cc})"></i></div>`}
  h+=`<div class="card hero"><div><div class="mut">Repay rate ${bn} &middot; ${cl}</div><div class="big">${pc(cr)}</div></div>
   <div><div class="chg ${dr==null?'mut':up?'up':'dn'}">${dr==null?'Belum ada pembanding':(up?'&#9650; Naik ':'&#9660; Turun ')+Math.abs(dr).toFixed(2)+' poin'}</div><div class="mut">dibanding ${pl}${pr!=null?' ('+pc(pr)+')':''}</div>${tgH}</div></div>`;
  h+=`<div class="kgrid">${Object.entries(KP).map(([k,[l,g,fm,isP]])=>{const v=g(c),pv=g(p),dd=delta(k);
    return `<button class="kc ${K===k?'on':''}" data-onclick="26" data-h26a0="${k}" aria-pressed="${K===k}"><span class="mut">${l}</span><span class="v">${v==null?'-':fm(v)}</span><span>${hp?dBadge(dd,isP?' poin':'%'):''} <span class="mut">vs ${pv==null?'-':fm(pv)}</span></span>${spark(dates.map(d=>g(dm[d])),K===k?css('--acc'):css('--mut'))}</button>`}).join('')}</div>`;
  const ins=[];
  if(!hp)ins.push({t:'info',h:'Belum ada pembanding',b:'Butuh data '+(S.pm==='d'?'hari sebelumnya':'7 hari sebelumnya')+'.'});
  else{
    const why=x=>Math.abs(x.perf)>=Math.abs(x.mix)?`rate timnya sendiri ${x.perf<0?'turun':'naik'} dari ${pc(x.r0)} ke ${pc(x.r1)}`:'porsi assign-nya bergeser';
    if(dr!=null)ins.push({t:up?'up':'down',h:`Repay rate ${ud(dr)} ${Math.abs(dr).toFixed(2)} poin`,b:`${pc(pr)} (${pl}) ke ${pc(cr)} (${cl}).`});
    const T=decomp(cur,prev,r=>r.group),dn=T.filter(x=>x.tot<0).sort((a,b)=>a.tot-b.tot)[0],ux=T.filter(x=>x.tot>0).sort((a,b)=>b.tot-a.tot)[0];
    if(dn)ins.push({t:'down',h:'Penarik terbesar: '+esc(dn.k),b:`${sg(dn.tot)} poin, terutama karena ${why(dn)}.`});
    if(ux)ins.push({t:'up',h:'Pendorong terbesar: '+esc(ux.k),b:`${sg(ux.tot)} poin, terutama karena ${why(ux)}.`});
    const da=p.a>0?(c.a-p.a)/p.a*100:null,dc=p.c>0?(c.c-p.c)/p.c*100:null;
    if(da!=null&&dc!=null){const w=da>dc+5;ins.push({t:w?'warn':'info',h:'Volume kerja',b:`New assign ${ud(da)} ${nf(da)}%, total call ${ud(dc)} ${nf(dc)}%.`+(w?' Assign tumbuh lebih cepat dari call, beban per panggilan bertambah dan kemungkinan menekan repay rate.':'')})}
    const dar=ar(c)!=null&&ar(p)!=null?(ar(c)-ar(p))*100:null;
    if(dar!=null&&Math.abs(dar)>=1)ins.push({t:dar<0?'warn':'up',h:`Answer rate ${ud(dar)} ${nf(dar)} poin`,b:`${pc(ar(p))} ke ${pc(ar(c))}, nasabah ${dar<0?'lebih sulit':'lebih mudah'} dihubungi.`});
  }
  const IC={up:'&#9650;',down:'&#9660;',info:'i',warn:'!'};
  h+=`<div class="g2c"><div class="card"><h2>Tren harian: ${KP[K][0]}</h2><p class="mut">Klik kartu metrik di atas untuk mengganti grafik. <span style="color:var(--acc)">&#9679;</span> periode sekarang &nbsp;<span style="color:var(--warn)">&#9679;</span> pembanding</p><div class="cv" style="height:300px"><canvas id="cAna"></canvas></div></div>
  <div class="card"><h2>Sorotan</h2><div class="icards">${ins.map(x=>`<div class="ic ${x.t}"><i>${IC[x.t]}</i><div><b>${x.h}</b><div class="mut" style="font-size:13px;margin-top:2px">${x.b}</div></div></div>`).join('')}</div><p class="mut" style="margin-top:10px">Kalimat "kemungkinan" adalah dugaan yang perlu dikonfirmasi ke tim.</p></div></div>`;
  ANA=[];
  if(hp){const DC=decomp(cur,prev,D==='team'?r=>r.group:r=>r.agent).filter(x=>Math.abs(x.tot)>.005),neg=DC.filter(x=>x.tot<0).sort((a,b)=>a.tot-b.tot).slice(0,6),pos=DC.filter(x=>x.tot>0).sort((a,b)=>a.tot-b.tot).slice(-6);ANA=[...neg,...pos];
    h+=`<div class="g2c"><div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Penyebab perubahan repay rate</h2><nav class="seg"><button class="${D==='team'?'on':''}" data-onclick="27">Per team</button><button class="${D==='agent'?'on':''}" data-onclick="28">Per agent</button></nav></div>
    <p class="mut">Kontribusi tiap ${D==='team'?'team':'agent'} terhadap perubahan rate total (${sg(dr||0)} poin). Merah menarik turun, hijau mendorong naik. Klik batang untuk rinciannya.</p><div class="cv" style="height:${Math.max(220,ANA.length*34+40)}px"><canvas id="cCon"></canvas></div></div>
    <div class="card"><h2>Rincian</h2><div id="ana-det" class="det"></div></div></div>`}
  const W=weeksOf(S.month).map(w=>[w.a,w.b]),mo=RAW.filter(inM);
  h+=`<div class="card"><h2>Rate mingguan per bucket, ${mName(S.month)}</h2><p class="mut">Warna mengikuti target bucket bulan ini.</p><div class="tw"><table><thead><tr><th>Bucket</th>${W.map((w,i)=>`<th>M${i+1} (${w[0]}${w[0]!==w[1]?'-'+w[1]:''})</th>`).join('')}<th>Selisih minggu terakhir</th></tr></thead><tbody>`+
   BUCKETS.map(b=>{const br=mo.filter(r=>r.bucket===b);if(!br.length)return '';const cs=W.map(([a,e])=>sum(br.filter(r=>{const d=+r.date.slice(8);return d>=a&&d<=e&&new Date(r.date+'T00:00:00Z').getUTCDay()!==0}))),ok=cs.filter(o=>o.a>0),dl=ok.length>1?(rate(ok[ok.length-1])-rate(ok[ok.length-2]))*100:null;
    return `<tr><td><b>${b}</b></td>${cs.map(o=>o.a>0?`<td><span class="pill ${stat(b,o).c}">${pc(rate(o))}</span></td>`:'<td class="mut">-</td>').join('')}<td>${dBadge(dl,' poin')}</td></tr>`}).join('')+`</tbody></table></div></div>`;
  if(hp)h+=`<details class="more"><summary>Lihat tabel kontribusi lengkap (team dan agent)</summary>${dtable('Kontribusi per team',decomp(cur,prev,r=>r.group))}${dtable('Kontribusi per agent',decomp(cur,prev,r=>r.agent))}</details>`;
  $('view').innerHTML=h;
  const isP=KP[K][3],ser=dates.map(d=>{const v=KP[K][1](dm[d]);return v==null?null:isP?+(v*100).toFixed(2):Math.round(v)}),acc=css('--acc'),wr=css('--warn'),mu=css('--mut');
  const ds=[{label:trS(KP[K][0]),data:ser,borderColor:acc,borderWidth:2.5,tension:.3,spanGaps:true,pointBackgroundColor:dates.map(d=>cd.has(d)?acc:pd.has(d)?wr:mu),pointBorderColor:dates.map(d=>cd.has(d)?acc:pd.has(d)?wr:mu),pointRadius:dates.map(d=>cd.has(d)||pd.has(d)?6:3),pointHoverRadius:7}];
  if(K==='rate'&&tg&&tg[0]==='p')ds.push({label:trS('Target'),data:dates.map(()=>tg[1]*100),borderColor:css('--bad'),borderDash:[6,5],pointRadius:0,borderWidth:2});
  const yf=v=>isP?v+'%':(K==='assign'||K==='repay')?rpS(v):v.toLocaleString('id-ID'),tf=v=>v==null?'-':isP?v.toFixed(2)+'%':(K==='assign'||K==='repay')?rp(v):v.toLocaleString('id-ID');
  mkChart('cAna',{type:'line',data:{labels:dates.map(fmtD),datasets:ds},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
    plugins:{legend:{display:ds.length>1,labels:{boxWidth:10}},tooltip:{callbacks:{label:c=>c.dataset.label+': '+tf(c.parsed.y)}}},scales:{y:{beginAtZero:!isP||K==='ans'?false:true,ticks:{callback:yf},grid:{color:css('--line')}},x:{grid:{display:false}}}}});
  if(hp){const it=ANA;mkChart('cCon',{type:'bar',data:{labels:it.map(x=>x.k),datasets:[{label:'Kontribusi',data:it.map(x=>+x.tot.toFixed(2)),backgroundColor:it.map(x=>x.tot<0?css('--bad'):css('--ok')),borderRadius:6,barThickness:22}]},
    options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>sg(c.parsed.x)+trS(' poin')}}},scales:{x:{grid:{color:css('--line')},ticks:{callback:v=>v+trS(' poin')}},y:{grid:{display:false}}},
    onClick:(e,els)=>{if(els.length)anaDet(it[els[0].index])},onHover:(e,els)=>{if(e.native&&e.native.target)e.native.target.style.cursor=els.length?'pointer':'default'}}});
    anaDet(it[0])}
}

/* ===== EXPORT: salin ke Excel, CSV, PNG ===== */
function tsv(t,sep,q){const pend=[];return [...t.rows].map(r=>{const out=[];let col=0;const skip=()=>{while(pend[col]>0){pend[col]--;out.push('');col++}};
  [...r.cells].forEach(c=>{let v=c.innerText.replace(/\s+/g,' ').trim();if(q&&/[",\n]/.test(v))v='"'+v.replace(/"/g,'""')+'"';
    for(let j=0;j<(c.colSpan||1);j++){skip();out.push(j?'':v);if((c.rowSpan||1)>1)pend[col]=c.rowSpan-1;col++}});skip();return out.join(sep)}).join('\n')}
async function copyTxt(t){
  try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();if(ok)return true}catch(e){}
  try{await navigator.clipboard.writeText(t);return true}catch(e){return false}
}
function dl(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const slug=card=>((card.querySelector('h2')||{}).textContent||'data').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)+'-'+S.month;
function loadH2C(){return window.html2canvas?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
async function savePng(card,tools){
  const ws=[...card.querySelectorAll('.tw')],old=ws.map(w=>[w.style.maxHeight,w.style.overflow]);
  try{await loadH2C();tools.style.display='none';ws.forEach(w=>{w.style.maxHeight='none';w.style.overflow='visible'});
    const wd=Math.max(card.scrollWidth,card.offsetWidth),c=await html2canvas(card,{backgroundColor:css('--card'),scale:2,width:wd,windowWidth:wd+40});
    await new Promise(ok=>c.toBlob(bl=>{dl(slug(card)+'.png',bl);ok()}));toast('PNG disimpan')
  }catch(e){toast('Gagal membuat PNG')}
  finally{ws.forEach((w,i)=>{w.style.maxHeight=old[i][0];w.style.overflow=old[i][1]});tools.style.display=''}
}
function decorate(){document.querySelectorAll('#view .card').forEach(card=>{
  const tb=card.querySelector('table');if(!tb&&!card.querySelector('canvas'))return;
  const d=document.createElement('div');d.className='tools';
  const b=(t,fn)=>{const x=document.createElement('button');x.className='chip';x.textContent=t;x.onclick=fn;d.appendChild(x)};
  if(tb){b('Salin ke Excel',async()=>toast(await copyTxt(tsv(tb,'\t',false))?'Tabel disalin, tempel di Excel atau Sheets':'Gagal menyalin, coba Unduh CSV'));
    b('Unduh CSV',()=>{dl(slug(card)+'.csv',new Blob(['﻿'+tsv(tb,',',true)],{type:'text/csv;charset=utf-8'}));toast('CSV diunduh')})}
  b('Simpan PNG',()=>savePng(card,d));card.prepend(d)})}

/* ===== RANGE TICKET & PRODUKTIVITAS ===== */
const arate=x=>x.c>0?x.k/x.c:null;
function vRt(){
  const mo=RAW.filter(inM),avg=S.rtm==='avg',cols=['Reminder 2','Reminder 2 AI','Reminder 1','Reminder 1 AI','Reminder 0','Reminder 0 AI','Collection 1','Collection 2','Collection 3','Collection 4','Collection 5','Collection 6','Collection 7'].filter(b=>mo.some(r=>(r.rtb||r.bucket)===b));
  const M={},A={};mo.forEach(r=>{const k=r.date+'|'+(r.rtb||r.bucket),n=+r.newTicket||0;M[k]=(M[k]||0)+n;if(n>0)(A[k]=A[k]||new Set()).add(r.agent)});
  const ag=k=>A[k]?A[k].size:0,fmt=v=>avg?(v?v.toFixed(1):'-'):(v?v.toLocaleString('id-ID'):'-');
  const ds=[...new Set(mo.map(r=>r.date))].sort(),G={},GA={};cols.forEach(b=>{G[b]=0;GA[b]=0});let gt=0,gtA=0;
  const rows=ds.map(d=>{let t=0,ta=0;const cs=cols.map(b=>{const k=d+'|'+b,v=M[k]||0,n=ag(k);G[b]+=v;GA[b]+=n;t+=v;ta+=n;return avg?(n?v/n:0):v});gt+=t;gtA+=ta;
    return `<tr><td>${fmtD(d)}</td>${cs.map(v=>`<td>${fmt(v)}</td>`).join('')}<td><b>${fmt(avg?(ta?t/ta:0):t)}</b></td></tr>`}).join('');
  const tot=cols.map(b=>`<td><b>${fmt(avg?(GA[b]?G[b]/GA[b]:0):G[b])}</b></td>`).join(''),gAll=avg?(gtA?gt/gtA:0):gt;
  $('view').innerHTML=`<div class="card"><div class="row" style="margin:0;gap:14px;align-items:flex-end;flex-wrap:wrap">
   <div><div class="mut">Periode bulan</div><select class="wide" style="min-width:220px;margin-top:4px" data-onchange="29" aria-label="Periode bulan">${months().map(m=>`<option value="${m}" ${m===S.month?'selected':''}>${mName(m)}</option>`).join('')}</select></div>
   <div><div class="mut">Tampilan</div><select class="wide" style="min-width:220px;margin-top:4px" data-onchange="30" aria-label="Tampilan"><option value="tot" ${avg?'':'selected'}>Total new ticket</option><option value="avg" ${avg?'selected':''}>AVG per agent</option></select></div>
   <div class="mut" style="padding-bottom:10px">${ds.length} hari data, total ${gt.toLocaleString('id-ID')} ticket${gtA?', rata-rata '+(gt/gtA).toFixed(1)+' ticket per agent per hari':''}</div></div></div>
  <div class="card"><h2>${avg?'Rata-rata new ticket per agent':'Rekap new ticket harian'}, ${mName(S.month)}</h2><p class="mut">${avg?'AVG per agent = new ticket dibagi jumlah agent yang menerima ticket di hari dan bucket itu. ':''}Bucket AI hanya tampil di tab ini.</p>
  <div class="tw sticky"><table><thead><tr><th>Tanggal</th>${cols.map(b=>`<th>${b}</th>`).join('')}<th>${avg?'Semua':'Total'}</th></tr></thead><tbody>${rows||`<tr><td colspan="${cols.length+2}" class="mut">Belum ada data.</td></tr>`}</tbody>
  <tfoot><tr><td><b>${avg?'Rata-rata':'Total'}</b></td>${tot}<td><b>${fmt(gAll)}</b></td></tr></tfoot></table></div></div>`;
}

/* ===== DETAIL PERLU PERHATIAN (satu bucket) ===== */
function attnDetail(b){
  const mon=RAW.filter(r=>inM(r)&&r.bucket===b),t=(TARGETS[S.month]||{})[b],br=RAW.filter(r=>r.bucket===b);
  const head=`<h2 style="display:flex;justify-content:space-between;align-items:center;gap:8px">Perlu perhatian: ${b} <button class="chip" data-onclick="31">&#128276; ${ALN} alert</button></h2>`;
  if(!mon.length)return `<div class="card">${head}<span class="mut">Belum ada data ${b} di ${mName(S.month)}.</span></div>`;
  const o=sum(mon),rt=rate(o),ds=[...new Set(mon.map(r=>r.date))].sort(),last=ds[ds.length-1],L=ts(last),left=Math.max(0,daysIn(S.month)-(+last.slice(8)));
  const c7=sum(br.filter(r=>ts(r.date)>L-7&&ts(r.date)<=L)),p7=sum(br.filter(r=>ts(r.date)>L-14&&ts(r.date)<=L-7)),d7=rate(c7)!=null&&rate(p7)!=null?(rate(c7)-rate(p7))*100:null;
  const isP=t&&t[0]==='p',isA=t&&t[0]==='a',pts=[];
  if(isP){const ach=rt/t[1],gap=Math.max(0,t[1]*o.a-o.r),dA=o.a/ds.length,Af=dA*left,need=left>0&&Af>0?(t[1]*(o.a+Af)-o.r)/Af:null;
    pts.push({l:ach>=1?'up':ach>=.9?'warn':'down',h:`Status: ${pc(rt)} dari target ${pc(t[1],1)} (${Math.round(ach*100)}%)`,b:gap>0?`Kekurangan repay ${rp(gap)} agar rate bulan berjalan menyentuh target.`:'Rate bulan berjalan sudah di atas target.'});
    if(gap>0&&need!=null){const c=rate(c7)||0;pts.push({l:need>t[1]*1.3?'down':'warn',h:`Rate yang dibutuhkan sisa ${left} hari: ${pc(need)}`,b:`Dengan asumsi assign tetap sekitar ${rpS(dA)} per hari. Rata-rata 7 hari terakhir ${pc(c)}`+(need>c?`, jadi perlu naik sekitar ${((need-c)*100).toFixed(2)} poin dari performa sekarang.`:`, jadi target masih terkejar jika performa ini dipertahankan.`)})}}
  else if(isA){const A={};mon.forEach(r=>{const x=A[r.agent]=A[r.agent]||{r:0,d:new Set()};x.r+=+r.repay||0;x.d.add(r.date)});const V=Object.values(A),bl=V.filter(x=>x.r<t[1]);
    pts.push({l:bl.length/V.length>.5?'down':'warn',h:`${bl.length} dari ${V.length} agent masih di bawah target ${rp(t[1])} per agent`,b:`Dengan laju harian sekarang, sekitar ${V.filter(x=>x.r/x.d.size*(x.d.size+left)>=t[1]).length} agent diperkirakan mencapai target di akhir bulan.`})}
  else pts.push({l:'info',h:`Belum ada target ${b} untuk ${mName(S.month)}`,b:`Repay rate bulan berjalan ${pc(rt)}.`});
  if(d7!=null)pts.push({l:d7>=0?'up':'down',h:`Tren 7 hari: ${d7>=0?'naik':'turun'} ${Math.abs(d7).toFixed(2)} poin`,b:`${pc(rate(p7))} (${fmtD(dstr(L-13))} - ${fmtD(dstr(L-7))}) ke ${pc(rate(c7))} (${fmtD(dstr(L-6))} - ${fmtD(last)}).`});
  const G={};mon.forEach(r=>{const x=G[r.group]=G[r.group]||{g:r.group,m:r.manager||'-',a:0,r:0,c7:{a:0,r:0},p7:{a:0,r:0}};x.a+=+r.assign||0;x.r+=+r.repay||0});
  br.forEach(r=>{const x=G[r.group];if(!x)return;const k=ts(r.date)>L-7&&ts(r.date)<=L?'c7':ts(r.date)>L-14&&ts(r.date)<=L-7?'p7':null;if(k){x[k].a+=+r.assign||0;x[k].r+=+r.repay||0}});
  const TL=Object.values(G).map(x=>({...x,rt:rate(x),gp:isP?Math.max(0,t[1]*x.a-x.r):null,tr:rate(x.c7)!=null&&rate(x.p7)!=null?(rate(x.c7)-rate(x.p7))*100:null})).sort((p,q)=>isP?q.gp-p.gp:(p.rt||0)-(q.rt||0));
  const totGap=isP?TL.reduce((n,x)=>n+x.gp,0):0;
  if(isP&&TL.length&&TL[0].gp>0)pts.push({l:'down',h:`Penyumbang kekurangan terbesar: ${esc(TL[0].g)}`,b:`Kurang ${rp(TL[0].gp)} (${Math.round(TL[0].gp/totGap*100)}% dari total kekurangan team di ${b}), rate ${pc(TL[0].rt)}.`});
  const al=ALERTS.filter(a=>a.bk===b&&a.kind==='team');if(al.length)pts.push({l:'warn',h:`${al.length} peringatan team minggu ini`,b:al.map(a=>esc(a.tm)+': '+esc(a.sh)).join(' · ')});
  const IC={up:'&#9650;',down:'&#9660;',info:'i',warn:'!'};
  let h=`<div class="card">${head}<div class="icards">${pts.map(x=>`<div class="ic ${x.l}"><i>${IC[x.l]}</i><div><b>${x.h}</b><div class="mut" style="font-size:13px;margin-top:2px">${x.b}</div></div></div>`).join('')}</div>`;
  h+=`<h3 class="sub">Team di ${b}</h3><div class="tw"><table><thead><tr><th>Team</th><th>Manager</th><th>Repay rate</th>${isP?'<th>vs target</th><th>Kekurangan repay</th>':''}<th>Tren 7 hari</th></tr></thead><tbody>${TL.map(x=>{const st=isP?stat(b,{a:x.a,r:x.r}):null,dv=isP&&x.rt!=null?(x.rt-t[1])*100:null;
    return `<tr><td><a class="lnk" href="#" data-b="${b}" data-g="${esc(x.g)}" data-onclick="32">${esc(x.g)}</a></td><td class="mut">${esc(x.m)}</td><td><span class="pill ${st?st.c:'neu'}">${pc(x.rt)}</span></td>${isP?`<td>${dv==null?'-':(dv>=0?'+':'')+dv.toFixed(2)+' poin'}</td><td>${x.gp>0?rp(x.gp):'<span class="up">tercapai</span>'}</td>`:''}<td>${dBadge(x.tr,' poin')}</td></tr>`}).join('')}</tbody></table></div>`;
  const A={};mon.forEach(r=>{const x=A[r.agent]=A[r.agent]||{n:r.agent,g:r.group,a:0,r:0};x.a+=+r.assign||0;x.r+=+r.repay||0});
  const AG=Object.values(A).map(x=>({...x,rt:rate(x),gp:isP?Math.max(0,t[1]*x.a-x.r):isA?Math.max(0,t[1]-x.r):0})).filter(x=>x.gp>0).sort((p,q)=>q.gp-p.gp).slice(0,8);
  if(AG.length)h+=`<h3 class="sub">Agent dengan kekurangan terbesar</h3><div class="tw"><table><thead><tr><th>Agent</th><th>Team</th><th>Repay rate</th><th>Repay</th><th>Kekurangan</th></tr></thead><tbody>${AG.map(x=>`<tr><td>${AGW.has(b+'|'+x.n)?'<span class="warnm">&#9888;</span> ':''}${esc(x.n)}</td><td class="mut">${esc(x.g)}</td><td>${pc(x.rt)}</td><td>${rp(x.r)}</td><td><span class="tx bad">${rp(x.gp)}</span></td></tr>`).join('')}</tbody></table></div>`;
  return h+`<p class="mut" style="margin-top:10px">Kekurangan = tambahan repay agar rate sendiri menyentuh target bucket. &#9888; = di bawah target ${AL.days} hari berturut-turut. Klik nama team untuk melihat agentnya.</p></div>`;
}

/* ===== LOGIN & ADMIN ===== */
let NET=null;
function netStart(){const c=$('lnet');if(!c||NET)return;const x=c.getContext('2d'),R=matchMedia('(prefers-reduced-motion: reduce)').matches,img=new Image();
  let W,H,raf,P=[],d=1,SP=[],last=0;img.src=(document.querySelector('.logo')||{}).src||'';
  /* Sprite dipra-render sekali (gelembung + bayangan + blur), lalu tiap frame cukup drawImage tanpa filter -> ringan */
  const bake=()=>{SP=[];const r=img.naturalWidth/img.naturalHeight;[[14,1],[20,1],[26,0],[34,0]].forEach(([sz,bl])=>{const S=Math.round(sz*d),pad=Math.round(6*d),o=document.createElement('canvas');
    o.width=o.height=S*1.4+pad*2;const g=o.getContext('2d'),cx=o.width/2;if(bl)g.filter='blur('+(1.4*d)+'px)';
    g.fillStyle='rgba(255,255,255,.26)';g.beginPath();g.arc(cx,cx,S*.66,0,7);g.fill();g.shadowColor='rgba(0,60,30,.3)';g.shadowBlur=5*d;g.shadowOffsetY=2*d;
    g.drawImage(img,cx-S*r/2,cx-S/2,S*r,S);SP.push({c:o,h:o.width/2})})};
  const nw=init=>{const k=Math.random()<.45?0:Math.random()<.5?1:Math.random()<.7?2:3,z=(k+1)/4;
    return{k,x:Math.random()*W,y:init?Math.random()*H:H+40*d,v:(12+z*30)*d,sw:(6+Math.random()*16)*d,ph:Math.random()*6.3,bob:.5+Math.random(),rot:(Math.random()-.5)*.5,vr:(Math.random()-.5)*.25,a:.35+z*.55}};
  const sz=()=>{d=Math.min(devicePixelRatio||1,1.5);W=c.width=Math.round(c.offsetWidth*d);H=c.height=Math.round(c.offsetHeight*d);
    const n=Math.round(Math.min(34,Math.max(14,(c.offsetWidth*c.offsetHeight)/42000)));if(img.naturalWidth)bake();P=Array.from({length:n},()=>nw(true)).sort((a,b)=>a.k-b.k)};
  const draw=t=>{raf=requestAnimationFrame(draw);if(!SP.length){if(img.naturalWidth)bake();return}const dt=Math.min(.05,(t-(last||t))/1000);last=t;x.clearRect(0,0,W,H);
    for(let i=0;i<P.length;i++){const p=P[i];if(!R){p.y-=p.v*dt;p.rot+=p.vr*dt;if(p.y<-40*d){P[i]=nw(false);continue}}
      const s=SP[p.k],sx=p.x+Math.sin(t/1000*p.bob+p.ph)*p.sw;x.globalAlpha=p.a;x.setTransform(1,0,0,1,sx,p.y);x.rotate(p.rot+Math.sin(t/1400+p.ph)*.12);x.drawImage(s.c,-s.h,-s.h)}
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;if(R)cancelAnimationFrame(raf)};
  img.onload=()=>{bake();if(R)draw(performance.now())};sz();raf=requestAnimationFrame(draw);
  const rs=()=>sz(),vis=()=>{if(document.hidden)cancelAnimationFrame(raf);else{last=0;raf=requestAnimationFrame(draw)}};
  addEventListener('resize',rs);document.addEventListener('visibilitychange',vis);
  NET={stop(){cancelAnimationFrame(raf);removeEventListener('resize',rs);document.removeEventListener('visibilitychange',vis)}}}
function netStop(){if(NET){NET.stop();NET=null}}

let TOKEN='',USER=null;try{TOKEN=sessionStorage.getItem('klTok')||'';USER=JSON.parse(sessionStorage.getItem('klUser')||'null')}catch(e){}
const GS=()=>typeof google!=='undefined'&&google.script&&google.script.run;
function showLogin(msg){const o=$('login');o.hidden=false;netStart();document.documentElement.classList.add('in-login');$('lmsg').textContent=msg?trS(msg):'';setTimeout(()=>{const u=$('lu');if(u)u.focus()},50)}
function doLogin(e){e.preventDefault();const u=$('lu').value.trim()||'admin',p=$('lp').value,b=$('lbtn');if(!u)return false;b.disabled=true;$('lmsg').textContent='';
  const ok=r=>{b.disabled=false;TOKEN=r.token;USER={nama:r.nama,role:r.role,u,bk:r.bk||null};try{sessionStorage.setItem('klTok',TOKEN);sessionStorage.setItem('klUser',JSON.stringify(USER))}catch(x){}
    netStop();$('login').hidden=true;document.documentElement.classList.remove('in-login');$('lp').value='';userChip();load(false);ping(true)};
  if(GS())google.script.run.withSuccessHandler(ok).withFailureHandler(er=>{b.disabled=false;$('lmsg').textContent=trS(er.message||String(er))}).login(u,p);
  else ok({token:'demo',role:'ADMIN',nama:u});return false}
function logout(){if(GS()&&TOKEN)google.script.run.logout(TOKEN);bcClear();MSTR={};TOKEN='';USER=null;try{sessionStorage.removeItem('klTok');sessionStorage.removeItem('klUser')}catch(x){}
  RAW0=[];LIVE0=[];RAW=[];LIVE=[];LOADED=false;DVER=null;MLIVE=null;MSTR={};MAGE={};ALLM=null;MPART={};PJ=null;PJW=null;PJS=null;$('view').innerHTML='';userChip();showLogin()}
function userChip(){const c=$('uchip');if(!c)return;if(!USER){c.innerHTML='';return}
  c.innerHTML=`<span class="uav">${esc((USER.nama||USER.u||'?').charAt(0).toUpperCase())}</span><span class="unm">${esc(USER.nama||USER.u)}<small>${USER.role==='ADMIN'?'ADMIN':'Viewer'}</small></span><button class="btn" data-onclick="33" title="Keluar" aria-label="Keluar"><svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l5-5-5-5M15 12H3"/></svg></button>`}
const isAdmin=()=>USER&&USER.role==='ADMIN';
/* Heartbeat: lapor ke server bahwa user ini sedang online (tiap 60 detik; saat tab di belakang tiap 5 menit) */
let PING_LAST=0;
function devName(){const u=navigator.userAgent;return (/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iOS':/Windows/.test(u)?'Windows':/Mac OS/.test(u)?'Mac':'Lainnya')+' · '+(/Edg\//.test(u)?'Edge':/OPR\//.test(u)?'Opera':/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'Browser')}
function ping(force){if(!GS()||!TOKEN)return;const now=Date.now(),vis=document.visibilityState==='visible';if(!force&&!vis&&now-PING_LAST<300000)return;PING_LAST=now;
  google.script.run.withFailureHandler(e=>{if(/Sesi habis/i.test(String(e&&e.message||e))&&TOKEN){logout();showLogin('Sesi habis, silakan login ulang.')}}).ping(TOKEN,{tab:S.tab||'',vis,dev:devName()})}
setInterval(()=>ping(false),60000);
/* Auto update: cek versi data tiap 30 detik (tab aktif). Kalau Data_harian / Snapshot_Jam berubah (upload atau copas manual),
   data bulan ini + Per jam dimuat ulang otomatis tanpa refresh halaman. */
let DVER=null,DVREQ=false;
function cekData(){if(!GS()||!TOKEN||!LOADED||MLEGACY||DVREQ||document.visibilityState!=='visible')return;DVREQ=true;
  google.script.run.withSuccessHandler(v=>{DVREQ=false;if(DVER===null||v===DVER){DVER=v;return}DVER=v;dataBerubah()}).withFailureHandler(()=>{DVREQ=false}).versiData(TOKEN)}
function dataBerubah(){const pj=()=>{PJ=null;PJW=null;if(S.tab==='jam')render()};
  bgRefresh([curMon()],'Data terbaru dimuat otomatis',()=>{pj();DVER=null;setTimeout(cekData,12000)})}
setInterval(cekData,30000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')cekData()});document.addEventListener('visibilitychange',()=>ping(true));setTimeout(()=>ping(true),1500);
/* Panel User online (ADMIN) */
let ONL=null;
const ONST={on:['ok','Online'],idle:['warn','Idle'],off:['neu','Offline']};
function onAgo(t){const s=Math.max(0,Math.round((Date.now()-t)/1000));return s<60?trS('baru saja'):s<3600?Math.floor(s/60)+' '+trS('mnt lalu'):Math.floor(s/3600)+' '+trS('jam')+' '+Math.floor(s%3600/60)+' '+trS('mnt lalu')}
function onDur(t){const m=Math.max(0,Math.round((Date.now()-t)/60000));return m<60?m+' '+trS('mnt'):Math.floor(m/60)+' '+trS('jam')+' '+m%60+' '+trS('mnt')}
function onCard(){return `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><h2 style="margin:0">User online</h2><span class="mut" id="onat"></span></div><div id="onbody" class="mut" style="margin-top:10px">Memuat...</div></div>`}
function loadOnline(){
  if(!GS()){ONL={users:[{id:'a',nama:USER?USER.nama:'Demo',u:USER?USER.u:'demo',role:'ADMIN',st:'on',tab:'adm',dev:devName(),since:Date.now()-42e5,at:Date.now(),me:true},{id:'b',nama:'Manager Alfa',u:'mgr.alfa',role:'VIEWER',st:'on',tab:'lb',dev:'Android · Chrome',since:Date.now()-9e5,at:Date.now()-2e4},{id:'c',nama:'Team Leader Kenari',u:'tl.kenari',role:'VIEWER',st:'idle',tab:'ring',dev:'Windows · Edge',since:Date.now()-72e5,at:Date.now()-24e4}],logs:[['2026-10-31 09:58:12','mgr.alfa','Manager Alfa','VIEWER']]};drawOnline();return}
  google.script.run.withSuccessHandler(r=>{ONL=r;drawOnline()}).withFailureHandler(e=>{const b=$('onbody');if(b)b.textContent=e.message||String(e)}).getOnline(TOKEN)}
function drawOnline(){const b=$('onbody');if(!b||!ONL)return;const U=ONL.users||[],n=k=>U.filter(u=>u.st===k).length,tl=k=>{const T=TABS.find(x=>x[0]===k);return T?T[1]:(k||'-')};
  b.className='';
  b.innerHTML=`<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap"><span class="pill ok">${n('on')} online</span><span class="pill warn">${n('idle')} idle</span><span class="pill neu">${n('off')} offline (6 jam terakhir)</span></div>`+
  (U.length?`<div class="tw"><table class="ontb"><thead><tr><th>Status</th><th>Nama</th><th>Role</th><th>Halaman</th><th>Perangkat</th><th>Online sejak</th><th>Aktivitas terakhir</th><th></th></tr></thead><tbody>${U.map(u=>`<tr><td><span class="pill ${ONST[u.st][0]}">&#9679; ${ONST[u.st][1]}</span></td><td><b>${esc(u.nama)}</b><br><span class="mut">${esc(u.u)}</span></td><td>${u.role==='ADMIN'?'Admin':'Viewer'}</td><td>${esc(tl(u.tab))}</td><td class="mut">${esc(u.dev||'-')}</td><td>${onDur(u.since)}</td><td class="mut">${onAgo(u.at)}</td><td>${u.me?'<span class="mut">Anda</span>':u.st!=='off'?`<button class="chip" data-onclick="34" data-h34a0="${u.id}">Keluarkan</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Belum ada user aktif.</p>')+
  (ONL.logs&&ONL.logs.length?`<details style="margin-top:12px"><summary class="mut" style="cursor:pointer">Riwayat login terakhir (${ONL.logs.length})</summary><div class="tw"><table class="ontb"><thead><tr><th>Waktu</th><th>Nama</th><th>Username</th><th>Role</th></tr></thead><tbody>${ONL.logs.map(l=>`<tr><td>${esc(l[0])}</td><td>${esc(l[2])}</td><td class="mut">${esc(l[1])}</td><td>${l[3]==='ADMIN'?'Admin':'Viewer'}</td></tr>`).join('')}</tbody></table></div></details>`:'');
  const a=$('onat');if(a)a.textContent='Diperbarui '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'})+' · otomatis tiap 30 detik';
  if(typeof tr==='function')tr(b.parentNode)}
let KICKQ='';function kickUser(id){const u=(ONL&&ONL.users||[]).find(x=>x.id===id);if(!u)return;if(KICKQ!==id){KICKQ=id;toast(trS('Klik Keluarkan sekali lagi untuk konfirmasi')+': '+u.nama);setTimeout(()=>{if(KICKQ===id)KICKQ=''},5000);return}KICKQ='';
  if(!GS()){ONL.users=ONL.users.filter(x=>x.id!==id);drawOnline();return}
  google.script.run.withSuccessHandler(()=>{toast(u.nama+' '+trS('dikeluarkan'));loadOnline()}).withFailureHandler(e=>toast(e.message||String(e))).kickUser(TOKEN,id)}
setInterval(()=>{if(S.tab==='adm'&&isAdmin()&&document.visibilityState==='visible')loadOnline()},30000);
/* Tab Admin: edit target bulanan */
function vAdmin(){
  if(!isAdmin()){$('view').innerHTML='<div class="card mut">Hanya akun ADMIN yang bisa membuka halaman ini.</div>';return}
  const ms=months(),nx=(()=>{let y=+ms[0].slice(0,4),n=+ms[0].slice(5,7)+1;if(n>12){n=1;y++}return y+'-'+String(n).padStart(2,'0')})(),opts=[nx,...ms];
  const am=S.adm&&opts.includes(S.adm)?S.adm:S.month;S.adm=am;const cur=TARGETS[am]||{};
  const row=b=>{const t=cur[b],j=t?t[0]:'',v=t?(t[0]==='p'?+(t[1]*100).toFixed(4):t[1]):'';
    return `<tr><td><b>${b}</b></td><td><select data-b="${b}" class="tj" aria-label="Jenis ${b}"><option value="" ${!j?'selected':''}>Tanpa target</option><option value="persen" ${j==='p'?'selected':''}>persen</option><option value="nominal" ${j==='n'?'selected':''}>nominal</option><option value="nominal agent" ${j==='a'?'selected':''}>nominal agent</option></select></td>
    <td><input class="tv" data-b="${b}" type="number" step="any" min="0" value="${v}" aria-label="Nilai ${b}" placeholder="${j==='p'?'37':''}"></td></tr>`};
  setTimeout(()=>{drawOnline();loadOnline();pjSetDraw();pjSetLoad();fmtLoad()},0);
  $('view').innerHTML=onCard()+pjSetCard()+upCard()+fmtCard()+`<div class="card"><h2>Edit target bulanan</h2><p class="mut">Hanya ADMIN. Persen ditulis 37 untuk 37%. Nominal ditulis tanpa titik, misalnya 22000000. Perubahan langsung tersimpan ke tab Target di Google Sheet.</p>
  <div class="row"><span class="mut">Bulan:</span><select id="admm" aria-label="Bulan target" data-onchange="35">${opts.map(x=>`<option value="${x}" ${x===am?'selected':''}>${mName(x)}</option>`).join('')}</select></div>
  <div class="tw" style="max-width:640px"><table><thead><tr><th>Bucket</th><th>Jenis</th><th>Nilai</th></tr></thead><tbody>${BUCKETS.map(row).join('')}</tbody></table></div>
  <div class="row" style="margin-top:14px"><button class="chip on" id="admsave" data-onclick="36">Simpan target ${mName(am)}</button><span class="mut" id="admmsg"></span></div></div>`;
}
/* Upload Data_harian (ADMIN) */
function loadXLSX(){return window.XLSX?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
function upMsg(h,c){const e=$('upmsg');if(e){e.className='upmsg '+(c||'');e.innerHTML=h}}
async function upFile(f){
  if(!f)return;if(!/\.(xls|xlsx|csv)$/i.test(f.name)){upMsg(trS('Format harus .xls, .xlsx, atau .csv'),'bad');return}
  const z=$('updrop');z.classList.add('busy');upMsg(trS('Membaca file...')+' <b>'+esc(f.name)+'</b>');
  try{await loadXLSX()}catch(e){z.classList.remove('busy');upMsg(trS('Gagal memuat pembaca Excel. Cek koneksi internet.'),'bad');return}
  try{
    const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:false}),ws=wb.Sheets[wb.SheetNames[0]];
    let rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:false,defval:''});
    const hi=rows.findIndex(r=>String(r[0]||'').trim().toLowerCase()==='date');if(hi>0)rows=rows.slice(hi);
    rows=rows.filter((r,i)=>i===0||String(r[0]||'').trim());
    if(rows.length<2)throw new Error(trS('Tidak ada baris data di file.'));
    const ds=[...new Set(rows.slice(1).map(r=>String(r[0]).trim()))].sort();
    upMsg(trS('Mengirim')+' '+(rows.length-1).toLocaleString('id-ID')+' '+trS('baris ke Google Sheet...'));
    const tg=S.upt==='mentah',ok=r=>{z.classList.remove('busy');upMsg(`&#10003; <b>${r.rows.toLocaleString('id-ID')}</b> ${trS(tg?'baris masuk ke Data_Mentah':'baris masuk ke Data_harian')}${tg&&r.replaced?' ('+trS('mengganti')+' '+r.replaced.toLocaleString('id-ID')+' '+trS('baris lama')+')':''} (${r.cols} ${trS('kolom')}, ${trS('tanggal')} ${esc(ds[0])}${ds.length>1?' - '+esc(ds[ds.length-1]):''}) · ${r.at} WIB`+(r.fmt?`<br><span class="pill ${r.fmt.ptp?'ok':'warn'}">${esc(trS(r.fmt.label))}</span> <span class="mut">${r.fmt.ptp?'':esc(trS('PTP dikosongkan (tidak ada di file).'))+(tg?' '+esc(trS('Upload ulang file portal lama untuk tanggal ini supaya PTP lengkap.')):'')}</span>`:'')+(r.snapshot?`<br><span class="mut">${esc(r.snapshot)}</span>`:'')+(r.warn&&r.warn.length?`<br><span class="mut">${trS('Catatan: nama kolom sedikit berbeda')}: ${esc(r.warn.join('; '))}</span>`:''),'ok');toast(tg?'Data_Mentah diperbarui':'Data_harian diperbarui');load(true)};
    if(GS())google.script.run.withSuccessHandler(ok).withFailureHandler(e=>{z.classList.remove('busy');upMsg(esc(e.message||String(e)),'bad')})[tg?'uploadMentah':'uploadHarian'](TOKEN,rows,f.name);
    else ok({rows:rows.length-1,cols:rows[0].length,at:'demo',warn:[],replaced:0});
  }catch(e){z.classList.remove('busy');upMsg(esc(e.message||String(e)),'bad')}
}
function upCard(){const m=S.upt==='mentah',sn=S.upt==='snap',b=(k,l)=>`<button class="${(S.upt||'harian')===k?'on':''}" data-onclick="37" data-h37a0="${k}">${l}</button>`;
  const desc=sn?'Untuk mengisi jam yang terlewat (cuti / tidak masuk). Di portal buka <b>MOB Snapshot Report</b>, pilih Date dan Hour, klik Export All. Ulangi untuk tiap jam, lalu pilih semua file sekaligus di sini dan cek kolom Jam. Data_harian tidak diubah.':m?'Baris di Data_Mentah dengan tanggal yang sama seperti di file akan diganti, tanggal baru ditambahkan di bawah. Tanggal lain tidak disentuh. Pakai file portal lama supaya PTP lengkap; file MOB Snapshot tetap bisa, tapi PTP kosong.':'Isi tab Data_harian akan diganti dengan isi file. Format portal lama maupun MOB Snapshot terbaca otomatis (kolom dibaca dari namanya).';
  const pick=sn?'snapFiles(Array.from(event.dataTransfer.files))':'upFile(event.dataTransfer.files[0])',inp=sn?'snapFiles(Array.from(this.files))':'upFile(this.files[0])';
  return `<div class="card"><h2>Upload data</h2><div class="row"><span class="mut">Tujuan:</span><nav class="seg">${b('harian','Data_harian')}${b('mentah','Data_Mentah')}${b('snap','Snapshot susulan')}</nav></div><p class="mut">${desc} Format file: .xls / .xlsx / .csv.</p>
  <label id="updrop" class="updrop" data-ondragover="38" data-ondragleave="39" data-ondrop="40" data-h40a0="${sn?1:0}">
  <input type="file" accept=".xls,.xlsx,.csv" ${sn?'multiple':''} hidden data-onchange="41" data-h41a0="${sn?1:0}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
  <b>${sn?'Klik untuk pilih file (boleh banyak)':'Klik untuk pilih file'}</b><span class="mut">atau seret file ke sini</span></label><div id="upmsg" class="upmsg"></div>${sn?'<div id="snaplist"></div>':''}</div>`}
/* Snapshot susulan: banyak file MOB Snapshot Report, tiap file = 1 jam */
let SNAPF=[];
async function readRows(f){await loadXLSX();const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:false}),ws=wb.Sheets[wb.SheetNames[0]];
  let rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:false,defval:''});const hi=rows.findIndex(r=>String(r[0]||'').trim().toLowerCase()==='date');if(hi<0)throw new Error(trS('Kolom Date tidak ditemukan'));rows=rows.slice(hi);
  return rows.filter((r,i)=>i===0||String(r[0]||'').trim())}
async function snapFiles(files){files=(files||[]).filter(f=>/\.(xls|xlsx|csv)$/i.test(f.name));if(!files.length){upMsg(trS('Format harus .xls, .xlsx, atau .csv'),'bad');return}
  files.sort((a,b)=>(a.lastModified-b.lastModified)||a.name.localeCompare(b.name));upMsg(trS('Membaca file...'));
  try{await loadXLSX()}catch(e){upMsg(trS('Gagal memuat pembaca Excel. Cek koneksi internet.'),'bad');return}
  const used=new Set((SNAPF||[]).filter(x=>x.st!=='ok').map(x=>x.h));let nh=9;SNAPF=[];
  for(const f of files){const it={f,name:f.name,h:null,st:'',msg:''};try{it.rows=await readRows(f);const ds=[...new Set(it.rows.slice(1).map(r=>String(r[0]).trim()))];it.date=ds.join(', ');it.n=it.rows.length-1;if(ds.length>1){it.st='bad';it.msg='Lebih dari 1 tanggal'}}catch(e){it.st='bad';it.msg=e.message}
    const m=f.name.match(/(?:jam|hour|_h)[ _-]?(\d{1,2})/i);it.h=m&&+m[1]<24?+m[1]:nh++;if(nh>23)nh=23;SNAPF.push(it)}
  upMsg('');snapDraw()}
function snapDraw(){const b=$('snaplist');if(!b)return;if(!SNAPF.length){b.innerHTML='';return}
  const dup=h=>SNAPF.filter(x=>x.h===h).length>1;
  b.innerHTML=`<div class="tw" style="margin-top:12px"><table><thead><tr><th style="text-align:left">File</th><th style="text-align:left">Tanggal</th><th>Baris</th><th>Jam</th><th style="text-align:left">Status</th></tr></thead><tbody>${SNAPF.map((x,i)=>`<tr><td style="text-align:left">${esc(x.name)}</td><td style="text-align:left">${esc(x.date||'-')}</td><td>${x.n||0}</td>
    <td><select aria-label="Jam" data-onchange="42" data-h42a0="${i}" ${x.st==='ok'?'disabled':''}>${Array.from({length:24},(_,h)=>`<option value="${h}" ${h===x.h?'selected':''}>${String(h).padStart(2,'0')}:00</option>`).join('')}</select>${dup(x.h)?' <span class="pill warn">dobel</span>':''}</td>
    <td style="text-align:left">${x.st==='ok'?'<span class="pill ok">Tersimpan</span>':x.st==='bad'?'<span class="pill bad">'+esc(x.msg)+'</span>':x.st==='busy'?'<span class="mut">Mengirim...</span>':'<span class="mut">Siap</span>'} ${x.st==='ok'?'<span class="mut">'+esc(x.msg)+'</span>':''}</td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="margin-top:10px"><button class="chip on" data-onclick="43">Kirim ${SNAPF.filter(x=>x.st===''||x.st==='bad'&&x.rows&&!/tanggal/.test(x.msg)).length} file</button><button class="chip" data-onclick="44">Bersihkan</button><span class="mut">Cek jam tiap file sesuai Hour yang dipilih di portal. Upload ulang jam yang sama akan mengganti snapshot lama.</span></div>`;
  enhanceSelects(b);if(typeof tr==='function')tr(b)}
async function snapSend(){const todo=SNAPF.filter(x=>x.rows&&(x.st===''||(x.st==='bad'&&!/tanggal/.test(x.msg))));if(!todo.length)return;
  const hs=todo.map(x=>x.h);if(new Set(hs).size<hs.length){toast(trS('Ada jam yang dobel, cek kolom Jam'));return}
  for(const x of todo){x.st='busy';snapDraw();
    await new Promise(ok=>{if(!GS()){x.st='ok';x.msg='demo';return ok()}
      google.script.run.withSuccessHandler(r=>{x.st='ok';x.msg=r.date+' '+String(r.hour).padStart(2,'0')+':00 · '+r.teams+' team'+(r.ptp===false?' · '+trS('tanpa PTP'):'');ok()}).withFailureHandler(e=>{x.st='bad';x.msg=String(e&&e.message||e);ok()}).uploadSnapshot(TOKEN,x.rows,x.h,x.name)})}
  snapDraw();PJ=null;PJW=null;toast(trS('Snapshot susulan tersimpan'))}
function saveTargets(){
  const m=S.adm,rows=[];document.querySelectorAll('.tj').forEach(s=>{const b=s.dataset.b,v=document.querySelector(`.tv[data-b="${b}"]`).value;if(s.value&&v!=='')rows.push({bucket:b,type:s.value,value:+v})});
  const btn=$('admsave');btn.disabled=true;$('admmsg').textContent=trS('Menyimpan...');
  const done=()=>{const T={};rows.forEach(r=>T[r.bucket]=[/agent/.test(r.type)?'a':/nom/.test(r.type)?'n':'p',r.type==='persen'?r.value/100:r.value]);TARGETS[m]=T;btn.disabled=false;toast('Target tersimpan');render()};
  if(GS())google.script.run.withSuccessHandler(done).withFailureHandler(e=>{btn.disabled=false;$('admmsg').textContent=e.message}).saveTargets(TOKEN,m,rows);else done();
}
/* Filter manager */
let MGR='all';try{MGR=localStorage.getItem('klMgr')||'all'}catch(e){}
function mgrOptions(){const s=$('mgsel');if(!s)return;const ms=[...new Set(RAW0.concat(LIVE0).map(r=>String(r.manager||'-').trim()))].filter(x=>x&&x!=='-').sort();
  if(MGR!=='all'&&!ms.includes(MGR))MGR='all';s.innerHTML='<option value="all">Semua manager</option>'+ms.map(x=>`<option ${x===MGR?'selected':''}>${esc(x)}</option>`).join('');s.value=MGR}

/* ===== DRILL-DOWN ===== */
function drillTeam(b,g){S.mb=b;S.team=g;S.from='team';S.tab='matrix';render();if(window.scrollTo)window.scrollTo(0,0)}
function drillLb(b,g){S.view='agent';S.bucket=b;S.team=g;render()}
function backTeam(){S.tab='team';S.from=null;render()}

/* ===== ALERT OTOMATIS ===== */
let AL={days:3,drop:3,ans:5},ALERTS=[],ALN=0,AGW=new Set();try{Object.assign(AL,JSON.parse(localStorage.getItem('klAlert')||'{}'))}catch(e){}
let ALK='';function computeAlerts(){const key=[S.month,SRC,S.bucket,JSON.stringify(AL),RAW.length,LIVE.length].join('|');if(key===ALK)return;ALK=key;
  const out=[],mon=RAW.filter(inM),dates=[...new Set(mon.map(r=>r.date))].sort(),last=dates[dates.length-1];AGW=new Set();if(!last){ALERTS=out;return}
  const L=ts(last),T=TARGETS[S.month]||{},today=todayWIB(),cur=S.month===today.slice(0,7);
  BUCKETS.forEach(b=>{const t=T[b];if(!t||t[0]!=='p')return;const A={};mon.filter(r=>r.bucket===b).forEach(r=>{const x=A[r.agent]=A[r.agent]||{g:r.group,d:{}},y=x.d[r.date]=x.d[r.date]||{a:0,r:0};y.a+=+r.assign||0;y.r+=+r.repay||0});
    Object.entries(A).forEach(([n,x])=>{const ds=Object.keys(x.d).sort().filter(d=>x.d[d].a>0);let k=0;for(let i=ds.length-1;i>=0;i--){if(x.d[ds[i]].r/x.d[ds[i]].a<t[1])k++;else break}
      if(ds.length&&k>=AL.days){const lv=x.d[ds[ds.length-1]];AGW.add(b+'|'+n);out.push({kind:'agent',bk:b,tm:x.g,lvl:'bad',w:k,h:`${n}: di bawah target ${k} hari berturut-turut`,s:`${b} · ${x.g} · rate terakhir ${pc(lv.r/lv.a)} vs target ${pc(t[1],1)}`,go:{tab:'matrix',mb:b,team:x.g}})}})});
  const G={};RAW.filter(r=>ts(r.date)>L-14&&ts(r.date)<=L).forEach(r=>{const k=r.bucket+'|'+r.group;(G[k]=G[k]||{b:r.bucket,g:r.group,rs:[]}).rs.push(r)});
  Object.values(G).forEach(x=>{const c=mt(x.rs.filter(r=>ts(r.date)>L-7)),p=mt(x.rs.filter(r=>ts(r.date)<=L-7));if(!p.a||!c.a)return;
    const d=(rate(c)-rate(p))*100;if(d<=-AL.drop)out.push({kind:'team',bk:x.b,tm:x.g,sh:`repay rate turun ${Math.abs(d).toFixed(2)} poin`,lvl:d<=-2*AL.drop?'bad':'warn',w:-d,h:`${x.g}: repay rate turun ${Math.abs(d).toFixed(2)} poin minggu ini`,s:`${x.b} · ${pc(rate(p))} → ${pc(rate(c))} (7 hari terakhir vs sebelumnya)`,go:{tab:'ana',bucket:x.b}});
    const ac=arate(c),ap=arate(p);if(ac!=null&&ap!=null){const da=(ac-ap)*100;if(da<=-AL.ans)out.push({kind:'team',bk:x.b,tm:x.g,sh:`answer rate turun ${Math.abs(da).toFixed(2)} poin`,lvl:'warn',w:-da,h:`${x.g}: answer rate turun ${Math.abs(da).toFixed(2)} poin minggu ini`,s:`${x.b} · ${pc(ap)} → ${pc(ac)} (7 hari terakhir vs sebelumnya)`,go:{tab:'matrix',mb:x.b,team:x.g}})}});
  BUCKETS.forEach(b=>{const t=T[b];if(!t||t[0]!=='p')return;const o=sum(mon.filter(r=>r.bucket===b&&(!cur||r.date<today)).concat(cur?LIVE.filter(r=>r.bucket===b):[])),v=rate(o);if(v==null)return;const q=v/t[1];
    if(q<.9)out.push({kind:'bucket',bk:b,lvl:'bad',w:(1-q)*100,h:`${b}: baru ${Math.round(q*100)}% dari target`,s:`rate bulan berjalan ${pc(v)} vs target ${pc(t[1],1)}`,go:{tab:'ana',bucket:b}})});
  out.sort((a,b)=>a.lvl===b.lvl?b.w-a.w:a.lvl==='bad'?-1:1);ALERTS=S.bucket&&S.bucket!=='all'?out.filter(a=>a.bk===S.bucket):out;ALN=new Set(ALERTS.filter(a=>a.kind!=='bucket').map(a=>a.bk+'|'+a.tm)).size+ALERTS.filter(a=>a.kind==='bucket').length;
}
function renderAlerts(){const c=$('bellc');if(c){c.textContent=ALN;c.className=ALN?'':'z'}const p=$('alp');if(!p||p.hidden)return;
  const grp={};ALERTS.forEach((a,i)=>{if(a.kind==='bucket')return;const k=a.bk+'|'+a.tm,g=grp[k]=grp[k]||{k,bk:a.bk,tm:a.tm,ag:[],tmA:[],lvl:'warn'};(a.kind==='agent'?g.ag:g.tmA).push(i);if(a.lvl==='bad')g.lvl='bad'});
  const G=Object.values(grp).sort((a,b)=>a.lvl===b.lvl?(b.ag.length+b.tmA.length)-(a.ag.length+a.tmA.length):a.lvl==='bad'?-1:1),BK=ALERTS.map((a,i)=>[a,i]).filter(x=>x[0].kind==='bucket');
  const item=i=>{const a=ALERTS[i];return `<button class="ali sm ${a.lvl}" data-onclick="45" data-h45a0="${i}"><i>${a.lvl==='bad'?'!':'&#9660;'}</i><span><b>${esc(a.h)}</b><br><span class="mut">${esc(a.s)}</span></span></button>`};
  p.innerHTML=`<div class="row" style="justify-content:space-between;margin:0 0 6px"><b>Alert · ${mName(S.month)}</b><button class="chip" data-onclick="46">Tutup</button></div>
  <details ${S.alSet?'open':''}><summary class="mut" style="cursor:pointer">Atur batas alert</summary><div class="alset"><label for="al1">Hari berturut-turut di bawah target</label><input id="al1" type="number" min="1" value="${AL.days}">
  <label for="al2">Penurunan rate team (poin)</label><input id="al2" type="number" min="0" step="0.5" value="${AL.drop}"><label for="al3">Penurunan answer rate (poin)</label><input id="al3" type="number" min="0" step="0.5" value="${AL.ans}"></div></details>
  ${BK.length?`<div class="alh">Bucket</div>${BK.map(x=>item(x[1])).join('')}`:''}
  ${G.length?`<div class="alh">Team (${G.length})</div><p class="mut" style="margin:0 0 8px">Klik team untuk melihat agentnya.</p>`+G.map(g=>{const op=S.alT===g.k,parts=[];if(g.ag.length)parts.push(g.ag.length+' agent di bawah target');g.tmA.forEach(i=>parts.push(ALERTS[i].sh));
    return `<div class="alg"><button class="ali ${g.lvl}" data-k="${esc(g.k)}" data-onclick="47" aria-expanded="${op}"><i>${op?'&#8722;':'+'}</i><span><b>${esc(g.tm)}</b> <span class="mut">${g.bk}</span><br><span class="mut">${esc(parts.join(' · '))}</span></span></button>${op?`<div class="alsub">${g.ag.map(item).join('')}<button class="chip" data-b="${g.bk}" data-g="${esc(g.tm)}" data-onclick="48">Lihat team di tab Agent &#8594;</button></div>`:''}</div>`}).join(''):''}
  ${ALERTS.length?'':'<span class="mut">Tidak ada alert.</span>'}`;
  ['al1','al2','al3'].forEach((id,i)=>{const e=$(id);if(e)e.onchange=ev=>{const v=+ev.target.value;if(!(v>=0))return;AL[['days','drop','ans'][i]]=v;S.alSet=true;try{localStorage.setItem('klAlert',JSON.stringify(AL))}catch(x){}render()}});
  tr(p)}
function alToggle(k){S.alT=S.alT===k?null:k;renderAlerts()}
function goTeam(b,g){S.tab='matrix';S.mb=b;S.team=g;S.from=null;toggleAlerts(false);render();if(window.scrollTo)window.scrollTo(0,0)}
function toggleAlerts(o){const p=$('alp');p.hidden=o==null?!p.hidden:!o;const b=$('bell');if(b&&b.setAttribute)b.setAttribute('aria-expanded',String(!p.hidden));renderAlerts()}
function openAlerts(){toggleAlerts(true)}
function goAlert(i){const a=ALERTS[i];if(!a)return;const g=a.go;S.tab=g.tab;S.from=null;if(g.mb)S.mb=g.mb;if(g.team!==undefined)S.team=g.team;if(g.bucket)S.bucket=g.bucket;toggleAlerts(false);render();if(window.scrollTo)window.scrollTo(0,0)}

/* ===== AI INSIGHTS (lewat Google Apps Script: fungsi askAI di AI.gs) ===== */
function aiSummary(){
  const m=S.month,mon=RAW.filter(inM),days=[...new Set(mon.map(r=>r.date))].sort(),last=days[days.length-1],L=last?ts(last):0,r2=v=>v==null?null:+(v*100).toFixed(2),r1=v=>v==null?null:+v.toFixed(1);
  const isAI=r=>/ AI$/.test(r.rtb||''),typ=r=>isAI(r)?'AI':'Human';
  const win=(rs,a,b)=>rs.filter(r=>ts(r.date)>L-a&&ts(r.date)<=L-b);
  const cut=last?+last.slice(8):0,pm=prevM(m),pmon=RAW.filter(r=>r.date.startsWith(pm)&&+r.date.slice(8)<=cut);
  const prod=rs=>{const o=mt(rs),ad=new Set(rs.map(r=>r.agent+'|'+r.date)).size||1;return{totalCall:o.c,answerRate:r2(arate(o)),callsPerAgentDay:r1(o.c/ad),avgHandleTimeSec:o.n?Math.round(o.h/o.n):null,agentDays:ad}};
  const W=weeksOf(m).filter(w=>days.some(d=>d>=w.s&&d<=w.e));
  const segs=[];BUCKETS.forEach(b=>['Human','AI'].forEach(tp=>{const br=RAW.filter(r=>r.bucket===b&&typ(r)===tp),mb=br.filter(inM);if(!mb.length)return;
    const o=sum(mb),st=stat(b,o),t=(TARGETS[m]||{})[b],po=sum(pmon.filter(r=>r.bucket===b&&typ(r)===tp));
    segs.push({bucket:b,type:tp,repayRateMonth:r2(rate(o)),repayRatePrevMonthSamePeriod:r2(rate(po)),assign:Math.round(o.a),repay:Math.round(o.r),newTicket:mb.reduce((n,r)=>n+(+r.newTicket||0),0),completedTicket:mb.reduce((n,r)=>n+(+r.completedTicket||0),0),
      target:t?(t[0]==='p'?r2(t[1])+'%':t[1]+(t[0]==='a'?' rupiah per agent':' rupiah')):null,achievementPct:tp==='Human'&&st.ach!=null?Math.round(st.ach*100):null,
      repayGapToTarget:t&&t[0]==='p'?Math.round(Math.max(0,t[1]*o.a-o.r)):null,rateLast7d:r2(rate(sum(win(br,7,0)))),ratePrev7d:r2(rate(sum(win(br,14,7)))),
      weekly:W.map((w,i)=>{const x=mb.filter(r=>r.date>=w.s&&r.date<=w.e);return[wLabel(w,i),r2(rate(sum(x)))]}),
      dailyRate:[...new Set(mb.map(r=>r.date))].sort().slice(-21).map(d=>[d.slice(5),r2(rate(sum(mb.filter(r=>r.date===d))))]),
      productivity:prod(mb),agents:new Set(mb.map(r=>r.agent)).size})}));
  const G={};mon.forEach(r=>{const k=r.bucket+'|'+r.group;(G[k]=G[k]||{b:r.bucket,g:r.group,m:r.manager,tp:typ(r),rs:[]}).rs.push(r)});
  const teams=Object.values(G).map(x=>{const o=sum(x.rs);return{bucket:x.b,type:x.tp,team:x.g,manager:x.m,repayRateMonth:r2(rate(o)),assign:Math.round(o.a),repay:Math.round(o.r),rateLast7d:r2(rate(sum(win(x.rs,7,0)))),ratePrev7d:r2(rate(sum(win(x.rs,14,7)))),agents:new Set(x.rs.map(r=>r.agent)).size,...prod(x.rs),
    weekly:W.map((w,i)=>[wLabel(w,i),r2(rate(sum(x.rs.filter(r=>r.date>=w.s&&r.date<=w.e))))])}});
  const A={};mon.forEach(r=>{const k=r.bucket+'|'+r.agent;(A[k]=A[k]||{b:r.bucket,n:r.agent,g:r.group,tp:typ(r),rs:[]}).rs.push(r)});
  const ag=Object.values(A).map(x=>{const o=sum(x.rs),l7=rate(sum(win(x.rs,7,0))),p7=rate(sum(win(x.rs,14,7)));return{bucket:x.b,type:x.tp,agent:x.n,team:x.g,repayRateMonth:r2(rate(o)),assign:Math.round(o.a),repay:Math.round(o.r),rateLast7d:r2(l7),ratePrev7d:r2(p7),change7dPts:l7!=null&&p7!=null?+((l7-p7)*100).toFixed(2):null,activeDays:new Set(x.rs.map(r=>r.date)).size,...prod(x.rs)}}).filter(x=>x.repayRateMonth!=null);
  const pick=(l,k,n,d)=>l.filter(x=>x[k]!=null).sort((a,b)=>d*(b[k]-a[k])).slice(0,n);
  const agentsByBucket={};BUCKETS.forEach(b=>{const l=ag.filter(x=>x.bucket===b&&x.type==='Human');if(!l.length)return;
    agentsByBucket[b]={top5:pick(l,'repayRateMonth',5,1),bottom5:pick(l,'repayRateMonth',5,-1),biggestDrop7d:pick(l,'change7dPts',5,-1),biggestRise7d:pick(l,'change7dPts',3,1),lowestAnswerRate:pick(l,'answerRate',3,-1),lowestCallsPerDay:pick(l,'callsPerAgentDay',3,-1)}});
  const live={};LIVE.forEach(r=>{const k=r.bucket+(isAI(r)?' AI':''),x=live[k]=live[k]||{a:0,r:0};x.a+=+r.assign||0;x.r+=+r.repay||0});
  return{month:m,lastDataDate:last||null,today:todayWIB(),filters:{source:SRC,manager:MGR},
    definitions:'repayRate = payment rate = repay/assign (persen). answerRate = connected call/total call (persen). callsPerAgentDay = total call per agent per hari kerja. avgHandleTimeSec = rata-rata handle time per agent per hari (detik). achievementPct = repay rate / target. change7dPts = rate 7 hari terakhir dikurangi 7 hari sebelumnya (poin). Minggu = Senin-Sabtu. type AI = team/bucket AI, Human = agent manusia.',
    segments:segs,teams,agentsByBucket,todayLiveRate:Object.fromEntries(Object.entries(live).map(([b,o])=>[b,r2(rate(o))]))};
}
function aiInline(x){return x.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g,'$1<i>$2</i>').replace(/`([^`]+)`/g,'<code>$1</code>')}
function md(t){const out=[];let ch=0;const parts=String(t).split(/```chart\s*\n?([\s\S]*?)```/);
  parts.forEach((p,i)=>{if(i%2){out.push({chart:p});return}const L=esc(p).split('\n');let h='',lt=null,tb=null;
    const flushL=()=>{if(lt){h+='</'+lt+'>';lt=null}},flushT=()=>{if(tb){const rows=tb.filter(r=>!/^\s*\|?\s*:?-{2,}/.test(r));h+='<div class="tw"><table><thead><tr>'+rows[0].split('|').filter((c,j,a)=>!(j===0&&c.trim()==='')&&!(j===a.length-1&&c.trim()==='')).map(c=>'<th>'+aiInline(c.trim())+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.split('|').filter((c,j,a)=>!(j===0&&c.trim()==='')&&!(j===a.length-1&&c.trim()==='')).map(c=>'<td>'+aiInline(c.trim())+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';tb=null}};
    L.forEach(l=>{if(/^\s*\|.*\|\s*$/.test(l)){flushL();(tb=tb||[]).push(l);return}flushT();
      const u=l.match(/^\s*[-*•]\s+(.*)/),o=l.match(/^\s*\d+[.)]\s+(.*)/);
      if(u||o){const t2=u?'ul':'ol';if(lt!==t2){flushL();h+='<'+t2+'>';lt=t2}h+='<li>'+aiInline((u||o)[1])+'</li>';return}flushL();
      const hd=l.match(/^(#{1,4})\s+(.*)/);if(hd)h+='<h'+(hd[1].length<=2?3:4)+'>'+aiInline(hd[2])+'</h'+(hd[1].length<=2?3:4)+'>';else if(/^\s*(-{3,}|\*{3,})\s*$/.test(l))h+='<hr>';else if(l.trim())h+='<p>'+aiInline(l)+'</p>'});
    flushL();flushT();out.push({html:h})});
  return out}
const AIQ=[['Ringkasan','Buat ringkasan eksekutif performa collection bulan ini: bucket mana yang di atas dan di bawah target, berapa kekurangan repay-nya, dan 3 prioritas tindakan.'],
 ['Payment rate','Analisa penyebab perubahan payment rate 7 hari terakhir per bucket. Pisahkan pengaruh team, agent, dan produktivitas, lalu beri solusi.'],
 ['Produktivitas','Analisa produktivitas agent (total call, answer rate, call per hari, handle time) dan hubungannya dengan payment rate. Siapa yang perlu dibenahi dan bagaimana?'],
 ['Coaching','Agent mana yang paling perlu coaching minggu ini di tiap bucket, apa masalah spesifiknya, dan rencana coaching-nya?'],
 ['Risiko target','Team mana yang berisiko tidak mencapai target bulan ini? Hitung kebutuhan repay per hari sisa bulan dan rencana aksinya.'],
 ['Human vs AI','Bandingkan performa Human vs AI di Reminder 2, Reminder 1, Reminder 0. Mana yang lebih efektif dan bagaimana pembagian assign sebaiknya?'],
 ['Grafik tren','Buatkan grafik tren payment rate mingguan per bucket bulan ini dan jelaskan polanya.'],
 ['Grafik team','Buatkan grafik bar payment rate per team untuk bucket yang paling jauh dari target, lalu beri rekomendasi.']];
function aiChart(spec,id){let c;try{c=JSON.parse(spec)}catch(e){return}if(!c||!Array.isArray(c.labels)||!Array.isArray(c.datasets))return;
  const pal=['#0a84ff','#30d158','#ff9f0a','#bf5af2','#64d2ff','#ff375f','#ffd60a','#5e5ce6'],u=c.unit||'',line=c.type==='line';
  mkChart(id,{type:line?'line':'bar',data:{labels:c.labels,datasets:c.datasets.slice(0,10).map((d,i)=>({label:d.label,data:(d.data||[]).map(v=>v==null?null:+v),borderColor:d.color||pal[i%8],backgroundColor:line?(d.color||pal[i%8]):(d.color||pal[i%8])+'cc',borderWidth:line?2:0,borderRadius:line?0:6,tension:.3,spanGaps:true,pointRadius:line?3:0,borderDash:/target/i.test(d.label||'')?[6,5]:undefined}))},
    options:{responsive:true,maintainAspectRatio:false,indexAxis:c.horizontal?'y':'x',interaction:{mode:'index',intersect:false},plugins:{title:{display:!!c.title,text:c.title||'',font:{size:14,weight:'600'}},legend:{position:'top',labels:{boxWidth:10,usePointStyle:true}},tooltip:{callbacks:{label:x=>x.dataset.label+': '+(x.parsed[c.horizontal?'x':'y']??'-')+u}}},
      scales:{[c.horizontal?'x':'y']:{beginAtZero:true,ticks:{callback:v=>v+u},grid:{color:css('--line')}},[c.horizontal?'y':'x']:{grid:{display:false}}}}})}
function aiMsgHtml(m,k){if(m.role==='user')return`<div class="aim u"><div class="aib">${esc(m.text)}</div></div>`;
  if(m.err)return`<div class="aim a"><div class="aic"><div class="ic down"><i>!</i><div>${esc(m.err)}</div></div></div></div>`;
  let n=0;const body=md(m.text).map(b=>b.chart!=null?`<div class="aichart"><div class="cv"><canvas id="aic-${k}-${n++}"></canvas></div></div>`:b.html).join('');
  return`<div class="aim a"><div class="aic"><div class="aih"><span class="aibadge">&#10022; AI Insights</span><span class="mut">${esc(m.at||'')}</span><span class="sp"></span><button class="chip sm" data-onclick="49" data-h49a0="${k}">Salin</button></div><div class="aians">${body}</div></div></div>`}
function aiDraw(){(S.aiT||[]).forEach((m,k)=>{if(m.role!=='ai'||!m.text)return;let n=0;md(m.text).forEach(b=>{if(b.chart!=null)aiChart(b.chart,`aic-${k}-${n++}`)})})}
function aiCopy(k){const m=(S.aiT||[])[k];if(!m)return;navigator.clipboard&&navigator.clipboard.writeText(m.text.replace(/```chart[\s\S]*?```/g,'[grafik]')).then(()=>toast(trS('Jawaban disalin')))}
function vAi(){const T=S.aiT=S.aiT||[];
  $('view').innerHTML=`<div class="card aihero"><div class="row" style="justify-content:space-between;align-items:flex-start;margin:0"><div><h2 style="margin:0 0 4px">AI Insights</h2><p class="mut" style="margin:0">Analis collection virtual. Membaca data ${mName(S.month)} sesuai filter aktif: target, payment rate harian dan mingguan, Human vs AI, team, agent, dan produktivitas. Minta grafik dengan kata "grafik" atau "chart".</p></div>${T.length?'<button class="chip" data-onclick="50">Percakapan baru</button>':''}</div>
  <div class="row" style="margin:14px 0 0">${AIQ.map((q,i)=>`<button class="chip" title="${esc(q[1])}" data-onclick="51" data-h51a0="${i}">${q[0]}</button>`).join('')}</div></div>
  <div id="aith" class="aith notr">${T.length?T.map(aiMsgHtml).join(''):'<div class="card mut" style="text-align:center;padding:28px">'+trS('Pilih topik di atas atau ketik pertanyaan Anda di bawah.')+'</div>'}${S.aiBusy?'<div class="aim a"><div class="aic"><span class="aidots"><i></i><i></i><i></i></span> <span class="mut">'+trS('AI sedang menganalisis data...')+'</span></div></div>':''}</div>
  <div class="card aiqbar"><div class="aiq notr"><textarea id="aiq" rows="2" aria-label="Pertanyaan" placeholder="${esc(trS('Contoh: kenapa payment rate Reminder 1 turun minggu ini dan apa solusinya? Sertakan grafik.'))}" data-onkeydown="52">${esc(S.aiQ||'')}</textarea><button class="chip on" id="aisend" data-onclick="53" ${S.aiBusy?'disabled':''}>Kirim</button></div><div class="mut" style="font-size:11.5px;margin-top:6px">Enter untuk kirim, Shift+Enter untuk baris baru. AI bisa keliru, cek angka penting di tab terkait.</div></div>`;
  aiDraw();const th=$('aith');if(th&&T.length){const lastEl=th.lastElementChild;lastEl&&lastEl.scrollIntoView&&S.aiScroll&&(lastEl.scrollIntoView({block:'start'}),S.aiScroll=0)}}
function askAI(i){
  const q=i!=null?AIQ[i][1]:(($('aiq')||{}).value||'').trim();if(!q||S.aiBusy)return;const T=S.aiT=S.aiT||[];
  if(!(typeof google!=='undefined'&&google.script&&google.script.run)){T.push({role:'user',text:q},{role:'ai',err:trS('AI Insights aktif setelah dashboard di-deploy di Google Apps Script dan GEMINI_API_KEY diisi.')});S.aiQ='';render();return}
  const hist=T.filter(m=>!m.err).slice(-6).map(m=>({role:m.role==='user'?'user':'model',text:String(m.text).slice(0,2500)}));
  T.push({role:'user',text:q});S.aiQ='';S.aiBusy=1;S.aiScroll=1;render();
  const fin=()=>{S.aiBusy=0;S.aiScroll=1;if(S.tab==='ai')render()},at=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
  google.script.run.withSuccessHandler(t=>{T.push({role:'ai',text:t||'',at:at()});fin()}).withFailureHandler(e=>{T.push({role:'ai',err:String(e&&e.message||e)});fin()})
    .askAI(q,JSON.stringify(aiSummary()),LANG,TOKEN,JSON.stringify(hist));
}

/* ===== I18N: Indonesia / English (demo: kolom ketiga ikut English) ===== */
let LANG='id';try{LANG=localStorage.getItem('klLang')||'id'}catch(e){}if(LANG!=='en')LANG='id';
const MNS={id:['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],en:['January','February','March','April','May','June','July','August','September','October','November','December'],zh:['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']};
const LOC=()=>({id:'id-ID',en:'en-GB',zh:'zh-CN'})[LANG];
const DICT=[["Analis collection virtual.","Virtual collection analyst."],["Percakapan baru","New conversation"],["Pilih topik di atas atau ketik pertanyaan Anda di bawah.","Pick a topic above or type your question below."],["Enter untuk kirim, Shift+Enter untuk baris baru. AI bisa keliru, cek angka penting di tab terkait.","Enter to send, Shift+Enter for a new line. AI can be wrong; check key figures in the related tab."],["Jawaban disalin","Answer copied"],["Ringkasan","Summary"],["Analisis","Analysis"],["Range Ticket","Range Ticket"],["Real-time leaderboard","Real-time leaderboard"],["Tema","Theme"],["Otomatis","Auto"],["Terang","Light"],["Gelap","Dark"],["Sync sheet","Sync sheet"],["Fullscreen","Fullscreen"],["Salin ke Excel","Copy to Excel"],["Unduh CSV","Download CSV"],["Simpan PNG","Save PNG"],["Export PPT","Export PPT"],["Semua Team","All teams"],["Semua","All"],["All","All"],["Repay rate","Repay rate"],["Repay Rate","Repay Rate"],["Repay Bulan","Monthly repay"],["Total assign","Total assign"],["Total repay","Total repay"],["periode sama","same period"],["tgl","day"],["Pencapaian vs target","Achievement vs target"],["Pencapaian","Achievement"],["Target per agent","Target per agent"],["Belum ada target","No target yet"],["Belum ada data untuk bucket ini.","No data for this bucket yet."],["Belum ada data di bulan ini untuk pilihan ini.","No data this month for this selection."],["Belum ada data.","No data yet."],["Belum ada data","No data yet"],["Perlu perhatian","Needs attention"],["agent masih di bawah target","agents still below target"],["per agent","per agent"],["dari target","of target"],["repay untuk capai target","repay to reach target"],["kurang","short by"],["Semua bucket yang punya target sudah tercapai.","All buckets with targets are on target."],["Tren repay rate harian per bucket","Daily repay rate trend per bucket"],["Tren repay rate harian","Daily repay rate trend"],["semua bucket","all buckets"],["Ada bucket di data yang tidak dikenali:","Unrecognized buckets in data:"],["Nama bucket di sheet harus salah satu dari:","Bucket names in the sheet must be one of:"],["Baris dengan nama lain tidak ikut dihitung.","Rows with other names are not counted."],["Tanpa target","No target"],["Tercapai","Achieved"],["Mendekati","Close"],["Di bawah","Below"],["Harian","Daily"],["Mingguan","Weekly"],["poin","pts"],["dibanding","vs"],["New assign amount","New assign amount"],["New assign","New assign"],["Repaid amount","Repaid amount"],["Repay","Repay"],["Total call","Total call"],["Total Call","Total Call"],["Answer rate","Answer rate"],["Answer Rate","Answer Rate"],["Handle time","Handle time"],["Handle Times","Handle Times"],["dtk","sec"],["Tren harian:","Daily trend:"],["Klik kartu metrik di atas untuk mengganti grafik.","Click a metric card above to change the chart."],["periode sekarang","current period"],["pembanding","comparison"],["Sorotan","Highlights"],["Belum ada pembanding","No comparison yet"],["Butuh data hari sebelumnya.","Needs previous day data."],["Butuh data 7 hari sebelumnya.","Needs data from the previous 7 days."],["Penarik terbesar:","Biggest drag:"],["Pendorong terbesar:","Biggest driver:"],["terutama karena","mainly because"],["rate timnya sendiri","the team's own rate"],["porsi assign-nya bergeser","its assign share shifted"],["Volume kerja","Workload"],["Assign tumbuh lebih cepat dari call, beban per panggilan bertambah dan kemungkinan menekan repay rate.","Assign grew faster than calls; workload per call increased and likely pressured the repay rate."],["nasabah lebih sulit dihubungi","customers harder to reach"],["nasabah lebih mudah dihubungi","customers easier to reach"],["Kalimat \"kemungkinan\" adalah dugaan yang perlu dikonfirmasi ke tim.","Sentences with \"likely\" are assumptions to confirm with the team."],["Penyebab perubahan repay rate","Drivers of repay rate change"],["Per team","Per team"],["Per agent","Per agent"],["Kontribusi tiap team terhadap perubahan rate total","Each team's contribution to the total rate change"],["Kontribusi tiap agent terhadap perubahan rate total","Each agent's contribution to the total rate change"],["Merah menarik turun, hijau mendorong naik. Klik batang untuk rinciannya.","Red drags down, green pushes up. Click a bar for details."],["Rincian","Details"],["Rate mingguan per bucket","Weekly rate per bucket"],["Warna mengikuti target bucket bulan ini.","Colors follow this month's bucket targets."],["Selisih minggu terakhir","Last week change"],["Lihat tabel kontribusi lengkap (team dan agent)","View full contribution tables (team and agent)"],["Kontribusi per team","Contribution per team"],["Kontribusi per agent","Contribution per agent"],["Kontribusi total","Total contribution"],["Nama","Name"],["Rate sebelum","Rate before"],["Rate sekarang","Rate now"],["Efek rate sendiri","Own rate effect"],["Efek rate","Rate effect"],["Efek porsi assign","Assign share effect"],["Menarik rate total turun","Pulling total rate down"],["Mendorong rate total naik","Pushing total rate up"],["Menarik rate turun","Pulling rate down"],["Mendorong rate naik","Pushing rate up"],["Penyebab utama:","Main cause:"],["rate-nya sendiri turun.","its own rate fell."],["rate-nya sendiri naik.","its own rate rose."],["perubahan porsi assign-nya menekan rate total.","its assign share change pulled the total rate down."],["perubahan porsi assign-nya mengangkat rate total.","its assign share change lifted the total rate."],["Tidak ada perubahan berarti.","No significant change."],["Filter team performance","Team performance filter"],["Pilih Bucket","Select bucket"],["Wajib","Required"],["s/d","to"],["Mulai Tanggal","Start date"],["Sampai Tanggal","End date"],["Terapkan Filter","Apply filter"],["Team weekly performance","Team weekly performance"],["New tickets","New tickets"],["Completed","Completed"],["Gap performance","Gap performance"],["TOTAL BUCKET","TOTAL BUCKET"],["Grafik progress & comparison rate masing-masing team","Progress & comparison rate chart per team"],["Analisis trajektori / progress team","Trajectory analysis / team progress"],["Data aktif:","Active data:"],["Rate Akhir:","Final rate:"],["Tidak ada data untuk periode ini.","No data for this period."],["Tidak ada data.","No data."],["Filter matrix agent & bulan","Agent matrix & month filter"],["Pilih Bulan","Select month"],["Rate harian - per agent","Daily rate - per agent"],["hari data","days of data"],["Warna sel mengikuti target","Cell colors follow target"],["hijau capai","green = met"],["kuning","yellow"],["merah di bawah","red below"],["Warna sel relatif per hari","Cell colors relative per day"],["hijau tinggi","green high"],["merah rendah","red low"],["Agent Name","Agent Name"],["RATE HARIAN TEAM","TEAM DAILY RATE"],["PRODUKTIVITAS TEAM","TEAM PRODUCTIVITY"],["SEMUA","ALL"],["Produktivitas harian - per agent","Daily productivity - per agent"],["Handle times = rata-rata per hari, dalam detik. Total call = jumlah panggilan. Answer rate = connected call / total call. Warna relatif per hari: hijau tinggi, kuning menengah, merah rendah.","Handle times = daily average, in seconds. Total call = number of calls. Answer rate = connected calls / total calls. Colors relative per day: green high, yellow medium, red low."],["Bulan lampau: kolom Today kosong dan Monthly berisi sebulan penuh.","Past month: Today is empty and Monthly covers the full month."],["Monthly = sampai kemarin. Proyeksi = monthly + today (repay dan assign dijumlahkan). Gap = tambahan repay agar rate proyeksi menyamai #1.","Monthly = up to yesterday. Projection = monthly + today (repay and assign combined). Gap = extra repay needed for the projected rate to match #1."],["Rekap new ticket harian","Daily new ticket recap"],["Bucket AI hanya tampil di tab ini.","AI buckets only appear in this tab."],["Periode bulan","Month period"],["hari data, total","days of data, total"],["ticket","tickets"],["Tanggal","Date"],["Live Data Update","Live Data Update"],["Filter Team (Agent View)","Team filter (Agent View)"],["TEAM VIEW","TEAM VIEW"],["AGENT VIEW","AGENT VIEW"],["PERFORMANCE UPDATE","PERFORMANCE UPDATE"],["TEAMS","TEAMS"],["AGENTS","AGENTS"],["Today","Today"],["Monthly","Monthly"],["Proyeksi","Projection"],["Rank","Rank"],["Manager","Manager"],["tetap","top"],["Gap ke #1","Gap to #1"],["Gap","Gap"],["Bucket","Bucket"],["Team","Team"],["Agent","Agent"],["agent","agent"],["team","team"],["Bulan","Month"],["bulan","month"],["hari","days"],["Naik","Up"],["Turun","Down"],["naik","up"],["turun","down"],["dari","from"],["ke","to"],["Total","Total"],["Laporan performa collection","Collection performance report"],["Dibuat","Generated"],["Status","Status"],["Performa team","Team performance"],["Agent terbaik dan terendah","Top and bottom agents"],["Perubahan mingguan per bucket","Weekly change per bucket"],["7 hari sebelumnya","Previous 7 days"],["7 hari terakhir","Last 7 days"],["Perubahan","Change"],["Menyiapkan PPT...","Preparing PPT..."],["PPT diunduh","PPT downloaded"],["Gagal membuat PPT","Failed to create PPT"],["Gagal memuat library PPT","Failed to load PPT library"],["Data tersinkron","Data synced"],["Mode pratinjau: data simulasi","Preview mode: simulated data"],["Gagal memuat:","Failed to load:"],["Tabel disalin, tempel di Excel atau Sheets","Table copied, paste into Excel or Sheets"],["Gagal menyalin, coba Unduh CSV","Copy failed, try Download CSV"],["CSV diunduh","CSV downloaded"],["PNG disimpan","PNG saved"],["Gagal membuat PNG","Failed to create PNG"],["Target","Target"],["Kontribusi","Contribution"],["Bahasa","Language"],["Angka di bawah hanya Human (tanpa AI). Performa AI ada di tabel terpisah.","Figures below are Human only (excluding AI). AI performance is in a separate table."],["Terpisah dari Human. Kolom Human = bucket yang sama tanpa AI, sebagai pembanding.","Separate from Human. The Human column = the same bucket without AI, for comparison."],["Performa AI","AI performance"],["Repay rate AI","AI repay rate"],["Repay rate Human","Human repay rate"],["Selisih AI vs Human","AI vs Human gap"],["TOTAL AI","TOTAL AI"],["Angka di bawah hanya AI. Bandingkan dengan Human di tabel Performa AI.","Figures below are AI only. Compare with Human in the AI performance table."],
].map(x=>[x[0],x[1],x[1]]);
const DP=(...a)=>DICT.push(...a.map(x=>[x[0],x[1],x[1]]));
DP(["Per jam: pengingat & mode cuti","Hourly: reminders & leave mode"],["Sen-Jum","Mon-Fri"],["Sab ","Sat "],["Saat aktif: email pengingat hari ini tidak dikirim dan rekap per jam ditandai \"Cuti\".","When on: today's reminder emails are not sent and the hourly recap is marked \"Leave\"."],["Pisahkan dengan koma. Tambahkan email backup person.","Separate with commas. Add the backup person's email."],["Nonaktif - klik untuk aktifkan","Off - click to turn on"],["Aktif - klik untuk matikan","On - click to turn off"],["Per jam: pengingat &amp; mode cuti","Hourly: reminders &amp; leave mode"],["Pengingat aktif","Reminders on"],["Pengingat belum aktif (jalankan pasangPerJam)","Reminders off (run pasangPerJam)"],["Auto upload siap","Auto upload ready"],["Auto upload belum ada kunci (jalankan buatKunciUpload)","Auto upload has no key yet (run buatKunciUpload)"],["Jam pantau:","Tracked hours:"],["Untuk mengisi jam yang terlewat (cuti / tidak masuk). Di portal buka","To fill missed hours (leave / absent). In the portal open"],[", pilih Date dan Hour, klik Export All. Ulangi untuk tiap jam, lalu pilih semua file sekaligus di sini dan cek kolom Jam. Data_harian tidak diubah.",", choose Date and Hour, click Export All. Repeat for each hour, then select all files here at once and check the Hour column. Data_harian is not changed."],["Cek jam tiap file sesuai Hour yang dipilih di portal. Upload ulang jam yang sama akan mengganti snapshot lama.","Check each file's hour matches the Hour chosen in the portal. Re-uploading the same hour replaces the old snapshot."],["Mode cuti hari ini","Leave mode today"],["Email penerima pengingat","Reminder recipients"]);
DP(["Snapshot susulan","Backfill snapshot"],["Belum diisi","Not filled"],["Klik untuk pilih file (boleh banyak)","Click to choose files (multiple allowed)"],["Per jam","Hourly"],["Harian","Daily"],["Mingguan","Weekly"],["Tidak dipantau","Not tracked"],["Tidak ada upload","No upload"],["Cuti","Leave"],["Belum ada snapshot","No snapshots yet"],["Tren kumulatif per metrik","Cumulative trend by metric"],["Penurunan terbesar","Biggest drop"],["kenaikan terbesar","biggest gain"],["Semua metrik di atas pembanding","All metrics above comparison"],["Pembanding","Comparison"],["Rekap mingguan per jam","Weekly hourly recap"],["Nilai","Value"],["Jam","Hour"],["Per jam: pengingat &amp; mode cuti","Hourly: reminders &amp; leave mode"],["Mode cuti hari ini","Leave mode today"],["Email penerima pengingat","Reminder recipients"],["Simpan","Save"],["Tersimpan","Saved"],["Tidak ada snapshot pembanding di jam ini","No comparison snapshot at this hour"],["Gagal memuat bulan:","Failed to load month:"]);
DP(["User online","Online users"],["Memuat...","Loading..."],["offline (6 jam terakhir)","offline (last 6 hours)"],["Halaman","Page"],["Perangkat","Device"],["Online sejak","Online for"],["Aktivitas terakhir","Last activity"],["Keluarkan","Sign out user"],["Klik Keluarkan sekali lagi untuk konfirmasi","Click Sign out user again to confirm"],["Anda","You"],["Belum ada user aktif.","No active users yet."],["Riwayat login terakhir","Recent logins"],["Waktu","Time"],["Diperbarui","Updated"],["otomatis tiap 30 detik","auto-refresh every 30 seconds"],["baru saja","just now"],["mnt lalu","min ago"],["mnt","min"],["jam","h"],["dikeluarkan","signed out"],["Sesi habis, silakan login ulang.","Session expired, please sign in again."],["Tidak bisa mengeluarkan akun sendiri.","You can't sign yourself out here."]);
DP(["Total new ticket","Total new tickets"],["AI Insights","AI Insights"],["Tanya apa saja tentang performa collection. AI membaca ringkasan data bulan","Ask anything about collection performance. The AI reads the data summary for"],["yang sedang dipilih, termasuk target, tren 14 hari, team, dan agent.","(selected), including targets, 14-day trends, teams and agents."],["Kirim","Send"],["Jawaban","Answer"],["Belum ada pertanyaan.","No question yet."],["AI Insights aktif setelah dashboard di-deploy di Google Apps Script dan GEMINI_API_KEY diisi.","AI Insights works after the dashboard is deployed in Google Apps Script and GEMINI_API_KEY is set."],["AI sedang menganalisis data...","AI is analyzing the data..."],["Contoh: agent mana di Reminder 2 yang turun paling tajam minggu ini?","Example: which Reminder 2 agent dropped the most this week?"],["Ringkas performa collection bulan ini dan bucket mana yang perlu perhatian.","Summarize this month's collection performance and which buckets need attention."],["Agent mana yang perlu coaching dan kenapa?","Which agents need coaching and why?"],["Kenapa repay rate berubah dalam 7 hari terakhir?","Why did the repay rate change in the last 7 days?"],["Team mana yang berisiko tidak mencapai target bulan ini?","Which teams are at risk of missing this month's target?"]);
DP(["Kembali ke Team","Back to Team"],["Alert","Alerts"],["alert","alerts"],["di bawah target","below target"],["hari berturut-turut","days in a row"],["rate terakhir","latest rate"],["minggu ini","this week"],["7 hari terakhir vs sebelumnya","last 7 days vs previous"],["baru","only at"],["rate bulan berjalan","month-to-date rate"],["Atur batas alert","Alert thresholds"],["Hari berturut-turut di bawah target","Consecutive days below target"],["Penurunan rate team (poin)","Team rate drop (pts)"],["Penurunan answer rate (poin)","Answer rate drop (pts)"],["Tidak ada alert.","No alerts."],["Tutup","Close"],["Klik alert untuk membuka datanya.","Click an alert to open its data."],["repay rate","repay rate"],["answer rate","answer rate"]);
DP(["Klik team untuk melihat agentnya.","Click a team to see its agents."],["Lihat team di tab Agent","View team in Agent tab"]);
DP(["Format portal lama dan MOB Snapshot dikenali otomatis. Kalau portal mengganti nama kolom, tambahkan alias di bawah, satu per baris, dengan pola: nama kolom di file = nama kolom standar.","Old portal and MOB Snapshot formats are detected automatically. If the portal renames a column, add an alias below, one per line, as: column name in file = standard column name."],["Contoh:","Example:"]);
DP(["Data tersimpan ditampilkan, memperbarui...","Showing saved data, updating..."],["Data diperbarui","Data updated"]);
DP(["Format file","File format"],["Memuat...","Loading..."],["Upload terakhir:","Last upload:"],["Portal lama (lengkap)","Old portal (complete)"],["MOB Snapshot (tanpa PTP)","MOB Snapshot (no PTP)"],["kolom","columns"],["baris","rows"],["Dihitung otomatis:","Auto-calculated:"],["Kolom tidak ada di file (dikosongkan):","Columns missing from file (left blank):"],["Belum ada upload yang tercatat.","No upload recorded yet."],["Format portal lama dan MOB Snapshot dikenali otomatis. Kalau portal mengganti nama kolom, tambahkan alias di bawah (satu per baris):","Old portal and MOB Snapshot formats are detected automatically. If the portal renames a column, add an alias below (one per line):"],[", misalnya",", e.g."],["Simpan alias","Save aliases"],["Tersimpan","Saved"],["tanpa PTP","no PTP"],["PTP tidak ada di file MOB Snapshot","PTP is not in the MOB Snapshot file"],["PTP Rate \"-\" = jam dari file MOB Snapshot (tanpa PTP).","PTP Rate \"-\" = hour from a MOB Snapshot file (no PTP)."],["Isi tab Data_harian akan diganti dengan isi file. Format portal lama maupun MOB Snapshot terbaca otomatis (kolom dibaca dari namanya).","The Data_harian tab will be replaced with the file contents. Both old portal and MOB Snapshot formats are read automatically (columns are matched by name)."],["Baris di Data_Mentah dengan tanggal yang sama seperti di file akan diganti, tanggal baru ditambahkan di bawah. Tanggal lain tidak disentuh. Pakai file portal lama supaya PTP lengkap; file MOB Snapshot tetap bisa, tapi PTP kosong.","Data_Mentah rows with the same dates as the file are replaced; new dates are appended. Other dates are untouched. Use the old portal file so PTP is complete; a MOB Snapshot file also works, but PTP stays blank."]);
DP(["PTP dikosongkan (tidak ada di file).","PTP left blank (not in the file)."],["Upload ulang file portal lama untuk tanggal ini supaya PTP lengkap.","Re-upload the old portal file for this date to complete PTP."]);
DP(["Complete rate","Complete rate"]);
DP(["Internal","Internal"],["Vendor","Vendor"],["Sumber team","Team source"]);
DP(["Perlu perhatian","Needs attention"],["Status","Status"],["Kekurangan repay","Repay shortfall"],["agar rate bulan berjalan menyentuh target.","for the month-to-date rate to hit target."],["Rate bulan berjalan sudah di atas target.","Month-to-date rate is above target."],["Rate yang dibutuhkan sisa","Required rate for the remaining"],["Dengan asumsi assign tetap sekitar","Assuming assign stays around"],["per hari","per day"],["Rata-rata 7 hari terakhir","Last 7-day average"],["jadi perlu naik sekitar","so it needs to rise by about"],["dari performa sekarang.","from current performance."],["jadi target masih terkejar jika performa ini dipertahankan.","so the target is still reachable if this performance holds."],["Tren 7 hari","7-day trend"],["Penyumbang kekurangan terbesar:","Largest shortfall contributor:"],["dari total kekurangan team di","of the total team shortfall in"],["peringatan team minggu ini","team warnings this week"],["Team di","Teams in"],["Agent dengan kekurangan terbesar","Agents with the largest shortfall"],["Kekurangan","Shortfall"],["Kekurangan = tambahan repay agar rate sendiri menyentuh target bucket.","Shortfall = extra repay needed for its own rate to hit the bucket target."],["Klik nama team untuk melihat agentnya.","Click a team name to see its agents."],["vs target","vs target"],["Belum ada data","No data yet"],["Dengan laju harian sekarang, sekitar","At the current daily pace, about"],["agent diperkirakan mencapai target di akhir bulan.","agents are expected to hit target by month-end."]);
DP(["Data dimuat","Data loaded"]);
DP(["Masuk untuk melihat dashboard","Sign in to view the dashboard"],["Masuk","Sign in"],["Semua manager","All managers"],["Edit target bulanan","Edit monthly targets"],["Simpan target","Save targets"],["Target tersimpan","Targets saved"],["Menyimpan...","Saving..."],["Tanpa target","No target"],["Keluar","Sign out"],["Hanya akun ADMIN yang bisa membuka halaman ini.","Only ADMIN accounts can open this page."]);
DP(["AVG per agent","AVG per agent"],["Total new ticket","Total new tickets"],["Tampilan","View"],["Memuat grafik...","Loading chart..."],["Rata-rata new ticket per agent","Average new tickets per agent"]);
DP(["Upload Data_harian","Upload Data_harian"],["Klik untuk pilih file","Click to choose a file"],["atau seret file ke sini","or drag a file here"],["Membaca file...","Reading file..."],["baris masuk ke Data_harian","rows written to Data_harian"],["Data_harian diperbarui","Data_harian updated"],["Mengirim","Sending"],["baris ke Google Sheet...","rows to Google Sheet..."]);
DP(["Upload data","Upload data"],["Tujuan:","Target:"],["baris masuk ke Data_Mentah","rows written to Data_Mentah"],["mengganti","replacing"],["baris lama","old rows"],["Data_Mentah diperbarui","Data_Mentah updated"]);
DP(["Filter matrix agent & tanggal","Agent matrix & date filter"]);
DP(["Minggu (Senin-Sabtu):","Week (Mon-Sat):"]);
const RX=[[/(\d+) dari (\d+)/g,'$1 of $2','$1 of $2']];let DRX=null;
function trS(s){if(LANG==='id'||s==null)return s;if(!DRX)DRX=DICT.slice().sort((a,b)=>b[0].length-a[0].length).map(([a,e,z])=>[new RegExp('(?<![A-Za-z])'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])','g'),e,z]);
  const i=LANG==='en'?1:2;let o=String(s);RX.forEach(r=>{o=o.replace(r[0],r[i])});DRX.forEach(r=>{o=o.replace(r[0],r[i])});return o}
let TRD=false;function tr(root){if(!document.createTreeWalker||!root)return;if(LANG==='id'&&!TRD)return;if(LANG!=='id')TRD=true;const w=document.createTreeWalker(root,4);let n;
  while(n=w.nextNode()){const pt=n.parentNode&&n.parentNode.tagName;if(pt==='SCRIPT'||pt==='STYLE'||pt==='TEXTAREA'||(n.parentNode.closest&&n.parentNode.closest('.notr')))continue;if(n.__o==null){if(!/[A-Za-z]/.test(n.nodeValue))continue;n.__o=n.nodeValue}const v=trS(n.__o);if(n.nodeValue!==v)n.nodeValue=v}}

/* ===== EXPORT PPT (template profesional) ===== */
function loadPPTX(){return window.PptxGenJS?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
async function exportPPT(){
  try{await loadPPTX()}catch(e){toast('Gagal memuat library PPT');return}
  toast('Menyiapkan PPT...');
  try{await buildPPT(new PptxGenJS(),true);toast('PPT diunduh')}catch(e){console.error(e);toast('Gagal membuat PPT')}
}
async function buildPPT(P,save){
  P.layout='LAYOUT_WIDE';P.author='Kuro Loop';P.company='Kuro Loop';P.title='Kuro Collection - '+mName(S.month);
  const T=trS,m=S.month,mon=RAW.filter(inM),F='Segoe UI',FB='Segoe UI Semibold';
  const C={navy:'0B1220',navy2:'141C2E',ink:'1C1C1E',mut:'6E6E73',line:'E5E5EA',soft:'F5F6F8',acc:'0A84FF',ok:'1FA04A',warn:'E8930C',bad:'E5352B',neu:'8E8E93',pur:'AF52DE'};
  const SC={ok:C.ok,warn:C.warn,bad:C.bad,neu:C.neu};
  const lg=(document.querySelector('.logo')||{}).src,logo=lg&&/^data:/.test(lg)?lg.replace(/^data:/,''):null;
  const srcLbl=T(({all:'Semua team',int:'Internal',ven:'Vendor'})[SRC]),period=mName(m);
  const days=[...new Set(mon.map(r=>r.date))].sort(),last=days[days.length-1],L=last?ts(last):0;
  const pRange=last?`1 - ${fmtD(last)}`:'-';
  P.defineSlideMaster({title:'BODY',background:{color:'FFFFFF'},objects:[
    {rect:{x:0,y:0,w:13.33,h:0.08,fill:{color:C.acc}}},
    {line:{x:0.5,y:6.95,w:12.33,h:0,line:{color:C.line,width:0.75}}},
    {text:{text:'Kuro Collection  ·  '+period+'  ·  '+srcLbl,options:{x:0.5,y:7.0,w:8,h:0.3,fontFace:F,fontSize:9,color:C.mut}}},
    ...(logo?[{image:{data:logo,x:12.42,y:0.32,w:0.42,h:0.56}}]:[])],
    slideNumber:{x:12.3,y:7.0,w:0.55,h:0.3,fontFace:F,fontSize:9,color:C.mut,align:'right'}});
  const head=(sl,t,sub)=>{sl.addShape(P.ShapeType.rect,{x:0.5,y:0.42,w:0.07,h:0.5,fill:{color:C.acc},line:{color:C.acc}});
    sl.addText(T(t),{x:0.7,y:0.32,w:11,h:0.5,fontFace:FB,fontSize:24,bold:true,color:C.ink,margin:0});
    if(sub)sl.addText(T(sub),{x:0.7,y:0.8,w:11,h:0.3,fontFace:F,fontSize:11.5,color:C.mut,margin:0})};
  const cell=(t,o={})=>({text:String(t),options:{fontFace:o.b?FB:F,fontSize:o.fs||10.5,color:o.c||C.ink,bold:!!o.b,fill:o.f?{color:o.f}:undefined,align:o.a||'center',valign:'middle',margin:[2,6,2,6]}});
  const hdr=a=>a.map((t,i)=>cell(T(t),{b:1,c:'FFFFFF',f:C.navy2,fs:10,a:i===0?'left':'center'}));
  const zebra=(rows)=>rows.map((r,i)=>r.map(c=>(c.options.fill||i%2===0)?c:{...c,options:{...c.options,fill:{color:C.soft}}}));
  const tb=(sl,rows,y,colW,rh,x)=>sl.addTable(rows,{x:x||0.5,y,w:colW.reduce((a,b)=>a+b,0),colW,rowH:rh||0.34,border:{type:'solid',pt:0.5,color:C.line},autoPage:false});
  const pill=(txt,c)=>cell(txt,{b:1,c:'FFFFFF',f:c});
  const card=(sl,x,y,w,h,fill)=>sl.addShape(P.ShapeType.roundRect,{x,y,w,h,rectRadius:0.12,fill:{color:fill||C.soft},line:{color:C.line,width:0.5}});
  const arrow=d=>d==null?'-':(d>=0?'▲ ':'▼ ')+Math.abs(d).toFixed(1);

  /* 1. Cover */
  let sl=P.addSlide();sl.background={color:C.navy};
  sl.addShape(P.ShapeType.ellipse,{x:8.6,y:-2.2,w:7,h:7,fill:{color:C.acc,transparency:82},line:{color:C.acc,transparency:100}});
  sl.addShape(P.ShapeType.ellipse,{x:10.4,y:3.6,w:5,h:5,fill:{color:C.pur,transparency:85},line:{color:C.pur,transparency:100}});
  sl.addShape(P.ShapeType.rect,{x:0.8,y:3.05,w:0.9,h:0.06,fill:{color:C.acc},line:{color:C.acc}});
  if(logo)sl.addImage({data:logo,x:0.8,y:0.75,w:0.95,h:1.26});
  sl.addText('KURO COLLECTION',{x:0.8,y:2.3,w:9,h:0.4,fontFace:FB,fontSize:14,bold:true,color:'7FB8FF',charSpacing:4,margin:0});
  sl.addText(T('Laporan performa collection'),{x:0.8,y:3.25,w:10,h:0.9,fontFace:FB,fontSize:38,bold:true,color:'FFFFFF',margin:0});
  sl.addText(period+'  ·  '+srcLbl,{x:0.8,y:4.15,w:10,h:0.5,fontFace:F,fontSize:18,color:'C7D2E3',margin:0});
  sl.addText(T('Dibuat')+': '+new Date().toLocaleString(LOC(),{timeZone:'Asia/Jakarta',dateStyle:'long',timeStyle:'short'})+' WIB',{x:0.8,y:6.35,w:8,h:0.3,fontFace:F,fontSize:11,color:'8F9BB8',margin:0});
  sl.addText('Develop by Kuro Loop',{x:0.8,y:6.65,w:8,h:0.3,fontFace:F,fontSize:10,color:'5E6B85',margin:0});

  /* 2. Executive summary */
  const cut=Math.max(0,...mon.map(r=>+r.date.slice(8))),pm=prevM(m),c=mt(mon),pv=mt(RAW.filter(r=>r.date.startsWith(pm)&&+r.date.slice(8)<=cut));
  sl=P.addSlide({masterName:'BODY'});head(sl,'Ringkasan eksekutif',period+' · '+T('periode')+' '+pRange+' · vs '+mName(pm));
  const K=[['Repay rate',pc(rate(c)),rate(c)!=null&&rate(pv)!=null?(rate(c)-rate(pv))*100:null,' poin',C.acc],['Total assign',rpS(c.a),pv.a?(c.a-pv.a)/pv.a*100:null,'%',C.pur],['Total repay',rpS(c.r),pv.r?(c.r-pv.r)/pv.r*100:null,'%',C.ok],['Total new ticket',c.nt.toLocaleString('id-ID'),pv.nt?(c.nt-pv.nt)/pv.nt*100:null,'%',C.warn]];
  K.forEach(([l,v,d,u,col],i)=>{const x=0.5+i*3.12;card(sl,x,1.35,2.95,1.45,'FFFFFF');sl.addShape(P.ShapeType.rect,{x:x+0.2,y:1.55,w:0.06,h:0.32,fill:{color:col},line:{color:col}});
    sl.addText(T(l),{x:x+0.35,y:1.5,w:2.5,h:0.4,fontFace:F,fontSize:11,color:C.mut,margin:0});sl.addText(v,{x:x+0.2,y:1.9,w:2.7,h:0.55,fontFace:FB,fontSize:24,bold:true,color:C.ink,margin:0});
    sl.addText(d==null?'-':arrow(d)+T(u)+'  vs '+mName(pm),{x:x+0.2,y:2.42,w:2.7,h:0.3,fontFace:F,fontSize:10,bold:true,color:d==null?C.mut:d>=0?C.ok:C.bad,margin:0})});
  const ins=[],BS=BUCKETS.map(b=>{const o=sum(mon.filter(r=>r.bucket===b)),s=stat(b,o);return{b,o,s,t:(TARGETS[m]||{})[b]}}).filter(x=>x.o.a>0);
  const pT=BS.filter(x=>x.t&&x.t[0]==='p'),hit=pT.filter(x=>x.s.ach>=1),miss=pT.filter(x=>x.s.ach<1).sort((a,b)=>a.s.ach-b.s.ach);
  if(pT.length)ins.push(`${hit.length} ${T('dari')} ${pT.length} bucket ${T('sudah mencapai target')}${hit.length?' ('+hit.map(x=>x.b).join(', ')+')':''}.`);
  if(miss.length){const w=miss[0];ins.push(`${T('Bucket terjauh dari target')}: ${w.b} ${pc(rate(w.o))} vs ${pc(w.t[1],1)} (${Math.round(w.s.ach*100)}%).`);
    const g=miss.map(x=>({b:x.b,g:Math.max(0,x.t[1]*x.o.a-x.o.r)})).sort((a,b)=>b.g-a.g)[0];ins.push(`${T('Kekurangan repay terbesar')}: ${g.b} ${rp(g.g)}.`)}
  if(last){const c7=sum(RAW.filter(r=>ts(r.date)>L-7&&ts(r.date)<=L)),p7=sum(RAW.filter(r=>ts(r.date)>L-14&&ts(r.date)<=L-7));if(rate(c7)!=null&&rate(p7)!=null){const d=(rate(c7)-rate(p7))*100;ins.push(`${T('Tren 7 hari')}: ${d>=0?T('naik'):T('turun')} ${Math.abs(d).toFixed(2)} ${T('poin')} (${pc(rate(p7))} → ${pc(rate(c7))}).`)}}
  const Gt={};mon.forEach(r=>{const k=r.bucket+'|'+r.group,x=Gt[k]=Gt[k]||{b:r.bucket,g:r.group,a:0,r:0};x.a+=+r.assign||0;x.r+=+r.repay||0});
  const bestT=Object.values(Gt).map(x=>({...x,q:(TARGETS[m]||{})[x.b]&&(TARGETS[m]||{})[x.b][0]==='p'?rate(x)/(TARGETS[m][x.b][1]):null})).filter(x=>x.q!=null).sort((a,b)=>b.q-a.q)[0];
  if(bestT)ins.push(`${T('Team terbaik terhadap target')}: ${bestT.g} (${Math.round(bestT.q*100)}% ${T('dari target')}).`);
  ins.push(`${T('Alert aktif')}: ${ALN} (${T('team dan bucket yang perlu perhatian')}).`);
  card(sl,0.5,3.05,12.33,3.65,C.soft);
  sl.addText(T('Poin utama'),{x:0.8,y:3.2,w:6,h:0.4,fontFace:FB,fontSize:14,bold:true,color:C.ink,margin:0});
  sl.addText(ins.map(t=>({text:t,options:{bullet:{code:'25CF'},paraSpaceAfter:8}})),{x:0.8,y:3.65,w:11.7,h:2.9,fontFace:F,fontSize:13,color:C.ink,valign:'top',margin:0});

  /* 3. Achievement vs target */
  sl=P.addSlide({masterName:'BODY'});head(sl,'Pencapaian vs target',period+' · '+T('periode')+' '+pRange);
  if(pT.length)sl.addChart(P.ChartType.bar,[{name:T('Repay rate'),labels:pT.map(x=>x.b),values:pT.map(x=>+(rate(x.o)*100).toFixed(2))},{name:T('Target'),labels:pT.map(x=>x.b),values:pT.map(x=>+(x.t[1]*100).toFixed(2))}],
    {x:0.5,y:1.3,w:6.2,h:5.4,barDir:'col',barGrouping:'clustered',barGapWidthPct:60,chartColors:[C.acc,'C7C7CC'],showLegend:true,legendPos:'t',legendFontFace:F,legendFontSize:10,
     showValue:true,dataLabelFontSize:8,dataLabelFormatCode:'0.0"%"',valAxisLabelFormatCode:'0"%"',valAxisLabelFontSize:9,catAxisLabelFontSize:10,valGridLine:{color:'EEEEEE',size:0.5},catAxisLineShow:false,valAxisLineShow:false});
  const ar=[hdr(['Bucket','Repay rate','Target','Pencapaian','Status'])];
  BS.forEach(x=>{const t=x.t;ar.push([cell(x.b,{b:1,a:'left'}),cell(t&&t[0]!=='p'?rpS(x.o.r):pc(rate(x.o))),cell(!t?'-':t[0]==='p'?pc(t[1],1):rpS(t[1])+(t[0]==='a'?'/agent':'')),cell(x.s.ach!=null?Math.round(x.s.ach*100)+'%':'-'),pill(T(statLbl(x.s)),SC[x.s.c])])});
  tb(sl,zebra(ar),1.3,pT.length?[1.0,1.15,1.35,1.15,1.28]:[2,2.4,2.8,2.4,2.73],0.42,pT.length?6.9:0.5);

  /* 4. Trend (dua grafik: skala berbeda) */
  if(days.length){sl=P.addSlide({masterName:'BODY'});head(sl,'Tren repay rate harian per bucket',period);
    const ser=bs=>bs.filter(b=>mon.some(r=>r.bucket===b)).map(b=>{let lv=null;return{name:b,labels:days.map(d=>d.slice(8)),values:days.map(d=>{const o=sum(mon.filter(r=>r.bucket===b&&r.date===d));if(o.a>0)lv=+(o.r/o.a*100).toFixed(2);return lv==null?0:lv})}});
    const opt=(x,t)=>({x,y:1.65,w:6.05,h:5.05,showLegend:true,legendPos:'b',legendFontSize:9,legendFontFace:F,lineSize:2,lineDataSymbol:'circle',lineDataSymbolSize:4,valAxisLabelFormatCode:'0"%"',catAxisLabelFontSize:8,valAxisLabelFontSize:9,valGridLine:{color:'EEEEEE',size:0.5},chartColors:['0A84FF','30D158','FF9F0A','BF5AF2','64D2FF','FF375F','8E8E93'],showTitle:true,title:T(t),titleFontSize:12,titleFontFace:FB,titleColor:C.ink});
    const s1=ser(['Reminder 2','Reminder 1','Reminder 0']),s2=ser(['Collection 1','Collection 2','Collection 3','Collection 4','Collection 5','Collection 6','Collection 7']);
    if(s1.length)sl.addChart(P.ChartType.line,s1,opt(0.5,'Front-end (Reminder 2 s/d Reminder 0)'));if(s2.length)sl.addChart(P.ChartType.line,s2,opt(6.78,'Mid & back-end (Collection 1 s/d Collection 7)'))}

  /* 5. Team performance */
  const trs=[];BUCKETS.forEach(b=>{const L2=Object.values(Gt).filter(x=>x.b===b).sort((x,y)=>(rate(y)||0)-(rate(x)||0)),top=L2.length?rate(L2[0])||0:0,t=(TARGETS[m]||{})[b];
    L2.forEach((x,i)=>{const s=stat(b,x),cc=s.t&&s.t[0]==='p'?SC[s.c]:C.neu,dv=t&&t[0]==='p'&&rate(x)!=null?(rate(x)-t[1])*100:null;
      trs.push([cell(b,{b:1,a:'left'}),cell(x.g,{a:'left'}),cell(rp(x.a),{a:'right'}),cell(rp(x.r),{a:'right'}),pill(pc(rate(x)),cc),cell(dv==null?'-':(dv>=0?'+':'')+dv.toFixed(2)+' '+T('poin'),{c:dv==null?C.mut:dv>=0?C.ok:C.bad,b:1}),cell(i?(((rate(x)||0)-top)*100).toFixed(2)+' '+T('poin'):T('terbaik'),{c:i?C.bad:C.ok})])})});
  const per=13;for(let i=0;i<trs.length;i+=per){sl=P.addSlide({masterName:'BODY'});head(sl,'Performa team',period+(trs.length>per?' · '+(i/per+1)+'/'+Math.ceil(trs.length/per):''));
    tb(sl,zebra([hdr(['Bucket','Team','New assign','Repay','Repay rate','vs target','Gap ke #1']),...trs.slice(i,i+per)]),1.3,[1.0,3.0,2.15,2.1,1.25,1.4,1.43],0.38)}

  /* 6. Agent terbaik & terendah */
  const A={};mon.forEach(r=>{const k=r.bucket+'||'+r.agent,x=A[k]=A[k]||{b:r.bucket,n:r.agent,g:r.group,a:0,r:0};x.a+=+r.assign||0;x.r+=+r.repay||0});
  const ab=BUCKETS.map(b=>{const l=Object.values(A).filter(x=>x.b===b&&x.a>0).sort((x,y)=>rate(y)-rate(x));return l.length?{b,top:l.slice(0,3),bot:l.slice(-3).reverse()}:null}).filter(Boolean);
  for(let i=0;i<ab.length;i+=4){sl=P.addSlide({masterName:'BODY'});head(sl,'Agent terbaik dan terendah',period+' · Top 3 & Bottom 3');
    ab.slice(i,i+4).forEach((x,j)=>{const cx=0.5+(j%2)*6.22,cy=1.3+Math.floor(j/2)*2.75;card(sl,cx,cy,6.1,2.6,'FFFFFF');
      sl.addText(x.b,{x:cx+0.2,y:cy+0.12,w:3,h:0.35,fontFace:FB,fontSize:14,bold:true,color:C.ink,margin:0});
      const col=(lst,ox,lbl,clr)=>{sl.addText(T(lbl),{x:cx+ox,y:cy+0.5,w:2.8,h:0.28,fontFace:FB,fontSize:10,bold:true,color:clr,margin:0});
        const it=lst.length?lst.flatMap((a,k)=>[{text:`${k+1}. ${a.n}`,options:{fontSize:10.5,bold:true,color:C.ink,breakLine:true}},{text:`${a.g} · ${pc(rate(a))}`,options:{fontSize:9,color:C.mut,breakLine:true,paraSpaceAfter:5}}]):[{text:'-'}];
        sl.addText(it,{x:cx+ox,y:cy+0.8,w:2.8,h:1.7,fontFace:F,valign:'top',margin:0})};
      col(x.top,0.2,'Top 3',C.ok);col(x.bot,3.15,'Bottom 3',C.bad)})}

  /* 7. Perubahan mingguan */
  if(last){const wr=[],cd=[];BUCKETS.forEach(b=>{const br=RAW.filter(r=>r.bucket===b),c7=sum(br.filter(r=>ts(r.date)>L-7&&ts(r.date)<=L)),p7=sum(br.filter(r=>ts(r.date)>L-14&&ts(r.date)<=L-7));if(c7.a<=0)return;
      const d=rate(p7)!=null?(rate(c7)-rate(p7))*100:null;cd.push({b,d});wr.push([cell(b,{b:1,a:'left'}),cell(pc(rate(p7))),cell(pc(rate(c7))),pill(d==null?'-':arrow(d)+' '+T('poin'),d==null?C.neu:d>=0?C.ok:C.bad)])});
    sl=P.addSlide({masterName:'BODY'});head(sl,'Perubahan mingguan per bucket',fmtD(dstr(L-13))+' - '+fmtD(dstr(L-7))+'  vs  '+fmtD(dstr(L-6))+' - '+fmtD(last));
    tb(sl,zebra([hdr(['Bucket','7 hari sebelumnya','7 hari terakhir','Perubahan']),...wr]),1.3,[1.2,1.65,1.65,1.55],0.42);
    const v=cd.filter(x=>x.d!=null);if(v.length)sl.addChart(P.ChartType.bar,[{name:T('Perubahan'),labels:v.map(x=>x.b),values:v.map(x=>+x.d.toFixed(2))}],{x:6.7,y:1.3,w:6.13,h:5.4,barDir:'bar',chartColors:v.map(x=>x.d>=0?C.ok:C.bad),showValue:true,dataLabelFontSize:8,dataLabelFormatCode:'0.00',valAxisLabelFontSize:9,catAxisLabelFontSize:10,valGridLine:{color:'EEEEEE',size:0.5},showLegend:false,showTitle:true,title:T('Perubahan')+' ('+T('poin')+')',titleFontSize:12,titleFontFace:FB})}

  /* 8. Perlu perhatian */
  if(ALERTS.length){const g={};ALERTS.forEach(a=>{if(a.kind==='bucket'){(g['B|'+a.bk]=g['B|'+a.bk]||{t:a.bk,l:[],lvl:a.lvl}).l.push(a.h);return}const k=a.bk+'|'+a.tm,x=g[k]=g[k]||{t:a.tm+' ('+a.bk+')',l:[],ag:0,lvl:'warn'};if(a.kind==='agent')x.ag++;else x.l.push(a.sh);if(a.lvl==='bad')x.lvl='bad'});
    const rows=Object.values(g).map(x=>[pill(x.lvl==='bad'?'!':'▼',x.lvl==='bad'?C.bad:C.warn),cell(x.t,{a:'left',b:1}),cell([...(x.ag?[x.ag+' '+T('agent di bawah target')]:[]),...x.l].join(' · '),{a:'left'})]).slice(0,13);
    sl=P.addSlide({masterName:'BODY'});head(sl,'Perlu perhatian',T('Team dan bucket yang perlu ditindaklanjuti'));tb(sl,zebra([hdr(['','Team / bucket','Catatan']),...rows]),1.3,[0.5,3.6,8.23],0.38)}

  /* 9. Definisi */
  sl=P.addSlide({masterName:'BODY'});head(sl,'Definisi & catatan');
  const defs=[['Repay rate','Real repay amount / New assign amount.'],['Complete rate','Completed tickets / New tickets.'],['Answer rate','Connected calls / Total calls.'],['Pencapaian','Repay rate dibagi target bucket bulan berjalan.'],['Gap ke #1','Selisih repay rate terhadap team terbaik di bucket yang sama.'],['Sumber data','Google Sheet Data_Mentah & Data_harian, filter: '+srcLbl+'.']];
  tb(sl,zebra([hdr(['Istilah','Penjelasan']),...defs.map(d=>[cell(T(d[0]),{b:1,a:'left'}),cell(T(d[1]),{a:'left'})])]),1.3,[2.6,9.73],0.5);
  if(save)await P.writeFile({fileName:'Kuro-Collection-'+m+'.pptx'});
  return P;
}

/* ===== DROPDOWN KUSTOM (gaya menu iOS/macOS) ===== */
const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
let CS_OPEN=null;
function enhanceSelects(root){(root||document).querySelectorAll('select').forEach(sel=>{
  let w=sel.parentNode;
  if(!sel.dataset.cs){sel.dataset.cs='1';w=document.createElement('span');w.className='cs'+(sel.classList.contains('wide')?' cs-wide':'');
    sel.parentNode.insertBefore(w,sel);w.appendChild(sel);sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
    const b=document.createElement('button');b.type='button';b.className='cs-btn';b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-label',sel.getAttribute('aria-label')||'');
    b.innerHTML='<span class="cs-lbl"></span>'+CHEV;b.onclick=e=>{e.stopPropagation();csToggle(sel,b)};
    b.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();csToggle(sel,b,true)}};w.appendChild(b)}
  const o=sel.options[sel.selectedIndex],l=w.querySelector('.cs-lbl');if(l)l.textContent=o?o.textContent:'';
})}
function csClose(){if(CS_OPEN){CS_OPEN.m.remove();CS_OPEN.b.setAttribute('aria-expanded','false');CS_OPEN.b.classList.remove('open');CS_OPEN=null}}
function csToggle(sel,b,focus){
  if(CS_OPEN&&CS_OPEN.b===b){csClose();return}csClose();
  const m=document.createElement('div');m.className='cs-menu';m.setAttribute('role','listbox');
  [...sel.options].forEach((o,i)=>{const it=document.createElement('button');it.type='button';it.className='cs-opt'+(i===sel.selectedIndex?' sel':'');it.setAttribute('role','option');it.setAttribute('aria-selected',String(i===sel.selectedIndex));
    it.innerHTML='<span></span><i>&#10003;</i>';it.firstChild.textContent=o.textContent;
    it.onclick=e=>{e.stopPropagation();csClose();if(sel.selectedIndex!==i){sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}))}enhanceSelects(sel.parentNode.parentNode||document);b.focus()};m.appendChild(it)});
  m.onkeydown=e=>{const its=[...m.querySelectorAll('.cs-opt')],k=its.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(its[k+1]||its[0]).focus()}else if(e.key==='ArrowUp'){e.preventDefault();(its[k-1]||its[its.length-1]).focus()}else if(e.key==='Escape'){csClose();b.focus()}};
  document.body.appendChild(m);const r=b.getBoundingClientRect(),mw=Math.max(r.width,m.offsetWidth);
  let left=Math.min(r.left,innerWidth-mw-8),top=r.bottom+6;if(top+m.offsetHeight>innerHeight-8&&r.top-m.offsetHeight-6>8)top=r.top-m.offsetHeight-6;
  m.style.cssText=`left:${Math.max(8,left)}px;top:${top}px;min-width:${r.width}px`;
  b.setAttribute('aria-expanded','true');b.classList.add('open');CS_OPEN={m,b};
  CS_OPEN.t=Date.now();const s=m.querySelector('.sel')||m.firstChild;if(s){m.scrollTop=Math.max(0,s.offsetTop-m.clientHeight/2);if(focus)s.focus({preventScroll:true})}
}
document.addEventListener('click',e=>{if(CS_OPEN&&!CS_OPEN.m.contains(e.target))csClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')csClose()});
window.addEventListener('resize',()=>{if(CS_OPEN&&Date.now()-CS_OPEN.t>400)csClose()});document.addEventListener('scroll',e=>{if(CS_OPEN&&Date.now()-CS_OPEN.t>400&&!CS_OPEN.m.contains(e.target))csClose()},true);

function render(){
  if(UBK()&&(S.tab==='ai'||S.tab==='adm'))S.tab='ring';
  $('nav').innerHTML=TABS.filter(x=>(x[0]!=='adm'||isAdmin())&&(x[0]!=='ai'||!UBK())).map(([k,l])=>`<button class="${S.tab===k?'on':''}" data-onclick="54" data-h54a0="${k}" data-tab="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${NICO[k]||''}</svg><span>${l}</span></button>`).join('');{const T=TABS.find(x=>x[0]===S.tab);if($('ptitle')){$('ptitle').textContent=T?T[1]:'';$('psub').textContent=mName(S.month||months()[0])+' · '+({all:'Semua team',int:'Internal',ven:'Vendor'})[SRC]+(S.bucket&&S.bucket!=='all'&&['ring','ana','team','lb'].includes(S.tab)?' · '+S.bucket:'')}}
  const ms=months();if(!S.month||!ms.includes(S.month))S.month=ms[0];
  if(ALLM&&!MLEGACY&&GS()){const need=[S.month,prevM(S.month)].filter(m=>ALLM.includes(m)&&!MPART[m]);if(need.length){if(!MREQ){MREQ=true;ensureMonths(need)}if(need.includes(S.month)){$('msel').innerHTML=ms.map(m=>`<option value="${m}" ${m===S.month?'selected':''}>${mName(m)}</option>`).join('');return}}}
  computeAlerts();
  $('msel').innerHTML=ms.map(m=>`<option value="${m}" ${m===S.month?'selected':''}>${mName(m)}</option>`).join('');
  ({ring:vRing,ana:vAna,team:vTeam,matrix:vMatrix,rt:vRt,lb:vLb,jam:vJam,ai:vAi,adm:vAdmin})[S.tab]();if(!['team','matrix','lb'].includes(S.tab))$('view').insertAdjacentHTML('afterbegin','<div class="row" style="justify-content:flex-end;margin-bottom:8px"><button class="chip" data-onclick="55">&#x26F6; Fullscreen</button></div>');renderAlerts();decorate();enhanceSelects(document);tr(document.body);
}

/* ===== DATA ===== */
const normB=b=>{const x=String(b||'').trim().replace(/[._–—]/g,'-').replace(/\s+/g,' '),u=x.toUpperCase(),hit=BUCKETS.find(k=>k.toUpperCase()===u);return hit||x};
function applyData(res){
  RAW=(res.monthly||[]).filter(r=>r.date).map(r=>({...r,bucket:normB(r.bucket)}));LIVE=(res.daily||[]).map(r=>({...r,bucket:normB(r.bucket)}));
  const mn=x=>{x=String(x||'').trim();return /^[A-Za-z][A-Za-z .'-]*$/.test(x)?(x.length<=3?x.toUpperCase():x.charAt(0).toUpperCase()+x.slice(1).toLowerCase()):'-'};const vf=r=>({...r,manager:mn(r.manager),vendor:r.vendor!=null?!!r.vendor:/^vendor$/i.test(String(r.manager||'').trim())});RAW0=RAW.map(vf);LIVE0=LIVE.map(vf);{const have=new Set(RAW0.map(r=>r.date));RAW0=RAW0.concat(LIVE0.filter(r=>r.date&&!have.has(r.date)))}mgrOptions();srcApply();
  UNK=[...new Set(RAW.map(r=>r.bucket))].filter(b=>b&&!BUCKETS.includes(b)&&!/ AI$/.test(b));
  if(res.targets&&res.targets.length){const T={};res.targets.forEach(x=>{const m=String(x.month).slice(0,7),isA=/agent/i.test(x.type||''),isN=isA||/nom/i.test(x.type||'');let v=+x.value;if(!isN&&v>1)v/=100;(T[m]=T[m]||{})[x.bucket]=[isA?'a':isN?'n':'p',v]});TARGETS=T}
  if(!QUIET)render();
}
function demo(){
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const out=[],spec=[['Reminder 2',.36,'ALFA'],['Reminder 1',.38,'ALFA'],['Reminder 0',.36,'ALFA'],['Collection 1',.15,'ALFA'],['Collection 2',.08,'ALFA'],['Collection 3',.045,'ALFA'],['Collection 4',.1,'ALFA'],['Collection 5',.03,'Vendor'],['Collection 6',.02,'Vendor'],['Collection 7',.01,'Vendor']];
  const names=['ARKA','BELLA','CAKRA','DINDA','EZRA','FARA'];
  const TLN=['ELANG','RAJAWALI','MERPATI','KENARI','CAMAR','NURI','BANGAU','KUTILANG','JALAK','MERAK','BELIBIS','PELIKAN','GELATIK','CENDRAWASIH','KAKATUA','MALEO','ANGSA','PIPIT','BEO','TEKUKUR'],gname=(b,gi)=>b+' '+TLN[BUCKETS.indexOf(b)*2+gi]+' TEAM';
  ['2026-09',2026-10].forEach(()=>0);
  [['2026-09',30],['2026-10',22]].forEach(([m,n])=>spec.forEach(([b,base,mg])=>[0,1].forEach(gi=>names.slice(gi*3,gi*3+3).forEach(a=>{
    for(let d=1;d<=n;d++){const as=Math.round((30+rnd()*50)*1e6/1e5)*1e5;out.push({date:`${m}-${String(d).padStart(2,'0')}`,agent:a+' '+b,group:gname(b,gi),bucket:b,newTicket:8+Math.floor(rnd()*8),completedTicket:3+Math.floor(rnd()*4),assign:as,repay:Math.round(as*Math.max(0,base+(gi?-.04:.03)+(rnd()-.5)*.2)),handleTimes:260+Math.floor(rnd()*60),totalCall:90+Math.floor(rnd()*60),connectedCall:50+Math.floor(rnd()*40),manager:mg})}}))));
  const live=[];spec.forEach(([b,base,mg])=>[0,1].forEach(gi=>names.slice(gi*3,gi*3+3).forEach(a=>{const as=Math.round((5+rnd()*8)*1e6);live.push({agent:a+' '+b,group:gname(b,gi),bucket:b,assign:as,repay:Math.round(as*(base*.6+rnd()*.1)),totalCall:20+Math.floor(rnd()*40),hour:'2026-10-23 11:00',manager:mg})})));
  return{monthly:out,daily:live};
}
function unpack(res){
  if(typeof res==='string')res=JSON.parse(res);
  if(!res||res.fmt!=='c1')return res||{};
  const D=res.dict,K=['date','agent','group','bucket','rtb','manager','vendor','newTicket','completedTicket','assign','repay','handleTimes','totalCall','connectedCall','hour'];
  const f=a=>({date:D[a[0]],agent:D[a[1]],group:D[a[2]],bucket:D[a[3]],rtb:D[a[4]],manager:D[a[5]],vendor:!!a[6],newTicket:a[7],completedTicket:a[8],assign:a[9],repay:a[10],handleTimes:a[11],totalCall:a[12],connectedCall:a[13],hour:D[a[14]]||undefined,ptp:a[15]||0,ptpRepay:a[16]||0});
  return{monthly:res.monthly.map(f),daily:res.daily.map(f),targets:res.targets,at:res.at};
}
let LOADED=false;
function skeleton(){$('view').innerHTML='<div class="kpis">'+'<div class="kpi sk"></div>'.repeat(4)+'</div><div class="card sk" style="height:220px"></div><div class="card sk" style="height:320px"></div>'}
/* ===== Cache browser (IndexedDB): data bulan disimpan di perangkat supaya buka & ganti bulan instan ===== */
const BCV='v2',bcU=()=>USER&&USER.bk&&USER.bk.length?'bk:'+USER.bk.join(',')+':':'';let BCDB=null,BCOK=true,MSTR={},MAGE={},PREF=false;
function bcOpen(){if(BCDB||!BCOK)return Promise.resolve(BCDB);
  return new Promise(res=>{let done=false;const fin=d=>{if(!done){done=true;BCDB=d;if(!d)BCOK=false;res(d)}};setTimeout(()=>fin(null),1500);
    try{const r=indexedDB.open('klcache',1);r.onupgradeneeded=()=>{try{r.result.createObjectStore('kv')}catch(e){}};r.onsuccess=()=>fin(r.result);r.onerror=()=>fin(null);r.onblocked=()=>fin(null)}catch(e){fin(null)}})}
function bcGet(k){return bcOpen().then(db=>db?new Promise(res=>{try{const q=db.transaction('kv').objectStore('kv').get(BCV+bcU()+k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}}):null)}
function bcSet(k,v){return bcOpen().then(db=>{if(db)try{db.transaction('kv','readwrite').objectStore('kv').put(v,BCV+bcU()+k)}catch(e){}})}
function bcClear(){return bcOpen().then(db=>{if(db)try{db.transaction('kv','readwrite').objectStore('kv').clear()}catch(e){}})}
const curMon=()=>todayWIB().slice(0,7);
/* Masukkan hasil getBulan ke memori + simpan ke cache browser. Hasil: true kalau isinya berubah. */
function ingest(res,toMem){
  if(typeof res==='string')res=JSON.parse(res);
  let changed=false;ALLM=res.months||ALLM;
  (res.loaded||[]).forEach((m,i)=>{const str=res.parts[i];if(MSTR[m]!==str)changed=true;MSTR[m]=str;MAGE[m]=Date.now();
    if(toMem!==false||MPART[m])MPART[m]=unpack(str).monthly;bcSet('m:'+m,{s:str,t:Date.now()})});
  const lk=JSON.stringify([res.live&&res.live.dict,res.live&&res.live.daily,res.live&&res.live.targets]);if(lk!==MSTR._live){changed=true;MSTR._live=lk}
  MLIVE=unpack(res.live);MLIVE._today=res.today;bcSet('meta',{months:ALLM,live:res.live,today:res.today,t:Date.now()});
  return changed}
function assemble(){const today=(MLIVE&&MLIVE._today)||todayWIB(),live=(MLIVE&&MLIVE.daily)||[];let mon=[];Object.keys(MPART).sort().forEach(m=>{mon=mon.concat(MPART[m])});
  if(live.length)mon=mon.filter(r=>r.date<today);
  return{monthly:mon,daily:live,targets:MLIVE?MLIVE.targets:[],at:MLIVE?MLIVE.at:''}}
function mergeBulan(res){ingest(res);return assemble()}
/* Ambil bulan dari cache browser ke memori. Hasil: daftar bulan yang belum ada di cache. */
async function fromCache(list,withMeta){
  if(withMeta){const meta=await bcGet('meta');if(!meta)return list;ALLM=meta.months;MLIVE=unpack(meta.live);MLIVE._today=meta.today;MLIVE._t=meta.t;MSTR._live=JSON.stringify([meta.live&&meta.live.dict,meta.live&&meta.live.daily,meta.live&&meta.live.targets])}
  const got=await Promise.all(list.map(m=>MPART[m]?{s:MSTR[m],t:MAGE[m]}:bcGet('m:'+m)));const miss=[];
  list.forEach((m,i)=>{const g=got[i];if(g&&g.s){if(!MPART[m])MPART[m]=unpack(g.s).monthly;MSTR[m]=g.s;MAGE[m]=g.t}else miss.push(m)});return miss}
/* Bulan perlu diperbarui dari server? (bulan ini & bulan lalu selalu; bulan lama kalau cache > 6 jam) */
const stale=m=>{const c=curMon();return m>=prevM(c)||!MAGE[m]||Date.now()-MAGE[m]>6*36e5};
/* Perbarui di belakang layar tanpa mengganggu: render ulang hanya kalau data berubah, posisi scroll dijaga */
function bgRefresh(list,msg,cb){if(!GS()||MLEGACY||!list.length)return;const b=$('sync');if(b)b.classList.add('busy');
  google.script.run.withSuccessHandler(r=>{if(b)b.classList.remove('busy');const ch=ingest(r);if(ch){quietApply();toast(msg||'Data diperbarui')}PREF||prefetch();cb&&cb()})
    .withFailureHandler(e=>{if(b)b.classList.remove('busy');const m=String(e&&e.message||e);if(/sesi|login/i.test(m)){TOKEN='';USER=null;try{sessionStorage.clear()}catch(x){}userChip();showLogin(m)}}).getBulan(TOKEN,list,false)}
function quietApply(){const y=window.scrollY,busy=['ai','adm'].includes(S.tab)&&document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if(busy){QUIET=true;applyData(assemble());QUIET=false;return}applyData(assemble());requestAnimationFrame(()=>window.scrollTo(0,y))}
let QUIET=false;
/* Ganti bulan: cache browser dulu (instan), server hanya untuk yang belum ada / perlu diperbarui */
async function ensureMonths(need){
  const main=S.month,miss=await fromCache(need,false);
  if(!miss.length){MREQ=false;applyData(assemble());const old=need.filter(stale);if(old.length)bgRefresh(old);return}
  if(miss.includes(main)){skeleton();loadMonths(miss,false);return}
  // bulan utama sudah ada: tampilkan dulu, bulan pembanding diambil di belakang layar
  applyData(assemble());
  google.script.run.withSuccessHandler(r=>{MREQ=false;ingest(r);quietApply()}).withFailureHandler(()=>{MREQ=false}).getBulan(TOKEN,miss,false)}
/* Ambil 3 bulan sebelumnya di belakang layar (hanya disimpan ke cache, tidak membebani tampilan) */
async function prefetch(){if(PREF||!ALLM||!GS()||MLEGACY)return;PREF=true;
  const base=S.month||curMon(),cand=ALLM.filter(m=>m<prevM(base)).sort().reverse().slice(0,3);if(!cand.length)return;
  const have=await Promise.all(cand.map(m=>bcGet('m:'+m))),list=cand.filter((m,i)=>!have[i]||Date.now()-have[i].t>6*36e5);if(!list.length)return;
  const go=()=>google.script.run.withSuccessHandler(r=>ingest(r,false)).withFailureHandler(()=>{}).getBulan(TOKEN,list,false);
  (window.requestIdleCallback||(f=>setTimeout(f,1500)))(go)}
function loadMonths(list,force){
  const b=$('sync');
  google.script.run.withSuccessHandler(r=>{MREQ=false;if(b){b.disabled=false;b.classList.remove('busy')}const d=mergeBulan(r);applyData(d);LOADED=true})
    .withFailureHandler(e=>{MREQ=false;if(b){b.disabled=false;b.classList.remove('busy')}toast('Gagal memuat bulan: '+e.message)}).getBulan(TOKEN,list,!!force)}
function loadLegacy(force,done){
  google.script.run.withSuccessHandler(r=>{done();const d=unpack(r);applyData(d);LOADED=true;toast(force?'Data tersinkron':'Data dimuat'+(d.at?' ('+d.at+')':''))})
    .withFailureHandler(e=>{done();if(/sesi|login/i.test(e.message)){TOKEN='';USER=null;try{sessionStorage.clear()}catch(x){}userChip();showLogin(e.message)}else toast('Gagal memuat: '+e.message)}).getRawDataForDashboard(!!force,TOKEN)}
function load(force){
  const b=$('sync');b.disabled=true;b.classList.add('busy');if(!LOADED)skeleton();
  const done=()=>{b.disabled=false;b.classList.remove('busy')};
  if(typeof google!=='undefined'&&google.script&&google.script.run){
    if(MLEGACY)return loadLegacy(force,done);
    const cur=todayWIB().slice(0,7),m=S.month||cur,list=[m,prevM(m)];if(force){MPART={};MSTR={}}
    if(!force&&!LOADED){fromCache(list,true).then(miss=>{
      if(!miss.length&&MLIVE){done();applyData(assemble());LOADED=true;toast(trS('Data tersimpan ditampilkan, memperbarui...'));bgRefresh(list.filter(stale).length?list:[m])}
      else serverLoad()});return}
    serverLoad();
    function serverLoad(){google.script.run.withSuccessHandler(r=>{done();const d=mergeBulan(r);if(force){PJ=null;PJW=null}applyData(d);LOADED=true;toast(force?'Data tersinkron':'Data dimuat'+(d.at?' ('+d.at+')':''));prefetch()})
      .withFailureHandler(e=>{const msg=String(e&&e.message||e);
        if(/getBulan/i.test(msg)){MLEGACY=true;return loadLegacy(force,done)}   // Code.gs lama: muat semua seperti dulu
        done();if(/sesi|login/i.test(msg)){TOKEN='';USER=null;try{sessionStorage.clear()}catch(x){}userChip();showLogin(msg)}else toast('Gagal memuat: '+msg)}).getBulan(TOKEN,list,!!force)}
  }else{setTimeout(()=>{done();applyData(demo());LOADED=true;toast('Mode pratinjau: data simulasi')},300)}
}
$('msel').onchange=e=>{S.month=e.target.value;render()};
$('sync').onclick=()=>load(true);
const MQ=matchMedia('(prefers-color-scheme: dark)'),TL={auto:'Otomatis',light:'Terang',dark:'Gelap'};
let TM='auto';try{TM=localStorage.getItem('klTheme')||'auto'}catch(e){}
function applyTheme(){document.documentElement.dataset.theme=TM==='auto'?(MQ.matches?'dark':'light'):TM;$('theme').textContent='Tema: '+TL[TM]}
$('theme').onclick=()=>{TM={auto:'light',light:'dark',dark:'auto'}[TM];try{localStorage.setItem('klTheme',TM)}catch(e){}applyTheme();render()};
MQ.addEventListener('change',()=>{if(TM==='auto'){applyTheme();render()}});
applyTheme();
function tick(){const n=new Date(),z='Asia/Jakarta';
  $('clk-d').textContent=n.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:z});
  $('clk-t').textContent=n.toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:z})+' WIB'}
tick();setInterval(tick,1000);
MN=MNS[LANG];document.documentElement.lang=LANG==='zh'?'zh-CN':LANG;$('lsel').value=LANG;$('ssel').value=SRC;enhanceSelects(document);$('mgsel').onchange=e=>{MGR=e.target.value;try{localStorage.setItem('klMgr',MGR)}catch(x){}srcApply();render()};$('ssel').onchange=e=>{SRC=e.target.value;try{localStorage.setItem('klSrc',SRC)}catch(x){}srcApply();render()};
$('lsel').onchange=e=>{LANG=e.target.value;try{localStorage.setItem('klLang',LANG)}catch(x){}MN=MNS[LANG];document.documentElement.lang=LANG==='zh'?'zh-CN':LANG;tick();render()};
$('pptb').onclick=exportPPT;$('bell').onclick=()=>toggleAlerts();
/* ===== PER JAM (snapshot Data_harian tiap jam, tab "Per jam") ===== */
let PJ=null,PJW=null,PJREQ='',PJERR='';
const PJM=[['repay','Repay Rate',a=>a.as?a.rp/a.as:null],['ans','Answer Rate',a=>a.tc?a.cc/a.tc:null],['ptp','PTP Rate',a=>a.pn?a.p/a.pn:null],['comp','Completed Rate',a=>a.nt?a.ct/a.nt:null]];
const hh=h=>String(h).padStart(2,'0')+':00';
const pjSat=d=>new Date(d+'T00:00:00Z').getUTCDay()===6;
const pjDow=d=>['Min','Sen','Sel','Rab','Kam','Jum','Sab'][new Date(d+'T00:00:00Z').getUTCDay()];
const pjDL=d=>pjDow(d)+' '+(+d.slice(8))+' '+mName(d.slice(0,7)).split(' ')[0].slice(0,3);
const pjNowH=()=>+new Date(Date.now()+252e5).toISOString().slice(11,13);
function pjDemo(mode,ref){
  const today=todayWIB(),addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const mk=(d,upto)=>{const out=[];const teams=[['Reminder 2','Reminder 2 Tim Elang'],['Reminder 2','Reminder 2 Tim Rajawali'],['Reminder 0','Reminder 0 Tim Merpati'],['Collection 1','Collection 1 Tim Kenari'],['Collection 3','Collection 3 Tim Camar']];
    for(let h=9;h<=upto;h++)teams.forEach(([b,t],i)=>{const f=(h-8)/13,as=4e9*(1+i*.1),q=[.37,.36,.37,.155,.045][i]*(.9+rnd()*.2);
      out.push([d,h,b,t,'Human','ALFA',20,Math.round(2500*(.4+f*.6)),Math.round(2500*q*f*1.1),as,Math.round(as*q*Math.pow(f,.8)),Math.round(9000*f),Math.round(9000*f*(.28+rnd()*.06)),Math.round(2500*.18*f*(.9+rnd()*.2)),0,0,'demo','']);});return out};
  if(mode==='minggu'){const dw=new Date(ref+'T00:00:00Z').getUTCDay(),mon=addD(ref,dw===0?-6:1-dw),days=[0,1,2,3,4,5].map(i=>addD(mon,i));let rows=[];days.concat([addD(mon,-2)]).forEach(d=>{if(d<=today)rows=rows.concat(mk(d,d===today?Math.min(pjNowH(),21):(pjSat(d)?14:21)))});
    return{mode,ref,today,jadwal:{MULAI:9,SELESAI:21,SELESAI_SABTU:14},days,prevSat:addD(mon,-2),rows,cuti:{},dates:[today]}}
  const cmp=addD(ref,new Date(ref+'T00:00:00Z').getUTCDay()===1?-2:-1);
  return{mode:'hari',ref,cmp,today,jadwal:{MULAI:9,SELESAI:21,SELESAI_SABTU:14},rows:mk(ref,ref===today?Math.min(Math.max(pjNowH(),10),21):21).concat(mk(cmp,pjSat(cmp)?14:21)),cuti:{},dates:[ref,cmp]}}
function pjFetch(mode,ref){const key=mode+'|'+ref;if(PJREQ===key)return;PJREQ=key;PJERR='';
  const ok=s=>{PJREQ='';const d=typeof s==='string'?JSON.parse(s):s;if(mode==='minggu')PJW=d;else PJ=d;if(S.tab==='jam')render()};
  if(!GS()){setTimeout(()=>ok(pjDemo(mode,ref)),200);return}
  google.script.run.withSuccessHandler(ok).withFailureHandler(e=>{PJREQ='';PJERR=String(e&&e.message||e);if(S.tab==='jam')render()}).getPerJam(TOKEN,mode,ref)}
function pjFilt(r){if(S.pjt==='a'?r[4]!=='AI':r[4]!=='Human')return false;if(S.pjb&&S.pjb!=='all'&&r[2]!==S.pjb)return false;const mg=String(r[5]||'-'),ven=/^vendor$/i.test(mg);
  if(SRC==='ven'&&!ven)return false;if(SRC==='int'&&ven)return false;if(MGR!=='all'&&mg.toLowerCase()!==String(MGR).toLowerCase())return false;return true}
function pjAgg(rows,d){const o={};rows.forEach(r=>{if(r[0]!==d||!pjFilt(r))return;const a=o[r[1]]||(o[r[1]]={as:0,rp:0,tc:0,cc:0,nt:0,ct:0,p:0,pn:0});a.as+=r[9];a.rp+=r[10];a.tc+=r[11];a.cc+=r[12];a.nt+=r[7];a.ct+=r[8];if(r[13]!=null){a.p+=r[13];a.pn+=r[7]}});return o}
function pjHours(J){const a=[];for(let h=J.MULAI;h<=J.SELESAI;h++)a.push(h);return a}
/* status sel: angka, atau 'nm' (tidak dipantau), 'bl' (belum lewat), 'cuti', 'miss' (tidak ada upload) */
function pjStat(D,d,h,agg){const J=D.jadwal,end=pjSat(d)?J.SELESAI_SABTU:J.SELESAI;if(new Date(d+'T00:00:00Z').getUTCDay()===0||h>end)return'nm';if(agg[h])return'ok';
  if(d>D.today||(d===D.today&&h>=pjNowH()))return'bl';if(D.cuti&&D.cuti[d])return'cuti';return'miss'}
const PJL={nm:'Tidak dipantau',bl:'Belum',cuti:'Cuti (isi susulan)',miss:'Belum diisi'};
function pjCol(x){if(x==null||!isFinite(x))return'';const a=Math.min(Math.abs(x)/2,1);return x>=0?`background:rgba(52,199,89,${(.14+a*.55).toFixed(2)})`:`background:rgba(255,59,48,${(.14+a*.55).toFixed(2)})`}
const pjF=x=>(x>0?'+':'')+x.toFixed(1);
function pjSpark(v){v=v.filter(x=>x!=null);if(v.length<2)return'';const w=64,h=20,mx=Math.max(...v),mn=Math.min(...v);return`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${v.map((x,i)=>(i/(v.length-1)*w).toFixed(1)+','+(h-3-(mx===mn?h/2:(x-mn)/(mx-mn)*(h-6))).toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2"/></svg>`}
function pjCtl(){const seg=(k,v,l)=>`<button class="${S[k]===v?'on':''}" data-onclick="56" data-h56a0="${k}" data-h56a1="${v}">${l}</button>`;
  return`<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><nav class="seg">${seg('pjm','hari','Harian')}${seg('pjm','minggu','Mingguan')}</nav>
  <div class="row" style="gap:8px;flex-wrap:wrap;margin:0"><nav class="seg">${seg('pjt','h','Human')}${seg('pjt','a','AI')}</nav>${S.pjm==='hari'?pjDateSel():pjWeekSel()}</div></div>
  <div class="row" style="margin:12px 0 0;flex-wrap:wrap">${['all'].concat(activeB()).map(b=>`<button class="chip ${S.pjb===b?'on':''}" data-onclick="57" data-h57a0="${b}">${b==='all'?'All':b}</button>`).join('')}</div></div>`}
function pjDateSel(){const ds=[...new Set([todayWIB()].concat(PJ&&PJ.dates||[]))].sort().reverse().slice(0,60);return`<select aria-label="Tanggal" data-onchange="58">${ds.map(d=>`<option value="${d}" ${d===S.pjd?'selected':''}>${pjDL(d)} ${d.slice(0,4)}</option>`).join('')}</select>`}
function pjWeekSel(){const addD=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);const cur=S.pjw||todayWIB();
  return`<button class="chip" data-onclick="59" data-h59a0="${addD(cur,-7)}" aria-label="Minggu sebelumnya">&#8592;</button><span class="mut">${PJW&&PJW.days?pjDL(PJW.days[0])+' - '+pjDL(PJW.days[5]):''}</span><button class="chip" data-onclick="60" data-h60a0="${addD(cur,7)}" aria-label="Minggu berikutnya">&#8594;</button>`}
function vJam(){
  S.pjm=S.pjm||'hari';S.pjt=S.pjt||'h';S.pjb=S.pjb||'all';S.pjk=S.pjk||'repay';S.pjv=S.pjv||'v';S.pjd=S.pjd||todayWIB();
  if(S.pjm==='minggu')return vJamW();
  if(!PJ||PJ.ref!==S.pjd){pjFetch('hari',S.pjd);$('view').innerHTML=pjCtl()+(PJERR?`<div class="card">Gagal memuat: ${esc(PJERR)}</div>`:'<div class="card sk" style="height:320px"></div>');return}
  const D=PJ,d=D.ref,c=D.cmp,H=pjHours(D.jadwal),A=pjAgg(D.rows,d),B=c?pjAgg(D.rows,c):{};
  const have=H.filter(h=>A[h]);if(S.pjh==null||!H.includes(S.pjh))S.pjh=have.length?have[have.length-1]:H[0];const h=S.pjh;
  const val=(agg,k,hr)=>agg[hr]?PJM.find(m=>m[0]===k)[2](agg[hr]):null;
  let x=pjCtl();
  if(!D.rows.length&&!PJERR){$('view').innerHTML=x+`<div class="card"><h2>Belum ada snapshot</h2><p class="mut">Snapshot tersimpan otomatis setiap Data_harian diupload (manual, auto upload, atau import). Jalankan pasangPerJam di Apps Script untuk mengaktifkan pengingat.</p></div>`;return}
  const st=pjStat(D,d,h,A);
  // insight
  let ins='';if(A[h]&&B[h]){const ds=PJM.map(m=>{const x=m[2](A[h]),y=m[2](B[h]);return[m[1],x==null||y==null?NaN:(x-y)*100]}).filter(z=>isFinite(z[1]));if(ds.length){const w=ds.reduce((a,b)=>b[1]<a[1]?b:a),bst=ds.reduce((a,b)=>b[1]>a[1]?b:a);
    let k=0;for(const hr of H.filter(q=>q<=h).reverse()){const a=val(A,'repay',hr),b=val(B,'repay',hr);if(a!=null&&b!=null&&a<b)k++;else break}
    ins=`<b>${hh(h)}</b> · ${w[1]<0?`Penurunan terbesar <span class="dn">${w[0]} ${pjF(w[1])} pp</span>`:'Semua metrik di atas pembanding'}${bst[1]>0?` · kenaikan terbesar <span class="up">${bst[0]} ${pjF(bst[1])} pp</span>`:''}${k>=2?` · Repay Rate di bawah pembanding ${k} jam berturut-turut`:''}`}}
  else if(!A[h])ins=`<b>${hh(h)}</b> · ${PJL[st]||'Tidak ada data'}`;else ins=`<b>${hh(h)}</b> · Tidak ada snapshot pembanding di jam ini`;
  x+=`<div class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span class="pill neu">INSIGHT</span><span>${ins}</span><span class="mut" style="margin-left:auto">${pjDL(d)} vs ${c?pjDL(c):'-'}${D.cuti&&D.cuti[d]?' · <span class="pill warn">Cuti</span>':''}</span></div>`;
  // kartu KPI
  x+='<div class="kpis">'+PJM.map(([k,l,f])=>{const a=val(A,k,h),b=val(B,k,h),dd=a!=null&&b!=null?(a-b)*100:null;
    return`<div class="kpi card" role="button" tabindex="0" style="cursor:pointer;${S.pjk===k?'outline:2px solid var(--acc)':''}" data-onclick="61" data-h61a0="${k}"><div class="row" style="justify-content:space-between;margin:0"><span class="mut">${l}</span>${pjSpark(H.filter(q=>q<=h).map(q=>val(A,k,q)))}</div>
    <b style="font-size:26px">${a==null?'-':pc(a,1)}</b><div class="mut">${c?pjDow(c)+' '+hh(h):'Pembanding'}: ${b==null?'-':pc(b,1)}</div>${dd==null?'':`<span class="pill ${dd>=0?'ok':'bad'}">${dd>=0?'▲':'▼'} ${pjF(dd)} pp</span>`}</div>`}).join('')+'</div>';
  // 4 grafik
  x+=`<div class="card"><h2>Tren kumulatif per metrik</h2><p class="mut" style="margin-top:-6px">Garis tebal = ${pjDL(d)}, putus-putus = ${c?pjDL(c):'pembanding'}. Garis vertikal = jam terpilih.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px">`+
    PJM.map(([k,l])=>{const a=val(A,k,h),b=val(B,k,h),dd=a!=null&&b!=null?(a-b)*100:null;return`<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div class="row" style="justify-content:space-between;margin:0"><span class="mut">${l}</span>${dd==null?'':`<span class="dl ${dd>=0?'up':'dn'}">${dd>=0?'▲':'▼'} ${pjF(dd)} pp</span>`}</div><div style="position:relative;height:170px"><canvas id="pjc_${k}"></canvas></div></div>`}).join('')+'</div></div>';
  // heatmap
  x+=`<div class="card"><h2>Selisih per jam vs ${c?pjDL(c):'pembanding'} (pp)</h2><div class="tw"><table class="pjhm"><thead><tr><th style="text-align:left">Jam</th>${PJM.map(m=>`<th style="text-align:center">${m[1]}</th>`).join('')}</tr></thead><tbody>`+
    H.map(hr=>{const s1=pjStat(D,d,hr,A);return`<tr><td style="text-align:left;${hr===h?'font-weight:700':''}">${hh(hr)}</td>`+PJM.map(([k])=>{if(s1!=='ok')return`<td class="mut" style="text-align:center">${s1==='bl'?'':PJL[s1]}</td>`;
      const a=val(A,k,hr),b=val(B,k,hr);if(a==null||b==null)return`<td style="text-align:center" class="mut">${pc(a,1)}</td>`;const dd=(a-b)*100;
      return`<td role="button" tabindex="0" data-onclick="62" data-h62a0="${hr}" data-h62a1="${k}" style="text-align:center;cursor:pointer;font-weight:600;${pjCol(dd)};${hr===h&&k===S.pjk?'outline:2px solid var(--acc);outline-offset:-2px':''}">${pjF(dd)}</td>`}).join('')+'</tr>'}).join('')+
    `</tbody></table></div><p class="mut">Hijau = di atas pembanding, merah = di bawah. Klik sel untuk pindah jam dan metrik. Pembanding = hari terakhir sebelumnya yang punya snapshot (Senin dibanding Sabtu). Jam "Belum diisi" bisa diisi susulan dari MOB Snapshot Report lewat Admin → Upload data → Snapshot susulan.</p></div>`;
  $('view').innerHTML=x;
  // grafik
  const lab=H.map(q=>String(q).padStart(2,'0')),acc=css('--acc')||'#007aff',mut=css('--mut')||'#888',ln=css('--line')||'rgba(0,0,0,.1)';
  const vline={id:'pjv',afterDatasetsDraw(ch){const xx=ch.scales.x.getPixelForValue(H.indexOf(h)),a=ch.chartArea,g=ch.ctx;g.save();g.strokeStyle=acc;g.setLineDash([3,3]);g.beginPath();g.moveTo(xx,a.top);g.lineTo(xx,a.bottom);g.stroke();g.restore()}};
  PJM.forEach(([k,l])=>mkChart('pjc_'+k,{type:'line',plugins:[vline],data:{labels:lab,datasets:[{label:pjDL(d),data:H.map(q=>val(A,k,q)),borderColor:acc,backgroundColor:acc,borderWidth:2.4,pointRadius:H.map(q=>q===h?4:0),tension:.3,spanGaps:false},
    {label:c?pjDL(c):'-',data:H.map(q=>val(B,k,q)),borderColor:mut,borderDash:[5,4],borderWidth:1.5,pointRadius:0,tension:.3,spanGaps:false}]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{label:t=>t.dataset.label+': '+(t.parsed.y==null?'-':(t.parsed.y*100).toFixed(1)+'%')}}},
      scales:{x:{grid:{display:false}},y:{grid:{color:ln},ticks:{maxTicksLimit:4,callback:v=>(v*100).toFixed(0)+'%'}}}}}));
}
function vJamW(){
  const ref=S.pjw||todayWIB();
  if(!PJW||(PJW.ref!==ref&&!(PJW.days||[]).includes(ref))){pjFetch('minggu',ref);$('view').innerHTML=pjCtl()+(PJERR?`<div class="card">Gagal memuat: ${esc(PJERR)}</div>`:'<div class="card sk" style="height:420px"></div>');return}
  const D=PJW,H=pjHours(D.jadwal),days=D.days,M=PJM.find(m=>m[0]===S.pjk)||PJM[0],dm=S.pjv==='d';
  const AG={};days.concat([D.prevSat]).forEach(d=>AG[d]=pjAgg(D.rows,d));
  const seg=(v,l)=>`<button class="${S.pjv===v?'on':''}" data-onclick="63" data-h63a0="${v}">${l}</button>`;
  let x=pjCtl()+`<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 style="margin:0">Rekap mingguan per jam · ${M[1]}</h2><div class="row" style="margin:0;gap:8px;flex-wrap:wrap">${PJM.map(m=>`<button class="chip ${m[0]===M[0]?'on':''}" data-onclick="64" data-h64a0="${m[0]}">${m[1]}</button>`).join('')}<nav class="seg">${seg('v','Nilai')}${seg('d','Δ vs hari sebelumnya')}</nav></div></div>
  <div class="tw"><table class="pjhm"><thead><tr><th style="text-align:left">Jam</th>${days.map(d=>`<th style="text-align:center">${pjDL(d)}${D.cuti&&D.cuti[d]?' <span class="pill warn">Cuti</span>':''}</th>`).join('')}</tr></thead><tbody>`;
  let mx=0;days.forEach(d=>H.forEach(h=>{const a=AG[d][h];if(a){const v=M[2](a);if(v!=null&&v>mx)mx=v}}));
  x+=H.map(h=>`<tr><td style="text-align:left">${hh(h)}</td>`+days.map((d,i)=>{const s1=pjStat(D,d,h,AG[d]);if(s1!=='ok')return`<td class="mut" style="text-align:center">${s1==='bl'?'':PJL[s1]}</td>`;
    const v=M[2](AG[d][h]);if(v==null)return`<td class="mut" style="text-align:center" title="${trS('PTP tidak ada di file MOB Snapshot')}">-</td>`;if(!dm)return`<td style="text-align:center;background:rgba(10,132,255,${mx?(.06+v/mx*.5).toFixed(2):0})">${pc(v,1)}</td>`;
    const pd=i?days[i-1]:D.prevSat,p=AG[pd]&&AG[pd][h]?M[2](AG[pd][h]):null;if(p==null)return`<td class="mut" style="text-align:center">${pc(v,1)}</td>`;const dd=(v-p)*100;return`<td style="text-align:center;font-weight:600;${pjCol(dd)}">${pjF(dd)}</td>`}).join('')+'</tr>').join('');
  x+=`</tbody></table></div><p class="mut">${M[0]==='ptp'?trS('PTP Rate "-" = jam dari file MOB Snapshot (tanpa PTP).')+' ':''}Nilai = rate kumulatif pada jam itu. Δ = selisih (pp) dengan hari sebelumnya di jam yang sama (Senin dibanding Sabtu minggu lalu). Sabtu dipantau sampai ${hh(D.jadwal.SELESAI_SABTU)}.</p></div>`;
  $('view').innerHTML=x;
}
/* Admin: pengingat per jam & mode cuti */
let PJS=null;
function pjSetCard(){return`<div class="card"><h2>Per jam: pengingat &amp; mode cuti</h2><div id="pjset" class="mut">Memuat...</div></div>`}
function pjSetLoad(){if(!GS()){PJS={emails:'admin@contoh.com',cuti:false,pengingatAktif:true,kunci:true,jadwal:{MULAI:9,SELESAI:21,SELESAI_SABTU:14}};pjSetDraw();return}
  google.script.run.withSuccessHandler(r=>{PJS=r;pjSetDraw()}).withFailureHandler(e=>{const b=$('pjset');if(b)b.textContent=e.message||String(e)}).getPengaturanJam(TOKEN)}
function pjSetDraw(){const b=$('pjset');if(!b||!PJS)return;const J=PJS.jadwal;b.className='';
  b.innerHTML=`<div class="row" style="gap:8px;flex-wrap:wrap"><span class="pill ${PJS.pengingatAktif?'ok':'warn'}">Pengingat ${PJS.pengingatAktif?'aktif':'belum aktif (jalankan pasangPerJam)'}</span><span class="pill ${PJS.kunci?'ok':'neu'}">Auto upload ${PJS.kunci?'siap':'belum ada kunci (jalankan buatKunciUpload)'}</span><span class="mut">Jam pantau: Sen-Jum ${hh(J.MULAI)}-${hh(J.SELESAI)}, Sab ${hh(J.MULAI)}-${hh(J.SELESAI_SABTU)}</span></div>
  <div class="row" style="margin-top:12px;gap:10px;flex-wrap:wrap"><b>Mode cuti hari ini</b><button class="chip ${PJS.cuti?'on rs':''}" data-onclick="65" data-h65a0="${!PJS.cuti}">${PJS.cuti?'Aktif - klik untuk matikan':'Nonaktif - klik untuk aktifkan'}</button><span class="mut">Saat aktif: email pengingat hari ini tidak dikirim dan rekap per jam ditandai "Cuti".</span></div>
  <div class="row" style="margin-top:12px;gap:10px;flex-wrap:wrap"><b>Email penerima pengingat</b><input id="pjem" style="min-width:320px" value="${esc(PJS.emails||'')}" placeholder="nama@perusahaan.com, backup@perusahaan.com"><button class="chip on" data-onclick="66">Simpan</button><span class="mut">Pisahkan dengan koma. Tambahkan email backup person.</span></div>`;
  if(typeof tr==='function')tr(b)}
function pjSetSave(o){if(!GS()){Object.assign(PJS,o);pjSetDraw();toast('Tersimpan');return}
  google.script.run.withSuccessHandler(r=>{PJS=r;pjSetDraw();toast('Tersimpan');PJ=null;PJW=null}).withFailureHandler(e=>toast(e.message||String(e))).setPengaturanJam(TOKEN,o)}

/* Admin: format file portal */
let FMT=null;
function fmtCard(){return`<div class="card"><h2>Format file</h2><div id="fmtbox" class="mut">Memuat...</div></div>`}
function fmtLoad(){if(!GS()){FMT={last:{tujuan:'Data_harian',file:'MOB Snapshot Report.xls',at:'2026-11-02 10:05',label:'MOB Snapshot (tanpa PTP)',ptp:false,dihitung:['Real Repay Amount','Real Repay Rate'],hilang:['PTP Num','PTP Repay Num','PTP Rate','PTP Repay Rate'],kolomFile:37,baris:358},alias:{}};fmtDraw();return}
  google.script.run.withSuccessHandler(r=>{FMT=r;fmtDraw()}).withFailureHandler(e=>{const b=$('fmtbox');if(b)b.textContent=e.message||String(e)}).getFormatInfo(TOKEN)}
function fmtDraw(){const b=$('fmtbox');if(!b||!FMT)return;b.className='';const L=FMT.last,al=FMT.alias||{};
  const txt=Object.keys(al).flatMap(k=>al[k].map(f=>f+' = '+k)).join('\n');
  b.innerHTML=(L?`<div class="row" style="gap:8px;flex-wrap:wrap"><span class="mut">Upload terakhir:</span><b>${esc(L.tujuan)}</b><span class="mut">${esc(L.at)} · ${esc(L.file||'-')}</span><span class="pill ${L.ptp?'ok':'warn'}">${esc(trS(L.label))}</span><span class="mut">${L.kolomFile} kolom · ${(L.baris||0).toLocaleString('id-ID')} baris</span></div>
    ${L.dihitung&&L.dihitung.length?`<p class="mut" style="margin:8px 0 0">Dihitung otomatis: ${esc(L.dihitung.join(', '))}</p>`:''}
    ${L.hilang&&L.hilang.length?`<p class="mut" style="margin:4px 0 0">Kolom tidak ada di file (dikosongkan): ${esc(L.hilang.join(', '))}</p>`:''}`:'<p class="mut">Belum ada upload yang tercatat.</p>')+
  `<p class="mut" style="margin-top:12px">Format portal lama dan MOB Snapshot dikenali otomatis. Kalau portal mengganti nama kolom, tambahkan alias di bawah, satu per baris, dengan pola: nama kolom di file = nama kolom standar.</p><p class="mut" style="margin:4px 0 8px">Contoh: <code>Real Repay = Real Repay Amount</code></p>
  <textarea id="fmtal" rows="3" style="width:100%;max-width:640px;font-family:inherit" placeholder="Real Repay = Real Repay Amount">${esc(txt)}</textarea>
  <div class="row" style="margin-top:8px"><button class="chip on" data-onclick="67">Simpan alias</button></div>`;
  if(typeof tr==='function')tr(b)}
function fmtSave(){const t=$('fmtal').value;if(!GS()){toast('Tersimpan');return}
  google.script.run.withSuccessHandler(r=>{FMT=r;fmtDraw();toast('Tersimpan')}).withFailureHandler(e=>toast(e.message||String(e))).setFormatAlias(TOKEN,t)}

userChip();if(TOKEN){document.documentElement.classList.remove('in-login');$('login').hidden=true;load()}else showLogin();

/* Kuro Loop demo: handler tanpa atribut inline (aman untuk CSP) */
const HV=v=>{try{return JSON.parse(v)}catch(e){return v}};
const HFN={setB};
const HND=[
(el,ev)=>{HFN[el.dataset.h0a0]('all')},
(el,ev)=>{HFN[el.dataset.h1a0](''+el.dataset.h1a1+'')},
(el,ev)=>{S.hm='h';render()},
(el,ev)=>{S.hm='a';render()},
(el,ev)=>{S.bucket=''+el.dataset.h4a0+'';S.tab='ana';render()},
(el,ev)=>{if(ev.key==='Enter')el.click()},
(el,ev)=>{openAlerts()},
(el,ev)=>{drillTeam(el.dataset.b,el.dataset.g);return false},
(el,ev)=>{fs()},
(el,ev)=>{setB(''+el.dataset.h9a0+'')},
(el,ev)=>{S.ts=$('tp-s').value||S.ts;S.te=$('tp-e').value||S.te;render()},
(el,ev)=>{backTeam()},
(el,ev)=>{fs()},
(el,ev)=>{setMB(''+el.dataset.h13a0+'')},
(el,ev)=>{S.team=el.value;render()},
(el,ev)=>{const a=$('ag-s').value,e=$('ag-e').value;if(a&&e){S.as=a<=e?a:e;S.ae=a<=e?e:a}render()},
(el,ev)=>{S.msort=({name:'desc',desc:'asc',asc:'name'})[S.msort||'name'];render()},
(el,ev)=>{drillLb(el.dataset.b,el.dataset.g);return false},
(el,ev)=>{fs()},
(el,ev)=>{setB(''+el.dataset.h19a0+'')},
(el,ev)=>{S.team=el.value;render()},
(el,ev)=>{setView('team')},
(el,ev)=>{setView('agent')},
(el,ev)=>{S.pm='d';render()},
(el,ev)=>{S.pm='w';render()},
(el,ev)=>{S.wk=HV(el.dataset.h25a0);S.wkm=S.month;render()},
(el,ev)=>{S.akpi=''+el.dataset.h26a0+'';render()},
(el,ev)=>{S.adim='team';render()},
(el,ev)=>{S.adim='agent';render()},
(el,ev)=>{S.month=el.value;render()},
(el,ev)=>{S.rtm=el.value;render()},
(el,ev)=>{openAlerts()},
(el,ev)=>{drillTeam(el.dataset.b,el.dataset.g);return false},
(el,ev)=>{logout()},
(el,ev)=>{kickUser(''+el.dataset.h34a0+'')},
(el,ev)=>{S.adm=el.value;render()},
(el,ev)=>{saveTargets()},
(el,ev)=>{S.upt=''+el.dataset.h37a0+'';render()},
(el,ev)=>{ev.preventDefault();el.classList.add('over')},
(el,ev)=>{el.classList.remove('over')},
(el,ev)=>{ev.preventDefault();el.classList.remove('over');HV(el.dataset.h40a0)?snapFiles(Array.from(ev.dataTransfer.files)):upFile(ev.dataTransfer.files[0])},
(el,ev)=>{HV(el.dataset.h41a0)?snapFiles(Array.from(el.files)):upFile(el.files[0]);el.value=''},
(el,ev)=>{SNAPF[HV(el.dataset.h42a0)].h=+el.value;snapDraw()},
(el,ev)=>{snapSend()},
(el,ev)=>{SNAPF=[];snapDraw()},
(el,ev)=>{goAlert(HV(el.dataset.h45a0))},
(el,ev)=>{toggleAlerts(false)},
(el,ev)=>{alToggle(el.dataset.k)},
(el,ev)=>{goTeam(el.dataset.b,el.dataset.g)},
(el,ev)=>{aiCopy(HV(el.dataset.h49a0))},
(el,ev)=>{S.aiT=[];render()},
(el,ev)=>{askAI(HV(el.dataset.h51a0))},
(el,ev)=>{if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();askAI()}},
(el,ev)=>{askAI()},
(el,ev)=>{setTab(''+el.dataset.h54a0+'')},
(el,ev)=>{fs()},
(el,ev)=>{S[el.dataset.h56a0]=''+el.dataset.h56a1+'';render()},
(el,ev)=>{S.pjb=''+el.dataset.h57a0+'';render()},
(el,ev)=>{S.pjd=el.value;S.pjh=null;render()},
(el,ev)=>{S.pjw=''+el.dataset.h59a0+'';render()},
(el,ev)=>{S.pjw=''+el.dataset.h60a0+'';render()},
(el,ev)=>{S.pjk=''+el.dataset.h61a0+'';render()},
(el,ev)=>{S.pjh=HV(el.dataset.h62a0);S.pjk=''+el.dataset.h62a1+'';render()},
(el,ev)=>{S.pjv=''+el.dataset.h63a0+'';render()},
(el,ev)=>{S.pjk=''+el.dataset.h64a0+'';render()},
(el,ev)=>{pjSetSave({cuti:HV(el.dataset.h65a0)})},
(el,ev)=>{pjSetSave({emails:$('pjem').value})},
(el,ev)=>{fmtSave()},
(el,ev)=>{return doLogin(ev)}
];
["change", "click", "dragleave", "dragover", "drop", "keydown", "submit"].forEach(t=>document.addEventListener(t,ev=>{for(let el=ev.target;el&&el.nodeType===1;el=el.parentElement){const n=el.getAttribute('data-on'+t);if(n!==null){const r=HND[+n](el,ev);if(r===false)ev.preventDefault()}}}));

})();
