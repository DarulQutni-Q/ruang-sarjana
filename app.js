"use strict";
document.documentElement.classList.add("js");
/* Ruang Sarjana: landing + sistem internal demo.
   Data contoh di localStorage. Backend Laravel/MySQL adalah tahap berikutnya. */

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rp = n => "Rp" + Number(n||0).toLocaleString("id-ID");
const todayISO = (offset=0) => { const d=new Date(); d.setDate(d.getDate()+offset); return d.toISOString().slice(0,10); };
const fmtDate = iso => iso ? new Date(iso+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}) : "-";
const dayDiff = (a,b) => Math.round((new Date(a+"T00:00:00") - new Date(b+"T00:00:00"))/86400000);
const nowTime = () => new Date().toTimeString().slice(0,5);

const ROLES = {
  owner:    {label:"Owner", note:"Semua modul, laporan, gaji, dan persetujuan koreksi.", views:["dashboard","stok","sewa","kasir","pengembalian","opname","kehadiran","laporan","koreksi"]},
  finance:  {label:"Tim Finance", note:"Rekap, opname, kehadiran, dan laporan. Koreksi penting tetap disetujui Owner.", views:["dashboard","stok","sewa","pengembalian","opname","kehadiran","laporan","koreksi"]},
  kasir:    {label:"Kasir", note:"Transaksi dan sewa harian, lihat stok dan harga. Tanpa laporan dan gaji.", views:["dashboard","stok","sewa","kasir","pengembalian","kehadiran","koreksi"]},
  karyawan: {label:"Karyawan toko", note:"Stok, serah-terima, pengembalian, dan opname fisik.", views:["dashboard","stok","sewa","pengembalian","opname","kehadiran","koreksi"]},
  cs:       {label:"Customer Service", note:"Cek ketersediaan dan catat pesanan sewa dari WhatsApp. Tanpa laporan dan gaji.", views:["dashboard","stok","sewa","kehadiran","koreksi"]}
};

const VIEW_ICONS = {
  dashboard:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  stok:'<path d="M4 8h16M4 8v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8M4 8l2-4h12l2 4M9 13h6"/>',
  sewa:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  kasir:'<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21h8M12 17v4M7 9h4M7 13h7"/>',
  pengembalian:'<path d="M4 9a8 8 0 1 1-1 6"/><path d="M4 4v5h5"/>',
  opname:'<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4a3 3 0 0 1 6 0M9 12l2 2 4-4"/>',
  kehadiran:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  laporan:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  koreksi:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/>'
};
const icon = v => `<svg viewBox="0 0 24 24" aria-hidden="true">${VIEW_ICONS[v]||""}</svg>`;
function productPhoto(p){
  if(p.photo) return p.photo;
  if(/jas|kemeja|celana|dasi/i.test(p.name)) return "assets/jas.jpg";
  if(/kebaya|toga/i.test(p.name)) return "assets/kebaya.jpg";
  if(/sepatu/i.test(p.name)) return "assets/sepatu.jpg";
  if(p.cat==="Jasa") return "assets/kasir.jpg";
  return "assets/aksesoris.jpg";
}
const VIEW_LABELS = {dashboard:"Dashboard",stok:"Stok",sewa:"Sewa",kasir:"Kasir",pengembalian:"Pengembalian",opname:"Opname",kehadiran:"Kehadiran",laporan:"Laporan",koreksi:"Koreksi dan audit"};

function seed(){
  const t = todayISO();
  return {
    products:[
      {id:"p1",code:"RS-001",name:"Jas hitam",cat:"Sewa",size:"M",unit:"pcs",price:75000,stock:12,loc:"Rak A1",photo:"assets/jas.jpg"},
      {id:"p2",code:"RS-002",name:"Jas hitam",cat:"Sewa",size:"L",unit:"pcs",price:75000,stock:10,loc:"Rak A1"},
      {id:"p3",code:"RS-003",name:"Jas hitam",cat:"Sewa",size:"XL",unit:"pcs",price:80000,stock:6,loc:"Rak A2"},
      {id:"p4",code:"RS-004",name:"Toga wisuda satu set",cat:"Sewa",size:"Semua ukuran",unit:"set",price:50000,stock:20,loc:"Rak B1"},
      {id:"p5",code:"RS-005",name:"Kebaya wisuda",cat:"Sewa",size:"M",unit:"pcs",price:100000,stock:8,loc:"Rak C1",photo:"assets/kebaya.jpg"},
      {id:"p6",code:"RS-006",name:"Kebaya wisuda",cat:"Sewa",size:"L",unit:"pcs",price:100000,stock:6,loc:"Rak C1"},
      {id:"p7",code:"RS-007",name:"Sepatu formal hitam",cat:"Sewa",size:"41",unit:"pasang",price:35000,stock:7,loc:"Rak D1",photo:"assets/sepatu.jpg"},
      {id:"p8",code:"RS-008",name:"Sepatu formal hitam",cat:"Sewa",size:"42",unit:"pasang",price:35000,stock:9,loc:"Rak D1"},
      {id:"p9",code:"RS-009",name:"Sepatu formal hitam",cat:"Sewa",size:"43",unit:"pasang",price:35000,stock:8,loc:"Rak D2"},
      {id:"p10",code:"RS-010",name:"Sepatu formal hitam",cat:"Sewa",size:"44",unit:"pasang",price:35000,stock:5,loc:"Rak D2"},
      {id:"p11",code:"RS-011",name:"Selempang wisuda",cat:"Jual",size:"Standar",unit:"pcs",price:45000,stock:30,loc:"Etalase",photo:"assets/aksesoris.jpg"},
      {id:"p12",code:"RS-012",name:"Nametag",cat:"Jual",size:"Standar",unit:"pcs",price:15000,stock:50,loc:"Etalase"},
      {id:"p13",code:"RS-013",name:"Sticker pack",cat:"Jual",size:"Standar",unit:"pack",price:10000,stock:80,loc:"Etalase"},
      {id:"p14",code:"RS-014",name:"Dasi hitam",cat:"Sewa",size:"Standar",unit:"pcs",price:15000,stock:15,loc:"Rak B2"},
      {id:"p15",code:"RS-015",name:"Kemeja putih",cat:"Sewa",size:"M",unit:"pcs",price:40000,stock:9,loc:"Rak A3"},
      {id:"p16",code:"RS-016",name:"Celana bahan hitam",cat:"Sewa",size:"32",unit:"pcs",price:45000,stock:8,loc:"Rak A3"},
      {id:"p17",code:"RS-017",name:"Cetak dokumen",cat:"Jasa",size:"Per lembar",unit:"lembar",price:1000,stock:null,loc:"Area cetak"},
      {id:"p18",code:"RS-018",name:"Sablon kaos",cat:"Jasa",size:"Per pcs",unit:"pcs",price:25000,stock:null,loc:"Area sablon"},
      {id:"p19",code:"RS-019",name:"Konveksi kemeja",cat:"Jasa",size:"Per pcs",unit:"pcs",price:120000,stock:null,loc:"Area jahit"}
    ],
    rentals:[
      {id:"r1",code:"SW-001",customer:"Rizki (contoh)",contact:"081200000001",productId:"p1",qty:1,pickup:todayISO(-1),due:t,collateral:"KTP",deposit:0,status:"diambil",total:75000,checklist:null,fine:0},
      {id:"r2",code:"SW-002",customer:"Sari (contoh)",contact:"081200000002",productId:"p5",qty:1,pickup:t,due:todayISO(1),collateral:"Deposit",deposit:300000,status:"pesan",total:100000,checklist:null,fine:0},
      {id:"r3",code:"SW-003",customer:"Budi (contoh)",contact:"081200000003",productId:"p9",qty:1,pickup:todayISO(-2),due:todayISO(-1),collateral:"SIM",deposit:0,status:"diambil",total:35000,checklist:null,fine:0}
    ],
    transactions:[
      {id:"t1",code:"TRX-001",date:t,type:"Sewa",customer:"Rizki (contoh)",items:[{name:"Jas hitam M",qty:1,price:75000}],total:75000,paid:75000,method:"QRIS",by:"Kasir"},
      {id:"t2",code:"TRX-002",date:t,type:"Jual",customer:"Pelanggan toko",items:[{name:"Selempang wisuda",qty:2,price:45000}],total:90000,paid:100000,method:"Tunai",by:"Kasir"},
      {id:"t3",code:"TRX-003",date:t,type:"Jasa",customer:"Pelanggan toko",items:[{name:"Cetak dokumen",qty:20,price:1000}],total:20000,paid:20000,method:"Tunai",by:"Kasir"},
      {id:"t4",code:"TRX-004",date:todayISO(-1),type:"Sewa",customer:"Budi (contoh)",items:[{name:"Sepatu formal hitam 43",qty:1,price:35000}],total:35000,paid:35000,method:"Tunai",by:"Kasir"}
    ],
    employees:[
      {id:"e1",name:"Rani (contoh)",role:"Kasir",shift:"Satu hari penuh"},
      {id:"e2",name:"Dimas (contoh)",role:"Kasir",shift:"Satu hari penuh"},
      {id:"e3",name:"Fajar (contoh)",role:"Karyawan toko",shift:"Pagi sampai sore"},
      {id:"e4",name:"Putri (contoh)",role:"Karyawan toko",shift:"Sore sampai malam"},
      {id:"e5",name:"Nabila (contoh)",role:"Customer Service",shift:"Satu hari penuh"},
      {id:"e6",name:"Hadi (contoh)",role:"Tim Finance",shift:"Satu hari penuh"}
    ],
    attendances:[
      {id:"a1",employeeId:"e1",date:t,in:"08:02",out:""},
      {id:"a2",employeeId:"e3",date:t,in:"08:10",out:""},
      {id:"a3",employeeId:"e5",date:t,in:"08:05",out:""},
      {id:"a4",employeeId:"e1",date:todayISO(-1),in:"08:00",out:"21:05"},
      {id:"a5",employeeId:"e3",date:todayISO(-1),in:"08:00",out:"15:00"},
      {id:"a6",employeeId:"e4",date:todayISO(-1),in:"15:00",out:"21:10"}
    ],
    mutations:[
      {id:"m1",date:t,productId:"p11",kind:"keluar",qty:2,reason:"Penjualan kasir TRX-002",by:"Kasir"},
      {id:"m2",date:todayISO(-1),productId:"p1",kind:"keluar",qty:1,reason:"Sewa SW-001 diambil",by:"Karyawan toko"}
    ],
    opnames:[],
    reconciliations:[{id:"rc1",date:todayISO(-1),expected:35000,cash:35000,diff:0,by:"Tim Finance"}],
    corrections:[
      {id:"c1",date:t,kind:"Stok",detail:"Sepatu formal 42 tercatat 9, hitung rak 8. Minta koreksi selisih 1 pasang.",by:"Karyawan toko",status:"menunggu"}
    ],
    audit:[
      {id:"au1",at:t+" 08:05",who:"Customer Service",action:"Mencatat pesanan sewa SW-002 dengan jaminan deposit."},
      {id:"au2",at:todayISO(-1)+" 14:20",who:"Karyawan toko",action:"Serah-terima sewa SW-001, jaminan KTP diterima."}
    ],
    seq:{product:20,rental:4,trx:5}
  };
}

