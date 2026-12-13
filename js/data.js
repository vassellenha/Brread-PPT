export const STEPS = [
  ['Penyimpanan', 'Seluruh bahan dan kemasan disimpan dalam cooler box sebelum stan dibuka. Uji ketahanan es dilakukan pada 2 Desember.'],
  ['Pemesanan', 'Pesanan diterima melalui Brread! Studio (dengan pilihan tanggal pengambilan) maupun langsung di stan.'],
  ['Konfirmasi', 'Admin mengonfirmasi pesanan melalui WhatsApp dan mengirimkan QRIS. Pembayaran diterima melalui DANA Bisnis atau tunai.'],
  ['Produksi', 'Roti dilipat mengelilingi satu slab es krim, topping ditambahkan sesuai pilihan, kemudian dikemas dalam box kraft.'],
  ['Pengambilan', 'Pembeli mengambil pesanan dan status pada situs berubah menjadi selesai. Pembagian peran: pembelanja bahan, admin PO, pemegang kas & QRIS, serta pengantar pesanan.'],
];
export const TL = [
  ['29 Nov', 'Pre-order', 'Pre-order Batch 1 dibuka melalui pesan siaran dan poster digital. Pembeli memilih roti, rasa, dan topping, kemudian memperoleh jadwal pengambilan.'],
  ['Rabu, 2 Des', 'Uji coba', 'Pesanan PO diantarkan langsung kepada pembeli di kampus sekaligus untuk menguji ketahanan es krim.'],
  ['Kamis, 3 Des', 'Market Day', 'Stan BT37, Gedung Stasiun Bumi, Telkom University Jakarta. Jam operasional 08.30 – 16.00 WIB.'],
  ['Sepanjang pekan', 'Promosi', 'Kanal Instagram @brread.official, poster A1 (biaya cetak Rp 24.000) dengan penawaran harga mulai Rp 10.000, serta dekorasi booth.'],
];
export const FLIP = [
  ['Pasokan es krim eceran terbatas dan variasi rasa tidak menentu', 'Pembeli ditawarkan penggantian rasa atau jadwal. Seluruh pesanan akhirnya tetap dipenuhi.'],
  ['Sebagian stok es krim mencair saat persiapan', 'Stok dibeli ulang dengan memprioritaskan rasa yang telah dipesan melalui PO.'],
  ['Kemasan tersisa 34 buah dengan minimum pembelian 50 buah', 'PO diprioritaskan, produksi dibatasi sesuai jumlah kemasan, dan pembelian kemasan tambahan direncanakan.'],
  ['Es krim harus tetap beku sepanjang jam operasional', 'Penyimpanan menggunakan cooler box Lion Star 5,5 L dan es batu. Uji ketahanan es pada 2 Des menggunakan es batu dan garam.'],
];
export const SEG1 = [
  { n: 'Es krim', v: 416500, c: '#e0445f', d: [['Neapolitan · 31', 170500], ['Chocolate · 17', 93500], ['Es Teler · 10', 55000], ['Matcha · 7', 52500], ['Durian · 6', 45000]] },
  { n: 'Roti', v: 92500, c: '#f6a43c', d: [['Roti tawar jumbo · 5 bungkus', 92500], ['@Rp 18.500, isi 15 lembar', null]] },
  { n: 'Box', v: 71500, c: '#5aa7e0', d: [['Box roti kraft laminasi · 100', 71500], ['Rp 715 per box', null]] },
  { n: 'Topping', v: 46000, c: '#f7a3b6', d: [['Saus cokelat · 4', 23600], ['Marshmallow (Chomp Chomp)', 10400], ['Yupi Bears (diskon)', 6000], ['Sprinkles', 6000]] },
  { n: 'Operasional', v: 28500, c: '#b9dfa0', d: [['Print poster A1', 24000], ['Tas ramah lingkungan', 4500]] },
];
export const SEG2 = [
  { n: 'Rasa dasar + topping', v: 520000, c: '#e0445f', d: [['39 porsi · Rp 12.000–16.000', null]] },
  { n: 'Matcha/Durian + topping', v: 137000, c: '#f6a43c', d: [['9 porsi · Rp 14.000–17.000', null]] },
  { n: 'Roti + rasa dasar', v: 190000, c: '#5aa7e0', d: [['19 porsi · Rp 10.000', null]] },
  { n: 'Roti + Matcha/Durian', v: 48000, c: '#b9dfa0', d: [['4 porsi · Rp 12.000', null]] },
  { n: 'Tambahan', v: 16000, c: '#f7a3b6', d: [['di luar porsi', null]] },
];
export const FB = [
  ['Neapolitan', 31, 372000, 31, 209000], ['Chocolate', 17, 209000], ['Es Teler', 10, 129000], ['Matcha', 7, 102000], ['Durian Musang King', 6, 83000],
].map((r) => ({ n: r[0], porsi: r[1], rev: r[2] }));
export const FB_COL = ['#ec8aa0', '#7aa7e0', '#f3a95f', '#8fc27a', '#f0cf5a'];
export const WF = [
  ['Pendapatan', 0, 911000, '#5aa7e0', 'Pendapatan Rp 911.000 dari 71 porsi, terdiri dari DANA Bisnis Rp 747.000 dan penjualan tunai Market Day Rp 164.000.'],
  ['HPP', 305235, 605765, '#6b2a14', 'Pembelian bahan Rp 626.500 dikurangi sisa stok Rp 20.735 menghasilkan HPP Rp 605.765, atau 66,5% dari penjualan.'],
  ['Laba kotor', 0, 305235, '#f7a3b6', 'Margin laba kotor 33,5%, atau rata-rata Rp 4.299 per porsi (harga jual Rp 12.831 dikurangi HPP Rp 8.532).'],
  ['Biaya operasional', 276735, 28500, '#6b2a14', 'Poster A1 Rp 24.000 dan tas Rp 4.500, setara 3,1% dari penjualan.'],
  ['Laba bersih', 0, 276735, '#e0445f', 'Margin laba bersih 30,4% dan ROI 55,3% atas modal Rp 500.000. Pajak, honor, dan transportasi tidak dicatat karena tidak tersedia datanya.'],
];
export const TODO = [
  ['Pertahankan pilihan topping', 'menambah penjualan Rp 159.000 dari belanja Rp 46.000'],
  ['Sesuaikan harga Matcha/Durian menjadi Rp 13.000', 'margin meningkat dari 21,3% menjadi 27,3%'],
  ['Beli es krim sesuai jumlah PO per rasa', 'melalui pemasok tetap agar ketersediaan rasa terjamin'],
  ['Perluas pre-order melalui Brread! Studio', 'produksi direncanakan berdasarkan pesanan masuk'],
  ['Gunakan kembali peralatan penyimpanan dingin', ''],
  ['Batasi PO sesuai stok yang tersedia', 'sediakan cadangan 10% untuk pesanan yang gagal'],
  ['Simpan seluruh nota pembelian', 'agar pencatatan HPP lebih akurat'],
];
export const TEAM = [
  ['Rizky Sandi Pratama', '102042300134', 'Ketua'], ['Vassell Enha Atthayya', '102042300140'], ['Evan Octavianus Haryo Handoko', '102042300125'],
  ['Muhammad Jordan', '102042300144'], ['Bhisma Abimanyu Putra Setiawan', '102042400029'], ['Dhimas Aqillah Syah', '102042400070'],
  ['Herlandito Ibnu Chandra', '102042400076'], ['Muhammad Rafa Irhamsyah', '102042400087'], ['Rafy Aderahma Putra', '102042400140'],
];
export const GOOD = [
  'Konsep produk yang dapat disusun sendiri menjadi pembeda dari es krim konvensional',
  'Situs pemesanan, QRIS, dan pelacakan status membuat pencatatan pesanan tertib',
  'HPP dihitung dari harga beli aktual sehingga penetapan harga jual memiliki dasar yang jelas',
  'Pre-order dan uji coba menunjukkan adanya minat pembeli untuk memesan lebih dahulu',
  'Pada pesanan yang gagal terkirim, tim menyampaikan permohonan maaf dan tetap memenuhi pesanan',
];
export const BAD = [
  'Margin produk tanpa topping relatif tipis, yaitu 21,3% – 25,5%',
  'Matcha dan Durian bermodal lebih besar sehingga persentase marginnya paling rendah',
  'Pasokan es krim belum stabil dan belum ada cadangan, sehingga sebagian PO gagal terkirim',
  'Jumlah PO belum dibatasi sesuai stok dan jumlah kemasan',
];
