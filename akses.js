/* Akses pengguna dan Peran dan hak akses untuk Dasbor BPMP Opsi 2 (prototipe, data contoh).
 * Dipindahkan dari prototipe Admin Pusat. Semua data hidup di memori halaman dan kembali ke awal saat dimuat ulang.
 * bpmp.js memanggil BA.body('akses' | 'peran') saat merender dan mengisi BA.onChange agar halaman digambar ulang. */
(function () {
  'use strict';

  var ROLES = {
    kepsek: { l: 'Kepala sekolah', w: 'sekolah', can: 'Mengisi dan menyetujui semua tahap di satuan pendidikannya.' },
    tpmsp: { l: 'TPMSP', w: 'sekolah', can: 'Mengisi semua tahap di sekolahnya.' },
    guru: { l: 'Guru non-TPMSP', w: 'sekolah', can: 'Memantau siklus di satuan pendidikannya.' },
    pengawas: { l: 'Pengawas', w: 'binaan', can: 'Memantau satuan pendidikan binaannya.' },
    dinasprov: { l: 'Dinas provinsi', w: 'provinsi', can: 'Memantau satuan pendidikan di wilayah provinsi.' },
    dinaskab: { l: 'Dinas kabupaten/kota', w: 'kabkot', can: 'Memantau satuan pendidikan di wilayah kabupaten/kota.' },
    upt: { l: 'UPT/BPMP', w: 'provinsi', can: 'Memantau satuan pendidikan di wilayah provinsi.' },
    akr: { l: 'Badan akreditasi', w: 'nasional', can: 'Memantau satuan pendidikan di seluruh Indonesia untuk keperluan akreditasi.' },
    pusat: { l: 'Admin pusat', w: 'nasional', can: 'Memantau akses satuan pendidikan di seluruh Indonesia.' }
  };
  var PROV = ['Aceh', 'Bali', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Kalimantan Selatan', 'Sulawesi Selatan'];
  var KAB = { 'Aceh': ['Kota Banda Aceh'], 'Bali': ['Kota Denpasar'], 'DKI Jakarta': ['Kota Jakarta Pusat', 'Kota Jakarta Selatan'], 'Jawa Barat': ['Kota Bandung', 'Kab. Garut', 'Kota Bogor'], 'Jawa Tengah': ['Kab. Klaten', 'Kota Semarang'], 'Jawa Timur': ['Kota Surabaya', 'Kab. Malang'], 'Kalimantan Selatan': ['Kota Banjarmasin'], 'Sulawesi Selatan': ['Kota Makassar'] };
  var SI = { '20260001': ['Jawa Barat', 'Kota Bandung', 'SMA'], '20260112': ['Jawa Barat', 'Kota Bogor', 'SMA'], '20260245': ['Jawa Tengah', 'Kota Semarang', 'SMP'], '20260388': ['Jawa Tengah', 'Kab. Klaten', 'SMP'], '20260410': ['Jawa Barat', 'Kota Bandung', 'SD'], '20260523': ['Jawa Tengah', 'Kab. Klaten', 'SD'], '20260617': ['Jawa Timur', 'Kota Surabaya', 'SMK'], '20260734': ['Jawa Timur', 'Kab. Malang', 'SMP'], '20260851': ['DKI Jakarta', 'Kota Jakarta Selatan', 'SMA'], '20260968': ['Bali', 'Kota Denpasar', 'PAUD'], '20261075': ['Sulawesi Selatan', 'Kota Makassar', 'SD'], '20261182': ['Jawa Timur', 'Kab. Malang', 'SMK'] };
  var SCH = { '20260001': 'SMA Rakyat 3', '20260112': 'SMA Nusantara 2', '20260245': 'SMP Harapan 1', '20260388': 'SMP Negeri 5', '20260410': 'SD Negeri 2 Cibiru', '20260523': 'SD Negeri Klaten 4', '20260617': 'SMK Bina Karya', '20260734': 'SMP Tunas Bangsa', '20260851': 'SMA Cendekia 1', '20260968': 'TK Pelangi Ceria', '20261075': 'SD Bhakti Nusa', '20261182': 'SMK Teknik Mandiri' };
  var JEN = ['PAUD', 'SD', 'SMP', 'SMA', 'SMK'];
  var NAMA = ['Ratih Sari', 'Yoga Firmansyah', 'Bagus Wicaksono', 'Fitri Amalia', 'Ahmad Fauzi', 'Agus Setiadi', 'Siti Rahmawati', 'Bambang Hartono', 'Lina Marlina', 'Hendra Gunawan', 'Maria Ulfa', 'Ratna Kusuma', 'Joko Susilo', 'Budi Santoso', 'Dewi Lestari', 'Rina Marlina', 'Arif Rahman', 'Wulan Sari', 'Putu Wirawan', 'Nanda Prasetyo', 'Sari Handayani', 'Taufik Hidayat', 'Andi Saputra', 'Yusuf Maulana', 'Nur Halimah', 'Asep Sudrajat', 'Ani Suryani', 'Rudi Hartanto', 'Maya Sari', 'Hasan Basri', 'Indah Permata', 'Fajar Nugroho', 'Galih Pratama', 'Citra Ayu', 'Dimas Aditya', 'Eka Putri', 'Gita Lestari', 'Irfan Hakim', 'Kurnia Dewi', 'Lukman Hakim', 'Mega Wati', 'Novi Andriani', 'Oki Saputra', 'Prita Anggun', 'Rizky Ramadhan', 'Sinta Bella', 'Teguh Santoso', 'Umi Kalsum', 'Vina Rahayu', 'Wahyu Kurniawan', 'Yuni Astuti', 'Zaki Mubarak'];
  var SPEC = [ /* [peran, instansi, wilayah, domain] */
    ['pusat', 'Direktorat SMA', 'Seluruh Indonesia', 'kemendikdasmen.go.id'], ['pusat', 'Direktorat SD', 'Seluruh Indonesia', 'kemendikdasmen.go.id'], ['pusat', 'Direktorat PAUD', 'Seluruh Indonesia', 'kemendikdasmen.go.id'],
    ['upt', 'BPMP Provinsi Jawa Tengah', 'Jawa Tengah', 'bpmpjateng.kemendikdasmen.go.id'], ['upt', 'BPMP Provinsi Aceh', 'Aceh', 'bpmpaceh.kemendikdasmen.go.id'], ['upt', 'BPMP Provinsi Bali', 'Bali', 'bpmpbali.kemendikdasmen.go.id'], ['upt', 'BPMP Provinsi Jawa Timur', 'Jawa Timur', 'bpmpjatim.kemendikdasmen.go.id'],
    ['dinasprov', 'Dinas Pendidikan Provinsi Jawa Barat', 'Jawa Barat', 'disdik.jabarprov.go.id'], ['dinaskab', 'Dinas Pendidikan Kota Bandung', 'Kota Bandung', 'disdik.bandungkota.go.id'], ['dinasprov', 'Dinas Pendidikan Provinsi DKI Jakarta', 'DKI Jakarta', 'belajar.id'], ['dinaskab', 'Dinas Pendidikan Kota Surabaya', 'Kota Surabaya', 'disdik.surabaya.go.id'], ['dinaskab', 'Dinas Pendidikan Kab. Garut', 'Kab. Garut', 'disdik.garutkab.go.id'], ['dinaskab', 'Dinas Pendidikan Kota Makassar', 'Kota Makassar', 'disdik.makassarkota.go.id'], ['dinasprov', 'Dinas Pendidikan Provinsi Jawa Timur', 'Jawa Timur', 'disdik.jatimprov.go.id'],
    ['pengawas', 'Pengawas SMA', 'SMA Rakyat 3, SMA Nusantara 2', 'belajar.id'], ['pengawas', 'Pengawas SD', 'SD Negeri 2 Cibiru, SD Bhakti Nusa', 'belajar.id'], ['pengawas', 'Pengawas SMP', 'SMP Harapan 1, SMP Negeri 5, SMP Tunas Bangsa', 'belajar.id'], ['pengawas', 'Penilik PAUD', 'TK Pelangi Ceria', 'belajar.id'], ['pengawas', 'Pengawas SMK', 'SMK Bina Karya, SMK Teknik Mandiri', 'belajar.id'],
    ['akr', 'Asesor', 'Seluruh Indonesia', 'ban-pdm.contoh.id'], ['akr', 'Asesor', 'Seluruh Indonesia', 'ban-pdm.contoh.id'], ['akr', 'Sekretariat badan akreditasi', 'Seluruh Indonesia', 'ban-pdm.contoh.id'], ['akr', 'Asesor', 'Seluruh Indonesia', 'ban-pdm.contoh.id']
  ].concat(['20260001', '20260112', '20260245', '20260388', '20260410', '20260523', '20260617', '20260734', '20260851', '20260968'].map(function (k) { return ['kepsek', 'Kepala sekolah', k, 'guru']; }), [
    ['tpmsp', 'Guru Matematika', '20260001', 'guru'], ['tpmsp', 'Guru Bahasa Indonesia', '20260001', 'guru'], ['tpmsp', 'Wakasek Kurikulum', '20260001', 'guru'], ['tpmsp', 'Guru Bahasa Inggris', '20260112', 'guru'], ['tpmsp', 'Guru IPA', '20260245', 'guru'], ['tpmsp', 'Guru Kelas 4', '20260410', 'guru'], ['tpmsp', 'Guru Produktif', '20260617', 'guru'],
    ['guru', 'Guru Biologi', '20260001', 'guru'], ['guru', 'Guru Fisika', '20260001', 'guru'], ['guru', 'Guru BK', '20260112', 'guru'], ['guru', 'Guru PJOK', '20260245', 'guru'], ['guru', 'Guru Kelas 2', '20260410', 'guru'], ['guru', 'Guru Seni Budaya', '20260851', 'guru']
  ]);
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var ME = 'admin.pusat@kemendikdasmen.go.id', ADMINS = [ME, 'dian.puspita@kemendikdasmen.go.id', 'rahmat.hidayat@kemendikdasmen.go.id'];
  var TODAY = { s: '11 Des 2026', n: 2026 * 400 + 11 * 32 + 11 };
  var PER = 10;
  /* Letak tombol Beri akses dan Unggah CSV: true = di hero (varian inverse), false = di header panel putih (Ultimate + Secondary) */
  var HERO_ACTIONS = true;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function slug(n) { return n.toLowerCase().replace(/ /g, '.'); }
  function isEmail(e) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); }
  function nameFrom(e) { return e.split('@')[0].split(/[._-]/).filter(Boolean).map(function (s) { return s[0].toUpperCase() + s.slice(1); }).join(' '); }
  function $(s) { return document.querySelector(s); }

  var users = SPEC.map(function (p, k) {
    var r = p[0], i = p[1], w = p[2], dom = p[3], n = NAMA[k % NAMA.length], isS = /^\d{8}$/.test(w), sch = isS ? SCH[w] : w;
    var jen = isS ? (sch.split(' ')[0] === 'TK' ? 'paud' : sch.split(' ')[0].toLowerCase()) : '';
    var e = dom === 'guru' ? slug(n) + '@guru.' + jen + '.belajar.id' : slug(n) + '@' + dom;
    var gm = (k * 5) % 11, gd = 1 + (k * 7) % 27, um = Math.min(11, gm + (k % 3)), ud = um === gm ? Math.min(28, gd + (k % 9)) : 1 + (k * 3) % 27;
    if (um === 11) ud = Math.min(ud, 11); /* data contoh tidak melewati TODAY */
    return { e: e, i: i, r: r, w: sch, u: ud + ' ' + BULAN[um] + ' 2026', us: 2026 * 400 + um * 32 + ud };
  }).sort(function (a, b) { return b.us - a.us; });
  users.forEach(function (u, k) {
    u.b = ADMINS[k % 3];
    if (u.r === 'tpmsp' || u.r === 'guru') { var ks = users.filter(function (x) { return x.r === 'kepsek' && x.w === u.w; })[0]; if (ks) u.b = ks.e; }
  });

  var A = { q: '', role: '', prov: '', kab: '', jen: '', pg: 1 };
  var F = null, opener = null, toastTimer = 0;
  var BA = window.BA = { onChange: function () {} };

  /* ---------- Data turunan ---------- */
  function npsnOf(u) { return Object.keys(SCH).filter(function (k) { return u.w.split(', ').indexOf(SCH[k]) >= 0; }); }
  function meta(u) {
    var l = npsnOf(u);
    if (l.length) return { p: l.map(function (x) { return SI[x][0]; }), k: l.map(function (x) { return SI[x][1]; }), j: l.map(function (x) { return SI[x][2]; }) };
    var p = [], k = [];
    if (PROV.indexOf(u.w) >= 0) p = [u.w];
    else { var q = Object.keys(KAB).filter(function (x) { return KAB[x].indexOf(u.w) >= 0; })[0]; if (q) { p = [q]; k = [u.w]; } }
    var m = u.i.match(/Direktorat (PAUD|SD|SMP|SMA|SMK)/);
    return { p: p, k: k, j: m ? [m[1]] : [] };
  }
  function regionsFor(u) {
    var ids = npsnOf(u);
    if (ids.length) { var out = []; ids.forEach(function (id) { var t = SI[id][1] + ', ' + SI[id][0]; if (out.indexOf(t) < 0) out.push(t); }); return out; }
    if (u.w === 'Seluruh Indonesia' || PROV.indexOf(u.w) >= 0) return [u.w];
    var prov = Object.keys(KAB).filter(function (p) { return KAB[p].indexOf(u.w) >= 0; })[0];
    if (prov) return [u.w + ', ' + prov];
    return u.w && u.w !== '—' ? [u.w] : [];
  }
  function filtered() {
    var q = A.q.toLowerCase().trim();
    return users.map(function (u, i) { return { u: u, i: i }; }).filter(function (x) {
      var u = x.u; if (A.role && u.r !== A.role) return false;
      var m = meta(u);
      if (A.prov && m.p.indexOf(A.prov) < 0) return false;
      if (A.kab && m.k.indexOf(A.kab) < 0) return false;
      if (A.jen && m.j.indexOf(A.jen) < 0) return false;
      return ((u.name || nameFrom(u.e)) + ' ' + u.e + ' ' + npsnOf(u).join(' ')).toLowerCase().indexOf(q) >= 0;
    });
  }

  /* ---------- Sel tabel ---------- */
  function tipSpan(cls, text, tip, aria) { return '<span class="' + cls + '" tabindex="0" data-tooltip="' + esc(tip) + '" aria-label="' + esc(aria) + '">' + text + '</span>'; }
  function schoolCell(u) {
    var ids = npsnOf(u); if (!ids.length) return '<span class="ak-no" aria-label="Tidak ada">–</span>';
    var first = ids[0], details = ids.map(function (id) { return (SCH[id] || id) + ' · NPSN ' + id; }).join(' · '), extras = ids.slice(1).map(function (id) { return SCH[id] || id; }).join(' dan ');
    return '<span class="ak-stack"><strong>' + esc(SCH[first] || first) + '</strong><span>NPSN ' + esc(first) + '</span>' + (ids.length > 1 ? tipSpan('ak-extra', '+' + (ids.length - 1), details, 'Satuan pendidikan lainnya: ' + extras) : '') + '</span>';
  }
  function regionCell(u) {
    var r = regionsFor(u); if (!r.length) return '<span class="ak-no" aria-label="Tidak ada">–</span>';
    return '<span class="ak-stack ak-stack-plain"><strong>' + esc(r[0]) + '</strong>' + (r.length > 1 ? tipSpan('ak-extra', '+' + (r.length - 1), r.join(' · '), 'Wilayah: ' + r.join(' dan ')) : '') + '</span>';
  }

  /* ---------- Halaman Akses pengguna ---------- */
  function sel(label, key, opts) {
    return sdSelect({ label: label, id: 'ak-f-' + key, value: A[key], onchange: "BA.setF('" + key + "',this.value)", options: [{ value: '', label: 'Semua' }].concat(opts.map(function (o) { return { value: o[0], label: o[1] }; })) });
  }
  function listBody() {
    var n = function (r) { return users.filter(function (u) { return u.r === r; }).length; };
    var any = A.role || A.prov || A.kab || A.jen || A.q;
    var actions = HERO_ACTIONS ? '' : '<span class="ak-actions">' + sdBtn('Unggah CSV', { variant: 'secondary', leadingIcon: 'arrow-up', onclick: 'BA.openCsv(this)', id: 'ak-csv' }) + sdBtn('Beri akses', { variant: 'ultimate', leadingIcon: 'add', onclick: 'BA.openForm(undefined,this)', id: 'ak-add' }) + '</span>';
    var tools = '<div class="bpmp-tools ak-tools" role="search">' +
      sdTextField({ label: 'Cari pengguna', id: 'ak-q', type: 'search', placeholder: 'Nama, email, atau NPSN', value: A.q, oninput: 'BA.search(this.value)', attrs: 'autocomplete="off"' }) +
      sel('Peran', 'role', Object.keys(ROLES).map(function (r) { return [r, ROLES[r].l + ' (' + n(r) + ')']; })) +
      sel('Provinsi', 'prov', PROV.map(function (x) { return [x, x]; })) +
      (A.prov ? sel('Kabupaten/kota', 'kab', (KAB[A.prov] || []).map(function (x) { return [x, x]; })) : '') +
      sel('Jenjang', 'jen', JEN.map(function (x) { return [x, x]; })) +
      (any ? sdBtn('Hapus saringan', { variant: 'quiet', onclick: 'BA.clear()' }) : '') + actions + '</div>';
    return '<main class="wrap page-bpmp ak-page">' + tools +
      '<div id="ak-table" class="ak-tbl"></div><div class="bpmp-pager" id="ak-pager"></div></main>';
  }
  function drawTable() {
    var L = filtered(), pages = Math.max(1, Math.ceil(L.length / PER));
    A.pg = Math.min(A.pg, pages);
    var S = L.slice((A.pg - 1) * PER, A.pg * PER);
    var columns = [{ label: 'Nama dan email' }, { label: 'Peran' }, { label: 'Satuan pendidikan / NPSN' }, { label: 'Wilayah' }, { label: 'Terakhir diperbarui' }, { label: 'Tindakan', align: 'right' }];
    var rows = S.length ? S.map(function (x) {
      var u = x.u, nm = u.name || nameFrom(u.e);
      return [
        '<span class="ak-stack"><strong>' + esc(nm) + '</strong>' + tipSpan('ak-clip', esc(u.e), u.e, 'Email: ' + u.e) + '</span>',
        esc(ROLES[u.r].l), schoolCell(u), regionCell(u),
        '<span class="ak-stack"><strong>' + esc(u.u) + '</strong>' + tipSpan('ak-clip', esc(u.b || '–'), u.b || '–', 'Email yang memperbarui: ' + (u.b || '–')) + '</span>',
        { className: 'sd-right', html: '<div class="ak-row-actions">' + sdBtn('Ubah akses ' + nm, { variant: 'quiet', size: 'sm', icon: 'edit', attrs: 'data-tooltip="Ubah akses"', onclick: 'BA.openForm(' + x.i + ',this)' }) + sdBtn('Cabut akses ' + nm, { variant: 'quiet', size: 'sm', icon: 'delete', className: 'ak-revoke', attrs: 'data-tooltip="Cabut akses"', onclick: 'BA.askRevoke(' + x.i + ',this)' }) + '</div>' }
      ];
    }) : [];
    var any = A.role || A.prov || A.kab || A.jen || A.q;
    $('#ak-table').innerHTML = S.length ? sdTable({ caption: 'Daftar akses pengguna Platform SPMI', columns: columns, rows: rows, className: 'bpmp-table ak-table' }) :
      '<div class="bpmp-empty"><h3>Pengguna tidak ditemukan</h3><p>Tidak ada pengguna yang cocok dengan pencarian dan saringan Anda. Hapus kata kunci atau atur ulang saringan.</p>' + sdBtn('Hapus saringan', { variant: 'secondary', onclick: 'BA.clear()' }) + '</div>';
    var first = L.length ? (A.pg - 1) * PER + 1 : 0, last = Math.min(A.pg * PER, L.length);
    $('#ak-pager').innerHTML = L.length ? '<span aria-live="polite">Menampilkan ' + first + ' sampai ' + last + ' dari ' + L.length + ' pengguna</span>' + pagination(A.pg, pages) : '';
  }
  /* Pagination Seragam: sampai 7 halaman semua nomor tampil; lebih dari itu halaman pertama, terakhir, dan aktif ±1 dengan "…" */
  function pagination(page, count) {
    if (count <= 1) return '';
    var nums = [];
    if (count <= 7) for (var i = 1; i <= count; i++) nums.push(i);
    else {
      var set = {}; [1, count, page - 1, page, page + 1].forEach(function (n) { if (n >= 1 && n <= count) set[n] = 1; });
      var keys = Object.keys(set).map(Number).sort(function (x, y) { return x - y; }), prev = 0;
      keys.forEach(function (n) { if (n - prev === 2) nums.push(prev + 1); else if (n - prev > 2) nums.push('…'); nums.push(n); prev = n; });
    }
    return '<nav class="ak-pagination" aria-label="Pagination">' +
      sdBtn('Halaman sebelumnya', { variant: 'quiet', size: 'sm', icon: 'chevron-left', disabled: page <= 1, onclick: 'BA.goPage(' + (page - 1) + ')', className: 'ak-pg-step' }) +
      nums.map(function (n) { return n === '…' ? '<span class="ak-pg-gap" aria-hidden="true">…</span>' : '<button type="button" class="ak-pg-num' + (n === page ? ' is-current' : '') + '"' + (n === page ? ' aria-current="page"' : '') + ' aria-label="Halaman ' + n + '" onclick="BA.goPage(' + n + ')">' + n + '</button>'; }).join('') +
      sdBtn('Halaman berikutnya', { variant: 'quiet', size: 'sm', icon: 'chevron-right', disabled: page >= count, onclick: 'BA.goPage(' + (page + 1) + ')', className: 'ak-pg-step' }) + '</nav>';
  }

  /* ---------- Halaman Peran dan hak akses ---------- */
  var SCOPE = { kepsek: 'Sekolahnya sendiri', tpmsp: 'Sekolahnya sendiri', guru: 'Satuan pendidikannya sendiri', pengawas: 'Satuan pendidikan binaannya', dinasprov: 'Satuan pendidikan di wilayah provinsi', dinaskab: 'Satuan pendidikan di wilayah kabupaten/kota', upt: 'Satuan pendidikan di wilayah provinsi', akr: 'Satuan pendidikan di seluruh Indonesia', pusat: 'Satuan pendidikan di seluruh Indonesia' };
  var CYCLE = { kepsek: 'Isi dan setujui', tpmsp: 'Isi' }, REFL = { kepsek: 'Isi dan setujui', tpmsp: 'Isi', guru: '', pengawas: 'Pantau hasil', dinasprov: 'Pantau hasil', dinaskab: 'Pantau hasil', upt: 'Pantau hasil', akr: 'Pantau', pusat: 'Pantau' };
  var GRP = [['Sekolah', ['kepsek', 'tpmsp', 'guru']], ['Pembina sekolah', ['pengawas', 'dinasprov', 'dinaskab', 'upt']], ['Lainnya', ['akr', 'pusat']]];
  function act(v) { return v ? '<span class="' + (v.indexOf('Isi') === 0 ? 'ak-yes' : '') + '">' + esc(v) + '</span>' : '<span class="ak-no" aria-label="Tidak ada">–</span>'; }
  function peranBody() {
    var rows = [];
    GRP.forEach(function (g) { rows.push({ group: esc(g[0]) }); g[1].forEach(function (r) { rows.push(['<strong>' + esc(ROLES[r].l) + '</strong>', esc(SCOPE[r]), act(CYCLE[r] || 'Pantau'), act(REFL[r])]); }); });
    return '<main class="wrap page-bpmp ak-page"><div class="ak-tbl">' +
      sdTable({ caption: 'Matriks peran dan hak akses Platform SPMI', columns: [{ label: 'Peran' }, { label: 'Cakupan satuan pendidikan' }, { label: 'Siklus mutu' }, { label: 'Refleksi mutu' }], rows: rows, className: 'bpmp-table ak-table ak-role-table' }) + '</div></main>';
  }

  /* ---------- Dialog ---------- */
  function layer() { var l = document.getElementById('ak-layer'); if (!l) { l = document.createElement('div'); l.id = 'ak-layer'; document.body.appendChild(l); } return l; }
  function closeLayer() { layer().innerHTML = ''; F = null; document.body.classList.remove('ak-modal-open'); var o = opener && document.body.contains(opener) ? opener : document.getElementById('ak-add'); if (o) o.focus(); opener = null; }
  function toast(t) {
    var el = document.getElementById('ak-toast');
    if (!el) { el = document.createElement('div'); el.id = 'ak-toast'; el.className = 'ak-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 4500);
  }
  function showDialog(id, title, desc, body, cls) {
    document.body.classList.add('ak-modal-open');
    layer().innerHTML = '<div class="ak-modal ' + (cls || '') + '" ><section class="ak-box" role="dialog" aria-modal="true" aria-labelledby="' + id + '"><header class="ak-dhead"><div><h2 id="' + id + '">' + esc(title) + '</h2><p>' + esc(desc) + '</p></div>' + sdBtn('Tutup', { variant: 'quiet', icon: 'close', onclick: 'BA.close()' }) + '</header><div class="ak-dbody">' + body + '</div></section></div>';
  }
  function npsnList() { return F.npsn.split(/[\s,;]+/).filter(Boolean); }
  function chip(label, extra, bad, onclick, aria) { return '<span class="ak-chip' + (bad ? ' is-bad' : '') + '">' + esc(label) + (extra ? ' <span class="ak-chip-n">' + esc(extra) + '</span>' : '') + '<button type="button" onclick="event.stopPropagation();' + onclick + '" aria-label="' + esc(aria) + '">×</button></span>'; }

  function openForm(i, btn) {
    opener = btn || null;
    var u = i !== undefined ? users[i] : null;
    F = { mode: 'manual', edit: i, emails: u ? [u.e] : [], role: u ? u.r : '', prov: '', kab: '', npsn: '', csv: null, csvName: '' };
    if (u) {
      var w = ROLES[u.r].w;
      if (w === 'sekolah' || w === 'binaan') F.npsn = npsnOf(u).join(', ');
      else if (u.w !== 'Seluruh Indonesia') { var p = Object.keys(KAB).filter(function (q) { return KAB[q].indexOf(u.w) >= 0; })[0]; if (p) { F.prov = p; F.kab = u.w; } else F.prov = u.w; }
    }
    showDialog(u ? 'ak-edit-title' : 'ak-add-title', u ? 'Ubah akses pengguna' : 'Beri akses', u ? 'Perbarui email, peran, satuan pendidikan, atau wilayah. Nama tampilan dan informasi pembaruan tercatat otomatis.' : 'Masukkan email, peran, dan cakupan akses.', '<div id="ak-fcard"></div>');
    drawForm(); setTimeout(function () { var f = $(u ? '#ak-em-edit' : '#ak-em-in'); if (f) f.focus(); }, 0);
  }
  function openCsv(btn) {
    opener = btn || null;
    F = { mode: 'csv', emails: [], role: '', prov: '', kab: '', npsn: '', csv: null, csvName: '' };
    showDialog('ak-csv-title', 'Unggah CSV', 'Tambahkan akses untuk beberapa pengguna sekaligus lewat berkas CSV.', '<div id="ak-fcard"></div>');
    drawForm(); setTimeout(function () { var d = $('.ak-drop'); if (d) d.focus(); }, 0);
  }
  function drawForm() {
    $('#ak-fcard').innerHTML = F.mode === 'manual' ? manualBody() : csvBody();
    drawChips(); drawNp(); drawFoot();
    var kab = $('#ak-kab'); if (kab) kab.disabled = !F.prov;
  }
  function manualBody() {
    var edit = F.edit !== undefined, hint = 'Gunakan email untuk masuk ke Rumah Pendidikan. Email belajar.id tidak wajib.';
    var email = edit ? sdTextField({ label: 'Alamat email', id: 'ak-em-edit', type: 'email', value: F.emails[0], helper: hint, attrs: 'required', oninput: "BA.emailEdit(this.value)" }) :
      '<div class="sd-field"><label class="sd-field-label" for="ak-em-in">Alamat email <span aria-hidden="true">*</span></label><div class="ak-tokbox" onclick="document.getElementById(\'ak-em-in\').focus()"><span class="ak-chips" id="ak-chips"></span><input id="ak-em-in" type="email" autocomplete="off" placeholder="' + (F.emails.length ? 'Tambah alamat email lain' : 'nama@instansi.go.id') + '" aria-required="true" onkeydown="BA.emKey(event)" onpaste="setTimeout(function(){BA.emCommit(document.getElementById(\'ak-em-in\'))},0)" onblur="BA.emCommit(this)"></div><span class="sd-field-hint">' + hint + '</span></div>';
    var role = sdSelect({ label: 'Peran', id: 'ak-role', value: F.role, options: [{ value: '', label: 'Pilih peran' }].concat(Object.keys(ROLES).map(function (r) { return { value: r, label: ROLES[r].l }; })), onchange: 'BA.setRole(this.value)' }) + (F.role ? '<span class="sd-field-hint">' + esc(ROLES[F.role].can) + '</span>' : '');
    return '<div class="ak-field">' + email + '</div><div class="ak-field">' + role + '</div>' + whereField() + '<div class="ak-foot" id="ak-foot"></div>';
  }
  function provSel() { return sdSelect({ label: 'Provinsi', id: 'ak-prov', value: F.prov, options: [{ value: '', label: 'Pilih provinsi' }].concat(PROV.map(function (p) { return { value: p, label: p }; })), onchange: 'BA.setProv(this.value)' }); }
  function whereField() {
    var w = F.role ? ROLES[F.role].w : ''; if (!w) return '';
    var f = function (x) { return '<div class="ak-field">' + x + '</div>'; };
    if (w === 'nasional') return f('<span class="sd-field-label">Wilayah</span><div class="ak-scope">Seluruh Indonesia</div><span class="sd-field-hint">Cakupan nasional ditetapkan otomatis untuk peran ini.</span>');
    if (w === 'sekolah' || w === 'binaan') return f('<label class="sd-field-label" for="ak-np-in">' + (w === 'binaan' ? 'Sekolah binaan / NPSN' : 'Sekolah / NPSN') + ' <span aria-hidden="true">*</span></label><div class="ak-tokbox" onclick="document.getElementById(\'ak-np-in\').focus()"><span class="ak-chips" id="ak-np-chips"></span><input id="ak-np-in" inputmode="numeric" autocomplete="off" aria-required="true" placeholder="NPSN, contoh 20260001" onkeydown="BA.npKey(event)" onpaste="setTimeout(function(){BA.npCommit(document.getElementById(\'ak-np-in\'))},0)" onblur="BA.npCommit(this)"></div><span class="sd-field-hint">Ketik NPSN untuk menampilkan nama sekolah otomatis.' + (w === 'binaan' ? ' Tambahkan beberapa NPSN jika perlu.' : '') + '</span>');
    if (w === 'kabkot') return f('<span class="sd-field-label">Wilayah <span aria-hidden="true">*</span></span><div class="ak-grid2">' + provSel() + sdSelect({ label: 'Kabupaten/kota', id: 'ak-kab', value: F.kab, options: [{ value: '', label: 'Pilih kabupaten/kota' }].concat((KAB[F.prov] || []).map(function (k) { return { value: k, label: k }; })), onchange: 'BA.setKab(this.value)' }) + '</div>');
    return f('<span class="sd-field-label">Wilayah <span aria-hidden="true">*</span></span><div class="ak-grid2">' + provSel() + '</div>');
  }
  function drawChips() {
    var c = $('#ak-chips'); if (!c) return;
    c.innerHTML = F.emails.map(function (e, k) { return chip(e, '', !isEmail(e), 'BA.delEmail(' + k + ')', 'Hapus ' + e); }).join('');
  }
  function drawNp() {
    var c = $('#ak-np-chips'); if (!c) return;
    var l = npsnList(), single = ROLES[F.role].w === 'sekolah';
    c.innerHTML = l.map(function (n, k) { return SCH[n] ? chip(SCH[n], n, false, 'BA.delNp(' + k + ')', 'Hapus ' + n) : chip(n + ' tidak ditemukan', '', true, 'BA.delNp(' + k + ')', 'Hapus ' + n); }).join('');
    $('#ak-np-in').placeholder = !l.length ? 'NPSN, contoh 20260001' : single ? 'Ganti NPSN' : 'Tambah NPSN lain';
  }
  function whereText() {
    var w = ROLES[F.role].w;
    if (w === 'nasional') return 'Seluruh Indonesia';
    if (w === 'sekolah' || w === 'binaan') return npsnList().map(function (n) { return SCH[n]; }).join(', ');
    if (w === 'kabkot') return F.kab;
    return F.prov || 'Seluruh Indonesia';
  }
  function manualValid() {
    var good = F.emails.filter(isEmail);
    if (!good.length || good.length !== F.emails.length || !F.role) return false;
    var w = ROLES[F.role].w, l = npsnList();
    if (w === 'sekolah') return l.length === 1 && !!SCH[l[0]];
    if (w === 'binaan') return l.length > 0 && l.every(function (n) { return SCH[n]; });
    if (w === 'kabkot') return !!F.kab;
    if (w === 'provinsi') return !!F.prov;
    return true;
  }
  function drawFoot() {
    var ft = $('#ak-foot'); if (!ft) return;
    var edit = F.edit !== undefined, msg, lbl, ok, act;
    if (F.mode === 'manual') {
      var n = F.emails.filter(isEmail).length, bad = F.emails.length - n, w = F.role && ROLES[F.role].w;
      msg = bad ? '<span class="ak-err">' + bad + ' alamat email tidak valid. Hapus alamat yang salah.</span>' : !n ? '' : !F.role ? n + ' alamat email. Pilih peran.' : manualValid() ? '<span class="ak-ok">Siap: ' + n + ' orang sebagai ' + esc(ROLES[F.role].l) + '.</span>' :
        npsnList().some(function (x) { return !SCH[x]; }) ? '<span class="ak-err">NPSN tidak ditemukan. Periksa kembali nomornya.</span>' : (w === 'sekolah' || w === 'binaan') ? 'Masukkan NPSN satuan pendidikan.' : 'Lengkapi wilayah.';
      lbl = edit ? 'Simpan' : 'Beri akses'; ok = manualValid(); act = 'BA.saveManual()';
    } else {
      var g = (F.csv || []).filter(function (r) { return !r.err; }).length, b = (F.csv || []).length - g;
      msg = F.csv ? '<span class="ak-ok">' + g + ' siap</span>' + (b ? ' · <span class="ak-err">' + b + ' baris dilewati</span>' : '') : 'Belum ada berkas.';
      lbl = 'Beri akses'; ok = g > 0; act = 'BA.saveCsv()';
    }
    ft.innerHTML = '<span class="ak-sp" aria-live="polite">' + msg + '</span>' + sdBtn('Batal', { variant: 'secondary', onclick: 'BA.close()' }) + sdBtn(lbl, { variant: 'ultimate', disabled: !ok, onclick: act });
  }
  function saveManual() {
    if (!manualValid()) return;
    var w = whereText();
    if (F.edit !== undefined) {
      var email = F.emails[0], ed = F.edit;
      if (users.some(function (u, i) { return i !== ed && u.e === email; })) { toast('Gagal menyimpan. Alamat email ini sudah dipakai, gunakan alamat lain.'); return; }
      Object.assign(users[ed], { e: email, r: F.role, w: w, u: TODAY.s, us: TODAY.n, b: ME });
      closeLayer(); BA.onChange(); toast('Berhasil menyimpan perubahan!'); return;
    }
    var upd = 0;
    F.emails.forEach(function (e) {
      var ex = users.filter(function (u) { return u.e === e; })[0];
      if (ex) { Object.assign(ex, { r: F.role, w: w, u: TODAY.s, us: TODAY.n }); upd++; }
      else users.unshift({ e: e, i: nameFrom(e), r: F.role, w: w, u: TODAY.s, us: TODAY.n, b: ME });
    });
    var n = F.emails.length; A.q = ''; A.role = ''; A.pg = 1;
    closeLayer(); BA.onChange(); toast('Berhasil memberi akses ke ' + n + ' orang' + (upd ? ' (' + upd + ' sudah ada dan diperbarui)' : '') + '!');
  }
  function askRevoke(i, btn) {
    opener = btn || null;
    var u = users[i], nm = u.name || nameFrom(u.e);
    document.body.classList.add('ak-modal-open');
    layer().innerHTML = '<div class="ak-modal"><div class="ak-box ak-box-sm" role="alertdialog" aria-modal="true" aria-labelledby="ak-rv-title" aria-describedby="ak-rv-desc"><h2 id="ak-rv-title">Cabut akses?</h2><p id="ak-rv-desc"><b>' + esc(nm) + '</b> (' + esc(u.e) + ') tidak bisa lagi memakai Platform SPMI. Akses bisa diberikan lagi nanti.</p><div class="ak-rv-row">' + sdBtn('Batal', { variant: 'secondary', onclick: 'BA.close()' }) + sdBtn('Cabut akses', { variant: 'destructive', onclick: 'BA.revoke(' + i + ')' }) + '</div></div></div>';
    setTimeout(function () { var b = $('#ak-layer .sd-btn-secondary'); if (b) b.focus(); }, 0);
  }

  /* ---------- CSV ---------- */
  var TEMPLATE = 'email,peran,provinsi,kabupaten_kota,npsn\nnama@disdik.jatimprov.go.id,Dinas provinsi,Jawa Timur,,\nnama@disdik.surabaya.go.id,Dinas kabupaten/kota,Jawa Timur,Kota Surabaya,\nnama@belajar.id,Pengawas,,,"20260001;20260112"\nnama@guru.sma.belajar.id,TPMSP,,,20260001\nnama@ban-pdm.contoh.id,Badan akreditasi,,,\nnama@kemendikdasmen.go.id,Admin pusat,,,\n';
  var SAMPLE = 'email,peran,provinsi,kabupaten_kota,npsn\nnanda.prasetyo@disdik.jatimprov.go.id,Dinas provinsi,Jawa Timur,,\nwulan.sari@disdik.surabaya.go.id,Dinas kabupaten/kota,Jawa Timur,Kota Surabaya,\narif.rahman@bpmpkalsel.kemendikdasmen.go.id,UPT/BPMP,Kalimantan Selatan,,\ndewi.anggraini@belajar.id,Pengawas,,,"20260410;20260388"\nputu.wirawan@ban-pdm.contoh.id,Badan akreditasi,,,\nsari.handayani@kemendikdasmen.go.id,Admin pusat,,,\ntaufik.hidayat@guru.sma.belajar.id,TPMSP,,,20260112\nandi.saputra@belajar,Pengawas,,,20260245\nrina.melati@disdik.bogorkota.go.id,Kepala Dinas,Jawa Barat,,\nyoga.pratama@guru.smp.belajar.id,Guru non-TPMSP,,,29999999\n';
  function csvBody() {
    var how = '<p class="ak-csvhow">Unduh templat, isi satu orang per baris, lalu unggah. Nama dan informasi pembaruan tercatat otomatis.</p><div class="ak-csvlinks">' + sdBtn('Unduh templat', { variant: 'quiet', size: 'sm', leadingIcon: 'download', onclick: 'BA.dlTemplate()' }) +
      '<details class="ak-rules"><summary>Cara mengisi kolom</summary><table><tbody><tr><td><b>email</b></td><td>Alamat email untuk masuk.</td></tr><tr><td><b>peran</b></td><td>' + Object.keys(ROLES).map(function (r) { return esc(ROLES[r].l); }).join(', ') + '.</td></tr><tr><td><b>provinsi</b></td><td>Untuk dinas dan UPT/BPMP. Badan akreditasi dan admin pusat mencakup seluruh Indonesia; kosongkan kolom wilayah.</td></tr><tr><td><b>kabupaten_kota</b></td><td>Khusus dinas kabupaten/kota.</td></tr><tr><td><b>npsn</b></td><td>Untuk peran sekolah dan pengawas. Lebih dari satu: pisahkan dengan titik koma.</td></tr></tbody></table></details></div>';
    var up = F.csv ? csvPreview() : '<label class="ak-drop" tabindex="0" role="button" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.querySelector(\'input\').click()}" ondragover="event.preventDefault();this.classList.add(\'over\')" ondragleave="this.classList.remove(\'over\')" ondrop="event.preventDefault();this.classList.remove(\'over\');BA.readFile(event.dataTransfer.files[0])">' + sdIcon('arrow-up') + '<b>Pilih berkas CSV</b><span>atau seret berkas ke sini</span><input type="file" accept=".csv,text/csv" hidden onchange="BA.readFile(this.files[0])"></label><p class="ak-hint">' + sdBtn('Pakai berkas contoh', { variant: 'quiet', size: 'sm', onclick: "BA.loadCsv(BA.SAMPLE,'contoh-akses.csv')" }) + '</p>';
    return '<div class="ak-field">' + how + '</div><div class="ak-field">' + up + '</div><div class="ak-foot" id="ak-foot"></div>';
  }
  function splitCsv(line) { var out = [], cur = '', q = false; for (var k = 0; k < line.length; k++) { var ch = line[k]; if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(function (s) { return s.trim(); }); }
  function loadCsv(text, name) {
    var lines = text.split(/\r?\n/).filter(function (l) { return l.trim(); });
    var head = splitCsv((lines[0] || '').toLowerCase()), idx = function (k) { return head.indexOf(k); };
    var roleKey = function (v) { return Object.keys(ROLES).filter(function (k) { return ROLES[k].l.toLowerCase() === v.toLowerCase() || k === v.toLowerCase(); })[0]; };
    F.csv = lines.slice(1).map(function (l, n) {
      var c = splitCsv(l), g = function (k) { return idx(k) >= 0 ? (c[idx(k)] || '') : ''; };
      var e = g('email').toLowerCase(), r = roleKey(g('peran')), p = g('provinsi'), kb = g('kabupaten_kota'), np = g('npsn').split(/[;\s]+/).filter(Boolean), err = '';
      if (!isEmail(e)) err = 'Format email tidak valid'; else if (!r) err = 'Pilih peran yang tersedia';
      else {
        var w = ROLES[r].w;
        if ((w === 'sekolah' || w === 'binaan') && !np.length) err = 'Masukkan NPSN satuan pendidikan';
        else if ((w === 'sekolah' || w === 'binaan') && np.some(function (x) { return !SCH[x]; })) err = 'NPSN tidak ditemukan';
        else if ((w === 'kabkot' || w === 'provinsi') && !p) err = 'Pilih provinsi';
        else if (w === 'kabkot' && !kb) err = 'Pilih kabupaten/kota';
        else if (w === 'nasional' && (p || kb || np.length)) err = 'Cakupan peran ini seluruh Indonesia. Kosongkan kolom wilayah';
      }
      var where = !r ? '—' : ROLES[r].w === 'nasional' ? 'Seluruh Indonesia' : np.length ? np.map(function (x) { return SCH[x] || x; }).join(', ') : kb || p || 'Seluruh Indonesia';
      return { line: n + 2, e: e, r: r, raw: g('peran'), where: where, err: err };
    });
    F.csvName = name; drawForm();
  }
  function csvPreview() {
    var bad = F.csv.filter(function (r) { return r.err; }).length;
    var rows = F.csv.slice().sort(function (a, b) { return (!!b.err) - (!!a.err); }).map(function (r) {
      return '<tr><td><div class="ak-em">' + esc(r.e) + '</div><div class="ak-mut">' + (r.r ? esc(ROLES[r.r].l) : '<span class="ak-err">' + esc(r.raw) + '</span>') + ' · ' + esc(r.where) + '</div></td><td class="ak-nowrap">' + (r.err ? '<span class="ak-err">' + esc(r.err) + '</span><div class="ak-mut">Baris ' + r.line + '</div>' : '<span class="ak-ok">Siap</span>') + '</td></tr>';
    }).join('');
    return '<div class="ak-filebar"><div><b>' + esc(F.csvName) + '</b><div class="ak-mut">' + F.csv.length + ' baris</div></div>' + sdBtn('Ganti berkas', { variant: 'secondary', size: 'sm', onclick: 'BA.resetCsv()' }) + '</div>' +
      (bad ? '<p class="ak-hint"><span class="ak-err">' + bad + ' baris bermasalah akan dilewati.</span> Perbaiki berkas, lalu unggah lagi.</p>' : '') +
      '<div class="ak-prev"><table><thead><tr><th scope="col">Alamat email</th><th scope="col">Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function saveCsv() {
    var ok = F.csv.filter(function (r) { return !r.err; });
    ok.forEach(function (r) {
      var ex = users.filter(function (u) { return u.e === r.e; })[0];
      if (ex) Object.assign(ex, { r: r.r, w: r.where, u: TODAY.s, us: TODAY.n });
      else users.unshift({ e: r.e, i: nameFrom(r.e), r: r.r, w: r.where, u: TODAY.s, us: TODAY.n, b: ME });
    });
    A.q = ''; A.role = ''; A.pg = 1; closeLayer(); BA.onChange(); toast('Berhasil memberi akses ke ' + ok.length + ' orang!');
  }

  /* ---------- Tooltip email dan satdik ---------- */
  var tipTarget = null;
  function hideTip() { var t = $('#ak-tip'); if (t) t.hidden = true; if (tipTarget) { tipTarget.removeAttribute('aria-describedby'); tipTarget = null; } }
  function showTip(el) {
    var text = el && el.dataset && el.dataset.tooltip; if (!text) return;
    var t = $('#ak-tip');
    if (!t) { t = document.createElement('div'); t.id = 'ak-tip'; t.className = 'ak-tip'; t.setAttribute('role', 'tooltip'); document.body.appendChild(t); }
    t.textContent = text; t.hidden = false; tipTarget = el; el.setAttribute('aria-describedby', 'ak-tip'); t.style.left = '-9999px'; t.style.top = '-9999px';
    var r = el.getBoundingClientRect(), b = t.getBoundingClientRect(), left = Math.max(12, Math.min(innerWidth - b.width - 12, r.left + (r.width - b.width) / 2)), top = r.top - b.height - 8;
    if (top < 8) top = r.bottom + 8;
    t.style.left = left + 'px'; t.style.top = top + 'px';
  }
  document.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest('[data-tooltip]'); if (t) showTip(t); });
  document.addEventListener('pointerout', function (e) { var t = e.target.closest && e.target.closest('[data-tooltip]'); if (t && !t.contains(e.relatedTarget)) hideTip(); });
  document.addEventListener('focusin', function (e) { var t = e.target.closest && e.target.closest('[data-tooltip]'); if (t) showTip(t); });
  document.addEventListener('focusout', function (e) { var t = e.target.closest && e.target.closest('[data-tooltip]'); if (t) hideTip(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && document.body.classList.contains('ak-modal-open')) {
      var f = [].slice.call(document.querySelectorAll('#ak-layer button:not([disabled]), #ak-layer input:not([disabled]):not([type=hidden]), #ak-layer select:not([disabled]), #ak-layer summary, #ak-layer [tabindex="0"]')).filter(function (x) { return x.offsetParent !== null; });
      if (f.length) { var i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    }
    if (e.key === 'Escape') { hideTip(); if (document.body.classList.contains('ak-modal-open')) closeLayer(); } });

  /* ---------- Antarmuka untuk bpmp.js dan atribut onclick ---------- */
  Object.assign(BA, {
    SAMPLE: SAMPLE,
    updated: function () { return users[0].u; },
    actions: function (kind) { return HERO_ACTIONS && kind === 'akses' ? '<div class="ak-actions">' + sdBtn('Beri akses', { variant: 'secondary', className: 'sd-btn-inverse', leadingIcon: 'add', onclick: 'BA.openForm(undefined,this)', id: 'ak-add' }) + sdBtn('Unggah CSV', { variant: 'quiet', className: 'sd-btn-inverse', leadingIcon: 'arrow-up', onclick: 'BA.openCsv(this)', id: 'ak-csv' }) + '</div>' : ''; },
    body: function (kind) { return kind === 'peran' ? peranBody() : listBody(); },
    after: function (kind) { if (kind === 'akses') drawTable(); },
    search: function (v) { A.q = v; A.pg = 1; drawTable(); },
    setF: function (k, v) { A[k] = v; if (k === 'prov') A.kab = ''; A.pg = 1; var id = 'ak-f-' + k; BA.onChange(); var el = document.getElementById(id); if (el) el.focus(); },
    clear: function () { A.q = ''; A.role = ''; A.prov = ''; A.kab = ''; A.jen = ''; A.pg = 1; BA.onChange(); },
    goPage: function (n) { A.pg = n; drawTable(); var t = $('#ak-pager .ak-pg-num.is-current'); if (t) t.focus(); },
    openForm: openForm, openCsv: openCsv, askRevoke: askRevoke, close: closeLayer,
    revoke: function (i) { users.splice(i, 1); closeLayer(); BA.onChange(); toast('Berhasil mencabut akses!'); },
    emailEdit: function (v) { F.emails = [v.trim().toLowerCase()]; drawFoot(); },
    emCommit: function (el) { if (!el || !el.value) return; el.value.split(/[\s,;]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean).forEach(function (x) { if (F.emails.indexOf(x) < 0) F.emails.push(x); }); el.value = ''; el.placeholder = 'Tambah alamat email lain'; drawChips(); drawFoot(); },
    emKey: function (ev) { var el = ev.target; if (['Enter', ',', ';', ' '].indexOf(ev.key) >= 0 || (ev.key === 'Tab' && el.value.trim())) { ev.preventDefault(); BA.emCommit(el); } else if (ev.key === 'Backspace' && !el.value && F.emails.length) { F.emails.pop(); drawChips(); drawFoot(); } },
    delEmail: function (k) { F.emails.splice(k, 1); drawChips(); drawFoot(); $('#ak-em-in').focus(); },
    setRole: function (v) { F.role = v; F.prov = ''; F.kab = ''; F.npsn = ''; drawForm(); var r = $('#ak-role'); if (r) r.focus(); },
    setProv: function (v) { F.prov = v; F.kab = ''; drawForm(); var p = $('#ak-prov'); if (p) p.focus(); },
    setKab: function (v) { F.kab = v; drawFoot(); },
    npCommit: function (el) {
      if (!el || !el.value.trim()) return;
      var add = el.value.split(/[\s,;]+/).filter(Boolean), l = npsnList();
      if (ROLES[F.role].w === 'sekolah') l = [add[add.length - 1]]; else add.forEach(function (x) { if (l.indexOf(x) < 0) l.push(x); });
      F.npsn = l.join(', '); el.value = ''; drawNp(); drawFoot();
    },
    npKey: function (ev) { var el = ev.target; if (['Enter', ',', ';', ' '].indexOf(ev.key) >= 0 || (ev.key === 'Tab' && el.value.trim())) { ev.preventDefault(); BA.npCommit(el); } else if (ev.key === 'Backspace' && !el.value && npsnList().length) { var l = npsnList(); l.pop(); F.npsn = l.join(', '); drawNp(); drawFoot(); } },
    delNp: function (k) { var l = npsnList(); l.splice(k, 1); F.npsn = l.join(', '); drawNp(); drawFoot(); $('#ak-np-in').focus(); },
    saveManual: saveManual, saveCsv: saveCsv, loadCsv: loadCsv,
    resetCsv: function () { F.csv = null; drawForm(); },
    readFile: function (f) { if (!f) return; var r = new FileReader(); r.onload = function () { loadCsv(r.result, f.name); }; r.readAsText(f); },
    dlTemplate: function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([TEMPLATE], { type: 'text/csv' })); a.download = 'templat-akses-spmi.csv'; a.click(); }
  });
})();
