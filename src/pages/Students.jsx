import { useState } from 'react';
import { Upload } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import StudentsTab from '../components/master/StudentsTab';
import ClassRoomsTab from '../components/master/ClassRoomsTab';
import GuardiansTab from '../components/master/GuardiansTab';
import BarcodeCardsTab from '../components/master/BarcodeCardsTab';
import ImportModal from '../components/master/ImportModal';
import { importMaster } from '../services/importService';
import { IMPORT_TEMPLATES } from '../data/importTemplates';

const TABS = [
  { key: 'students', label: 'Siswa', Component: StudentsTab },
  { key: 'classrooms', label: 'Kelas', Component: ClassRoomsTab },
  { key: 'guardians', label: 'Wali Murid', Component: GuardiansTab },
  { key: 'barcodes', label: 'Barcode', Component: BarcodeCardsTab },
];

export default function Students() {
  const [tab, setTab] = useState('students');
  const [importing, setImporting] = useState(false);
  // Naik setiap impor berhasil agar tab yang aktif memuat ulang datanya.
  const [reloadKey, setReloadKey] = useState(0);
  const Active = TABS.find((t) => t.key === tab).Component;

  return (
    <div>
      <PageHeader title="Data Siswa" subtitle="Kelola siswa, kelas, wali murid, dan kartu barcode">
        <button
          onClick={() => setImporting(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 bg-white text-gray-700 rounded-lg hover:bg-gray-50"
        >
          <Upload size={16} /> Impor Excel
        </button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm rounded-lg border ${
              tab === t.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Active key={`${tab}-${reloadKey}`} />

      {importing && (
        <ImportModal
          template={IMPORT_TEMPLATES.master}
          onImport={importMaster}
          onClose={() => setImporting(false)}
          onDone={() => setReloadKey((k) => k + 1)}
        />
      )}
    </div>
  );
}
