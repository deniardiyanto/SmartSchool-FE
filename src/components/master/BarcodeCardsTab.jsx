import { useState } from 'react';
import { Plus } from 'lucide-react';
import SearchInput from '../common/SearchInput';
import Pagination from '../common/Pagination';
import ErrorState from '../common/ErrorState';
import Modal from '../common/Modal';
import useApi from '../../hooks/useApi';
import useDebounce from '../../hooks/useDebounce';
import { getErrorMessage } from '../../services/api';
import {
  getBarcodeCards,
  createBarcodeCard,
  updateBarcodeCard,
  deleteBarcodeCard,
} from '../../services/barcodeCardService';
import { getStudents } from '../../services/studentService';
import { formatDate, isPast } from '../../utils/format';

const PAGE_SIZE = 10;
const inputCls =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

const STATUS_FILTERS = [
  { value: '', label: 'Semua status' },
  { value: 'true', label: 'Aktif' },
  { value: 'false', label: 'Nonaktif' },
];

const toDateInput = (v) => (v ? String(v).slice(0, 10) : '');
// Kirim sebagai UTC agar sesuai kolom timestamptz di database.
const toUtc = (dateInput) => (dateInput ? `${dateInput}T00:00:00Z` : null);
const todayInput = () => new Date().toISOString().slice(0, 10);

const emptyForm = {
  studentId: '', cardNumber: '', barcodeValue: '',
  issuedDate: todayInput(), expiredDate: '', isActive: true,
};

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-gray-600 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-gray-400 mt-1">{hint}</span>}
    </label>
  );
}

function BarcodeForm({ initial, students, onClose, onSaved }) {
  const editing = Boolean(initial?.id);
  const [form, setForm] = useState(initial ?? emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      cardNumber: form.cardNumber.trim(),
      barcodeValue: form.barcodeValue.trim(),
      issuedDate: toUtc(form.issuedDate),
      expiredDate: toUtc(form.expiredDate),
    };

    try {
      if (editing) await updateBarcodeCard(initial.id, { ...payload, isActive: form.isActive });
      else await createBarcodeCard({ ...payload, studentId: form.studentId });
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={editing ? 'Ubah Kartu Barcode' : 'Tambah Kartu Barcode'}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
          <button form="barcode-form" disabled={saving} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </>
      }
    >
      <form id="barcode-form" onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {error && <div className="sm:col-span-2"><ErrorState message={error} /></div>}

        <div className="sm:col-span-2">
          {editing ? (
            <Field label="Siswa">
              <input disabled className={`${inputCls} bg-gray-50 text-gray-500`} value={initial.studentName} />
            </Field>
          ) : (
            <Field label="Siswa" hint="Hanya siswa yang belum punya kartu yang ditampilkan (satu siswa satu kartu).">
              <select required className={inputCls} value={form.studentId} onChange={set('studentId')}>
                <option value="">Pilih siswa</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName} — NIS {s.nis}</option>
                ))}
              </select>
            </Field>
          )}
        </div>

        <Field label="No. Kartu">
          <input required maxLength={50} className={inputCls} value={form.cardNumber} onChange={set('cardNumber')} />
        </Field>
        <Field label="Nilai Barcode" hint="Teks yang terbaca saat kartu dipindai.">
          <input required maxLength={100} className={inputCls} value={form.barcodeValue} onChange={set('barcodeValue')} />
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, barcodeValue: f.cardNumber }))}
            className="mt-1 text-xs text-blue-600 hover:text-blue-800"
          >
            Samakan dengan No. Kartu
          </button>
        </Field>

        <Field label="Tanggal Terbit">
          <input required type="date" className={inputCls} value={form.issuedDate} onChange={set('issuedDate')} />
        </Field>
        <Field label="Tanggal Kedaluwarsa" hint="Kosongkan bila tidak ada batas.">
          <input type="date" className={inputCls} value={form.expiredDate} onChange={set('expiredDate')} />
        </Field>

        {editing && (
          <Field label="Status">
            <select className={inputCls} value={String(form.isActive)} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'true' }))}>
              <option value="true">Aktif</option>
              <option value="false">Nonaktif</option>
            </select>
          </Field>
        )}
      </form>
    </Modal>
  );
}