const KEY = "ruang-sarjana-demo-v1";
let db;
try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch(e){ db = seed(); }
const PINS = {owner:"1111",finance:"2222",kasir:"3333",karyawan:"4444",cs:"5555"};
let role = sessionStorage.getItem("rs-role") || "owner";
let view = "dashboard";
let cart = {};           // productId -> qty (kasir)
let payMethod = "Tunai";
let lastReceipt = null;
let stockFilter = {q:"",cat:"Semua"};
let catalogCat = "Semua";
let sewaFilter = {q:"",status:"Semua"};

function save(){ localStorage.setItem(KEY, JSON.stringify(db)); }
function product(id){ return db.products.find(p=>p.id===id); }
function activeRentals(){ return db.rentals.filter(r=>r.status==="pesan"||r.status==="diambil"); }
function rentedQty(productId, from, to){
  return activeRentals().filter(r=>r.productId===productId)
    .filter(r=> !from || (r.pickup<=to && r.due>=from))
    .reduce((s,r)=>s+r.qty,0);
}
function availableNow(p){ return p.stock===null ? null : p.stock - rentedQty(p.id); }
function audit(action){ db.audit.unshift({id:"au"+Date.now(),at:todayISO()+" "+nowTime(),who:ROLES[role].label,action}); }
function toast(msg){
  const el=$("#toast"); el.textContent=msg; el.hidden=false;
  clearTimeout(toast._t); toast._t=setTimeout(()=>{el.hidden=true;},3400);
}
function statusTag(r){
  if(r.status==="selesai") return '<span class="status dim"><i></i>Selesai</span>';
  if(r.status==="pesan") return '<span class="status warn"><i></i>Pesan</span>';
  if(r.due < todayISO()) return '<span class="status bad"><i></i>Terlambat</span>';
  if(r.due === todayISO()) return '<span class="status warn"><i></i>Kembali hari ini</span>';
  return '<span class="status ok"><i></i>Diambil</span>';
}

function avatar(name){
  const clean=String(name).replace(/\s*\(contoh\)/,"");
  const ini=clean.split(/\s+/).slice(0,2).map(w=>w[0]||"").join("").toUpperCase();
  return `<span class="avatar" aria-hidden="true">${esc(ini)}</span>`;
}

/* ---------- landing catalog ---------- */
function renderCatalog(){
  const featured = db.products.filter(p=>catalogCat==="Semua"||p.cat===catalogCat).slice(0,8);
  $("#catalog-grid").innerHTML = featured.map(p=>{
    const avail = availableNow(p);
    const ok = avail===null || avail>0;
    const text = encodeURIComponent(`Halo Ruang Sarjana, saya mau tanya ${p.name} ukuran ${p.size}. Masih tersedia?`);
    return `<article class="catalog-item">
      <img src="${productPhoto(p)}" alt="${esc(p.name)} di toko Ruang Sarjana" loading="lazy">
      <div class="catalog-item-body">
        <h3>${esc(p.name)}</h3>
        <p class="catalog-meta">Ukuran ${esc(p.size)} · ${esc(p.cat)}</p>
        <p class="catalog-status ${ok?"ok":"out"}">${ok ? (avail===null?"Tersedia":`Tersedia ${avail} ${esc(p.unit)}`) : "Sedang habis, tanya jadwal kosong"}</p>
      </div>
      <a href="https://wa.me/6282173916066?text=${text}" target="_blank" rel="noopener">Tanya via WhatsApp</a>
    </article>`;
  }).join("");
  const stockEl=$("#hero-stock"), schedEl=$("#hero-schedule");
  if(stockEl){
    stockEl.innerHTML = db.products.filter(p=>p.photo).slice(0,3).map(p=>{
      const avail=availableNow(p), total=p.stock||avail||1;
      const pct=avail===null?100:Math.max(4,Math.round(avail/total*100));
      return `<div class="float-row"><span class="float-row-name">${esc(p.name)} ${esc(p.size)}</span><span class="float-bar"><i style="width:${pct}%"></i></span><span class="float-row-num">${avail===null?"Ada":avail+" "+esc(p.unit)}</span></div>`;
    }).join("");
  }
  if(schedEl){
    const act=activeRentals().slice(0,2);
    schedEl.innerHTML = act.length ? act.map(r=>{
      const p=product(r.productId);
      const label=r.status==="pesan"?"Ambil":"Kembali";
      const when=r.status==="pesan"?fmtDate(r.pickup)+" 14.00":fmtDate(r.due)+" 21.00";
      return `<div class="float-sched-row"><span class="float-clock" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><span><strong>${esc(p.name)} ${esc(p.size)}</strong><small>${label} ${when}</small></span></div>`;
    }).join("") : '<p class="float-empty">Tidak ada jadwal sewa aktif.</p>';
  }
}

