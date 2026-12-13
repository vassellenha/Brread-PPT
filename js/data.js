export const STEPS = [
  ['Penyimpanan', 'Seluruh bahan dan kemasan disimpan dalam cooler box sebelum stan dibuka. Uji ketahanan es dilakukan pada 2 Desember.'],
  ['Pemesanan', 'Pesanan diterima melalui Brread! Studio (dengan pilihan tanggal pengambilan) maupun langsung di stan.'],
  ['Konfirmasi', 'Admin mengonfirmasi pesanan melalui WhatsApp dan mengirimkan QRIS. Pembeli membayar dengan QRIS; seluruh pembayaran masuk lewat DANA Bisnis, tanpa tunai.'],
  ['Produksi', 'Roti dilipat mengelilingi satu slab es krim, topping ditambahkan sesuai pilihan, kemudian dikemas dalam box kraft.'],
  ['Pengambilan', 'Pembeli mengambil pesanan dan status pada situs berubah menjadi selesai. Pembagian peran: pembelanja bahan, admin PO, pemegang kas & QRIS, serta pengantar pesanan.'],
];
export const TL = [
  ['23 Nov', 'Pre-order', 'Pre-order dibuka melalui pesan siaran dan web Brread! Studio. Pembeli memilih roti, rasa, dan topping, kemudian memperoleh jadwal pengambilan.'],
  ['Rabu, 2 Des', 'Uji coba', 'Pesanan PO diantarkan langsung kepada pembeli di kampus sekaligus untuk menguji ketahanan es krim.'],
  ['Kamis, 3 Des', 'Market Day', 'Stan BT37, Gedung Stasiun Bumi, Telkom University Jakarta. Jam operasional 08.30 – 16.00 WIB.'],
  ['Sepanjang pekan', 'Promosi', 'Kanal Instagram @brread.official, poster A1 (biaya cetak Rp 24.000) dengan penawaran harga mulai Rp 10.000, serta dekorasi booth.'],
];
export const FLIP = [
  ['Pasokan es krim eceran terbatas dan variasi rasa tidak menentu', 'Pembeli ditawarkan penggantian rasa atau jadwal. Seluruh pesanan akhirnya tetap dipenuhi.'],
  ['Es krim di salah satu rumah anggota mencair saat persiapan', 'Tim membeli ulang 3 es potong Neapolitan dan mendahulukan rasa yang sudah dipesan lewat PO.'],
  ['Sebagian pesanan PO tidak sampai ke pembeli pada hari Market Day karena stok', 'Tim meminta maaf lalu tetap membuatkan pesanan. Seluruhnya diantar pada H+2 (5 Des 2026) dan sudah diterima pembeli.'],
  ['Es krim harus tetap beku sepanjang jam operasional', 'Penyimpanan menggunakan cooler box Lion Star 5,5 L dan es batu. Uji ketahanan es pada 2 Des menggunakan es batu dan garam.'],
];
export const SEG1 = [
  { n: 'Es krim', v: 427500, c: '#e0445f', d: [['Neapolitan · 35', 192500], ['Chocolate · 16', 88000], ['Es Teler · 9', 49500], ['Matcha · 7', 52500], ['Durian · 6', 45000]] },
  { n: 'Roti', v: 92500, c: '#f6a43c', d: [['Roti tawar jumbo · 5 bungkus', 92500], ['@Rp 18.500, isi 15 lembar', null]] },
  { n: 'Box', v: 71500, c: '#5aa7e0', d: [['Box roti kraft laminasi · 100', 71500], ['Rp 715 per box', null]] },
  { n: 'Topping', v: 46000, c: '#f7a3b6', d: [['Saus cokelat · 4', 23600], ['Marshmallow (Chomp Chomp)', 10400], ['Yupi Bears (diskon)', 6000], ['Sprinkles', 6000]] },
  { n: 'Operasional', v: 71000, c: '#b9dfa0', d: [['Stiker', 42500], ['Print poster A1', 24000], ['Tas ramah lingkungan', 4500]] },
];
export const SEG2 = [
  { n: 'Rasa dasar + topping', v: 369000, c: '#e0445f', d: [['28 porsi · Rp 12.000–16.000', null]] },
  { n: 'Matcha/Durian + topping', s: 'Matcha / Durian + topping', v: 137000, c: '#f6a43c', d: [['9 porsi · Rp 14.000–17.000', null]] },
  { n: 'Roti + rasa dasar', v: 300000, c: '#5aa7e0', d: [['29 porsi · Rp 10.000', null]] },
  { n: 'Roti + Matcha/Durian', v: 48000, c: '#b9dfa0', d: [['4 porsi · Rp 12.000', null]] },
  { n: 'Tambahan', v: 9000, c: '#f7a3b6', d: [['pembayaran tambahan topping, di luar porsi', null]] },
];
export const FB = [
  ['Neapolitan', 32, 377000], ['Chocolate', 16, 190000], ['Es Teler', 9, 102000], ['Matcha', 7, 102000], ['Durian Musang King', 6, 83000],
].map((r) => ({ n: r[0], porsi: r[1], rev: r[2] }));
export const FB_COL = ['#ec8aa0', '#7aa7e0', '#f3a95f', '#8fc27a', '#f0cf5a'];
export const WF = [
  ['Pendapatan', 0, 863000, '#5aa7e0', 'Pendapatan Rp 863.000 dari 70 porsi, seluruhnya diterima lewat DANA Bisnis tanpa pembayaran tunai.'],
  ['HPP', 253117, 609883, '#6b2a14', 'Pembelian bahan Rp 637.500 dikurangi sisa stok Rp 27.617 menghasilkan HPP Rp 609.883, atau 70,7% dari penjualan.'],
  ['Laba kotor', 0, 253117, '#f7a3b6', 'Margin laba kotor 29,3%, atau rata-rata Rp 3.616 per porsi (harga jual Rp 12.329 dikurangi HPP Rp 8.713).'],
  ['Biaya operasional', 182117, 71000, '#6b2a14', 'Stiker Rp 42.500, poster A1 Rp 24.000, dan tas Rp 4.500, setara 8,2% dari penjualan.'],
  ['Laba bersih', 0, 182117, '#e0445f', 'Margin laba bersih 21,1% dan ROI 36,4% atas modal Rp 500.000. Pajak, honor, dan transportasi tidak dihitung dalam laporan ini.'],
];
export const TODO = [
  ['Pertahankan pilihan topping', 'menambah penjualan Rp 127.000 dari belanja Rp 46.000'],
  ['Sesuaikan harga Matcha/Durian menjadi Rp 13.000', 'margin meningkat dari 21,3% menjadi 27,3%'],
  ['Beli es krim sesuai jumlah pesanan per rasa', 'melalui pemasok tetap agar ketersediaan rasa terjamin'],
  ['Perluas pre-order melalui Brread! Studio', 'produksi direncanakan berdasarkan pesanan masuk'],
  ['Gunakan kembali peralatan penyimpanan dingin', ''],
  ['Batasi PO sesuai stok yang sudah di tangan', 'sediakan cadangan 10% untuk pesanan yang gagal'],
  ['Simpan seluruh nota pembelian', 'agar pencatatan HPP lebih akurat'],
];
export const TEAM = [
  ['Rizky Sandi Pratama', '102042300134', 'Ketua'], ['Vassell Enha Atthayya', '102042300140'], ['Evan Octavianus Haryo Handoko', '102042300125'],
  ['Muhammad Jordan', '102042300144'], ['Bhisma Abimanyu Putra Setiawan', '102042400029'], ['Dhimas Aqillah Syah', '102042400070'],
  ['Herlandito Ibnu Chandra', '102042400076'], ['Muhammad Rafa Irhamsyah', '102042400087'], ['Rafy Aderahma Putra', '102042400140'],
];
export const GOOD = [
  'Konsep sandwich yang bisa disusun sendiri memberi pembeli alasan untuk memilih Brread! dibanding es krim biasa',
  'Sistem pemesanan di situs, QRIS, dan pelacakan status membuat pesanan tercatat rapi dan mudah dicek',
  'HPP sandwich dihitung dari harga beli bahan, sehingga harga jual punya dasar',
  'Pre-order dan uji coba hari Rabu menunjukkan pembeli mau memesan lebih dulu',
  'Saat pesanan gagal terkirim, tim meminta maaf dan tetap membuatkan pesanannya',
];
export const BAD = [
  'Margin sandwich tanpa topping hanya 21,3% sampai 25,5%',
  'Matcha dan Durian memerlukan modal es krim lebih besar, sehingga persentase marginnya paling rendah',
  'Pasokan es krim tidak stabil dan tim tidak punya cadangan, sehingga sebagian pesanan PO gagal terkirim pada hari Market Day',
  'Tim belum membatasi PO sesuai stok',
];
