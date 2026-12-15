/* =====================================================================
   SSMJA — Mesin tampilan website.
   File ini TIDAK perlu diedit untuk perubahan konten sehari-hari.
   Edit konten di folder /data.
   ===================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     0. Data konten (dibaca dari folder /content, diedit lewat /admin)
  ------------------------------------------------------------------ */
  var FILES = ["situs", "beranda", "tentang", "faq", "layanan", "produk", "artikel", "iklan", "testimoni", "kebijakan"];
  var MENU = [
    { label: "Beranda", url: "index.html" },
    { label: "Tentang", url: "tentang.html" },
    { label: "Layanan", url: "layanan.html" },
    { label: "eBook", url: "produk.html" },
    { label: "Pasang Iklan", url: "iklan.html" },
    { label: "Artikel", url: "artikel.html" },
    { label: "Kontak", url: "kontak.html" }
  ];
  var D, S, LAYANAN, PRODUK, ARTIKEL, TESTIMONI, PORTOFOLIO, PAKET, SLOTS, ADS;
  var TODAY = localDate(new Date());

  function loadData() {
    var v = "?v=" + Date.now(); // selalu ambil versi terbaru setelah diedit
    return Promise.all(FILES.map(function (f) {
      return fetch("content/" + f + ".json" + v, { cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("content/" + f + ".json tidak ditemukan");
        return r.json().catch(function () { throw new Error("content/" + f + ".json berisi kesalahan format"); });
      });
    })).then(function (all) {
      D = {}; FILES.forEach(function (f, i) { D[f] = all[i] || {}; });
      var X = D.situs || {};
      S = Object.assign({}, X.identitas, X.kontak, X.pembayaran, X.integrasi, { pesanWA: X.pesanWA });
      S.menu = MENU;
      S.rekening = S.rekening || [];
      S.nilaiInti = S.nilaiInti || [];
      S.pesanWA = S.pesanWA || {};
      S.sosmed = S.sosmed || {};
      S.beranda = D.beranda;
      S.tentangTokoh = D.tentang.tokoh || {};
      S.tentangPerusahaan = D.tentang.perusahaan || {};
      S.faq = D.faq.faq || [];
      LAYANAN = (D.layanan.layanan || []).filter(function (x) { return x.tampil !== false; });
      PRODUK = (D.produk.produk || []).filter(function (x) { return x.tampil !== false; });
      ARTIKEL = (D.artikel.artikel || []).filter(function (x) { return x.tampil !== false && (!x.tanggal || String(x.tanggal).slice(0, 10) <= TODAY); })
        .sort(function (a, b) { return String(b.tanggal || "").localeCompare(String(a.tanggal || "")); });
      TESTIMONI = (D.testimoni.testimoni || []).filter(function (x) { return x.tampil !== false && x.izin === true; });
      PORTOFOLIO = (D.testimoni.portofolio || []).filter(function (x) { return x.tampil !== false; });
      PAKET = D.iklan.paket || [];
      SLOTS = D.iklan.slot || [];
      ADS = D.iklan.tayang || [];
    });
  }
  function showDataError(msg) {
    var box = document.createElement("div");
    box.className = "data-error";
    box.innerHTML = "<b>Website tidak dapat memuat konten.</b><br>" + esc(msg) +
      (location.protocol === "file:" ? "<br>Website ini harus dibuka lewat server (Netlify atau Live Server), bukan dengan klik dua kali file HTML." : "");
    document.body.prepend(box);
  }

  /* ------------------------------------------------------------------
     1. Utilitas
  ------------------------------------------------------------------ */
  function localDate(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isPh(s) { return typeof s === "string" && /^\s*\[ISI/i.test(s); }
  function markPh(html) { return html.replace(/\[ISI[^\]]*\]/g, function (m) { return '<span class="ph-mark">' + m + "</span>"; }); }
  // Teks biasa; placeholder [ISI ...] diberi tanda kuning
  function t(s) { return markPh(esc(s)); }
  // Teks berformat (markdown) dari dashboard admin
  function rich(s) { return markdown(s); }

  /* Konversi markdown sederhana -> HTML (judul, daftar, kutipan, tebal, miring, tautan, gambar) */
  function inlineMd(s) {
    return markPh(esc(s)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, txt, url) {
        var ext = /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : "";
        return /^(https?:|mailto:|\/|#|[\w-]+\.html)/.test(url) ? '<a href="' + url + '"' + ext + ">" + txt + "</a>" : m;
      })
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>")
      .replace(/(^|\s)_([^_\n]+)_/g, "$1<i>$2</i>"));
  }
  function markdown(src) {
    var lines = String(src == null ? "" : src).replace(/\r/g, "").split("\n");
    var out = [], para = [], list = null, listTag = "";
    function flushP() { if (para.length) { out.push("<p>" + para.map(inlineMd).join("<br>") + "</p>"); para = []; } }
    function flushL() { if (list) { out.push("<" + listTag + ">" + list.join("") + "</" + listTag + ">"); list = null; } }
    lines.forEach(function (l) {
      var m;
      if (!l.trim()) { flushP(); flushL(); return; }
      if ((m = l.match(/^\s*[-*+]\s+(.*)/)) || (m = l.match(/^\s*\d+[.)]\s+(.*)/))) {
        flushP();
        var tag = /^\s*\d/.test(l) ? "ol" : "ul";
        if (list && listTag !== tag) flushL();
        listTag = tag; (list = list || []).push("<li>" + inlineMd(m[1]) + "</li>"); return;
      }
      flushL();
      if ((m = l.match(/^(#{1,4})\s+(.*)/))) { flushP(); var h = Math.min(4, Math.max(2, m[1].length)); out.push("<h" + h + ">" + inlineMd(m[2]) + "</h" + h + ">"); return; }
      if ((m = l.match(/^>\s?(.*)/))) { flushP(); out.push("<blockquote>" + inlineMd(m[1]) + "</blockquote>"); return; }
      para.push(l);
    });
    flushP(); flushL();
    return out.join("");
  }
  function mdInline(s) { var h = markdown(s); return h.replace(/^<p>([\s\S]*)<\/p>$/, "$1"); }
  function rupiah(n) { return "Rp" + Number(n || 0).toLocaleString("id-ID"); }
  function param(k) { return new URLSearchParams(location.search).get(k); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function waLink(text) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text || ""); }
  function fmtDate(s) {
    if (!s) return "";
    var p = s.split("-");
    var bln = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return Number(p[2] || 1) + " " + bln[Number(p[1]) - 1] + " " + p[0];
  }
  // Pembayaran otomatis Mayar: aktif jika produk punya link Mayar dan fitur tidak dimatikan
  function mayarUrl(p) {
    var u = p && String(p.mayarLink || "").trim();
    return S.mayarAktif !== false && /^https:\/\//i.test(u) ? u : "";
  }
  // eBook gratis: harga 0 dan ada file PDF -> tombol "Unduh Gratis", tanpa checkout
  function isFree(p) { return !!(p && p.preview) && priceOf(p) === 0; }
  function canManual(p) { return !isFree(p) && (!mayarUrl(p) || S.transferManualCadangan === true); }
  function priceOf(p) { return p.hargaPromo != null && p.hargaPromo !== "" ? Number(p.hargaPromo) : Number(p.harga); }
  function track(name, params) { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); }
  function setMeta(title, desc) {
    document.title = title + " | " + S.singkatan;
    if (desc) { var m = $('meta[name="description"]'); if (m) m.setAttribute("content", desc); }
  }
  function toast(html) {
    var el = $(".toast");
    if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
    el.innerHTML = html;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("show"); }, 3500);
  }
  function copyText(text, btn) {
    var done = function () { if (btn) { var o = btn.textContent; btn.textContent = "Tersalin ✓"; btn.classList.add("ok"); setTimeout(function () { btn.textContent = o; btn.classList.remove("ok"); }, 1800); } };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done);
    else { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done(); }
  }

  /* ------------------------------------------------------------------
     2. Ikon (SVG)
  ------------------------------------------------------------------ */
  var P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v8h14v-8M10 21v-5h4v5"/>',
    growth: '<path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    brand: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89L17 22l-5-3-5 3 1.52-9.11"/>',
    mentor: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    person: '<circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/><path d="M12 14v3"/>',
    strategy: '<circle cx="12" cy="12" r="10"/><path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
    handshake: '<path d="M11 17l2 2a1 1 0 1 0 3-3"/><path d="M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="M21 3l1 11h-2M3 3L2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15v2M11 11v6M15 7v10M19 4v13"/>',
    tools: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    megaphone: '<path d="M3 11l18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    youtube: '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><path d="M9.75 15.02l5.75-3.27-5.75-3.27v6.54z"/>',
    tiktok: '<path d="M9 12a4 4 0 1 0 4 4V2c.5 2.5 2.5 4.5 5 5"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>'
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" ' + P + ' aria-hidden="true">' + (ICON[name] || ICON.target) + "</svg>"; }
  var WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>';

  /* ------------------------------------------------------------------
     3. Keranjang (disimpan di browser pengunjung)
  ------------------------------------------------------------------ */
  var CART_KEY = "ssmja_keranjang";
  function getCart() {
    try { var c = JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { c = []; }
    return c.filter(function (id) { return PRODUK.some(function (p) { return p.id === id && canManual(p); }); });
  }
  function saveCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartCount(); }
  function addToCart(id, silent) {
    var c = getCart();
    if (c.indexOf(id) === -1) c.push(id);
    saveCart(c);
    if (!silent) toast("eBook ditambahkan ke keranjang. <a href=\"checkout.html\">Checkout →</a>");
    track("add_to_cart", { item_id: id });
  }
  function removeFromCart(id) { saveCart(getCart().filter(function (x) { return x !== id; })); }
  function updateCartCount() {
    var n = getCart().length;
    $all(".cart-count").forEach(function (el) { el.textContent = n; el.classList.toggle("hidden", n === 0); });
  }

  /* ------------------------------------------------------------------
     4. Header, footer, tombol WA
  ------------------------------------------------------------------ */
  function waIntent() { return document.body.getAttribute("data-wa") || "umum"; }

  function renderHeader() {
    var el = $("#site-header");
    if (!el) return;
    var here = location.pathname.split("/").pop() || "index.html";
    var nav = S.menu.map(function (m) {
      return '<a href="' + esc(m.url) + '"' + (m.url === here ? ' class="active"' : "") + ">" + esc(m.label) + "</a>";
    }).join("");
    el.className = "site-header";
    el.innerHTML =
      '<div class="wrap header-inner">' +
        '<a class="brand" href="index.html" aria-label="Beranda ' + esc(S.namaBrand) + '"><img src="' + esc(S.logo) + '" alt="Logo ' + esc(S.singkatan) + '" width="123" height="44">' +
          '<span class="brand-text"><b>SALAM SUKSESMULIA</b><span>JAYA ABADI</span></span></a>' +
        '<nav class="nav" id="nav">' + nav + "</nav>" +
        '<div class="header-actions">' +
          '<a class="cart-btn" href="checkout.html" aria-label="Keranjang">' + icon("cart") + '<span class="cart-count hidden">0</span></a>' +
          '<a class="btn btn-gold btn-sm btn-cta" target="_blank" rel="noopener" href="' + waLink(S.pesanWA[waIntent()] || S.pesanWA.umum) + '">Konsultasi Sekarang</a>' +
          '<button class="menu-toggle" aria-label="Buka menu" aria-expanded="false">' + icon("menu") + "</button>" +
        "</div>" +
      "</div>";
    var btn = $(".menu-toggle", el), navEl = $("#nav", el);
    btn.addEventListener("click", function () {
      var open = navEl.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.innerHTML = icon(open ? "close" : "menu");
    });
    updateCartCount();
  }

  function renderFooter() {
    var el = $("#site-footer");
    if (!el) return;
    var soc = Object.keys(S.sosmed || {}).filter(function (k) { return S.sosmed[k]; }).map(function (k) {
      return '<a href="' + esc(S.sosmed[k]) + '" target="_blank" rel="noopener" aria-label="' + k + '">' + icon(k) + "</a>";
    }).join("");
    el.className = "site-footer";
    el.innerHTML =
      '<div class="wrap">' +
        '<div class="footer-grid">' +
          "<div>" +
            '<img class="footer-logo" src="' + esc(S.logoBesar) + '" alt="' + esc(S.namaBrand) + '" loading="lazy">' +
            '<p class="accent" style="color:#E8CC7E">' + esc(S.slogan) + "</p>" +
            (soc ? '<div class="socials">' + soc + "</div>" : "") +
          "</div>" +
          "<div><h4>Jelajahi</h4><ul>" + S.menu.map(function (m) { return '<li><a href="' + esc(m.url) + '">' + esc(m.label) + "</a></li>"; }).join("") + "</ul></div>" +
          "<div><h4>Informasi</h4><ul>" +
            '<li><a href="kebijakan.html#privasi">Kebijakan Privasi</a></li>' +
            '<li><a href="kebijakan.html#syarat">Syarat & Ketentuan</a></li>' +
            '<li><a href="kebijakan.html#refund">Kebijakan Refund</a></li>' +
            '<li><a href="kebijakan.html#iklan">Kebijakan Iklan</a></li>' +
            '<li><a href="kebijakan.html#produk-digital">Penggunaan Produk Digital</a></li>' +
            '<li><a href="kontak.html#faq">FAQ</a></li>' +
          "</ul></div>" +
          "<div><h4>Hubungi Kami</h4><ul>" +
            '<li><a target="_blank" rel="noopener" href="' + waLink(S.pesanWA.umum) + '">WhatsApp: ' + esc(S.whatsappTampil) + "</a></li>" +
            "<li>Email: " + (isPh(S.email) ? t(S.email) : '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>") + "</li>" +
            (S.alamat ? "<li>" + t(S.alamat) + "</li>" : "") +
            "<li>" + esc(S.jamOperasional) + "</li>" +
          "</ul></div>" +
        "</div>" +
        '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + " " + esc(S.namaBrand) + ". Seluruh hak cipta dilindungi.</span><span>" + esc(S.nilaiInti.join(" • ")) + "</span></div>" +
      "</div>";

    var wa = document.createElement("a");
    wa.className = "wa-float";
    wa.href = waLink(S.pesanWA[waIntent()] || S.pesanWA.umum);
    wa.target = "_blank"; wa.rel = "noopener";
    wa.setAttribute("aria-label", "Chat WhatsApp");
    wa.innerHTML = WA_SVG;
    document.body.appendChild(wa);
  }

  /* ------------------------------------------------------------------
     5. Iklan
  ------------------------------------------------------------------ */
  function activeAds(slot) {
    return ADS.filter(function (a) {
      return a && a.slot === slot && (!a.mulai || String(a.mulai).slice(0, 10) <= TODAY) && (!a.selesai || String(a.selesai).slice(0, 10) >= TODAY) && a.tampil !== false;
    });
  }
  function injectHTML(container, html) {
    // Menjalankan <script> dari kode AdSense/HTML yang ditempel
    container.innerHTML = html;
    $all("script", container).forEach(function (old) {
      var s = document.createElement("script");
      Array.prototype.forEach.call(old.attributes, function (a) { s.setAttribute(a.name, a.value); });
      s.text = old.text;
      old.replaceWith(s);
    });
  }
  function renderAdSlot(el) {
    var slot = el.getAttribute("data-ad");
    var list = activeAds(slot);
    el.classList.add("ad", "ad-" + slot);
    if (!list.length) {
      el.innerHTML = '<span class="ad-label">Ruang Iklan</span><a class="ad-placeholder" href="iklan.html">' +
        icon("megaphone").replace("<svg", '<svg width="22" height="22"') + "<span><b>Ruang iklan tersedia.</b> Promosikan usaha Anda di sini →</span></a>";
      return;
    }
    var ad = list[Math.floor(Math.random() * list.length)];
    var label = '<span class="ad-label">' + (slot === "artikel" ? "Sponsored" : "Iklan") + "</span>";
    if (ad.kodeHTML) {
      el.innerHTML = label + "<div></div>";
      injectHTML(el.lastChild, ad.kodeHTML);
    } else {
      el.innerHTML = label + '<a class="ad-link" href="' + esc(ad.url || "#") + '" target="_blank" rel="sponsored noopener"><img src="' + esc(ad.gambar) + '" alt="' + esc(ad.judul || "Iklan") + '" loading="lazy"></a>';
      $("a", el).addEventListener("click", function () { track("ad_click", { ad_name: ad.judul, ad_slot: slot }); });
    }
    track("ad_impression", { ad_name: ad.judul, ad_slot: slot, non_interaction: true });
  }
  function renderAds(root) { $all("[data-ad]", root).forEach(renderAdSlot); }

  /* ------------------------------------------------------------------
     6. Komponen
  ------------------------------------------------------------------ */
  function bookCover(p, big) {
    if (p.cover) return '<div class="book' + (big ? " book-lg" : "") + '"><img src="' + esc(p.cover) + '" alt="Sampul ' + esc(p.judul) + '" loading="lazy"></div>';
    var title = p.judul.replace(/^\[CONTOH\]\s*/, "");
    return '<div class="book book-auto' + (big ? " book-lg" : "") + '" role="img" aria-label="Sampul ' + esc(title) + '">' +
      '<div><div class="bc">' + esc(p.kategori) + '</div><div class="bar"></div><div class="bt">' + esc(title) + "</div></div>" +
      '<div class="ba">' + esc(p.penulis || S.namaTokoh) + "</div></div>";
  }
  function priceHTML(p) {
    if (isFree(p)) return '<div class="price"><span class="now">Gratis</span></div>';
    var now = priceOf(p), promo = p.hargaPromo != null && p.hargaPromo !== "" && Number(p.hargaPromo) < Number(p.harga);
    return '<div class="price"><span class="now">' + rupiah(now) + "</span>" +
      (promo ? '<span class="old">' + rupiah(p.harga) + '</span><span class="off">-' + Math.round((1 - now / p.harga) * 100) + "%</span>" : "") + "</div>";
  }
  function productCard(p) {
    return '<article class="card product-card">' +
      '<a class="cover-wrap" href="produk.html?id=' + encodeURIComponent(p.id) + '">' + bookCover(p) + "</a>" +
      '<div class="body">' +
        (p.contoh ? '<span class="badge-contoh">Contoh — ganti sebelum live</span>' : "") +
        '<div class="cat-tag">' + esc(p.kategori) + "</div>" +
        '<h3><a href="produk.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.judul) + "</a></h3>" +
        '<p class="desc">' + esc(p.ringkas) + "</p>" + priceHTML(p) +
        '<div class="btns">' + (isFree(p)
          ? '<a class="btn btn-gold btn-sm" href="' + esc(p.preview) + '" target="_blank" rel="noopener" data-free="' + esc(p.id) + '">' + icon("download") + ' Unduh Gratis</a>'
          : mayarUrl(p)
          ? '<a class="btn btn-gold btn-sm" href="' + esc(mayarUrl(p)) + '" data-mayar="' + esc(p.id) + '">Beli Sekarang</a>'
          : '<button class="btn btn-gold btn-sm" data-buy="' + esc(p.id) + '">Beli Sekarang</button>' +
            '<button class="btn btn-outline-dark btn-sm" data-add="' + esc(p.id) + '" aria-label="Tambah ke keranjang">' + icon("cart") + "</button>") + "</div>" +
      "</div></article>";
  }
  function serviceCard(s) {
    return '<article class="card service-card">' +
      '<div class="icon-box">' + icon(s.ikon) + "</div>" +
      "<h3>" + esc(s.judul) + "</h3><p>" + esc(s.ringkas) + "</p>" +
      '<div class="actions"><a class="link-arrow" href="layanan.html?id=' + encodeURIComponent(s.id) + '">Detail layanan →</a>' +
      '<a class="link-arrow" target="_blank" rel="noopener" href="' + waLink("Halo SSMJA, saya ingin bertanya tentang layanan " + s.judul + ".") + '">Tanya via WA</a></div>' +
      "</article>";
  }
  function postCard(a) {
    return '<article class="card post-card">' +
      '<a class="thumb" href="artikel.html?id=' + encodeURIComponent(a.id) + '">' +
        (a.gambar ? '<img src="' + esc(a.gambar) + '" alt="" loading="lazy">' : '<span class="ph">' + esc(a.kategori) + "</span>") + "</a>" +
      '<div class="body">' +
        '<div class="post-meta"><span>' + esc(a.kategori) + "</span><span>" + fmtDate(a.tanggal) + "</span>" + (a.sponsored ? '<span class="sponsored-label">Sponsored</span>' : "") + "</div>" +
        '<h3><a href="artikel.html?id=' + encodeURIComponent(a.id) + '">' + esc(a.judul) + "</a></h3>" +
        '<p class="muted" style="flex:1">' + esc(a.ringkas) + "</p>" +
        '<a class="link-arrow" href="artikel.html?id=' + encodeURIComponent(a.id) + '">Baca selengkapnya →</a>' +
      "</div></article>";
  }
  function testiCard(x) {
    var r = Math.max(0, Math.min(5, Number(x.rating) || 0));
    return '<article class="card testi">' + (r ? '<div class="stars">' + "★★★★★".slice(0, r) + "</div>" : "") +
      "<blockquote>“" + esc(x.isi) + "”</blockquote>" +
      '<div class="who"><b>' + esc(x.nama) + "</b><span>" + esc([x.usaha, x.layanan].filter(Boolean).join(" • ")) + "</span></div></article>";
  }
  function sectionHead(eyebrow, title, sub) {
    return '<div class="section-head"><span class="eyebrow">' + esc(eyebrow) + "</span><h2>" + title + "</h2>" +
      (sub ? '<p class="muted">' + sub + "</p>" : "") + '<div class="divider"></div></div>';
  }
  function pageHero(crumb, title, sub) {
    return '<section class="bg-navy page-hero"><div class="wrap">' +
      '<div class="breadcrumb"><a href="index.html">Beranda</a> / ' + crumb + "</div>" +
      "<h1>" + title + "</h1>" + (sub ? "<p>" + sub + "</p>" : "") + "</div></section>";
  }
  function ctaBand() {
    return '<section class="bg-navy cta-band"><div class="wrap">' +
      '<h2 class="gold-text">' + esc(S.beranda.ajakanPenutup) + "</h2>" +
      '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink(S.pesanWA.konsultasi) + '">' + WA_SVG + " WhatsApp " + esc(S.whatsappTampil) + "</a>" +
      "</div></section>";
  }

  function bindProductButtons(root) {
    $all("[data-add]", root).forEach(function (b) { b.addEventListener("click", function () { addToCart(b.getAttribute("data-add")); }); });
    $all("[data-buy]", root).forEach(function (b) { b.addEventListener("click", function () { addToCart(b.getAttribute("data-buy"), true); location.href = "checkout.html"; }); });
    $all("[data-free]", root).forEach(function (a) {
      a.addEventListener("click", function () { track("free_download", { item_id: a.getAttribute("data-free") }); });
    });
    $all("[data-mayar]", root).forEach(function (a) {
      a.addEventListener("click", function () {
        var p = PRODUK.filter(function (x) { return x.id === a.getAttribute("data-mayar"); })[0];
        track("begin_checkout", { item_id: a.getAttribute("data-mayar"), payment_type: "mayar", value: p ? priceOf(p) : 0, currency: "IDR" });
      });
    });
  }

  /* Formulir yang dikirim sebagai pesan WhatsApp.
     <form data-wa-form="Judul Pesan"> dengan field ber-atribut data-label */
  function bindWaForms(root) {
    $all("form[data-wa-form]", root).forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var ok = true;
        $all("[required]", f).forEach(function (inp) {
          var bad = inp.type === "checkbox" ? !inp.checked : !inp.value.trim();
          inp.classList.toggle("field-error", bad);
          if (bad) ok = false;
        });
        if (!ok) { toast("Mohon lengkapi kolom yang wajib diisi."); return; }
        var lines = ["*" + f.getAttribute("data-wa-form") + "*", ""];
        $all("[data-label]", f).forEach(function (inp) {
          var v = inp.value.trim();
          if (v) lines.push(inp.getAttribute("data-label") + ": " + v);
        });
        lines.push("", "(Dikirim dari website " + S.domain + ")");
        track("generate_lead", { form: f.getAttribute("data-wa-form") });
        window.open(waLink(lines.join("\n")), "_blank", "noopener");
      });
    });
  }

  /* ------------------------------------------------------------------
     7. Halaman
  ------------------------------------------------------------------ */
  var PAGES = {};

  /* ---- Beranda ---- */
  PAGES.home = function (app) {
    var B = S.beranda;
    var unggulanL = LAYANAN.filter(function (s) { return s.unggulan; });
    var unggulanP = PRODUK.filter(function (p) { return p.unggulan; }).slice(0, 3);
    var mitra = activeAds("mitra");
    var html =
      '<section class="bg-navy hero"><div class="wrap hero-grid">' +
        '<div class="hero-photo"><img src="' + esc(S.fotoTokoh) + '" alt="' + esc(S.namaTokoh) + '" width="440" height="440">' +
          '<div class="name-tag"><b>' + esc(S.namaTokoh.toUpperCase()) + "</b><span>Founder " + esc(S.singkatan) + "</span></div></div>" +
        "<div>" +
          '<span class="badge-gold">★ ' + esc(B.lencana) + "</span>" +
          "<h1>" + esc(B.judul) + "</h1>" +
          '<p class="lead">' + esc(B.subjudul) + "</p>" +
          '<div class="values">' + S.nilaiInti.map(function (v) { return "<span>" + esc(v) + "</span>"; }).join("") + "</div>" +
          '<div class="hero-ctas"><a class="btn btn-gold" target="_blank" rel="noopener" href="' + waLink(S.pesanWA.konsultasi) + '">' + WA_SVG + " " + esc(B.tombolUtama) + "</a>" +
          '<a class="btn btn-outline" href="produk.html">' + icon("book") + " " + esc(B.tombolKedua) + "</a></div>" +
        "</div>" +
      "</div></section>" +

      '<div class="section-sm"><div class="wrap"><div data-ad="leaderboard"></div></div></div>' +

      '<section class="section" style="padding-top:24px"><div class="wrap split">' +
        '<div><img src="' + esc(S.logoBesar) + '" alt="' + esc(S.namaBrand) + '" style="border-radius:18px;box-shadow:var(--shadow-lg)" loading="lazy"></div>' +
        "<div>" +
          '<span class="eyebrow">Tentang Kami</span>' +
          "<h2>" + esc(S.namaTokoh) + ' &amp; <span class="gold-text">' + esc(S.singkatan) + "</span></h2>" +
          "<p>" + t(S.tentangTokoh.ringkas) + "</p>" +
          '<p class="muted">' + t(S.tentangPerusahaan.ringkas) + "</p>" +
          '<p class="accent" style="font-size:1.15rem;color:var(--navy)">“' + esc(S.slogan) + "”</p>" +
          '<a class="btn btn-navy" href="tentang.html">Profil Lengkap →</a>' +
        "</div>" +
      "</div></section>" +

      '<section class="section bg-ivory"><div class="wrap">' +
        sectionHead("Layanan Profesional", "Bidang Layanan Konsultasi", "Pendampingan menyeluruh untuk pelaku usaha dan profesional.") +
        '<div class="grid grid-3">' + unggulanL.map(serviceCard).join("") + "</div>" +
        '<p class="center" style="margin-top:32px"><a class="btn btn-outline-dark" href="layanan.html">Lihat Semua Layanan</a></p>' +
      "</div></section>" +

      '<section class="section"><div class="wrap split">' +
        '<div><span class="eyebrow">Cocok Untuk</span><h2>Siapa yang Kami Dampingi?</h2>' +
          '<ul class="checklist">' + B.cocokUntuk.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" +
        '<div class="grid grid-2">' + B.keunggulan.map(function (k) {
          return '<div class="card pillar"><div class="icon-box">' + icon(k.ikon) + "</div><h3>" + esc(k.judul) + "</h3><p>" + esc(k.teks) + "</p></div>";
        }).join("") + "</div>" +
      "</div></section>" +

      (unggulanP.length ? '<section class="section bg-ivory"><div class="wrap">' +
        sectionHead("Digital Store", "eBook Unggulan", "Pelajari strategi bisnis dan pengembangan diri kapan saja.") +
        '<div class="grid grid-3">' + unggulanP.map(productCard).join("") + "</div>" +
        '<p class="center" style="margin-top:32px"><a class="btn btn-outline-dark" href="produk.html">Lihat Semua eBook</a></p>' +
      "</div></section>" : "") +

      '<section class="section bg-navy"><div class="wrap split">' +
        '<div><span class="eyebrow">SSMJA Advertising</span><h2>Promosikan Usaha Anda di Sini</h2>' +
          "<p>Jangkau pelaku usaha, UMKM, dan profesional yang mengunjungi website " + esc(S.singkatan) + ". Tersedia banner, artikel bersponsor, dan kartu Mitra UMKM.</p>" +
          '<div class="hero-ctas"><a class="btn btn-gold" href="iklan.html">Lihat Paket Iklan</a></div></div>' +
        '<div class="grid grid-2">' + SLOTS.map(function (s) {
          return '<div style="border:1px solid rgba(201,163,74,.35);border-radius:14px;padding:18px"><b style="color:#fff;font-family:var(--font-head)">' + esc(s.nama) + '</b><div style="font-size:.85rem;color:#E8CC7E">' + esc(s.ukuran) + "</div></div>";
        }).join("") + "</div>" +
      "</div></section>" +

      (mitra.length ? '<section class="section"><div class="wrap">' +
        sectionHead("Sponsored", "Mitra UMKM Rekomendasi", "") +
        '<div class="grid grid-auto">' + mitra.map(function (m) {
          return '<a class="card partner-card" style="text-decoration:none" href="' + esc(m.url) + '" target="_blank" rel="sponsored noopener" data-mitra="' + esc(m.judul) + '">' +
            (m.gambar ? '<img src="' + esc(m.gambar) + '" alt="" loading="lazy">' : "") +
            '<div><span class="ad-label" style="text-align:left">Sponsored</span><b>' + esc(m.judul) + '</b><p class="muted" style="margin:0;font-size:.9rem">' + esc(m.deskripsi || "") + "</p></div></a>";
        }).join("") + "</div></div></section>" : "") +

      (ARTIKEL.length ? '<section class="section bg-ivory"><div class="wrap">' +
        sectionHead("Knowledge Center", "Artikel Terbaru", "") +
        '<div class="grid grid-3">' + ARTIKEL.slice(0, 3).map(postCard).join("") + "</div>" +
      "</div></section>" : "") +

      (TESTIMONI.length ? '<section class="section"><div class="wrap">' +
        sectionHead("Testimoni", "Apa Kata Mereka", "") +
        '<div class="grid grid-3">' + TESTIMONI.map(testiCard).join("") + "</div>" +
      "</div></section>" : "") +

      '<section class="section-sm"><div class="wrap center"><span class="eyebrow">Kemitraan</span><h2 style="font-size:1.6rem">Mari Berkolaborasi</h2>' +
        '<p class="muted" style="max-width:620px;margin:0 auto 20px">Terbuka untuk kerja sama dengan komunitas, lembaga, dan perusahaan yang memiliki visi pemberdayaan usaha.</p>' +
        '<a class="btn btn-outline-dark" href="kontak.html#kemitraan">Ajukan Kemitraan</a></div></section>' +

      ctaBand();
    app.innerHTML = html;
    bindProductButtons(app);
    $all("[data-mitra]", app).forEach(function (a) { a.addEventListener("click", function () { track("ad_click", { ad_name: a.getAttribute("data-mitra"), ad_slot: "mitra" }); }); });
    mitra.forEach(function (m) { track("ad_impression", { ad_name: m.judul, ad_slot: "mitra", non_interaction: true }); });
  };

  /* ---- Tentang ---- */
  PAGES.tentang = function (app) {
    var T = S.tentangTokoh, C = S.tentangPerusahaan;
    setMeta("Tentang " + S.namaTokoh + " & " + S.singkatan, T.ringkas);
    app.innerHTML =
      pageHero("Tentang", "Tentang Kami", esc(S.slogan)) +
      '<section class="section"><div class="wrap split" style="grid-template-columns:.8fr 1.2fr">' +
        '<div class="hero-photo" style="max-width:380px"><img src="' + esc(S.fotoTokoh) + '" alt="' + esc(S.namaTokoh) + '"></div>' +
        "<div>" +
          '<span class="eyebrow">Profil Personal</span><h2>' + esc(S.namaTokoh) + "</h2>" +
          '<p class="accent" style="color:var(--gold-dark)">' + esc(S.jabatanTokoh) + "</p>" +
          "<p>" + t(T.ringkas) + "</p>" +
          '<div class="prose">' + markdown(T.paragraf) + "</div>" +
          '<h3 style="margin-top:24px">Kompetensi & Fokus</h3><ul class="checklist">' + T.kompetensi.map(function (k) { return "<li>" + esc(k) + "</li>"; }).join("") + "</ul>" +
          '<h3 style="margin-top:24px">Prinsip Kerja</h3><p>' + t(T.prinsipKerja) + "</p>" +
        "</div>" +
      "</div></section>" +
      '<section class="section bg-ivory"><div class="wrap">' +
        sectionHead("Company Profile", esc(S.namaBrand), t(C.ringkas)) +
        '<div class="grid grid-2">' +
          '<div class="card"><h3>Visi</h3><p class="accent" style="font-size:1.15rem;color:var(--navy)">' + t(C.visi) + "</p></div>" +
          '<div class="card"><h3>Misi</h3><ul class="checklist">' + C.misi.map(function (m) { return "<li>" + t(m) + "</li>"; }).join("") + "</ul></div>" +
        "</div>" +
        '<h3 class="center" style="margin:48px 0 20px">Nilai Utama</h3>' +
        '<div class="grid grid-4">' + S.nilaiInti.map(function (n, i) {
          return '<div class="card pillar"><div class="icon-box">' + icon(["handshake", "target", "brand", "growth"][i % 4]) + "</div><h3>" + esc(n) + "</h3></div>";
        }).join("") + "</div>" +
        '<h3 class="center" style="margin:48px 0 20px">Bidang Usaha</h3>' +
        '<div class="filter-bar" style="justify-content:center">' + C.bidangUsaha.map(function (b) { return '<span class="chip" style="cursor:default">' + esc(b) + "</span>"; }).join("") + "</div>" +
      "</div></section>" +
      (PORTOFOLIO.length ? '<section class="section"><div class="wrap">' + sectionHead("Portofolio", "Proyek & Dokumentasi", "") +
        '<div class="grid grid-3">' + PORTOFOLIO.map(function (p) {
          return '<article class="card post-card"><div class="thumb">' + (p.gambar ? '<img src="' + esc(p.gambar) + '" alt="" loading="lazy">' : '<span class="ph">' + esc(p.kategori) + "</span>") + "</div>" +
            '<div class="body"><div class="post-meta"><span>' + esc(p.kategori) + "</span><span>" + esc(p.tanggal || "") + "</span></div><h3>" + esc(p.judul) + '</h3><p class="muted">' + esc(p.deskripsi) + "</p></div></article>";
        }).join("") + "</div></div></section>" : "") +
      (TESTIMONI.length ? '<section class="section bg-ivory"><div class="wrap">' + sectionHead("Testimoni", "Apa Kata Mereka", "") +
        '<div class="grid grid-3">' + TESTIMONI.map(testiCard).join("") + "</div></div></section>" : "") +
      ctaBand();
  };

  /* ---- Layanan ---- */
  function leadForm(selected) {
    return '<form class="form card" data-wa-form="Permintaan Konsultasi" novalidate>' +
      "<h3>Formulir Pra-Konsultasi</h3><p class=\"form-note\" style=\"margin-top:-6px\">Isi data berikut, lalu kirim via WhatsApp. Diskusi awal gratis.</p>" +
      '<div class="form-row"><div><label>Nama Lengkap <span class="req">*</span></label><input required data-label="Nama"></div>' +
      '<div><label>Nama Bisnis</label><input data-label="Nama bisnis"></div></div>' +
      '<div class="form-row"><div><label>No. WhatsApp <span class="req">*</span></label><input required type="tel" inputmode="tel" data-label="WhatsApp"></div>' +
      '<div><label>Email</label><input type="email" data-label="Email"></div></div>' +
      '<div class="form-row"><div><label>Jenis Layanan <span class="req">*</span></label><select required data-label="Layanan">' +
        LAYANAN.map(function (s) { return "<option" + (s.id === selected ? " selected" : "") + ">" + esc(s.judul) + "</option>"; }).join("") + "<option>Lainnya / belum tahu</option></select></div>" +
      '<div><label>Perkiraan Anggaran (opsional)</label><select data-label="Anggaran"><option value="">— pilih —</option><option>Belum ditentukan</option><option>&lt; Rp1 juta</option><option>Rp1 – 5 juta</option><option>Rp5 – 15 juta</option><option>&gt; Rp15 juta</option></select></div></div>' +
      '<div><label>Kebutuhan / Masalah Utama <span class="req">*</span></label><textarea required data-label="Kebutuhan"></textarea></div>' +
      '<div><label>Preferensi Sesi</label><select data-label="Preferensi sesi"><option>Online (Zoom/Google Meet)</option><option>Tatap muka</option><option>Belum tahu</option></select></div>' +
      '<button class="btn btn-wa btn-block" type="submit">' + WA_SVG + " Kirim via WhatsApp</button>" +
    "</form>";
  }
  var ALUR_KONSULTASI = '<ol class="steps">' +
    "<li><div><b>Hubungi via WhatsApp</b><br><span class=\"muted\">Isi formulir atau langsung chat untuk Diskusi Awal GRATIS.</span></div></li>" +
    "<li><div><b>Diskusi kebutuhan</b><br><span class=\"muted\">Kami memahami kondisi dan tujuan usaha Anda.</span></div></li>" +
    "<li><div><b>Penawaran layanan</b><br><span class=\"muted\">Anda menerima usulan ruang lingkup, jadwal, dan biaya.</span></div></li>" +
    "<li><div><b>Sesi & pendampingan</b><br><span class=\"muted\">Online (Zoom/Google Meet) atau tatap muka.</span></div></li></ol>";

  PAGES.layanan = function (app) {
    var id = param("id");
    var s = id && LAYANAN.filter(function (x) { return x.id === id; })[0];
    if (s) {
      setMeta(s.judul, s.ringkas);
      document.body.setAttribute("data-wa", "konsultasi");
      app.innerHTML =
        pageHero('<a href="layanan.html">Layanan</a> / ' + esc(s.judul), esc(s.judul), esc(s.ringkas)) +
        '<section class="section"><div class="wrap layout-sidebar" style="grid-template-columns:1fr 420px">' +
          "<div>" +
            '<div class="icon-box">' + icon(s.ikon) + "</div>" +
            '<div class="prose" style="font-size:1.1rem">' + markdown(s.deskripsi) + "</div>" +
            '<div class="grid grid-2" style="margin:28px 0">' +
              '<div class="card"><h3>Manfaat</h3><ul class="checklist">' + (s.manfaat || []).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul></div>" +
              '<div class="card"><h3>Ruang Lingkup</h3><ul class="checklist">' + (s.ruangLingkup || []).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul></div>" +
            "</div>" +
            '<div class="alert alert-info"><b>Metode:</b> ' + esc(s.metode) + "</div>" +
            '<h3 style="margin-top:36px">Alur Konsultasi</h3>' + ALUR_KONSULTASI +
          "</div>" +
          '<div class="sidebar">' + leadForm(s.id) + "</div>" +
        "</div></section>" + ctaBand();
      return;
    }
    setMeta("Layanan Konsultasi", "Layanan konsultasi bisnis, pendampingan UMKM, business development, dan pengembangan diri.");
    app.innerHTML =
      pageHero("Layanan", "Layanan Profesional", "Konsultasi bisnis, pendampingan UMKM, business development, dan pengembangan diri.") +
      '<section class="section"><div class="wrap"><div class="grid grid-auto">' + LAYANAN.map(serviceCard).join("") + "</div></div></section>" +
      '<section class="section bg-ivory" id="daftar"><div class="wrap split" style="align-items:start">' +
        '<div><span class="eyebrow">Diskusi Awal GRATIS</span><h2>Bagaimana Prosesnya?</h2>' + ALUR_KONSULTASI + "</div>" +
        leadForm() +
      "</div></section>" + ctaBand();
  };

  /* ---- Produk / Katalog ---- */
  PAGES.produk = function (app) {
    var id = param("id");
    var p = id && PRODUK.filter(function (x) { return x.id === id; })[0];
    if (p) return productDetail(app, p);
    setMeta("Katalog eBook", "eBook bisnis, UMKM, dan pengembangan diri karya " + S.namaTokoh + ".");
    var cats = (D.produk.kategori || []).filter(function (c) { return PRODUK.some(function (x) { return x.kategori === c; }); });
    app.innerHTML =
      pageHero("eBook", "Digital Store", "eBook dan produk pengetahuan digital untuk pelaku usaha dan profesional.") +
      '<div class="wrap" style="margin-top:28px"><div data-ad="leaderboard"></div></div>' +
      '<section class="section" style="padding-top:36px"><div class="wrap layout-sidebar"><div>' +
        '<div class="filter-bar"><button class="chip active" data-cat="">Semua</button>' +
          cats.map(function (c) { return '<button class="chip" data-cat="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") +
          '<input class="search" type="search" placeholder="Cari eBook…" aria-label="Cari eBook"></div>' +
        '<div class="grid grid-auto" id="plist"></div>' +
      '</div><aside class="sidebar"><div data-ad="sidebar"></div>' +
        '<div class="card"><h3>Cara Membeli</h3><ol class="steps" style="font-size:.9rem"><li>Pilih eBook & checkout</li><li>Transfer sesuai total</li><li>Konfirmasi via WhatsApp</li><li>Terima link unduhan</li></ol></div>' +
      "</aside></div></section>";
    var cat = "", q = "";
    function draw() {
      var list = PRODUK.filter(function (x) {
        return (!cat || x.kategori === cat) && (!q || (x.judul + " " + x.ringkas).toLowerCase().indexOf(q) > -1);
      });
      var el = $("#plist");
      el.innerHTML = list.length ? list.map(productCard).join("") : (PRODUK.length
        ? '<div class="empty" style="grid-column:1/-1">Belum ada eBook yang cocok.</div>'
        : '<div class="empty" style="grid-column:1/-1"><h3>Katalog eBook Segera Hadir</h3><p>eBook bisnis, UMKM, dan pengembangan diri sedang kami siapkan.</p>' +
          '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' + waLink("Halo SSMJA, saya ingin dikabari saat eBook tersedia.") + '">' + WA_SVG + " Kabari Saya via WhatsApp</a></div>");
      bindProductButtons(el);
    }
    $all("[data-cat]", app).forEach(function (b) {
      b.addEventListener("click", function () {
        $all("[data-cat]", app).forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active"); cat = b.getAttribute("data-cat"); draw();
      });
    });
    $(".search", app).addEventListener("input", function (e) { q = e.target.value.toLowerCase().trim(); draw(); });
    draw();
  };

  function productDetail(app, p) {
    setMeta(p.judul.replace(/^\[CONTOH\]\s*/, ""), p.ringkas);
    var previewBtn = p.preview
      ? '<a class="btn btn-outline-dark" href="' + esc(p.preview) + '" target="_blank" rel="noopener" data-preview>' + icon("download") + " Unduh Preview Gratis</a>"
      : '<a class="btn btn-outline-dark" target="_blank" rel="noopener" href="' + waLink("Halo SSMJA, saya ingin meminta preview gratis eBook \"" + p.judul + "\".") + '">' + icon("download") + " Minta Preview Gratis</a>";
    var related = PRODUK.filter(function (x) { return x.id !== p.id && x.kategori === p.kategori; }).slice(0, 3);
    if (!related.length) related = PRODUK.filter(function (x) { return x.id !== p.id; }).slice(0, 3);
    app.innerHTML =
      '<section class="section" style="padding-top:40px"><div class="wrap">' +
        '<div class="breadcrumb" style="color:var(--muted)"><a href="index.html" style="color:var(--muted)">Beranda</a> / <a href="produk.html" style="color:var(--muted)">eBook</a> / ' + esc(p.judul) + "</div>" +
        '<div class="product-detail" style="margin-top:18px">' +
          '<div class="cover-col">' + bookCover(p, true) + "</div>" +
          "<div>" +
            (p.contoh ? '<span class="badge-contoh">Contoh — ganti sebelum live</span>' : "") +
            '<div class="cat-tag">' + esc(p.kategori) + "</div>" +
            "<h1 style=\"font-size:clamp(1.7rem,3.4vw,2.4rem)\">" + esc(p.judul) + "</h1>" +
            '<div class="meta"><span>Penulis: ' + esc(p.penulis || S.namaTokoh) + "</span><span>Format: " + esc(p.format || "PDF") + "</span>" + (p.halaman ? "<span>" + esc(p.halaman) + " halaman</span>" : "") + "</div>" +
            priceHTML(p) +
            '<div class="buy-box">' + (isFree(p)
              ? '<a class="btn btn-gold" href="' + esc(p.preview) + '" target="_blank" rel="noopener" data-free="' + esc(p.id) + '">' + icon("download") + ' Unduh eBook Gratis</a></div>' +
                '<div class="alert alert-info" style="margin-bottom:24px"><b>eBook gratis</b> — langsung unduh dalam format PDF, tanpa pendaftaran dan tanpa pembayaran.</div>'
              : (mayarUrl(p)
              ? '<a class="btn btn-gold" href="' + esc(mayarUrl(p)) + '" data-mayar="' + esc(p.id) + '">Beli Sekarang</a>'
              : '<button class="btn btn-gold" data-buy="' + esc(p.id) + '">Beli Sekarang</button>' +
                '<button class="btn btn-outline-dark" data-add="' + esc(p.id) + '">' + icon("cart") + " Tambah ke Keranjang</button>") +
              previewBtn + "</div>" +
            (mayarUrl(p)
              ? '<div class="alert alert-info" style="margin-bottom:24px"><b>Pembayaran instan</b> via QRIS, Virtual Account, e-wallet, dan lainnya (diproses oleh Mayar). Setelah pembayaran berhasil, eBook <b>langsung bisa diunduh</b> dan tautannya dikirim ke email Anda.' +
                  (canManual(p) ? ' Ingin transfer bank manual? <button class="link-arrow" style="background:none;border:0;padding:0;cursor:pointer;font-size:inherit" data-buy="' + esc(p.id) + '">Bayar via transfer manual →</button>' : "") + "</div>"
              : '<div class="alert alert-info" style="margin-bottom:24px">Pembayaran via transfer bank. File eBook dikirim ke WhatsApp & email Anda setelah pembayaran diverifikasi admin.</div>')) +
            '<div class="prose">' + markdown(p.deskripsi) + "</div>" +
            (p.poin && p.poin.length ? '<h3 style="margin-top:24px">Yang Akan Anda Pelajari</h3><ul class="checklist">' + p.poin.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
            (p.daftarIsi && p.daftarIsi.length ? '<h3 style="margin-top:28px">Daftar Isi</h3><ol class="toc">' + p.daftarIsi.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : "") +
          "</div>" +
        "</div>" +
      "</div></section>" +
      (related.length ? '<section class="section bg-ivory"><div class="wrap">' + sectionHead("Rekomendasi", "eBook Lainnya", "") +
        '<div class="grid grid-3">' + related.map(productCard).join("") + "</div></div></section>" : "");
    bindProductButtons(app);
    var pv = $("[data-preview]", app);
    if (pv) pv.addEventListener("click", function () { track("preview_download", { item_id: p.id }); });
    track("view_item", { item_id: p.id });
  }

  /* ---- Checkout & pembayaran manual ---- */
  var ORDER_KEY = "ssmja_pesanan";
  function getOrders() { try { return JSON.parse(localStorage.getItem(ORDER_KEY)) || []; } catch (e) { return []; } }
  function saveOrder(o) { var l = getOrders(); l.unshift(o); localStorage.setItem(ORDER_KEY, JSON.stringify(l.slice(0, 20))); }
  function newOrderNo() {
    var d = new Date();
    return (S.awalanPesanan || "SSM") + "-" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") +
      "-" + String(Math.floor(1000 + Math.random() * 9000));
  }

  PAGES.checkout = function (app) {
    var no = param("pesanan");
    if (no) {
      var o = getOrders().filter(function (x) { return x.no === no; })[0];
      if (o) return paymentView(app, o);
    }
    setMeta("Checkout", "Checkout eBook " + S.singkatan);
    var cart = getCart();
    var items = cart.map(function (id) { return PRODUK.filter(function (p) { return p.id === id; })[0]; });
    if (!items.length) {
      app.innerHTML = pageHero("Checkout", "Keranjang Belanja", "") +
        '<section class="section"><div class="wrap"><div class="empty"><p>Keranjang Anda masih kosong.</p><a class="btn btn-gold" href="produk.html">Lihat Katalog eBook</a></div></div></section>';
      return;
    }
    var bankBelumDiisi = (S.rekening || []).some(function (r) { return isPh(r.nomor) || isPh(r.bank); });
    app.innerHTML = pageHero("Checkout", "Checkout", "Isi data Anda. Pembayaran melalui transfer bank.") +
      '<section class="section"><div class="wrap checkout-grid">' +
        '<form class="form card" id="co-form" novalidate>' +
          "<h3>Data Pembeli</h3>" +
          '<div><label>Nama Lengkap <span class="req">*</span></label><input name="nama" required autocomplete="name"></div>' +
          '<div><label>Email Aktif <span class="req">*</span></label><input name="email" type="email" required autocomplete="email"><span class="form-note">Link unduhan juga dikirim ke email ini.</span></div>' +
          '<div><label>No. WhatsApp <span class="req">*</span></label><input name="wa" type="tel" inputmode="tel" required autocomplete="tel" placeholder="08xxxxxxxxxx"></div>' +
          '<div><label>Catatan (opsional)</label><textarea name="catatan" style="min-height:70px"></textarea></div>' +
          '<label class="check"><input type="checkbox" name="setuju" required> <span>Saya menyetujui <a href="kebijakan.html#syarat" target="_blank">Syarat & Ketentuan</a> dan <a href="kebijakan.html#produk-digital" target="_blank">Kebijakan Penggunaan Produk Digital</a>.</span></label>' +
          (bankBelumDiisi ? '<div class="alert alert-warn"><b>Catatan untuk admin:</b> data rekening di <code>data/pengaturan.js</code> belum diisi.</div>' : "") +
          '<button class="btn btn-gold btn-block" type="submit">Buat Pesanan</button>' +
        "</form>" +
        '<div class="card"><h3>Ringkasan Pesanan</h3><div id="co-items"></div>' +
          '<div class="summary-row"><span>Subtotal</span><b id="co-sub"></b></div>' +
          (S.pakaiKodeUnik ? '<div class="summary-row muted" style="font-size:.88rem"><span>Kode unik transfer</span><span>ditambahkan setelah pesanan dibuat</span></div>' : "") +
          '<p class="form-note" style="margin-top:14px">Pembayaran: Transfer Bank (manual). Pesanan diproses setelah dana diverifikasi admin.</p></div>' +
      "</div></section>";

    function drawItems() {
      var c = getCart();
      var its = c.map(function (id) { return PRODUK.filter(function (p) { return p.id === id; })[0]; });
      if (!its.length) { location.reload(); return; }
      $("#co-items").innerHTML = its.map(function (p) {
        return '<div class="cart-item"><span class="t">' + esc(p.judul) + '</span><span class="p">' + rupiah(priceOf(p)) + '</span><button class="icon-btn" data-rm="' + esc(p.id) + '" aria-label="Hapus">' + icon("trash") + "</button></div>";
      }).join("");
      $("#co-sub").textContent = rupiah(its.reduce(function (a, p) { return a + priceOf(p); }, 0));
      $all("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { removeFromCart(b.getAttribute("data-rm")); drawItems(); }); });
    }
    drawItems();

    $("#co-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, ok = true;
      $all("[required]", f).forEach(function (inp) {
        var bad = inp.type === "checkbox" ? !inp.checked : !inp.value.trim();
        if (inp.type === "email" && inp.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value)) bad = true;
        if (inp.name === "wa" && inp.value && inp.value.replace(/\D/g, "").length < 9) bad = true;
        inp.classList.toggle("field-error", bad);
        if (bad) ok = false;
      });
      if (!ok) { toast("Mohon lengkapi data dengan benar."); return; }
      var its = getCart().map(function (id) { return PRODUK.filter(function (p) { return p.id === id; })[0]; });
      var subtotal = its.reduce(function (a, p) { return a + priceOf(p); }, 0);
      var kode = S.pakaiKodeUnik ? Math.floor(101 + Math.random() * 898) : 0;
      var order = {
        no: newOrderNo(), waktu: new Date().toISOString(),
        nama: f.nama.value.trim(), email: f.email.value.trim(), wa: f.wa.value.trim(), catatan: f.catatan.value.trim(),
        items: its.map(function (p) { return { id: p.id, judul: p.judul, harga: priceOf(p) }; }),
        subtotal: subtotal, kode: kode, total: subtotal + kode
      };
      saveOrder(order);
      saveCart([]);
      track("begin_checkout", { value: order.total, currency: "IDR" });
      location.href = "checkout.html?pesanan=" + encodeURIComponent(order.no);
    });
  };

  function paymentView(app, o) {
    setMeta("Instruksi Pembayaran " + o.no, "");
    var batas = new Date(new Date(o.waktu).getTime() + (S.batasBayarJam || 24) * 3600000);
    var batasStr = batas.toLocaleString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
    var msg = [
      "Halo SSMJA, saya ingin *konfirmasi pembayaran eBook*.", "",
      "No. Pesanan: *" + o.no + "*",
      "Nama: " + o.nama,
      "Email: " + o.email,
      "WhatsApp: " + o.wa, "",
      "Produk:"
    ].concat(o.items.map(function (it, i) { return (i + 1) + ". " + it.judul + " — " + rupiah(it.harga); }))
     .concat(["", "Total transfer: *" + rupiah(o.total) + "*", "", "Bukti transfer saya lampirkan. Terima kasih."]);
    if (o.catatan) msg.splice(6, 0, "Catatan: " + o.catatan);
    app.innerHTML = pageHero("Pembayaran", "Pesanan Berhasil Dibuat", "Nomor pesanan Anda: <b style=\"color:#E8CC7E\">" + esc(o.no) + "</b>") +
      '<section class="section"><div class="wrap checkout-grid">' +
        "<div>" +
          '<div class="pay-box">' +
            '<span class="eyebrow">Total yang harus ditransfer</span>' +
            '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><span class="pay-amount">' + rupiah(o.total) + '</span><button class="copy-btn" data-copy="' + o.total + '">Salin nominal</button></div>' +
            (o.kode ? '<p class="form-note" style="margin-top:6px">Mohon transfer <b>tepat</b> hingga 3 digit terakhir (termasuk kode unik ' + o.kode + ") agar pembayaran mudah dicocokkan.</p>" : "") +
            '<h3 style="margin-top:22px">Transfer ke rekening:</h3>' +
            (S.rekening || []).map(function (r) {
              return '<div class="bank"><div><div class="muted" style="font-size:.85rem">' + t(r.bank) + '</div><div class="no">' + t(r.nomor) + "</div><div style=\"font-size:.9rem\">a.n. " + t(r.atasNama) + "</div></div>" +
                (isPh(r.nomor) ? "" : '<button class="copy-btn" data-copy="' + esc(String(r.nomor).replace(/\s/g, "")) + '">Salin no. rek</button>') + "</div>";
            }).join("") +
            '<p class="form-note" style="margin-top:14px">Batas pembayaran: <b>' + esc(batasStr) + "</b></p>" +
          "</div>" +
          '<h3 style="margin-top:32px">Langkah Selanjutnya</h3>' +
          '<ol class="steps">' +
            "<li><div>Transfer sesuai total di atas ke salah satu rekening.</div></li>" +
            "<li><div>Tekan tombol <b>Konfirmasi via WhatsApp</b> dan lampirkan foto/screenshot bukti transfer.</div></li>" +
            "<li><div>Admin memverifikasi dana masuk pada jam operasional (" + esc(S.jamOperasional) + ").</div></li>" +
            "<li><div>Link unduhan eBook dikirim ke WhatsApp dan email Anda.</div></li>" +
          "</ol>" +
          '<a class="btn btn-wa btn-block" style="margin-top:24px" id="wa-confirm" target="_blank" rel="noopener" href="' + waLink(msg.join("\n")) + '">' + WA_SVG + " Konfirmasi via WhatsApp</a>" +
          '<p class="form-note center" style="margin-top:10px">Pesanan baru diproses setelah pembayaran diverifikasi oleh admin.</p>' +
        "</div>" +
        '<div class="card"><h3>Detail Pesanan</h3>' +
          '<div class="summary-row"><span class="muted">No. Pesanan</span><b>' + esc(o.no) + "</b></div>" +
          '<div class="summary-row"><span class="muted">Nama</span><span>' + esc(o.nama) + "</span></div>" +
          '<div class="summary-row"><span class="muted">Email</span><span>' + esc(o.email) + "</span></div>" +
          '<div class="summary-row"><span class="muted">WhatsApp</span><span>' + esc(o.wa) + "</span></div>" +
          '<div style="margin:12px 0;border-top:1px solid var(--line)"></div>' +
          o.items.map(function (it) { return '<div class="summary-row"><span>' + esc(it.judul) + "</span><span>" + rupiah(it.harga) + "</span></div>"; }).join("") +
          (o.kode ? '<div class="summary-row muted"><span>Kode unik</span><span>' + rupiah(o.kode) + "</span></div>" : "") +
          '<div class="summary-row total"><span>Total</span><span>' + rupiah(o.total) + "</span></div>" +
          '<p class="form-note" style="margin-top:16px">Simpan nomor pesanan ini. Halaman ini dapat dibuka kembali dari perangkat yang sama.</p>' +
        "</div>" +
      "</div></section>";
    $all("[data-copy]", app).forEach(function (b) { b.addEventListener("click", function () { copyText(b.getAttribute("data-copy"), b); }); });
    $("#wa-confirm").addEventListener("click", function () { track("payment_confirm_click", { value: o.total, currency: "IDR" }); });
  }

  /* ---- Pasang Iklan ---- */
  PAGES.iklan = function (app) {
    setMeta("Pasang Iklan — SSMJA Advertising", "Pasang iklan banner, artikel bersponsor, dan kartu Mitra UMKM di website " + S.singkatan + ".");
    app.innerHTML =
      pageHero("Pasang Iklan", "SSMJA Advertising", "Promosikan usaha Anda kepada pelaku usaha, UMKM, dan profesional.") +
      '<section class="section"><div class="wrap">' +
        sectionHead("Posisi Iklan", "Slot yang Tersedia", "Semua iklan diberi label <i>Iklan</i> atau <i>Sponsored</i>.") +
        '<div class="table-wrap"><table class="slot-table"><thead><tr><th>Posisi</th><th>Ukuran</th><th>Lokasi Tayang</th></tr></thead><tbody>' +
          SLOTS.map(function (s) { return "<tr><td><b>" + esc(s.nama) + "</b></td><td>" + esc(s.ukuran) + "</td><td>" + esc(s.lokasi) + "</td></tr>"; }).join("") +
        "</tbody></table></div>" +
        '<p class="form-note" style="margin-top:12px">Format materi: JPG, PNG, WebP, atau GIF. Statistik tayang & klik dapat dilaporkan kepada pengiklan.</p>' +
      "</div></section>" +
      '<section class="section bg-ivory"><div class="wrap">' +
        sectionHead("Paket", "Paket Iklan", "") +
        '<div class="grid grid-pkg">' + PAKET.map(function (k) {
          return '<div class="card pkg' + (k.populer ? " popular" : "") + '">' + (k.populer ? '<span class="ribbon">POPULER</span>' : "") +
            "<h3>" + esc(k.nama) + "</h3>" +
            '<div class="price"><span class="now">' + (k.harga ? rupiah(k.harga) : '<span style="font-size:1.05rem">Hubungi kami</span>') + "</span></div>" +
            '<p class="muted" style="font-size:.9rem">Durasi: ' + t(k.durasi) + "</p>" +
            '<ul class="checklist" style="font-size:.92rem;margin-bottom:18px">' + k.fasilitas.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
            '<a class="btn btn-navy btn-sm" href="#pesan" data-pkg="' + esc(k.nama) + '">Pilih Paket</a></div>';
        }).join("") + "</div>" +
      "</div></section>" +
      '<section class="section" id="pesan"><div class="wrap split" style="align-items:start">' +
        '<div><span class="eyebrow">Alur Pemesanan</span><h2>Bagaimana Cara Pasang Iklan?</h2><ol class="steps">' +
          "<li><div>Pilih paket & isi formulir pemesanan.</div></li>" +
          "<li><div>Kirim materi iklan (banner, judul, deskripsi, URL tujuan) via WhatsApp.</div></li>" +
          "<li><div>Admin meninjau materi: disetujui, ditolak, atau diminta revisi.</div></li>" +
          "<li><div>Setelah disetujui, Anda menerima instruksi pembayaran transfer bank.</div></li>" +
          "<li><div>Admin memverifikasi pembayaran dan menjadwalkan penayangan.</div></li>" +
          "<li><div>Iklan tayang sesuai tanggal & lokasi yang disepakati, disertai laporan.</div></li>" +
        '</ol><div class="alert alert-info" style="margin-top:20px">Kami tidak menjanjikan jumlah trafik atau penjualan tertentu. Lihat <a href="kebijakan.html#iklan">Kebijakan Iklan</a>.</div></div>' +
        '<form class="form card" data-wa-form="Pemesanan Iklan" novalidate>' +
          "<h3>Formulir Pemesanan Iklan</h3>" +
          '<div class="form-row"><div><label>Nama Kontak <span class="req">*</span></label><input required data-label="Nama kontak"></div>' +
          '<div><label>Nama Bisnis <span class="req">*</span></label><input required data-label="Nama bisnis"></div></div>' +
          '<div class="form-row"><div><label>No. WhatsApp <span class="req">*</span></label><input required type="tel" data-label="WhatsApp"></div>' +
          '<div><label>Email</label><input type="email" data-label="Email"></div></div>' +
          '<div class="form-row"><div><label>Paket <span class="req">*</span></label><select required data-label="Paket" id="pkg-select">' + PAKET.map(function (k) { return "<option>" + esc(k.nama) + "</option>"; }).join("") + "</select></div>" +
          '<div><label>Rencana Mulai Tayang</label><input type="date" data-label="Rencana mulai"></div></div>' +
          '<div><label>URL Tujuan Iklan</label><input type="url" placeholder="https://" data-label="URL tujuan"></div>' +
          '<div><label>Deskripsi Bisnis / Kampanye <span class="req">*</span></label><textarea required data-label="Deskripsi"></textarea></div>' +
          '<label class="check"><input type="checkbox" required> <span>Saya menyetujui <a href="kebijakan.html#iklan" target="_blank">Kebijakan Iklan</a>.</span></label>' +
          '<button class="btn btn-wa btn-block" type="submit">' + WA_SVG + " Kirim via WhatsApp</button>" +
          '<p class="form-note">Materi banner dapat dilampirkan langsung di chat WhatsApp.</p>' +
        "</form>" +
      "</div></section>";
    $all("[data-pkg]", app).forEach(function (a) { a.addEventListener("click", function () { $("#pkg-select").value = a.getAttribute("data-pkg"); }); });
  };

  /* ---- Artikel ---- */
  function renderBody(md) {
    // Sisipkan slot iklan setelah paragraf ke-3 dan ke-7
    var n = 0;
    return markdown(md).replace(/<\/p>/g, function (m) {
      n++;
      return (n === 3 || n === 7) ? m + '<div data-ad="artikel"></div>' : m;
    });
  }
  PAGES.artikel = function (app) {
    var id = param("id");
    var a = id && ARTIKEL.filter(function (x) { return x.id === id; })[0];
    var sidebar = '<aside class="sidebar"><div data-ad="sidebar"></div>' +
      '<div class="card"><h3>Butuh Pendampingan?</h3><p class="muted">Diskusikan tantangan usaha Anda secara gratis.</p><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="' + waLink(S.pesanWA.konsultasi) + '">Diskusi Awal GRATIS</a></div></aside>';
    if (a) {
      setMeta(a.judul, a.ringkas);
      var rel = ARTIKEL.filter(function (x) { return x.id !== a.id; }).slice(0, 3);
      app.innerHTML =
        '<section class="bg-navy page-hero" style="text-align:left"><div class="wrap" style="max-width:860px">' +
          '<div class="breadcrumb"><a href="index.html">Beranda</a> / <a href="artikel.html">Artikel</a> / ' + esc(a.kategori) + "</div>" +
          (a.sponsored ? '<span class="sponsored-label" style="margin-bottom:10px">Sponsored</span>' : "") +
          (a.contoh ? '<span class="badge-contoh">Contoh artikel</span>' : "") +
          '<h1 style="font-size:clamp(1.7rem,3.6vw,2.5rem)">' + esc(a.judul) + "</h1>" +
          '<p style="margin:0">' + esc(a.penulis || S.namaTokoh) + " • " + fmtDate(a.tanggal) + "</p></div></section>" +
        '<div class="wrap" style="margin-top:28px"><div data-ad="leaderboard"></div></div>' +
        '<section class="section" style="padding-top:36px"><div class="wrap layout-sidebar"><article>' +
          (a.gambar ? '<img src="' + esc(a.gambar) + '" alt="" style="border-radius:var(--radius);margin-bottom:28px">' : "") +
          '<div class="prose">' + renderBody(a.isi) + "</div>" +
          '<div class="card" style="margin-top:36px;display:flex;gap:18px;align-items:center;flex-wrap:wrap"><img src="' + esc(S.fotoTokoh) + '" alt="" style="width:72px;height:72px;border-radius:50%;object-fit:cover"><div style="flex:1;min-width:200px"><b>' + esc(a.penulis || S.namaTokoh) + '</b><div class="muted" style="font-size:.9rem">' + esc(S.jabatanTokoh) + "</div></div>" +
          '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' + waLink("Halo SSMJA, saya membaca artikel \"" + a.judul + "\" dan ingin berdiskusi.") + '">' + WA_SVG + " Diskusi</a></div>" +
        "</article>" + sidebar + "</div></section>" +
        (rel.length ? '<section class="section bg-ivory"><div class="wrap">' + sectionHead("Baca Juga", "Artikel Lainnya", "") + '<div class="grid grid-3">' + rel.map(postCard).join("") + "</div></div></section>" : "");
      return;
    }
    setMeta("Artikel Bisnis & Pengembangan Diri", "Artikel edukasi bisnis, UMKM, dan pengembangan diri dari " + S.singkatan + ".");
    var cats = (D.artikel.kategori || []).filter(function (c) { return ARTIKEL.some(function (x) { return x.kategori === c; }); });
    app.innerHTML = pageHero("Artikel", "Knowledge Center", "Insight bisnis, UMKM, dan pengembangan diri.") +
      '<div class="wrap" style="margin-top:28px"><div data-ad="leaderboard"></div></div>' +
      '<section class="section" style="padding-top:36px"><div class="wrap layout-sidebar"><div>' +
        '<div class="filter-bar"><button class="chip active" data-cat="">Semua</button>' + cats.map(function (c) { return '<button class="chip" data-cat="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") + "</div>" +
        '<div class="grid grid-2" id="alist"></div></div>' + sidebar + "</div></section>";
    function draw(cat) {
      var l = ARTIKEL.filter(function (x) { return !cat || x.kategori === cat; });
      $("#alist").innerHTML = l.length ? l.map(postCard).join("") : '<div class="empty" style="grid-column:1/-1">Belum ada artikel.</div>';
    }
    $all("[data-cat]", app).forEach(function (b) {
      b.addEventListener("click", function () { $all("[data-cat]", app).forEach(function (x) { x.classList.remove("active"); }); b.classList.add("active"); draw(b.getAttribute("data-cat")); });
    });
    draw("");
  };

  /* ---- Kontak, FAQ, Kemitraan ---- */
  PAGES.kontak = function (app) {
    setMeta("Kontak & Kemitraan", "Hubungi " + S.namaBrand + " untuk konsultasi, pembelian eBook, iklan, dan kemitraan.");
    function info(ic, title, body) { return '<div class="card" style="display:flex;gap:16px;align-items:flex-start"><div class="icon-box" style="margin:0;flex:none">' + icon(ic) + "</div><div><h3 style=\"font-size:1rem;margin-bottom:4px\">" + title + "</h3>" + body + "</div></div>"; }
    app.innerHTML = pageHero("Kontak", "Hubungi Kami", "Kami siap membantu kebutuhan konsultasi, eBook, iklan, dan kemitraan Anda.") +
      '<section class="section"><div class="wrap"><div class="grid grid-4">' +
        info("phone", "WhatsApp", '<a target="_blank" rel="noopener" href="' + waLink(S.pesanWA.umum) + '">' + esc(S.whatsappTampil) + "</a>") +
        info("mail", "Email", isPh(S.email) ? t(S.email) : '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>") +
        info("clock", "Jam Operasional", esc(S.jamOperasional)) +
        info("pin", "Alamat", S.alamat ? t(S.alamat) : '<span class="muted">Layanan online di seluruh Indonesia</span>') +
      "</div></div></section>" +
      '<section class="section bg-ivory"><div class="wrap grid grid-2" style="align-items:start">' +
        '<form class="form card" data-wa-form="Pesan dari Website" novalidate><h3>Kirim Pesan</h3>' +
          '<div><label>Nama <span class="req">*</span></label><input required data-label="Nama"></div>' +
          '<div class="form-row"><div><label>No. WhatsApp <span class="req">*</span></label><input required type="tel" data-label="WhatsApp"></div><div><label>Email</label><input type="email" data-label="Email"></div></div>' +
          '<div><label>Topik</label><select data-label="Topik"><option>Konsultasi</option><option>eBook</option><option>Iklan</option><option>Lainnya</option></select></div>' +
          '<div><label>Pesan <span class="req">*</span></label><textarea required data-label="Pesan"></textarea></div>' +
          '<button class="btn btn-wa btn-block" type="submit">' + WA_SVG + " Kirim via WhatsApp</button></form>" +
        '<form class="form card" id="kemitraan" data-wa-form="Pengajuan Kemitraan" novalidate><h3>Pengajuan Kemitraan</h3>' +
          '<div class="form-row"><div><label>Nama Kontak <span class="req">*</span></label><input required data-label="Nama kontak"></div><div><label>Perusahaan / Lembaga <span class="req">*</span></label><input required data-label="Perusahaan"></div></div>' +
          '<div class="form-row"><div><label>No. WhatsApp <span class="req">*</span></label><input required type="tel" data-label="WhatsApp"></div><div><label>Email</label><input type="email" data-label="Email"></div></div>' +
          '<div><label>Jenis Kerja Sama <span class="req">*</span></label><select required data-label="Jenis kerja sama"><option>Seminar / Workshop</option><option>Program Pendampingan UMKM</option><option>Sponsorship</option><option>Kolaborasi Konten</option><option>Lainnya</option></select></div>' +
          '<div><label>Ringkasan Proposal <span class="req">*</span></label><textarea required data-label="Proposal"></textarea></div>' +
          '<p class="form-note">Lampiran proposal dapat dikirim langsung di chat WhatsApp.</p>' +
          '<button class="btn btn-navy btn-block" type="submit">Ajukan via WhatsApp</button></form>' +
      "</div></section>" +
      '<section class="section" id="faq"><div class="wrap" style="max-width:820px">' + sectionHead("FAQ", "Pertanyaan Umum", "") +
        '<div class="faq">' + (S.faq || []).map(function (f, i) { return "<details" + (i === 0 ? " open" : "") + "><summary>" + esc(f.pertanyaan) + "</summary>" + markdown(f.jawaban) + "</details>"; }).join("") + "</div>" +
      "</div></section>";
    if (location.hash) { var target = $(location.hash); if (target) setTimeout(function () { target.scrollIntoView(); }, 50); }
  };

  PAGES.notfound = function (app) {
    setMeta("Halaman Tidak Ditemukan", "");
    app.innerHTML = '<section class="bg-navy page-hero" style="padding:96px 0"><div class="wrap">' +
      '<div class="gold-text" style="font-family:var(--font-head);font-weight:800;font-size:clamp(4rem,12vw,7rem);line-height:1">404</div>' +
      "<h1>Halaman Tidak Ditemukan</h1><p>Halaman yang Anda cari mungkin sudah dipindahkan atau alamatnya salah ketik.</p>" +
      '<div class="hero-ctas" style="justify-content:center;margin-top:28px"><a class="btn btn-gold" href="index.html">Ke Beranda</a>' +
      '<a class="btn btn-outline" target="_blank" rel="noopener" href="' + waLink(S.pesanWA.umum) + '">' + WA_SVG + " Hubungi Kami</a></div>" +
      "</div></section>";
  };

  PAGES.kebijakan = function (app) {
    var K = D.kebijakan || {}, list = K.bagian || [];
    setMeta("Kebijakan & Ketentuan", "Kebijakan privasi, syarat & ketentuan, refund, iklan, dan penggunaan produk digital " + S.singkatan + ".");
    app.innerHTML = pageHero("Kebijakan", "Kebijakan &amp; Ketentuan", K.diperbarui ? "Terakhir diperbarui: " + t(K.diperbarui) : "") +
      '<section class="section"><div class="wrap policy prose" style="max-width:820px">' +
        '<div class="toc-links">' + list.map(function (b) { return '<a class="chip" href="#' + esc(b.id) + '">' + esc(b.judul) + "</a>"; }).join("") + "</div>" +
        list.map(function (b) { return '<h2 id="' + esc(b.id) + '">' + esc(b.judul) + "</h2>" + markdown(b.isi); }).join("") +
      "</div></section>";
    if (location.hash) { var target = $(location.hash); if (target) setTimeout(function () { target.scrollIntoView(); }, 50); }
  };

  /* ------------------------------------------------------------------
     8. Google Analytics & AdSense (opsional)
  ------------------------------------------------------------------ */
  function loadAnalytics() {
    if (S.googleAnalyticsId) {
      var s = document.createElement("script");
      s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(S.googleAnalyticsId);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", S.googleAnalyticsId);
    }
    if (S.adsenseClient) {
      var a = document.createElement("script");
      a.async = true; a.crossOrigin = "anonymous";
      a.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(S.adsenseClient);
      document.head.appendChild(a);
    }
  }

  /* ------------------------------------------------------------------
     9. Mulai
  ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    loadData().then(function () {
      loadAnalytics();
      var page = document.body.getAttribute("data-page");
      var app = $("#app");
      if (PAGES[page]) PAGES[page](app);
      renderHeader();
      renderFooter();
      renderAds(document);
      bindWaForms(document);
    }).catch(function (e) { showDataError(e.message); });
  });
})();
