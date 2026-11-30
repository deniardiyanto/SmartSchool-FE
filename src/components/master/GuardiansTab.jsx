import { useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import SearchInput from '../common/SearchInput';
import Pagination from '../common/Pagination';
import ErrorState from '../common/ErrorState';
import Modal from '../common/Modal';
import ImportModal from './ImportModal';
import useApi from '../../hooks/useApi';
import useDebounce from '../../hooks/useDebounce';
import { getErrorMessage } from '../../services/api';
import { getGuardians, createGuardian, updateGuardian, deleteGuardian } from '../../services/guardianService';
import { importGuardians } from '../../services/importService';
import { IMPORT_TEMPLATES } from '../../data/importTemplates';

const PAGE_SIZE = 10;
const inputCls =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

// Nilai enum GuardianRelationship di BE (angka)
const RELATIONSHIPS = [
  { value: 1, label: 'Ayah' },
  { value: 2, label: 'Ibu' },
  { value: 3, label: 'Wali' },
];

const emptyForm = {
  guardianCode: '', fullName: '', phoneNumber: '', email: '', address: '',
  relationship: 1, occupation: '', isActive: true,
};

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-gray-600 mb-1">{label}</span>
      {children}
    </label>
  );
}

function GuardianForm({ initial, onClose, onSaved }) {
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
      guardianCode: form.guardianCode.trim(),
      fullName: form.fullName.trim(),
      phoneNumber: form.phoneNumber.trim(),
      email: form.email?.trim() || null,
      address: form.address?.trim() || null,
      relationship: Number(form.relationship),
      occupation: form.occupation?.trim() || null,
    };
    try {
      if (editing) await updateGuardian(initial.id, { ...payload, isActive: form.isActive });
      else await createGuardian(payload);
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={editing ? 'Ubah Wali Murid' : 'Tambah Wali Murid'}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
          <button form="guardian-form" disabled={saving} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </>
      }
    >
      <form id="guardian-form" onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {error && <div className="sm:col-span-2"><ErrorState message={error} /></div>}
        <Field label="Kode Wali"><input required maxLength={30} className={inputCls} value={form.guardianCode} onChange={set('guardianCode')} /></Field>
        <Field label="Hubungan">
          <select className={inputCls} value={form.relationship} onChange={set('relationship')}>
            {RELATIONSHIPS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Nama Lengkap"><input required className={inputCls} value={form.fullName} onChange={set('fullName')} /></Field>
        </div>
        <Field label="Nomor Telepon"><input required className={inputCls} value={form.phoneNumber} onChange={set('phoneNumber')} /></Field>
        <Field label="Email"><input type="email" className={inputCls} value={form.email ?? ''} onChange={set('email')} /></Field>
        <Field label="Pekerjaan"><input className={inputCls} value={form.occupation ?? ''} onChange={set('occupation')} /></Field>
        {editing && (
          <Field label="Status">
            <select className={inputCls} value={String(form.isActive)} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === 'true' }))}>
              <option value="true">Aktif</option>
              <option value="false">Nonaktif</option>
            </select>
          </Field>
        )}
        <div className="sm:col-span-2">
          <Field label="Alamat"><textarea rows={2} className={inputCls} value={form.address ?? ''} onChange={set('address')} /></Field>
        </div>
      </form>
    </Modal>
  );
}

export default function GuardiansTab() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [importing, setImporting] = useState(false);
  const [actionError, setActionError] = useState(null);
  const keyword = useDebounce(search.trim());

  const list = useApi(
    (signal) => getGuardians({ keyword: keyword || undefined, pageNumber: page, pageSize: PAGE_SIZE }, signal),
    [keyword, page]
  );
  const items = list.data?.items ?? [];

  async function confirmDelete() {
    try {
      await deleteGuardian(deleting.id);
      setActionError(null);
      list.reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Cari nama atau nomor wali..." />
        <div className="flex items-center gap-3">
          <button onClick={() => setImporting(true)} className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 bg-white text-gray-700 rounded-lg hover:bg-gray-50">
            <Upload size={16} /> Impor Excel
          </button>
          <button onClick={() => setEditor({ initial: null })} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
            <Plus size={16} /> Tambah Wali
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        {(list.error || actionError) && <div className="mb-4"><ErrorState message={list.error || actionError} onRetry={list.reload} /></div>}

        <div className={`overflow-x-auto ${list.loading ? 'opacity-60' : ''}`}>
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="pb-3 font-semibold">KODE</th>
                <th className="pb-3 font-semibold">NAMA</th>
                <th className="pb-3 font-semibold">TELEPON</th>
                <th className="pb-3 font-semibold">HUBUNGAN</th>
                <th className="pb-3 font-semibold">STATUS</th>
                <th className="pb-3 font-semibold text-right">AKSI</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && !list.loading && (
                <tr><td colSpan={6} className="py-8 text-center text-sm text-gray-400">Belum ada wali murid.</td></tr>
              )}
              {items.map((g) => (
                <tr key={g.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                  <td className="py-3 text-sm text-gray-600">{g.guardianCode}</td>
                  <td className="py-3 text-sm font-medium text-gray-800">{g.fullName}</td>
                  <td className="py-3 text-sm text-gray-600">{g.phoneNumber}</td>
                  <td className="py-3 text-sm text-gray-600">{RELATIONSHIPS.find((r) => r.value === g.relationship)?.label ?? '-'}</td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${g.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {g.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3 text-xs">
                      <button onClick={() => setEditor({ initial: { ...g, email: g.email ?? '', address: g.address ?? '', occupation: g.occupation ?? '' } })} className="text-green-600 hover:text-green-800 font-medium">Edit</button>
                      <button onClick={() => setDeleting(g)} className="text-red-600 hover:text-red-800 font-medium">Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination page={page} pageSize={PAGE_SIZE} total={list.data?.totalRecords ?? 0} onChange={setPage} unit="wali" />
      </div>

      {editor && (
        <GuardianForm initial={editor.initial} onClose={() => setEditor(null)} onSaved={() => { setEditor(null); setActionError(null); list.reload(); }} />
      )}

      {importing && (
        <ImportModal
          template={IMPORT_TEMPLATES.guardians}
          onImport={(file) => importGuardians(file)}
          onClose={() => setImporting(false)}
          onDone={list.reload}
        />
      )}

      {deleting && (
        <Modal
          title="Hapus Wali Murid"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button onClick={() => setDeleting(null)} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50">Batal</button>
              <button onClick={confirmDelete} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Hapus</button>
            </>
          }
        >
          <p className="text-sm text-gray-600">Hapus wali <b>{deleting.fullName}</b> ({deleting.guardianCode})?</p>
        </Modal>
      )}
    </div>
  );
}
