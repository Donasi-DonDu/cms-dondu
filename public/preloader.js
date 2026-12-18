/**
 * Judul preloader menyesuaikan rute yang sedang dimuat.
 * Dipisah dari inline <script> di index.html agar Content-Security-Policy
 * production bisa memakai script-src 'self' tanpa 'unsafe-inline'.
 */
(function () {
  var p = window.location.pathname;
  var t = "Memuat Halaman Dondu...";
  if (p.indexOf("/katalog") === 0 || p.indexOf("/search") === 0)
    t = "Memuat Katalog Donasi...";
  else if (p === "/cara-berdonasi") t = "Memuat Cara Berdonasi...";
  else if (p === "/bantuan") t = "Memuat Pusat Bantuan...";
  else if (p === "/register") t = "Memuat Halaman Daftar...";
  else if (p === "/login") t = "Memuat Halaman Masuk...";
  var el = document.getElementById("dondu-preloader-title");
  if (el) el.textContent = t;
})();
