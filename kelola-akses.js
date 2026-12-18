/* Kelola Akses untuk Kepala sekolah: guru (TPMSP), pembina, hak akses per peran, riwayat. Data contoh disimpan di localStorage (spmp-akses-v1). */
/* Kelola akses (kepala sekolah) — data contoh, disimpan di localStorage peramban. */
const AKSES_KEY='spmp-kak-v1';
const AKSES_TODAY='3 Des 2026';
const AKSES_KEPSEK={n:'Ratna Kusuma, M.Pd.',email:'ratna.kusuma@guru.sma.belajar.id',tugas:'Kepala sekolah'};
function aksesSeed(){const g=(n,e,t,tp,baru)=>({n,email:e.includes('@')?e:e+'@guru.sma.belajar.id',tugas:t,tpmsp:tp,baru:!!baru});return {
 reviewed:'12 Jul 2026',
 guru:[g('Sri Rahayu, S.Pd.','sri.rahayu@sman3rakyat.sch.id','Wakasek Kurikulum',1),g('Budi Santoso, M.Pd.','budi.santoso','Guru Matematika',1),g('Dewi Lestari, S.Pd.','dewi.lestari','Guru Bahasa Indonesia',1),g('Andi Pratama, S.Pd.','andi.pratama','Guru Bahasa Inggris',1),
  g('Rina Marlina, S.Si.','rina.marlina','Guru Biologi',0),g('Agus Setiawan, S.Pd.','agus.setiawan','Guru Fisika',0),g('Nur Aini, S.Pd.','nur.aini','Guru BK',0),g('Hendra Wijaya, S.Kom.','hendra.wijaya','Guru Informatika',0),
  g('Fitri Handayani, S.Pd.','fitri.handayani','Guru Sejarah',0),g('Yusuf Hakim, S.Pd.I.','yusuf.hakim','Guru PAI',0),g('Maya Sari, S.Pd.','maya.sari','Guru Seni Budaya',0,1)],
 pembina:[
  {n:'Dewi Anggraini',email:'dewi.anggraini@pengawas.belajar.id',peran:'Pengawas sekolah',unit:'Kota Jakarta Pusat',src:'sys',since:'Jan 2026'},
  {n:'Siti Rahmawati, S.Pd.',email:'siti.rahmawati@belajar.id',peran:'Dinas pendidikan',unit:'Dinas Pendidikan Prov. DKI Jakarta',src:'sys',since:'Jan 2026'},
  {n:'Dr. Hasan Basri',email:'hasan.basri@belajar.id',peran:'UPT Kementerian',unit:'BPMP Provinsi DKI Jakarta',src:'sys',since:'Jan 2026'}],
 log:[['12 Jul 2026','Daftar akses ditandai sudah ditinjau.','Ratna Kusuma'],['3 Jul 2026','Andi Pratama, S.Pd. dijadikan TPMSP.','Ratna Kusuma'],['14 Jan 2026','Akses diberikan ke Dewi Anggraini (Pengawas sekolah).','Sistem']]}}
let akses;try{akses=JSON.parse(localStorage.getItem(AKSES_KEY))||aksesSeed()}catch(e){akses=aksesSeed()}
let aksesTab='guru';
function aksesSave(){try{localStorage.setItem(AKSES_KEY,JSON.stringify(akses))}catch(e){}}
function aksesLog(t,by){akses.log.unshift([AKSES_TODAY,t,by||'Ratna Kusuma']);aksesSave()}
const AKSES_STEPS=['Menetapkan','Memetakan','Merencanakan','Melaksanakan','Mengevaluasi','Mengendalikan','Refleksi Mutu'];
const AKSES_MATRIX=[
 ['Kepala sekolah','Sekolah sendiri',Array(7).fill('CRA'),'Sistem (Dapodik)'],
 ['TPMSP','Sekolah sendiri',Array(7).fill('CR'),'Kepala sekolah'],
 ['Guru non-TPMSP','Sekolah sendiri',['R','R','R','R','R','R',''],'Otomatis dari Dapodik'],
 ['Pengawas sekolah','Sekolah binaan',['R','R','R','R','R','R','R|hasil'],'Sistem, cadangan oleh kepala sekolah'],
 ['Dinas / UPT','Sekolah di wilayahnya',['R','R','R','R','R','R','R|hasil'],'Sistem, cadangan oleh kepala sekolah'],
 ['Akreditasi','Sekolah yang diakreditasi',Array(7).fill('R'),'Sistem, sesuai jadwal akreditasi'],
 ['Pusat','Agregat nasional',['R|agregat','R|agregat','R|agregat','R|agregat','R|agregat','R|agregat','R|sebaran'],'Sistem']];
