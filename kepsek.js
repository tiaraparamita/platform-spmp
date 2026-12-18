/* Peran Kepala sekolah di aplikasi satdik (prototipe).
 * Kepala sekolah menjalankan Siklus SPMI seperti TPMSP, dengan tambahan:
 *  - Beranda "Siklus Sekolah" (daftar siklus + tombol lanjut/tinjau)
 *  - Tinjau rencana: simpan draf tinjauan dan setujui rencana (dengan konfirmasi), yang mengunci Step 1–3
 *  - Tampilan awal "Kenali langkah perbaikan sekolah" saat siklus belum dimulai
 * Tidak termasuk: dasbor pemantauan dan akses pengguna (milik pengawas, BPMP, dan admin).
 * Semua keputusan hanya tersimpan di peramban (data contoh). Mode dipilih lewat Kontrol Prototipe. */
(function () {
  'use strict';
  var KEY = 'spmp-principal-rfc-demo-v1';
  var MODE_KEY = 'spmp-principal-mode-v1';
  var KEPSEK = { name: 'Ratna Kusuma, M.Pd.', email: 'ratna.kusuma@guru.sma.belajar.id' };
  var defaults = { planApproved: false, planReviewDraft: false, planReviewDraftAt: '', planNote: '', events: [] };

  function read() { try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return Object.assign({}, defaults); } }
  function setS(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
  function text(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  window.__principalMode = localStorage.getItem(MODE_KEY) === 'principal';
  window.setPrincipalMode = function (on) {
    window.__principalMode = !!on;
    localStorage.setItem(MODE_KEY, on ? 'principal' : 'team');
  };

  var cycleYear = function () { return (typeof data === 'undefined' ? '2027/2028' : data.year) || '2027/2028'; };
  var cyclePeriod = function () { var p = cycleYear().split('/'); return 'Juli ' + p[0] + ' – Juni ' + p[1]; };
  var hasPlan = function () { return !!(data && (data.principalApprovalPending || data.status === 'Sudah ada rencana') && (data.priorities || []).length && (data.activities || []).length); };
  var pendingApproval = function () { return !!(data && data.principalApprovalPending && data.status === 'Draf' && !read().planApproved && hasPlan()); };

  function pushEvent(t) {
    var s = read();
    s.events.unshift({ text: t, when: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date()) });
    setS(s);
  }
  function closeDialog() { var d = document.getElementById('confirm-dialog'); if (d) d.close(); }
  function dialog(title, body, actions) { return sessionDialog(title, body, actions, { size: 'md', dismissible: true }); }
  window.principalCloseDialog = closeDialog;

  /* ---------- Beranda: Siklus Sekolah ---------- */
  function principalCycleList() {
    var priorities = data.priorities || [], activities = data.activities || [];
    var cycle = typeof cycleStage === 'function' ? cycleStage(data) : { label: 'Menetapkan', note: 'Langkah 1 dari 6', step: 0 };
    var nameOf = function (id) { var i = typeof ind === 'function' ? ind(id) : null; return text((i && i.name) || ((data.ownIndicators || []).find(function (x) { return x.id === id; }) || {}).name || id); };
    var priorityMarkup = priorities.length ? priorities.map(function (id) { return '<span class="sd-cell-title">' + nameOf(id) + '</span>'; }).join('') : '<span class="sd-cell-title">Belum ada prioritas dipilih</span>';
    var finished = data.status === 'Selesai';
    var action = '';
    if (pendingApproval()) action = sdBtn('Tinjau rencana', { variant: 'primary', onclick: 'principalOpenPlan()', className: 'pv-btn' });
    else if (!finished) action = sdBtn('Lanjutkan', { variant: 'secondary', onclick: 'principalContinueCycle()', className: 'pv-btn' });
    var status = pendingApproval() ? sdBadge('Menunggu persetujuan', 'amber') : sdBadge(cycle.label, cycle.tone || 'blue');
    var note = pendingApproval() ? 'Rencana diajukan untuk ditinjau' : cycle.note;
    var cells = [
      '<span class="sd-cell-title">Siklus ' + text(cycleYear()) + '</span><span class="sd-cell-sub pv-cycle-sub">' + text(cyclePeriod()) + '</span>',
      priorityMarkup + '<span class="sd-cell-sub pv-cycle-sub">' + activities.length + ' kegiatan</span>',
      status + '<span class="sd-cell-sub pv-cycle-sub">' + text(note) + '</span>',
      { className: 'pv-cycle-action', html: action }
    ];
    var columns = [{ label: 'Tahun ajaran' }, { label: 'Prioritas dan kegiatan' }, { label: 'Langkah' }, { label: 'Tindakan', align: 'right' }];
    return '<section class="pv-cycle-section" aria-labelledby="pv-cycle-heading"><div class="pv-cycle-heading"><div><h2 id="pv-cycle-heading">Siklus Sekolah</h2><p>Satu perjalanan perbaikan untuk setiap tahun ajaran.</p></div></div><div class="pv-cycle-table-wrap">' +
      sdTable({ caption: 'Siklus sekolah', className: 'pv-cycle-table', columns: columns, rows: [cells] }) + '</div></section>';
  }
  window.principalDashboard = function () { return principalCycleList() + (typeof activityLogSection === 'function' ? activityLogSection() : ''); };

  window.principalContinueCycle = function () {
    var cur = typeof cycleStage === 'function' ? cycleStage(data).step : 0;
    if (data.status === 'Draf') { start(); return; }
    if (cur <= 3 && typeof openExecution === 'function') { openExecution(); return; }
    if (cur === 4 && typeof openEvaluation === 'function') { openEvaluation(); return; }
    if (cur >= 5 && typeof openFollowup === 'function') { openFollowup(); return; }
    toast('Belum ada langkah yang dapat dilanjutkan.');
  };

  /* ---------- Siklus belum dimulai ---------- */
  window.principalEmptyCycleView = function () {
    var year = text(cycleYear());
    var art = ['img-expectation-score-arrow-target.svg', 'img-magnifying-glass-identify.svg', 'img-document-pencil-fill.svg', 'img-task-checklist.svg', 'img-presentation-data-chart.svg', 'img-circulation-progress-chart-data-document.svg'];
    var steps = [['Menetapkan', 'Pilih prioritas perbaikan sekolah'], ['Memetakan', 'Kenali akar masalahnya'], ['Merencanakan', 'Susun kegiatan dan anggaran'], ['Melaksanakan', 'Jalankan kegiatan yang direncanakan'], ['Mengevaluasi', 'Nilai efektivitas kegiatan sekolah'], ['Mengendalikan', 'Tentukan perbaikan dan tindak lanjut']];
    return '<section class="sx-intro" aria-labelledby="sx-intro-title"><div class="sx-panel"><h2 id="sx-intro-title">Kenali langkah perbaikan sekolah</h2><p class="sx-lede">Enam langkah mengubah data menjadi perbaikan yang berangkat dari kebutuhan murid, selama satu tahun ajaran.</p><ol class="sx-track">' +
      steps.map(function (st, i) { return '<li><div class="sx-node"><img class="sx-art" src="assets/illustrations/' + art[i] + '" width="60" height="60" alt="" aria-hidden="true"><b>' + (i + 1) + '</b></div><h3>' + st[0] + '</h3><p>' + st[1] + '</p></li>'; }).join('') +
      '</ol><div class="sx-loop" aria-hidden="true"><span>Hasil evaluasi menjadi bekal siklus berikutnya</span></div><p class="sr-only">Hasil evaluasi menjadi bekal siklus berikutnya.</p></div>' +
      '<div class="sx-start"><div><div class="sx-start-title"><h2>Siklus ' + year + '</h2><span class="sd-badge sd-badge-gray">Belum dimulai</span></div><p>Mulai dengan memilih 2–3 prioritas yang paling dibutuhkan murid.</p></div>' +
      '<div class="sx-actions">' + sdBtn('Pelajari selengkapnya', { variant: 'secondary', size: 'lg', onclick: "go('help')" }) + sdBtn('Mulai siklus ' + year, { variant: 'ultimate', size: 'lg', trailingIcon: 'arrow-right', onclick: 'principalStartEmptyCycle()' }) + '</div></div></section>';
  };
  window.principalStartEmptyCycle = function () { simulate('empty'); start(); };
  window.demoEmptyCycle = function () {
    window.setPrincipalMode(true);
    page = 'cycle-empty'; outcomeView = ''; previewFrom = null;
    render(); window.scrollTo(0, 0);
  };

  /* ---------- Tinjau rencana: persetujuan ---------- */
  window.principalPlanReview = function () {
    var s = read();
    var html = review();
    var panel = '<section class="review-submit-panel" aria-labelledby="review-submit-title"><div class="review-submit-text"><h2 id="review-submit-title">Ketentuan persetujuan</h2><p>Periksa rencana sebelum memberikan persetujuan.</p><ol class="review-terms">' +
      '<li><b>Rencana menjadi acuan.</b> Prioritas, akar masalah, kegiatan, dan anggaran akan digunakan dalam pelaksanaan siklus.</li>' +
      '<li><b>Perubahan lewat admin.</b> Jika rencana yang sudah disetujui perlu diubah, hubungi admin untuk membuka revisi.</li>' +
      '<li><b>Terhubung dengan dokumen sekolah.</b> Pastikan RKT dan RKAS menjadi rujukan keputusan yang disetujui.</li>' +
      '<li><b>ARKAS diisi manual.</b> Rincian anggaran belum terkirim otomatis. Unduh RKAS, lalu salin rinciannya ke ARKAS.</li></ol></div>' +
      '<div class="review-submit-actions">' + (s.planApproved ? sdBadge('Rencana disetujui', 'green') :
        (s.planReviewDraft ? sdBadge('Draf tinjauan tersimpan', 'blue') : '') +
        sdBtn('Simpan draf', { variant: 'secondary', onclick: 'principalSaveReviewDraft()' }) +
        sdBtn('Setujui rencana', { variant: 'primary', onclick: 'principalOpenApproval()' })) + '</div></section></section>';
    var i = html.indexOf('<section class="review-submit-panel"');
    return i < 0 ? html : html.slice(0, i) + panel;
  };
  window.principalOpenPlan = function () { page = 'review'; render(); window.scrollTo(0, 0); };
  window.principalSaveReviewDraft = function () {
    var s = read(); s.planReviewDraft = true; s.planReviewDraftAt = new Date().toISOString(); setS(s);
    pushEvent('Menyimpan draf tinjauan rencana'); render();
    toast('Draf tinjauan disimpan. Rencana tetap menunggu persetujuan.');
  };
  window.principalOpenApproval = function () {
    dialog('Setujui rencana?',
      '<p>Anda akan menyetujui rencana sekolah ini.</p><p>Setelah disetujui, Kepala Sekolah tidak dapat mengubah pengisian Langkah 1–3. Pastikan semua informasi pada rencana sudah benar sebelum melanjutkan.</p>' +
      sdCheckbox({ id: 'pv-approve-confirm', label: 'Saya memastikan informasi dalam rencana sudah benar dan siap disetujui.' }),
      sdBtn('Kembali', { variant: 'secondary', onclick: 'principalCloseDialog()' }) + sdBtn('Ya, setujui rencana', { variant: 'primary', onclick: 'principalConfirmApproval()' }));
  };
  window.principalConfirmApproval = function () {
    var c = document.getElementById('pv-approve-confirm');
    if (!c || !c.checked) { if (c) c.focus(); toast('Konfirmasi bahwa informasi rencana sudah benar sebelum menyetujui.'); return; }
    var s = read(); s.planApproved = true; s.planReviewDraft = false;
    s.planNote = 'Rencana disetujui setelah Kepala Sekolah mengonfirmasi kebenaran informasi.'; setS(s);
    /* Rencana tersimpan: Step 1–3 terkunci lewat status "Sudah ada rencana". */
    data.status = 'Sudah ada rencana';
    data.planSaved = Object.fromEntries((data.priorities || []).map(function (id) { return [id, true]; }));
    data.principalApprovalPending = false; data.principalApprovedDemo = true;
    if (typeof logActivity === 'function') logActivity('Kepala sekolah menyetujui rencana Siklus ' + cycleYear(), KEPSEK);
    pushEvent('Menyetujui rencana sekolah setelah mengonfirmasi informasi');
    save();
    closeDialog(); go('home'); toast('Rencana disetujui. Pengisian Langkah 1–3 terkunci.');
  };

  /* ---------- Skenario untuk Kontrol Prototipe ---------- */
  window.principalResetApproval = function () { var s = read(); s.planApproved = false; s.planReviewDraft = false; s.planNote = ''; setS(s); };
  window.demoPendingApproval = function () {
    window.setPrincipalMode(true); principalResetApproval();
    prepareDemo(); data.status = 'Draf'; data.planSaved = {}; data.principalApprovalPending = true; data.principalApprovedDemo = false; save(); go('home');
  };
  window.demoPrincipalReview = function () { window.demoPendingApproval(); window.principalOpenPlan(); };
  window.demoPrincipalApproved = function () {
    window.setPrincipalMode(true);
    simulate('active');
    var s = read(); s.planApproved = true; s.planReviewDraft = false; setS(s);
    data.principalApprovalPending = false; data.principalApprovedDemo = true; save(); go('home');
  };
  window.demoPrincipalDraftCycle = function (step) {
    var n = Math.max(1, Math.min(6, Number(step) || 1));
    window.setPrincipalMode(true); principalResetApproval();
    if (n <= 2) { demoDraft('draft-' + n); data.principalApprovalPending = false; data.principalApprovedDemo = false; save(); }
    else if (n === 3) { window.demoPendingApproval(); data.lastStep = 2; save(); }
    else {
      jump(n - 1); data.principalApprovalPending = false; data.principalApprovedDemo = true; save();
      var s = read(); s.planApproved = true; setS(s);
      page = 'home'; render(); window.scrollTo(0, 0);
    }
  };

  /* Dibuka dari halaman lain lewat ?kepsek=awal|tinjau|draf-1..6 */
  try {
    var q = new URLSearchParams(location.search), k = q.get('kepsek');
    if (k && typeof data !== 'undefined') {
      q.delete('kepsek'); window.history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : ''));
      if (k === 'awal') window.demoEmptyCycle();
      else if (k === 'tinjau') window.demoPrincipalReview();
      else if (/^draf-[1-6]$/.test(k)) window.demoPrincipalDraftCycle(Number(k.slice(-1)));
    } else if (window.__principalMode && typeof render === 'function' && typeof data !== 'undefined') render();
  } catch (e) { /* abaikan */ }
})();
