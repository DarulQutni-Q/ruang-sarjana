# Ruang Sarjana

Web toko Ruang Sarjana di Blang Pulo, dekat Universitas Malikussaleh. Isinya halaman toko (layanan, katalog, cara sewa, regulasi, lokasi) dan demo sistem internal untuk tugas Manajemen dan Administrasi Basis Data.

Demo sistemnya berisi modul stok, sewa, kasir, pengembalian, opname, kehadiran, dan laporan. Datanya data contoh dan tersimpan di browser, belum terhubung ke database toko.

## Jalan lokal

```sh
python3 -m http.server 8765
```

Buka http://localhost:8765/

## Struktur

- `index.html` halaman toko dan sistem
- `styles.css` tampilan
- `app.js` logika dan data contoh
- `assets/` foto toko dan logo