const AKSES_TONE={C:'blue',R:'green',A:'amber'};
function aksesKeys(v){if(!v)return '<span class="kak-none" aria-label="Tidak ada akses">—</span>';const [k,note]=v.split('|');return `<span class="kak-keys">${[...k].map(x=>sdBadge(x,AKSES_TONE[x],'kak-k')).join('')}</span>${note?`<span class="sd-cell-sub">${esc(note)}</span>`:''}`}
function aksesPerson(p){return `<span class="sd-cell-title">${esc(p.n)}</span><span class="sd-cell-sub kak-email">${esc(p.email)}</span>`}
function aksesMenu(label,items){return `<div class="kak-action-menu">${sdBtn(label,{variant:'quiet',size:'sm',icon:'more-vert',className:'kak-menu-trigger',attrs:'aria-haspopup="menu" aria-expanded="false"',onclick:'aksesToggleMenu(event,this)'})}<div class="kak-menu" role="menu" hidden>${items}</div></div>`}
function aksesMenuItem(label,onclick,{danger=false}={}){return sdBtn(label,{variant:'quiet',size:'sm',className:`kak-menu-item${danger?' kak-menu-item-danger':''}`,attrs:'role="menuitem"',onclick})}
function aksesCloseMenus(restoreFocus=false){document.querySelectorAll('.kak-menu:not([hidden])').forEach(m=>{m.hidden=true;const b=m.previousElementSibling;b?.setAttribute('aria-expanded','false');if(restoreFocus)b?.focus()})}
function aksesToggleMenu(event,button){event.stopPropagation();const menu=button.nextElementSibling,open=menu.hidden;aksesCloseMenus();if(!open)return;menu.hidden=false;button.setAttribute('aria-expanded','true');const r=button.getBoundingClientRect(),m=menu.getBoundingClientRect(),below=r.bottom+m.height+8<=window.innerHeight;menu.style.top=Math.max(8,below?r.bottom+4:r.top-m.height-4)+'px';menu.style.left=Math.max(8,Math.min(window.innerWidth-m.width-8,r.right-m.width))+'px';menu.querySelector('[role="menuitem"]')?.focus()}
document.addEventListener('click',e=>{if(!e.target.closest('.kak-action-menu'))aksesCloseMenus()});
document.addEventListener('keydown',e=>{const menu=document.querySelector('.kak-menu:not([hidden])');if(!menu)return;const items=[...menu.querySelectorAll('[role="menuitem"]')],i=items.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();aksesCloseMenus(true)}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()}});

function aksesPage(){const g=akses.guru,t=g.filter(x=>x.tpmsp).length,manual=akses.pembina.filter(p=>p.src==='man').length;
const tabs=sdTabs({label:'Kelola akses',value:aksesTab,onselect:v=>`aksesTab='${v}';render()`,items:[{value:'guru',label:'Guru'},{value:'pembina',label:'Pembina'},{value:'matriks',label:'Hak akses'},{value:'riwayat',label:'Riwayat perubahan'}]});
const body=aksesTab==='pembina'?aksesPembina():aksesTab==='matriks'?aksesMatriks():aksesTab==='riwayat'?aksesRiwayat():aksesGuru();
return `<section class="kak-page kak-page" aria-label="Kelola akses">
<section class="kak-intro kak-intro"><div><h2>Tinjau Akses Secara Berkala</h2><p>Terakhir ditinjau <b>${esc(akses.reviewed)}</b>. Cabut akses orang yang sudah pindah atau tidak bertugas lagi.</p><div class="kak-intro-action">${sdBtn('Tandai Ditinjau',{variant:'secondary',onclick:'aksesReviewed()'})}</div></div>
<div class="kak-kpi"><span>TPMSP</span><strong>${t}</strong></div><div class="kak-kpi"><span>Guru non-TPMSP</span><strong>${g.length-t}</strong></div><div class="kak-kpi"><span>Pembina</span><strong>${akses.pembina.length}</strong>${manual?`<span>${manual} ditambahkan kepala sekolah</span>`:''}</div></section>
${tabs}<div class="kak-panel">${body}</div></section>`}

