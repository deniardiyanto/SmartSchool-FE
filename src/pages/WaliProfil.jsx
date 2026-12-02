import { useNavigate } from 'react-router-dom';
import { ChevronLeft, LogOut } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorState from '../components/common/ErrorState';
import WaliShell from '../components/wali/WaliShell';
import useApi from '../hooks/useApi';
import useAuth from '../hooks/useAuth';
import { getChildren } from '../services/waliService';
import studentPhoto from '../assets/student.png';

export default function WaliProfil() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const children = useApi((signal) => getChildren(signal), []);

  const handleLogout = () => {
    logout();
    navigate('/wali/login', { replace: true });
  };

  return (
    <WaliShell>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate('/wali')}
          className="p-2 hover:bg-gray-100 rounded-full transition"
        >
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <p className="text-lg font-semibold text-gray-800">Profil</p>
        <img
          src={studentPhoto}
          alt="Profile"
          className="w-10 h-10 rounded-full object-cover border-2 border-blue-500"
        />
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-5">
        <p className="text-xs text-gray-400">Wali Murid</p>
        <p className="text-xl font-bold text-gray-800">{user?.fullName}</p>
        <p className="text-sm text-gray-500">Login dengan NIS {user?.username}</p>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-5">
        <p className="text-sm font-semibold text-gray-800 mb-3">Anak</p>
        {children.loading && !children.data && <LoadingSpinner />}
        {children.error && <ErrorState message={children.error} onRetry={children.reload} />}
        {children.data && children.data.length === 0 && (
          <p className="text-sm text-gray-400">Belum ada siswa yang terhubung.</p>
        )}
        <div className="space-y-3">
          {children.data?.map((c) => (
            <div key={c.id} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800">{c.name}</p>
                <p className="text-xs text-gray-400">NIS {c.nis}</p>
              </div>
              <span className="text-xs text-gray-500">Kelas {c.className}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="flex items-center justify-center gap-2 w-full py-3 bg-white border border-red-100 text-red-500 rounded-2xl text-sm font-medium hover:bg-red-50 transition"
      >
        <LogOut size={18} />
        Keluar
      </button>
    </WaliShell>
  );
}
