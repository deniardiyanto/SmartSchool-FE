// import { useState, useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { 
//   Home, CalendarCheck, AlertTriangle, BookOpen, User,
//   ChevronLeft, ChevronRight
// } from 'lucide-react';
// import LoadingSpinner from '../components/common/LoadingSpinner';
// import studentPhoto from '../assets/student.png';

// export default function WaliPresensi() {
//   const [loading, setLoading] = useState(true);
//   const [currentMonth, setCurrentMonth] = useState('Agustus 2026');
//   const [selectedFilter, setSelectedFilter] = useState('Semua');
//   const location = useLocation();
//   const navigate = useNavigate();

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setLoading(false);
//     }, 1000);
//     return () => clearTimeout(timer);
//   }, []);

//   if (loading) return <LoadingSpinner />;

//   // Data dummy
//   const attendanceSummary = {
//     total: 20,
//     hadir: 18,
//     sakit: 1,
//     izin: 0,
//     alpa: 1,
//     percentage: 96,
//     status: 'Sangat Baik'
//   };

//   const calendarDays = [
//     { day: 3, type: 'normal' },
//     { day: 4, type: 'normal' },
//     { day: 5, type: 'normal' },
//     { day: 6, type: 'normal' },
//     { day: 7, type: 'alpa' },
//     { day: 8, type: 'sakit' },
//     { day: 9, type: 'normal' },
//     { day: 10, type: 'normal' },
//     { day: 11, type: 'hadir' },
//     { day: 12, type: 'normal' },
//     { day: 13, type: 'normal' },
//     { day: 14, type: 'normal' },
//     { day: 15, type: 'normal' },
//     { day: 16, type: 'normal' },
//     { day: 17, type: 'normal' },
//     { day: 18, type: 'normal' },
//     { day: 19, type: 'normal' },
//     { day: 20, type: 'normal' },
//     { day: 21, type: 'normal' },
//     { day: 22, type: 'normal' },
//     { day: 23, type: 'normal' },
//   ];

//   const weekDays = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];

//   const historyData = [
//     { date: 'Senin, 11 Agustus 2026', time: 'Jam masuk: 07:02', status: 'Hadir', statusColor: 'text-green-600' },
//     { date: 'Jumat, 8 Agustus 2026', time: 'Sakit (Surat Dokter)', status: 'Sakit', statusColor: 'text-blue-600' },
//     { date: 'Kamis, 7 Agustus 2026', time: 'Tanpa Keterangan', status: 'Alpa', statusColor: 'text-red-600' },
//   ];

//   const filters = ['Semua', 'Hadir', 'Sakit', 'Izin'];

//   const bottomNav = [
//     { icon: Home, label: 'Beranda', path: '/wali' },
//     { icon: CalendarCheck, label: 'Presensi', path: '/wali/presensi' },
//     { icon: AlertTriangle, label: 'Poin', path: '/wali/poin' },
//     { icon: BookOpen, label: 'KAIH', path: '/wali/kaih' },
//     { icon: User, label: 'Profil', path: '/wali/profil' },
//   ];

//   const isActive = (path) => location.pathname === path;

//   const getDayColor = (type) => {
//     switch(type) {
//       case 'hadir': return 'bg-green-500 text-white';
//       case 'sakit': return 'bg-blue-500 text-white';
//       case 'alpa': return 'bg-red-500 text-white';
//       default: return 'hover:bg-gray-100';
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Konten Utama */}
//       <div className="max-w-md mx-auto px-4 py-6 pb-24">
//         {/* ============ HEADER ============ */}
//         <div className="flex items-center justify-between mb-4">
//           <button 
//             onClick={() => navigate('/wali')}
//             className="p-2 hover:bg-gray-100 rounded-full transition"
//           >
//             <ChevronLeft size={24} className="text-gray-600" />
//           </button>
//           <p className="text-lg font-semibold text-gray-800">Presensi</p>
//           <img 
//             src={studentPhoto} 
//             alt="Profile"
//             className="w-10 h-10 rounded-full object-cover border-2 border-blue-500"
//           />
//         </div>