/* ---------- app shell ---------- */
function showLogin(){ $("#landing").hidden=true; $("#app").hidden=true; $("#login").hidden=false; window.scrollTo(0,0); $("#login-pin").value=""; $("#login-error").hidden=true; }
function enterApp(){ $("#landing").hidden=true; $("#login").hidden=true; $("#app").hidden=false; window.scrollTo(0,0); renderApp(); }
function exitApp(){ sessionStorage.removeItem("rs-role"); history.replaceState(null,"",location.pathname); $("#app").hidden=true; $("#login").hidden=true; $("#landing").hidden=false; window.scrollTo(0,0); renderCatalog(); }
function navCounts(){
  return {
    sewa: activeRentals().length,
    pengembalian: activeRentals().filter(r=>r.status==="diambil").length,
    koreksi: db.corrections.filter(c=>c.status==="menunggu").length
  };
}
function renderNav(){
  const counts = navCounts();
  $("#role-note").textContent = ROLES[role].note; const rl=$("#role-label"); if(rl) rl.textContent=ROLES[role].label;
  const groups=[["Operasional",["dashboard","stok","sewa","kasir","pengembalian"]],["Kelola",["opname","kehadiran","laporan","koreksi"]]];
  $("#app-nav").innerHTML = groups.map(([label,vs])=>{
    const items=vs.filter(v=>ROLES[role].views.includes(v));
    if(!items.length) return "";
    return `<p class="nav-group">${label}</p>`+items.map(v=>
      `<button type="button" data-view="${v}" class="${v===view?"active":""}">${icon(v)}<span>${VIEW_LABELS[v]}</span>${counts[v]?`<span class="nav-count">${counts[v]}</span>`:""}</button>`
    ).join("");
  }).join("");
  $$("#app-nav button").forEach(b=>b.addEventListener("click",()=>{ view=b.dataset.view; renderApp(); }));
}
function renderApp(){
  if(!ROLES[role].views.includes(view)) view = "dashboard";
  renderNav();
  const views = {dashboard:vDashboard,stok:vStok,sewa:vSewa,kasir:vKasir,pengembalian:vPengembalian,opname:vOpname,kehadiran:vKehadiran,laporan:vLaporan,koreksi:vKoreksi};
  $("#view").innerHTML = views[view]();
  bindView();
  window.scrollTo(0,0);
}
function head(title, sub, extra=""){
  return `<div class="view-head"><div class="view-head-copy"><h2>${title}</h2><p>${sub}</p></div><span class="spacer"></span>${extra}</div>`;
}

/* ---------- dashboard ---------- */
function vDashboard(){
  const t=todayISO();
  const trxToday=db.transactions.filter(x=>x.date===t);
  const omzet=trxToday.reduce((s,x)=>s+x.total,0);
  const dueToday=activeRentals().filter(r=>r.due===t&&r.status==="diambil");
  const late=activeRentals().filter(r=>r.due<t&&r.status==="diambil");
  const low=db.products.filter(p=>p.stock!==null && availableNow(p)<=2);
  const codes=new Set(db.products.map(p=>p.code)).size;
  const jaminanOk=db.rentals.length?Math.round(db.rentals.filter(r=>r.collateral).length/db.rentals.length*100):100;
  const done=db.rentals.filter(r=>r.status==="selesai");
  const checklistOk=done.length?Math.round(done.filter(r=>r.checklist).length/done.length*100):100;
  const reconToday=db.reconciliations.some(r=>r.date===t);
  const hadir=db.attendances.filter(a=>a.date===t).length;
  const lastOp=db.opnames[0];
  const quality=[
    ["Item berkode unik",`${codes} dari ${db.products.length} item contoh`,Math.round(codes/db.products.length*100),"Target Form 15: 102 dari 102 item asli"],
    ["Catatan jaminan lengkap",jaminanOk+"%",jaminanOk,"Target 100% transaksi sewa"],
    ["Rekonsiliasi nota dan kas hari ini",reconToday?"Sudah":"Belum",reconToday?100:0,"Target 100% hari kerja, dikerjakan di modul Kasir"],
    ["Checklist pengembalian",done.length?checklistOk+"%":"Belum ada pengembalian",checklistOk,"Target 100% pengembalian tercatat kondisinya"],
    ["Selisih opname terakhir",lastOp?lastOp.diffPct+"%":"Belum opname",lastOp?Math.max(0,100-lastOp.diffPct*10):0,"Target selisih belum terselesaikan di bawah 2%"],
    ["Kehadiran terstruktur hari ini",`${hadir} dari ${db.employees.length} karyawan`,Math.round(hadir/db.employees.length*100),"Target 100% hari kerja tercatat format tetap"]
  ];
  return head("Dashboard","Ringkasan toko hari ini, "+fmtDate(t)+". Angka dari data contoh demo.")+`
  <section class="stat-row" aria-label="Ringkasan hari ini">
    <div class="stat"><b>${rp(omzet)}</b><span>Pemasukan hari ini, ${trxToday.length} transaksi</span></div>
    <div class="stat"><b>${activeRentals().length}</b><span>Sewa aktif, ${db.rentals.filter(r=>r.status==="pesan").length} masih pesanan</span></div>
    <div class="stat ${dueToday.length||late.length?"alert":""}"><b>${dueToday.length+late.length}</b><span>Jatuh tempo hari ini ${dueToday.length}, terlambat ${late.length}</span></div>
    <div class="stat ${low.length?"alert":""}"><b>${low.length}</b><span>Item stok tersedia tinggal 2 atau kurang</span></div>
  </section>
  <div class="two-col">
    <section>
      <h3 class="panel-title">Perlu ditindaklanjuti</h3>
      ${[...late,...dueToday].length?`<div class="table-wrap compact"><table><thead><tr><th>Penyewa</th><th>Barang</th><th>Batas kembali</th><th>Status</th></tr></thead><tbody>
        ${[...late,...dueToday].map(r=>`<tr><td><span class="person">${avatar(r.customer)}<span><strong>${esc(r.customer)}</strong><br><span class="code">${r.code}</span></span></span></td><td>${esc(product(r.productId).name)} ${esc(product(r.productId).size)}</td><td>${fmtDate(r.due)} 21.00</td><td>${statusTag(r)}</td></tr>`).join("")}
      </tbody></table></div>`:'<p class="empty">Tidak ada pengembalian jatuh tempo hari ini.</p>'}
      ${low.length?`<h3 class="panel-title" style="margin-top:32px">Stok menipis</h3><div class="table-wrap compact"><table><thead><tr><th>Kode</th><th>Barang</th><th class="num">Tersedia</th></tr></thead><tbody>
        ${low.map(p=>`<tr><td class="code">${p.code}</td><td>${esc(p.name)} ${esc(p.size)}</td><td class="num">${availableNow(p)} ${esc(p.unit)}</td></tr>`).join("")}
      </tbody></table></div>`:""}
    </section>
    <section>
      <h3 class="panel-title">Indikator kualitas data, Form 15</h3>
      <ul class="quality-list">
        ${quality.map(q=>`<li><div class="quality-top"><span>${q[0]}</span><b>${q[1]}</b></div><div class="quality-bar"><i style="width:${q[2]}%"></i></div><small>${q[3]}</small></li>`).join("")}
      </ul>
    </section>
  </div>`;
}