function StatusBadge({ card }) {
  let label = 'Aktif';
  let cls = 'bg-green-100 text-green-700';
  if (!card.isActive) {
    label = 'Nonaktif';
    cls = 'bg-gray-100 text-gray-600';
  } else if (isPast(card.expiredDate)) {
    label = 'Kedaluwarsa';
    cls = 'bg-orange-100 text-orange-700';
  }
  return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>{label}</span>;
}

export default function BarcodeCardsTab() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null); // null | { initial }
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState(null);
  const keyword = useDebounce(search.trim());

  const list = useApi(
    (signal) =>
      getBarcodeCards(
        {
          search: keyword || undefined,
          isActive: status === '' ? undefined : status === 'true',
          pageNumber: page,
          pageSize: PAGE_SIZE,
        },
        signal,
      ),
    [keyword, status, page],
  );
  const items = list.data?.items ?? [];

  // Pilihan siswa pada form tambah: siswa yang belum punya kartu.
  const students = useApi((signal) => getStudents({ pageNumber: 1, pageSize: 1000 }, signal), []);
  const allCards = useApi((signal) => getBarcodeCards(undefined, signal), []);
  const carded = new Set((allCards.data?.items ?? []).map((c) => c.studentId));
  const available = (students.data?.items ?? []).filter((s) => !carded.has(s.id));

  function reloadAll() {
    list.reload();
    allCards.reload();
  }

  async function confirmDelete() {
    try {
      await deleteBarcodeCard(deleting.id);
      setActionError(null);
      reloadAll();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Cari no. kartu, barcode, atau nama siswa..." />
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filter status"
          >
            {STATUS_FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <button onClick={() => setEditor({ initial: null })} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
          <Plus size={16} /> Tambah Kartu
        </button>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        {(list.error || actionError) && <div className="mb-4"><ErrorState message={list.error || actionError} onRetry={list.reload} /></div>}

        <div className={`overflow-x-auto ${list.loading ? 'opacity-60' : ''}`}>
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="pb-3 font-semibold">NO. KARTU</th>
                <th className="pb-3 font-semibold">BARCODE</th>
                <th className="pb-3 font-semibold">SISWA</th>
                <th className="pb-3 font-semibold">TERBIT</th>
                <th className="pb-3 font-semibold">KEDALUWARSA</th>
                <th className="pb-3 font-semibold">STATUS</th>
                <th className="pb-3 font-semibold text-right">AKSI</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && !list.loading && (
                <tr><td colSpan={7} className="py-8 text-center text-sm text-gray-400">Belum ada kartu barcode.</td></tr>
              )}
              {items.map((c) => (
                <tr key={c.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="py-3 text-sm font-medium text-gray-800">{c.cardNumber}</td>
                  <td className="py-3 text-sm text-gray-600 font-mono">{c.barcodeValue}</td>
                  <td className="py-3 text-sm text-gray-600">{c.studentName}</td>
                  <td className="py-3 text-sm text-gray-600">{formatDate(c.issuedDate)}</td>
                  <td className="py-3 text-sm text-gray-600">{c.expiredDate ? formatDate(c.expiredDate) : '-'}</td>
                  <td className="py-3"><StatusBadge card={c} /></td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3 text-xs">
                      <button
                        onClick={() => setEditor({
                          initial: {
                            ...c,
                            issuedDate: toDateInput(c.issuedDate),
                            expiredDate: toDateInput(c.expiredDate),
                          },
                        })}
                        className="text-green-600 hover:text-green-800 font-medium"
                      >
                        Edit
                      </button>
                      <button onClick={() => setDeleting(c)} className="text-red-600 hover:text-red-800 font-medium">Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination page={page} pageSize={PAGE_SIZE} total={list.data?.totalRecords ?? 0} onChange={setPage} unit="kartu" />
      </div>

      {editor && (
        <BarcodeForm
          initial={editor.initial}
          students={available}
          onClose={() => setEditor(null)}
          onSaved={() => { setEditor(null); setActionError(null); reloadAll(); }}
        />
      )}

      {deleting && (
        <Modal
          title="Hapus Kartu Barcode"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button onClick={() => setDeleting(null)} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={confirmDelete} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Hapus</button>
            </>
          }
        >
          <p className="text-sm text-gray-600">Hapus kartu <b>{deleting.cardNumber}</b> milik {deleting.studentName}?</p>
        </Modal>
      )}
    </div>
  );
}