function aksesGuru(){const rows=[{cells:[aksesPerson(AKSES_KEPSEK),`${sdBadge('Kepala sekolah','gray')}<span class="sd-cell-sub">Peran tetap</span>`,esc(AKSES_KEPSEK.tugas),sdBadge('Dapodik','gray'),'<span class="kak-action-fixed" aria-label="Tidak ada tindakan">—</span>'],attrs:`data-q="${esc((AKSES_KEPSEK.n+' '+AKSES_KEPSEK.email+' '+AKSES_KEPSEK.tugas).toLowerCase())}"`}]
 .concat(akses.guru.map((x,i)=>({cells:[aksesPerson(x),sdBadge(x.tpmsp?'TPMSP':'Guru non-TPMSP',x.tpmsp?'blue':'gray'),esc(x.tugas),
   x.manual?sdBadge('Ditambahkan kepala sekolah','amber'):x.baru?`${sdBadge('Dapodik','gray')}<span class="sd-cell-sub">Baru</span>`:sdBadge('Dapodik','gray'),{className:'sd-right kak-actions-cell',html:aksesMenu(`Tindakan ${x.n}`,aksesMenuItem('Ubah Peran',`aksesCloseMenus();aksesOpenRole(${i})`))}],
   attrs:`data-q="${esc((x.n+' '+x.email+' '+x.tugas).toLowerCase())}"`})));
 return `${sdBanner({tone:'info',children:'<p>Daftar guru mengikuti data Dapodik. Guru baru otomatis menjadi <b>Guru non-TPMSP</b> (hanya melihat). Jika akun belum muncul, tambahkan secara manual. Pilih siapa yang masuk <b>TPMSP</b>.</p>'})}
 <div class="kak-section-heading"><div><h2>Guru Sekolah</h2><p class="muted">Atur siapa yang dapat mengisi Siklus SPMI sebagai bagian dari TPMSP.</p></div>${sdBtn('Tambah Guru',{variant:'ultimate',leadingIcon:'add',onclick:'aksesOpenAddGuru()'})}</div>
<div class="kak-toolbar">${sdTextField({label:'Cari guru',id:'kak-q',hideLabel:true,placeholder:'Cari nama, email, atau tugas',oninput:'aksesFilter(this.value)'})}<span class="source-text" id="kak-q-count">${akses.guru.length+1} orang</span></div>
 ${sdTable({caption:'Daftar guru dan perannya',className:'kak-table',columns:[{label:'Nama dan email'},{label:'Peran di Sistem'},{label:'Tugas'},{label:'Sumber akses'},{label:'Tindakan',align:'right'}],rows})}
<p class="source-text">Tenaga kependidikan belum bisa dideteksi sistem, jadi belum tampil di daftar ini.</p>`}

function aksesPembina(){const rows=akses.pembina.map((p,i)=>[aksesPerson(p),`<span class="sd-cell-title">${esc(p.peran)}</span>`,`<span class="sd-cell-title">${esc(p.unit||'—')}</span>`,
  p.src==='sys'?`${sdBadge('Dari sistem','green')}<span class="sd-cell-sub">Sejak ${esc(p.since)}</span>`:`${sdBadge('Ditambahkan kepala sekolah','amber')}<span class="sd-cell-sub">Berlaku sampai ${esc(p.until)}</span>`,
  {className:'sd-right kak-actions-cell',html:aksesMenu(`Tindakan ${p.n}`,aksesMenuItem(p.src==='sys'?'Laporkan Selesai':'Cabut Akses',`aksesCloseMenus();aksesRevoke(${i})`,{danger:true}))}]);
return `${sdBanner({tone:'info',children:'<p>Pengawas, Dinas, dan UPT biasanya mendapat akses <b>otomatis dari sistem</b>. Tambahkan sendiri hanya jika pembina Anda belum tercatat, misalnya karena baru pindah tugas.</p>'})}
<div class="kak-section-heading"><div><h2>Pembina Sekolah</h2><p class="muted">Pembina hanya bisa melihat, tidak bisa mengubah isian sekolah.</p></div>${sdBtn('Tambah Pembina',{variant:'ultimate',leadingIcon:'add',onclick:'aksesOpenAdd()'})}</div>
 ${sdTable({caption:'Daftar pembina',className:'kak-table',columns:[{label:'Nama dan email'},{label:'Peran di Sistem'},{label:'Instansi'},{label:'Sumber akses'},{label:'Tindakan',align:'right'}],rows:rows.length?rows:[{full:'<span class="muted">Belum ada pembina.</span>'}]})}
<div class="card kak-akreditasi"><div><h3>Badan Akreditasi</h3><p class="muted">Akses diberikan sistem saat sekolah masuk jadwal akreditasi. Asesor dapat melihat semua halaman. Tidak perlu diatur di sini.</p></div>${sdBadge('Diatur sistem','gray')}</div>`}