//         {/* ============ RINGKASAN PRESENSI ============ */}
//         <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-5">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-500">Rasio Kehadiran</p>
//               <p className="text-3xl font-bold text-gray-800">{attendanceSummary.percentage}%</p>
//               <p className="text-sm font-semibold text-green-600">{attendanceSummary.status}</p>
//             </div>
//             <div className="flex items-center gap-6">
//               <div className="text-center">
//                 <p className="text-lg font-bold text-gray-800">{attendanceSummary.hadir}</p>
//                 <p className="text-xs text-gray-400">Hadir</p>
//               </div>
//               <div className="text-center">
//                 <p className="text-lg font-bold text-gray-800">{attendanceSummary.sakit}</p>
//                 <p className="text-xs text-gray-400">Sakit</p>
//               </div>
//               <div className="text-center">
//                 <p className="text-lg font-bold text-gray-800">{attendanceSummary.izin}</p>
//                 <p className="text-xs text-gray-400">Izin</p>
//               </div>
//               <div className="text-center">
//                 <p className="text-lg font-bold text-gray-800">{attendanceSummary.alpa}</p>
//                 <p className="text-xs text-gray-400">Alpa</p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* ============ KALENDER ============ */}
//         <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-5">
//           <div className="flex items-center justify-between mb-4">
//             <p className="text-sm font-semibold text-gray-800">{currentMonth}</p>
//             <div className="flex gap-2">
//               <button className="p-1 hover:bg-gray-100 rounded-full transition">
//                 <ChevronLeft size={20} className="text-gray-500" />
//               </button>
//               <button className="p-1 hover:bg-gray-100 rounded-full transition">
//                 <ChevronRight size={20} className="text-gray-500" />
//               </button>
//             </div>
//           </div>

//           <div className="grid grid-cols-7 gap-1 mb-2">
//             {weekDays.map((day, idx) => (
//               <div key={idx} className="text-center text-xs font-medium text-gray-400 py-1">
//                 {day}
//               </div>
//             ))}
//           </div>

//           <div className="grid grid-cols-7 gap-1">
//             {calendarDays.map((item, idx) => (
//               <div 
//                 key={idx} 
//                 className={`text-center py-2 rounded-full text-sm font-medium transition ${getDayColor(item.type)}`}
//               >
//                 {item.day}
//               </div>
//             ))}
//           </div>

//           <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
//             {filters.map((filter) => (
//               <button
//                 key={filter}
//                 onClick={() => setSelectedFilter(filter)}
//                 className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
//                   selectedFilter === filter 
//                     ? 'bg-blue-600 text-white' 
//                     : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
//                 }`}
//               >
//                 {filter}
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* ============ RIWAYAT PRESENSI ============ */}
//         <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
//           <p className="text-sm font-semibold text-gray-800 mb-3">Riwayat Presensi</p>
//           <div className="space-y-4">
//             {historyData.map((item, idx) => (
//               <div key={idx} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm font-medium text-gray-800">{item.date}</p>
//                     <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
//                   </div>
//                   <span className={`text-sm font-semibold ${item.statusColor}`}>
//                     {item.status}
//                   </span>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* ============ BOTTOM NAVIGATION ============ */}
//       <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
//         <div className="flex items-center justify-around py-2">
//           {bottomNav.map((item, idx) => (
//             <button 
//               key={idx} 
//               onClick={() => navigate(item.path)}
//               className="flex flex-col items-center gap-0.5 px-4 py-1"
//             >
//               <item.icon 
//                 size={22} 
//                 className={isActive(item.path) ? 'text-blue-600' : 'text-gray-400'} 
//               />
//               <span className={`text-[10px] font-medium ${isActive(item.path) ? 'text-blue-600' : 'text-gray-400'}`}>
//                 {item.label}
//               </span>
//             </button>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import WaliShell from '../components/wali/WaliShell';
import useApi from '../hooks/useApi';
import useWaliStudent from '../hooks/useWaliStudent';
import { getAttendance } from '../services/waliService';
import { formatTime, isCurrentMonth } from '../utils/format';
import studentPhoto from '../assets/student.png';

const weekDays = ['S', 'S', 'R', 'K', 'J', 'S', 'M']; // Senin ... Minggu

const filters = [
  { label: 'Semua', statuses: null },
  { label: 'Hadir', statuses: [1, 2] },
  { label: 'Sakit', statuses: [3] },
  { label: 'Izin', statuses: [4] },
  { label: 'Alpa', statuses: [5] },
];

// Status BE: 1 Hadir, 2 Terlambat, 3 Sakit, 4 Izin, 5 Alpa
const DAY_COLOR = {
  1: 'bg-green-500 text-white',
  2: 'bg-orange-400 text-white',
  3: 'bg-blue-500 text-white',
  4: 'bg-yellow-500 text-white',
  5: 'bg-red-500 text-white',
};
const STATUS_TEXT_COLOR = {
  1: 'text-green-600',
  2: 'text-orange-500',
  3: 'text-blue-600',
  4: 'text-yellow-600',
  5: 'text-red-600',
};

const monthKey = (year, month) => `${year}-${String(month).padStart(2, '0')}`;