/* ---------- stok ---------- */
function vStok(){
  const canEdit = ["owner","finance","karyawan"].includes(role);
  const rows = db.products
    .filter(p=>stockFilter.cat==="Semua"||p.cat===stockFilter.cat)
    .filter(p=>(p.name+" "+p.code+" "+p.size).toLowerCase().includes(stockFilter.q.toLowerCase()));
  return head("Stok","Master produk berkode unik. Contoh demo menampilkan "+db.products.length+" item mewakili 102 item toko, harga contoh.")+`
  <div class="toolbar">
    <label class="search-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" id="stock-q" placeholder="Search" value="${esc(stockFilter.q)}" aria-label="Cari produk"></label>
    <select class="filter-chip" id="stock-cat" aria-label="Filter kategori">
      ${["Semua","Sewa","Jual","Jasa"].map(c=>`<option ${stockFilter.cat===c?"selected":""}>${c}</option>`).join("")}
    </select>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Kode</th><th>Barang</th><th>Kategori</th><th>Ukuran</th><th>Lokasi</th><th class="num">Harga contoh</th><th class="num">Stok</th><th class="num">Disewa</th><th class="num">Tersedia</th></tr></thead>
    <tbody>${rows.length?rows.map(p=>`<tr>
      <td class="code">${p.code}</td><td><strong>${esc(p.name)}</strong></td><td>${p.cat}</td><td>${esc(p.size)}</td><td>${esc(p.loc)}</td>
      <td class="num">${rp(p.price)}</td><td class="num">${p.stock===null?"-":p.stock+" "+esc(p.unit)}</td>
      <td class="num">${p.cat==="Sewa"?rentedQty(p.id):"-"}</td>
      <td class="num"><strong>${p.stock===null?"-":availableNow(p)}</strong></td></tr>`).join("")
      :'<tr><td colspan="9" class="empty">Tidak ada produk yang cocok dengan pencarian.</td></tr>'}
    </tbody></table></div>
  ${canEdit?`
  <section class="form-box"><h3>Tambah produk</h3>
    <form id="form-product" class="form-grid">
      <div class="field span2"><label for="np-name">Nama barang</label><input id="np-name" type="text" required placeholder="Contoh: Jas hitam"></div>
      <div class="field"><label for="np-cat">Kategori</label><select id="np-cat"><option>Sewa</option><option>Jual</option><option>Jasa</option></select></div>
      <div class="field"><label for="np-size">Ukuran</label><input id="np-size" type="text" required placeholder="M, 42, standar"></div>
      <div class="field"><label for="np-unit">Satuan</label><input id="np-unit" type="text" required value="pcs"></div>
      <div class="field"><label for="np-price">Harga contoh (Rp)</label><input id="np-price" type="number" min="0" step="500" required></div>
      <div class="field"><label for="np-stock">Stok awal</label><input id="np-stock" type="number" min="0" required value="1"></div>
      <div class="field"><label for="np-loc">Lokasi</label><input id="np-loc" type="text" required placeholder="Rak A1"></div>
      <div class="form-actions span3"><button class="btn btn-accent" type="submit">Simpan produk, kode dibuat otomatis</button></div>
    </form>
  </section>
  <section class="form-box"><h3>Mutasi stok</h3>
    <p class="hint" style="margin-bottom:16px">Stok berubah lewat mutasi tercatat, bukan edit saldo langsung.</p>
    <form id="form-mutation" class="form-grid">
      <div class="field span2"><label for="mut-product">Produk</label><select id="mut-product">${db.products.filter(p=>p.stock!==null).map(p=>`<option value="${p.id}">${p.code} · ${esc(p.name)} ${esc(p.size)} (stok ${p.stock})</option>`).join("")}</select></div>
      <div class="field"><label for="mut-kind">Jenis</label><select id="mut-kind"><option value="masuk">Masuk</option><option value="keluar">Keluar</option></select></div>
      <div class="field"><label for="mut-qty">Jumlah</label><input id="mut-qty" type="number" min="1" required value="1"></div>
      <div class="field span2"><label for="mut-reason">Alasan</label><input id="mut-reason" type="text" required placeholder="Contoh: selesai laundry, rusak, stok baru"></div>
      <div class="form-actions span3"><button class="btn btn-dark" type="submit">Catat mutasi</button></div>
    </form>
  </section>`:'<p class="hint" style="margin-top:20px">Peran '+ROLES[role].label+' hanya melihat stok dan harga. Tambah produk dan mutasi dilakukan Karyawan, Finance, atau Owner.</p>'}
  <h3 class="panel-title">Riwayat mutasi terakhir</h3>
  <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Barang</th><th>Mutasi</th><th>Alasan</th><th>Oleh</th></tr></thead><tbody>
    ${db.mutations.slice(0,10).map(m=>`<tr><td>${fmtDate(m.date)}</td><td>${esc(product(m.productId)?.name||"-")} ${esc(product(m.productId)?.size||"")}</td><td class="num">${m.kind==="masuk"?"+":"-"}${m.qty}</td><td>${esc(m.reason)}</td><td>${esc(m.by)}</td></tr>`).join("")||'<tr><td colspan="5" class="empty">Belum ada mutasi.</td></tr>'}
  </tbody></table></div>`;
}

/* ---------- sewa ---------- */
function vSewa(){
  const rentals=[...db.rentals].sort((a,b)=>b.code.localeCompare(a.code))
    .filter(r=>sewaFilter.status==="Semua"||(sewaFilter.status==="terlambat"?r.status==="diambil"&&r.due<todayISO():r.status===sewaFilter.status))
    .filter(r=>(r.code+" "+r.customer+" "+product(r.productId).name).toLowerCase().includes(sewaFilter.q.toLowerCase()));
  return head("Sewa","Jadwal, jaminan, dan status sewa. Ambil H-1 mulai 14.00, kembali hari H maksimal 21.00.")+`
  <div class="toolbar">
    <label class="search-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" id="sewa-q" placeholder="Search" value="${esc(sewaFilter.q)}" aria-label="Cari sewa"></label>
    <select class="filter-chip" id="sewa-status" aria-label="Filter status">
      ${[["Semua","Semua status"],["pesan","Pesan"],["diambil","Diambil"],["terlambat","Terlambat"],["selesai","Selesai"]].map(([v,l])=>`<option value="${v}" ${sewaFilter.status===v?"selected":""}>${l}</option>`).join("")}
    </select>
  </div>
  <h3 class="panel-title">Daftar sewa</h3>
  <div class="table-wrap"><table>
    <thead><tr><th>Kode</th><th>Penyewa</th><th>Barang</th><th>Ambil</th><th>Kembali</th><th>Jaminan</th><th class="num">Total contoh</th><th>Status</th></tr></thead>
    <tbody>${rentals.map(r=>{const p=product(r.productId);return `<tr>
      <td class="code">${r.code}</td><td><span class="person">${avatar(r.customer)}<span><strong>${esc(r.customer)}</strong><br><span class="code">${esc(r.contact)}</span></span></span></td>
      <td>${esc(p.name)} ${esc(p.size)} × ${r.qty}</td><td>${fmtDate(r.pickup)}</td><td>${fmtDate(r.due)} 21.00</td>
      <td>${r.collateral}${r.deposit?`<br><span class="num">${rp(r.deposit)}</span>`:""}</td>
      <td class="num">${rp(r.total)}</td><td>${statusTag(r)}</td></tr>`;}).join("")}
    </tbody></table></div>
  <section class="form-box"><h3>Buat sewa baru</h3>
    <form id="form-rental" class="form-grid">
      <div class="field"><label for="r-customer">Nama penyewa</label><input id="r-customer" type="text" required placeholder="Nama pelanggan"></div>
      <div class="field"><label for="r-contact">Kontak WhatsApp</label><input id="r-contact" type="tel" required placeholder="08xxxxxxxxxx"></div>
      <div class="field"><label for="r-product">Barang sewa</label>
        <select id="r-product">${db.products.filter(p=>p.cat==="Sewa").map(p=>`<option value="${p.id}">${esc(p.name)} ${esc(p.size)} · ${rp(p.price)} · tersedia ${availableNow(p)}</option>`).join("")}</select></div>
      <div class="field"><label for="r-qty">Jumlah</label><input id="r-qty" type="number" min="1" value="1" required></div>
      <div class="field"><label for="r-pickup">Tanggal ambil</label><input id="r-pickup" type="date" value="${todayISO()}" required><small>Pengambilan mulai jam 14.00</small></div>
      <div class="field"><label for="r-due">Tanggal kembali</label><input id="r-due" type="date" value="${todayISO(1)}" required><small>Batas maksimal jam 21.00</small></div>
      <div class="field"><label for="r-collateral">Jaminan</label>
        <select id="r-collateral"><option>KTP</option><option>SIM</option><option>Deposit</option></select>
        <small>Deposit otomatis 3 kali harga sewa. Nomor KTP/SIM tidak disimpan di sistem.</small></div>
      <div class="field"><label for="r-method">Pembayaran sewa</label><select id="r-method"><option>Tunai</option><option>QRIS</option></select></div>
      <div class="field"><label>Total dan deposit</label><p class="hint" id="r-preview" style="padding-top:12px"></p></div>
      <div class="form-actions span3"><button class="btn btn-accent" type="submit">Simpan sewa, cek jadwal dulu</button>
      <span class="hint">Kalau jadwal bentrok melebihi stok, sewa ditolak.</span></div>
    </form>
  </section>`;
}