function aksesMatriks(){return `<div class="kak-section-heading"><div><h2>Hak Akses Setiap Peran</h2><ul class="kak-legend"><li>${sdBadge('C','blue','kak-k')}<span>Buat dan ubah</span></li><li>${sdBadge('R','green','kak-k')}<span>Lihat</span></li><li>${sdBadge('A','amber','kak-k')}<span>Setujui</span></li></ul></div></div>
${sdTable({caption:'Hak akses per peran dan halaman',className:'kak-table kak-matrix',columns:[{label:'Peran'},{label:'Cakupan'}].concat(AKSES_STEPS.map(s=>({label:s}))).concat([{label:'Akses dari'}]),
 rows:AKSES_MATRIX.map(r=>[`<span class="sd-cell-title">${esc(r[0])}</span>`,`<span class="muted">${esc(r[1])}</span>`].concat(r[2].map(aksesKeys)).concat([`<span class="muted">${esc(r[3])}</span>`]))})}
<p class="source-text">Isian TPMSP berstatus draf sampai disetujui kepala sekolah. Pengawas dan Dinas/UPT hanya melihat hasil Refleksi Mutu, bukan isian penjelasannya. Usulan untuk diskusi tim.</p>`}

function aksesRiwayat(){return `<p class="muted">Setiap perubahan akses tercatat dengan waktu dan pelakunya.</p>${sdTable({caption:'Riwayat perubahan akses',className:'kak-table',columns:[{label:'Tanggal'},{label:'Perubahan'},{label:'Oleh'}],rows:akses.log.map(l=>[`<span class="kak-nowrap">${esc(l[0])}</span>`,esc(l[1]),esc(l[2])])})}`}

