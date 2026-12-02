import { useLocation, useNavigate } from 'react-router-dom';
import { AlertTriangle, BookOpen, CalendarCheck, Home, User } from 'lucide-react';

const bottomNav = [
  { icon: Home, label: 'Beranda', path: '/wali' },
  { icon: CalendarCheck, label: 'Presensi', path: '/wali/presensi' },
  { icon: AlertTriangle, label: 'Poin', path: '/wali/poin' },
  { icon: BookOpen, label: 'KAIH', path: '/wali/kaih' },
  { icon: User, label: 'Profil', path: '/wali/profil' },
];

/** Kerangka halaman wali (mobile): konten + navigasi bawah. */
export default function WaliShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-6 pb-24">{children}</div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
        <div className="flex items-center justify-around py-2">
          {bottomNav.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="flex flex-col items-center gap-0.5 px-4 py-1"
            >
              <item.icon size={22} className={isActive(item.path) ? 'text-blue-600' : 'text-gray-400'} />
              <span
                className={`text-[10px] font-medium ${
                  isActive(item.path) ? 'text-blue-600' : 'text-gray-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