/* ---------- kasir ---------- */
function cartTotal(){ return Object.entries(cart).reduce((s,[id,q])=>s+product(id).price*q,0); }
function vKasir(){
  const items=db.products.filter(p=>p.cat!=="Sewa");
  const t=todayISO();
  const todayTrx=db.transactions.filter(x=>x.date===t);
  const byMethod=m=>todayTrx.filter(x=>x.method===m).reduce((s,x)=>s+Math.min(x.paid,x.total),0);
  const recon=db.reconciliations.find(r=>r.date===t);
  return head("Kasir","Penjualan dan jasa. Sewa dicatat di modul Sewa supaya jadwal dan jaminannya tercatat.")+`
  <div class="pos">
    <section>
      <div class="pos-grid">
        ${items.map(p=>{const out=p.stock!==null&&availableNow(p)<=0;return `<button type="button" class="pos-item" data-add="${p.id}" ${out?"disabled":""}>
          <img src="${productPhoto(p)}" alt="" loading="lazy">
          <strong>${esc(p.name)}</strong><span class="pos-meta">${esc(p.cat)} · ${esc(p.size)}${p.stock!==null?" · stok "+availableNow(p):""}</span>
          <span class="pos-price">${rp(p.price)}</span></button>`;}).join("")}
      </div>
      <section class="form-box" style="margin-top:36px"><h3>Rekonsiliasi kas hari ini</h3>
        <p class="hint" style="margin-bottom:14px">Tercatat tunai <strong class="num">${rp(byMethod("Tunai"))}</strong> dan QRIS <strong class="num">${rp(byMethod("QRIS"))}</strong> dari ${todayTrx.length} transaksi.
        ${recon?`Sudah direkonsiliasi, selisih <strong class="num">${rp(recon.diff)}</strong>.`:"Belum direkonsiliasi hari ini."}</p>
        <form id="form-recon" class="form-grid">
          <div class="field"><label for="recon-cash">Uang tunai fisik di kas (Rp)</label><input id="recon-cash" type="number" min="0" step="500" required></div>
          <div class="form-actions" style="margin-top:26px"><button class="btn btn-dark" type="submit">Simpan rekonsiliasi</button></div>
        </form>
      </section>
      ${lastReceipt?receiptHtml(lastReceipt):""}
    </section>
    <aside class="ticket" aria-label="Tiket transaksi">
      <h3>Tiket transaksi</h3>
      <p class="hint">Harga contoh demo.</p>
      <ul class="ticket-lines">
        ${Object.entries(cart).length?Object.entries(cart).map(([id,q])=>{const p=product(id);return `<li>
          <span><strong>${esc(p.name)}</strong><br><span class="code">${rp(p.price)}</span></span>
          <span class="qty-ctl"><button type="button" data-dec="${id}" aria-label="Kurangi ${esc(p.name)}">-</button><b>${q}</b><button type="button" data-inc="${id}" aria-label="Tambah ${esc(p.name)}">+</button></span>
          <b class="num">${rp(p.price*q)}</b></li>`;}).join("")
        :'<li><span class="hint">Belum ada barang. Ketuk produk di sebelah kiri.</span></li>'}
      </ul>
      <div class="ticket-total"><span>Total</span><b>${rp(cartTotal())}</b></div>
      <div class="pay-row" role="group" aria-label="Metode pembayaran">
        <button type="button" data-pay="Tunai" class="${payMethod==="Tunai"?"active":""}">Tunai</button>
        <button type="button" data-pay="QRIS" class="${payMethod==="QRIS"?"active":""}">QRIS</button>
      </div>
      <div class="field"><label for="pay-amount">Dibayar (Rp)</label><input id="pay-amount" type="number" min="0" step="500" value="${cartTotal()}"></div>
      <div class="change-line"><span id="change-label">Kembalian</span><b id="change-value">${rp(0)}</b></div>
      <button class="btn btn-accent btn-block" type="button" id="checkout" ${Object.keys(cart).length?"":"disabled"}>Checkout dan buat nota</button>
    </aside>
  </div>`;
}
function receiptHtml(trx){
  return `<section class="receipt" aria-label="Nota terakhir">
    <h4>Nota ${trx.code}</h4>
    <p class="hint">Ruang Sarjana · ${fmtDate(trx.date)} · ${trx.method}</p>
    <table><thead><tr><th>Barang</th><th class="num">Qty</th><th class="num">Jumlah</th></tr></thead>
    <tbody>${trx.items.map(i=>`<tr><td>${esc(i.name)}</td><td class="num">${i.qty}</td><td class="num">${rp(i.qty*i.price)}</td></tr>`).join("")}</tbody></table>
    <div class="change-line"><span>Jumlah</span><b>${rp(trx.total)}</b></div>
    <div class="change-line"><span>Dibayar</span><b>${rp(trx.paid)}</b></div>
    <div class="change-line"><span>${trx.paid>=trx.total?"Kembalian":"Sisa"}</span><b>${rp(Math.abs(trx.paid-trx.total))}</b></div>
    <p class="receipt-note">Barang yang sudah disewa dan dibeli tidak dapat ditukar atau dikembalikan.</p>
  </section>`;
}

/* ---------- pengembalian ---------- */
function vPengembalian(){
  const act=db.rentals.filter(r=>r.status==="diambil");
  return head("Pengembalian","Checklist kondisi dulu, baru jaminan dilepas. Denda keterlambatan dihitung otomatis.")+`
  ${act.length?`<section class="form-box"><h3>Proses pengembalian</h3>
    <form id="form-return">
      <div class="form-grid">
        <div class="field span2"><label for="ret-rental">Sewa yang kembali</label>
          <select id="ret-rental">${act.map(r=>{const p=product(r.productId);return `<option value="${r.id}">${r.code} · ${esc(r.customer)} · ${esc(p.name)} ${esc(p.size)} · batas ${fmtDate(r.due)} 21.00 · jaminan ${r.collateral}</option>`;}).join("")}</select></div>
        <div class="field"><label for="ret-date">Tanggal kembali aktual</label><input id="ret-date" type="date" value="${todayISO()}" required></div>
      </div>
      <div style="margin-top:10px">
        <label class="checkline"><input type="checkbox" id="chk-complete" required><span><strong>Kelengkapan utuh</strong><span>Semua item dan aksesori kembali seperti saat diterima.</span></span></label>
        <label class="checkline"><input type="checkbox" id="chk-condition" required><span><strong>Kondisi fisik diperiksa</strong><span>Tidak ada kerusakan, noda berat, atau sobek yang belum dicatat.</span></span></label>
        <label class="checkline"><input type="checkbox" id="chk-clean" required><span><strong>Kebersihan diperiksa</strong><span>Barang masuk antrean laundry tanggung jawab toko.</span></span></label>
      </div>
      <div class="form-grid" style="margin-top:18px">
        <div class="field"><label for="ret-damage">Biaya kerusakan atau kehilangan (Rp)</label><input id="ret-damage" type="number" min="0" step="500" value="0"></div>
        <div class="field span2"><label>Perhitungan denda</label><p class="hint" id="ret-preview" style="padding-top:12px"></p></div>
      </div>
      <div class="form-actions"><button class="btn btn-accent" type="submit">Selesaikan, lepas jaminan, stok kembali</button></div>
    </form></section>`
  :'<p class="empty">Tidak ada sewa berstatus diambil yang menunggu pengembalian.</p>'}
  <h3 class="panel-title">Riwayat pengembalian</h3>
  <div class="table-wrap"><table><thead><tr><th>Kode</th><th>Penyewa</th><th>Barang</th><th class="num">Denda</th><th>Status</th></tr></thead><tbody>
    ${db.rentals.filter(r=>r.status==="selesai").map(r=>`<tr><td class="code">${r.code}</td><td>${esc(r.customer)}</td><td>${esc(product(r.productId).name)} ${esc(product(r.productId).size)}</td><td class="num">${rp(r.fine)}</td><td>${statusTag(r)}</td></tr>`).join("")||'<tr><td colspan="5" class="empty">Belum ada pengembalian selesai.</td></tr>'}
  </tbody></table></div>`;
}

/* ---------- opname ---------- */
function vOpname(){
  const items=db.products.filter(p=>p.stock!==null);
  const last=db.opnames[0];
  return head("Opname stok","Hitung fisik tiap 2 minggu, bandingkan dengan catatan. Selisih wajib ada alasannya.")+`
  <form id="form-opname">
    <div class="table-wrap"><table>
      <thead><tr><th>Kode</th><th>Barang</th><th class="num">Catatan sistem</th><th class="num">Sedang disewa</th><th style="width:180px">Hitung fisik di rak</th></tr></thead>
      <tbody>${items.map(p=>`<tr><td class="code">${p.code}</td><td><strong>${esc(p.name)}</strong> ${esc(p.size)}</td>
        <td class="num">${p.stock}</td><td class="num">${rentedQty(p.id)}</td>
        <td><input type="number" min="0" name="fisik-${p.id}" value="${p.stock-rentedQty(p.id)}" aria-label="Stok fisik ${esc(p.name)} ${esc(p.size)}"></td></tr>`).join("")}
      </tbody></table></div>
    <div class="form-grid" style="margin-top:18px">
      <div class="field span2"><label for="opname-reason">Alasan selisih, kalau ada</label><input id="opname-reason" type="text" placeholder="Contoh: 1 pasang sepatu di laundry belum tercatat"></div>
      <div class="form-actions" style="margin-top:26px"><button class="btn btn-accent" type="submit">Simpan hasil opname</button></div>
    </div>
    <p class="hint" style="margin-top:12px">Stok catatan disesuaikan ke hasil hitung fisik ditambah barang yang sedang disewa. Koreksi besar tetap perlu persetujuan Owner lewat modul Koreksi.</p>
  </form>
  ${last?`<h3 class="panel-title" style="margin-top:40px">Opname terakhir, ${fmtDate(last.date)} oleh ${esc(last.by)}</h3>
  <p class="hint" style="margin-bottom:14px">Selisih ${last.diffItems} item dari ${last.totalItems} item (${last.diffPct}%). Alasan: ${esc(last.reason||"tidak ada selisih")}</p>
  <div class="table-wrap"><table><thead><tr><th>Barang</th><th class="num">Catatan</th><th class="num">Fisik</th><th class="num">Selisih</th></tr></thead><tbody>
    ${last.lines.filter(l=>l.diff!==0).map(l=>`<tr><td>${esc(l.name)}</td><td class="num">${l.system}</td><td class="num">${l.physical}</td><td class="num"><strong>${l.diff>0?"+":""}${l.diff}</strong></td></tr>`).join("")||'<tr><td colspan="4" class="empty">Tidak ada selisih, catatan cocok dengan fisik.</td></tr>'}
  </tbody></table></div>`:""}`;
}