function aksesFilter(q){q=(q||'').toLowerCase().trim();let n=0;document.querySelectorAll('.kak-table tbody tr[data-q]').forEach(tr=>{const on=!q||tr.dataset.q.includes(q);tr.hidden=!on;if(on)n++});const c=document.getElementById('kak-q-count');if(c)c.textContent=n+' orang'}
function aksesOpenRole(i){const x=akses.guru[i];document.getElementById('kak-role-dialog')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<dialog id="kak-role-dialog" class="confirm-dialog" data-size="sm" aria-labelledby="kak-role-title"><header class="cd-header"><h2 id="kak-role-title">Ubah Peran Guru</h2></header><div class="cd-body kak-form"><p>${esc(x.n)} · ${esc(x.email)}</p>${sdRadioGroup({legend:'Peran di Sistem',name:'ak-edit-role',value:x.tpmsp?'1':'0',options:[{value:'1',label:'TPMSP',help:'Dapat mengisi Siklus SPMI.'},{value:'0',label:'Guru non-TPMSP',help:'Hanya melihat data sekolah.'}]})}</div><footer class="cd-footer">${sdBtn('Batal',{variant:'secondary',onclick:"document.getElementById('kak-role-dialog').close()"})}${sdBtn('Simpan Perubahan',{size:'lg',onclick:`aksesSetRole(${i},document.querySelector('input[name=ak-edit-role]:checked')?.value)`})}</footer></dialog>`);
 const d=document.getElementById('kak-role-dialog');d.addEventListener('close',()=>d.remove());d.showModal()}
function aksesSetRole(i,v){
 const dialog=document.getElementById('kak-role-dialog'),x=akses.guru[i];
 if(!x||!['0','1'].includes(String(v))){dialog?.close();toast('Gagal menyimpan. Muat ulang halaman.');return}
 const on=String(v)==='1',role=on?'TPMSP':'Guru non-TPMSP';
 if(!!x.tpmsp===on){dialog?.close();toast('Peran tidak berubah.');return}
 const next={...akses,guru:akses.guru.map(g=>({...g})),log:[...akses.log]};
 next.guru[i].tpmsp=on?1:0;next.guru[i].baru=false;
 next.log.unshift([AKSES_TODAY,`${x.n} dijadikan ${role}.`,'Ratna Kusuma']);
 try{localStorage.setItem(AKSES_KEY,JSON.stringify(next))}
 catch(e){dialog?.close();toast('Gagal menyimpan. Coba lagi.');return}
 akses=next;dialog?.close();render();toast('Peran diperbarui.')
}
function aksesReviewed(){akses.reviewed=AKSES_TODAY;aksesLog('Daftar akses ditandai sudah ditinjau.');render();toast('Daftar akses ditandai sudah ditinjau.')}
function aksesRevoke(i){const p=akses.pembina[i],sys=p.src==='sys';
 confirmDialog({title:sys?'Laporkan Selesai Membina?':'Cabut Akses?',intro:sys?`${p.n} tidak bisa lagi membuka data sekolah ini. Pengelola sistem akan diberi tahu agar data pembina diperbarui.`:`${p.n} tidak bisa lagi membuka data sekolah ini.`,cancelLabel:'Batal',confirmLabel:'Cabut Akses',
 onConfirm:()=>{akses.pembina.splice(i,1);aksesLog(sys?`${p.n} (${p.peran}) dilaporkan sudah tidak membina; akses dicabut.`:`Akses ${p.n} (${p.peran}) dicabut.`);render();toast('Akses dicabut.')}})}
function aksesNameFrom(email){return email.split('@')[0].split(/[._-]/).filter(Boolean).map(s=>s[0].toUpperCase()+s.slice(1)).join(' ')}
function aksesOpenAdd(){document.getElementById('kak-dialog')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<dialog id="kak-dialog" class="confirm-dialog" aria-labelledby="kak-dialog-title"><header class="cd-header"><h2 id="kak-dialog-title">Tambah Pembina</h2></header><div class="cd-body kak-form">
 <p>Untuk pembina yang belum tercatat di sistem.</p>
 ${sdRadioGroup({legend:'Peran Pembina',name:'ak-role',value:'Pengawas sekolah',options:['Pengawas sekolah','Dinas pendidikan','UPT Kementerian'].map(v=>({value:v,label:v}))})}
 ${sdTextField({label:'Email Akun Belajar.id',id:'ak-email',type:'email',placeholder:'nama@belajar.id',helper:'Pembina masuk dengan akun ini.',oninput:'aksesCheckEmail(this.value)'})}
 <p class="kak-found" id="ak-found" hidden></p>
 ${sdTextField({label:'Instansi',id:'ak-unit',placeholder:'Contoh: Dinas Pendidikan Kota Jakarta Pusat'})}
 ${sdRadioGroup({legend:'Alasan Pemberian Akses',name:'ak-why',value:'baru',options:[{value:'baru',label:'Baru ditugaskan, belum tercatat di sistem'},{value:'ganti',label:'Menggantikan pembina sebelumnya'},{value:'lain',label:'Lainnya'}]})}
 ${sdBanner({tone:'warning',children:'<p>Akses ini <b>hanya melihat</b>. Berakhir otomatis saat sistem sudah mencatat pembina ini, atau paling lama <b>6 bulan</b>.</p>'})}
 </div><footer class="cd-footer">${sdBtn('Batal',{variant:'secondary',onclick:"document.getElementById('kak-dialog').close()"})}${sdBtn('Beri Akses',{size:'lg',onclick:'aksesAdd()'})}</footer></dialog>`);
 const d=document.getElementById('kak-dialog');d.addEventListener('close',()=>d.remove());d.showModal();document.getElementById('ak-email').focus()}
