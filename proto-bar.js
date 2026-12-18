/* Kontrol Prototipe bersama.
 * Dipakai oleh semua versi (Di luar rapor, Di dalam rapor) supaya pilihan yang sama
 * tampil di mana pun, dan pengguna bisa berpindah versi untuk membandingkan.
 * Bar dipasang di luar #app, jadi tidak ikut terhapus saat halaman dirender ulang. */
(function () {
  'use strict';

  /* SAKELAR KONTROL PROTOTIPE: satu pengaturan untuk semua branch.
   * Bilah hanya muncul di host pada daftar ini. Hapus satu host untuk menyembunyikannya di sana.
   * Untuk mencoba sementara di peramban sendiri: tambah ?kontrol=on atau ?kontrol=off di alamat
   * (?kontrol=reset mengembalikan ke pengaturan daftar). */
  var SHOW_ON_HOSTS = ['localhost', '127.0.0.1', 'platform-spmp-working.vercel.app'];
  var FORCE_KEY = 'proto-bar-force';
  try {
    var qk = new URLSearchParams(location.search).get('kontrol');
    if (qk === 'on' || qk === 'off') localStorage.setItem(FORCE_KEY, qk);
    else if (qk === 'reset') localStorage.removeItem(FORCE_KEY);
  } catch (e) { /* abaikan */ }
  var forced = null;
  try { forced = localStorage.getItem(FORCE_KEY); } catch (e) { /* abaikan */ }
  if (forced ? forced !== 'on' : SHOW_ON_HOSTS.indexOf(location.hostname) < 0) return;

  var path = location.pathname;
  var m = /\/versi\/(awal)\//.exec(path);
  var VER = m ? m[1] : /bpmp\.html$/.test(path) ? 'bpmp' : /spmp\.html$/.test(path) ? '20-nov' : 'rapor';
  var ROOT = m ? '../../' : '';

  var PAGES = {
    rapor: ROOT + 'index.html',
    awal: ROOT + 'versi/awal/index.html',
    '20-nov': ROOT + 'spmp.html',
    bpmp: ROOT + 'bpmp.html'
  };
  var VER_LABEL = { rapor: 'Di luar rapor', awal: 'Di dalam rapor', '20-nov': 'Di luar rapor', bpmp: 'Dasbor BPMP' };
  /* Halaman Dasbor BPMP bukan salinan aplikasi sekolah: tampilan sekolah selalu dibuka di Opsi 20 Nov. */
  function appTarget() { return VER === 'rapor' || VER === 'bpmp' ? '20-nov' : VER; }

  var GROUPS = [
    ['Halaman masuk', [['login', 'Halaman login (pilih peran)']], true],
    ['Sistem Informasi PMP', [['rapor', 'Di luar rapor'], ['awal', 'Di dalam rapor']], true],
    ['Alur end to end (Step 1 sampai Ringkasan)', [['beranda-awal', 'Siklus SPMI awal: belum ada siklus'], ['step-1', 'Step 1'], ['step-2', 'Step 2'], ['step-3', 'Step 3'], ['beranda-draf-1', 'Siklus SPMI: draft di Langkah 1 (Menetapkan)'], ['beranda-draf-2', 'Siklus SPMI: draft di Langkah 2 (Memetakan)'], ['beranda-draf-3', 'Siklus SPMI: draft di Langkah 3 (Merencanakan)'], ['tinjau', 'Tinjau rencana'], ['tersimpan', 'Siklus SPMI: rencana tersimpan'], ['step-4', 'Step 4'], ['beranda-belum-evaluasi', 'Simulasi: belum masa evaluasi'], ['beranda-evaluasi', 'Simulasi: buka masa evaluasi'], ['step-5', 'Step 5'], ['beranda-tindaklanjut', 'Siklus SPMI: setelah Step 5 (tindak lanjut)'], ['step-6', 'Step 6'], ['ringkasan', 'Ringkasan']], true],
    ['Alur pengajuan rencana (sisi satdik)', [['ajuan-menunggu', 'Satdik: rencana menunggu persetujuan Kepala sekolah'], ['ajuan-dikembalikan', 'Satdik: rencana dikembalikan Kepala sekolah']], true],
    ['Peran Kepala sekolah (menjalankan siklus dan menyetujui rencana)', [['kepsek-awal', 'Kepala sekolah: siklus belum dimulai'], ['kepsek-akses', 'Kepala sekolah: kelola akses'], ['kepsek-draf-1', 'Kepala sekolah: siklus di Langkah 1 (Menetapkan)'], ['kepsek-draf-2', 'Kepala sekolah: siklus di Langkah 2 (Memetakan)'], ['kepsek-draf-3', 'Kepala sekolah: rencana menunggu persetujuan'], ['kepsek-tinjau', 'Kepala sekolah: tinjau dan setujui rencana'], ['kepsek-draf-4', 'Kepala sekolah: siklus di Langkah 4 (Melaksanakan)'], ['kepsek-draf-5', 'Kepala sekolah: siklus di Langkah 5 (Mengevaluasi)'], ['kepsek-draf-6', 'Kepala sekolah: siklus di Langkah 6 (Mengendalikan)']], true],
    ['Siklus SPMI dengan banyak siklus', [['beranda-siklus', 'Banyak siklus, ada siklus aktif'], ['beranda-siklus-selesai', 'Banyak siklus, belum ada siklus baru']], true],
    ['Sesi bersama', [['sesi-terkunci', 'Sesi: siklus sedang dipakai pengguna lain'], ['sesi-diambil-alih', 'Sesi: sesi Anda diambil alih'], ['sesi-kedaluwarsa', 'Sesi: sesi pengguna lain berakhir (tidak aktif)'], ['sesi-peringatan', 'Sesi: peringatan Anda tidak aktif'], ['sesi-berakhir', 'Sesi: sesi Anda berakhir (tidak aktif)']], true],
    ['Log aktivitas', [['beranda-log-lengkap', 'Siklus SPMI: log aktivitas lengkap']], true],
    ['Profil Mutu', [['pm-awal', 'Profil Mutu: kondisi awal'], ['pm-rekomendasi', 'Profil Mutu: ada rekomendasi dari siklus terakhir']], true],
    ['Refleksi Mutu', [['ed-mulai', 'Refleksi Mutu: mulai'], ['ed-tinjau', 'Refleksi Mutu: tinjau perbedaan'], ['ed-tersimpan', 'Refleksi Mutu: hasil tersimpan']], true],
    ['Dasbor BPMP (peran pemantau)', [['bpmp-ringkasan', 'BPMP: ringkasan wilayah, Opsi 1 (kartu)'], ['bpmp-ringkasan-2', 'BPMP: ringkasan wilayah, Opsi 2 (semua menu di sidebar)'], ['bpmp-memuat', 'BPMP: Opsi 2, data sedang dimuat'], ['bpmp-gagal', 'BPMP: Opsi 2, data gagal dimuat'], ['bpmp-sebagian', 'BPMP: Opsi 2, sebagian data gagal dimuat'], ['bpmp-akses', 'BPMP: Opsi 2, akses pengguna'], ['bpmp-peran', 'BPMP: Opsi 2, peran dan hak akses'], ['bpmp-daftar', 'BPMP: daftar satdik'], ['bpmp-detail', 'BPMP: detail sekolah']], true],
    ['Atur ulang', [['reset', 'Reset seluruh data']], true]
  ];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function currentValue() {
    if (VER === 'bpmp') { try { return window.B.view(); } catch (e) { return 'bpmp-ringkasan'; } }
    try {
      if (!window.__principalMode && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined') {
        if (data.status === 'Menunggu persetujuan') return 'ajuan-menunggu';
        if (data.status === 'Perlu revisi' && data.principalReturn) return 'ajuan-dikembalikan';
      }
      if (window.__principalMode && typeof page !== 'undefined' && typeof data !== 'undefined') {
        if (page === 'access-management') return 'kepsek-akses';
        if (page === 'cycle-empty') return 'kepsek-awal';
        if (page === 'review') return 'kepsek-tinjau';
        if (page === 'home' && typeof cycleStage === 'function') {
          if (data.status === 'Menunggu persetujuan') return 'kepsek-draf-3';
          return 'kepsek-draf-' + Math.max(1, Math.min(6, cycleStage(data).step + 1));
        }
      }
      if (typeof page !== 'undefined' && page === 'detail' && typeof docView !== 'undefined' && docView && document.querySelector('.doc-page') && recordFor(docView.kind, docView.index).status === 'Selesai') return 'ringkasan';
      if (typeof page !== 'undefined' && page === 'self-evaluation' && typeof reflectionStep === 'number') {
        if (reflectionYear && reflectionStep === 6) return 'ed-tinjau';
        if (reflectionYear) return 'ed-mulai';
        var done = typeof reflections !== 'undefined' && Object.keys(reflections).some(function (k) { return reflections[k] && reflections[k].completed; });
        if (done) return 'ed-tersimpan';
      }
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'profil-mutu') return typeof pmTab !== 'undefined' && pmTab === 'rec' ? 'pm-rekomendasi' : 'pm-awal';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'review') return 'tinjau';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined' && data.status === 'Draf' && data.priorities.length) return 'beranda-draf-' + (Math.min(2, Math.max(0, Number.isInteger(data.lastStep) ? data.lastStep : 2)) + 1);
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined' && data.status === 'Draf' && !data.priorities.length && !data.activities.length && !(typeof history !== 'undefined' && Array.isArray(history) && history.length)) return 'beranda-awal';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof history !== 'undefined' && Array.isArray(history) && history.length >= 2) return data.status === 'Selesai' ? 'beranda-siklus-selesai' : 'beranda-siklus';
      if (VER !== 'rapor' && typeof data !== 'undefined' && typeof lockedByOther === 'function' && (page === 'home' || page === 'detail') && lockedByOther()) return 'sesi-terkunci';
      if (VER !== 'rapor' && typeof data !== 'undefined' && typeof lockExpired === 'function' && page === 'home' && lockExpired()) return 'sesi-kedaluwarsa';
      if (VER !== 'rapor' && typeof data !== 'undefined' && page === 'flow' && data.idleState === 'warn') return 'sesi-peringatan';
      if (VER !== 'rapor' && typeof data !== 'undefined' && page === 'flow' && data.idleState === 'ended') return 'sesi-berakhir';
      if (VER !== 'rapor' && typeof data !== 'undefined' && page === 'flow' && data.lockTakenOver) return 'sesi-diambil-alih';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined' && data.demoLog === false && (data.log || []).length >= 15) return 'beranda-log-lengkap';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined' && data.status === 'Sudah ada rencana' && data.evaluationPending && !data.evaluationOpen) return 'beranda-belum-evaluasi';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined' && data.status === 'Sudah ada rencana' && data.evaluationSubmitted) return 'beranda-tindaklanjut';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined' && data.status === 'Sudah ada rencana' && data.evaluationOpen) return 'beranda-evaluasi';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'home' && typeof data !== 'undefined' && data.status === 'Sudah ada rencana' && !data.evaluationOpen) return 'tersimpan';
      if (VER !== 'rapor' && typeof page !== 'undefined' && page === 'flow' && typeof stage === 'number') return 'step-' + (stage + 1);
    } catch (e) { /* variabel belum ada */ }
    return VER === '20-nov' ? 'rapor' : VER; /* Rapor dan Opsi 20 Nov satu pilihan */
  }

  var CSS = '' +
    '.spmp-ctl[hidden]{display:none}' +
    '.spmp-ctl{position:relative;z-index:60;background:var(--sd-gray-100,#1f2123);color:#fff;font-family:Inter,system-ui,sans-serif}' +
    '.spmp-ctl-inner{display:flex;align-items:center;gap:16px;flex-wrap:wrap;width:min(1216px,100% - 32px);margin:0 auto;min-height:60px;padding:8px 0}' +
    '.spmp-ctl b{font-weight:600;font-size:14px}' +
    '.spmp-ctl-note{color:#c4c7ca;font-size:14px}' +
    '.spmp-ctl select{appearance:none;-webkit-appearance:none;width:260px;max-width:100%;height:44px;padding:0 40px 0 16px;border:1px solid #8b9096;border-radius:6px;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'%23333\'%3E%3Cpath d=\'M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z\'/%3E%3C/svg%3E") no-repeat right 12px center/20px;color:#1f2123;font:inherit;font-size:16px;cursor:pointer}' +
    '.spmp-ctl select.spmp-ctl-group{width:270px}.spmp-ctl select.spmp-ctl-main{width:340px}.spmp-ctl select.spmp-ctl-nav{width:170px}.spmp-ctl-inner{flex-wrap:nowrap;gap:12px;min-height:56px}.spmp-ctl select{text-overflow:ellipsis}.spmp-ctl-note{display:none}' +
    '.spmp-ctl select:focus-visible,.spmp-ctl button:focus-visible{outline:2px solid #6ea8ff;outline-offset:2px}' +
    '.spmp-ctl-inner.has-entry .spmp-ctl-lead{display:none}' +
    '.spmp-ctl-ver{margin-left:auto;display:inline-flex;align-items:center;padding:2px 10px;border-radius:999px;background:#33373b;color:#fff;font-size:12px;font-weight:600;white-space:nowrap}' +
    '.spmp-ctl button{height:36px;padding:0 16px;border-radius:6px;border:1px solid #8b9096;background:transparent;color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer}' +
    '.spmp-ctl button.spmp-ctl-danger{background:#c9332c;border-color:#c9332c}' +
    '@media(max-width:1100px){.spmp-ctl-inner{flex-wrap:wrap}}@media(max-width:700px){.spmp-ctl select{width:100%}.spmp-ctl-ver{margin-left:0}}';

  var bar, select, groupSelect, badge, entrySelect, akreSelect, navSelect;

  /* Menu satdik: lengkap (Beranda dan Profil Mutu) atau ringkas (langsung ke Siklus SPMI). NAV mode di app.js. */
  function hasNav() {
    try { return typeof RAPOR !== 'undefined' && !RAPOR && VER !== 'bpmp' && typeof navMode !== 'undefined' && typeof setNavMode === 'function'; } catch (e) { return false; }
  }
  function navHtml() {
    if (!hasNav()) return '';
    return '<select class="spmp-ctl-nav" aria-label="Menu navigasi satdik">' +
      '<option value="lengkap">Menu lengkap</option><option value="ringkas">Menu ringkas</option></select>';
  }

  /* Halaman Rapor punya pilihan titik masuk ke Sistem Informasi PMP (ENTRY_OPTIONS di app.js). */
  function hasEntry() {
    try { return typeof RAPOR !== 'undefined' && RAPOR && typeof ENTRY_OPTIONS !== 'undefined' && typeof setEntryOption === 'function'; } catch (e) { return false; }
  }
  function entryHtml() {
    if (!hasEntry()) return '';
    return '<span class="spmp-ctl-note">Titik masuk ke Sistem Informasi PMP</span><select class="spmp-ctl-entry" aria-label="Titik masuk ke Sistem Informasi PMP">' +
      ENTRY_OPTIONS.map(function (o, i) { return '<option value="' + esc(o[0]) + '">' + (i + 1) + '. ' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }

  /* Pilihan tampilan Akreditasi di Step 1 (AKREDITASI_MODE di app.js): satu indikator atau belum terakreditasi. */
  function hasAkre() {
    try { return typeof AKREDITASI_MODE !== 'undefined' && typeof setAkreditasiMode === 'function'; } catch (e) { return false; }
  }
  function akreHtml() {
    if (!hasAkre()) return '';
    return '<span class="spmp-ctl-akre-wrap" style="display:none"><select class="spmp-ctl-akre" aria-label="Tampilan Akreditasi di Step 1">' +
      '<option value="satu">1 indikator Akreditasi</option><option value="belum">Belum terakreditasi</option></select></span>';
  }

  /* Dua pilihan bertingkat agar daftar tidak panjang: Bagian (peran/area), lalu Skenario di dalam bagian itu. */
  var GROUP_META = {
    'Halaman masuk': ['Akun dan Versi', 'Halaman Masuk'],
    'Sistem Informasi PMP': ['Akun dan Versi', 'Versi Tampilan'],
    'Atur ulang': ['Akun dan Versi', 'Atur Ulang'],
    'Alur end to end (Step 1 sampai Ringkasan)': ['Satdik', 'Alur Step 1 sampai Ringkasan'],
    'Alur pengajuan rencana (sisi satdik)': ['Satdik', 'Pengajuan Rencana'],
    'Siklus SPMI dengan banyak siklus': ['Satdik', 'Banyak Siklus'],
    'Sesi bersama': ['Satdik', 'Sesi Bersama'],
    'Log aktivitas': ['Satdik', 'Log Aktivitas'],
    'Profil Mutu': ['Satdik', 'Profil Mutu'],
    'Refleksi Mutu': ['Satdik', 'Refleksi Mutu'],
    'Peran Kepala sekolah (menjalankan siklus dan menyetujui rencana)': ['Kepala Sekolah', 'Alur dan Persetujuan'],
    'Dasbor BPMP (peran pemantau)': ['Dasbor BPMP', 'Pemantauan']
  };
  function visibleGroups() {
    var evalOff = typeof EVALUATION_WINDOW === 'undefined' || !EVALUATION_WINDOW; /* masa evaluasi dimatikan: sembunyikan simulasinya */
    var bpmpOnly = false; try { bpmpOnly = localStorage.getItem('bpmp-role') !== 'pusat'; } catch (e) { /* abaikan */ }
    var role = ''; try { role = localStorage.getItem('spmp-session-role') || ''; } catch (e) { /* abaikan */ }
    /* Bilah hanya menampilkan skenario milik peran yang sedang masuk. */
    var AREAS = { satdik: ['Satdik'], kepsek: ['Kepala Sekolah'], pengawas: ['Dasbor BPMP'], pusat: ['Dasbor BPMP'] };
    var allowed = AREAS[role];
    var out = [];
    GROUPS.forEach(function (g, gi) {
      var opts = g[1].filter(function (o) { return !(evalOff && (o[0] === 'beranda-belum-evaluasi' || o[0] === 'beranda-evaluasi')) && !(bpmpOnly && (o[0] === 'bpmp-akses' || o[0] === 'bpmp-peran')); });
      if (!opts.length) return;
      var meta = GROUP_META[g[0]] || ['Lainnya', g[0] || 'Umum'];
      if (allowed && meta[0] !== 'Akun dan Versi' && allowed.indexOf(meta[0]) < 0) return;
      if (allowed && (role === 'pengawas' || role === 'pusat') && g[0] === 'Sistem Informasi PMP') return; /* pilihan versi hanya untuk sekolah */
      out.push({ idx: out.length, area: meta[0], label: meta[1], numbered: !g[2], opts: opts });
    });
    return out;
  }
  function groupOptionsHtml() {
    var areas = [], map = {};
    visibleGroups().forEach(function (g) { if (!map[g.area]) { map[g.area] = []; areas.push(g.area); } map[g.area].push(g); });
    return areas.map(function (a) {
      return '<optgroup label="' + esc(a) + '">' + map[a].map(function (g) { return '<option value="' + g.idx + '">' + esc(g.label) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
  }
  function scenarioOptionsHtml(gi) {
    var g = visibleGroups()[gi]; if (!g) return '';
    return g.opts.map(function (o, k) { return '<option value="' + o[0] + '">' + (g.numbered ? (k + 1) + '. ' : '') + esc(o[1]) + '</option>'; }).join('');
  }
  function groupOfValue(v) {
    var gs = visibleGroups();
    for (var i = 0; i < gs.length; i++) { if (gs[i].opts.some(function (o) { return o[0] === v; })) return i; }
    return -1;
  }

  function renderBar() {
    bar.innerHTML =
      '<div class="spmp-ctl-inner' + (hasEntry() || hasAkre() || hasNav() ? ' has-entry' : '') + '"><b>Kontrol Prototipe</b>' +
      '<span class="spmp-ctl-note spmp-ctl-lead">Jelajahi tampilan dan skenario. Data contoh, tidak ada yang dikirim.</span>' +
      '<select class="spmp-ctl-group" aria-label="Pilih bagian atau peran">' + groupOptionsHtml() + '</select>' +
      '<select class="spmp-ctl-main" aria-label="Pilih skenario di bagian ini">' + scenarioOptionsHtml(0) + '</select>' +
      entryHtml() + akreHtml() + navHtml() +
      '<span class="spmp-ctl-ver" aria-live="polite"></span></div>';
    select = bar.querySelector('.spmp-ctl-main');
    groupSelect = bar.querySelector('.spmp-ctl-group');
    entrySelect = bar.querySelector('.spmp-ctl-entry');
    if (entrySelect) entrySelect.addEventListener('change', function () { setEntryOption(entrySelect.value); });
    navSelect = bar.querySelector('.spmp-ctl-nav');
    if (navSelect) { navSelect.value = navMode; navSelect.addEventListener('change', function () { setNavMode(navSelect.value); sync(); }); }
    akreSelect = bar.querySelector('.spmp-ctl-akre');
    if (akreSelect) akreSelect.addEventListener('change', function () { setAkreditasiMode(akreSelect.value); });
    badge = bar.querySelector('.spmp-ctl-ver');
    select.addEventListener('change', onChange);
    groupSelect.addEventListener('change', function () {
      select.innerHTML = scenarioOptionsHtml(Number(groupSelect.value));
      /* Halaman mengikuti pilihan: skenario pertama di bagian itu langsung dibuka (reset tetap minta konfirmasi). */
      onChange();
    });
    sync();
  }

  function sync() {
    if (!select) return;
    var cv = currentValue(), gi = groupOfValue(cv);
    if (gi >= 0) {
      if (String(gi) !== groupSelect.value) { groupSelect.value = String(gi); select.innerHTML = scenarioOptionsHtml(gi); }
      select.value = cv;
    }
    if (entrySelect && typeof entryOption !== 'undefined') entrySelect.value = entryOption;
    if (akreSelect) {
      var onStep1 = false;
      try { onStep1 = page === 'flow' && stage === 0; } catch (e) { /* belum ada */ }
      akreSelect.parentNode.style.display = onStep1 ? 'contents' : 'none';
    }
    if (akreSelect && typeof AKREDITASI_MODE !== 'undefined') akreSelect.value = AKREDITASI_MODE;
    badge.textContent = 'Versi: ' + VER_LABEL[VER];
  }

  function goStep(n) {
    var target = '20-nov'; /* Step 1 sampai 6 selalu memakai versi terbaru; versi Di dalam rapor adalah salinan beku Opsi Awal */
    if (target === VER && typeof window.jump === 'function') {
      window.jump(n - 1);
      sync();
      return;
    }
    location.assign(PAGES[target] + '?step=' + n);
  }

  function goReview() {
    var target = appTarget();
    if (target === VER && typeof window.demoReview === 'function') {
      window.demoReview();
      sync();
      return;
    }
    location.assign(PAGES[target] + '?tinjau=1');
  }

  function goSaved() {
    var target = appTarget();
    if (target === VER && typeof window.demoSavedPlan === 'function') {
      window.demoSavedPlan();
      sync();
      return;
    }
    location.assign(PAGES[target] + '?tersimpan=1');
  }

  function goHome(state) {
    var target = VER === 'rapor' || VER === 'bpmp' || state.indexOf('siklus') === 0 ? '20-nov' : VER; /* Contoh banyak siklus hanya ada di versi Di luar rapor */
    var fn = state.indexOf('draft') === 0 ? window.demoDraft : state === 'evaluation-open' ? window.demoOpenEvaluation : state === 'evaluation-closed' ? window.demoEvaluationClosed : state === 'log-lengkap' ? window.demoFullLog : state === 'locked' ? window.demoLocked : state === 'idle-warn' ? window.demoIdleWarning : state === 'idle-ended' ? window.demoSessionEnded : state === 'lock-expired' ? window.demoLockExpired : state === 'taken-over' ? window.demoTakenOver : state === 'siklus' ? window.demoCycles : state === 'siklus-selesai' ? window.demoCyclesDone : window.simulate;
    if (target === VER && typeof fn === 'function') {
      fn(state);
      sync();
      return;
    }
    location.assign(PAGES[target] + '?beranda=' + state);
  }

  function goSummary() {
    if (VER === '20-nov' && typeof window.demoSummary === 'function') {
      window.demoSummary();
      sync();
      return;
    }
    if (VER === 'rapor' && typeof window.demoSummary === 'function') {
      window.demoSummary();
      sync();
      return;
    }
    location.assign(PAGES['20-nov'] + '?ringkasan=1');
  }

  function goReflection(mode) {
    var target = appTarget();
    if (target === VER && typeof window.demoReflection === 'function') {
      window.demoReflection(mode);
      sync();
      return;
    }
    location.assign(PAGES[target] + '?evaluasidiri=' + mode);
  }

  function goBpmp(view) {
    if (VER === 'bpmp' && window.B) {
      if (view === 'detail') { window.B.open(window.B.demoId()); } else if (view === 'memuat' || view === 'gagal' || view === 'sebagian') { window.B.dataState(view); } else if (view === 'akses' || view === 'peran') { window.B.go(view); } else if (view === 'ringkasan' || view === 'ringkasan-2') { window.B.layout(view === 'ringkasan-2' ? 'menu' : 'kartu'); } else { window.B.go(view); }
      sync();
      return;
    }
    location.assign(PAGES.bpmp + '?tampilan=' + view);
  }

  function askReset() {
    bar.innerHTML =
      '<div class="spmp-ctl-inner" role="alertdialog" aria-label="Konfirmasi reset"><b>Reset seluruh data?</b>' +
      '<span class="spmp-ctl-note">Semua isian siklus, riwayat, dan Refleksi Mutu demo di semua versi akan dihapus dari peramban ini.</span>' +
      '<button type="button" class="spmp-ctl-danger" data-act="ok">Ya, hapus</button>' +
      '<button type="button" data-act="cancel">Batal</button></div>';
    bar.querySelector('[data-act=ok]').focus();
    bar.addEventListener('click', function onClick(e) {
      var act = e.target && e.target.getAttribute && e.target.getAttribute('data-act');
      if (!act) return;
      bar.removeEventListener('click', onClick);
      if (act === 'ok') {
        try {
          Object.keys(localStorage).forEach(function (k) { if (k.indexOf('spmp-') === 0) localStorage.removeItem(k); });
          sessionStorage.clear();
        } catch (err) { /* penyimpanan tidak tersedia */ }
        location.href = PAGES[VER];
      } else {
        renderBar();
        select.focus();
      }
    });
  }

  function goAjuan(v) {
    var target = VER === 'bpmp' || VER === 'rapor' || VER === 'awal' ? '20-nov' : VER;
    var fn = v === 'ajuan-menunggu' ? window.demoApprovalPendingTeam : window.demoApprovalReturned;
    if (target === VER && typeof fn === 'function') { fn(); sync(); return; }
    location.assign(PAGES[target] + '?kepsek=' + v);
  }

  function goKepsek(v) {
    var target = VER === 'bpmp' || VER === 'rapor' || VER === 'awal' ? '20-nov' : VER;
    if (target === VER && typeof window.demoPrincipalDraftCycle === 'function') {
      if (v === 'kepsek-akses') window.demoKelolaAkses();
      else if (v === 'kepsek-awal') window.demoEmptyCycle();
      else if (v === 'kepsek-tinjau') window.demoPrincipalReview();
      else window.demoPrincipalDraftCycle(Number(v.slice(-1)));
      sync();
      return;
    }
    location.assign(PAGES[target] + '?kepsek=' + v.slice(7));
  }

  function onChange() {
    var v = select.value;
    if (v === 'reset') { askReset(); return; }
    if (v === 'login') { try { localStorage.removeItem('spmp-session-role'); } catch (e) { /* abaikan */ } location.assign((VER === 'awal' ? '../../' : '') + 'login.html'); return; }
    if (v === 'ajuan-menunggu' || v === 'ajuan-dikembalikan') { goAjuan(v); return; }
    if (v.indexOf('kepsek-') === 0) { goKepsek(v); return; }
    /* Pilihan lain kembali ke tampilan TPMSP (tim mutu). */
    if (typeof window.setPrincipalMode === 'function') window.setPrincipalMode(false);
    if (v.indexOf('bpmp-') === 0) { goBpmp(v.slice(5)); return; }
    if (v === 'pm-awal' || v === 'pm-rekomendasi') {
      if (typeof window.demoProfilMutu === 'function') { window.demoProfilMutu(v === 'pm-rekomendasi'); sync(); }
      else location.assign(PAGES[appTarget()] + '?profilmutu=' + (v === 'pm-rekomendasi' ? 'rekomendasi' : 'awal'));
      return;
    }
    if (v === 'tinjau') { goReview(); return; }
    if (v === 'tersimpan') { goSaved(); return; }
    if (v.indexOf('beranda-draf-') === 0) { goHome('draft-' + v.slice(13)); return; }
    if (v === 'beranda-awal') { goHome('empty'); return; }
    if (v === 'beranda-siklus') { goHome('siklus'); return; }
    if (v === 'beranda-siklus-selesai') { goHome('siklus-selesai'); return; }
    if (v === 'sesi-terkunci') { goHome('locked'); return; }
    if (v === 'sesi-peringatan') { goHome('idle-warn'); return; }
    if (v === 'sesi-berakhir') { goHome('idle-ended'); return; }
    if (v === 'sesi-kedaluwarsa') { goHome('lock-expired'); return; }
    if (v === 'sesi-diambil-alih') { goHome('taken-over'); return; }
    if (v === 'beranda-log-lengkap') { goHome('log-lengkap'); return; }
    if (v === 'beranda-belum-evaluasi') { goHome('evaluation-closed'); return; }
    if (v === 'beranda-evaluasi') { goHome('evaluation-open'); return; }
    if (v === 'beranda-tindaklanjut') { goHome('followup'); return; }
    if (v === 'ringkasan') { goSummary(); return; }
    if (v.indexOf('ed-') === 0) { goReflection({ 'ed-mulai': 'start', 'ed-tinjau': 'review', 'ed-tersimpan': 'saved' }[v]); return; }
    if (v.indexOf('step-') === 0) { goStep(Number(v.slice(5))); return; }
    var file = PAGES[v] ? PAGES[v].split('/').pop() : '';
    if (v === VER && v !== 'rapor' && path.split('/').pop() === file) { sync(); return; }
    if (PAGES[v]) location.assign(PAGES[v]);
  }

  /* Tampil atau sembunyikan bar. Pilihan disimpan di peramban (bukan kunci "spmp-", agar tidak terhapus saat reset)
   * dan hanya berlaku di Dasbor BPMP, tempat tombolnya ada (menu akun). */
  var VIS_KEY = 'proto-bar-visible';
  function barVisible() { try { return localStorage.getItem(VIS_KEY) !== '0'; } catch (e) { return true; } }
  function applyVisibility() { if (bar) bar.hidden = VER === 'bpmp' && !barVisible(); }
  window.ProtoBar = {
    visible: barVisible,
    set: function (v) { try { localStorage.setItem(VIS_KEY, v ? '1' : '0'); } catch (e) { /* abaikan */ } applyVisibility(); }
  };

  function mount() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    bar = document.createElement('div');
    bar.className = 'spmp-ctl';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Kontrol Prototipe');
    document.body.insertBefore(bar, document.body.firstChild);
    applyVisibility();
    renderBar();
    var app = document.getElementById('app');
    if (app && window.MutationObserver) new MutationObserver(sync).observe(app, { childList: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
