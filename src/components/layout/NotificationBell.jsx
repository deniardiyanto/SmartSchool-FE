import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Bell, CalendarCheck, FileText, Users } from 'lucide-react';
import ErrorState from '../common/ErrorState';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/api';
import { getActivities } from '../../services/dashboardService';
import { parseUtc, timeAgo } from '../../utils/format';

const LIMIT = 10;
const POLL_MS = 60_000;

const TYPE_ICON = {
  student_created: Users,
  student_imported: Users,
  attendance_created: CalendarCheck,
  attendance_updated: CalendarCheck,
  attendance_closed: CalendarCheck,
  violation_added: AlertTriangle,
  point_adjusted: AlertTriangle,
};

// Status "sudah dibaca" disimpan per akun di browser ini (BE belum punya data baca per user).
const storageKey = (userId) => `smartschool.notif.lastSeen.${userId ?? 'anon'}`;

function readLastSeen(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

function writeLastSeen(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // diabaikan: badge hanya bertahan selama halaman terbuka
  }
}

const timeOf = (item) => parseUtc(item.occurredAt).getTime();
const latestTime = (items) => items.reduce((max, i) => Math.max(max, timeOf(i) || 0), 0);

export default function NotificationBell() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const key = storageKey(user?.id);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [open, setOpenState] = useState(false);
  const [highlightFrom, setHighlightFrom] = useState(0);

  const lastSeenRef = useRef(readLastSeen(key));
  const [lastSeen, setLastSeen] = useState(lastSeenRef.current);
  const openRef = useRef(false);
  const rootRef = useRef(null);

  const commitLastSeen = useCallback(
    (value) => {
      lastSeenRef.current = value;
      setLastSeen(value);
      writeLastSeen(key, value);
    },
    [key],
  );

  const setOpen = useCallback((next) => {
    openRef.current = next;
    setOpenState(next);
  }, []);

  const fetchItems = useCallback(
    async (signal) => {
      try {
        const data = (await getActivities(LIMIT, signal)) ?? [];
        setItems(data);
        setError(null);

        const latest = latestTime(data);
        if (lastSeenRef.current === null) {
          // Pertama kali di browser ini: aktivitas yang sudah ada dianggap terbaca.
          commitLastSeen(latest);
        } else if (openRef.current && latest > lastSeenRef.current) {
          // Dropdown sedang terbuka: yang masuk sekarang langsung terbaca.
          commitLastSeen(latest);
        }
      } catch (err) {
        if (signal?.aborted) return;
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [commitLastSeen],
  );

  // Ambil saat dimuat, lalu polling tiap 60 detik (dilewati saat tab tidak terlihat).
  useEffect(() => {
    const controller = new AbortController();
    fetchItems(controller.signal);
    const timer = setInterval(() => {
      if (!document.hidden) fetchItems(controller.signal);
    }, POLL_MS);

    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [fetchItems]);

  // Tutup saat klik di luar atau menekan Esc.
  useEffect(() => {
    if (!open) return undefined;

    const onMouseDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setOpen]);

  const unreadCount =
    open || lastSeen === null ? 0 : items.filter((i) => timeOf(i) > lastSeen).length;

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    // Simpan batas lama agar item baru tetap ditandai selama dropdown terbuka.
    setHighlightFrom(lastSeenRef.current ?? 0);
    const latest = latestTime(items);
    if (latest > (lastSeenRef.current ?? 0)) commitLastSeen(latest);
    setOpen(true);
    fetchItems();
  };

  const handleItemClick = (item) => {
    setOpen(false);
    if (item.link) navigate(item.link);
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label={unreadCount > 0 ? `Notifikasi, ${unreadCount} belum dibaca` : 'Notifikasi'}
        aria-haspopup="true"
        aria-expanded={open}
        className="relative p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition"
      >
        <Bell size={20} className="text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-semibold rounded-full">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-96 max-w-[90vw] bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-800">Notifikasi</p>
            <p className="text-xs text-gray-400">Aktivitas terbaru sekolah</p>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {error && (
              <div className="p-3">
                <ErrorState message={error} onRetry={() => fetchItems()} />
              </div>
            )}

            {!error && loading && items.length === 0 && (
              <p className="px-4 py-6 text-sm text-center text-gray-400">Memuat...</p>
            )}

            {!error && !loading && items.length === 0 && (
              <p className="px-4 py-6 text-sm text-center text-gray-400">
                Belum ada aktivitas.
              </p>
            )}

            {items.length > 0 && (
              <ul className="divide-y divide-gray-50">
                {items.map((item) => {
                  const Icon = TYPE_ICON[item.type] ?? FileText;
                  const isNew = timeOf(item) > highlightFrom;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleItemClick(item)}
                        className={`w-full flex items-start gap-3 px-4 py-3 text-left transition hover:bg-gray-50 ${
                          isNew ? 'bg-blue-50/60' : ''
                        }`}
                      >
                        <span className="mt-0.5 w-8 h-8 flex-shrink-0 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                          <Icon size={16} />
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-medium text-gray-800 truncate">
                            {item.title}
                          </span>
                          {item.description && (
                            <span className="block text-xs text-gray-500 truncate">
                              {item.description}
                            </span>
                          )}
                          <span className="block text-xs text-gray-400 mt-0.5">
                            {timeAgo(item.occurredAt)}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