/* ---------- kehadiran ---------- */
function hoursOf(a){
  if(!a.in||!a.out) return 0;
  const [h1,m1]=a.in.split(":").map(Number),[h2,m2]=a.out.split(":").map(Number);
  return Math.max(0,(h2*60+m2-h1*60-m1)/60);
}
function vKehadiran(){
  const t=todayISO();
  return head("Kehadiran","Check-in dan check-out format tetap, menggantikan info di grup WhatsApp. Rekap jam jadi dasar gaji dan bonus, rumus nominalnya ditetapkan Owner.")+`
  <div class="table-wrap"><table>
    <thead><tr><th>Karyawan</th><th>Peran</th><th>Shift</th><th>Masuk hari ini</th><th>Pulang</th><th class="num">Total jam tercatat</th><th>Aksi</th></tr></thead>
    <tbody>${db.employees.map(e=>{
      const today=db.attendances.find(a=>a.employeeId===e.id&&a.date===t);
      const total=db.attendances.filter(a=>a.employeeId===e.id).reduce((s,a)=>s+hoursOf(a),0);
      return `<tr><td><span class="person">${avatar(e.name)}<strong>${esc(e.name)}</strong></span></td><td>${esc(e.role)}</td><td>${esc(e.shift)}</td>
      <td class="num">${today?today.in:"-"}</td><td class="num">${today&&today.out?today.out:"-"}</td>
      <td class="num">${total.toFixed(1)} jam</td>
      <td>${!today?`<button class="btn btn-small btn-dark" type="button" data-checkin="${e.id}">Check-in</button>`
        :!today.out?`<button class="btn btn-small btn-line" type="button" data-checkout="${e.id}">Check-out</button>`
        :'<span class="status ok"><i></i>Selesai hari ini</span>'}</td></tr>`;
    }).join("")}</tbody></table></div>
  <p class="hint" style="margin-top:16px">Data gaji dan bonus tergolong Sangat Terbatas. Di demo ini yang ditampilkan hanya jam tercatat, tanpa nominal gaji.</p>`;
}

/* ---------- laporan ---------- */
function vLaporan(){
  const types=["Sewa","Jual","Jasa","Denda"];
  const sum=ty=>db.transactions.filter(x=>x.type===ty).reduce((s,x)=>s+x.total,0);
  const total=db.transactions.reduce((s,x)=>s+x.total,0);
  const byItem={};
  db.transactions.forEach(x=>x.items.forEach(i=>{byItem[i.name]=(byItem[i.name]||0)+i.qty;}));
  const top=Object.entries(byItem).sort((a,b)=>b[1]-a[1]).slice(0,8);
  return head("Laporan","Rekap otomatis dari transaksi yang tercatat sekali di kasir dan modul sewa, tanpa rekap ulang ke spreadsheet.",
    '<button class="btn btn-accent btn-sm" type="button" id="export-csv">Ekspor transaksi CSV</button>')+`
  <section class="stat-row">
    <div class="stat"><b>${rp(total)}</b><span>Total pemasukan tercatat, ${db.transactions.length} transaksi</span></div>
    ${types.slice(0,3).map(ty=>`<div class="stat"><b>${rp(sum(ty))}</b><span>Pemasukan ${ty.toLowerCase()}</span></div>`).join("")}
  </section>
  <div class="two-col">
    <section><h3 class="panel-title">Produk dan jasa terlaris</h3>
      <div class="table-wrap"><table><thead><tr><th>Nama</th><th class="num">Qty tercatat</th></tr></thead><tbody>
      ${top.map(([n,q])=>`<tr><td>${esc(n)}</td><td class="num">${q}</td></tr>`).join("")||'<tr><td colspan="2" class="empty">Belum ada transaksi.</td></tr>'}
      </tbody></table></div>
      <p class="hint" style="margin-top:14px">Denda tercatat ${rp(sum("Denda"))}. Pengeluaran dan keuntungan belum dicatat di demo ini.</p>
    </section>
    <section><h3 class="panel-title">Transaksi terakhir</h3>
      <div class="table-wrap"><table><thead><tr><th>Kode</th><th>Tanggal</th><th>Jenis</th><th>Metode</th><th class="num">Total</th></tr></thead><tbody>
      ${[...db.transactions].slice(-10).reverse().map(x=>`<tr><td class="code">${x.code}</td><td>${fmtDate(x.date)}</td><td>${x.type}</td><td>${x.method}</td><td class="num">${rp(x.total)}</td></tr>`).join("")}
      </tbody></table></div>
    </section>
  </div>`;
}

/* ---------- koreksi dan audit ---------- */
function vKoreksi(){
  return head("Koreksi dan audit","Operator mengajukan koreksi dengan alasan, Owner yang menyetujui. Semua aksi penting tercatat.")+`
  <section class="form-box"><h3>Ajukan koreksi</h3>
    <form id="form-correction" class="form-grid">
      <div class="field"><label for="cor-kind">Jenis data</label><select id="cor-kind"><option>Stok</option><option>Nota transaksi</option><option>Kehadiran</option><option>Jaminan dan sewa</option></select></div>
      <div class="field span2"><label for="cor-detail">Keterangan dan alasan</label><input id="cor-detail" type="text" required placeholder="Contoh: nota TRX-002 qty selempang seharusnya 1, salah ketik"></div>
      <div class="form-actions span3"><button class="btn btn-dark" type="submit">Kirim pengajuan</button>
      <span class="hint">Diajukan sebagai ${ROLES[role].label}.</span></div>
    </form></section>
  <h3 class="panel-title">Pengajuan koreksi</h3>
  <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th>Oleh</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
    ${[...db.corrections].reverse().map(c=>`<tr><td>${fmtDate(c.date)}</td><td>${esc(c.kind)}</td><td>${esc(c.detail)}</td><td>${esc(c.by)}</td>
      <td>${c.status==="menunggu"?'<span class="status warn"><i></i>Menunggu Owner</span>':c.status==="disetujui"?'<span class="status ok"><i></i>Disetujui</span>':'<span class="status bad"><i></i>Ditolak</span>'}</td>
      <td>${c.status==="menunggu"&&role==="owner"
        ?`<button class="btn btn-small btn-dark" type="button" data-approve="${c.id}">Setujui</button> <button class="btn btn-small btn-line" type="button" data-reject="${c.id}">Tolak</button>`
        :c.status==="menunggu"?'<span class="hint">Hanya Owner</span>':""}</td></tr>`).join("")}
  </tbody></table></div>
  <h3 class="panel-title" style="margin-top:40px">Audit log</h3>
  <ul class="audit-list">
    ${db.audit.slice(0,20).map(a=>`<li><time>${esc(a.at)}</time><span class="who">${esc(a.who)}</span><span>${esc(a.action)}</span></li>`).join("")}
  </ul>`;
}

