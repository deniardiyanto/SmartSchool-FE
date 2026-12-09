import { useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import Pagination from '../components/common/Pagination';
import ErrorState from '../components/common/ErrorState';
import useApi from '../hooks/useApi';
import Modal from '../components/common/Modal';
import SearchInput from '../components/common/SearchInput';
import useDebounce from '../hooks/useDebounce';
import { getAttendances, closeDay } from '../services/attendanceService';
import { getErrorMessage } from '../services/api';
import { formatTime } from '../utils/format';

const PAGE_SIZE = 10;
// BE belum punya parameter pencarian, jadi saat mencari data diambil sekaligus lalu disaring di FE.
const SEARCH_FETCH_SIZE = 1000;

// Nilai enum AttendanceStatus di BE (angka)
const STATUS = {
  1: { label: 'Hadir', cls: 'bg-green-100 text-green-700' },
  2: { label: 'Terlambat', cls: 'bg-orange-100 text-orange-700' },
  3: { label: 'Sakit', cls: 'bg-blue-100 text-blue-700' },
  4: { label: 'Izin', cls: 'bg-yellow-100 text-yellow-700' },
  5: { label: 'Alpa', cls: 'bg-red-100 text-red-700' },
};

// BE menyimpan tanggal presensi sebagai tanggal UTC, jadi default memakai tanggal UTC juga.
const todayUtc = () => new Date().toISOString().slice(0, 10);

export default function Attendance() {
  const [date, setDate] = useState(todayUtc());
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState('');
  const keyword = useDebounce(search, 300).trim().toLowerCase();
  const searching = keyword.length > 0;

  // Tanpa kata kunci: paging di server seperti biasa.
  // Dengan kata kunci: ambil semua data pada tanggal itu (maks. SEARCH_FETCH_SIZE), saring dan paging di FE.
  // Mengetik tidak memicu request baru; hanya mulai/selesai mencari, ganti tanggal, atau ganti halaman (mode normal).
  const attendances = useApi(
    (signal) =>
      getAttendances(
        searching
          ? { date: date || undefined, pageNumber: 1, pageSize: SEARCH_FETCH_SIZE }
          : { date: date || undefined, pageNumber: page, pageSize: PAGE_SIZE },
        signal
      ),
    [date, searching, searching ? 0 : page]
  );

  const allItems = attendances.data?.items ?? [];

  const filtered = useMemo(() => {
    if (!searching) return allItems;
    return allItems.filter((a) => {
      const status = STATUS[a.status]?.label ?? '';
      return [a.studentName, status, a.notes, a.attendanceDate]
        .some((v) => String(v ?? '').toLowerCase().includes(keyword));
    });
  }, [allItems, keyword, searching]);

  const items = searching ? filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : filtered;
  const totalRecords = searching ? filtered.length : attendances.data?.totalRecords ?? 0;
  // Ada data di server yang tidak ikut terambil saat mencari (lebih dari SEARCH_FETCH_SIZE)
  const searchTruncated = searching && (attendances.data?.totalRecords ?? 0) > allItems.length;

  const [confirmClose, setConfirmClose] = useState(false);
  const [closing, setClosing] = useState(false);
  const [closeResult, setCloseResult] = useState(null); // { ok, text }

  // Tanggal yang ditutup: filter tanggal, atau hari ini bila filter kosong.
  const closeDate = date || todayUtc();

  async function runCloseDay() {
    setClosing(true);
    try {
      const res = await closeDay(closeDate);
      setCloseResult({
        ok: true,
        text: res.markedAbsent > 0
          ? `${res.markedAbsent} siswa ditandai alpa (poin ${res.absentPoint} per siswa). ${res.alreadyRecorded} siswa sudah punya presensi.`
          : `Tidak ada siswa yang perlu ditandai alpa. ${res.alreadyRecorded} dari ${res.totalActiveStudents} siswa sudah punya presensi.`,
      });
      attendances.reload();
    } catch (err) {
      setCloseResult({ ok: false, text: getErrorMessage(err) });
    } finally {
      setClosing(false);
      setConfirmClose(false);
    }
  }

  return (
    <div>
      <PageHeader title="Presensi" subtitle="Riwayat kehadiran siswa per tanggal">
        <input
          type="date"
          value={date}
          onChange={(e) => { setDate(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
        />
        {date && (
          <button onClick={() => { setDate(''); setPage(1); }} className="text-sm text-blue-600 hover:underline">
            Semua tanggal
          </button>
        )}
        <button
          onClick={() => { setCloseResult(null); setConfirmClose(true); }}
          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Tutup Hari
        </button>
      </PageHeader>

      {closeResult && (
        <div className={`mb-4 text-sm rounded-lg px-4 py-3 border ${closeResult.ok ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
          {closeResult.text}
        </div>
      )}

      {confirmClose && (
        <Modal
          title="Tutup Hari"
          onClose={() => setConfirmClose(false)}
          footer={
            <>
              <button onClick={() => setConfirmClose(false)} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={runCloseDay} disabled={closing} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
                {closing ? 'Memproses...' : 'Tutup Hari'}
              </button>
            </>
          }
        >
          <p className="text-sm text-gray-600">
            Semua siswa aktif yang belum punya presensi pada <b>{closeDate}</b> akan ditandai <b>Alpa</b>
            dan mendapat poin alpa sesuai Pengaturan. Proses ini aman diulang; siswa yang sudah punya presensi dilewati.
          </p>
        </Modal>
      )}

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <SearchInput
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="Cari nama, status, atau catatan..."
          />
          {searching && !attendances.loading && (
            <p className="text-sm text-gray-500">
              {totalRecords} hasil untuk &ldquo;{search.trim()}&rdquo;
            </p>
          )}
        </div>

        {searchTruncated && (
          <div className="mb-4 text-sm rounded-lg px-4 py-3 border bg-yellow-50 border-yellow-100 text-yellow-700">
            Pencarian hanya mencakup {allItems.length} data pertama. Pilih tanggal tertentu untuk mempersempit.
          </div>
        )}

        {attendances.error && <div className="mb-4"><ErrorState message={attendances.error} onRetry={attendances.reload} /></div>}

        <div className={`overflow-x-auto ${attendances.loading ? 'opacity-60' : ''}`}>
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="pb-3 font-semibold">TANGGAL</th>
                <th className="pb-3 font-semibold">NAMA</th>
                <th className="pb-3 font-semibold">MASUK</th>
                <th className="pb-3 font-semibold">PULANG</th>
                <th className="pb-3 font-semibold">STATUS</th>
                <th className="pb-3 font-semibold">CATATAN</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && !attendances.loading && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-gray-400">
                    {searching ? `Tidak ada hasil untuk "${search.trim()}".` : 'Belum ada data presensi.'}
                  </td>
                </tr>
              )}
              {items.map((a) => {
                const st = STATUS[a.status] ?? { label: '-', cls: 'bg-gray-100 text-gray-600' };
                return (
                  <tr key={a.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <td className="py-3 text-sm text-gray-600">{a.attendanceDate}</td>
                    <td className="py-3 text-sm font-medium text-gray-800">{a.studentName}</td>
                    <td className="py-3 text-sm text-gray-600">{formatTime(a.checkInTime)}</td>
                    <td className="py-3 text-sm text-gray-600">{formatTime(a.checkOutTime)}</td>
                    <td className="py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${st.cls}`}>{st.label}</span>
                    </td>
                    <td className="py-3 text-sm text-gray-500">{a.notes || '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination page={page} pageSize={PAGE_SIZE} total={totalRecords} onChange={setPage} unit="data" />
      </div>
    </div>
  );
}
