/* Fungsi bantu komponen Seragam untuk prototipe tanpa build (dipasangkan dengan sd-ui.css).
   Aturan: tombol, pilihan radio, select, dan tabel BARU dibuat lewat fungsi ini, bukan menulis HTML dan kelas sendiri.
   Semua fungsi mengembalikan string HTML. Teks yang dikirim ke fungsi ini sudah harus aman (pakai esc() untuk data pengguna).
   Atribut seperti onclick diterima sebagai string, sama seperti pola di app.js. */
(function () {
  const e = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICONS = {
    'arrow-left': 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    'arrow-right': 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    'arrow-drop-down': 'M7 10l5 5 5-5z',
    info: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
    warning: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
    schedule: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
    'swap-horiz': 'M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z',
    hourglass: 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z',
    'check-circle': 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
    'open-in-new': 'M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
    search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    delete: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    list: 'M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z',
    'arrow-down': 'M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z',
    'chevron-left': 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
    'chevron-right': 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
    folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
    'arrow-up': 'M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z',
    'expand-less': 'M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z',
    'expand-more': 'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    error: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z',
    download: 'M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z',
    sync: 'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z',
    'filter-list': 'M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z',
    dashboard: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
    'auto-awesome': 'M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z',
    'more-vert': 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
    'flag': 'M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z',
    'bar-chart': 'M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z',
    school: 'M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z',
    help: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z',
    group: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    security: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z',
    edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  };

  /** Ikon Seragam (Material, 24px) sebagai SVG dekoratif. */
  function sdIcon(name) {
    return `<svg class="sd-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${ICONS[name]}"/></svg>`;
  }

  /**
   * Button. variant: ultimate (aksi utama) | primary | secondary | quiet | destructive. size: lg | md | sm.
   * Teks: kata kerja, sentence case, maksimal 3 kata, tanpa panah di teks; pakai leadingIcon/trailingIcon.
   * onclick: string JavaScript (pola app.js). attrs: atribut tambahan sudah dalam bentuk string, mis. 'id="x"'.
   */
  function sdBtn(label, o = {}) {
    const { variant = 'ultimate', size = 'md', onclick = '', disabled = false, leadingIcon = '', trailingIcon = '', type = 'button', attrs = '', id = '', className = '', icon = '', fullWidth = false } = o;
    // icon: tombol hanya ikon (label dipakai sebagai aria-label, wajib).
    const cls = `sd-btn sd-btn-${size} sd-btn-${variant}${icon ? ' sd-btn-icon' : ''}${fullWidth ? ' sd-btn-block' : ''}${className ? ' ' + className : ''}`;
    const aria = icon ? ` aria-label="${e(label)}"` : '';
    return `<button type="${type}" class="${cls}"${aria}${id ? ` id="${e(id)}"` : ''}${onclick ? ` onclick="${onclick}"` : ''}${disabled ? ' disabled' : ''}${attrs ? ' ' + attrs : ''}>${icon ? sdIcon(icon) : `${leadingIcon ? sdIcon(leadingIcon) : ''}${e(label)}${trailingIcon ? sdIcon(trailingIcon) : ''}`}</button>`;
  }

  /**
   * Radio dalam FieldGroup (fieldset + legend). Untuk pilihan tunggal dengan kurang dari lima opsi.
   * options: [{ value, label, help }]. onchange: string, boleh memakai this.value. value: nilai terpilih (string atau angka).
   */
  function sdRadioGroup({ legend, name, options, value, onchange = '', disabled = false }) {
    return `<fieldset class="sd-fieldgroup"><legend>${e(legend)}</legend><div class="sd-radio-list">${options
      .map(
        (o) =>
          `<label class="sd-radio"><input type="radio" name="${e(name)}" value="${e(o.value)}"${String(o.value) === String(value) ? ' checked' : ''}${disabled ? ' disabled' : ''}${onchange ? ` onchange="${onchange}"` : ''}><span class="sd-radio-mark" aria-hidden="true"></span><span class="sd-radio-label">${e(o.label)}${o.tag ? ` ${o.tag}` : ''}</span>${o.help ? `<span class="sd-radio-help">${e(o.help)}</span>` : ''}</label>`,
      )
      .join('')}</div></fieldset>`;
  }

  /**
   * Select bawaan peramban dengan gaya Seragam. Label selalu ada; bila kolom tabel sudah menjelaskan, pakai hideLabel (label tetap terbaca pembaca layar).
   * options: [{ value, label }]. onchange: string.
   * size: lg (bawaan, 46px) | md | sm, mengikuti tinggi Button (ekstensi di luar Figma; lihat SERAGAM.md).
   */
  function sdSelect({ label, options, value, onchange = '', id = '', hideLabel = false, optional = false, size = 'lg', disabled = false }) {
    return `<label class="sd-select sd-select-${size}"><span class="${hideLabel ? 'sd-sr-only' : 'sd-field-label'}">${e(label)}${optional ? ' (opsional)' : ''}</span><span class="sd-select-box"><select${id ? ` id="${e(id)}"` : ''}${disabled ? ' disabled' : ''}${onchange ? ` onchange="${onchange}"` : ''}>${options
      .map((o) => `<option value="${e(o.value)}"${String(o.value) === String(value) ? ' selected' : ''}>${e(o.label)}</option>`)
      .join('')}</select>${sdIcon('arrow-drop-down')}</span></label>`;
  }

  /**
   * Table. caption wajib (judul untuk pembaca layar). columns: [{ label, align: 'right' }].
   * rows: array sel (string HTML) untuk baris biasa, atau { full: 'html' } untuk satu sel selebar tabel (mis. isian di bawah baris).
   */
  function sdTable({ caption, columns, rows, className = '' }) {
    const cols = columns.length;
    return `<div class="sd-table-wrap" role="region" aria-label="${e(caption)}" tabindex="0"><table class="sd-table ${className}"><caption class="sd-sr-only">${e(caption)}</caption><thead><tr>${columns
      .map((c) => `<th scope="col"${c.align === 'right' ? ' class="sd-right"' : ''}>${c.eyebrow ? `<span class="sd-th-eyebrow">${e(c.eyebrow)}</span>` : ''}${c.srOnly ? `<span class="sd-sr-only">${e(c.label)}</span>` : c.html || e(c.label)}</th>`)
      .join('')}</tr></thead><tbody>${rows
      .map((r) => {
        const open = !Array.isArray(r) && r.set ? '</tbody><tbody>' : '', close = !Array.isArray(r) && r.end ? '</tbody><tbody>' : '';
        return open + ((r) => {
        if (!Array.isArray(r) && r.group !== undefined) return `<tr class="sd-group-row${r.groupClass ? ' ' + r.groupClass : ''}"${r.groupAttrs ? ' ' + r.groupAttrs : ''}><th scope="colgroup" colspan="${cols}">${r.group}</th></tr>`;
        if (!Array.isArray(r) && r.subhead) return `<tr class="sd-subhead-row">${columns
          .map((c) => `<th scope="col"${c.align === 'right' ? ' class="sd-right"' : ''}>${c.srOnly ? `<span class="sd-sr-only">${e(c.label)}</span>` : e(c.label)}</th>`)
          .join('')}</tr>`;
        if (!Array.isArray(r) && r.full !== undefined) return `<tr${r.attrs ? ' ' + r.attrs : ''}><td class="sd-full" colspan="${cols}">${r.full}</td></tr>`;
        const cells = Array.isArray(r) ? r : r.cells;
        const attrs = Array.isArray(r) ? '' : `${r.selected ? ' class="sd-row-selected"' : ''}${r.attrs ? ' ' + r.attrs : ''}`;
        return `<tr${attrs}>${cells.map((cell, i) => (cell === null ? '' : `<td${(() => { const k = [columns[i]?.align === 'right' ? 'sd-right' : '', cell && typeof cell === 'object' && cell.className ? cell.className : ''].filter(Boolean).join(' '); return k ? ' class="' + k + '"' : ''; })()}${cell && typeof cell === 'object' && cell.rowspan ? ' rowspan="' + cell.rowspan + '"' : ''}>${cell && typeof cell === 'object' ? cell.html : cell}</td>`)).join('')}</tr>`;
        })(r) + close;
      })
      .join('')}</tbody></table></div>`;
  }

  /**
   * Badge pill: satu badge satu status, teks 1–2 kata. tone: green (selesai, berhasil) | amber (perlu perhatian) | red (galat, gagal) | blue (informasi) | gray (netral: draf, belum dimulai).
   * Warna tidak boleh jadi satu-satunya penanda; teksnya harus menyatakan status.
   */
  function sdBadge(label, tone = 'gray', className = '') {
    return `<span class="sd-badge sd-badge-${tone}${className ? ' ' + className : ''}">${e(label)}</span>`;
  }

  /**
   * Banner statis (bukan entry). tone: info (bawaan) | warning | success | critical | neutral. Pesan penting saja, maksimal 3 baris.
   * critical memakai role="alert"; lainnya role="status". Isi children berupa teks sudah aman (HTML hasil esc()).
   */
  function sdBanner({ tone = 'info', title = '', children = '', action = '', onClose = '', className = '', icon: iconOverride = '' }) {
    const icon = iconOverride || { info: 'info', neutral: 'info', warning: 'warning', success: 'check-circle', critical: 'error' }[tone];
    return `<div class="sd-banner sd-banner-${tone}${className ? ' ' + className : ''}" role="${tone === 'critical' ? 'alert' : 'status'}">${icon ? sdIcon(icon) : ''}<div class="sd-banner-body">${title ? `<p class="sd-banner-title">${e(title)}</p>` : ''}${children}${action ? `<div class="sd-banner-actions">${action}</div>` : ''}</div>${onClose ? `<button type="button" class="sd-banner-close" aria-label="Tutup" onclick="${onClose}">${sdIcon('close')}</button>` : ''}</div>`;
  }

  /**
   * Tabs (satu tab aktif, tetap di halaman yang sama). items: [{ value, label, count }]. onselect(value) mengembalikan string JavaScript.
   * Keyboard: panah kiri/kanan berpindah dan mengaktifkan, Home/End; hanya tab aktif yang masuk urutan Tab. Label maksimal 3 kata bila bisa.
   */
  function sdTabs({ label, items, value, onselect, className = '', idPrefix = '', panelId = '' }) {
    return `<div class="sd-tabs ${className}" role="tablist" aria-label="${e(label)}" onkeydown="sdTabsKey(event)">${items
      .map((it) => {
        const on = String(it.value) === String(value);
        return `<button type="button" role="tab" class="sd-tab"${idPrefix ? ` id="${e(idPrefix)}-${e(it.value)}"` : ''}${panelId ? ` aria-controls="${e(panelId)}"` : ''} aria-selected="${on}" tabindex="${on ? 0 : -1}" onclick="${onselect(it.value)}">${e(it.label)}${it.count ? `<span class="sd-tab-count" aria-label="${it.count} dipilih">${it.count}</span>` : ''}</button>`;
      })
      .join('')}</div>`;
  }
  function sdTabsKey(ev) {
    const keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };
    if (!(ev.key in keys)) return;
    const tabs = [...ev.currentTarget.querySelectorAll('[role=tab]')];
    const at = tabs.indexOf(document.activeElement);
    const k = keys[ev.key];
    const to = k === 'first' ? 0 : k === 'last' ? tabs.length - 1 : (at + k + tabs.length) % tabs.length;
    ev.preventDefault();
    tabs[to].click();
    const id = tabs[to].id;
    (id && document.getElementById(id) || document.querySelector('.sd-tabs [role=tab][aria-selected=true]'))?.focus();
  }

  /**
   * Checkbox. Wajib punya label terlihat atau ariaLabel. onchange: string JavaScript, boleh memakai this.checked.
   */
  function sdCheckbox({ label = '', ariaLabel = '', checked = false, onchange = '', id = '', disabled = false, value = '', attrs = '' }) {
    const aria = ariaLabel ? ` aria-label="${e(ariaLabel)}"` : '';
    return `<label class="sd-check"><input type="checkbox"${id ? ` id="${e(id)}"` : ''}${value !== '' ? ` value="${e(value)}"` : ''}${aria}${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${attrs ? ' ' + attrs : ''}${onchange ? ` onchange="${onchange}"` : ''}><span class="sd-check-box" aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M4.5 9.5l3 3 6-6.5"/></svg></span>${label ? `<span class="sd-check-label">${e(label)}</span>` : ''}</label>`;
  }

  /**
   * Kolom isian teks. Label selalu terlihat di atas kolom (atau hideLabel untuk pembaca layar saja), teks bantu helper 12/16, galat error menggantikan helper.
   * trailing: HTML tombol di sisi kanan kolom (mis. sdBtn). oninput/onchange: string JavaScript.
   */
  function sdTextField({ label, id, value = '', placeholder = '', helper = '', error = '', type = 'text', oninput = '', onchange = '', hideLabel = false, trailing = '', attrs = '', optional = false }) {
    const desc = helper || error ? ` aria-describedby="${e(id)}-hint"` : '';
    return `<div class="sd-field"><label class="sd-field-label${hideLabel ? ' sd-sr-only' : ''}" for="${e(id)}">${e(label)}${optional ? ' (opsional)' : ''}</label><div class="sd-field-row"><input class="sd-input" id="${e(id)}" type="${type}" value="${e(value)}"${placeholder ? ` placeholder="${e(placeholder)}"` : ''}${error ? ' aria-invalid="true"' : ''}${desc}${oninput ? ` oninput="${oninput}"` : ''}${onchange ? ` onchange="${onchange}"` : ''}${attrs ? ' ' + attrs : ''}>${trailing}</div>${helper || error ? `<span class="sd-field-hint${error ? ' sd-field-error' : ''}" id="${e(id)}-hint">${e(error || helper)}</span>` : ''}</div>`;
  }

  /** Area teks. Label di atas, helper 12/16 di bawah label bila ada, tinggi awal sekitar 3 baris, bisa diubah tinggi (vertikal). */
  function sdTextArea({ label, id, value = '', placeholder = '', helper = '', error = '', oninput = '', optional = false, rows = 3, hideLabel = false }) {
    const desc = helper || error ? ` aria-describedby="${e(id)}-hint"` : '';
    return `<div class="sd-field"><label class="sd-field-label${hideLabel ? ' sd-sr-only' : ''}" for="${e(id)}">${e(label)}${optional ? ' (opsional)' : ''}</label>${helper && !error && !hideLabel ? `<span class="sd-field-hint" id="${e(id)}-hint">${e(helper)}</span>` : ''}<textarea class="sd-textarea" id="${e(id)}" rows="${rows}"${placeholder ? ` placeholder="${e(placeholder)}"` : ''}${error ? ' aria-invalid="true"' : ''}${desc}${oninput ? ` oninput="${oninput}"` : ''}>${e(value)}</textarea>${error ? `<span class="sd-field-hint sd-field-error" id="${e(id)}-hint">${e(error)}</span>` : ''}</div>`;
  }

  /**
   * Accordion (satu <details>). title: HTML judul (boleh berisi badge dan ringkasan, tanpa tombol). body: HTML isi.
   * action: HTML tombol opsional di kanan judul, sebelum panah; klik padanya tidak membuka/menutup accordion.
   * onuser: string JavaScript yang dijalankan saat pengguna mengklik judul (untuk menyimpan pilihan buka/tutup); this = elemen <details>.
   */
  function sdAccordion({ id = '', title, body, open = false, onuser = '', className = '', action = '' }) {
    return `<details class="sd-accordion ${className}" data-id="${e(id)}"${open ? ' open' : ''}><summary class="sd-accordion-head"${onuser ? ` onclick="${onuser.replace(/this/g, 'this.parentElement')}"` : ''}><span class="sd-accordion-title">${title}</span>${action ? `<span class="sd-accordion-action" onclick="event.preventDefault();event.stopPropagation()">${action}</span>` : ''}${sdIcon('expand-more')}</summary><div class="sd-accordion-body">${body}</div></details>`;
  }

  /** Bilah kemajuan. value 0 sampai 100; label dibaca pembaca layar (teks yang terlihat sebaiknya ada di dekatnya). inverse untuk latar gelap. */
  function sdProgress({ value, label, inverse = false }) {
    const v = Math.max(0, Math.min(100, Math.round(value)));
    return `<div class="sd-progress${inverse ? ' sd-progress-inverse' : ''}${v >= 100 ? ' is-full' : ''}" role="progressbar" aria-label="${e(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><span style="width:${v}%"></span></div>`;
  }

  /**
   * Tombol baris: tombol tanpa gaya tombol Seragam, isinya markup bebas (daftar pilihan, hasil pencarian).
   * Gaya dipasang lewat className oleh pemanggil. children sudah berupa HTML aman.
   */
  function sdRowBtn({ children = '', className = '', id = '', onclick = '', attrs = '' }) {
    return `<button type="button"${className ? ` class="${className}"` : ''}${id ? ` id="${e(id)}"` : ''}${attrs ? ' ' + attrs : ''}${onclick ? ` onclick="${onclick}"` : ''}>${children}</button>`;
  }

  /** Chip pilihan (aria-pressed). count opsional ditampilkan di kanan label; leading berupa markup ikon. */
  function sdChip({ label, pressed = false, onclick = '', className = '', attrs = '', ariaLabel = '', leading = '', count = null }) {
    return `<button type="button" class="step1-chip ${className}" ${attrs} aria-pressed="${pressed}"${ariaLabel ? ` aria-label="${e(ariaLabel)}"` : ''} onclick="${onclick}">${leading}${e(label)}${count === null ? '' : `<span class="step1-chip-count">${count}</span>`}</button>`;
  }

  /** Kartu angka yang bisa ditekan. pressed undefined berarti tombol biasa; true atau false berarti pilihan saring. */
  function sdStatTile({ value, badge = '', pressed, onclick = '', ariaLabel = '' }) {
    return `<button type="button" class="bn-stat bn-stat-btn"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}${ariaLabel ? ` aria-label="${e(ariaLabel)}"` : ''} onclick="${onclick}"><b>${value}</b><span>${badge}</span></button>`;
  }

  /** Item navigasi utama. active menandai halaman aktif; current menambah aria-current. */
  function sdNavItem({ label, active = false, current = active, onclick = '', ariaLabel = '' }) {
    return `<button type="button" class="${active ? 'active' : ''}"${current ? ' aria-current="page"' : ''}${ariaLabel ? ` aria-label="${e(ariaLabel)}"` : ''} onclick="${onclick}">${e(label)}</button>`;
  }

  /**
   * Switch Seragam (50x28, handle putih 24px). Untuk pengaturan on/off yang langsung berlaku.
   * label menyebut hal yang diatur, bukan keadaannya. onchange: string JavaScript, mis. 'X.set(this.checked)'.
   */
  function sdSwitch({ label, checked = false, onchange = '', id = '', disabled = false }) {
    return `<label class="sd-switch${disabled ? ' is-disabled' : ''}"><span class="sd-switch-box"><input type="checkbox" role="switch"${id ? ` id="${e(id)}"` : ''}${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${onchange ? ` onchange="${onchange}"` : ''}><span class="sd-switch-base"></span><span class="sd-switch-handle"></span></span><span class="sd-switch-label">${e(label)}</span></label>`;
  }

  /**
   * Vertical Navigation Seragam (menu samping, maksimal dua tingkat). Item: { key, label, icon, onclick, children?: [{ key, label, onclick }] }.
   * Item dengan children membuka accordion; induk dari item aktif terbuka otomatis. additional = menu generik di dasar (Bantuan, Pengaturan).
   * tone: 'light' (putih) atau 'dark' (Surface/Dark Blue). slot: HTML bebas di bawah menu, dipisah garis (ekstensi di luar Figma; dipakai untuk saringan).
   */
  function sdVNav({ label = 'Navigasi samping', items, additional = [], active = '', tone = 'dark', slot = '' }) {
    const leaf = (it, icon) => {
      const on = it.key === active;
      return `<button type="button" class="sd-vnav-row${on ? ' is-active' : ''}" title="${e(it.label)}"${on ? ' aria-current="page"' : ''} onclick="${it.onclick || ''}">${icon ? sdIcon(icon) : ''}<span>${e(it.label)}</span></button>`;
    };
    const list = (arr) => arr.map((it, i) => {
      /* Ekstensi: `sub` = tautan lompat dalam halaman di bawah item yang tetap berpindah halaman (tanpa accordion). */
      if (!it.children && it.sub) return `<li>${leaf(it, it.icon)}<ul class="sd-vnav-sub sd-vnav-jump">${it.sub.map((c) => `<li><button type="button" class="sd-vnav-row" data-jump="${e(c.key)}" onclick="${c.onclick || ''}">${e(c.label)}</button></li>`).join('')}</ul></li>`;
      if (!it.children) return `<li>${leaf(it, it.icon)}</li>`;
      const open = it.children.some((c) => c.key === active), id = `sd-vnav-${it.key}`;
      return `<li><button type="button" class="sd-vnav-row" aria-expanded="${open}" aria-controls="${id}" onclick="sdVNavToggle(this)">${it.icon ? sdIcon(it.icon) : ''}<span>${e(it.label)}</span><span class="sd-vnav-chev">${sdIcon(open ? 'expand-less' : 'expand-more')}</span></button>` +
        `<ul class="sd-vnav-sub" id="${id}"${open ? '' : ' hidden'}>${it.children.map((c) => `<li>${leaf(c)}</li>`).join('')}</ul></li>`;
    }).join('');
    return `<nav class="sd-vnav sd-vnav-${tone}" aria-label="${e(label)}"><ul class="sd-vnav-list">${list(items)}</ul>` +
      (slot ? `<div class="sd-vnav-slot">${slot}</div>` : '') +
      (additional.length ? `<ul class="sd-vnav-list sd-vnav-extra" aria-label="Menu tambahan">${list(additional)}</ul>` : '') + '</nav>';
  }
  function sdVNavToggle(btn) {
    const open = btn.getAttribute('aria-expanded') !== 'true', panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', open); if (panel) panel.hidden = !open;
    const chev = btn.querySelector('.sd-vnav-chev'); if (chev) chev.innerHTML = sdIcon(open ? 'expand-less' : 'expand-more');
  }

  Object.assign(window, { sdRowBtn, sdSwitch, sdVNav, sdVNavToggle, sdStatTile, sdChip, sdNavItem, sdIcon, sdBtn, sdRadioGroup, sdSelect, sdTable, sdBadge, sdBanner, sdTabs, sdTabsKey, sdCheckbox, sdTextField, sdTextArea, sdAccordion, sdProgress });
})();