function aksesOpenAddGuru(){document.getElementById('kak-guru-dialog')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<dialog id="kak-guru-dialog" class="confirm-dialog" aria-labelledby="kak-guru-dialog-title"><header class="cd-header"><h2 id="kak-guru-dialog-title">Tambah Guru</h2></header><div class="cd-body kak-form">
 ${sdTextField({label:'Nama Lengkap',id:'akg-name',placeholder:'Contoh: Rina Puspita, S.Pd.',helper:'Nama sesuai akun guru.',attrs:'required'})}
 ${sdTextField({label:'Email Guru',id:'akg-email',type:'email',placeholder:'nama@guru.sma.belajar.id',helper:'Gunakan email yang terdaftar di Rumah Pendidikan.',oninput:'aksesCheckGuruEmail(this.value)',attrs:'required'})}
 <p class="kak-found" id="akg-found" hidden></p>
 ${sdTextField({label:'Tugas atau Posisi di Sekolah',id:'akg-tugas',placeholder:'Contoh: Guru Bahasa Indonesia',helper:'Tugas atau posisi saat ini di sekolah.',attrs:'required'})}
 ${sdRadioGroup({legend:'Peran di Sistem',name:'akg-role',value:'0',options:[{value:'0',label:'Guru non-TPMSP',help:'Hanya melihat data sekolah.'},{value:'1',label:'TPMSP',help:'Dapat mengisi Siklus SPMI.'}]})}
 </div><footer class="cd-footer">${sdBtn('Batal',{variant:'secondary',onclick:"document.getElementById('kak-guru-dialog').close()"})}${sdBtn('Tambah Guru',{size:'lg',onclick:'aksesAddGuru()'})}</footer></dialog>`);
 const d=document.getElementById('kak-guru-dialog');d.addEventListener('close',()=>d.remove());d.showModal();document.getElementById('akg-name').focus()}
function aksesCheckGuruEmail(v){const f=document.getElementById('akg-found');const value=v.trim(),ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);f.hidden=!ok;if(ok)f.textContent=/@(?:[^@.]+\.)*belajar\.id$/i.test(value)?'Format akun belajar.id valid. Guru akan ditambahkan ke daftar simulasi lokal.':'Format email valid. Guru akan ditambahkan ke daftar simulasi lokal.'}
function aksesAddGuru(){const name=document.getElementById('akg-name'),email=document.getElementById('akg-email'),tugas=document.getElementById('akg-tugas');
 const fields=[[name,'Masukkan nama lengkap.'],[email,'Masukkan alamat email yang valid.'],[tugas,'Masukkan tugas atau posisi di sekolah.']];
 for(const [el,msg] of fields){const valid=el===email?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()):!!el.value.trim();if(!valid){el.setAttribute('aria-invalid','true');const hint=document.getElementById(el.id+'-hint');if(hint){hint.textContent=msg;hint.classList.add('sd-field-error')}el.focus();return}el.removeAttribute('aria-invalid')}
 const v=email.value.trim().toLowerCase();if(v===AKSES_KEPSEK.email.toLowerCase()||akses.guru.some(x=>x.email.toLowerCase()===v)){const hint=document.getElementById('akg-email-hint');if(hint){hint.textContent='Email ini sudah ada di daftar guru.';hint.classList.add('sd-field-error')}email.focus();return}
 const role=document.querySelector('input[name="akg-role"]:checked')?.value==='1';akses.guru.push({n:name.value.trim(),email:v,tugas:tugas.value.trim(),tpmsp:role?1:0,manual:true});
 aksesLog(`${name.value.trim()} ditambahkan ke daftar guru sebagai ${role?'TPMSP':'Guru non-TPMSP'}.`);
 document.getElementById('kak-guru-dialog').close();aksesTab='guru';render();toast('Guru ditambahkan ke daftar.')}
function aksesCheckEmail(v){const f=document.getElementById('ak-found');const ok=/^[^@\s]+@belajar\.id$/i.test(v.trim());f.hidden=!ok;if(ok)f.textContent='Akun ditemukan: '+aksesNameFrom(v.trim())}
function aksesAdd(){const em=document.getElementById('ak-email'),v=em.value.trim();const hint=document.getElementById('ak-email-hint');
 if(!/^[^@\s]+@belajar\.id$/i.test(v)){em.setAttribute('aria-invalid','true');if(hint){hint.textContent='Masukkan email akun belajar.id, misalnya nama@belajar.id.';hint.classList.add('sd-field-error')}em.focus();return}
 if(akses.pembina.some(p=>p.email.toLowerCase()===v.toLowerCase())){if(hint){hint.textContent='Email ini sudah punya akses.';hint.classList.add('sd-field-error')}em.focus();return}
 const role=document.querySelector('input[name="ak-role"]:checked')?.value,why=document.querySelector('input[name="ak-why"]:checked'),whyText=why?.closest('label')?.querySelector('.sd-radio-label')?.textContent?.toLowerCase()||'lainnya',p={n:aksesNameFrom(v),email:v.toLowerCase(),peran:role,unit:document.getElementById('ak-unit').value.trim(),src:'man',until:'3 Jun 2027'};
 akses.pembina.push(p);aksesLog('Akses lihat diberikan ke '+p.n+' ('+p.peran+'). Alasan: '+whyText+'.');
 document.getElementById('kak-dialog').close();aksesTab='pembina';render();toast('Akses diberikan.')}


/* Dibuka dari Kontrol Prototipe atau ?kepsek=akses */
window.demoKelolaAkses=function(){if(typeof window.setPrincipalMode==='function')window.setPrincipalMode(true);aksesTab='guru';page='access-management';render();window.scrollTo(0,0)};