const ratingLabel = (pct) => (pct >= 90 ? 'Sangat Baik' : pct >= 75 ? 'Baik' : 'Perlu Perhatian');

export default function WaliPresensi() {
  const navigate = useNavigate();
  const [studentId] = useWaliStudent();
  const [month, setMonth] = useState(null); // "yyyy-MM"; null = bulan berjalan
  const [filter, setFilter] = useState('Semua');

  const result = useApi((signal) => getAttendance(studentId, month, signal), [studentId, month]);
  const data = result.data;

  if (result.loading && !data) return <LoadingSpinner />;

  const header = (
    <div className="flex items-center justify-between mb-4">
      <button
        onClick={() => navigate('/wali')}
        className="p-2 hover:bg-gray-100 rounded-full transition"
      >
        <ChevronLeft size={24} className="text-gray-600" />
      </button>
      <p className="text-lg font-semibold text-gray-800">Presensi</p>
      <img
        src={studentPhoto}
        alt="Profile"
        className="w-10 h-10 rounded-full object-cover border-2 border-blue-500"
      />
    </div>
  );

  if (!data) {
    return (
      <WaliShell>
        {header}
        <ErrorState message={result.error} onRetry={result.reload} />
      </WaliShell>
    );
  }

  const { year, month: monthNumber } = data;
  const monthLabel = new Date(year, monthNumber - 1, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const atCurrentMonth = isCurrentMonth(year, monthNumber);
  const shiftMonth = (delta) => {
    const d = new Date(year, monthNumber - 1 + delta, 1);
    setMonth(monthKey(d.getFullYear(), d.getMonth() + 1));
  };

  // Kalender: hari pertama diratakan ke Senin.
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const leadingBlanks = (new Date(year, monthNumber - 1, 1).getDay() + 6) % 7;
  const statusByDay = new Map(data.days.map((d) => [Number(d.date.slice(8, 10)), d.status]));

  const activeFilter = filters.find((f) => f.label === filter);
  const history = data.days.filter(
    (d) => !activeFilter?.statuses || activeFilter.statuses.includes(d.status),
  );

  const formatDay = (isoDate) =>
    new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const detail = (d) => {
    if (d.checkInTime) return `Jam masuk: ${formatTime(d.checkInTime)}`;
    return d.notes || 'Tanpa Keterangan';
  };

  return (
    <WaliShell>
      {header}

      {result.error && (
        <div className="mb-5">
          <ErrorState message={result.error} onRetry={result.reload} />
        </div>
      )}

      {/* ============ RINGKASAN PRESENSI ============ */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Rasio Kehadiran</p>
            <p className="text-3xl font-bold text-gray-800">{data.percentage}%</p>
            <p className="text-sm font-semibold text-green-600">{ratingLabel(data.percentage)}</p>
          </div>
          <div className="flex items-center gap-6">
            {[
              ['Hadir', data.present + data.late],
              ['Sakit', data.sick],
              ['Izin', data.permission],
              ['Alpa', data.absent],
            ].map(([label, value]) => (
              <div key={label} className="text-center">
                <p className="text-lg font-bold text-gray-800">{value}</p>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============ KALENDER ============ */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold text-gray-800 capitalize">{monthLabel}</p>
          <div className="flex gap-2">
            <button
              onClick={() => shiftMonth(-1)}
              aria-label="Bulan sebelumnya"
              className="p-1 hover:bg-gray-100 rounded-full transition"
            >
              <ChevronLeft size={20} className="text-gray-500" />
            </button>
            <button
              onClick={() => shiftMonth(1)}
              disabled={atCurrentMonth}
              aria-label="Bulan berikutnya"
              className="p-1 hover:bg-gray-100 rounded-full transition disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRight size={20} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day, idx) => (
            <div key={idx} className="text-center text-xs font-medium text-gray-400 py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: leadingBlanks }, (_, i) => (
            <div key={`blank-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const status = statusByDay.get(day);
            return (
              <div
                key={day}
                className={`text-center py-2 rounded-full text-sm font-medium transition ${
                  DAY_COLOR[status] ?? 'hover:bg-gray-100'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
          {filters.map((f) => (
            <button
              key={f.label}
              onClick={() => setFilter(f.label)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
                filter === f.label
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ============ RIWAYAT PRESENSI ============ */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <p className="text-sm font-semibold text-gray-800 mb-3">Riwayat Presensi</p>
        {history.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Tidak ada data.</p>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div key={item.date} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{formatDay(item.date)}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{detail(item)}</p>
                  </div>
                  <span className={`text-sm font-semibold ${STATUS_TEXT_COLOR[item.status] ?? ''}`}>
                    {item.statusLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </WaliShell>
  );
}