/* ---------- bind ---------- */
function bindView(){
  const on=(sel,ev,fn)=>{const el=$(sel); if(el) el.addEventListener(ev,fn);};
  on("#sewa-q","input",e=>{sewaFilter.q=e.target.value; const pos=e.target.selectionStart; renderApp(); const el=$("#sewa-q"); el.focus(); el.setSelectionRange(pos,pos);});
  on("#sewa-status","change",e=>{sewaFilter.status=e.target.value; renderApp();});
  // sortir kolom + pilih baris, semua tabel modul
  $$("#view table").forEach(tbl=>{
    const body=tbl.querySelector("tbody"); if(!body) return;
    [...body.rows].forEach((row,i)=>{ if(i===0) row.classList.add("selected");
      row.addEventListener("click",()=>{ [...body.rows].forEach(r=>r.classList.remove("selected")); row.classList.add("selected"); }); });
    tbl.querySelectorAll("thead th").forEach((th,idx)=>{
      th.title="Klik untuk sortir";
      th.addEventListener("click",()=>{
        const dir=th.dataset.dir==="asc"?"desc":"asc"; th.dataset.dir=dir;
        const rows=[...body.rows].sort((a,b)=>{
          const x=(a.cells[idx]?.textContent||"").trim(), y=(b.cells[idx]?.textContent||"").trim();
          const nx=parseFloat(x.replace(/[^0-9.-]/g,"")), ny=parseFloat(y.replace(/[^0-9.-]/g,""));
          const cmp=(!isNaN(nx)&&!isNaN(ny)&&/\d/.test(x)&&/\d/.test(y))?nx-ny:x.localeCompare(y,"id");
          return dir==="asc"?cmp:-cmp;
        });
        rows.forEach(r=>body.appendChild(r));
      });
    });
  });

  on("#stock-q","input",e=>{stockFilter.q=e.target.value; const pos=e.target.selectionStart; renderApp(); const el=$("#stock-q"); el.focus(); el.setSelectionRange(pos,pos);});
  on("#stock-cat","change",e=>{stockFilter.cat=e.target.value; renderApp();});

  on("#form-product","submit",e=>{
    e.preventDefault();
    const cat=$("#np-cat").value;
    const p={id:"p"+Date.now(),code:"RS-"+String(db.seq.product++).padStart(3,"0"),
      name:$("#np-name").value.trim(),cat,size:$("#np-size").value.trim(),unit:$("#np-unit").value.trim(),
      price:+$("#np-price").value,stock:cat==="Jasa"?null:+$("#np-stock").value,loc:$("#np-loc").value.trim()};
    db.products.push(p); audit(`Menambah produk ${p.code} ${p.name} ${p.size}.`); save(); renderApp(); toast("Produk "+p.code+" tersimpan.");
  });
  on("#form-mutation","submit",e=>{
    e.preventDefault();
    const p=product($("#mut-product").value),kind=$("#mut-kind").value,qty=+$("#mut-qty").value,reason=$("#mut-reason").value.trim();
    if(kind==="keluar"&&qty>p.stock){toast("Mutasi keluar melebihi stok catatan.");return;}
    p.stock+=kind==="masuk"?qty:-qty;
    db.mutations.unshift({id:"m"+Date.now(),date:todayISO(),productId:p.id,kind,qty,reason,by:ROLES[role].label});
    audit(`Mutasi stok ${kind} ${qty} ${p.unit} ${p.name} ${p.size}: ${reason}`); save(); renderApp(); toast("Mutasi stok tercatat.");
  });

  const rentalPreview=()=>{
    const el=$("#r-preview"); if(!el) return;
    const p=product($("#r-product").value),qty=+$("#r-qty").value||0;
    const total=p.price*qty, dep=$("#r-collateral").value==="Deposit"?total*3:0;
    el.innerHTML=`Total sewa <strong class="num">${rp(total)}</strong>${dep?`, deposit <strong class="num">${rp(dep)}</strong>`:", jaminan dokumen"}. Tersedia pada jadwal itu: <strong>${p.stock-rentedQty(p.id,$("#r-pickup").value,$("#r-due").value)} ${esc(p.unit)}</strong>.`;
  };
  ["#r-product","#r-qty","#r-collateral","#r-pickup","#r-due"].forEach(s=>{on(s,"change",rentalPreview);on(s,"input",rentalPreview);});
  rentalPreview();
  on("#form-rental","submit",e=>{
    e.preventDefault();
    const p=product($("#r-product").value),qty=+$("#r-qty").value;
    const pickup=$("#r-pickup").value,due=$("#r-due").value;
    if(due<pickup){toast("Tanggal kembali tidak boleh sebelum tanggal ambil.");return;}
    const free=p.stock-rentedQty(p.id,pickup,due);
    if(qty>free){toast(`Jadwal bentrok. ${p.name} ${p.size} hanya tersedia ${free} pada tanggal itu.`);return;}
    const total=p.price*qty, collateral=$("#r-collateral").value;
    const r={id:"r"+Date.now(),code:"SW-"+String(db.seq.rental++).padStart(3,"0"),
      customer:$("#r-customer").value.trim(),contact:$("#r-contact").value.trim(),productId:p.id,qty,
      pickup,due,collateral,deposit:collateral==="Deposit"?total*3:0,
      status:pickup>todayISO()?"pesan":"diambil",total,checklist:null,fine:0};
    db.rentals.push(r);
    db.transactions.push({id:"t"+Date.now(),code:"TRX-"+String(db.seq.trx++).padStart(3,"0"),date:todayISO(),type:"Sewa",
      customer:r.customer,items:[{name:`${p.name} ${p.size}`,qty,price:p.price}],total,paid:total,method:$("#r-method").value,by:ROLES[role].label});
    audit(`Membuat sewa ${r.code} ${p.name} ${p.size} untuk ${r.customer}, jaminan ${collateral}.`);
    save(); renderApp(); toast("Sewa "+r.code+" tersimpan, stok dan jadwal tercatat.");
  });

  $$("[data-add]").forEach(b=>b.addEventListener("click",()=>{cart[b.dataset.add]=(cart[b.dataset.add]||0)+1;renderApp();}));
  $$("[data-inc]").forEach(b=>b.addEventListener("click",()=>{cart[b.dataset.inc]++;renderApp();}));
  $$("[data-dec]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.dec;cart[id]--;if(cart[id]<=0)delete cart[id];renderApp();}));
  $$("[data-pay]").forEach(b=>b.addEventListener("click",()=>{payMethod=b.dataset.pay;renderApp();}));
  const changePreview=()=>{
    const el=$("#pay-amount"); if(!el) return;
    const diff=(+el.value||0)-cartTotal();
    $("#change-label").textContent=diff>=0?"Kembalian":"Sisa belum dibayar";
    $("#change-value").textContent=rp(Math.abs(diff));
  };
  on("#pay-amount","input",changePreview); changePreview();
  on("#checkout","click",()=>{
    const items=Object.entries(cart).map(([id,q])=>{const p=product(id);return{id,name:`${p.name} ${p.size==="Standar"?"":p.size}`.trim(),qty:q,price:p.price,cat:p.cat};});
    if(!items.length) return;
    for(const i of items){const p=product(i.id); if(p.stock!==null&&i.qty>availableNow(p)){toast("Stok "+p.name+" tidak cukup.");return;}}
    const total=cartTotal(), paid=+$("#pay-amount").value||0;
    const trx={id:"t"+Date.now(),code:"TRX-"+String(db.seq.trx++).padStart(3,"0"),date:todayISO(),
      type:items.some(i=>i.cat==="Jasa")&&items.every(i=>i.cat==="Jasa")?"Jasa":"Jual",
      customer:"Pelanggan toko",items:items.map(({name,qty,price})=>({name,qty,price})),total,paid,method:payMethod,by:ROLES[role].label};
    items.forEach(i=>{const p=product(i.id); if(p.stock!==null){p.stock-=i.qty;
      db.mutations.unshift({id:"m"+Date.now()+i.id,date:todayISO(),productId:p.id,kind:"keluar",qty:i.qty,reason:"Penjualan kasir "+trx.code,by:ROLES[role].label});}});
    db.transactions.push(trx); lastReceipt=trx; cart={};
    audit(`Checkout kasir ${trx.code} ${rp(total)} via ${payMethod}.`);
    save(); renderApp(); toast("Nota "+trx.code+" dibuat.");
  });
  on("#form-recon","submit",e=>{
    e.preventDefault();
    const t=todayISO();
    const expected=db.transactions.filter(x=>x.date===t&&x.method==="Tunai").reduce((s,x)=>s+Math.min(x.paid,x.total),0);
    const cash=+$("#recon-cash").value;
    db.reconciliations=db.reconciliations.filter(r=>r.date!==t);
    db.reconciliations.unshift({id:"rc"+Date.now(),date:t,expected,cash,diff:cash-expected,by:ROLES[role].label});
    audit(`Rekonsiliasi kas ${fmtDate(t)}: tercatat ${rp(expected)}, fisik ${rp(cash)}, selisih ${rp(cash-expected)}.`);
    save(); renderApp(); toast("Rekonsiliasi tersimpan, selisih "+rp(cash-expected)+".");
  });

  const returnPreview=()=>{
    const el=$("#ret-preview"); if(!el) return;
    const r=db.rentals.find(x=>x.id===$("#ret-rental").value);
    const late=Math.max(0,dayDiff($("#ret-date").value,r.due));
    const fine=late*r.total+(+$("#ret-damage").value||0);
    el.innerHTML=late?`Terlambat <strong>${late} hari</strong> dari batas ${fmtDate(r.due)} 21.00. Denda keterlambatan ${late} × ${rp(r.total)} = <strong class="num">${rp(late*r.total)}</strong>, total denda <strong class="num">${rp(fine)}</strong>.`
      :`Tepat waktu. Total denda <strong class="num">${rp(fine)}</strong>. Jaminan ${r.collateral}${r.deposit?" "+rp(r.deposit):""} dilepas setelah checklist lengkap.`;
  };
  ["#ret-rental","#ret-date","#ret-damage"].forEach(s=>{on(s,"change",returnPreview);on(s,"input",returnPreview);});
  returnPreview();
  on("#form-return","submit",e=>{
    e.preventDefault();
    const r=db.rentals.find(x=>x.id===$("#ret-rental").value);
    const late=Math.max(0,dayDiff($("#ret-date").value,r.due));
    r.fine=late*r.total+(+$("#ret-damage").value||0);
    r.checklist={complete:true,condition:true,clean:true,date:$("#ret-date").value};
    r.status="selesai";
    const p=product(r.productId);
    db.mutations.unshift({id:"m"+Date.now(),date:todayISO(),productId:p.id,kind:"masuk",qty:r.qty,reason:"Pengembalian sewa "+r.code+", masuk antrean laundry",by:ROLES[role].label});
    if(r.fine>0) db.transactions.push({id:"t"+Date.now(),code:"TRX-"+String(db.seq.trx++).padStart(3,"0"),date:todayISO(),type:"Denda",
      customer:r.customer,items:[{name:"Denda sewa "+r.code,qty:1,price:r.fine}],total:r.fine,paid:r.fine,method:"Tunai",by:ROLES[role].label});
    audit(`Pengembalian ${r.code} selesai, checklist lengkap, denda ${rp(r.fine)}, jaminan ${r.collateral} dilepas.`);
    save(); renderApp(); toast("Pengembalian "+r.code+" selesai, jaminan dilepas.");
  });

  on("#form-opname","submit",e=>{
    e.preventDefault();
    const lines=db.products.filter(p=>p.stock!==null).map(p=>{
      const physical=+e.target.elements["fisik-"+p.id].value;
      const system=p.stock-rentedQty(p.id);
      return {productId:p.id,name:`${p.name} ${p.size}`,system,physical,diff:physical-system};
    });
    const diffItems=lines.filter(l=>l.diff!==0).length;
    lines.forEach(l=>{const p=product(l.productId); p.stock=l.physical+rentedQty(p.id);});
    db.opnames.unshift({id:"op"+Date.now(),date:todayISO(),by:ROLES[role].label,lines,
      diffItems,totalItems:lines.length,diffPct:Math.round(diffItems/lines.length*1000)/10,
      reason:$("#opname-reason").value.trim()});
    audit(`Opname stok selesai, selisih ${diffItems} dari ${lines.length} item.`);
    save(); renderApp(); toast("Opname tersimpan, selisih "+diffItems+" item.");
  });

  $$("[data-checkin]").forEach(b=>b.addEventListener("click",()=>{
    const emp=db.employees.find(x=>x.id===b.dataset.checkin);
    db.attendances.push({id:"a"+Date.now(),employeeId:emp.id,date:todayISO(),in:nowTime(),out:""});
    audit(`Check-in ${emp.name} jam ${nowTime()}.`); save(); renderApp(); toast(emp.name+" check-in "+nowTime()+".");
  }));
  $$("[data-checkout]").forEach(b=>b.addEventListener("click",()=>{
    const emp=db.employees.find(x=>x.id===b.dataset.checkout);
    const rec=db.attendances.find(a=>a.employeeId===emp.id&&a.date===todayISO()&&!a.out);
    if(rec){rec.out=nowTime(); audit(`Check-out ${emp.name} jam ${rec.out}.`); save(); renderApp(); toast(emp.name+" check-out "+rec.out+".");}
  }));

  on("#export-csv","click",()=>{
    const rows=[["kode","tanggal","jenis","pelanggan","metode","total","dibayar","oleh"],
      ...db.transactions.map(x=>[x.code,x.date,x.type,x.customer,x.method,x.total,x.paid,x.by])];
    const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    a.download="transaksi-ruang-sarjana-demo.csv"; a.click(); URL.revokeObjectURL(a.href);
    audit("Mengekspor transaksi ke CSV."); save(); toast("CSV transaksi diunduh.");
  });

  on("#form-correction","submit",e=>{
    e.preventDefault();
    db.corrections.push({id:"c"+Date.now(),date:todayISO(),kind:$("#cor-kind").value,
      detail:$("#cor-detail").value.trim(),by:ROLES[role].label,status:"menunggu"});
    audit("Mengajukan koreksi "+$("#cor-kind").value+"."); save(); renderApp(); toast("Pengajuan koreksi terkirim ke Owner.");
  });
  $$("[data-approve]").forEach(b=>b.addEventListener("click",()=>{
    const c=db.corrections.find(x=>x.id===b.dataset.approve); c.status="disetujui";
    audit("Owner menyetujui koreksi: "+c.detail); save(); renderApp(); toast("Koreksi disetujui.");
  }));
  $$("[data-reject]").forEach(b=>b.addEventListener("click",()=>{
    const c=db.corrections.find(x=>x.id===b.dataset.reject); c.status="ditolak";
    audit("Owner menolak koreksi: "+c.detail); save(); renderApp(); toast("Koreksi ditolak.");
  }));
}

/* ---------- init ---------- */
$("#logout").addEventListener("click",exitApp);
$("#logout-mobile").addEventListener("click",exitApp);
$("#login-form").addEventListener("submit",e=>{
  e.preventDefault();
  const r=$("#login-role").value, pin=$("#login-pin").value.trim();
  if(PINS[r]!==pin){ $("#login-error").hidden=false; $("#login-pin").select(); return; }
  role=r; sessionStorage.setItem("rs-role",r); cart={}; lastReceipt=null; view="dashboard";
  enterApp(); toast("Masuk sebagai "+ROLES[role].label+". Menu menyesuaikan hak akses.");
});
$("#login-back").addEventListener("click",e=>{ e.preventDefault(); exitApp(); });
function route(){
  if(location.hash==="#karyawan"){
    if(sessionStorage.getItem("rs-role")){ role=sessionStorage.getItem("rs-role"); enterApp(); }
    else showLogin();
  }
}
addEventListener("hashchange",route);
$("#reset-demo").addEventListener("click",()=>{
  if(!confirm("Reset semua data contoh demo ke awal?")) return;
  db=seed(); cart={}; lastReceipt=null; save(); renderApp(); renderCatalog(); toast("Data demo direset.");
});
const _gs=$("#global-search"); if(_gs) _gs.addEventListener("keydown",e=>{
  if(e.key!=="Enter") return;
  stockFilter={q:e.target.value.trim(),cat:"Semua"}; view="stok"; renderApp();
});
/* ---------- landing interaktif ---------- */
$$(".seg-btn").forEach(b=>b.addEventListener("click",()=>{
  $$(".seg-btn").forEach(x=>x.classList.toggle("on",x===b));
  const note=$("#float-note-text"); if(note) note.textContent=b.dataset.note;
}));
$$(".cat-btn").forEach(b=>b.addEventListener("click",()=>{
  $$(".cat-btn").forEach(x=>x.classList.toggle("on",x===b));
  catalogCat=b.dataset.cat; renderCatalog();
}));
(function(){
  const hero=$(".hero"); if(!hero) return;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine=matchMedia("(pointer: fine)").matches;
  if(reduce||!fine) return;
  const cards=$$(".float-card",hero).map((el,i)=>({el,depth:[10,14,8,12][i]||10,rot:parseFloat(getComputedStyle(el).getPropertyValue("--rot"))||[-3,3,1.5,-2][i]||0}));
  let raf=null;
  hero.addEventListener("mousemove",e=>{
    if(innerWidth<=900) return;
    const r=hero.getBoundingClientRect();
    const dx=(e.clientX-r.left)/r.width-.5, dy=(e.clientY-r.top)/r.height-.5;
    if(raf) cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>cards.forEach(c=>{
      c.el.style.transform=`translate(${(-dx*c.depth).toFixed(1)}px,${(-dy*c.depth).toFixed(1)}px) rotate(${c.rot}deg)`;
    }));
  });
  hero.addEventListener("mouseleave",()=>cards.forEach(c=>{c.el.style.transform="";}));
})();
(function(){
  const els=$$(".reveal"); if(!els.length) return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){ els.forEach(e=>e.classList.add("in")); return; }
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }),{threshold:.12});
  els.forEach(e=>io.observe(e));
})();

save();
renderCatalog();
route();
