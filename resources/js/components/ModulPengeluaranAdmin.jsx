import React, { useState, useEffect, useCallback } from 'react';
import {
  Receipt,
  Calendar,
  FileText,
  Layers,
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  Printer,
  Download,
  RefreshCw,
  X,
  Upload,
  Settings2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ambilRingkasanPengeluaranApi,
  ambilDaftarPengeluaranApi,
  ambilDetailPengeluaranApi,
  tambahPengeluaranApi,
  perbaruiPengeluaranApi,
  hapusPengeluaranApi,
  ambilBlobBuktiPengeluaranApi,
  ambilDaftarKategoriPengeluaranApi,
  tambahKategoriPengeluaranApi,
  perbaruiKategoriPengeluaranApi,
  ambilLaporanPengeluaranPeriodeApi,
} from '../services/layananAdmin';

export default function ModulPengeluaranAdmin({ tampilkanNotif, formatRupiah, formatTanggalIndo }) {
  const tahunSekarang = new Date().getFullYear();
  const bulanSekarang = new Date().getMonth() + 1;

  const [ringkasan, setRingkasan] = useState({
    total_pemasukan: 0,
    total_pengeluaran: 0,
    selisih: 0,
    jumlah_transaksi: 0,
  });

  const [daftarPengeluaran, setDaftarPengeluaran] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [sedangMemuat, setSedangMemuat] = useState(false);

  const [daftarKategori, setDaftarKategori] = useState([]);

  const [filter, setFilter] = useState({
    cari: '',
    kategori_id: 'semua',
    bulan: 'semua',
    tahun: 'semua',
    tanggal_mulai: '',
    tanggal_akhir: '',
    urutan: 'terbaru',
    page: 1,
    per_page: 10,
  });

  // Modal states
  const [modalFormBuka, setModalFormBuka] = useState(false);
  const [modeEditId, setModeEditId] = useState(null);
  const [sedangSimpan, setSedangSimpan] = useState(false);
  const [formDataState, setFormDataState] = useState({
    tanggal_pengeluaran: new Date().toISOString().slice(0, 10),
    kategori_pengeluaran_id: '',
    nama_pengeluaran: '',
    deskripsi: '',
    nominal: '',
    penerima_vendor: '',
    metode_pembayaran: 'Tunai',
    bukti_file: null,
  });

  const [modalDetail, setModalDetail] = useState(null);
  const [buktiPreview, setBuktiPreview] = useState({ loading: false, url: null, mime: '' });

  const [modalHapus, setModalHapus] = useState(null);

  const [modalKategoriBuka, setModalKategoriBuka] = useState(false);
  const [namaKategoriBaru, setNamaKategoriBaru] = useState('');
  const [editKategori, setEditKategori] = useState(null);

  // Laporan Periode & Export
  const [modalLaporanBuka, setModalLaporanBuka] = useState(false);
  const [filterLaporan, setFilterLaporan] = useState({
    tipe_periode: 'bulanan',
    tanggal: new Date().toISOString().slice(0, 10),
    bulan: bulanSekarang,
    tahun: tahunSekarang,
    tanggal_mulai: '',
    tanggal_akhir: '',
    kategori_id: 'semua',
  });
  const [dataLaporan, setDataLaporan] = useState(null);
  const [memuatLaporan, setMemuatLaporan] = useState(false);

  const muatSemua = useCallback(async () => {
    setSedangMemuat(true);
    try {
      const [resRing, resList, resKat] = await Promise.all([
        ambilRingkasanPengeluaranApi(filter),
        ambilDaftarPengeluaranApi(filter),
        ambilDaftarKategoriPengeluaranApi(),
      ]);

      if (resRing.sukses && resRing.data?.ringkasan) {
        setRingkasan(resRing.data.ringkasan);
      }
      if (resList.sukses) {
        setDaftarPengeluaran(resList.data || []);
        if (resList.pagination) setPagination(resList.pagination);
      }
      if (resKat.sukses) {
        setDaftarKategori(resKat.data || []);
      }
    } catch (e) {
      tampilkanNotif('error', 'Gagal memuat data pengeluaran.');
    } finally {
      setSedangMemuat(false);
    }
  }, [filter]);

  useEffect(() => {
    muatSemua();
  }, [muatSemua]);

  const kategoriAktifList = daftarKategori.filter((k) => k.status_aktif);

  const bukaModalTambah = () => {
    setModeEditId(null);
    setFormDataState({
      tanggal_pengeluaran: new Date().toISOString().slice(0, 10),
      kategori_pengeluaran_id: kategoriAktifList[0]?.id ? String(kategoriAktifList[0].id) : '',
      nama_pengeluaran: '',
      deskripsi: '',
      nominal: '',
      penerima_vendor: '',
      metode_pembayaran: 'Tunai',
      bukti_file: null,
    });
    setModalFormBuka(true);
  };

  const bukaModalEdit = (item) => {
    setModeEditId(item.id);
    setFormDataState({
      tanggal_pengeluaran: String(item.tanggal_pengeluaran || '').slice(0, 10),
      kategori_pengeluaran_id: String(item.kategori_pengeluaran_id || ''),
      nama_pengeluaran: item.nama_pengeluaran || '',
      deskripsi: item.deskripsi || '',
      nominal: String(item.nominal || ''),
      penerima_vendor: item.penerima_vendor || '',
      metode_pembayaran: item.metode_pembayaran || 'Tunai',
      bukti_file: null,
    });
    setModalFormBuka(true);
  };

  const simpanPengeluaran = async (e) => {
    e.preventDefault();
    const nominalAngka = Number(String(formDataState.nominal).replace(/[^0-9]/g, ''));
    if (!nominalAngka || nominalAngka <= 0) {
      tampilkanNotif('error', 'Nominal pengeluaran harus lebih besar dari Rp 0.');
      return;
    }
    if (!formDataState.kategori_pengeluaran_id) {
      tampilkanNotif('error', 'Silakan pilih kategori pengeluaran.');
      return;
    }

    setSedangSimpan(true);
    try {
      const fd = new FormData();
      fd.append('tanggal_pengeluaran', formDataState.tanggal_pengeluaran);
      fd.append('kategori_pengeluaran_id', formDataState.kategori_pengeluaran_id);
      fd.append('nama_pengeluaran', formDataState.nama_pengeluaran.trim());
      fd.append('deskripsi', formDataState.deskripsi || '');
      fd.append('nominal', String(nominalAngka));
      fd.append('penerima_vendor', formDataState.penerima_vendor || '');
      fd.append('metode_pembayaran', formDataState.metode_pembayaran || 'Tunai');
      if (formDataState.bukti_file) {
        fd.append('bukti_pengeluaran', formDataState.bukti_file);
      }

      const res = modeEditId
        ? await perbaruiPengeluaranApi(modeEditId, fd)
        : await tambahPengeluaranApi(fd);

      if (res.sukses) {
        tampilkanNotif('sukses', res.pesan || 'Pengeluaran berhasil disimpan.');
        setModalFormBuka(false);
        muatSemua();
      } else {
        tampilkanNotif('error', res.pesan || 'Gagal menyimpan pengeluaran.');
      }
    } catch (err) {
      tampilkanNotif('error', 'Terjadi kesalahan saat menyimpan data.');
    } finally {
      setSedangSimpan(false);
    }
  };

  const bukaModalDetail = async (item) => {
    setModalDetail(item);
    setBuktiPreview({ loading: false, url: null, mime: '' });
    const res = await ambilDetailPengeluaranApi(item.id);
    if (res.sukses && res.data) {
      setModalDetail(res.data);
      if (res.data.bukti_pengeluaran) {
        setBuktiPreview({ loading: true, url: null, mime: '' });
        const b = await ambilBlobBuktiPengeluaranApi(res.data.id);
        if (b.sukses) {
          setBuktiPreview({ loading: false, url: b.url, mime: b.mime });
        } else {
          setBuktiPreview({ loading: false, url: null, mime: '' });
        }
      }
    }
  };

  const tutupModalDetail = () => {
    if (buktiPreview.url) URL.revokeObjectURL(buktiPreview.url);
    setBuktiPreview({ loading: false, url: null, mime: '' });
    setModalDetail(null);
  };

  const konfirmasiHapus = async () => {
    if (!modalHapus) return;
    const res = await hapusPengeluaranApi(modalHapus.id);
    if (res.sukses) {
      tampilkanNotif('sukses', res.pesan || 'Pengeluaran berhasil diarsipkan.');
      setModalHapus(null);
      muatSemua();
    } else {
      tampilkanNotif('error', res.pesan || 'Gagal menghapus pengeluaran.');
    }
  };

  const simpanKategoriBaru = async (e) => {
    e.preventDefault();
    if (!namaKategoriBaru.trim()) return;
    const res = await tambahKategoriPengeluaranApi({ nama_kategori: namaKategoriBaru.trim() });
    if (res.sukses) {
      tampilkanNotif('sukses', res.pesan);
      setNamaKategoriBaru('');
      muatSemua();
    } else {
      tampilkanNotif('error', res.pesan);
    }
  };

  const simpanEditKategori = async (kat, toggleAktif = null) => {
    const res = await perbaruiKategoriPengeluaranApi(kat.id, {
      nama_kategori: kat.nama_kategori,
      status_aktif: toggleAktif !== null ? toggleAktif : kat.status_aktif,
    });
    if (res.sukses) {
      tampilkanNotif('sukses', res.pesan);
      setEditKategori(null);
      muatSemua();
    } else {
      tampilkanNotif('error', res.pesan);
    }
  };

  const muatLaporanPeriode = async (customFilter = filterLaporan) => {
    setMemuatLaporan(true);
    const res = await ambilLaporanPengeluaranPeriodeApi(customFilter);
    setMemuatLaporan(false);
    if (res.sukses && res.data) {
      setDataLaporan(res.data);
    } else {
      tampilkanNotif('error', res.pesan || 'Gagal memuat laporan.');
    }
  };

  const bukaLaporanModal = () => {
    setModalLaporanBuka(true);
    muatLaporanPeriode(filterLaporan);
  };

  const cetakPdfLaporan = () => {
    if (!dataLaporan) return;
    const w = window.open('', '_blank', 'width=960,height=720');
    if (!w) {
      tampilkanNotif('error', 'Popup diblokir browser. Izinkan popup untuk mencetak PDF.');
      return;
    }

    const barisRincian = (dataLaporan.rincian || [])
      .map(
        (r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${formatTanggalIndo(r.tanggal_pengeluaran)}</td>
        <td>${r.kode_pengeluaran || '-'}</td>
        <td>${r.nama_pengeluaran}</td>
        <td>${r.kategori?.nama_kategori || '-'}</td>
        <td>${r.penerima_vendor || '-'}</td>
        <td>${r.metode_pembayaran || '-'}</td>
        <td style="text-align:right;font-weight:600">${formatRupiah(r.nominal)}</td>
      </tr>`
      )
      .join('');

    const barisRekap = (dataLaporan.rekap_kategori || [])
      .map(
        (k) => `
      <tr>
        <td>${k.nama_kategori}</td>
        <td style="text-align:center">${k.jumlah_transaksi}</td>
        <td style="text-align:center">${k.persentase}%</td>
        <td style="text-align:right;font-weight:600">${formatRupiah(k.total_nominal)}</td>
      </tr>`
      )
      .join('');

    w.document.write(`<!doctype html>
<html>
<head>
  <title>Laporan Pengeluaran - SD Qita Purwokerto</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0F172A; margin: 28px; font-size: 12px; }
    .header { border-bottom: 2px solid #166534; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { margin: 0; font-size: 18px; color: #166534; }
    h2 { margin: 4px 0 0; font-size: 14px; color: #1E293B; }
    .meta { font-size: 11px; color: #475569; text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 18px; }
    th, td { border: 1px solid #CBD5E1; padding: 7px 8px; text-align: left; }
    th { background: #F0FDF4; color: #166534; font-weight: 700; }
    .total-box { background: #F0FDF4; border: 1px solid #BBF7D0; padding: 10px 14px; border-radius: 6px; font-size: 14px; font-weight: 700; color: #166534; text-align: right; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>SD QITA PURWOKERTO</h1>
      <h2>${dataLaporan.judul_laporan}</h2>
    </div>
    <div class="meta">
      <div><strong>Periode:</strong> ${dataLaporan.periode_label}</div>
      <div><strong>Tanggal Cetak:</strong> ${dataLaporan.tanggal_pembuatan}</div>
    </div>
  </div>
  <strong>Rincian Pengeluaran</strong>
  <table>
    <thead>
      <tr><th>No</th><th>Tanggal</th><th>Kode</th><th>Nama Pengeluaran</th><th>Kategori</th><th>Penerima/Vendor</th><th>Metode</th><th style="text-align:right">Nominal</th></tr>
    </thead>
    <tbody>${barisRincian || '<tr><td colspan="8" style="text-align:center">Tidak ada data pengeluaran pada periode ini.</td></tr>'}</tbody>
  </table>
  <strong>Rekapitulasi Per Kategori</strong>
  <table>
    <thead>
      <tr><th>Kategori</th><th style="text-align:center">Jumlah Transaksi</th><th style="text-align:center">Porsi</th><th style="text-align:right">Total</th></tr>
    </thead>
    <tbody>${barisRekap || '<tr><td colspan="4" style="text-align:center">-</td></tr>'}</tbody>
  </table>
  <div class="total-box">Total Keseluruhan Pengeluaran: ${formatRupiah(dataLaporan.total_pengeluaran)}</div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    w.document.close();
  };

  const eksporExcelLaporan = () => {
    if (!dataLaporan) return;
    const barisRincian = (dataLaporan.rincian || [])
      .map(
        (r, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${String(r.tanggal_pengeluaran || '').slice(0, 10)}</td>
        <td>${r.kode_pengeluaran || ''}</td>
        <td>${r.nama_pengeluaran || ''}</td>
        <td>${r.kategori?.nama_kategori || ''}</td>
        <td>${r.penerima_vendor || ''}</td>
        <td>${r.metode_pembayaran || ''}</td>
        <td>${r.nominal || 0}</td>
      </tr>`
      )
      .join('');

    const barisRekap = (dataLaporan.rekap_kategori || [])
      .map(
        (k) => `
      <tr>
        <td colspan="4">${k.nama_kategori}</td>
        <td colspan="2">${k.jumlah_transaksi} transaksi (${k.persentase}%)</td>
        <td colspan="2">${k.total_nominal}</td>
      </tr>`
      )
      .join('');

    const htmlExcel = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <tr><th colspan="8" style="font-size:14pt;background:#166534;color:#FFFFFF">SD QITA PURWOKERTO - LAPORAN PENGELUARAN</th></tr>
          <tr><td colspan="4"><strong>Periode:</strong> ${dataLaporan.periode_label}</td><td colspan="4"><strong>Tanggal Cetak:</strong> ${dataLaporan.tanggal_pembuatan}</td></tr>
          <tr><th>No</th><th>Tanggal</th><th>Kode</th><th>Nama Pengeluaran</th><th>Kategori</th><th>Penerima / Vendor</th><th>Metode</th><th>Nominal (Rp)</th></tr>
          ${barisRincian}
          <tr><th colspan="7" style="text-align:right">TOTAL KESELURUHAN</th><th>${dataLaporan.total_pengeluaran}</th></tr>
          <tr><td colspan="8"></td></tr>
          <tr><th colspan="8" style="background:#F0FDF4">REKAPITULASI PER KATEGORI</th></tr>
          ${barisRekap}
        </table>
      </body>
      </html>`;

    const blob = new Blob([htmlExcel], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Pengeluaran_SD_Qita_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    tampilkanNotif('sukses', 'File Excel laporan pengeluaran berhasil diunduh.');
  };

  const formatRibuanInput = (val) => {
    const digits = String(val || '').replace(/[^0-9]/g, '');
    if (!digits) return '';
    return new Intl.NumberFormat('id-ID').format(Number(digits));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Halaman */}
      <div className="sd-admin-card" style={{ marginBottom: 0 }}>
        <div className="sd-admin-card-header" style={{ marginBottom: 0 }}>
          <div>
            <h3 className="sd-admin-card-title" style={{ fontSize: '1.15rem' }}>Laporan Pengeluaran</h3>
            <p className="sd-admin-card-subtitle">
              Pencatatan dan monitoring penggunaan dana operasional sekolah.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setModalKategoriBuka(true)} className="sd-btn sd-btn-secondary">
              <Settings2 size={15} />
              <span>Kelola Kategori</span>
            </button>
            <button type="button" onClick={bukaLaporanModal} className="sd-btn sd-btn-secondary">
              <Printer size={15} />
              <span>Laporan & Ekspor</span>
            </button>
            <button type="button" onClick={bukaModalTambah} className="sd-btn sd-btn-primary">
              <Plus size={15} />
              <span>Tambah Pengeluaran</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 Kartu Ringkasan Keuangan */}
      <div className="sd-admin-stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 0 }}>
        <div className="sd-admin-stat-card">
          <div className="sd-admin-stat-top">
            <span className="sd-admin-stat-label">Total Pemasukan</span>
            <div className="sd-admin-stat-icon-wrap sd-admin-stat-icon-emerald">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="sd-admin-stat-value" style={{ color: '#16A34A' }}>
            {formatRupiah(ringkasan.total_pemasukan)}
          </div>
          <div className="sd-admin-stat-desc">Pembayaran tagihan & PPDB terverifikasi</div>
        </div>

        <div className="sd-admin-stat-card">
          <div className="sd-admin-stat-top">
            <span className="sd-admin-stat-label">Total Pengeluaran</span>
            <div className="sd-admin-stat-icon-wrap sd-admin-stat-icon-amber">
              <Receipt size={20} />
            </div>
          </div>
          <div className="sd-admin-stat-value" style={{ color: '#DC2626' }}>
            {formatRupiah(ringkasan.total_pengeluaran)}
          </div>
          <div className="sd-admin-stat-desc">Sesuai filter periode aktif</div>
        </div>

        <div className="sd-admin-stat-card">
          <div className="sd-admin-stat-top">
            <span className="sd-admin-stat-label">Selisih Pemasukan & Pengeluaran</span>
            <div className="sd-admin-stat-icon-wrap sd-admin-stat-icon-blue">
              <Layers size={20} />
            </div>
          </div>
          <div
            className="sd-admin-stat-value"
            style={{ color: Number(ringkasan.selisih || 0) >= 0 ? '#166534' : '#DC2626' }}
          >
            {formatRupiah(ringkasan.selisih)}
          </div>
          <div className="sd-admin-stat-desc">Rekap transaksi tercatat (bukan rekonsiliasi bank)</div>
        </div>
      </div>

      {/* Tabel Riwayat Pengeluaran */}
      <div className="sd-admin-card" style={{ marginBottom: 0 }}>
        <div className="sd-admin-card-header">
          <div>
            <h3 className="sd-admin-card-title">Riwayat Pengeluaran Sekolah</h3>
            <p className="sd-admin-card-subtitle">Total {pagination.total} transaksi ditemukan</p>
          </div>
          <button type="button" onClick={muatSemua} className="sd-btn sd-btn-secondary sd-btn-sm">
            <RefreshCw size={14} />
            <span>Segarkan</span>
          </button>
        </div>

        {/* Toolbar Pencarian & Filter */}
        <div className="sd-admin-toolbar" style={{ flexWrap: 'wrap', gap: '10px' }}>
          <div className="sd-admin-search-box" style={{ minWidth: '220px' }}>
            <Search size={16} style={{ color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Cari nama pengeluaran, kode, vendor..."
              value={filter.cari}
              onChange={(e) => setFilter({ ...filter, cari: e.target.value, page: 1 })}
              className="sd-admin-search-input"
            />
          </div>

          <div className="sd-admin-filter-group" style={{ flexWrap: 'wrap', gap: '8px' }}>
            <select
              value={filter.kategori_id}
              onChange={(e) => setFilter({ ...filter, kategori_id: e.target.value, page: 1 })}
              className="sd-admin-select"
            >
              <option value="semua">Semua Kategori</option>
              {daftarKategori.map((k) => (
                <option key={k.id} value={k.id}>{k.nama_kategori}</option>
              ))}
            </select>

            <select
              value={filter.bulan}
              onChange={(e) => setFilter({ ...filter, bulan: e.target.value, page: 1 })}
              className="sd-admin-select"
            >
              <option value="semua">Semua Bulan</option>
              {['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].map((b, i) => (
                <option key={b} value={i + 1}>{b}</option>
              ))}
            </select>

            <select
              value={filter.tahun}
              onChange={(e) => setFilter({ ...filter, tahun: e.target.value, page: 1 })}
              className="sd-admin-select"
            >
              <option value="semua">Semua Tahun</option>
              {[tahunSekarang + 1, tahunSekarang, tahunSekarang - 1].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            <input
              type="date"
              value={filter.tanggal_mulai}
              onChange={(e) => setFilter({ ...filter, tanggal_mulai: e.target.value, page: 1 })}
              className="sd-admin-select"
              title="Dari tanggal"
            />
            <input
              type="date"
              value={filter.tanggal_akhir}
              onChange={(e) => setFilter({ ...filter, tanggal_akhir: e.target.value, page: 1 })}
              className="sd-admin-select"
              title="Sampai tanggal"
            />

            <select
              value={filter.urutan}
              onChange={(e) => setFilter({ ...filter, urutan: e.target.value, page: 1 })}
              className="sd-admin-select"
            >
              <option value="terbaru">Terbaru</option>
              <option value="terlama">Terlama</option>
            </select>
          </div>
        </div>

        <div className="sd-admin-table-container">
          <table className="sd-admin-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Tanggal</th>
                <th>Nama Pengeluaran</th>
                <th>Kategori</th>
                <th>Penerima / Vendor</th>
                <th>Nominal</th>
                <th>Metode</th>
                <th>Bukti</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sedangMemuat ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '28px', color: '#64748B' }}>
                    Memuat data pengeluaran...
                  </td>
                </tr>
              ) : daftarPengeluaran.length > 0 ? (
                daftarPengeluaran.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{(pagination.current_page - 1) * pagination.per_page + idx + 1}</td>
                    <td>{formatTanggalIndo(item.tanggal_pengeluaran)}</td>
                    <td>
                      <strong style={{ color: '#0F172A', display: 'block' }}>{item.nama_pengeluaran}</strong>
                      <span style={{ fontSize: '0.72rem', color: '#64748B', fontFamily: 'monospace' }}>{item.kode_pengeluaran}</span>
                    </td>
                    <td>
                      <span className="sd-badge sd-badge-info">{item.kategori?.nama_kategori || '-'}</span>
                    </td>
                    <td>{item.penerima_vendor || '-'}</td>
                    <td><strong style={{ color: '#166534' }}>{formatRupiah(item.nominal)}</strong></td>
                    <td>{item.metode_pembayaran || '-'}</td>
                    <td>
                      {item.bukti_pengeluaran ? (
                        <button type="button" onClick={() => bukaModalDetail(item)} className="sd-btn sd-btn-secondary sd-btn-sm" title="Lihat Bukti">
                          <ExternalLink size={13} />
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.74rem', color: '#94A3B8' }}>-</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button type="button" onClick={() => bukaModalDetail(item)} className="sd-btn sd-btn-secondary sd-btn-sm" title="Detail">
                          <Eye size={13} />
                        </button>
                        <button type="button" onClick={() => bukaModalEdit(item)} className="sd-btn sd-btn-secondary sd-btn-sm" title="Edit">
                          <Edit3 size={13} />
                        </button>
                        <button type="button" onClick={() => setModalHapus(item)} className="sd-btn sd-btn-danger sd-btn-sm" title="Arsipkan / Hapus">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: '#94A3B8' }}>
                    Belum ada catatan pengeluaran yang sesuai filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.last_page > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px', fontSize: '0.82rem', color: '#64748B' }}>
            <span>Halaman {pagination.current_page} dari {pagination.last_page}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                disabled={pagination.current_page <= 1}
                onClick={() => setFilter({ ...filter, page: pagination.current_page - 1 })}
                className="sd-btn sd-btn-secondary sd-btn-sm"
              >
                <ChevronLeft size={14} /> Sebelumnya
              </button>
              <button
                type="button"
                disabled={pagination.current_page >= pagination.last_page}
                onClick={() => setFilter({ ...filter, page: pagination.current_page + 1 })}
                className="sd-btn sd-btn-secondary sd-btn-sm"
              >
                Berikutnya <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL TAMBAH / EDIT PENGELUARAN */}
      {modalFormBuka && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalFormBuka(false)}>
          <div className="sd-admin-modal" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">{modeEditId ? 'Edit Catatan Pengeluaran' : 'Tambah Pengeluaran Baru'}</h3>
              <button type="button" onClick={() => setModalFormBuka(false)} className="sd-admin-toggle-sidebar-btn">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={simpanPengeluaran}>
              <div className="sd-admin-modal-body" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Tanggal Pengeluaran *</label>
                    <input
                      type="date"
                      required
                      value={formDataState.tanggal_pengeluaran}
                      onChange={(e) => setFormDataState({ ...formDataState, tanggal_pengeluaran: e.target.value })}
                      className="sd-form-input"
                    />
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Kategori Pengeluaran *</label>
                    <select
                      required
                      value={formDataState.kategori_pengeluaran_id}
                      onChange={(e) => setFormDataState({ ...formDataState, kategori_pengeluaran_id: e.target.value })}
                      className="sd-form-select"
                    >
                      <option value="">-- Pilih Kategori --</option>
                      {kategoriAktifList.map((k) => (
                        <option key={k.id} value={k.id}>{k.nama_kategori}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Pengeluaran *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pembelian Kertas HVS & Tinta Printer"
                    value={formDataState.nama_pengeluaran}
                    onChange={(e) => setFormDataState({ ...formDataState, nama_pengeluaran: e.target.value })}
                    className="sd-form-input"
                  />
                </div>

                <div className="sd-form-grid-2">
                  <div className="sd-form-group">
                    <label className="sd-form-label">Nominal Pengeluaran (Rp) *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      placeholder="Contoh: 100.000"
                      value={formatRibuanInput(formDataState.nominal)}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
                        setFormDataState({ ...formDataState, nominal: digitsOnly });
                      }}
                      className="sd-form-input"
                    />
                    {Number(formDataState.nominal) > 0 && (
                      <span style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 600 }}>
                        {formatRupiah(formDataState.nominal)}
                      </span>
                    )}
                  </div>
                  <div className="sd-form-group">
                    <label className="sd-form-label">Metode Pembayaran</label>
                    <select
                      value={formDataState.metode_pembayaran}
                      onChange={(e) => setFormDataState({ ...formDataState, metode_pembayaran: e.target.value })}
                      className="sd-form-select"
                    >
                      <option value="Tunai">Tunai</option>
                      <option value="Transfer Bank">Transfer Bank</option>
                      <option value="QRIS">QRIS</option>
                      <option value="Debit / Lainnya">Debit / Lainnya</option>
                    </select>
                  </div>
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Nama Penerima / Vendor</label>
                  <input
                    type="text"
                    placeholder="Contoh: Toko ATK Jaya Purwokerto"
                    value={formDataState.penerima_vendor}
                    onChange={(e) => setFormDataState({ ...formDataState, penerima_vendor: e.target.value })}
                    className="sd-form-input"
                  />
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Deskripsi / Keterangan</label>
                  <textarea
                    rows={3}
                    placeholder="Keterangan tambahan penggunaan dana..."
                    value={formDataState.deskripsi}
                    onChange={(e) => setFormDataState({ ...formDataState, deskripsi: e.target.value })}
                    className="sd-form-input"
                  />
                </div>

                <div className="sd-form-group">
                  <label className="sd-form-label">Bukti Pengeluaran (Foto Nota / Kuitansi / PDF, Maks. 5 MB)</label>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) => setFormDataState({ ...formDataState, bukti_file: e.target.files?.[0] || null })}
                    className="sd-form-input"
                  />
                </div>
              </div>
              <div className="sd-admin-modal-footer">
                <button type="button" onClick={() => setModalFormBuka(false)} className="sd-btn sd-btn-secondary">Batal</button>
                <button type="submit" disabled={sedangSimpan} className="sd-btn sd-btn-primary">
                  {sedangSimpan ? 'Menyimpan...' : modeEditId ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETAIL PENGELUARAN */}
      {modalDetail && (
        <div className="sd-admin-modal-backdrop" onClick={tutupModalDetail}>
          <div className="sd-admin-modal" style={{ maxWidth: '620px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Detail Pengeluaran — {modalDetail.kode_pengeluaran}</h3>
              <button type="button" onClick={tutupModalDetail} className="sd-admin-toggle-sidebar-btn"><X size={18} /></button>
            </div>
            <div className="sd-admin-modal-body" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.84rem', marginBottom: '16px' }}>
                <div><span style={{ color: '#64748B' }}>Tanggal:</span><br /><strong>{formatTanggalIndo(modalDetail.tanggal_pengeluaran)}</strong></div>
                <div><span style={{ color: '#64748B' }}>Kategori:</span><br /><strong>{modalDetail.kategori?.nama_kategori || '-'}</strong></div>
                <div><span style={{ color: '#64748B' }}>Nama Pengeluaran:</span><br /><strong>{modalDetail.nama_pengeluaran}</strong></div>
                <div><span style={{ color: '#64748B' }}>Nominal:</span><br /><strong style={{ color: '#166534', fontSize: '1rem' }}>{formatRupiah(modalDetail.nominal)}</strong></div>
                <div><span style={{ color: '#64748B' }}>Penerima / Vendor:</span><br /><strong>{modalDetail.penerima_vendor || '-'}</strong></div>
                <div><span style={{ color: '#64748B' }}>Metode Pembayaran:</span><br /><strong>{modalDetail.metode_pembayaran || '-'}</strong></div>
                <div><span style={{ color: '#64748B' }}>Dicatat Oleh:</span><br /><strong>{modalDetail.dicatat_oleh || '-'}</strong></div>
                <div><span style={{ color: '#64748B' }}>Waktu Pencatatan:</span><br /><strong>{String(modalDetail.created_at || '').replace('T', ' ').slice(0, 19)}</strong></div>
                {modalDetail.diubah_oleh && (
                  <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748B' }}>Terakhir Diubah:</span> <strong>{modalDetail.diubah_oleh}</strong> ({String(modalDetail.updated_at || '').replace('T', ' ').slice(0, 19)})</div>
                )}
                <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748B' }}>Deskripsi:</span><br /><span>{modalDetail.deskripsi || '-'}</span></div>
              </div>

              {modalDetail.bukti_pengeluaran && (
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
                  <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: '8px' }}>
                    Bukti Pengeluaran ({modalDetail.bukti_nama_asli || 'Terlampir'})
                  </strong>
                  {buktiPreview.loading ? (
                    <div style={{ color: '#64748B', fontSize: '0.8rem' }}>Memuat bukti...</div>
                  ) : buktiPreview.url ? (
                    buktiPreview.mime.includes('pdf') ? (
                      <a href={buktiPreview.url} target="_blank" rel="noreferrer" className="sd-btn sd-btn-primary sd-btn-sm">
                        <ExternalLink size={14} /> Buka Dokumen PDF
                      </a>
                    ) : (
                      <img src={buktiPreview.url} alt="Bukti Pengeluaran" style={{ maxWidth: '100%', maxHeight: '320px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                    )
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: '#DC2626' }}>Bukti tidak dapat dimuat.</span>
                  )}
                </div>
              )}
            </div>
            <div className="sd-admin-modal-footer">
              <button type="button" onClick={tutupModalDetail} className="sd-btn sd-btn-secondary">Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI ARSIP / HAPUS */}
      {modalHapus && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalHapus(null)}>
          <div className="sd-admin-modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Konfirmasi Arsipkan Pengeluaran</h3>
              <button type="button" onClick={() => setModalHapus(null)} className="sd-admin-toggle-sidebar-btn"><X size={18} /></button>
            </div>
            <div className="sd-admin-modal-body">
              <p style={{ fontSize: '0.86rem', color: '#334155' }}>
                Apakah Anda yakin ingin mengarsipkan pengeluaran <strong>{modalHapus.nama_pengeluaran}</strong> sebesar <strong>{formatRupiah(modalHapus.nominal)}</strong>? Data historis & bukti transaksi tetap tersimpan aman secara internal.
              </p>
            </div>
            <div className="sd-admin-modal-footer">
              <button type="button" onClick={() => setModalHapus(null)} className="sd-btn sd-btn-secondary">Batal</button>
              <button type="button" onClick={konfirmasiHapus} className="sd-btn sd-btn-danger">Ya, Arsipkan</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KELOLA KATEGORI PENGELUARAN */}
      {modalKategoriBuka && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalKategoriBuka(false)}>
          <div className="sd-admin-modal" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Master Kategori Pengeluaran</h3>
              <button type="button" onClick={() => setModalKategoriBuka(false)} className="sd-admin-toggle-sidebar-btn"><X size={18} /></button>
            </div>
            <div className="sd-admin-modal-body" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
              <form onSubmit={simpanKategoriBaru} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <input
                  type="text"
                  required
                  placeholder="Tambah nama kategori baru..."
                  value={namaKategoriBaru}
                  onChange={(e) => setNamaKategoriBaru(e.target.value)}
                  className="sd-form-input"
                  style={{ flex: 1 }}
                />
                <button type="submit" className="sd-btn sd-btn-primary">Tambah</button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {daftarKategori.map((k) => (
                  <div key={k.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', background: k.status_aktif ? '#FFFFFF' : '#F8FAFC' }}>
                    {editKategori?.id === k.id ? (
                      <div style={{ display: 'flex', gap: '6px', flex: 1, marginRight: '8px' }}>
                        <input
                          type="text"
                          value={editKategori.nama_kategori}
                          onChange={(e) => setEditKategori({ ...editKategori, nama_kategori: e.target.value })}
                          className="sd-form-input"
                        />
                        <button type="button" onClick={() => simpanEditKategori(editKategori)} className="sd-btn sd-btn-primary sd-btn-sm">Simpan</button>
                        <button type="button" onClick={() => setEditKategori(null)} className="sd-btn sd-btn-secondary sd-btn-sm">Batal</button>
                      </div>
                    ) : (
                      <div>
                        <strong style={{ fontSize: '0.85rem', color: k.status_aktif ? '#0F172A' : '#94A3B8' }}>{k.nama_kategori}</strong>
                        <span style={{ marginLeft: '8px', fontSize: '0.72rem', color: '#64748B' }}>({k.pengeluaran_count || 0} transaksi)</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" onClick={() => setEditKategori({ ...k })} className="sd-btn sd-btn-secondary sd-btn-sm">Edit</button>
                      <button
                        type="button"
                        onClick={() => simpanEditKategori(k, !k.status_aktif)}
                        className={`sd-btn sd-btn-sm ${k.status_aktif ? 'sd-btn-secondary' : 'sd-btn-primary'}`}
                      >
                        {k.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL LAPORAN PERIODE & EKSPOR PDF / EXCEL */}
      {modalLaporanBuka && (
        <div className="sd-admin-modal-backdrop" onClick={() => setModalLaporanBuka(false)}>
          <div className="sd-admin-modal" style={{ maxWidth: '820px' }} onClick={(e) => e.stopPropagation()}>
            <div className="sd-admin-modal-header">
              <h3 className="sd-admin-modal-title">Laporan & Rekapitulasi Pengeluaran</h3>
              <button type="button" onClick={() => setModalLaporanBuka(false)} className="sd-admin-toggle-sidebar-btn"><X size={18} /></button>
            </div>
            <div className="sd-admin-modal-body" style={{ maxHeight: '74vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px', padding: '12px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <select
                  value={filterLaporan.tipe_periode}
                  onChange={(e) => {
                    const next = { ...filterLaporan, tipe_periode: e.target.value };
                    setFilterLaporan(next);
                    muatLaporanPeriode(next);
                  }}
                  className="sd-admin-select"
                >
                  <option value="harian">Laporan Harian</option>
                  <option value="bulanan">Laporan Bulanan</option>
                  <option value="tahunan">Laporan Tahunan</option>
                  <option value="rentang">Rentang Tanggal</option>
                </select>

                {filterLaporan.tipe_periode === 'harian' && (
                  <input type="date" value={filterLaporan.tanggal} onChange={(e) => setFilterLaporan({ ...filterLaporan, tanggal: e.target.value })} className="sd-admin-select" />
                )}
                {filterLaporan.tipe_periode === 'bulanan' && (
                  <select value={filterLaporan.bulan} onChange={(e) => setFilterLaporan({ ...filterLaporan, bulan: Number(e.target.value) })} className="sd-admin-select">
                    {['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].map((b, i) => (
                      <option key={b} value={i + 1}>{b}</option>
                    ))}
                  </select>
                )}
                {(filterLaporan.tipe_periode === 'bulanan' || filterLaporan.tipe_periode === 'tahunan') && (
                  <select value={filterLaporan.tahun} onChange={(e) => setFilterLaporan({ ...filterLaporan, tahun: Number(e.target.value) })} className="sd-admin-select">
                    {[tahunSekarang + 1, tahunSekarang, tahunSekarang - 1].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                )}
                {filterLaporan.tipe_periode === 'rentang' && (
                  <>
                    <input type="date" value={filterLaporan.tanggal_mulai} onChange={(e) => setFilterLaporan({ ...filterLaporan, tanggal_mulai: e.target.value })} className="sd-admin-select" />
                    <input type="date" value={filterLaporan.tanggal_akhir} onChange={(e) => setFilterLaporan({ ...filterLaporan, tanggal_akhir: e.target.value })} className="sd-admin-select" />
                  </>
                )}

                <select value={filterLaporan.kategori_id} onChange={(e) => setFilterLaporan({ ...filterLaporan, kategori_id: e.target.value })} className="sd-admin-select">
                  <option value="semua">Semua Kategori</option>
                  {daftarKategori.map((k) => <option key={k.id} value={k.id}>{k.nama_kategori}</option>)}
                </select>

                <button type="button" onClick={() => muatLaporanPeriode(filterLaporan)} className="sd-btn sd-btn-primary sd-btn-sm">
                  Terapkan
                </button>
              </div>

              {memuatLaporan ? (
                <div style={{ textAlign: 'center', padding: '24px', color: '#64748B' }}>Menyusun laporan...</div>
              ) : dataLaporan ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.84rem' }}>
                    <div>
                      <strong>{dataLaporan.identitas_sekolah}</strong> — {dataLaporan.periode_label}
                    </div>
                    <strong style={{ color: '#166534' }}>Total: {formatRupiah(dataLaporan.total_pengeluaran)}</strong>
                  </div>

                  <strong style={{ fontSize: '0.82rem' }}>Rekapitulasi Kategori</strong>
                  <table className="sd-admin-table" style={{ marginTop: '6px', marginBottom: '16px' }}>
                    <thead>
                      <tr><th>Kategori</th><th>Jumlah</th><th>Porsi</th><th>Total</th></tr>
                    </thead>
                    <tbody>
                      {(dataLaporan.rekap_kategori || []).map((k) => (
                        <tr key={k.kategori_id}>
                          <td>{k.nama_kategori}</td>
                          <td>{k.jumlah_transaksi}</td>
                          <td>{k.persentase}%</td>
                          <td><strong>{formatRupiah(k.total_nominal)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>
            <div className="sd-admin-modal-footer">
              <button type="button" onClick={() => setModalLaporanBuka(false)} className="sd-btn sd-btn-secondary">Tutup</button>
              <button type="button" onClick={eksporExcelLaporan} disabled={!dataLaporan} className="sd-btn sd-btn-secondary">
                <Download size={14} /> Ekspor Excel
              </button>
              <button type="button" onClick={cetakPdfLaporan} disabled={!dataLaporan} className="sd-btn sd-btn-primary">
                <Printer size={14} /> Cetak / Unduh PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
