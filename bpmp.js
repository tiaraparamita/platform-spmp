/* Dasbor BPMP (prototipe, data contoh).
 * Halaman pemantau untuk peran BPMP: status aktivitas SPMI, kematangan budaya mutu, dan profil mutu
 * seluruh satdik di wilayah, dengan pembanding antar tahun ajaran. Hanya baca.
 * Tidak memakai penyimpanan peramban; semua data dibangkitkan dari benih tetap supaya angkanya selalu sama. */
(function () {
  'use strict';

  /* ---------- Konstanta domain ---------- */
  var YEARS = ['2024/2025', '2025/2026', '2026/2027'];
  var CURRENT = '2026/2027';
  var STAGES = ['Menetapkan', 'Memetakan', 'Merencanakan', 'Melaksanakan', 'Mengevaluasi', 'Mengendalikan', 'Refleksi mutu'];
  var STAGE_HELP = ['Prioritas dan target ditetapkan', 'Akar masalah dipetakan', 'Rencana disetujui', 'Kegiatan dilaksanakan', 'Kegiatan dievaluasi', 'Tindak lanjut dikendalikan', 'Refleksi mutu dikirim'];
  var TAHAPAN = STAGES.slice(0, 6);
  /* Sembilan status yang saling lepas: tiap satdik hanya berada di satu status. */
  var STATUS = ['Belum memulai siklus', 'M1 Menetapkan', 'M2 Memetakan', 'M3 Merencanakan', 'M4 Melaksanakan', 'M5 Mengevaluasi', 'M6 Mengendalikan', 'Refleksi mutu', 'Selesai siklus'];
  var INACTIVE_DAYS = 60;
  var LEVELS = ['Belum berkembang', 'Mulai berkembang', 'Berkembang', 'Berkembang optimal', 'Membudaya dan berkelanjutan'];
  var BANDS = [6, 12, 18, 24, 30];
  var LEVEL_TONE = ['gray', 'amber', 'blue', 'green', 'green'];
  var DIMS = ['Mutu Lulusan', 'Mutu Pembelajaran', 'Mutu Pendidik dan Tenaga Kependidikan', 'Mutu Manajemen'];
  /* Seluruh 27 kabupaten/kota Jawa Barat (18 kabupaten, 9 kota), urut abjad */
  var KAB = ['Kab. Bandung', 'Kab. Bandung Barat', 'Kab. Bekasi', 'Kab. Bogor', 'Kab. Ciamis', 'Kab. Cianjur', 'Kab. Cirebon', 'Kab. Garut', 'Kab. Indramayu', 'Kab. Karawang', 'Kab. Kuningan', 'Kab. Majalengka', 'Kab. Pangandaran', 'Kab. Purwakarta', 'Kab. Subang', 'Kab. Sukabumi', 'Kab. Sumedang', 'Kab. Tasikmalaya', 'Kota Bandung', 'Kota Banjar', 'Kota Bekasi', 'Kota Bogor', 'Kota Cimahi', 'Kota Cirebon', 'Kota Depok', 'Kota Sukabumi', 'Kota Tasikmalaya'];
  var JENJANG = ['SD', 'SMP', 'SMA', 'SMK'];
  /* Prototipe: hanya Jawa Barat yang punya data contoh; provinsi lain menampilkan keadaan kosong. */
  var PROV = ['Jawa Barat', 'Jawa Tengah', 'Jawa Timur'], OWN_PROV = 'Jawa Barat';
  var PAGE_SIZE = 10;

  /* Indikator mengikuti referensi-indikator.json; bobot membuat sebagian indikator lebih sering dipilih. */
  var POOL = [
    ['lit', 'A.1', 'Kemampuan literasi', 0, 10], ['num', 'A.2', 'Kemampuan numerasi', 0, 9],
    ['A.3', 'A.3', 'Karakter', 0, 5], ['D.19', 'D.19', 'Tujuh Kebiasaan Anak Indonesia Hebat', 0, 4],
    ['ajar', 'D.1', 'Kualitas pembelajaran', 1, 8], ['D.4', 'D.4', 'Iklim keamanan satuan pendidikan', 1, 6],
    ['D.10', 'D.10', 'Iklim Inklusivitas', 1, 3], ['D.2', 'D.2', 'Refleksi dan perbaikan pembelajaran oleh guru', 2, 5],
    ['C.3', 'C.3', 'Pengalaman Pelatihan PTK', 2, 3], ['D.3', 'D.3', 'Kepemimpinan instruksional', 3, 4],
    ['E.1', 'E.1', 'Partisipasi warga satuan pendidikan', 3, 3], ['E.7', 'E.7', 'Indeks Fasilitas Satuan Pendidikan', 3, 3],
    ['S.L1', 'S.L1', 'Rerata nilai TKA Matematika', 0, 3, 'TKA', 'Hasil TKA'], ['S.L2', 'S.L2', 'Siswa kategori Baik TKA Matematika', 0, 2, 'TKA', 'Hasil TKA'],
    ['AK', 'AK', 'Akreditasi Satuan Pendidikan', 3, 3, 'Akreditasi', 'BSANP'],
    ['S.P1', 'S.P1', 'Kualifikasi Pendidik', 2, 2, 'Sumber lainnya', 'Dapodik'], ['S.B1', 'S.B1', 'Implementasi Pembelajaran Mendalam', 1, 3, 'Sumber lainnya', 'Sulingjar'],
    ['S.B2', 'S.B2', 'Implementasi penilaian formatif dan sumatif', 1, 2, 'Sumber lainnya', 'Sulingjar'], ['S.B6', 'S.B6', 'Kurikulum', 1, 2, 'Sumber lainnya', 'Dapodik'],
    ['S.M2', 'S.M2', 'DUDI', 3, 1, 'Sumber lainnya', 'Sikerma']
  ].map(function (p) { var src = p[5] || 'Rapor Pendidikan'; return { id: p[0], code: p[1], name: p[2], dim: DIMS[p[3]], w: p[4], free: false, src: src, origin: p[6] || 'Rapor Pendidikan', cat: src === 'Rapor Pendidikan' || src === 'TKA', tkaOnly: src === 'TKA' }; });
  var SOURCES = ['Rapor Pendidikan', 'TKA', 'Akreditasi', 'Sumber lainnya'];
  var FREE_INDS = [
    ['Budaya baca di luar jam pelajaran', 0], ['Kebersihan dan kesehatan lingkungan', 1], ['Keterlibatan orang tua belajar di rumah', 3],
    ['Kedisiplinan kehadiran guru', 2], ['Pemanfaatan perpustakaan satdik', 1]
  ];
  var ROOTS = [
    ['Guru belum memakai asesmen diagnostik', 'Bahan bacaan pendukung terbatas', 'Peserta didik jarang berlatih soal bernalar', 'Kebiasaan membaca di rumah rendah'],
    ['Metode mengajar masih berpusat pada guru', 'Pengelolaan kelas belum konsisten', 'Aturan dan sanksi belum dikomunikasikan jelas', 'Sarana ruang kelas kurang mendukung'],
    ['Waktu guru untuk berefleksi terbatas', 'Pelatihan belum sesuai kebutuhan', 'Komunitas belajar belum berjalan'],
    ['Perencanaan belum berbasis data', 'Keterlibatan orang tua rendah', 'Anggaran belum diarahkan ke prioritas', 'Pembagian tugas belum jelas']
  ];
  var FREE_ROOTS = ['Jarak rumah peserta didik jauh dari sekolah', 'Jaringan internet sering terputus', 'Pergantian guru cukup sering', 'Akses jalan ke satdik sempit'];
  /* Porsi satdik berkategori Kurang di Rapor Pendidikan, dan capaian rerata wilayah [2024, 2025, 2026, target rerata satdik yang memilih]. Data contoh. */
  var KP = { lit: 0.38, num: 0.46, 'A.3': 0.21, 'D.19': 0.25, ajar: 0.34, 'D.4': 0.29, 'D.10': 0.27, 'D.2': 0.18, 'C.3': 0.26, 'D.3': 0.22, 'E.1': 0.24, 'E.7': 0.33, 'S.L1': 0.36, 'S.L2': 0.3 };
  var CAP = {
    lit: [53.9, 55.2, 57.8, 63.4, '%'], num: [50.1, 48.9, 46.1, 54, '%'], 'A.3': [53.2, 54.1, 55.3, 58, ''], 'D.19': [51.0, 52.0, 53.4, 58, ''],
    ajar: [56.6, 57.4, 58.9, 62.5, ''], 'D.4': [68.5, 67.9, 66.8, 70, ''], 'D.10': [57.9, 56.8, 56, 60, ''], 'D.2': [59.1, 60.2, 61, 64, ''],
    'C.3': [58.6, 61, 63.5, 70, '%'], 'D.3': [52.4, 53.6, 55, 59, ''], 'E.1': [62.3, 61.4, 60.2, 64, ''], 'E.7': [49.8, 51, 52.3, 56, ''], 'S.L1': [null, 50.6, 52.4, 56, ''], 'S.L2': [null, 41, 44, 50, '%'],
    'S.P1': [90, 92, 94, 97, '%'], 'S.B1': [51, 54.2, 56.2, 62, ''], 'S.B2': [57, 61, 64, 72, '%'], 'S.B6': [60, 63, 66, 72, ''], 'S.M2': [40, 46, 52, 60, '%']
  };
  /* Alasan contoh yang ditulis satdik bila penilaiannya berbeda dari penilaian sistem berdasarkan bukti. */
  var REASON_HI = ['Sebagian praktik sudah berjalan sehari-hari tetapi belum semuanya dicatat sebagai bukti di platform.', 'Kegiatan sudah dilaksanakan oleh seluruh guru, sedangkan bukti yang tertaut baru dari sebagian kelas.', 'Satdik menilai prosesnya sudah menjadi kebiasaan, walaupun dokumentasinya belum lengkap.'];
  var REASON_LO = ['Bukti sudah lengkap, tetapi satdik menilai pelaksanaannya belum konsisten di semua kelas.', 'Satdik masih menemukan kendala di lapangan sehingga menilai dirinya lebih rendah dari catatan bukti.', 'Dokumen tersedia, namun belum dimanfaatkan sepenuhnya untuk perbaikan berikutnya.'];
  var ACT_STATE = ['Selesai', 'Berjalan', 'Belum dimulai'];
  var OUT = ['Mencapai atau melebihi target', 'Sebagian dari target', 'Di bawah separuh target'];
  var ACT_POOL = [['Pelatihan guru asesmen diagnostik', 8], ['Penyediaan buku bacaan kelas', 7], ['Pendampingan sebaya numerasi', 7], ['Supervisi kelas rutin', 6], ['Sosialisasi tata tertib bersama orang tua', 5], ['Perbaikan sarana ruang kelas', 4], ['Komunitas belajar guru mingguan', 7], ['Penguatan program kebiasaan baik', 5], ['Rapat evaluasi mutu bulanan', 4], ['Pelatihan penggunaan platform digital', 4], ['Klinik remedial literasi dan numerasi', 6], ['Pemantauan kehadiran peserta didik', 3]];
  var RESULTS = ['Efektif', 'Perlu penyesuaian', 'Tidak efektif'];
  var FOLLOW = [['Korektif', 'Memperbaiki kegiatan yang belum berjalan sesuai rencana'], ['Preventif', 'Mencegah masalah muncul di kegiatan berikutnya'], ['Pemeliharaan', 'Mempertahankan kegiatan yang sudah berjalan baik'], ['Peningkatan', 'Mengembangkan kegiatan agar hasilnya lebih baik']];
  var VILLAGES = ['Sukamaju', 'Cibeureum', 'Mekarsari', 'Harapan Jaya', 'Tanjungsari', 'Cikoneng', 'Sindangsari', 'Karyamukti', 'Pasirjati', 'Ciawi Indah', 'Sukaraja', 'Margahayu', 'Cimanggu', 'Bojongsari', 'Rancamaya', 'Sumberjaya', 'Citra Asri', 'Panyileukan', 'Girimukti', 'Warungkondang'];

  /* ---------- Pembangkit data contoh ---------- */
  function mulberry(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var R = mulberry(20261211);
  var ri = function (a, b) { return a + Math.floor(R() * (b - a + 1)); };
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var gauss = function () { var u = 0; for (var i = 0; i < 4; i++) u += R(); return (u - 2) / 0.58; };
  function wpick(items, wf) {
    var t = 0; items.forEach(function (i) { t += wf(i); });
    var x = R() * t;
    for (var k = 0; k < items.length; k++) { x -= wf(items[k]); if (x <= 0) return items[k]; }
    return items[items.length - 1];
  }

  function makeRoots(ind) {
    var n = ri(1, 3), out = [], used = {};
    for (var k = 0; k < n; k++) {
      var free = ind.free ? R() < 0.5 : R() < 0.15, name;
      var src = free ? FREE_ROOTS : ROOTS[DIMS.indexOf(ind.dim)];
      name = pick(src);
      if (used[name]) continue;
      used[name] = 1;
      out.push({ name: name, free: free });
    }
    return out;
  }
  function makeIndicators(jenjang, noTka) {
    var n = ri(2, 3), out = [], ids = {};
    while (out.length < n) {
      var base = wpick(POOL, function (p) { return ids[p.id] || (p.tkaOnly && (noTka || (jenjang !== 'SMA' && jenjang !== 'SMK'))) ? 0 : p.w; });
      ids[base.id] = 1;
      var ind = { id: base.id, code: base.code, name: base.name, dim: base.dim, free: false };
      ind.roots = makeRoots(ind);
      out.push(ind);
    }
    if (R() < 0.12) {
      var f = pick(FREE_INDS);
      var fi = { id: 'free-' + f[0], code: '', name: f[0], dim: DIMS[f[1]], free: true };
      fi.roots = makeRoots(fi);
      out[out.length - 1] = fi;
    }
    return out;
  }
  /* Kegiatan dibuat setelah rencana disetujui (d >= 3); bukti, hasil evaluasi, dan tindak lanjut menyusul sesuai tahap. */
  function makeActivities(rec) {
    var n = ri(3, 7), out = [], used = {}, d = rec.d, tries = 0;
    while (out.length < n && tries < 40) {
      tries++;
      var name = wpick(ACT_POOL, function (a) { return a[1]; })[0];
      if (used[name]) continue;
      used[name] = 1;
      var ind = pick(rec.inds), root = pick(ind.roots);
      var a = { name: name, indName: ind.name, root: root.name, budget: R() < 0.7, evidence: d >= 4 ? R() < 0.9 : R() < 0.5, result: null, follow: null };
      a.cost = a.budget ? (2 + (name.split('').reduce(function (s, c) { return s + c.charCodeAt(0); }, 0) % 14)) * 2500000 : 0;
      if (d >= 5) { var x = R(); a.result = x < 0.55 ? RESULTS[0] : x < 0.85 ? RESULTS[1] : RESULTS[2]; }
      if (d >= 6) {
        var y = R();
        a.follow = a.result === RESULTS[0] ? (y < 0.5 ? 'Pemeliharaan' : 'Peningkatan') : a.result === RESULTS[1] ? (y < 0.8 ? 'Korektif' : 'Preventif') : (y < 0.6 ? 'Korektif' : 'Preventif');
      }
      out.push(a);
    }
    return out;
  }
  function hash(a, b, c) { var x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return x - Math.floor(x); }
  function levelOf(index) {
    var lv = 0;
    BANDS.forEach(function (b, k) { if (index >= b) lv = k; });
    return lv;
  }

  var JW = [['SD', 16], ['SMP', 11], ['SMA', 7], ['SMK', 6]];
  var PREF = { SD: ['SDN', 'SDN', 'SD Islam'], SMP: ['SMPN', 'SMPN', 'SMP Islam'], SMA: ['SMAN', 'SMAN', 'SMA Islam'], SMK: ['SMKN', 'SMKN', 'SMK Bina Karya'] };
  var SCHOOLS = [];
  (function build() {
    var usedNames = {};
    // 27 satdik pertama tersebar satu per kabupaten/kota; sisanya acak (total 120 satdik agar tiap wilayah punya beberapa satdik). pick() tetap dipanggil agar data lain tidak bergeser.
    var kabOf = function (i) { var k = pick(KAB); return i < KAB.length ? KAB[(i * 10) % KAB.length] : k; };
    for (var i = 0; i < 120; i++) {
      var jenjang = wpick(JW, function (j) { return j[1]; })[0], name, tries = 0;
      do {
        var pf = pick(PREF[jenjang]);
        name = pf + (pf.indexOf('N') === pf.length - 1 ? ' ' + ri(1, 9) : '') + ' ' + pick(VILLAGES);
        tries++;
      } while (usedNames[name] && tries < 30);
      usedNames[name] = 1;
      var e = clamp(0.55 + gauss() * 0.28, 0, 1), q = clamp(1.9 + gauss() * 0.65, 0.3, 3.3);
      var sc = { id: 's' + (i + 1), name: name, jenjang: jenjang, kab: kabOf(i), prov: OWN_PROV, npsn: '3026' + String(i + 1).padStart(4, '0'), years: {} };
      var prevInds = null;
      YEARS.forEach(function (y, yi) {
        var d;
        if (yi < 2) {
          var done = R() < 0.5 + 0.38 * e - (yi === 0 ? 0.08 : 0);
          d = done ? 7 : (R() < 0.12 * (1 - e) + (yi === 0 ? 0.06 : 0) ? 0 : ri(1, 6));
        } else {
          var x = e * 0.55 + R() * 0.45;
          d = x < 0.16 ? 0 : x < 0.25 ? 1 : x < 0.4 ? 2 : x < 0.65 ? 3 : x < 0.85 ? 4 : x < 0.96 ? 5 : 6;
        }
        var rec = { d: d, inds: [], acts: [], mat: null };
        if (d >= 1) {
          rec.inds = prevInds && R() < 0.5 ? prevInds : makeIndicators(sc.jenjang, yi === 0);
          prevInds = rec.inds;
        }
        rec.kurang = POOL.filter(function (p, j) {
          var chosen = rec.inds.some(function (x) { return x.id === p.id; }), u = hash(i + 1, j + 1, yi + 1);
          if (!p.cat || (p.tkaOnly && (yi === 0 || (sc.jenjang !== 'SMA' && sc.jenjang !== 'SMK')))) return false;
          return chosen ? u < 0.62 : u < KP[p.id] * 0.85;
        }).map(function (p) { return p.id; });
        if (d >= 3) rec.acts = makeActivities(rec);
        rec.rkt = d >= 3 ? 'Disetujui' : d === 2 ? (function (h) { return h < 0.3 ? 'Menunggu persetujuan' : h < 0.45 ? 'Perlu revisi' : 'Masih draft'; })(hash(i + 17, yi + 1, 3)) : null;
        rec.acts.forEach(function (a, ai) {
          var u = hash(i + 3, ai + 5, yi + 7), u2 = hash(i + 11, ai + 2, yi + 13);
          a.state = d >= 5 ? ACT_STATE[0] : d === 4 ? (u < 0.45 ? ACT_STATE[0] : ACT_STATE[1]) : (u < 0.7 ? ACT_STATE[2] : ACT_STATE[1]);
          a.outc = a.result ? (u2 < 0.5 ? OUT[0] : u2 < 0.85 ? OUT[1] : OUT[2]) : null;
          a.carry = !!a.follow && u < 0.6;
          a.arkas = a.budget && u2 < 0.6;
          a.retarget = !!a.follow && u2 > 0.88;
        });
        if (d === 7) {
          var base = q + yi * 0.35, scores = [], selfs = [], evids = [], sum = 0;
          for (var s = 0; s < 6; s++) {
            var ev = clamp(Math.round(base + gauss() * 0.6), 0, 4), x2 = R();
            var sf = clamp(ev + (x2 < 0.4 ? 0 : x2 < 0.78 ? 1 : x2 < 0.93 ? -1 : 2), 0, 4);
            selfs.push(sf); evids.push(ev); scores.push(Math.round((sf + ev) / 2)); sum += (sf + ev) / 2;
          }
          var index = Math.round((sum + 6) * 10) / 10;
          var reasons = selfs.map(function (sf2, k2) {
            if (sf2 === evids[k2]) return '';
            var hi = REASON_HI[Math.floor(hash(i + 31, k2 + 3, yi + 9) * REASON_HI.length)], lo = REASON_LO[Math.floor(hash(i + 37, k2 + 5, yi + 11) * REASON_LO.length)];
            return sf2 > evids[k2] ? hi : lo;
          });
          rec.mat = { scores: scores, self: selfs, evid: evids, index: index, level: levelOf(index), reasons: reasons };
        }
        rec.st = d > 0 ? d + 1 : ((i * 7 + yi * 3) % 5 < 3 ? 0 : 1);
        rec.days = null;
        if (y === CURRENT && rec.st >= 1 && rec.st <= 7) {
          var hx = (i * 53 + rec.st * 17) % 100;
          rec.days = hx < 85 ? 2 + hx % 55 : INACTIVE_DAYS + (hx - 85) * 4;
        }
        sc.years[y] = rec;
      });
      SCHOOLS.push(sc);
    }
  })();

  /* ---------- Agregasi ---------- */
  function roleStored() { try { return localStorage.getItem('bpmp-role') === 'pusat' ? 'pusat' : 'bpmp'; } catch (e) { return 'bpmp'; } }
  var S = { reflYear: '', trendRange: 'all', drawer: false, ovMode: '', ovPos: 'wilayah', actView: 'evaluasi', ovDim: '', ovInd: '', ovRoot: '', view: 'ringkasan', navSide: true, progVar: 'D', year: '2025/2026', kab: 'all', jenjang: 'all', rootInd: 'all', gap: '', gapDim: 'all', gapSrc: 'all', inact: false, tab: 'status', role: roleStored(), wil: 'prov', prov: 'Jawa Barat', ptab: 'kesenjangan', trend: false, listTab: 'progres', q: '', sort: 'butuh', pg: 1, id: null, dtab: 'profil' };
  var YEAR0 = S.year;
  function isPusat() { return S.role === 'pusat'; }
  function wilDefaults() { S.wil = isPusat() ? 'nasional' : 'prov'; S.prov = isPusat() ? 'all' : OWN_PROV; S.kab = 'all'; }
  wilDefaults();

  function filtered() {
    return SCHOOLS.filter(function (s) { return (S.prov === 'all' || s.prov === S.prov) && (S.kab === 'all' || s.kab === S.kab) && (S.jenjang === 'all' || s.jenjang === S.jenjang); });
  }
  function stats(year, set) {
    var N = set.length, st = { N: N, stage: [0, 0, 0, 0, 0, 0, 0], started: 0, notStarted: 0 };
    var mats = [], dist = [0, 0, 0, 0, 0], per = TAHAPAN.map(function () { return [0, 0, 0, 0, 0]; });
    var indMap = {}, rootMap = {}, picks = 0, dimSchools = {}, free = { ind: 0, indAll: 0, root: 0, rootAll: 0 };
    var cmp = TAHAPAN.map(function () { return [0, 0, 0]; });
    var elig = 0, kur = {}, rkt = { 'Disetujui': 0, 'Menunggu persetujuan': 0, 'Perlu revisi': 0, 'Masih draft': 0 }, tg = {}, yi0 = YEARS.indexOf(year);
    var sc9 = [0, 0, 0, 0, 0, 0, 0, 0, 0], inact = [0, 0, 0, 0, 0, 0, 0, 0, 0], inactN = 0;
    var act = { withActs: 0, acts: 0, budget: 0, cost: 0, evComplete: 0, evaluated: 0, evalC: {}, followed: 0, followC: {}, byName: {}, stC: {}, outC: {}, outN: 0, carry: 0, ev: 0, arkas: 0, retarget: 0, needFix: 0, needFixF: 0, schEval: {}, evalSchools: 0 };
    RESULTS.forEach(function (x) { act.schEval[x] = 0; });
    ACT_STATE.forEach(function (x) { act.stC[x] = 0; });
    OUT.forEach(function (x) { act.outC[x] = 0; });
    RESULTS.forEach(function (r) { act.evalC[r] = 0; });
    FOLLOW.forEach(function (f) { act.followC[f[0]] = 0; });
    DIMS.forEach(function (d) { dimSchools[d] = 0; });
    set.forEach(function (s) {
      var r = s.years[year];
      for (var k = 0; k < 7; k++) if (r.d > k) st.stage[k]++;
      if (r.d >= 1) st.started++; else st.notStarted++;
      sc9[r.st]++;
      if (s.jenjang === 'SMA' || s.jenjang === 'SMK') elig++;
      if (r.rkt) rkt[r.rkt]++;
      r.inds.forEach(function (ind) {
        if (!CAP[ind.id]) return;
        var seed = parseInt(s.npsn, 10) % 9973, base = CAP[ind.id][yi0] + (hash(seed, ind.id.length, yi0) - 0.5) * 8, target = base + 2 + hash(seed, yi0 + 5, ind.id.length) * 7;
        var t = tg[ind.id] || (tg[ind.id] = { n: 0, base: 0, target: 0, atLeast: 0 });
        t.n++; t.base += base; t.target += target; if (target >= CAP[ind.id][3]) t.atLeast++;
      });
      r.kurang.forEach(function (id) {
        var kk = kur[id] || (kur[id] = { kN: 0, both: 0 });
        kk.kN++;
        if (r.inds.some(function (i) { return i.id === id; })) kk.both++;
      });
      if (r.days != null && r.days >= INACTIVE_DAYS) { inact[r.st]++; inactN++; }
      if (r.mat) {
        mats.push(r.mat); dist[r.mat.level]++;
        r.mat.scores.forEach(function (v, k2) { per[k2][v]++; cmp[k2][r.mat.self[k2] < r.mat.evid[k2] ? 0 : r.mat.self[k2] === r.mat.evid[k2] ? 1 : 2]++; });
      }
      if (r.acts.length) {
        act.withActs++;
        var allEv = true, seenN = {}, seenR = {};
        r.acts.forEach(function (a) {
          act.acts++; if (a.budget) { act.budget++; act.cost += a.cost || 0; } if (!a.evidence) allEv = false;
          if (a.result) { act.evaluated++; act.evalC[a.result]++; }
          act.stC[a.state]++;
          if (a.evidence) act.ev++;
          if (a.arkas) act.arkas++;
          if (a.retarget) act.retarget++;
          if (a.result && a.result !== RESULTS[0]) { act.needFix++; if (a.follow) act.needFixF++; }
          if (a.result && !seenR[a.result]) { seenR[a.result] = 1; act.schEval[a.result]++; }
          if (a.outc) { act.outN++; act.outC[a.outc]++; }
          if (a.carry) act.carry++;
          if (a.follow) { act.followed++; act.followC[a.follow]++; }
          if (!seenN[a.name]) { seenN[a.name] = 1; act.byName[a.name] = (act.byName[a.name] || 0) + 1; }
        });
        if (allEv) act.evComplete++;
        if (Object.keys(seenR).length) act.evalSchools++;
      }
      var seenDim = {};
      r.inds.forEach(function (ind) {
        var m = indMap[ind.id] || (indMap[ind.id] = { id: ind.id, code: ind.code, name: ind.name, dim: ind.dim, n: 0, free: ind.free });
        m.n++; picks++;
        free.indAll++; if (ind.free) free.ind++;
        if (!seenDim[ind.dim]) { seenDim[ind.dim] = 1; dimSchools[ind.dim]++; }
        ind.roots.forEach(function (rt) {
          free.rootAll++; if (rt.free) free.root++;
          var key = ind.id + '|' + rt.name, rm = rootMap[key] || (rootMap[key] = { key: key, indId: ind.id, ind: ind.name, name: rt.name, free: rt.free, n: 0 });
          rm.n++;
        });
      });
    });
    st.mats = mats.length; st.dist = dist; st.per = per;
    st.avg = mats.length ? Math.round(mats.reduce(function (a, m) { return a + m.index; }, 0) / mats.length * 10) / 10 : null;
    st.cmp = cmp; st.act = act; st.roots = rootMap;
    st.elig = elig; st.kur = kur; st.rkt = rkt; st.tg = tg;
    st.sc = sc9; st.inact = inact; st.inactN = inactN;
    st.running = sc9.slice(1, 8).reduce(function (a, b) { return a + b; }, 0);
    st.ind = indMap; st.picks = picks; st.dim = dimSchools; st.free = free;
    return st;
  }
  var pct = function (n, d) { return d ? n / d * 100 : 0; };
  var P = function (n, d) { return Math.round(pct(n, d)) + '%'; };
  // Pembulatan tanpa desimal yang jumlahnya tepat 100 (metode sisa terbesar; seri dimenangkan nilai yang lebih besar)
  var pctSet = function (ns, d) {
    var raw = ns.map(function (n) { return pct(n, d); }), out = raw.map(Math.floor), left = (d ? 100 : 0) - out.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (v, i) { return i; }).sort(function (a, b) { return (raw[b] - out[b]) - (raw[a] - out[a]) || raw[b] - raw[a]; }).slice(0, Math.max(0, left)).forEach(function (i) { out[i]++; });
    // Nilai yang ada tidak boleh tampil 0%: naikkan jadi 1% dan ambil dari nilai terbesar
    out.forEach(function (v, i) { if (ns[i] > 0 && v < 1) { var m = out.indexOf(Math.max.apply(null, out)); out[i] = 1; out[m]--; } });
    return out;
  };
  var nfs = function (n) { return Number(n).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
  var nf = function (n) { return Number(n).toLocaleString('id-ID', { maximumFractionDigits: 1 }); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function deltaText(cur, prev, unit) {
    var d = Math.round((cur - prev) * 10) / 10;
    if (d === 0) return 'tetap';
    return (d > 0 ? 'naik ' : 'turun ') + nf(Math.abs(d)) + ' ' + (unit || 'poin');
  }
  function prevYear(y) { var i = YEARS.indexOf(y); return i > 0 ? YEARS[i - 1] : null; }
  function yLabel(y) { return y + (y === CURRENT ? ' (berjalan)' : ''); }

  /* ---------- Potongan tampilan ---------- */
  function filterOpen() { try { return localStorage.getItem('bpmp-filter-open') !== '0'; } catch (e) { return true; } }
  function activeFilters() { return (S.year !== YEAR0 ? 1 : 0) + (isPusat() && S.prov !== 'all' ? 1 : 0) + (S.kab !== 'all' ? 1 : 0) + (S.jenjang !== 'all' ? 1 : 0); }
  function hasFilters() { return S.view === 'ringkasan' || S.view === 'analisis' || S.view === 'daftar'; }
  function protoVisible() { try { return localStorage.getItem('proto-bar-visible') !== '0'; } catch (e) { return true; } }
  function navbar() {
    return '<header class="platform-navbar"><div class="navbar-identity"><div class="navbar-identity-row"><span class="emblem" aria-hidden="true"><img src="assets/nav/logo-kemendikbud.png" alt=""></span>' +
      '<span class="navbar-brand-copy"><b>Dasbor SPMP</b><span>' + esc(orgName()) + '</span></span></div></div>' +
      (S.navSide ? '' : mainNav()) + globalSearch() +
      '<details class="navbar-account"><summary aria-label="Menu akun"><span class="avatar">' + (isPusat() ? 'AP' : 'BP') + '</span><img class="navbar-chevron" src="assets/nav/arrow-down.svg" width="24" height="24" alt="" aria-hidden="true"></summary>' +
      '<div class="navbar-dropdown"><b>' + (isPusat() ? 'Akun admin pusat' : 'Akun pemantau BPMP') + '</b><p>' + esc(orgName()) + '</p><span>Peran pemantau, hanya baca</span>' + sdBtn('Istilah', { variant: 'quiet', leadingIcon: 'help', onclick: "B.go('istilah')", className: 'bpmp-menu-link' }) + '<div class="bpmp-proto-toggle">' + sdSelect({ label: 'Peran (prototipe)', id: 'f-role', size: 'sm', options: [{ value: 'bpmp', label: 'BPMP Prov. Jawa Barat' }, { value: 'pusat', label: 'Admin pusat' }], value: S.role, onchange: 'B.setRole(this.value)' }) + '<div class="bpmp-proto-gap"></div>' + sdSwitch({ label: 'Tampilkan kontrol prototipe', id: 'f-proto', checked: protoVisible(), onchange: 'ProtoBar.set(this.checked)' }) + '</div></div></details></header>';
  }
  function orgName() { return isPusat() ? 'Admin Pusat' : 'BPMP Prov. ' + OWN_PROV; }
  function globalSearch() {
    return '<div class="bpmp-gsearch" role="search"><span class="bpmp-gsearch-box">' + sdIcon('search') +
      '<input id="f-gs" type="search" class="bpmp-gsearch-input" placeholder="Cari satdik, nama atau NPSN" aria-label="Cari satdik berdasarkan nama atau NPSN" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="gs-list" aria-autocomplete="list" oninput="B.gs(this.value)" onkeydown="B.gsKey(event)"></span>' +
      '<ul id="gs-list" class="bpmp-gsearch-list" role="listbox" aria-label="Hasil pencarian satdik" hidden></ul></div>';
  }
  function gsMatches(q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return null;
    return SCHOOLS.filter(function (s) { return s.name.toLowerCase().indexOf(q) >= 0 || s.npsn.indexOf(q) >= 0; });
  }
  function gsRender(v) {
    var list = document.getElementById('gs-list'), inp = document.getElementById('f-gs');
    if (!list || !inp) return;
    var m = gsMatches(v);
    if (!m) { list.hidden = true; inp.setAttribute('aria-expanded', 'false'); list.innerHTML = ''; return; }
    list.innerHTML = m.length ? m.slice(0, 6).map(function (s, i) {
      return '<li role="presentation"><button type="button" role="option" id="gs-o' + i + '" class="bpmp-gsearch-item" onclick="B.gsPick(\'' + s.id + '\')"><b>' + esc(s.name) + '</b><span>NPSN ' + esc(s.npsn) + ', ' + esc(s.jenjang) + ', ' + esc(s.kab) + '</span></button></li>';
    }).join('') + (m.length > 6 ? '<li class="bpmp-gsearch-more">' + (m.length - 6) + ' satdik lain. Persempit kata kunci atau buka Daftar Satdik.</li>' : '') : '<li class="bpmp-gsearch-more">Satdik tidak ditemukan. Periksa penulisan nama atau NPSN.</li>';
    list.hidden = false; inp.setAttribute('aria-expanded', 'true');
  }
  function mainNav() {
    return '<nav aria-label="Navigasi utama">' +
      sdNavItem({ label: 'Ringkasan', active: S.view === 'ringkasan', onclick: "B.go('ringkasan')" }) +
      sdNavItem({ label: 'Analisis mutu', active: S.view === 'analisis', onclick: "B.go('analisis')" }) +
      sdNavItem({ label: 'Daftar Satdik', active: S.view === 'daftar' || S.view === 'detail', current: S.view === 'daftar', onclick: "B.go('daftar')" }) + '</nav>';
  }
  var OV_JUMP = [['perhatian', 'Perlu perhatian'], ['profil', 'Profil mutu'], ['satdik', 'Progres satdik'], ['tahap', 'Status SPMI'], ['kegiatan', 'Kegiatan'], ['refleksi', 'Refleksi mutu']];
  var spyFn = null, jumpKey = '';
  function isNoData() { return (S.view === 'ringkasan' || S.view === 'analisis') && S.prov !== 'all' && S.prov !== OWN_PROV; }
  function navCollapsed() { try { return localStorage.getItem('bpmp-nav-collapsed') === '1'; } catch (e) { return false; } }
  /* Beri id tiap bagian Ringkasan dan tandai tautan lompat yang sesuai dengan bagian yang sedang dibaca. */
  function watchJump() {
    if (spyFn) { window.removeEventListener('scroll', spyFn); spyFn = null; }
    if (!S.navSide || S.view !== 'ringkasan') return;
    var secs = [];
    OV_JUMP.forEach(function (j) {
      var h = [].slice.call(document.querySelectorAll('.bpmp-ov h2')).filter(function (x) { return x.textContent.trim() === j[1]; })[0];
      var box = h && (h.closest('.bpmp-ov-card') || h.closest('.bpmp-panel'));
      if (box) { box.id = 'ov-' + j[0]; box.style.scrollMarginTop = '152px'; secs.push([j[0], box]); }
    });
    spyFn = function () {
      var cur = secs.length ? secs[0][0] : '';
      var best = -1e9;
      secs.forEach(function (x) { var t = x[1].getBoundingClientRect().top; if (t <= 170 && t > best + 8) { best = t; cur = x[0]; } });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secs.length) cur = secs[secs.length - 1][0];
      if (jumpKey) cur = jumpKey;
      [].forEach.call(document.querySelectorAll('[data-jump]'), function (b) { var on = b.getAttribute('data-jump') === cur; b.classList.toggle('is-current', on); if (on) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); });
    };
    jumpKey = '';
    window.addEventListener('scroll', spyFn, { passive: true }); spyFn();
  }
  ['wheel', 'touchmove', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { if (jumpKey) { jumpKey = ''; if (spyFn) spyFn(); } }, { passive: true }); });
  function sideNav() {
    return sdVNav({ label: 'Navigasi utama', tone: 'light', active: S.view === 'detail' ? 'daftar' : S.view, items: [
      { key: 'ringkasan', label: 'Ringkasan', icon: 'dashboard', onclick: "B.go('ringkasan')", sub: S.view === 'ringkasan' && !isNoData() ? OV_JUMP.map(function (j) { return { key: j[0], label: j[1], onclick: "B.jump('" + j[0] + "')" }; }) : null },
      { key: 'analisis', label: 'Analisis mutu', icon: 'bar-chart', onclick: "B.go('analisis')" },
      { key: 'daftar', label: 'Daftar Satdik', icon: 'school', onclick: "B.go('daftar')" }],
    additional: [{ key: 'nav-toggle', label: navCollapsed() ? 'Perluas menu' : 'Ciutkan menu', icon: navCollapsed() ? 'chevron-right' : 'chevron-left', onclick: 'B.toggleNav()' }] });
  }
  /* Opsi 2: sidebar hanya berisi menu utama; saringan jadi bilah di atas konten */
  function filterBar() {
    var n = filtered().length;
    return '<div class="bpmp-fbar-wrap"><div class="bpmp-fbar" id="bpmp-filters" role="group" aria-label="Saring data">' +
      sdSelect({ label: 'Tahun ajaran', id: 'f-year', size: 'sm', options: YEARS.map(function (y) { return { value: y, label: yLabel(y) }; }), value: S.year, onchange: "B.set('year',this.value)" }) +
      wilayahFilters().replace(/size="md"/g, '').replace(/sd-select-md/g, 'sd-select-sm') +
      sdSelect({ label: 'Jenjang', id: 'f-jenjang', size: 'sm', options: opts(JENJANG, 'Semua jenjang'), value: S.jenjang, onchange: "B.set('jenjang',this.value)" }) +
      '<span class="bpmp-fbar-end"><span class="bpmp-count" aria-live="polite"><b>' + n + '</b> satdik</span>' + sdBtn('Atur ulang', { variant: 'quiet', size: 'sm', onclick: 'B.reset()', disabled: !activeFilters() }) + '</span></div></div>';
  }
  function sidePanel() {
    if (S.navSide) return '<aside class="bpmp-side bpmp-side-nav' + (navCollapsed() ? ' is-collapsed' : '') + '">' + sideNav() + '</aside>';
    if (!hasFilters()) return '';

    if (filterOpen()) return '<aside class="bpmp-side"><div class="bpmp-filter-panel">' + filters(true) + '</div></aside>';
    var n = activeFilters();
    return '<aside class="bpmp-side"><div class="bpmp-filter-panel is-min">' + sdBtn('Tampilkan saringan' + (n ? ', ' + n + ' aktif' : ''), { variant: 'quiet', size: 'md', icon: 'filter-list', onclick: 'B.toggleFilter()', id: 'f-side-toggle', attrs: 'aria-expanded="false" aria-controls="bpmp-filters"' }) + (n ? '<span class="bpmp-filter-badge" aria-hidden="true">' + n + '</span>' : '') + '</div></aside>';
  }
  function titleBanner(title, desc, context, crumbs, noWil) {
    return '<section class="page-title-banner' + (crumbs ? ' has-breadcrumb' : '') + '" aria-label="Judul halaman"><div class="page-title-inner">' + (crumbs || '') +
      (context ? '<p class="page-title-context">' + esc(context) + '</p>' : '') +
      '<div class="page-title-row"><h1 id="bpmp-title" tabindex="-1">' + esc(title) + '</h1></div>' + (S.navSide && S.view === 'ringkasan' ? '<p class="page-title-description bpmp-hero-desc">' + esc(desc) + '</p>' : hasFilters() ? activeChips(noWil) : '') + '</div></section>';
  }
  function opts(list, all) {
    return [{ value: 'all', label: all }].concat(list.map(function (v) { return { value: v, label: v }; }));
  }
  function wilayahFilters() {
    var lv = isPusat() ? [['nasional', 'Nasional'], ['prov', 'Provinsi'], ['kab', 'Kabupaten/Kota']] : [['prov', 'Seluruh ' + OWN_PROV], ['kab', 'Kabupaten/kota']];
    var out = sdSelect({ label: 'Wilayah', id: 'f-wil', size: 'md', options: lv.map(function (x) { return { value: x[0], label: x[1] }; }), value: S.wil, onchange: 'B.setWil(this.value)' });
    if (isPusat() && S.wil !== 'nasional') out += sdSelect({ label: 'Provinsi', id: 'f-prov', size: 'md', options: opts(PROV, 'Semua provinsi'), value: S.prov, onchange: 'B.setProv(this.value)' });
    if (S.wil === 'kab') {
      var ok = S.prov === OWN_PROV;
      out += sdSelect({ label: 'Kabupaten/kota', id: 'f-kab', size: 'md', disabled: !ok, options: ok ? opts(KAB, 'Semua kabupaten/kota') : [{ value: 'all', label: 'Semua kabupaten/kota' }], value: S.kab, onchange: "B.set('kab',this.value)" });
      if (!ok) out += '<p class="bpmp-filter-hint">' + (S.prov === 'all' ? 'Pilih provinsi lebih dulu.' : 'Contoh data kabupaten/kota belum tersedia untuk provinsi ini.') + '</p>';
    }
    return out;
  }
  function wilLabel() {
    if (S.kab !== 'all') return S.kab;
    if (S.prov !== 'all') return 'Provinsi ' + S.prov;
    return isPusat() ? 'Nasional' : 'Seluruh ' + OWN_PROV;
  }
  function ringkasanWil() {
    if (S.kab !== 'all') return S.kab;
    if (S.prov !== 'all') return 'Provinsi ' + S.prov;
    return isPusat() ? 'Nasional' : 'Provinsi ' + OWN_PROV;
  }
  function activeChips(noWil) {
    var items = [S.jenjang === 'all' ? 'Semua jenjang' : 'Jenjang ' + S.jenjang, 'Tahun Ajaran ' + yLabel(S.year)];
    if (!noWil) items.unshift(wilLabel());
    return '<p class="bpmp-active" aria-label="Saringan aktif">' + items.map(function (t) { return '<b>' + esc(t) + '</b>'; }).join(', ') + (filterOpen() || S.navSide ? '' : sdBtn('Ubah', { variant: 'quiet', size: 'sm', onclick: 'B.toggleFilter()', className: 'bpmp-active-link', attrs: 'aria-expanded="false" aria-controls="bpmp-filters"' })) + '</p>';
  }
  /* Baris konteks ringkas: menempel di bawah navbar saat chip saringan di hero sudah tergulir keluar, supaya wilayah, jenjang, dan tahun ajaran aktif tetap terlihat */
  var ctxObs = null;
  function ctxBar() {
    if (S.navSide || filterOpen()) return ''; /* saringan terbuka: sidebar sudah menampilkan saringan aktif */
    var items = [wilLabel(), S.jenjang === 'all' ? 'Semua jenjang' : 'Jenjang ' + S.jenjang, 'Tahun Ajaran ' + yLabel(S.year)];
    return '<div class="bpmp-ctxbar-wrap"><div class="bpmp-ctxbar" id="bpmp-ctxbar" role="group" aria-label="Saringan aktif"><p class="bpmp-ctxbar-text"><span class="bpmp-ctxbar-label">Saringan aktif</span><span class="bpmp-ctxbar-div" aria-hidden="true"></span> ' + items.map(function (t) { return '<b>' + esc(t) + '</b>'; }).join('<span class="bpmp-ctxbar-sep" aria-hidden="true">·</span>') + '</p>' +
      sdBtn('Ubah', { variant: 'quiet', size: 'sm', onclick: 'B.toggleFilter()', className: 'bpmp-ctxbar-link', attrs: 'aria-expanded="false" aria-controls="bpmp-filters"' }) + '</div></div>';
  }
  function watchCtxBar() {
    if (ctxObs) { ctxObs.disconnect(); ctxObs = null; }
    var bar = document.getElementById('bpmp-ctxbar'), chips = document.querySelector('.bpmp-content .bpmp-active');
    if (!bar || !chips || !window.IntersectionObserver) return;
    ctxObs = new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      bar.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 64);
    }, { rootMargin: '-64px 0px 0px 0px' });
    ctxObs.observe(chips);
  }
  function filters(showYear) {
    var n = filtered().length;
    return '<div class="bpmp-filters" id="bpmp-filters" role="group" aria-label="Saring data"><div class="bpmp-filters-head"><span class="bpmp-filters-title" aria-hidden="true">Saringan</span>' + sdBtn('Sembunyikan saringan', { variant: 'quiet', size: 'sm', icon: 'chevron-left', onclick: 'B.toggleFilter()', id: 'f-side-toggle', attrs: 'aria-expanded="true" aria-controls="bpmp-filters"' }) + '</div>' +
      (showYear ? sdSelect({ label: 'Tahun ajaran', id: 'f-year', size: 'md', options: YEARS.map(function (y) { return { value: y, label: yLabel(y) }; }), value: S.year, onchange: "B.set('year',this.value)" }) : '') +
      wilayahFilters() +
      sdSelect({ label: 'Jenjang', id: 'f-jenjang', size: 'md', options: opts(JENJANG, 'Semua jenjang'), value: S.jenjang, onchange: "B.set('jenjang',this.value)" }) +
      '<div class="bpmp-side-foot"><span class="bpmp-count" aria-live="polite"><b>' + n + '</b> satdik</span>' + sdBtn('Atur ulang', { variant: 'quiet', onclick: 'B.reset()' }) + '</div></div>';
  }
  function tile(label, value, unit, sub) {
    return '<div class="bpmp-tile"><span class="bpmp-tile-label">' + esc(label) + '</span><span class="bpmp-tile-value">' + value + (unit ? '<span class="bpmp-tile-unit">' + esc(unit) + '</span>' : '') + '</span><span class="bpmp-tile-sub">' + sub + '</span></div>';
  }
  function panel(title, intro, body, actions) {
    return '<section class="bpmp-panel"><div class="bpmp-panel-head"><div><h2>' + esc(title) + '</h2>' + (intro ? '<p>' + intro + '</p>' : '') + '</div>' + (actions || '') + '</div>' + body + '</section>';
  }
  function barCell(n, total, label, unit, st) {
    var da = st ? ' data-st="' + st + '"' : '';
    if (!total) return '<div class="bpmp-barcell"' + da + '>' + sdProgress({ value: 0, label: label }) + '<span class="bpmp-barcell-text">Belum ada data</span></div>';
    var p = pct(n, total);
    return '<div class="bpmp-barcell"' + da + '>' + sdProgress({ value: p, label: label }) + '<span class="bpmp-barcell-text"><b>' + Math.round(p) + '%</b> ' + n + ' dari ' + total + (unit ? ' ' + unit : '') + '</span></div>';
  }
  function hmCell(n, d) {
    var v = Math.round(pct(n, d));
    return { html: '<span class="bpmp-hm" style="--v:' + v + '">' + v + '%</span>', className: 'bpmp-hmcell' };
  }
  function yearCells(fn) {
    if (!S.trend) return [];
    return YEARS.map(function (y) { return { html: fn(y), className: 'bpmp-yearcol' + (y === S.year ? ' is-sel' : '') }; });
  }
  function yearPct(ys, fn) { return yearCells(function (y) { var t = fn(ys[y]); return t[1] ? P(t[0], t[1]) : 'Belum ada'; }); }
  /* Kolom tabel dengan tooltip penjelas di header (info icon); align 'right' menahan bubble agar tidak keluar dari tabel */
  var colTipN = 0;
  function hCol(label, help, align) {
    var id = 'tip-col-' + (++colTipN);
    return { label: label, align: align, html: esc(label) + '<span class="bpmp-tip bpmp-tip-col' + (align === 'right' ? ' is-end' : '') + '" tabindex="0" role="button" aria-label="Arti kolom ' + esc(label) + '" aria-describedby="' + id + '" onkeydown="if(event.key===\'Escape\'&&!this.classList.contains(\'is-closed\')){event.stopPropagation();this.classList.add(\'is-closed\')}" onblur="this.classList.remove(\'is-closed\')" onmouseleave="this.classList.remove(\'is-closed\')">' + sdIcon('info') + '<span class="bpmp-tip-bubble" role="tooltip" id="' + id + '">' + esc(help) + '</span></span>' };
  }
  var YEAR_HELP = 'Persentase dari satdik yang sudah memulai siklus di tahun ajaran itu, dihitung dengan cara yang sama seperti kolom "Satdik yang memilih"';
  function yearCols(help) {
    if (!S.trend) return [];
    return YEARS.map(function (y) { var l = y === CURRENT ? y + ' (berjalan)' : y; return help ? hCol(l, help, 'right') : { label: l, align: 'right' }; });
  }
  function levelBadge(lv) { return sdBadge(LEVELS[lv], LEVEL_TONE[lv]); }
  function stageNow(r) {
    if (r.st === 0) return { label: 'Belum memulai', tone: 'gray' };
    if (r.st >= 8) return { label: 'Selesai', tone: 'green' };
    return { label: STAGES[r.st - 1], tone: 'blue' };
  }

  /* ---------- Ringkasan ---------- */
  var ATTN_RAW = [];
  function attnItem(v, label, hint, go, aria) {
    ATTN_RAW.push({ v: v, label: label, hint: hint, go: go, aria: aria });
    return '<div class="bpmp-attn-item"><span class="bpmp-attn-value">' + v + '</span><span class="bpmp-attn-label">' + esc(label) + '</span><span class="bpmp-attn-hint">' + esc(hint) + '</span>' +
      sdBtn('Cek', { variant: 'secondary', size: 'sm', onclick: go, attrs: 'aria-label="Cek daftar: ' + esc(aria) + '"' }) + '</div>';
  }
  function attentionPanel(cur, set) {
    var isCur = S.year === CURRENT, items = [], N = cur.N, base = "B.go('daftar',{listTab:'progres',inact:false,gap:''";
    ATTN_RAW = [];
    if (!N) return '';
    if (cur.sc[0] > 0) items.push(attnItem(cur.sc[0], 'satdik belum memulai siklus', P(cur.sc[0], N) + ' dari ' + N + ' satdik, belum membuka tahap pertama', base + ",sort:'progres-asc'})", 'satdik belum memulai siklus'));
    if (isCur && cur.inactN > 0) items.push(attnItem(cur.inactN, 'satdik tanpa aktivitas 2 bulan atau lebih', 'Sudah memulai tetapi berhenti di tengah siklus', "B.go('daftar',{listTab:'progres',gap:'',inact:true,sort:'butuh'})", 'satdik tanpa aktivitas 2 bulan atau lebih'));
    var gapN2 = set.filter(function (x) { var r = x.years[S.year]; return r.inds.length > 0 && gapN(x) > 0; }).length;
    if (gapN2 > 0) items.push(attnItem(gapN2, 'satdik belum memilih indikator Kurang', (gapN2 / N >= 0.8 ? 'Hampir semua satdik. Urutkan daftar menurut jumlah indikator Kurang yang tidak dipilih untuk menentukan yang didahulukan' : 'Ada indikator berkategori Kurang di Rapor Pendidikan yang tidak dipilih jadi prioritas'), base + ",sort:'kurang'})", 'satdik belum memilih indikator Kurang'));
    if (!isCur && cur.N - cur.stage[6] > 0) items.push(attnItem(cur.N - cur.stage[6], 'satdik belum mengirim refleksi mutu', 'Siklus ' + S.year + ' belum sampai tahap terakhir', base + ",sort:'progres-asc'})", 'satdik belum mengirim refleksi mutu'));
    var body = items.length ? '<div class="bpmp-attn">' + items.join('') + '</div>' : '<p class="bpmp-attn-empty">Belum ada satdik yang perlu perhatian khusus. Satdik yang belum memulai, berhenti di tengah siklus, atau belum menyelesaikan siklus akan muncul di sini.</p>';
    return panel('Perlu perhatian', 'Satdik yang sebaiknya didampingi lebih dahulu.', body);
  }
  function istilah() {
    var rows = [['Satdik', 'Satuan pendidikan, yaitu sekolah yang dipantau.'], ['Prioritas', 'Indikator yang dipilih satdik untuk dibenahi pada satu siklus.'], ['Kurang', 'Kategori capaian terendah sebuah indikator di Rapor Pendidikan.'],
      ['Tanpa aktivitas', 'Tidak ada isian atau perubahan selama ' + INACTIVE_DAYS + ' hari terakhir, pada satdik yang sudah memulai dan belum selesai.'], ['Refleksi mutu', 'Tahap akhir siklus: satdik menilai tiap tahapan budaya mutu, lalu mengirimnya.'],
      ['Skor kematangan', 'Jumlah tingkat (1 sampai 5) dari 6 tahapan, sehingga berkisar 6 sampai 30. Batas kategori: 6, 12, 18, 24, 30.'], ['Jenis tindak lanjut', 'Korektif, Preventif, Pemeliharaan, dan Peningkatan.']];
    return titleBanner('Istilah', 'Arti istilah yang dipakai di dasbor ini.', '') +
      '<main class="wrap page-bpmp is-hang">' + panel('Istilah di dasbor ini', '', sdTable({ caption: 'Daftar istilah', columns: [{ label: 'Istilah' }, { label: 'Artinya' }], rows: rows.map(function (r) { return ['<b>' + esc(r[0]) + '</b>', esc(r[1])]; }), className: 'bpmp-table' })) + '</main>';
  }
  /* Ringkasan: cuplikan tiap menu, masing-masing menautkan ke halaman lengkapnya. */
  var OV_LINK = { profil: 'profil', dimensi: 'profil', indikator: 'profil', akar: 'profil', tahap: 'status', kegiatan: 'kegiatan', refleksi: 'matang' };
  var OV_DESC = {
    'Profil mutu': 'Persentase satdik yang memilih tiap prioritas mutu; angka di judul kolom adalah jumlah yang dipilih. Pilih Per dimensi untuk menelusurinya.',
    'Progres satdik': 'Jumlah satdik dalam satu siklus SPMP.',
    'Status SPMI': 'Persentase satdik yang sudah melewati tiap tahap SPMI.',
    'Kegiatan': 'Kegiatan yang direncanakan satdik, hasil evaluasi, dan jenis tindak lanjutnya.',
    'Refleksi mutu': 'Skor kematangan budaya mutu dari satdik yang sudah mengirim refleksi.'
  };
  function ovCard(title, key, value, unit, sub, viz, cls, goto, extra, descOv, linkLabel) {
    var go = goto || "B.go('analisis',{tab:'" + OV_LINK[key] + "'" + (OV_LINK[key] === 'profil' ? ",ptab:'pilihan'" : '') + "})";
    return '<section class="bpmp-ov-card' + (cls ? ' ' + cls : '') + '"><div class="bpmp-ov-head"><div class="bpmp-ov-titlebox"><h2>' + esc(title) + '</h2>' + ((descOv || OV_DESC[title]) ? '<p class="bpmp-ov-desc">' + esc(descOv || OV_DESC[title]) + '</p>' : '') + '</div><span class="bpmp-ov-actions">' + (extra || '') +
      sdBtn(linkLabel || 'Cek detail', { variant: 'quiet', size: 'sm', trailingIcon: 'chevron-right', onclick: go, attrs: 'aria-label="' + (linkLabel ? esc(linkLabel) + ' dari ' : 'Cek detail ') + esc(title) + '"' }) + '</span></div>' +
      (value !== '' ? '<div class="bpmp-ov-main"><span class="bpmp-ov-value">' + value + '</span>' + (unit ? '<span class="bpmp-ov-unit">' + esc(unit) + '</span>' : '') + '</div>' : '') +
      (sub ? '<p class="bpmp-ov-sub">' + sub + '</p>' : '') + viz + '</section>';
  }
  function ovEmpty(title, tab, msg, cls) { return ovCard(title, tab, '', '', esc(msg), '', cls); }
  function rupiah(n) {
    if (n >= 1e9) return 'Rp ' + nfs(n / 1e9) + ' miliar';
    if (n >= 1e6) return 'Rp ' + Math.round(n / 1e6) + ' juta';
    return 'Rp ' + Math.round(n).toLocaleString('id-ID');
  }
  function miniRow(label, n, d) {
    return '<div class="bpmp-mini"><span class="bpmp-mini-label" title="' + esc(label) + '">' + esc(label) + '</span>' + sdProgress({ value: pct(n, d), label: label }) + '<span class="bpmp-mini-pct">' + P(n, d) + '</span></div>';
  }
  function stackBar(parts, total, label, counts) {
    var segs = parts.map(function (p) { var v = pct(p.n, total); return p.n ? '<span class="bpmp-seg ' + p.cls + '" style="flex:' + v + '" title="' + esc(p.label) + ': ' + p.n + '"></span>' : ''; }).join('');
    var val = function (p) { return counts ? p.n + ' satdik' : P(p.n, total); };
    var txt = parts.map(function (p) { return p.label + ' ' + val(p); }).join(', ');
    return '<div class="bpmp-stack bpmp-stack-sm" role="img" aria-label="' + esc(label + ': ' + txt) + '">' + segs + '</div><p class="bpmp-ov-cap" aria-hidden="true">' + parts.map(function (p) { return '<span><i class="bpmp-swatch ' + p.cls + '"></i>' + esc(p.label) + ' ' + val(p) + '</span>'; }).join('') + '</p>';
  }
  function plist(items) {
    return '<ul class="bpmp-plist">' + items.map(function (t) { return '<li><span title="' + esc(t[0]) + '">' + esc(t[0]) + '</span><b>' + t[1] + '</b></li>'; }).join('') + '</ul>';
  }
  function statRow(items) {
    return '<div class="bpmp-statrow">' + items.map(function (t) { return '<div><span>' + esc(t[0]) + '</span><p><b>' + t[1] + '</b>' + (t[2] ? '<i>' + esc(t[2]) + '</i>' : '') + '</p></div>'; }).join('') + '</div>';
  }
  function ovTahap(cur, prev) {
    if (!cur.N) return ovEmpty('Status SPMI', 'tahap', 'Belum ada satdik pada saringan ini.', 'bpmp-span-6');
    var rows = '<div class="bpmp-hbars" role="img" aria-label="Satdik yang sudah melewati tiap tahap: ' + esc(TAHAPAN.map(function (n, k) { return n + ' ' + P(cur.stage[k], cur.N) + ' (' + cur.stage[k] + ' satdik)'; }).join(', ')) + '">' +
      TAHAPAN.map(function (n, k) {
        var p = Math.round(pct(cur.stage[k], cur.N)), inside = p >= 10;
        return '<div class="bpmp-hbar"><span class="bpmp-hbar-l" title="' + (k + 1) + '. ' + esc(n) + '">' + (k + 1) + '. ' + esc(n) + '</span>' +
          '<span class="bpmp-hbar-t"><i class="st' + (k + 1) + '" style="width:' + p + '%">' + (inside ? pctPill(p + '%') : '') + '</i>' + (inside ? '' : '<b class="bpmp-hbar-out" style="left:calc(' + p + '% + 6px)">' + p + '%</b>') + '</span>' +
          '<span class="bpmp-hbar-v">' + cur.stage[k] + ' satdik</span></div>';
      }).join('') + '</div>';
    /* Sorotan: hal yang tidak terbaca langsung dari bar (titik macet, wilayahnya, dan perubahan dari tahun sebelumnya) */
    var mx = 1; for (var q = 2; q <= 7; q++) if (cur.sc[q] > cur.sc[mx]) mx = q;
    var hl = [];
    if (cur.sc[mx] > 0) {
      var wil = '';
      if (S.kab === 'all') {
        var top1 = null; progKabRanked().forEach(function (x) { if (x.st.sc[mx] > (top1 ? top1.st.sc[mx] : 0)) top1 = x; });
        if (top1) wil = ' Terbanyak di ' + top1.k + '.';
      }
      var nxt = mx <= 5 ? 'M' + (mx + 1) : mx === 6 ? 'refleksi mutu' : 'selesai siklus';
      hl.push('<b>Paling banyak tertahan di ' + esc(STATUS[mx]) + '.</b> ' + cur.sc[mx] + ' satdik (' + Math.round(pct(cur.sc[mx], cur.N)) + '%) sedang di tahap ini, belum lanjut ke ' + nxt + '.' + esc(wil));
    }
    if (prev && prev.N) {
      var pc = Math.round(pct(cur.stage[5], cur.N)), pp = Math.round(pct(prev.stage[5], prev.N)), d = pc - pp;
      hl.push('<b>' + (d > 0 ? 'Lebih banyak satdik sampai M6.' : d < 0 ? 'Lebih sedikit satdik sampai M6.' : 'Satdik sampai M6 tidak berubah.') + '</b> ' + (d === 0 ? 'Tetap ' + pc + '%' : (d > 0 ? 'Naik ' : 'Turun ') + Math.abs(d) + ' poin, dari ' + pp + '% menjadi ' + pc + '%') + ' dibanding ' + esc(prevYear(S.year)) + '.');
    }
    var top = '';
    if (hl.length) {
      /* Sorotan ditampilkan satu per satu; ganti dengan panah, titik, atau tombol panah di papan ketik (tanpa autoplay) */
      var multi = hl.length > 1;
      var head = '<div class="bpmp-car-head"><p class="sd-banner-title">Tahukah Anda?</p>' + (multi ? '<div class="bpmp-car-nav">' +
        sdBtn('Sebelumnya', { variant: 'quiet', size: 'sm', icon: 'chevron-left', onclick: 'B.insight(-1)' }) +
        '<span class="bpmp-car-count" aria-hidden="true"><span class="bpmp-car-cur">1</span>/' + hl.length + '</span>' +
        sdBtn('Berikutnya', { variant: 'quiet', size: 'sm', icon: 'chevron-right', onclick: 'B.insight(1)' }) + '</div>' : '') + '</div>';
      var slides = '<div class="bpmp-car-slides" aria-live="polite">' + hl.map(function (t, i) { return '<p class="bpmp-car-slide' + (i === 0 ? ' is-on' : '') + '"' + (multi ? ' role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' dari ' + hl.length + '"' + (i === 0 ? '' : ' inert') : '') + '>' + t + '</p>'; }).join('') + '</div>';
      top = sdBanner({ tone: 'info', icon: 'auto-awesome', className: 'bpmp-ov-insight', children: '<div class="bpmp-car"' + (multi ? ' role="group" aria-roledescription="carousel" aria-label="Tahukah Anda, Status SPMI" onkeydown="B.insightKey(event)"' : '') + '>' + head + slides + '</div>' });
    }
    return ovCard('Status SPMI', 'tahap', '', '', '', rows + top, 'bpmp-span-6');
  }
  /* Refleksi mutu: tren skor rerata per tahun ajaran (kiri) dan rincian tahun yang dipilih di titik grafik (kanan) */
  function ovRefleksi(cur, prev, ys) {
    var withData = YEARS.filter(function (y) { return ys[y] && ys[y].mats; });
    if (!withData.length) return ovEmpty('Refleksi mutu', 'refleksi', 'Belum ada satdik yang mengirim refleksi mutu.', 'bpmp-span-7');
    var sel = S.reflYear && ys[S.reflYear] && ys[S.reflYear].mats ? S.reflYear : (ys[S.year] && ys[S.year].mats ? S.year : withData[withData.length - 1]);
    var d = ys[sel], py = prevYear(sel), pv = py ? ys[py] : null;
    var v = Math.round(d.avg / 30 * 100);
    var bar = '<div class="bpmp-score"><p class="bpmp-score-n"><b>' + nfs(d.avg) + '</b> dari 30' + levelBadge(levelOf(d.avg)) + '</p>' + sdProgress({ value: v, label: 'Skor kematangan rerata ' + nfs(d.avg) + ' dari 30' }) + '</div>';
    var lv = plist(LEVELS.map(function (l, k) { return [l, P(d.dist[k], d.mats)]; }));
    var dir = pv && pv.mats ? Math.round((d.avg - pv.avg) * 10) : 0;
    var delta = pv && pv.mats ? '<p class="bpmp-ov-sub bpmp-trend' + (dir > 0 ? ' is-up' : dir < 0 ? ' is-down' : '') + '">' + (dir > 0 ? sdIcon('arrow-up') : dir < 0 ? sdIcon('arrow-down') : '') + '<span><span class="bpmp-trend-dir">' + deltaText(d.avg, pv.avg) + '</span> dari ' + esc(py) + '</span></p>' : '';
    var detail = '<div class="bpmp-refl-detail"><div class="bpmp-refl-dhead"><p class="bpmp-trend-title">Rerata skor ' + esc(sel) + '</p><p class="bpmp-refl-dsub">' + d.mats + ' satdik mengirim refleksi</p></div><div class="bpmp-score-wrap">' + bar + delta + '<div><p class="bpmp-refl-dsub bpmp-refl-lvhead">Rincian per kategori</p>' + lv + '</div></div></div>';
    return ovCard('Refleksi mutu', 'refleksi', '', '', '', '<div class="bpmp-refl-grid">' + scoreTrend(ys, sel) + detail + '</div>', 'bpmp-span-7');
  }
  /* Tren skor rerata per tahun ajaran (garis); sumbu y mengikuti batas kategori 6, 12, 18, 24, 30. Titik bisa dipilih untuk melihat rinciannya. */
  function scoreTrend(ys, sel) {
    var yi = YEARS.indexOf(S.year), yrs = S.trendRange === 'last2' && yi >= 0 ? YEARS.slice(Math.max(0, yi - 1), yi + 1) : YEARS;
    var W = 410, H = 214, L = 28, R = 12, T = 26, B = 32, iw = W - L - R, ih = H - T - B, pad = 50;
    var X = function (i) { return L + pad + (yrs.length === 1 ? (iw - 2 * pad) / 2 : i * (iw - 2 * pad) / (yrs.length - 1)); };
    var Y = function (v) { return T + (30 - v) / 24 * ih; };
    var grid = [6, 12, 18, 24, 30].map(function (v) { return '<line class="bpmp-tr-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text class="bpmp-tr-ax" x="' + (L - 6) + '" y="' + Y(v).toFixed(1) + '" text-anchor="end" dominant-baseline="central">' + v + '</text>'; }).join('');
    var pts = yrs.map(function (y, i) { var a = ys[y] && ys[y].mats ? ys[y].avg : null; return { y: y, i: i, v: a, x: X(i), cy: a === null ? 0 : Y(a) }; });
    var have = pts.filter(function (p) { return p.v !== null; });
    var line = have.length > 1 ? '<polyline class="bpmp-tr-line" points="' + have.map(function (p) { return p.x.toFixed(1) + ',' + p.cy.toFixed(1); }).join(' ') + '"/>' : '';
    var dots = pts.map(function (p) {
      var on = p.y === sel, x = p.x.toFixed(1), lab = '<text class="bpmp-tr-x' + (on ? ' is-cur' : '') + '" x="' + x + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(p.y) + '</text>';
      if (p.v === null) return lab + '<text class="bpmp-tr-none" x="' + x + '" y="' + (Y(15) + 4).toFixed(1) + '" text-anchor="middle">Belum ada data</text>';
      var guide = on ? '<line class="bpmp-tr-guide" x1="' + x + '" x2="' + x + '" y1="' + p.cy.toFixed(1) + '" y2="' + (H - B) + '"/>' : '';
      return guide + '<g class="bpmp-tr-pt' + (on ? ' is-sel' : '') + '" tabindex="0" role="button" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="Pilih ' + esc(p.y) + ', skor rerata ' + esc(nfs(p.v)) + ' dari 30" onclick="B.ovRefl(\'' + esc(p.y) + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();B.ovRefl(\'' + esc(p.y) + '\')}"><circle class="bpmp-tr-hit" cx="' + x + '" cy="' + p.cy.toFixed(1) + '" r="16"/><circle class="bpmp-tr-dot' + (on ? ' is-cur' : '') + '" cx="' + x + '" cy="' + p.cy.toFixed(1) + '" r="' + (on ? 7 : 5) + '"><title>' + esc(p.y + ': skor rerata ' + nfs(p.v) + ' dari 30 (' + ys[p.y].mats + ' satdik)') + '</title></circle><text class="bpmp-tr-val' + (on ? ' is-cur' : '') + '" x="' + x + '" y="' + (p.cy - 14).toFixed(1) + '" text-anchor="middle">' + nfs(p.v) + '</text></g>' + lab;
    }).join('');
    var aria = 'Tren skor kematangan rerata per tahun ajaran: ' + pts.map(function (p) { return p.y + ' ' + (p.v === null ? 'belum ada data' : nfs(p.v) + ' dari 30'); }).join(', ');
    var chips = '<div class="bpmp-pos-toggle" role="group" aria-label="Rentang tahun tren skor">' + sdChip({ label: 'Semua tahun', pressed: S.trendRange !== 'last2', onclick: "B.ovTrend('all')", attrs: 'id="ov-trend-all"' }) + sdChip({ label: '2 tahun terakhir', pressed: S.trendRange === 'last2', onclick: "B.ovTrend('last2')", attrs: 'id="ov-trend-last2"' }) + '</div>';
    return '<div class="bpmp-trend-box"><div class="bpmp-trend-head"><p class="bpmp-trend-title">Tren skor rerata</p>' + chips + '</div><svg class="bpmp-trend-svg" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + esc(aria) + '">' + grid + line + dots + '</svg><p class="bpmp-refl-dsub bpmp-trend-hint">Pilih titik untuk melihat rincian tahunnya</p></div>';
  }
  /* Penjelasan tiap kategori progres (tooltip; informasi sekunder, tanpa titik di akhir) */
  var PROG_HELP = { st0: 'Satdik yang belum memulai siklus SPMP', st5: 'Satdik yang sedang di salah satu tahap, dari M1 sampai Refleksi mutu', st8: 'Satdik yang sudah melewati semua tahap, termasuk Refleksi mutu' };
  function progTip(p, pre) {
    var id = 'tip-' + pre + '-' + p.cls;
    return esc(p.label) + '<span class="bpmp-tip" tabindex="0" role="button" aria-label="Arti ' + esc(p.label) + '" aria-describedby="' + id + '" onkeydown="if(event.key===\'Escape\'&&!this.classList.contains(\'is-closed\')){event.stopPropagation();this.classList.add(\'is-closed\')}" onblur="this.classList.remove(\'is-closed\')" onmouseleave="this.classList.remove(\'is-closed\')">' + sdIcon('info') + '<span class="bpmp-tip-bubble" role="tooltip" id="' + id + '">' + esc(PROG_HELP[p.cls]) + '</span></span>';
  }
  function progSplit(st) { return [{ label: 'Belum mulai', n: st.sc[0], cls: 'st0' }, { label: 'Sedang berjalan', n: st.N - st.sc[0] - st.sc[8], cls: 'st5' }, { label: 'Selesai siklus', n: st.sc[8], cls: 'st8' }]; }
  /* Label persentase di dalam bar: teks polos mengikuti warna segmen */
  function pctPill(t) { return t || ''; }
  function progRow(name, st, sel, opt) {
    opt = opt || {};
    var ps = progSplit(st), rp = pctSet(ps.map(function (p) { return p.n; }), st.N);
    var aria = name + ': ' + ps.map(function (p, i) { return p.label + ' ' + rp[i] + '% (' + p.n + ' satdik)'; }).join(', ');
    /* "Sedang berjalan" satu segmen satu warna (biru M5 Mengevaluasi); rincian per tahap ada di tooltip */
    var detail = [];
    for (var k = 1; k <= 7; k++) {
      var n = st.sc[k];
      if (!n) continue;
      detail.push(STATUS[k] + ' ' + n);
    }
    return '<div class="bpmp-jrow' + (sel ? ' is-sel' : '') + '"><span class="bpmp-jrow-l" title="' + esc(name) + '">' + esc(name) + '</span><span class="bpmp-stack bpmp-jrow-bar" role="img" aria-label="' + esc(aria) + '">' +
      ps.map(function (p, i) {
        var v = pct(p.n, st.N);
        if (!p.n) return '';
        var lab = opt.nolab ? '' : (v >= (S.navSide ? 18 : 9) ? rp[i] + '%' : '');
        if (i === 1) return '<span class="bpmp-seg st5" style="flex:' + v + '" title="' + esc(name + ', ' + p.label + ': ' + p.n + ' satdik (' + detail.join(', ') + ')') + '">' + pctPill(lab) + '</span>';
        return '<span class="bpmp-seg ' + p.cls + '" style="flex:' + v + '" title="' + esc(name + ', ' + p.label + ': ' + p.n + ' satdik') + '">' + pctPill(lab) + '</span>';
      }).join('') + '</span><span class="bpmp-jrow-v"' + (opt.metric ? ' title="' + esc(rp[0] + '% belum mulai (' + ps[0].n + ' dari ' + st.N + ' satdik)') + '"' : '') + '>' + (opt.metric ? '<b class="bpmp-jrow-m' + (ps[0].n ? '' : ' is-zero') + '">' + rp[0] + '%</b>' : st.N + ' satdik') + '</span></div>';
  }
  /* Wilayah berurut: paling banyak belum mulai dulu; bila sama (mis. semua sudah mulai), yang paling sedikit selesai siklus */
  function progKabRanked() {
    var base = SCHOOLS.filter(function (x) { return S.jenjang === 'all' || x.jenjang === S.jenjang; });
    var kk = KAB.map(function (k) { var sub = base.filter(function (x) { return x.kab === k; }); return sub.length ? { k: k, st: stats(S.year, sub) } : null; }).filter(Boolean);
    kk.sort(function (a, b) { return b.st.sc[0] / b.st.N - a.st.sc[0] / a.st.N || a.st.sc[8] / a.st.N - b.st.sc[8] / b.st.N || a.k.localeCompare(b.k, 'id'); });
    return kk;
  }
  /* Opsi 2: wilayah dan jenjang tampil berdampingan, tanpa klik tambahan */
  /* Opsi 2 (pilihan C): satu ukuran saja, "Selesai siklus", batang satu warna, diurutkan dari terendah */
  function ovSatdikSolo(cur, set, link, mix) {
    var LIMIT = 5, all = progKabRanked().slice();
    function done(st) { return progSplit(st)[2].n / st.N; }
    if (!mix) all.sort(function (a, c) { return done(a.st) - done(c.st) || a.k.localeCompare(c.k, 'id'); });
    var more = all.length > LIMIT ? all.length : 0;
    function row(name, st, sel) {
      var ps = progSplit(st), rp = pctSet(ps.map(function (p) { return p.n; }), st.N), tip = name + ': ' + ps.map(function (p, i) { return p.label + ' ' + rp[i] + '% (' + p.n + ' satdik)'; }).join(', ');
      return '<div class="bpmp-jrow bpmp-solo-row' + (sel ? ' is-sel' : '') + '" title="' + esc(tip) + '"><span class="bpmp-jrow-l">' + esc(name) + '</span><span class="bpmp-solo" role="img" aria-label="' + esc(tip) + '"><i style="width:' + rp[2] + '%"></i></span><span class="bpmp-jrow-v"><b class="bpmp-jrow-m">' + rp[2] + '%</b></span>' + (mix ? '<span class="bpmp-solo-nm">' + (ps[0].n ? '<i class="bpmp-swatch st0"></i>' + ps[0].n + ' belum mulai' : '') + '</span>' : '') + '</div>';
    }
    var sp = progSplit(cur), tp = pctSet(sp.map(function (p) { return p.n; }), cur.N);
    var head = '<div class="bpmp-solo-head"><span class="bpmp-solo-big">' + tp[2] + '%</span><span class="bpmp-solo-txt"><strong>Selesai siklus</strong> ' + sp[2].n + ' dari ' + cur.N + ' satdik' + (sp[0].n ? '. <span class="bpmp-solo-warn">' + sp[0].n + ' satdik belum mulai.</span>' : '.') + '</span></div><div class="bpmp-solo bpmp-solo-total" role="img" aria-label="Selesai siklus ' + tp[2] + '%"><i style="width:' + tp[2] + '%"></i></div>';
    var rowsW = all.slice(0, LIMIT).map(function (d) { return row(d.k, d.st, S.kab === d.k); }).join('');
    var rowsJ = JENJANG.map(function (jn) { var sub = set.filter(function (x) { return x.jenjang === jn; }); return sub.length ? { jn: jn, st: stats(S.year, sub) } : null; }).filter(Boolean).sort(function (a, c) { return mix ? (progSplit(c.st)[0].n / c.st.N - progSplit(a.st)[0].n / a.st.N || done(a.st) - done(c.st)) : done(a.st) - done(c.st); }).map(function (d) { return row(d.jn, d.st); }).join('');
    var hv = '<span class="bpmp-prog-hv">Selesai siklus</span>';
    var moreBtn = more ? '<div class="bpmp-jrows-more">' + sdBtn('Cek semua ' + more + ' wilayah', { variant: 'quiet', size: 'sm', trailingIcon: 'chevron-right', onclick: 'B.drawer(true)', attrs: 'id="ov-drawer-trigger" aria-haspopup="dialog"' }) + '</div>' : '';
    var colW = rowsW ? '<div class="bpmp-prog-col"><h3 class="bpmp-prog-h">' + (all.length > LIMIT ? LIMIT + (mix ? ' wilayah paling perlu perhatian' : ' wilayah dengan penyelesaian terendah') : 'Per wilayah') + hv + '</h3><div class="bpmp-jrows">' + rowsW + '</div>' + moreBtn + '</div>' : '';
    var colJ = rowsJ ? '<div class="bpmp-prog-col"><h3 class="bpmp-prog-h">Per jenjang' + hv + '</h3><div class="bpmp-jrows">' + rowsJ + '</div></div>' : '';
    return ovCard('Progres satdik', 'tahap', '', '', '', '<div class="bpmp-all-wrap bpmp-solo-wrap">' + head + '</div><div class="bpmp-prog-two">' + colW + colJ + '</div>', 'bpmp-span-6', "B.go('daftar',{})", '', (mix ? 'Persentase satdik yang sudah selesai siklus. Satdik yang belum mulai ditandai di tiap baris dan jadi dasar urutan.' : 'Persentase satdik yang sudah selesai siklus. Rincian tiap status ada di tooltip.'), link);
  }
  /* Opsi 2 (pilihan B): satu tabel angka; judul kolom jadi legenda, tanpa batang di baris */
  function ovSatdikTbl(cur, set, link) {
    var LIMIT = 5, kk = progKabRanked(), more = kk.length > LIMIT ? kk.length : 0;
    function cells(name, st, bold) {
      var ps = progSplit(st), rp = pctSet(ps.map(function (p) { return p.n; }), st.N);
      var row = [(bold ? '<b>' + esc(name) + '</b>' : esc(name))];
      ps.forEach(function (p, i) { row.push('<span class="bpmp-tcell' + (p.n ? '' : ' is-zero') + '"><b>' + rp[i] + '%</b> <span class="bpmp-tn">' + p.n + '</span></span>'); });
      row.push(st.N);
      return row;
    }
    var sp = progSplit(cur);
    var cols = [{ label: 'Kelompok', srOnly: true }].concat(sp.map(function (p) { return { align: 'right', label: p.label, html: '<span class="bpmp-th-sw"><i class="bpmp-swatch ' + p.cls + '"></i>' + esc(p.label) + '</span>' }; }), [{ label: 'Jumlah satdik', align: 'right' }]);
    var rows = [{ cells: cells('Semua satdik', cur, true), attrs: 'class="bpmp-trow-all"' }];
    var wil = kk.slice(0, LIMIT);
    if (wil.length) {
      rows.push({ group: esc(kk.length > LIMIT ? LIMIT + ' wilayah paling perlu perhatian' : 'Per wilayah') });
      wil.forEach(function (d) { rows.push({ cells: cells(d.k, d.st), selected: S.kab === d.k }); });
    }
    var jr = [];
    JENJANG.forEach(function (jn) { var sub = set.filter(function (x) { return x.jenjang === jn; }); if (sub.length) jr.push(cells(jn, stats(S.year, sub))); });
    if (jr.length) { rows.push({ group: 'Per jenjang' }); jr.forEach(function (r) { rows.push(r); }); }
    var tbl = sdTable({ caption: 'Progres satdik, ' + S.year, columns: cols, rows: rows, className: 'bpmp-table bpmp-prog-table' });
    var moreBtn = more ? '<div class="bpmp-jrows-more">' + sdBtn('Cek semua ' + more + ' wilayah', { variant: 'quiet', size: 'sm', trailingIcon: 'chevron-right', onclick: 'B.drawer(true)', attrs: 'id="ov-drawer-trigger" aria-haspopup="dialog"' }) + '</div>' : '';
    return ovCard('Progres satdik', 'tahap', '', '', '', tbl + moreBtn, 'bpmp-span-6', "B.go('daftar',{})", '', 'Persen dari satdik di tiap baris, jumlahnya di sebelah. Wilayah diurutkan dari belum mulai tertinggi.', link);
  }
  function ovSatdikSide(cur, set, link) {
    var LIMIT = 5, kk = progKabRanked(), more = kk.length > LIMIT ? kk.length : 0;
    var rowsW = kk.slice(0, LIMIT).map(function (d) { return progRow(d.k, d.st, S.kab === d.k, { nolab: true, metric: true }); }).join('');
    var rowsJ = JENJANG.map(function (jn) { var sub = set.filter(function (x) { return x.jenjang === jn; }); return sub.length ? progRow(jn, stats(S.year, sub), false, { nolab: true, metric: true }) : ''; }).join('');
    var tp = pctSet(progSplit(cur).map(function (p) { return p.n; }), cur.N);
    var top = '<div class="bpmp-prog-top" role="group" aria-label="Ringkasan progres ' + cur.N + ' satdik">' + progSplit(cur).map(function (p, i) { return '<div><span class="bpmp-prog-lab"><i class="bpmp-swatch ' + p.cls + '"></i>' + progTip(p, 'ov') + '</span><span class="bpmp-prog-pct">' + tp[i] + '%</span><span class="bpmp-prog-n">' + p.n + ' satdik</span></div>'; }).join('') + '</div>';
    var moreBtn = more ? '<div class="bpmp-jrows-more">' + sdBtn('Cek semua ' + more + ' wilayah', { variant: 'quiet', size: 'sm', trailingIcon: 'chevron-right', onclick: 'B.drawer(true)', attrs: 'id="ov-drawer-trigger" aria-haspopup="dialog"' }) + '</div>' : '';
    var colW = rowsW ? '<div class="bpmp-prog-col"><h3 class="bpmp-prog-h">' + (kk.length > LIMIT ? LIMIT + ' wilayah paling perlu perhatian' : 'Per wilayah') + '<span class="bpmp-prog-hv">Belum mulai</span></h3><div class="bpmp-jrows">' + rowsW + '</div>' + moreBtn + '</div>' : '';
    var colJ = rowsJ ? '<div class="bpmp-prog-col"><h3 class="bpmp-prog-h">Per jenjang<span class="bpmp-prog-hv">Belum mulai</span></h3><div class="bpmp-jrows">' + rowsJ + '</div></div>' : '';
        var sp = progSplit(cur), doneN = sp[2].n, noN = sp[0].n;
    var worst = kk.length > 1 ? kk.filter(function (d) { return progSplit(d.st)[0].n > 0; }).sort(function (a, c) { return progSplit(c.st)[0].n / c.st.N - progSplit(a.st)[0].n / a.st.N; }).slice(0, 2).map(function (d) { return d.k; }) : [];
    var finding = '<p class="bpmp-prog-find"><strong>' + doneN + ' dari ' + cur.N + ' satdik (' + tp[2] + '%)</strong> sudah selesai siklus. ' + (noN ? '<strong>' + noN + ' satdik</strong> belum mulai' + (worst.length ? ', paling tinggi persentasenya di ' + esc(worst.join(' dan ')) : '') + '.' : 'Semua satdik sudah mulai siklus.') + '</p>';
    var total = '<div class="bpmp-prog-all-wrap">' + finding + '<h3 class="bpmp-prog-h">Semua satdik (' + cur.N + ')</h3><div class="bpmp-prog-totalbar">' + progRow('Semua satdik', cur) + '</div>' + top + '</div>';
    return ovCard('Progres satdik', 'tahap', '', '', '', total + '<div class="bpmp-prog-two">' + colW + colJ + '</div>', 'bpmp-span-6', "B.go('daftar',{})", '', 'Progres satdik dalam 1 siklus SPMP. Wilayah diurutkan dari belum mulai tertinggi, lalu selesai siklus terendah.', link);
  }
  /* Pilihan tampilan Progres satdik (khusus prototipe): tombol melayang di kanan kartu */
  var PROG_VARS = [['A', 'Kalimat temuan dan batang tiga warna'], ['B', 'Tabel angka'], ['C', 'Satu ukuran: Selesai siklus'], ['D', 'Satu ukuran dengan penanda Belum mulai']];
  var fabScroll = false;
  function watchVar() {
    var el = document.getElementById('prog-var-fab');
    if (!el) { el = document.createElement('div'); el.id = 'prog-var-fab'; el.className = 'bpmp-var-fab'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Pilihan tampilan Progres satdik (prototipe)'); document.body.appendChild(el); }
    el.innerHTML = '<span class="bpmp-var-cap">Opsi</span>' + PROG_VARS.map(function (v) { return '<button type="button" aria-pressed="' + (S.progVar === v[0]) + '" title="' + esc('Opsi ' + v[0] + ': ' + v[1]) + '" aria-label="' + esc('Opsi ' + v[0] + ': ' + v[1]) + '" onclick="B.progVar(\'' + v[0] + '\')">' + v[0] + '</button>'; }).join('');
    function sync() { var c = document.getElementById('ov-satdik'), r = c && c.getBoundingClientRect(); el.classList.toggle('is-on', !!(S.navSide && r && r.top < innerHeight * 0.65 && r.bottom > 160)); }
    if (!fabScroll) { fabScroll = true; var tick = false; window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var f = document.getElementById('prog-var-fab'); if (!f) return; var c = document.getElementById('ov-satdik'), r = c && c.getBoundingClientRect(); f.classList.toggle('is-on', !!(S.navSide && r && r.top < innerHeight * 0.65 && r.bottom > 160)); }); }, { passive: true }); }
    sync();
  }
  function ovSatdik(cur, set) {
    var mode = S.ovPos === 'jenjang' ? 'jenjang' : 'wilayah';
    var desc = mode === 'jenjang' ? 'Progres satdik dalam 1 siklus SPMP, per jenjang.' : 'Progres satdik dalam 1 siklus SPMP. Diurutkan dari belum mulai tertinggi, lalu selesai siklus terendah.', link = 'Cek daftar satdik';
    if (!cur.N) return ovCard('Progres satdik', 'tahap', '', '', 'Belum ada satdik pada saringan ini.', '', 'bpmp-span-6', "B.go('daftar',{})", '', desc, link);
    if (S.navSide) {
      if (S.progVar === 'A') return ovSatdikSide(cur, set, link);
      if (S.progVar === 'B') return ovSatdikTbl(cur, set, link);
      if (S.progVar === 'C') return ovSatdikSolo(cur, set, link);
      return ovSatdikSolo(cur, set, link, true);
    }
    var rows = '', more = 0, LIMIT = 5, totalKab = progKabRanked().length;
    if (mode === 'jenjang') {
      rows = JENJANG.map(function (jn) { var sub = set.filter(function (x) { return x.jenjang === jn; }); return sub.length ? progRow(jn, stats(S.year, sub)) : ''; }).join('');
    } else {
      var kk = progKabRanked();
      more = kk.length > LIMIT ? kk.length : 0;
      rows = kk.slice(0, LIMIT).map(function (d) { return progRow(d.k, d.st, S.kab === d.k); }).join('');
    }
    var toggle = '<div class="bpmp-pos-toggle" role="group" aria-label="Rincian progres satdik">' + sdChip({ label: totalKab > LIMIT ? LIMIT + ' wilayah paling perlu perhatian' : 'Per wilayah', pressed: mode === 'wilayah', onclick: "B.ovPos('wilayah')", attrs: 'id="ov-pos-wilayah"' }) + sdChip({ label: 'Per jenjang', pressed: mode === 'jenjang', onclick: "B.ovPos('jenjang')", attrs: 'id="ov-pos-jenjang"' }) + '</div>';
    var tp = pctSet(progSplit(cur).map(function (p) { return p.n; }), cur.N);
    var top = '<div class="bpmp-prog-top" role="group" aria-label="Ringkasan progres ' + cur.N + ' satdik">' + progSplit(cur).map(function (p, i) { return '<div><span class="bpmp-prog-lab"><i class="bpmp-swatch ' + p.cls + '"></i>' + progTip(p, 'ov') + '</span><span class="bpmp-prog-pct">' + tp[i] + '%</span><span class="bpmp-prog-n">' + p.n + ' satdik</span></div>'; }).join('') + '</div>';
    var moreBtn = more ? '<div class="bpmp-jrows-more">' + sdBtn('Cek semua ' + more + ' wilayah', { variant: 'quiet', size: 'sm', trailingIcon: 'chevron-right', onclick: 'B.drawer(true)', attrs: 'id="ov-drawer-trigger" aria-haspopup="dialog"' }) + '</div>' : '';
    return ovCard('Progres satdik', 'tahap', '', '', '', top + toggle + '<div class="bpmp-jrows">' + rows + '</div>' + moreBtn, 'bpmp-span-6', "B.go('daftar',{})", '', desc, link);
  }
  /* Drawer kanan: seluruh wilayah dengan bar yang sama. Seragam belum punya komponen Drawer; ini dibangun dari token Seragam. */
  function progDrawer() {
    var kk = progKabRanked();
    var legend = '<p class="bpmp-drawer-legend">' + progSplit({ sc: [0, 0, 0, 0, 0, 0, 0, 0, 0], N: 0 }).map(function (p) { return '<span><i class="bpmp-swatch ' + p.cls + '"></i>' + progTip(p, 'dr') + '</span>'; }).join('') + '</p>';
    return '<div class="bpmp-scrim" onclick="B.drawer(false)"></div>' +
      '<aside class="bpmp-drawer" id="bpmp-drawer" role="dialog" aria-modal="true" aria-labelledby="bpmp-drawer-title" onkeydown="B.drawerKey(event)">' +
      '<div class="bpmp-drawer-head"><h2 id="bpmp-drawer-title">Progres satdik per wilayah</h2><button type="button" class="bpmp-drawer-close" id="bpmp-drawer-close" aria-label="Tutup" onclick="B.drawer(false)">' + sdIcon('close') + '</button></div>' +
      '<div class="bpmp-drawer-body"><p class="bpmp-drawer-desc">Urut dari belum mulai tertinggi, lalu selesai siklus terendah.</p>' + legend +
      '<div class="bpmp-jrows">' + kk.map(function (d) { return progRow(d.k, d.st, S.kab === d.k); }).join('') + '</div></div></aside>';
  }
  function pieChart(parts, total, label, unitText) {
    var live = parts.filter(function (p) { return p.n > 0; }), cx = 60, cy = 60, r = 58, a0 = -Math.PI / 2, shapes = '', texts = '';
    var pt = function (a, rr) { return [(cx + rr * Math.cos(a)).toFixed(2), (cy + rr * Math.sin(a)).toFixed(2)]; };
    live.forEach(function (p) {
      var f = p.n / total, a1 = a0 + f * 2 * Math.PI, tip = esc(p.label + ': ' + p.n + ' kegiatan (' + P(p.n, total) + ')');
      if (live.length === 1) shapes += '<circle class="bpmp-pie-s ' + p.cls + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"><title>' + tip + '</title></circle>';
      else { var s0 = pt(a0, r), s1 = pt(a1, r); shapes += '<path class="bpmp-pie-s ' + p.cls + '" d="M' + cx + ' ' + cy + ' L' + s0[0] + ' ' + s0[1] + ' A' + r + ' ' + r + ' 0 ' + (f > 0.5 ? 1 : 0) + ' 1 ' + s1[0] + ' ' + s1[1] + ' Z"><title>' + tip + '</title></path>'; }
      if (f >= 0.07) { var m = pt((a0 + a1) / 2, live.length === 1 ? 0 : r * 0.62); texts += '<text class="bpmp-pie-t ' + p.cls + '" x="' + m[0] + '" y="' + m[1] + '" text-anchor="middle" dominant-baseline="central">' + Math.round(f * 100) + '%</text>'; }
      a0 = a1;
    });
    var aria = label + ': ' + parts.map(function (p) { return p.label + ' ' + P(p.n, total) + ' (' + p.n + ' kegiatan)'; }).join(', ');
    var legend = '<ul class="bpmp-pie-legend">' + parts.map(function (p) { return '<li><i class="bpmp-swatch ' + p.cls + '"></i><span>' + esc(p.label) + '</span><b>' + p.n + ' kegiatan</b></li>'; }).join('') + '</ul>';
    return '<div class="bpmp-pie-box"><p class="bpmp-pie-title">' + esc(label) + '</p><p class="bpmp-pie-unit">' + esc(unitText) + '</p><div class="bpmp-pie-row"><svg class="bpmp-pie" viewBox="0 0 120 120" role="img" aria-label="' + esc(aria) + '">' + shapes + texts + '</svg>' + legend + '</div></div>';
  }
  /* Sebaran kegiatan sebagai pie: irisan diurut dari yang terbesar searah jarum jam dari atas, label hanya di irisan lebar, legenda berisi jumlah dan persentase */
  function actPie(parts, total, label, unitText) {
    var live = parts.filter(function (p) { return p.n > 0; }).sort(function (x, y) { return y.n - x.n; });
    var rp = pctSet(live.map(function (p) { return p.n; }), total);
    var cx = 70, cy = 70, ro = 66, a0 = -Math.PI / 2, shapes = '', texts = '';
    var pt = function (ang, r) { return [(cx + r * Math.cos(ang)).toFixed(2), (cy + r * Math.sin(ang)).toFixed(2)]; };
    live.forEach(function (p, i) {
      var f = p.n / total, a1 = a0 + f * 2 * Math.PI, tip = esc(p.label + ': ' + p.n + ' kegiatan (' + rp[i] + '%)');
      if (live.length === 1) shapes += '<circle class="bpmp-pie-s ' + p.cls + '" cx="' + cx + '" cy="' + cy + '" r="' + ro + '"><title>' + tip + '</title></circle>';
      else { var s0 = pt(a0, ro), s1 = pt(a1, ro); shapes += '<path class="bpmp-pie-s ' + p.cls + '" d="M' + cx + ' ' + cy + ' L' + s0[0] + ' ' + s0[1] + ' A' + ro + ' ' + ro + ' 0 ' + (f > 0.5 ? 1 : 0) + ' 1 ' + s1[0] + ' ' + s1[1] + ' Z"><title>' + tip + '</title></path>'; }
      if (f >= 0.1) { var m = live.length === 1 ? [cx, cy] : pt((a0 + a1) / 2, ro * 0.62); texts += '<text class="bpmp-pie-t ' + p.cls + '" x="' + m[0] + '" y="' + m[1] + '" text-anchor="middle" dominant-baseline="central">' + rp[i] + '%</text>'; }
      a0 = a1;
    });
    var aria = label + ': ' + live.map(function (p, i) { return p.label + ' ' + rp[i] + '% (' + p.n + ' kegiatan)'; }).join(', ');
    var legend = '<ul class="bpmp-act-legend">' + live.map(function (p, i) { return '<li><i class="bpmp-swatch ' + p.cls + '"></i><span class="bpmp-act-name">' + esc(p.label) + '</span><span class="bpmp-act-n">' + p.n + ' kegiatan</span><b class="bpmp-act-pct">' + rp[i] + '%</b></li>'; }).join('') + '</ul>';
    return '<div class="bpmp-act"><p class="bpmp-act-desc">' + esc(unitText).replace(/\[\[(.+?)\]\]/, '<b>$1</b>') + '</p><div class="bpmp-act-row"><svg class="bpmp-donut" viewBox="0 0 140 140" role="img" aria-label="' + esc(aria) + '">' + shapes + texts + '</svg>' + legend + '</div></div>';
  }
  function ovKegiatan(cur) {
    var a = cur.act;
    if (!a.withActs) return ovEmpty('Kegiatan', 'kegiatan', 'Belum ada kegiatan. Kegiatan muncul setelah rencana satdik disetujui.', 'bpmp-span-5');
    var ev = [{ label: 'Efektif', n: a.evalC[RESULTS[0]], cls: 'ev0' }, { label: 'Perlu penyesuaian', n: a.evalC[RESULTS[1]], cls: 'ev1' }, { label: 'Tidak efektif', n: a.evalC[RESULTS[2]], cls: 'ev2' }];
    var fu = FOLLOW.map(function (f, k) { return { label: f[0], n: a.followC[f[0]], cls: 'fu' + k }; });
    var stats3 = [['Direncanakan', String(a.acts), 'dari ' + a.withActs + ' satdik'], ['Butuh anggaran', P(a.budget, a.acts), a.budget + ' kegiatan'], ['Total anggaran', rupiah(a.cost), 'semua kegiatan']];
    var views = [];
    if (a.evaluated) views.push({ key: 'evaluasi', label: 'Hasil evaluasi', html: actPie(ev, a.evaluated, 'Hasil evaluasi kegiatan', 'Hasil evaluasi pada [[langkah 5 SPMI (Mengevaluasi)]], dari ' + a.evaluated + ' kegiatan yang sudah dievaluasi.') });
    if (a.followed) views.push({ key: 'tindak', label: 'Jenis tindak lanjut', html: actPie(fu, a.followed, 'Jenis tindak lanjut', 'Jenis tindak lanjut pada [[langkah 6 SPMI (Mengendalikan)]], dari ' + a.followed + ' kegiatan yang sudah punya tindak lanjut.') });
    var curV = views.filter(function (v) { return v.key === S.actView; })[0] || views[0];
    var toggle = views.length > 1 ? '<div class="bpmp-pos-toggle" role="group" aria-label="Sebaran kegiatan">' + views.map(function (v) { return sdChip({ label: v.label, pressed: v === curV, onclick: "B.ovAct('" + v.key + "')", attrs: 'id="ov-act-' + v.key + '"' }); }).join('') + '</div>' : '';
    if (S.navSide) return ovCard('Kegiatan', 'kegiatan', '', '', '', '<div class="bpmp-kg-grid"><div class="bpmp-kg-l">' + statRow(stats3) + '</div><div class="bpmp-kg-r">' + toggle + (curV ? curV.html : '') + '</div></div>', 'bpmp-span-5');
    return ovCard('Kegiatan', 'kegiatan', '', '', '', statRow(stats3) + toggle + (curV ? curV.html : ''), 'bpmp-span-5');
  }
  /* Opsi 2: Perlu perhatian jadi jalur penuh di atas, tiap temuan satu kartu kecil */
  function attentionStrip(cur, set) {
    attentionPanel(cur, set);
    var raw = ATTN_RAW.slice();
    if (!raw.length) return ovEmpty('Perlu perhatian', 'tahap', 'Belum ada satdik yang perlu perhatian khusus. Satdik yang belum memulai, berhenti di tengah siklus, atau belum menyelesaikan siklus akan muncul di sini.', 'bpmp-span-12 bpmp-attn-strip').replace('<span class="bpmp-ov-actions', '<span hidden class="bpmp-ov-actions');
    return '<section class="bpmp-ov-card bpmp-attn-strip bpmp-span-12"><div class="bpmp-ov-head"><div class="bpmp-ov-titlebox"><h2>Perlu perhatian</h2><p class="bpmp-ov-desc">Satdik yang sebaiknya didampingi lebih dahulu.</p></div></div><ul class="bpmp-attn-cards">' +
      raw.map(function (a) {
        return '<li class="bpmp-attn-card"><span class="bpmp-attn-head"><span class="bpmp-attn-num">' + a.v + '</span><b>' + esc(a.label) + '</b></span><span class="bpmp-attn-hint2" title="' + esc(a.hint) + '">' + esc(a.hint) + '</span>' +
          sdBtn('Lihat daftar', { variant: 'secondary', size: 'sm', onclick: a.go, attrs: 'aria-label="Lihat daftar: ' + esc(a.aria) + '"' }) + '</li>';
      }).join('') + '</ul></section>';
  }
  function ovProfil(cur) {
    if (!cur.started) return ovEmpty('Profil mutu', 'profil', 'Belum ada satdik yang menetapkan prioritas.', 'bpmp-span-8');
    var indAll = Object.keys(cur.ind).map(function (k) { return cur.ind[k]; });
    var selInd = S.ovInd && cur.ind[S.ovInd] ? cur.ind[S.ovInd] : null;
    var selDim = selInd ? selInd.dim : (S.ovDim && cur.dim[S.ovDim] ? S.ovDim : '');
    var byN = function (x, y) { return y.n - x.n || String(x.name).localeCompare(y.name); };
    var inds = indAll.filter(function (t) { return !selDim || t.dim === selDim; }).sort(byN);
    var selRoot = S.ovRoot && cur.roots[S.ovRoot] && selInd && cur.roots[S.ovRoot].indId === selInd.id ? cur.roots[S.ovRoot] : null;
    var rootAll = Object.keys(cur.roots).map(function (k) { return cur.roots[k]; });
    var rootScope = rootAll.filter(function (r) { return selInd ? r.indId === selInd.id : !selDim || (cur.ind[r.indId] && cur.ind[r.indId].dim === selDim); }).sort(byN);
    var roots = selRoot && !filtering ? [selRoot] : rootAll.filter(function (r) { return selInd ? r.indId === selInd.id : true; }).sort(byN);
    var filtering = S.ovMode === 'saring';
    var encK = function (k) { return encodeURIComponent(k).replace(/'/g, '%27'); };
    var topD = DIMS.slice().sort(function (x, y) { return (cur.dim[y] || 0) - (cur.dim[x] || 0); });
    var list = function (rows, kind) {
      return '<ul class="bpmp-plist bpmp-plist-bars">' + rows.map(function (t) {
        var pc = Math.round(pct(t.n, cur.started));
        var inner = '<span class="bpmp-pitem-top"><span class="bpmp-pitem-l" title="' + esc(t.label) + '">' + esc(t.label) + '</span><b>' + pc + '%</b>' + (t.pick ? (t.on ? sdIcon('check') : sdIcon('chevron-right')) : '') + '</span>';
        if (!t.pick) return '<li><div class="bpmp-pitem is-static' + (t.on ? ' is-on' : '') + '">' + inner + '<i class="bpmp-pbar" aria-hidden="true"><u style="width:' + pc + '%"></u></i>' + '</div></li>';
        return '<li><button type="button" class="bpmp-pitem' + (t.on ? ' is-on' : '') + '" id="ov-' + kind + '-' + t.i + '" aria-pressed="' + (t.on ? 'true' : 'false') + '" onclick="B.ovPick(\'' + kind + '\',' + (kind === 'root' ? 'decodeURIComponent(\'' + encK(t.pick) + '\')' : '\'' + esc(t.pick) + '\'') + ')">' + inner + '<i class="bpmp-pbar" aria-hidden="true"><u style="width:' + pc + '%"></u></i>' + '</button></li>';
      }).join('') + '</ul>';
    };
    var more = function (n, goto, label) { return n > 3 ? sdBtn('Tampilkan lainnya', { variant: 'quiet', size: 'sm', className: 'bpmp-more', onclick: goto, attrs: 'aria-label="Tampilkan lainnya: ' + esc(label) + '"' }) : ''; };
    var col = function (step, big, unit, rows, kind, dep, moreHtml, hold) { var head = '<span class="bpmp-pcol-big"><small>' + (filtering ? '<i class="bpmp-step">' + step + '</i>' : '') + esc(unit.charAt(0).toUpperCase() + unit.slice(1)) + '</small>' + '<b class="bpmp-pcol-n" aria-label="' + big + ' ' + esc(unit) + '">' + big + '</b></span>'; return '<div class="bpmp-pcol' + (dep ? ' is-dep' : '') + (hold ? ' is-hold' : '') + '">' + head + (hold ? '<p class="bpmp-hold">' + esc(hold) + '</p>' : list(rows, kind)) + (hold ? '' : (moreHtml || '')) + '</div>'; };
    var dimRows = topD.map(function (d, i) { return { label: d.replace('Mutu ', ''), n: cur.dim[d] || 0, on: selDim === d, i: i, pick: filtering ? d : undefined }; });
    var indRows = (filtering ? inds : inds.slice(0, 3)).map(function (t, i) { return { label: t.name, n: t.n, on: !!selInd && selInd.id === t.id, i: i, pick: filtering ? t.id : undefined }; });
    var rootRows = (filtering ? roots : roots.slice(0, 3)).map(function (t, i) { return { label: t.name, n: t.n, on: !!selRoot && selRoot.key === t.key, i: i }; });
    var sel = function (label, id, kind, opts, val) { return sdSelect({ label: label, hideLabel: true, id: id, size: 'sm', options: [{ value: '', label: 'Semua ' + label.toLowerCase() }].concat(opts), value: val, onchange: "B.ovSel('" + kind + "',this.value)" }); };
    var fDim = sel('Dimensi', 'ov-f-dim', 'dim', topD.filter(function (d) { return cur.dim[d] > 0; }).map(function (d) { return { value: d, label: d.replace('Mutu ', '') }; }), selDim);
    var fInd = sel('Indikator', 'ov-f-ind', 'ind', inds.map(function (t) { return { value: t.id, label: t.name }; }), selInd ? selInd.id : '');
    var fRoot = sel('Akar masalah', 'ov-f-root', 'root', rootScope.map(function (r) { return { value: r.key, label: r.name }; }), selRoot ? selRoot.key : '');
    var reset = '<div class="bpmp-pos-toggle" role="group" aria-label="Tampilan profil mutu">' + sdChip({ label: 'Semua', pressed: S.ovMode !== 'saring', onclick: 'B.ovMode(false)', attrs: 'id="ov-mode-all"' }) + sdChip({ label: 'Per dimensi', pressed: S.ovMode === 'saring', onclick: 'B.ovMode(true)', attrs: 'id="ov-mode-saring"' }) + '</div>';
    var body = '<div class="bpmp-pcols">' +
      col(1, DIMS.filter(function (d) { return cur.dim[d] > 0; }).length, 'dimensi', dimRows, 'dim', '', '', '') +
      col(2, filtering && !selDim ? '–' : inds.length, 'indikator', indRows, 'ind', selDim ? selDim.replace('Mutu ', '') : '', filtering ? '' : more(inds.length, "B.go('analisis',{tab:'profil',ptab:'pilihan'})", 'indikator'), filtering && !selDim ? 'Pilih dimensi dulu.' : '') +
      col(3, filtering && !selInd ? '–' : roots.length, 'akar masalah', rootRows, 'root', selInd ? selInd.name : '', filtering ? '' : more(roots.length, "B.go('analisis',{tab:'profil',ptab:'pilihan',rootInd:'" + (selInd ? selInd.id : 'all') + "'})", 'akar masalah'), filtering && !selInd ? 'Pilih indikator dulu.' : '') + '</div>';
    return ovCard('Profil mutu', 'profil', '', '', '', body, 'bpmp-span-8' + (filtering ? ' is-filtering' : ''), '', reset, filtering ? 'Pilih dimensi, lalu indikator untuk melihat akar masalahnya. Pilih Semua untuk kembali.' : '');
  }
  function ringkasan() {
    var set = filtered(), cur = stats(S.year, set), py = prevYear(S.year), prev = py ? stats(py, set) : null, ys = {}; YEARS.forEach(function (y) { ys[y] = y === S.year ? cur : stats(y, set); });
    if (S.navSide) return titleBanner(ringkasanWil(), 'Pantau progres Sistem Penjaminan Mutu Internal (SPMI), kematangan budaya mutu, dan profil mutu satuan pendidikan (satdik) di wilayah Anda.', '', '', true) +
      '<main class="wrap page-bpmp is-hang bpmp-ov-page"><div class="bpmp-ov">' + attentionStrip(cur, set) + ovProfil(cur) + ovSatdik(cur, set) + ovTahap(cur, prev) + ovKegiatan(cur) + ovRefleksi(cur, prev, ys) + '</div></main>';
    return titleBanner(ringkasanWil(), 'Pantau progres SPMI, kematangan budaya mutu, dan profil mutu satdik di wilayah Anda.', '', '', true) +
      '<main class="wrap page-bpmp is-hang bpmp-ov-page"><div class="bpmp-ov">' +
      ovProfil(cur) + '<div class="bpmp-compact bpmp-span-4">' + attentionPanel(cur, set) + '</div>' + ovSatdik(cur, set) + ovTahap(cur, prev) + ovKegiatan(cur) + ovRefleksi(cur, prev, ys) + '</div></main>';
  }
  var ANALISIS = { status: 'Status SPMI', kegiatan: 'Kegiatan', matang: 'Kematangan budaya mutu', profil: 'Profil mutu' };
  function analisis() {
    var set = filtered(), cur = stats(S.year, set), yearStats = {}; YEARS.forEach(function (y) { yearStats[y] = stats(y, set); });
    if (!ANALISIS[S.tab]) S.tab = 'status';
    var tabs = sdTabs({ label: 'Bagian analisis mutu', value: S.tab, idPrefix: 'tab', panelId: 'bpmp-tabpanel', onselect: function (v) { return "B.set('tab','" + v + "')"; }, items: Object.keys(ANALISIS).map(function (k) { return { value: k, label: ANALISIS[k] }; }) });
    var body = S.tab === 'kegiatan' ? kegiatanPanel(cur, yearStats) : S.tab === 'matang' ? matangPanel(cur, yearStats, set) : S.tab === 'profil' ? profilPanel(cur, yearStats) : statusPanel(cur, yearStats, set);
    return titleBanner('Analisis mutu', 'Telusuri status SPMI, kegiatan, kematangan budaya mutu, dan profil mutu satdik.', '') +
      '<main class="wrap page-bpmp"><div class="bpmp-tabs">' + tabs + sdChip({ label: 'Tampilkan tren tiga tahun', pressed: S.trend, onclick: 'B.toggleTrend()', attrs: 'id="f-trend"' }) + '</div><div id="bpmp-tabpanel" role="tabpanel" aria-labelledby="tab-' + S.tab + '">' + body + '</div></main>';
  }

  function kabPanel() {
    var base = SCHOOLS.filter(function (s) { return S.jenjang === 'all' || s.jenjang === S.jenjang; }), isCur = S.year === CURRENT;
    var data = KAB.map(function (k) { return { k: k, st: stats(S.year, base.filter(function (s) { return s.kab === k; })) }; }).filter(function (d) { return d.st.N; });
    // Urutan sama dengan kartu Progres satdik di Ringkasan: paling banyak belum mulai, lalu paling sedikit selesai siklus
    data.sort(function (a, b) { return b.st.sc[0] / b.st.N - a.st.sc[0] / a.st.N || a.st.sc[8] / a.st.N - b.st.sc[8] / b.st.N || a.k.localeCompare(b.k, 'id'); });
    var rows = data.map(function (d, i) {
      var k = d.k, st = d.st, sel = S.kab === k;
      var cells = ['<b>' + esc(k) + '</b>' + (i === 0 && data.length > 2 ? ' ' + sdBadge('Paling perlu pendampingan', 'amber') : '') + '<span class="bpmp-sub">' + st.N + ' satdik</span>',
        barCell(st.started, st.N, 'Satdik di ' + k + ' yang sudah memulai siklus', 'satdik'),
        barCell(st.stage[0], st.N, 'Satdik di ' + k + ' yang sudah menetapkan prioritas', 'satdik'),
        barCell(st.stage[6], st.N, 'Satdik di ' + k + ' yang menyelesaikan siklus', 'satdik')];
      if (isCur) cells.push(st.inactN ? sdBadge(st.inactN + ' satdik', 'amber') : '<span class="bpmp-sub">0 satdik</span>');
      cells.push(st.avg === null ? '<span class="bpmp-sub">Belum ada skor</span>' : '<b>' + nfs(st.avg) + '</b><span class="bpmp-sub">dari 30</span>');
      cells.push(sdBtn('Cek satdik', { variant: 'secondary', size: 'sm', onclick: "B.go('daftar',{kab:'" + k + "'})", attrs: 'aria-label="Cek satdik di ' + esc(k) + '"' }));
      return sel ? { cells: cells, selected: true } : cells;
    });
    var cols = [{ label: 'Kabupaten/kota' }, { label: 'Sudah memulai siklus' }, { label: 'Sudah menetapkan prioritas' }, { label: 'Menyelesaikan siklus' }].concat(isCur ? [{ label: 'Tanpa aktivitas 2 bulan atau lebih' }] : []).concat([{ label: 'Skor kematangan rerata' }, { label: 'Aksi', srOnly: true }]);
    return panel('Perbandingan antar kabupaten/kota', 'Posisi tiap wilayah pada tahun ajaran ' + S.year + ', mengikuti saringan jenjang dan diurutkan dari yang paling banyak belum mulai, lalu penyelesaian terendah. Untuk menentukan wilayah yang perlu pendampingan, bukan untuk menilai wilayah.', sdTable({ caption: 'Progres dan kematangan per kabupaten/kota, ' + S.year, columns: cols, rows: rows, className: 'bpmp-table bpmp-kab-table' }));
  }
  function statusPanel(cur, ys) {
    var isCur = S.year === CURRENT, N = cur.N;
    var segs = cur.sc.map(function (v, k) {
      var p = pct(v, N);
      return v ? '<span class="bpmp-seg st' + k + '" style="flex:' + p + '" title="' + esc(STATUS[k]) + ': ' + v + ' satdik (' + Math.round(p) + '%)">' + (p >= 6 ? Math.round(p) + '%' : '') + '</span>' : '';
    }).join('');
    var summary = STATUS.map(function (l, k) { return l + ' ' + Math.round(pct(cur.sc[k], N)) + ' persen'; }).join(', ');
    var stack = '<div class="bpmp-stack bpmp-stack-status" role="img" aria-label="Sebaran status siklus: ' + esc(summary) + '">' + segs + '</div>';
    var legend = '<ul class="bpmp-legend" aria-hidden="true">' + STATUS.map(function (l, k) { return cur.sc[k] ? '<li><span class="bpmp-swatch st' + k + '"></span>' + esc(l) + ' (' + cur.sc[k] + ')</li>' : ''; }).join('') + '</ul>';
    var rows = STATUS.map(function (label, k) {
      var stage = k >= 1 && k <= 7;
      var first = '<div class="bpmp-statuscell"><span class="bpmp-dot st' + k + '" aria-hidden="true"></span><span><b>' + esc(label) + '</b>' + (stage ? '<span class="bpmp-sub">' + esc(STAGE_HELP[k - 1]) + '</span>' : '') + '</span></div>';
      var here = '<span class="bpmp-num"><b>' + cur.sc[k] + '</b> satdik</span><span class="bpmp-sub">' + P(cur.sc[k], N) + '</span>';
      var passed = stage ? barCell(cur.stage[k - 1], N, 'Satdik yang sudah melewati ' + label, 'satdik', k) : '<span class="bpmp-sub">Tidak berlaku</span>';
      var cells = [first, here, passed];
      if (isCur) cells.push(stage ? (cur.inact[k] ? sdBadge(cur.inact[k] + ' satdik', 'amber') : '<span class="bpmp-sub">0 satdik</span>') : '<span class="bpmp-sub">Tidak berlaku</span>');
      return cells.concat(yearCells(function (y) {
        var st = ys[y];
        return P(k === 0 || k === 8 ? st.sc[k] : st.stage[k - 1], st.N);
      }));
    });
    var total = ['<b>Total</b>', '<b>' + N + '</b> satdik<span class="bpmp-sub">100%</span>', cur.started + ' satdik sudah memulai, yaitu M1 ditambah yang sudah melewati M1'];
    if (isCur) total.push('<b>' + cur.inactN + '</b> satdik');
    rows.push(total.concat(yearCells(function () { return ''; })));
    var cols = [{ label: 'Status' }, { label: isCur ? 'Sedang di status ini' : 'Berhenti di status ini' }, { label: 'Sudah melewati tahap ini, ' + S.year }];
    if (isCur) cols.push({ label: 'Tanpa aktivitas 2 bulan atau lebih' });
    cols = cols.concat(yearCols());
    var tbl = sdTable({ caption: 'Status siklus satdik, ' + S.year, columns: cols, rows: rows, className: 'bpmp-table bpmp-status-table' });
    var note = '<p class="bpmp-note bpmp-note-after">Setiap satdik hanya berada di satu status, jadi kolom ' + (isCur ? '"sedang di status ini"' : '"berhenti di status ini"') + ' berjumlah 100%. "Sudah melewati" adalah jumlah satdik di semua status setelah baris itu. Kolom tahun menunjukkan persentase "sudah melewati"; untuk Belum memulai dan Selesai siklus, persentase satdik di status itu.' +
      (isCur ? ' Tanpa aktivitas berarti tidak ada isian atau perubahan selama ' + INACTIVE_DAYS + ' hari terakhir, untuk satdik yang sudah memulai dan belum selesai. Tahun ajaran berjalan belum sebanding dengan tahun yang sudah selesai.' : '') + '</p>';
    return panel('Status siklus satdik', 'Posisi tiap satdik dalam siklus SPMI. Sebuah tahap dihitung selesai setelah satdik memilih lanjut; mengubah tahap yang sudah dilewati tidak memengaruhi persentase.', stack + legend + '<div class="bpmp-gap bpmp-gap-sm"></div>' + tbl + note) + '<div class="bpmp-gap"></div>' + kabPanel();
  }

  var MG = null;
  function flush(caption) {
    var rows = MG; MG = [];
    return sdTable({ caption: caption + ', ' + S.year, columns: [{ label: 'Ukuran' }, { label: 'Persentase, ' + S.year }].concat(yearCols()), rows: rows, className: 'bpmp-table' });
  }
  function metricTable(caption, unit, items, cur, ys) {
    var rows = items.map(function (it) {
      var c = it[2](cur);
      return ['<b>' + esc(it[0]) + '</b>' + (it[1] ? '<span class="bpmp-sub">' + esc(it[1]) + '</span>' : ''), barCell(c[0], c[1], it[0], unit)].concat(yearPct(ys, it[2]));
    });
    if (MG) { MG.push({ group: caption }); rows.forEach(function (r) { MG.push(r); }); return ''; }
    return sdTable({ caption: caption + ', ' + S.year, columns: [{ label: 'Ukuran' }, { label: 'Persentase, ' + S.year }].concat(yearCols()), rows: rows, className: 'bpmp-table' });
  }
  function kegiatanPanel(cur, ys) {
    var a = cur.act;
    if (!a.withActs) return sdBanner({ tone: 'info', title: 'Belum ada kegiatan untuk ' + S.year, children: '<p>Kegiatan muncul setelah satdik menyelesaikan tahap Merencanakan dan rencananya disetujui.</p>' });
    var names = Object.keys(a.byName).sort(function (x, y) { return a.byName[y] - a.byName[x]; }).slice(0, 8);
    var nameRows = names.map(function (n) {
      return ['<b>' + esc(n) + '</b>', barCell(a.byName[n], a.withActs, 'Satdik yang memilih ' + n, 'satdik')].concat(yearPct(ys, function (st) { return [st.act.byName[n] || 0, st.act.withActs]; }));
    });
    var nameTbl = sdTable({ caption: 'Kegiatan yang paling banyak dipilih satdik, ' + S.year, columns: [{ label: 'Kegiatan' }, { label: 'Satdik yang memilih, ' + S.year }].concat(yearCols(YEAR_HELP)), rows: nameRows, className: 'bpmp-table' });
    var rktSum = function (x) { return x['Disetujui'] + x['Menunggu persetujuan'] + x['Perlu revisi'] + x['Masih draft']; }, rktN = rktSum(cur.rkt);
    MG = [];
    var rktTbl = metricTable('Status rencana kerja', 'satdik', Object.keys(cur.rkt).map(function (k) { var d = { 'Disetujui': 'Rencana sudah disetujui dan kegiatan bisa dilaksanakan', 'Menunggu persetujuan': 'Sudah diajukan, belum disetujui', 'Perlu revisi': 'Dikembalikan untuk diperbaiki', 'Masih draft': 'Belum diajukan' }[k]; return [k, d, function (s) { return [s.rkt[k], rktSum(s.rkt)]; }]; }), cur, ys) + '';
    var p1 = panel('Merencanakan', 'Kegiatan yang direncanakan satdik setelah rencana disetujui. Persentase satdik dihitung dari ' + a.withActs + ' satdik yang sudah punya rencana; status rencana kerja dihitung dari ' + rktN + ' satdik yang sudah sampai tahap ini.',
      rktTbl + metricTable('Anggaran kegiatan', 'kegiatan', [['Kegiatan yang dianggarkan', 'Dari semua kegiatan yang direncanakan', function (s) { return [s.act.budget, s.act.acts]; }], ['Kegiatan dianggarkan yang sudah terbaca di ARKAS', 'Dari kegiatan yang dianggarkan', function (s) { return [s.act.arkas, s.act.budget]; }]], cur, ys) + flush('Merencanakan') + nameTbl);
    var p2 = panel('Melaksanakan', 'Satdik dihitung lengkap hanya bila bukti sudah diisi di semua kegiatannya. Satdik dengan 10 kegiatan yang baru mengisi bukti satu kegiatan belum dihitung.',
      metricTable('Bukti per kegiatan', 'kegiatan', [['Kegiatan yang sudah punya bukti', 'Dari semua kegiatan yang direncanakan', function (s) { return [s.act.ev, s.act.acts]; }]], cur, ys) + '' +
      metricTable('Kelengkapan bukti', 'satdik', [['Satdik dengan bukti lengkap di semua kegiatan', 'Dari satdik yang sudah punya rencana', function (s) { return [s.act.evComplete, s.act.withActs]; }]], cur, ys) + '' +
      metricTable('Keterlaksanaan kegiatan', 'kegiatan', ACT_STATE.map(function (x) { return [x, x === ACT_STATE[0] ? 'Kegiatan dalam rencana yang sudah terlaksana' : '', function (s) { return [s.act.stC[x], s.act.acts]; }]; }), cur, ys) + flush('Melaksanakan'));
    var p3 = panel('Mengevaluasi', 'Hasil evaluasi tiap kegiatan, dihitung dari ' + a.evaluated + ' kegiatan yang sudah dievaluasi.',
      metricTable('Hasil evaluasi kegiatan', 'kegiatan', RESULTS.map(function (r) { return [r, '', function (s) { return [s.act.evalC[r], s.act.evaluated]; }]; }), cur, ys) + '' +
      metricTable('Satdik menurut hasil evaluasi kegiatannya', 'satdik', RESULTS.map(function (r) { return [r, 'Satdik yang punya kegiatan dengan hasil ini; satu satdik bisa masuk lebih dari satu baris', function (s) { return [s.act.schEval[r], s.act.evalSchools]; }]; }), cur, ys) + '' +
      metricTable('Realisasi output dibanding target', 'kegiatan', OUT.map(function (x) { return [x, '', function (s) { return [s.act.outC[x], s.act.outN]; }]; }), cur, ys) + flush('Mengevaluasi'));
    var p4 = panel('Mengendalikan', 'Jenis tindak lanjut yang direncanakan satdik, dihitung dari ' + a.followed + ' kegiatan yang sudah punya tindak lanjut.',
      metricTable('Jenis tindak lanjut kegiatan', 'kegiatan', FOLLOW.map(function (f) { return [f[0], f[1], function (s) { return [s.act.followC[f[0]], s.act.followed]; }]; }), cur, ys) + '' +
      metricTable('Tindak lanjut yang dibawa ke siklus berikutnya', 'kegiatan', [['Kegiatan yang dibawa ke RKT siklus berikutnya', 'Dari kegiatan yang sudah punya tindak lanjut', function (s) { return [s.act.carry, s.act.followed]; }], ['Kegiatan yang mengubah target indikator', 'Dari kegiatan yang sudah punya tindak lanjut', function (s) { return [s.act.retarget, s.act.followed]; }], ['Kegiatan perlu penyesuaian atau tidak efektif yang sudah punya tindak lanjut', 'Dari kegiatan yang perlu penyesuaian atau tidak efektif', function (s) { return [s.act.needFixF, s.act.needFix]; }]], cur, ys) + flush('Mengendalikan'));
    MG = null;
    return p1 + p2 + p3 + p4;
  }

  var SEG = ['lv0', 'lv1', 'lv2', 'lv3', 'lv4'];
  function stackRow(y, st) {
    var segs = '', parts = [];
    for (var k = 0; k < 5; k++) {
      var p = pct(st.dist[k], st.N);
      if (p > 0) segs += '<span class="bpmp-seg ' + SEG[k] + '" style="flex:' + p + '">' + pctPill(p >= 6 ? Math.round(p) + '%' : '') + '</span>';
      parts.push(LEVELS[k] + ' ' + Math.round(p) + ' persen');
    }
    var none = st.N - st.mats, pn = pct(none, st.N);
    if (pn > 0) segs += '<span class="bpmp-seg none" style="flex:' + pn + '">' + pctPill(pn >= 6 ? Math.round(pn) + '%' : '') + '</span>';
    parts.push('Belum mengirim refleksi ' + Math.round(pn) + ' persen');
    return '<div class="bpmp-stackrow' + (y === S.year ? ' is-sel' : '') + '"><div class="bpmp-stack-label"><b>' + esc(yLabel(y)) + '</b><span class="bpmp-sub">' + (st.avg === null ? 'Belum ada skor' : 'Skor rerata ' + nfs(st.avg)) + ', ' + st.mats + ' dari ' + st.N + ' satdik mengirim</span></div>' +
      '<div class="bpmp-stack" role="img" aria-label="' + esc(y + ': ' + parts.join(', ')) + '">' + segs + '</div></div>';
  }
  function shiftPanel(set) {
    var rows = [], any = false;
    for (var i = 1; i < YEARS.length; i++) {
      var a = YEARS[i - 1], b = YEARS[i], up = 0, same = 0, down = 0, n = 0, dSum = 0;
      set.forEach(function (sc) {
        var m1 = sc.years[a].mat, m2 = sc.years[b].mat;
        if (!m1 || !m2) return;
        n++; dSum += m2.index - m1.index;
        if (m2.level > m1.level) up++; else if (m2.level < m1.level) down++; else same++;
      });
      if (n) any = true;
      rows.push([
        '<b>' + esc(a) + ' ke ' + esc(b) + '</b><span class="bpmp-sub">' + (n ? n + ' satdik punya refleksi di kedua tahun' : 'Belum ada satdik dengan refleksi di kedua tahun') + '</span>',
        n ? barCell(up, n, 'Satdik naik kategori, ' + a + ' ke ' + b, 'satdik') : '<span class="bpmp-sub">Belum ada data</span>',
        n ? barCell(same, n, 'Satdik tetap di kategori yang sama, ' + a + ' ke ' + b, 'satdik') : '<span class="bpmp-sub">Belum ada data</span>',
        n ? barCell(down, n, 'Satdik turun kategori, ' + a + ' ke ' + b, 'satdik') : '<span class="bpmp-sub">Belum ada data</span>',
        n ? '<b>' + (dSum / n >= 0 ? '+' : '') + nf(Math.round(dSum / n * 10) / 10) + '</b><span class="bpmp-sub">poin skor</span>' : '<span class="bpmp-sub">Belum ada data</span>'
      ]);
    }
    var pr = null;
    for (var j = YEARS.length - 1; j >= 1; j--) { if (YEARS[j] > S.year) continue; var c = 0; set.forEach(function (sc) { if (sc.years[YEARS[j - 1]].mat && sc.years[YEARS[j]].mat) c++; }); if (c) { pr = [YEARS[j - 1], YEARS[j]]; break; } }
    var perTbl = '';
    if (pr) {
      var trows = TAHAPAN.map(function (nm, k) {
        var sa = 0, sb = 0, n2 = 0, u2 = 0, e2 = 0, d2 = 0;
        set.forEach(function (sc) {
          var m1 = sc.years[pr[0]].mat, m2 = sc.years[pr[1]].mat;
          if (!m1 || !m2) return;
          n2++; sa += m1.scores[k] + 1; sb += m2.scores[k] + 1;
          if (m2.scores[k] > m1.scores[k]) u2++; else if (m2.scores[k] < m1.scores[k]) d2++; else e2++;
        });
        var df = Math.round((sb - sa) / n2 * 10) / 10;
        return ['<b>' + (k + 1) + '. ' + esc(nm) + '</b>', nf(Math.round(sa / n2 * 10) / 10), nf(Math.round(sb / n2 * 10) / 10), '<b>' + (df >= 0 ? '+' : '') + nf(df) + '</b>', u2 + ' naik, ' + e2 + ' tetap, ' + d2 + ' turun'];
      });
      perTbl = '<div class="bpmp-gap"></div>' + sdTable({ caption: 'Perubahan tingkat per tahapan, ' + pr[0] + ' ke ' + pr[1], columns: [{ label: 'Tahapan' }, { label: 'Tingkat rerata ' + pr[0] }, { label: 'Tingkat rerata ' + pr[1] }, { label: 'Perubahan' }, { label: 'Satdik naik, tetap, turun kategori' }], rows: trows, className: 'bpmp-table' });
    }
    return panel('Perubahan kategori antar siklus', 'Hanya satdik yang mengirim refleksi di kedua tahun yang dibandingkan, supaya perubahan tidak bercampur dengan satdik yang baru masuk atau berhenti. Satdik yang turun kategori adalah bahan pendampingan, bukan kesalahan.',
      sdTable({ caption: 'Perubahan kategori kematangan antar siklus', columns: [{ label: 'Siklus' }, { label: 'Naik kategori' }, { label: 'Tetap' }, { label: 'Turun kategori' }, { label: 'Perubahan skor rerata' }], rows: rows, className: 'bpmp-table' }) + perTbl);
  }
  function kabMatangPanel() {
    var base = SCHOOLS.filter(function (s) { return S.jenjang === 'all' || s.jenjang === S.jenjang; });
    var rows = KAB.map(function (k) {
      var st = stats(S.year, base.filter(function (s) { return s.kab === k; })), sel = S.kab === k, segs = '', parts = [];
      for (var q = 0; q < 5; q++) { var pp = pct(st.dist[q], st.mats); if (pp > 0) segs += '<span class="bpmp-seg ' + SEG[q] + '" style="flex:' + pp + '">' + pctPill(pp >= 12 ? Math.round(pp) + '%' : '') + '</span>'; parts.push(LEVELS[q] + ' ' + Math.round(pp) + ' persen'); }
      var cells = ['<b>' + esc(k) + '</b>', st.mats + ' dari ' + st.N + ' satdik',
        st.mats ? '<div class="bpmp-stack" role="img" aria-label="' + esc(k + ': ' + parts.join(', ')) + '">' + segs + '</div>' : '<span class="bpmp-sub">Belum ada refleksi</span>',
        st.mats ? '<b>' + nfs(st.avg) + '</b><span class="bpmp-sub">dari 30</span>' : '<span class="bpmp-sub">Belum ada skor</span>',
        st.mats ? P(st.dist[0] + st.dist[1], st.mats) + '<span class="bpmp-sub">' + (st.dist[0] + st.dist[1]) + ' satdik</span>' : '<span class="bpmp-sub">Belum ada data</span>'];
      return sel ? { cells: cells, selected: true } : cells;
    });
    return panel('Kematangan per kabupaten/kota, ' + S.year, 'Sebaran kategori akhir dari satdik yang sudah mengirim refleksi di tiap wilayah, mengikuti saringan jenjang. Kolom terakhir menunjukkan porsi satdik di kategori ' + LEVELS[0] + ' dan ' + LEVELS[1] + ', untuk menentukan wilayah yang perlu pendampingan.',
      sdTable({ caption: 'Kematangan per kabupaten/kota, ' + S.year, columns: [{ label: 'Kabupaten/kota' }, hCol('Mengirim refleksi', 'Satdik yang sudah mengirim refleksi mutu dari seluruh satdik di wilayah ini'), hCol('Sebaran kategori', 'Persentase satdik di tiap kategori kematangan, dari yang sudah mengirim refleksi'), hCol('Skor rerata', 'Rerata skor kematangan dari 6 sampai 30'), hCol('Kategori awal', 'Porsi satdik di dua kategori terendah dari yang sudah mengirim refleksi. Makin tinggi, makin perlu pendampingan')], rows: rows, className: 'bpmp-table bpmp-kabm-table' }));
  }
  function matangPanel(cur, ys, set) {
    var legend = '<ul class="bpmp-legend" aria-label="Keterangan warna">' + LEVELS.map(function (l, k) { return '<li><span class="bpmp-swatch ' + SEG[k] + '"></span>' + esc(l) + '</li>'; }).join('') + '<li><span class="bpmp-swatch none"></span>Belum mengirim refleksi</li></ul>';
    var stack = '<div class="bpmp-stacks">' + YEARS.filter(function (y) { return S.trend || y === S.year; }).map(function (y) { return stackRow(y, ys[y]); }).join('') + '</div>' + legend;
    var p1 = panel(S.trend ? 'Sebaran kategori kematangan antar tahun' : 'Sebaran kategori kematangan, ' + S.year, 'Persentase satdik di tiap kategori akhir penilaian refleksi mutu. Satdik yang belum mengirim refleksi ditampilkan terpisah.', stack);
    var p2;
    if (!cur.mats) {
      p2 = sdBanner({ tone: 'info', title: 'Belum ada refleksi mutu untuk ' + S.year, children: '<p>Refleksi mutu diisi setelah satdik menyelesaikan evaluasi di akhir siklus. Pilih tahun ajaran sebelumnya untuk mengecek penilaian per tahapan.</p>' });
    } else {
      var rows = TAHAPAN.map(function (n, k) {
        return ['<b>' + (k + 1) + '. ' + esc(n) + '</b>'].concat(LEVELS.map(function (l, lv) {
          return hmCell(cur.per[k][lv], cur.mats);
        }));
      });
      var tbl = sdTable({ caption: 'Persentase satdik di tiap kategori penilaian per tahapan, ' + S.year, columns: [{ label: 'Tahapan' }].concat(LEVELS.map(function (l) { return { label: l, align: 'right' }; })), rows: rows, className: 'bpmp-table bpmp-hm-table' });
      p2 = panel('Penilaian per tahapan, ' + S.year, 'Persentase dari ' + cur.mats + ' satdik yang sudah mengirim refleksi. Makin pekat warnanya, makin banyak satdik di kategori itu.', tbl);
      var crow = TAHAPAN.map(function (n, k) {
        return ['<b>' + (k + 1) + '. ' + esc(n) + '</b>', hmCell(cur.cmp[k][0], cur.mats), hmCell(cur.cmp[k][1], cur.mats), hmCell(cur.cmp[k][2], cur.mats)].concat(!S.trend ? [] : YEARS.map(function (y) {
          return { html: ys[y].mats ? P(ys[y].cmp[k][1], ys[y].mats) : 'Belum ada', className: 'bpmp-yearcol' + (y === S.year ? ' is-sel' : '') };
        }));
      });
      var ccols = [{ label: 'Tahapan' }, { label: 'Penilaian diri di bawah bukti', align: 'right' }, { label: 'Seimbang', align: 'right' }, { label: 'Penilaian diri di atas bukti', align: 'right' }].concat(!S.trend ? [] : YEARS.map(function (y) { return { label: 'Seimbang ' + y, align: 'right' }; }));
      p2 += panel('Penilaian diri dibanding bukti, ' + S.year, 'Satdik menilai dirinya sendiri, lalu sistem menilai dari bukti kegiatan. Tabel ini menunjukkan di tahapan mana satdik menilai dirinya di bawah, seimbang, atau di atas bukti. Persentase dari ' + cur.mats + ' satdik yang sudah mengirim refleksi. Alasan yang ditulis satdik bisa dicek di bagian Kematangan pada detail satdik.', sdTable({ caption: 'Penilaian diri dibanding bukti per tahapan, ' + S.year, columns: ccols, rows: crow, className: 'bpmp-table bpmp-hm-table' }));
    }
    return p1 + shiftPanel(set) + p2 + (cur.mats ? kabMatangPanel() : '');
  }

  function dimTable(cur, ys) {
    var rows = DIMS.slice().sort(function (a, b) { return cur.dim[b] - cur.dim[a]; }).map(function (d) {
      return ['<b>' + esc(d) + '</b>', barCell(cur.dim[d], cur.started, 'Satdik yang memilih indikator di ' + d)].concat(yearCells(function (y) { return P(ys[y].dim[d], ys[y].started); }));
    });
    return sdTable({ caption: 'Dimensi mutu yang dipilih satdik, ' + S.year, columns: [{ label: 'Dimensi' }, { label: 'Satdik yang memilih, ' + S.year }].concat(yearCols(YEAR_HELP)), rows: rows, className: 'bpmp-table' });
  }
  function indTable(cur, ys) {
    var list = Object.keys(cur.ind).map(function (k) { return cur.ind[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 12);
    var rows = list.map(function (m, i) {
      var share = pct(m.n, cur.picks);
      var cells = [
        '<b>' + esc(m.name) + '</b>' + (i === 0 ? ' ' + sdBadge('Terbanyak', 'blue') : '') + '<span class="bpmp-sub">' + (m.free ? 'Tulis sendiri' : esc(m.code)) + '</span>',
        esc(m.dim),
        barCell(m.n, cur.started, 'Satdik yang memilih ' + m.name, 'satdik'),
        '<span class="bpmp-num">' + nf(share) + '%</span>'
      ].concat(yearCells(function (y) { var t = ys[y].ind[m.id]; return t ? P(t.n, ys[y].started) : '0%'; }));
      return i === 0 ? { cells: cells, selected: true } : cells;
    });
    return sdTable({ caption: 'Indikator yang dipilih satdik, ' + S.year, columns: [{ label: 'Indikator' }, { label: 'Dimensi' }, hCol('Satdik yang memilih, ' + S.year, 'Persentase satdik yang sudah memulai siklus dan memilih indikator ini. Satu satdik bisa memilih lebih dari satu indikator'), hCol('Porsi pilihan', 'Bagian indikator ini dari seluruh pilihan indikator semua satdik. Pembaginya jumlah pilihan, bukan jumlah satdik, sehingga porsi seluruh indikator berjumlah 100%', 'right')].concat(yearCols(YEAR_HELP)), rows: rows, className: 'bpmp-table bpmp-ind-table' });
  }
  function inYear(p, yi) { return !(p.tkaOnly && yi === 0); }
  function gapPanel(cur, ys) {
    var yi = YEARS.indexOf(S.year), N = cur.N;
    var rows = POOL.filter(function (p) { return inYear(p, yi) && (S.gapDim === 'all' || p.dim === S.gapDim) && (S.gapSrc === 'all' || p.src === S.gapSrc); }).map(function (p) {
      var k = cur.kur[p.id] || { kN: 0, both: 0 };
      return { p: p, kN: k.kN, both: k.both, gap: k.kN - k.both, n: cur.ind[p.id] ? cur.ind[p.id].n : 0 };
    }).sort(function (a, b) { return b.kN - a.kN || b.gap - a.gap; });
    var worst = POOL.filter(function (p) { return p.cat; }).map(function (p) { var k = cur.kur[p.id] || { kN: 0, both: 0 }; return { p: p, kN: k.kN, both: k.both }; })
      .filter(function (x) { var nn = x.p.tkaOnly ? cur.elig : N; return nn && pct(x.kN, nn) >= 20; })
      .sort(function (a, b) { return (b.kN - b.both) / Math.max(1, b.kN) - (a.kN - a.both) / Math.max(1, a.kN); })[0];
    var insight = worst ? '<b>' + esc(worst.p.code + ' ' + worst.p.name) + ':</b> ' + worst.kN + ' satdik berkategori Kurang, tetapi hanya ' + worst.both + ' di antaranya yang memilihnya jadi prioritas. ' : '';
    var tr = rows.map(function (x) {
      var c = CAP[x.p.id], capCell, nn = x.p.tkaOnly ? cur.elig : N;
      if (!c) capCell = '<span class="bpmp-sub">Peringkat akreditasi, tanpa skor</span>';
      else { var cur_ = c[yi], prev = yi > 0 ? c[yi - 1] : null, u = c[4]; capCell = '<b>' + nf(cur_) + u + '</b><span class="bpmp-sub">' + (prev == null ? 'Tahun pertama data' : 'Sebelumnya ' + nf(prev) + u) + ', target ' + nf(c[3]) + u + '</span>'; }
      var py = prevYear(S.year), before = py && ys[py].ind[x.p.id] ? P(ys[py].ind[x.p.id].n, ys[py].started) : py ? '0%' : null;
      return [
        '<b>' + esc(x.p.name) + '</b><span class="bpmp-sub">' + esc(x.p.code) + ', ' + esc(x.p.dim) + '</span><span class="bpmp-sub">' + esc(x.p.src === 'Sumber lainnya' ? 'Sumber lainnya: ' + x.p.origin : x.p.src) + '</span>',
        capCell,
        x.p.cat ? barCell(x.kN, nn, 'Satdik berkategori Kurang untuk ' + x.p.name, 'satdik') : '<span class="bpmp-sub">Tidak berkategori</span>',
        barCell(x.n, cur.started, 'Satdik yang memilih ' + x.p.name, 'satdik'),
        !x.p.cat ? '<span class="bpmp-sub">Tidak berlaku</span>' : x.gap ? sdBtn(x.gap + ' satdik', { variant: 'secondary', size: 'sm', onclick: "B.go('daftar',{gap:'" + x.p.id + "',inact:false,listTab:'progres'})", attrs: 'aria-label="Cek ' + x.gap + ' satdik Kurang yang tidak memilih ' + esc(x.p.name) + '"' }) : '<span class="bpmp-sub">0 satdik</span>',
        before == null ? '<span class="bpmp-sub">Tahun pertama data</span>' : before + ' menjadi ' + P(x.n, cur.started)
      ];
    });
    var tbl = sdTable({ caption: 'Indikator Kurang dan pilihan prioritas satdik, ' + S.year, columns: [{ label: 'Indikator' }, { label: 'Capaian rerata' }, hCol('Satdik kategori Kurang', 'Satdik yang indikator ini berkategori Kurang di Rapor Pendidikan'), hCol('Satdik memilih jadi prioritas', 'Persentase satdik yang sudah memulai siklus dan memilih indikator ini sebagai prioritas'), hCol('Kurang tapi tidak dipilih', 'Satdik yang indikatornya berkategori Kurang tetapi tidak memilihnya sebagai prioritas. Boleh terjadi bila ada pertimbangan lain'), hCol('Memilih, tahun lalu', 'Persentase pemilih tahun ajaran sebelumnya menjadi persentase tahun ini')], rows: tr, className: 'bpmp-table bpmp-gap-table' });
    var srcSel = '<div class="bpmp-chips" role="group" aria-label="Sumber data">' + [['all', 'Semua sumber', POOL.filter(function (p) { return inYear(p, yi); }).length]].concat(SOURCES.map(function (x) { return [x, x, POOL.filter(function (p) { return p.src === x && inYear(p, yi); }).length]; }).filter(function (c) { return c[2] > 0; })).map(function (c) { return sdChip({ label: c[1], count: c[2], pressed: S.gapSrc === c[0], onclick: "B.set('gapSrc','" + c[0] + "')" }); }).join('') + '</div>';
    var dimSel = '<div class="bpmp-chips" role="group" aria-label="Dimensi indikator">' + [['all', 'Semua dimensi', POOL.filter(function (p) { return inYear(p, yi); }).length]].concat(DIMS.map(function (d) { return [d, d, POOL.filter(function (p) { return p.dim === d && inYear(p, yi); }).length]; })).map(function (c) { return sdChip({ label: c[1], count: c[2], pressed: S.gapDim === c[0], onclick: "B.set('gapDim','" + c[0] + "')" }); }).join('') + '</div>';
    var foot = '<p class="bpmp-note bpmp-note-after">Persentase Kurang dihitung terhadap semua ' + N + ' satdik dalam cakupan; persentase memilih terhadap ' + cur.started + ' satdik yang sudah melewati Menetapkan. Satdik boleh memilih indikator yang tidak Kurang bila sesuai visi misi atau karakteristiknya, jadi angka ini bahan diskusi pendampingan, bukan kesalahan. Hanya indikator Rapor Pendidikan dan TKA yang punya kategori Kurang; indikator TKA hanya ada mulai 2025/2026 dan dihitung terhadap satdik SMA dan SMK. Indikator Akreditasi dan sumber lainnya tidak berkategori, jadi hanya jumlah pemilihnya yang ditampilkan.</p>';
    return panel('Indikator yang perlu perhatian', insight + 'Bandingkan indikator berkategori Kurang (Rapor Pendidikan dan TKA) dengan indikator yang dipilih satdik, dari semua sumber data. Pilih jumlah di kolom "Kurang tapi tidak dipilih" untuk mengecek daftar satdiknya.', dimSel + srcSel + tbl + foot);
  }
  function targetPanel(cur) {
    var ids = Object.keys(cur.tg).sort(function (a, b) { return cur.tg[b].n - cur.tg[a].n; }).slice(0, 8);
    if (!ids.length) return '';
    var rows = ids.map(function (id) {
      var t = cur.tg[id], p = POOL.filter(function (x) { return x.id === id; })[0], c = CAP[id], u = c[4];
      return ['<b>' + esc(p.name) + '</b><span class="bpmp-sub">' + esc(p.code) + ', ' + t.n + ' satdik memilih</span>',
        nf(Math.round(t.base / t.n * 10) / 10) + u, '<b>' + nf(Math.round(t.target / t.n * 10) / 10) + u + '</b>', nf(c[3]) + u,
        barCell(t.atLeast, t.n, 'Satdik dengan target di atas target wilayah untuk ' + p.name, 'satdik')];
    });
    return panel('Target satdik dibanding target wilayah', 'Target yang ditetapkan satdik di tahap Menetapkan untuk delapan indikator yang paling banyak dipilih, dibanding capaian awalnya dan target wilayah. Target yang lebih rendah dari target wilayah bukan kesalahan; satdik bisa menetapkan target bertahap.',
      sdTable({ caption: 'Target satdik, ' + S.year, columns: [{ label: 'Indikator' }, hCol('Rerata capaian awal satdik', 'Rerata capaian indikator saat satdik menetapkan targetnya'), hCol('Rerata target satdik', 'Rerata target yang ditetapkan satdik yang memilih indikator ini'), hCol('Target wilayah', 'Target capaian untuk wilayah ini'), hCol('Satdik dengan target di atas target wilayah', 'Persentase satdik pemilih indikator ini yang menetapkan targetnya di atas target wilayah')], rows: rows, className: 'bpmp-table' }));
  }
  function rootTable(cur, ys) {
    var inds = Object.keys(cur.ind).map(function (k) { return cur.ind[k]; }).sort(function (a, b) { return b.n - a.n; });
    if (S.rootInd !== 'all' && !cur.ind[S.rootInd]) S.rootInd = 'all';
    var list = Object.keys(cur.roots).map(function (k) { return cur.roots[k]; }).filter(function (m) { return S.rootInd === 'all' || m.indId === S.rootInd; }).sort(function (a, b) { return b.n - a.n || a.name.localeCompare(b.name, 'id'); }).slice(0, 12);
    var rows = list.map(function (m) {
      return [
        '<b>' + esc(m.name) + '</b>' + (m.free ? ' ' + sdBadge('Tulis sendiri', 'gray') : ''),
        esc(m.ind),
        barCell(m.n, cur.started, 'Satdik dengan akar masalah ' + m.name + ' untuk ' + m.ind, 'satdik'),
        '<span class="bpmp-num">' + P(m.n, cur.ind[m.indId].n) + '</span>'
      ].concat(yearCells(function (y) { var t = ys[y].roots[m.key]; return t ? P(t.n, ys[y].started) : '0%'; }));
    });
    var pick = sdSelect({ label: 'Indikator', id: 'f-rootind', options: [{ value: 'all', label: 'Semua indikator' }].concat(inds.map(function (m) { return { value: m.id, label: m.name }; })), value: S.rootInd, onchange: "B.set('rootInd',this.value)" });
    var tbl = sdTable({ caption: 'Akar masalah yang dipilih satdik, ' + S.year, columns: [{ label: 'Akar masalah' }, { label: 'Indikator' }, hCol('Satdik dengan akar masalah ini, ' + S.year, 'Persentase satdik yang sudah memulai siklus dan memilih akar masalah ini'), hCol('Porsi di indikator', 'Bagian satdik yang memilih akar masalah ini dari satdik yang memilih indikatornya. Berbeda dengan kolom di kirinya, pembaginya hanya pemilih indikator itu', 'right')].concat(yearCols(YEAR_HELP)), rows: rows, className: 'bpmp-table bpmp-ind-table' });
    return panel('Akar masalah', 'Akar masalah yang paling banyak dipilih untuk tiap indikator. Porsi di indikator adalah bagian satdik yang memilih akar masalah itu dari satdik yang memilih indikatornya. Menampilkan paling banyak 12 akar masalah.', tbl, pick);
  }
  function profilPanel(cur, ys) {
    if (!cur.started) return sdBanner({ tone: 'info', title: 'Belum ada satdik yang menetapkan prioritas', children: '<p>Ubah saringan atau pilih tahun ajaran lain.</p>' });
    var f = cur.free;
    var tiles = '<div class="bpmp-tiles bpmp-tiles-2">' +
      tile('Indikator tulis sendiri', P(f.ind, f.indAll), '', f.ind + ' dari ' + f.indAll + ' pilihan indikator, sisanya dari daftar Rapor Pendidikan') +
      tile('Akar masalah tulis sendiri', P(f.root, f.rootAll), '', f.root + ' dari ' + f.rootAll + ' pilihan akar masalah, sisanya dari saran sistem') + '</div>';
    var dl = sdBtn('Unduh isian tulis sendiri', { variant: 'secondary', leadingIcon: 'download', onclick: 'B.download()' });
    var sub = sdTabs({ label: 'Bagian profil mutu', value: S.ptab, idPrefix: 'ptab', panelId: 'bpmp-ptabpanel', onselect: function (v) { return "B.set('ptab','" + v + "')"; }, items: [{ value: 'kesenjangan', label: 'Kesenjangan dan target' }, { value: 'pilihan', label: 'Pilihan satdik' }] });
    var wrapSub = function (h) { return '<div class="bpmp-subtabs">' + sub + '</div><div id="bpmp-ptabpanel" role="tabpanel" aria-labelledby="ptab-' + S.ptab + '">' + h + '</div>'; };
    if (S.ptab === 'kesenjangan') return wrapSub(gapPanel(cur, ys) + targetPanel(cur));
    return wrapSub('<div class="bpmp-note">Persentase dihitung dari ' + cur.started + ' satdik yang sudah menetapkan prioritas pada ' + esc(S.year) + '. Satu satdik bisa memilih beberapa indikator, jadi jumlah persentase bisa lebih dari 100.</div>' +
      panel('Dimensi mutu', 'Dimensi diurutkan dari yang paling banyak dipilih satdik.', dimTable(cur, ys)) +
      panel('Indikator prioritas', 'Indikator diurutkan dari yang paling banyak dipilih satdik. Porsi pilihan adalah bagian indikator itu dari seluruh pilihan satdik. Menampilkan paling banyak 12 indikator.', indTable(cur, ys)) +
      rootTable(cur, ys) +
      panel('Isian tulis sendiri', 'Indikator dan akar masalah yang ditulis satdik di luar daftar. Unduh isiannya untuk dibaca langsung.', tiles, dl));
  }

  /* ---------- Daftar satdik ---------- */
  function listSet() {
    var q = S.q.trim().toLowerCase();
    var set = filtered().filter(function (s) { return !q || s.name.toLowerCase().indexOf(q) >= 0 || s.npsn.indexOf(q) >= 0; });
    if (S.gap) set = set.filter(function (s) { var r = s.years[S.year]; return r.kurang.indexOf(S.gap) >= 0 && !r.inds.some(function (i) { return i.id === S.gap; }); });
    if (S.inact && S.year === CURRENT) set = set.filter(function (s) { var r = s.years[CURRENT]; return r.days != null && r.days >= INACTIVE_DAYS; });
    var y = S.year, by = {
      butuh: function (a, b) { return need(b) - need(a) || a.name.localeCompare(b.name, 'id'); },
      nama: function (a, b) { return a.name.localeCompare(b.name, 'id'); },
      'progres-asc': function (a, b) { return a.years[y].d - b.years[y].d || a.name.localeCompare(b.name, 'id'); },
      'progres-desc': function (a, b) { return b.years[y].d - a.years[y].d || a.name.localeCompare(b.name, 'id'); },
      kurang: function (a, b) { return gapN(b) - gapN(a) || b.years[y].kurang.length - a.years[y].kurang.length || a.name.localeCompare(b.name, 'id'); },
      skor: function (a, b) { return (b.years[y].mat ? b.years[y].mat.index : -1) - (a.years[y].mat ? a.years[y].mat.index : -1) || a.name.localeCompare(b.name, 'id'); }
    };
    return set.sort(by[S.sort] || by.nama);
  }
  function need(sch) {
    var r = sch.years[S.year];
    return (r.st === 0 ? 1000 : 0) + (S.year === CURRENT && r.days != null && r.days >= INACTIVE_DAYS && r.st > 0 && r.st < 8 ? 500 : 0) + (r.inds.length ? gapN(sch) * 10 : 0) + (7 - r.d);
  }
  function codesOf(ids) { return ids.map(function (id) { return (POOL.filter(function (p) { return p.id === id; })[0] || { code: id }).code; }).join(', '); }
  function gapN(sch) { var r = sch.years[S.year]; return r.kurang.filter(function (id) { return !r.inds.some(function (i) { return i.id === id; }); }).length; }
  function openBtn(id, name) {
    return sdBtn('Cek detail', { variant: 'secondary', size: 'sm', onclick: "B.open('" + id + "')", attrs: 'aria-label="Cek detail ' + esc(name) + '"' });
  }
  function schoolCell(s) { return '<b>' + esc(s.name) + '</b><span class="bpmp-sub">' + esc(s.jenjang) + ', ' + esc(s.kab) + '</span>'; }
  function listRows(page) {
    var y = S.year;
    if (S.listTab === 'peta') {
      return page.map(function (s) {
        var r = s.years[y];
        return [schoolCell(s)].concat(DIMS.map(function (d) {
          var n = r.inds.filter(function (i) { return i.dim === d; }).length;
          return { html: n ? '<span class="bpmp-hm' + (n >= 2 ? ' dark' : '') + '" style="--v:' + Math.min(100, n * 45) + '">' + n + '</span>' : '<span class="bpmp-zero">0</span>', className: 'bpmp-hmcell' };
        })).concat([openBtn(s.id, s.name)]);
      });
    }
    return page.map(function (s) {
      var r = s.years[y], now = stageNow(r), names = r.inds.map(function (i) { return i.name; });
      return [
        schoolCell(s),
        sdBadge(now.label, now.tone)].concat(S.year === CURRENT ? [lastActive(r)] : []).concat([
        '<div class="bpmp-barcell">' + sdProgress({ value: r.d / 7 * 100, label: 'Progres ' + s.name }) + '<span class="bpmp-barcell-text">' + r.d + ' dari 7 tahap</span></div>',
        r.mat ? levelBadge(r.mat.level) + '<span class="bpmp-sub">Skor ' + nf(r.mat.index) + '</span>' : '<span class="bpmp-sub">Belum mengirim refleksi</span>',
        'Kurang: ' + (codesOf(r.kurang) || 'tidak ada') + '<span class="bpmp-sub">Tidak dipilih: ' + (codesOf(r.kurang.filter(function (id) { return !r.inds.some(function (i) { return i.id === id; }); })) || 'tidak ada') + '</span>',
        names.length ? esc(names[0]) + (names.length > 1 ? '<span class="bpmp-sub">dan ' + (names.length - 1) + ' indikator lain</span>' : '') : '<span class="bpmp-sub">Belum menetapkan</span>',
        openBtn(s.id, s.name)
      ]);
    });
  }
  function lastActive(r) {
    if (r.days == null) return '<span class="bpmp-sub">Tidak berlaku</span>';
    return r.days + ' hari lalu' + (r.days >= INACTIVE_DAYS ? '<span class="bpmp-sub">' + sdBadge('Tidak aktif', 'amber') + '</span>' : '');
  }
  function listTable() {
    var all = listSet(), total = all.length, pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    S.pg = clamp(S.pg, 1, pages);
    var from = (S.pg - 1) * PAGE_SIZE, page = all.slice(from, from + PAGE_SIZE);
    if (!total) return '<div class="bpmp-empty"><h3>Satdik tidak ditemukan</h3><p>Tidak ada satdik yang cocok dengan pencarian dan saringan Anda. Hapus kata kunci atau atur ulang saringan.</p>' + sdBtn('Atur ulang', { variant: 'secondary', onclick: 'B.reset()' }) + '</div>';
    var cols = S.listTab === 'peta'
      ? [{ label: 'Satdik' }].concat(DIMS.map(function (d) { return { label: d, align: 'right' }; })).concat([{ label: 'Aksi', srOnly: true }])
      : [{ label: 'Satdik' }, { label: 'Tahap saat ini' }].concat(S.year === CURRENT ? [{ label: 'Aktivitas terakhir' }] : []).concat([{ label: 'Progres' }, { label: 'Kematangan' }, { label: 'Indikator Kurang' }, { label: 'Prioritas profil mutu' }, { label: 'Aksi', srOnly: true }]);
    var tbl = sdTable({ caption: (S.listTab === 'peta' ? 'Peta profil mutu satdik, ' : 'Progres dan kematangan satdik, ') + S.year, columns: cols, rows: listRows(page), className: 'bpmp-table bpmp-list-table' + (S.listTab === 'peta' ? ' bpmp-map-table' : '') });
    var pager = '<div class="bpmp-pager"><span aria-live="polite">Menampilkan ' + (from + 1) + ' sampai ' + (from + page.length) + ' dari ' + total + ' satdik</span><div class="bpmp-pager-btns">' +
      sdBtn('Sebelumnya', { variant: 'secondary', size: 'sm', leadingIcon: 'chevron-left', disabled: S.pg <= 1, onclick: 'B.page(-1)' }) +
      '<span class="bpmp-pager-pos">Halaman ' + S.pg + ' dari ' + pages + '</span>' +
      sdBtn('Berikutnya', { variant: 'secondary', size: 'sm', trailingIcon: 'chevron-right', disabled: S.pg >= pages, onclick: 'B.page(1)' }) + '</div></div>';
    return tbl + pager;
  }
  function daftar() {
    var tabs = sdTabs({ label: 'Tampilan daftar', value: S.listTab, idPrefix: 'ltab', panelId: 'bpmp-list', onselect: function (v) { return "B.set('listTab','" + v + "')"; }, items: [{ value: 'progres', label: 'Progres dan kematangan' }, { value: 'peta', label: 'Peta profil mutu' }] });
    var tools = '<div class="bpmp-tools">' + sdTextField({ label: 'Cari satdik', id: 'f-q', value: S.q, placeholder: 'Nama satdik atau NPSN', oninput: 'B.search(this.value)', attrs: 'autocomplete="off"' }) +
      sdSelect({ label: 'Urutkan', id: 'f-sort', options: [{ value: 'butuh', label: 'Perlu pendampingan dulu' }, { value: 'nama', label: 'Nama satdik' }, { value: 'kurang', label: 'Kurang tapi tidak dipilih terbanyak' }, { value: 'progres-asc', label: 'Progres terendah dulu' }, { value: 'progres-desc', label: 'Progres tertinggi dulu' }, { value: 'skor', label: 'Skor kematangan tertinggi' }], value: S.sort, onchange: "B.set('sort',this.value)" }) + '</div>';
    if (S.year === CURRENT) tools = tools.replace(/<\/div>$/, sdChip({ label: 'Tanpa aktivitas 2 bulan atau lebih', pressed: S.inact, onclick: 'B.toggleInact()', attrs: 'id="f-inact"' }) + '</div>');
    tools = tools.replace(/<\/div>$/, sdBtn('Unduh daftar (berkas CSV)', { variant: 'secondary', leadingIcon: 'download', onclick: 'B.downloadList()', attrs: 'id="f-csv"' }) + '</div>');
    var gapBanner = S.gap ? sdBanner({ tone: 'info', title: 'Menampilkan satdik yang Kurang tapi tidak memilih ' + (POOL.filter(function (p) { return p.id === S.gap; })[0] || { name: '' }).name, children: '<p>Daftar ini untuk menentukan satdik yang perlu pendampingan, bukan untuk menilai satuan pendidikan.</p>', action: sdBtn('Hapus saringan', { variant: 'secondary', size: 'sm', onclick: 'B.clearGap()' }) }) : '';
    var note = S.listTab === 'peta' ? '<p class="bpmp-note">Angka di tiap kolom adalah jumlah indikator prioritas yang dipilih satdik pada dimensi itu di ' + esc(S.year) + '. Makin pekat warnanya, makin banyak indikatornya.</p>' : '';
    return titleBanner('Daftar Satdik', 'Cek progres SPMI, kematangan budaya mutu, dan profil mutu tiap satdik.', '') +
      '<main class="wrap page-bpmp">' + '<div class="bpmp-tabs">' + tabs + '</div>' + gapBanner + tools + note + '<div id="bpmp-list" role="tabpanel" aria-labelledby="ltab-' + S.listTab + '">' + listTable() + '</div></main>';
  }

  /* ---------- Detail satdik ---------- */
  function schoolById(id) { return SCHOOLS.filter(function (s) { return s.id === id; })[0]; }
  function detail() {
    var s = schoolById(S.id) || SCHOOLS[0];
    var crumbs = '<nav class="page-breadcrumb" aria-label="Jejak halaman"><ol><li><a href="#daftar" onclick="B.go(\'daftar\');return false">Daftar Satdik</a></li><li class="crumb-sep" aria-hidden="true">' + sdIcon('chevron-right') + '</li><li aria-current="page">' + esc(s.name) + '</li></ol></nav>';
    var rc = s.years[CURRENT], now = stageNow(rc), last = null;
    YEARS.forEach(function (y) { if (s.years[y].mat) last = { y: y, m: s.years[y].mat }; });
    var facts = '<div class="bpmp-tiles bpmp-tiles-3">' +
      tile('Tahap SPMI saat ini', esc(now.label), '', 'Tahun ajaran ' + CURRENT + ', ' + rc.d + ' dari 7 tahap selesai') +
      tile('Kematangan terakhir', last ? esc(LEVELS[last.m.level]) : 'Belum ada', '', last ? 'Skor ' + nf(last.m.index) + ' dari 30, ' + esc(last.y) : 'Belum pernah mengirim refleksi mutu') +
      tile('Prioritas ' + CURRENT, rc.inds.length, 'indikator', rc.inds.length ? esc(rc.inds.map(function (i) { return i.name; }).join(', ')) : 'Belum menetapkan prioritas') + '</div>';
    var tabs = sdTabs({ label: 'Bagian detail satdik', value: S.dtab, idPrefix: 'dtab', panelId: 'bpmp-dpanel', onselect: function (v) { return "B.set('dtab','" + v + "')"; }, items: [{ value: 'profil', label: 'Profil mutu' }, { value: 'status', label: 'Status SPMI' }, { value: 'kegiatan', label: 'Kegiatan' }, { value: 'matang', label: 'Kematangan budaya mutu' }] });
    var body = S.dtab === 'profil' ? dProfil(s) : S.dtab === 'status' ? dStatus(s) : S.dtab === 'kegiatan' ? dKegiatan(s) : dMatang(s);
    return titleBanner(s.name, 'Perkembangan mutu satdik ini dari tahun ke tahun.', 'NPSN ' + s.npsn + ', ' + s.jenjang + ', ' + s.kab, crumbs) +
      '<main class="wrap page-bpmp is-hang">' + facts + '<div class="bpmp-tabs">' + tabs + '</div><div id="bpmp-dpanel" role="tabpanel" aria-labelledby="dtab-' + S.dtab + '">' + body + '</div></main>';
  }
  function dKurang(s) {
    var ids = POOL.filter(function (p) { return YEARS.some(function (y) { return s.years[y].kurang.indexOf(p.id) >= 0; }); });
    if (!ids.length) return '';
    var rows = ids.map(function (p) {
      return ['<b>' + esc(p.name) + '</b><span class="bpmp-sub">' + esc(p.code) + ', ' + esc(p.dim) + '</span>'].concat(YEARS.map(function (y) {
        var r = s.years[y], k = r.kurang.indexOf(p.id) >= 0, ch = r.inds.some(function (i) { return i.id === p.id; });
        return { html: k ? (ch ? sdBadge('Kurang, dipilih', 'green') : sdBadge('Kurang, tidak dipilih', 'amber')) : '<span class="bpmp-sub">Bukan Kurang</span>', className: 'bpmp-yearcol' };
      }));
    });
    return panel('Indikator Kurang dari Rapor', 'Indikator berkategori Kurang di Rapor Pendidikan tiap tahun, dan apakah satdik memilihnya jadi prioritas. Satdik boleh tidak memilih indikator Kurang bila ada pertimbangan lain.', sdTable({ caption: 'Indikator Kurang ' + s.name + ' antar tahun ajaran', columns: [{ label: 'Indikator' }].concat(YEARS.map(function (y) { return { label: y === CURRENT ? y + ' (berjalan)' : y }; })), rows: rows, className: 'bpmp-table' }));
  }
  function dProfil(s) {
    var seen = {}, list = [];
    YEARS.forEach(function (y) { s.years[y].inds.forEach(function (i) { if (!seen[i.id]) { seen[i.id] = 1; list.push(i); } }); });
    var rows = [];
    DIMS.forEach(function (d) {
      var items = list.filter(function (i) { return i.dim === d; });
      if (!items.length) return;
      rows.push({ group: esc(d) });
      items.forEach(function (i) {
        rows.push(['<b>' + esc(i.name) + '</b>' + (i.free ? '<span class="bpmp-sub">Tulis sendiri</span>' : '<span class="bpmp-sub">' + esc(i.code) + '</span>')].concat(YEARS.map(function (y) {
          var has = s.years[y].inds.some(function (x) { return x.id === i.id; });
          return { html: has ? '<span class="bpmp-chosen">' + sdIcon('check') + 'Dipilih</span>' : '<span class="bpmp-sub">Tidak dipilih</span>', className: 'bpmp-yearcol' };
        })));
      });
    });
    var p1 = list.length ? panel('Indikator prioritas antar tahun', 'Indikator yang dipilih satdik sebagai prioritas di tiap tahun ajaran.', sdTable({ caption: 'Indikator prioritas ' + s.name + ' antar tahun ajaran', columns: [{ label: 'Indikator' }].concat(YEARS.map(function (y) { return { label: y === CURRENT ? y + ' (berjalan)' : y }; })), rows: rows, className: 'bpmp-table' })) : sdBanner({ tone: 'info', title: 'Belum ada prioritas', children: '<p>Satdik ini belum menetapkan indikator prioritas.</p>' });
    var rr = [];
    YEARS.slice().reverse().forEach(function (y) {
      s.years[y].inds.forEach(function (i, k) {
        rr.push([k === 0 ? '<b>' + esc(y) + '</b>' : '', esc(i.name), i.roots.map(function (r) { return '<span class="bpmp-root">' + esc(r.name) + (r.free ? ' ' + sdBadge('Tulis sendiri', 'gray') : '') + '</span>'; }).join('')]);
      });
    });
    var p2 = rr.length ? panel('Akar masalah', 'Akar masalah yang dipetakan satdik untuk tiap indikator prioritas.', sdTable({ caption: 'Akar masalah ' + s.name + ' per tahun ajaran', columns: [{ label: 'Tahun ajaran' }, { label: 'Indikator' }, { label: 'Akar masalah' }], rows: rr, className: 'bpmp-table' })) : '';
    return dKurang(s) + p1 + p2;
  }
  function dStatus(s) {
    var rows = STAGES.map(function (n, k) {
      return ['<b>' + (k + 1) + '. ' + esc(n) + '</b><span class="bpmp-sub">' + esc(STAGE_HELP[k]) + '</span>'].concat(YEARS.map(function (y) {
        var r = s.years[y], t;
        if (r.d > k) t = sdBadge('Selesai', 'green');
        else if (y === CURRENT && r.d === k && r.st >= 1) t = sdBadge('Sedang berjalan', 'blue');
        else if (y !== CURRENT && r.d === k && r.st >= 1) t = sdBadge('Tidak selesai', 'amber');
        else t = sdBadge('Belum mulai', 'gray');
        return { html: t, className: 'bpmp-yearcol' };
      }));
    });
    rows.push(['<b>Tahap saat ini</b>'].concat(YEARS.map(function (y) { var t = stageNow(s.years[y]); return { html: sdBadge(t.label, t.tone), className: 'bpmp-yearcol' }; })));
    return panel('Progres SPMI antar tahun', 'Status tiap tahap di tiap tahun ajaran. Tahap yang tidak selesai berarti satdik berhenti sebelum tahap itu sampai akhir tahun ajaran.', sdTable({ caption: 'Status tahap SPMI ' + s.name + ' antar tahun ajaran', columns: [{ label: 'Tahap' }].concat(YEARS.map(function (y) { return { label: y === CURRENT ? y + ' (berjalan)' : y }; })), rows: rows, className: 'bpmp-table' }));
  }
  function dKegiatan(s) {
    var rows = [], any = false;
    YEARS.slice().reverse().forEach(function (y) {
      s.years[y].acts.forEach(function (a, k) {
        any = true;
        var tone = { 'Efektif': 'green', 'Perlu penyesuaian': 'amber', 'Tidak efektif': 'red' };
        rows.push([
          k === 0 ? '<b>' + esc(y) + '</b>' : '',
          '<b>' + esc(a.name) + '</b><span class="bpmp-sub">' + esc(a.indName) + '</span>',
          esc(a.root),
          sdBadge(a.budget ? 'Dianggarkan' : 'Tanpa anggaran', a.budget ? 'blue' : 'gray'),
          sdBadge(a.evidence ? 'Bukti lengkap' : 'Bukti belum lengkap', a.evidence ? 'green' : 'amber'),
          a.result ? sdBadge(a.result, tone[a.result]) : '<span class="bpmp-sub">Belum dievaluasi</span>',
          a.follow ? esc(a.follow) : '<span class="bpmp-sub">Belum ada</span>'
        ]);
      });
    });
    if (!any) return sdBanner({ tone: 'info', title: 'Belum ada kegiatan', children: '<p>Satdik ini belum punya rencana yang disetujui, jadi belum ada kegiatan untuk ditampilkan.</p>' });
    return panel('Kegiatan antar tahun', 'Kegiatan yang direncanakan satdik di tiap tahun ajaran, beserta kelengkapan bukti, hasil evaluasi, dan jenis tindak lanjutnya.', sdTable({ caption: 'Kegiatan ' + s.name + ' per tahun ajaran', columns: [{ label: 'Tahun ajaran' }, { label: 'Kegiatan' }, { label: 'Akar masalah' }, { label: 'Anggaran' }, { label: 'Bukti' }, { label: 'Hasil evaluasi' }, { label: 'Tindak lanjut' }], rows: rows, className: 'bpmp-table' }));
  }
  function dAlasan(s) {
    var panels = YEARS.slice().reverse().filter(function (y) { return s.years[y].mat; }).map(function (y) {
      var m = s.years[y].mat, diff = TAHAPAN.map(function (n, k) { return k; }).filter(function (k) { return m.self[k] !== m.evid[k]; });
      if (!diff.length) return panel('Alasan penilaian, ' + y, 'Semua penilaian satdik sama dengan penilaian sistem berdasarkan bukti, jadi satdik tidak perlu menulis alasan.', '');
      var rows = diff.map(function (k) {
        var d = m.self[k] - m.evid[k];
        return ['<b>' + (k + 1) + '. ' + esc(TAHAPAN[k]) + '</b>', levelBadge(m.evid[k]), levelBadge(m.self[k]), sdBadge('Lebih ' + (d > 0 ? 'tinggi' : 'rendah') + ' ' + Math.abs(d) + ' level', 'amber'), esc(m.reasons[k] || 'Alasan belum ditulis')];
      });
      return panel('Alasan penilaian, ' + y, diff.length + ' dari 6 tahapan memiliki perbedaan penilaian. Satdik menulis alasan untuk setiap perbedaan, baik lebih tinggi maupun lebih rendah dari bukti.',
        sdTable({ caption: 'Alasan penilaian yang berbeda dari bukti, ' + s.name + ', ' + y, columns: [{ label: 'Tahapan' }, { label: 'Berdasarkan bukti (sistem)' }, { label: 'Penilaian satdik' }, { label: 'Selisih' }, { label: 'Alasan satdik' }], rows: rows, className: 'bpmp-table bpmp-reason-table' }));
    });
    return panels.join('');
  }
  function dMatang(s) {
    var any = YEARS.some(function (y) { return s.years[y].mat; });
    if (!any) return sdBanner({ tone: 'info', title: 'Belum ada refleksi mutu', children: '<p>Satdik ini belum pernah mengirim refleksi mutu. Kematangan budaya mutu muncul setelah satdik menyelesaikan siklus.</p>' });
    var rows = TAHAPAN.map(function (n, k) {
      return ['<b>' + (k + 1) + '. ' + esc(n) + '</b>'].concat(YEARS.map(function (y) {
        var m = s.years[y].mat;
        var cmpTxt = m ? (m.self[k] === m.evid[k] ? 'Penilaian diri seimbang dengan bukti' : m.self[k] > m.evid[k] ? 'Penilaian diri di atas bukti' : 'Penilaian diri di bawah bukti') : '';
        return { html: m ? levelBadge(m.scores[k]) + '<span class="bpmp-sub">' + cmpTxt + '</span>' : '<span class="bpmp-sub">Belum mengirim</span>', className: 'bpmp-yearcol' };
      }));
    });
    rows.push(['<b>Penilaian akhir</b>'].concat(YEARS.map(function (y) {
      var m = s.years[y].mat;
      return { html: m ? levelBadge(m.level) + '<span class="bpmp-sub">Skor ' + nf(m.index) + ' dari 30</span>' : '<span class="bpmp-sub">Belum mengirim</span>', className: 'bpmp-yearcol' };
    })));
    var ms = YEARS.filter(function (y) { return s.years[y].mat; });
    var trend = '';
    if (ms.length >= 2) {
      var a = s.years[ms[ms.length - 2]].mat.index, b = s.years[ms[ms.length - 1]].mat.index;
      trend = '<p class="bpmp-note">Skor ' + deltaText(b, a) + ' dari ' + esc(ms[ms.length - 2]) + ' ke ' + esc(ms[ms.length - 1]) + '.</p>';
    }
    return dAlasan(s) + panel('Kematangan budaya mutu antar tahun', 'Kategori penilaian tiap tahapan dan penilaian akhir dari refleksi mutu satdik.', trend + sdTable({ caption: 'Kematangan budaya mutu ' + s.name + ' antar tahun ajaran', columns: [{ label: 'Tahapan' }].concat(YEARS.map(function (y) { return { label: y === CURRENT ? y + ' (berjalan)' : y }; })), rows: rows, className: 'bpmp-table' }));
  }

  /* ---------- Render dan aksi ---------- */
  function noDataPage() {
    return titleBanner(S.view === 'analisis' ? 'Analisis mutu' : 'Ringkasan', 'Data contoh untuk wilayah ini belum tersedia.', '') +
      '<main class="wrap page-bpmp is-hang"><div class="bpmp-empty"><h3>Belum Ada Data Contoh</h3><p>Prototipe ini baru memuat data satdik ' + esc(OWN_PROV) + '. Pilih ' + esc(OWN_PROV) + ' atau Nasional untuk mengecek tampilan dengan data.</p>' + sdBtn('Atur ulang saringan', { variant: 'secondary', onclick: 'B.reset()' }) + '</div></main>';
  }
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.bpmp-gsearch')) gsRender(''); });
  document.addEventListener('keydown', function (e) {
    var it = e.target.closest && e.target.closest('.bpmp-gsearch-item');
    if (!it) return;
    var items = [].slice.call(document.querySelectorAll('.bpmp-gsearch-item')), i = items.indexOf(it);
    if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || it).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); (i ? items[i - 1] : document.getElementById('f-gs')).focus(); }
    else if (e.key === 'Escape') { var g = document.getElementById('f-gs'); g.value = ''; gsRender(''); g.focus(); }
  });
  function render(focusTitle) {
    var active = document.activeElement, activeId = active && active.id, caret = null;
    if (activeId === 'f-q' && active.selectionStart != null) caret = active.selectionStart;
    var noData = isNoData();
    var html = noData ? noDataPage() : S.view === 'daftar' ? daftar() : S.view === 'detail' ? detail() : S.view === 'analisis' ? analisis() : S.view === 'istilah' ? istilah() : ringkasan();
    if (S.navSide && hasFilters()) { var cut = html.indexOf('</section><main'); if (cut >= 0) html = html.slice(0, cut + 10) + filterBar() + html.slice(cut + 10); }
    var drawerOn = S.drawer && S.view === 'ringkasan' && !noData;
    document.getElementById('app').innerHTML = navbar() + '<div class="bpmp-shell">' + sidePanel() + '<div class="bpmp-content">' + ((S.view === 'ringkasan' || S.view === 'analisis' || S.view === 'daftar') && !noData ? ctxBar() : '') + html + '</div></div>' + (drawerOn ? progDrawer() : '');
    document.body.classList.toggle('bpmp-lock', !!drawerOn);
    watchCtxBar(); watchJump(); watchVar();
    if (focusTitle) { var t = document.getElementById('bpmp-title'); if (t) t.focus({ preventScroll: true }); }
    else if (activeId) {
      var el = document.getElementById(activeId);
      if (el) { el.focus({ preventScroll: true }); if (caret != null && el.setSelectionRange) el.setSelectionRange(caret, caret); }
    }
  }
  function saveCsv(rows, filename) {
    var csv = '\uFEFF' + rows.map(function (r) { return r.map(function (c) { var t = String(c == null ? '' : c); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function downloadList() {
    var y = S.year, cur = y === CURRENT;
    var rows = [['Satdik', 'NPSN', 'Jenjang', 'Kabupaten/kota', 'Tahun ajaran', 'Tahap saat ini', 'Tahap selesai (dari 7)'].concat(cur ? ['Aktivitas terakhir (hari lalu)', 'Tanpa aktivitas 2 bulan atau lebih'] : []).concat(['Kategori kematangan', 'Skor kematangan (6 sampai 30)', 'Indikator Kurang', 'Indikator dipilih jadi prioritas', 'Kurang, tidak dipilih'])];
    listSet().forEach(function (sc) {
      var r = sc.years[y], now = stageNow(r), pickedIds = r.inds.map(function (i) { return i.id; });
      rows.push([sc.name, sc.npsn, sc.jenjang, sc.kab, y, now.label, r.d].concat(cur ? [r.days == null ? '' : r.days, r.days != null && r.days >= INACTIVE_DAYS ? 'Ya' : 'Tidak'] : []).concat([
        r.mat ? LEVELS[r.mat.level] : 'Belum mengirim refleksi', r.mat ? r.mat.index : '', codesOf(r.kurang), r.inds.map(function (i) { return i.free ? i.name + ' (tulis sendiri)' : i.code; }).join(', '),
        codesOf(r.kurang.filter(function (id) { return pickedIds.indexOf(id) < 0; }))]));
    });
    saveCsv(rows, 'daftar-satdik-' + y.replace('/', '-') + '.csv');
  }
  function download() {
    var y = S.year, rows = [['Satdik', 'NPSN', 'Kabupaten/kota', 'Jenjang', 'Jenis isian', 'Indikator', 'Isian']];
    filtered().forEach(function (s) {
      s.years[y].inds.forEach(function (i) {
        if (i.free) rows.push([s.name, s.npsn, s.kab, s.jenjang, 'Indikator', i.name, i.name]);
        i.roots.forEach(function (r) { if (r.free) rows.push([s.name, s.npsn, s.kab, s.jenjang, 'Akar masalah', i.name, r.name]); });
      });
    });
    saveCsv(rows, 'isian-tulis-sendiri-' + y.replace('/', '-') + '.csv');
  }

  /* Satdik contoh untuk tampilan detail: punya refleksi di dua tahun dan siklus berjalan di tengah jalan. */
  function demoId() {
    var s = SCHOOLS.filter(function (x) { return x.years['2024/2025'].mat && x.years['2025/2026'].mat && x.years[CURRENT].d >= 2 && x.years[CURRENT].d <= 5; })[0] || SCHOOLS[0];
    return s.id;
  }

  window.B = {
    go: function (view, o) {
      S.drawer = false; S.view = view; if (o) Object.keys(o).forEach(function (k) { S[k] = o[k]; });
      if (view === 'daftar') S.pg = 1;
      render(true); window.scrollTo(0, 0);
    },
    open: function (id) { S.id = id; S.dtab = 'profil'; S.view = 'detail'; render(true); window.scrollTo(0, 0); },
    set: function (k, v) { S[k] = v; if (k === 'year') S.reflYear = ''; if (k === 'kab' || k === 'jenjang' || k === 'year' || k === 'sort' || k === 'listTab') S.pg = 1; if (k === 'year' && v !== CURRENT) S.inact = false; if (k === 'year' && v === YEARS[0] && S.gapSrc === 'TKA') S.gapSrc = 'all'; render(false); },
    setWil: function (v) { S.wil = v; if (v === 'nasional') S.prov = 'all'; if (v !== 'kab') S.kab = 'all'; S.pg = 1; render(false); },
    setProv: function (v) { S.prov = v; S.kab = 'all'; S.pg = 1; render(false); },
    setRole: function (v) { S.role = v === 'pusat' ? 'pusat' : 'bpmp'; try { localStorage.setItem('bpmp-role', S.role); } catch (e) { /* abaikan */ } wilDefaults(); S.pg = 1; render(false); },
    reset: function () { S.ovDim = ''; S.ovInd = ''; S.ovRoot = ''; wilDefaults(); S.jenjang = 'all'; S.q = ''; S.inact = false; S.gap = ''; S.gapSrc = 'all'; S.gapDim = 'all'; S.pg = 1; render(false); },
    page: function (d) { S.pg += d; var box = document.getElementById('bpmp-list'); box.innerHTML = listTable(); var top = box.getBoundingClientRect().top + window.scrollY - 24; window.scrollTo(0, Math.min(window.scrollY, top)); },
    gs: gsRender,
    gsPick: function (id) { B.open(id); },
    gsKey: function (e) {
      var list = document.getElementById('gs-list'), items = list ? [].slice.call(list.querySelectorAll('.bpmp-gsearch-item')) : [];
      if (e.key === 'Escape') { e.target.value = ''; gsRender(''); }
      else if (e.key === 'Enter' && items.length) { e.preventDefault(); items[0].click(); }
      else if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); items[0].focus(); }
    },
    search: function (v) { S.q = v; S.pg = 1; var box = document.getElementById('bpmp-list'); if (box) box.innerHTML = listTable(); var c = document.querySelector('.bpmp-count b'); if (c) c.textContent = listSet().length; },
    clearGap: function () { S.gap = ''; S.pg = 1; render(false); },
    toggleFilter: function () { try { localStorage.setItem('bpmp-filter-open', filterOpen() ? '0' : '1'); } catch (e) { /* abaikan */ } render(false); },
    toggleTrend: function () { S.trend = !S.trend; render(false); },
    drawer: function (on) {
      S.drawer = !!on; render(false);
      var el = document.getElementById(on ? 'bpmp-drawer-close' : 'ov-drawer-trigger');
      if (el) el.focus({ preventScroll: true });
    },
    insight: function (d, abs) {
      var box = document.querySelector('.bpmp-ov-insight'); if (!box) return;
      var sl = box.querySelectorAll('.bpmp-car-slide'), cur = 0;
      sl.forEach(function (x, i) { if (x.classList.contains('is-on')) cur = i; });
      var n = abs ? d : (cur + d + sl.length) % sl.length;
      sl.forEach(function (x, i) { x.classList.toggle('is-on', i === n); if (i === n) x.removeAttribute('inert'); else x.setAttribute('inert', ''); });
      var cn = box.querySelector('.bpmp-car-cur'); if (cn) cn.textContent = n + 1;
    },
    insightKey: function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); B.insight(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); B.insight(1); } },
    drawerKey: function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); B.drawer(false); return; }
      if (e.key !== 'Tab') return;
      var f = [].slice.call(document.querySelectorAll('#bpmp-drawer button, #bpmp-drawer [href], #bpmp-drawer [tabindex]:not([tabindex="-1"])'));
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    },
    ovRefl: function (y) { S.reflYear = y; render(false); var els = document.querySelectorAll('.bpmp-tr-pt'); els.forEach(function (e) { if (e.getAttribute('aria-pressed') === 'true') e.focus({ preventScroll: true }); }); },
    ovTrend: function (v) { S.trendRange = v === 'last2' ? 'last2' : 'all'; render(false); var el = document.getElementById('ov-trend-' + S.trendRange); if (el) el.focus({ preventScroll: true }); },
    ovAct: function (v) { S.actView = v === 'tindak' ? 'tindak' : 'evaluasi'; render(false); var el = document.getElementById('ov-act-' + S.actView); if (el) el.focus({ preventScroll: true }); },
    ovPos: function (v) { S.ovPos = v === 'jenjang' ? 'jenjang' : 'wilayah'; render(false); },
    ovPick: function (kind, val) {
      if (!kind) { S.ovDim = ''; S.ovInd = ''; S.ovRoot = ''; }
      else if (kind === 'dim') { S.ovDim = S.ovDim === val && !S.ovInd ? '' : val; S.ovInd = ''; S.ovRoot = ''; }
      else if (kind === 'ind') { S.ovInd = S.ovInd === val ? '' : val; S.ovRoot = ''; }
      else if (kind === 'root') { if (S.ovRoot === val) S.ovRoot = ''; else { S.ovRoot = val; S.ovInd = val.split('|')[0]; } }
      render(false);
    },
    ovMode: function (on) { S.ovMode = on ? 'saring' : ''; if (!on) { S.ovDim = ''; S.ovInd = ''; S.ovRoot = ''; } render(false); },
    ovSel: function (kind, val) {
      if (kind === 'dim') { S.ovDim = val; S.ovInd = ''; S.ovRoot = ''; }
      else if (kind === 'ind') { S.ovInd = val; S.ovRoot = ''; }
      else if (kind === 'root') { S.ovRoot = val; if (val) S.ovInd = val.split('|')[0]; }
      render(false);
    },
    toggleInact: function () { S.inact = !S.inact; S.pg = 1; render(false); },
    download: download,
    downloadList: downloadList,
    demoId: demoId,
    view: function () { return S.view === 'detail' ? 'bpmp-detail' : S.view === 'daftar' ? 'bpmp-daftar' : S.navSide ? 'bpmp-ringkasan-2' : 'bpmp-ringkasan'; },
    toggleNav: function () { try { localStorage.setItem('bpmp-nav-collapsed', navCollapsed() ? '0' : '1'); } catch (e) { /* abaikan */ } render(false); var t = document.querySelector('[data-nav-toggle], .sd-vnav-extra .sd-vnav-row'); if (t) t.focus(); },
    jump: function (k) { jumpKey = k; if (spyFn) spyFn(); var el = document.getElementById('ov-' + k); if (el) { var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; el.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' }); } },
    progVar: function (v) { S.progVar = v; var y = window.scrollY; render(false); window.scrollTo(0, y); },
    layout: function (v) { S.navSide = v === 'menu'; S.view = 'ringkasan'; S.drawer = false; render(true); window.scrollTo(0, 0); }
  };

  /* Pintu masuk dari Kontrol Prototipe: ?tampilan=ringkasan|daftar|detail */
  (function init() {
    var qs = new URLSearchParams(location.search), q = qs.get('tampilan'), ty = qs.get('tahun');
    if (ty && YEARS.indexOf(ty) >= 0) S.year = ty;
    if (qs.get('tab')) { S.tab = qs.get('tab'); if (!q) S.view = 'analisis'; }
    if (q === 'ringkasan-2') S.navSide = true;
    if (q === 'ringkasan') S.navSide = false;
    if (q === 'daftar') S.view = 'daftar';
    else if (q === 'detail') {
      S.id = demoId(); S.view = 'detail';
    }
    if (q || ty) window.history.replaceState(null, '', location.pathname);
    render(false);
  })();
})();
