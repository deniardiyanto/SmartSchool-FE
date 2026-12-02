import { useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import StudentsTab from '../components/master/StudentsTab';
import ClassRoomsTab from '../components/master/ClassRoomsTab';
import GuardiansTab from '../components/master/GuardiansTab';
import BarcodeCardsTab from '../components/master/BarcodeCardsTab';

const TABS = [
  { key: 'students', label: 'Siswa', Component: StudentsTab },
  { key: 'classrooms', label: 'Kelas', Component: ClassRoomsTab },
  { key: 'guardians', label: 'Wali Murid', Component: GuardiansTab },
  { key: 'barcodes', label: 'Barcode', Component: BarcodeCardsTab },
];

export default function Students() {
  const [tab, setTab] = useState('students');
  const Active = TABS.find((t) => t.key === tab).Component;

  return (
    <div>
      <PageHeader title="Data Siswa" subtitle="Kelola siswa, kelas, wali murid, dan kartu barcode" />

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

      <Active />
    </div>
  );
}
