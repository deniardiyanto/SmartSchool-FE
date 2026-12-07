// import { useCallback, useEffect, useRef, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { ArrowLeft, Expand, LogIn, LogOut, Radio, Volume2, VolumeX } from 'lucide-react';
// import { scanAttendance } from '../services/scanService';
// import { getErrorMessage } from '../services/api';
// import { formatTime } from '../utils/format';
// import useAuth from '../hooks/useAuth';
// import { homePathForRole } from '../utils/roles';

// // Scanner USB bekerja seperti keyboard dan tidak perlu Enter: barcode dianggap selesai
// // bila tidak ada karakter baru selama SCAN_COMPLETE_DELAY ms.
// const SCAN_COMPLETE_DELAY = 120;
// const RESET_DELAY = 2000;
// const DUPLICATE_SCAN_WINDOW = 1500;
// const MAX_ROWS = 10;
// const SOUND_KEY = 'smartschool.scanner.sound';

// // ---------------------------------------------------------------------------
// // Waktu
// // ---------------------------------------------------------------------------

// function toDate(value) {
//   if (!value) return null;
//   const v = /Z|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`;
//   const d = new Date(v);
//   return Number.isNaN(d.getTime()) ? null : d;
// }

// function formatDateTime(value) {
//   const d = toDate(value);
//   return d ? d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
// }

// function isCheckIn(type) {
//   const t = String(type || '').trim().toUpperCase();
//   return t === 'CHECK_IN' || t === 'CHECKIN';
// }

// function isCheckOut(type) {
//   const t = String(type || '').trim().toUpperCase();
//   return t === 'CHECK_OUT' || t === 'CHECKOUT';
// }

// // ---------------------------------------------------------------------------
// // Suara. Utama: suara manusia (Web Speech API, bahasa Indonesia).
// // Bila browser tidak punya speechSynthesis, jatuh ke nada Web Audio seperti sebelumnya.
// // ---------------------------------------------------------------------------

// function playTone(frequency, type, duration) {
//   try {
//     const Ctx = window.AudioContext || window.webkitAudioContext;
//     if (!Ctx) return;
//     const ctx = new Ctx();
//     const osc = ctx.createOscillator();
//     const gain = ctx.createGain();
//     osc.connect(gain);
//     gain.connect(ctx.destination);
//     osc.frequency.value = frequency;
//     osc.type = type;
//     gain.gain.setValueAtTime(0.3, ctx.currentTime);
//     gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
//     osc.start();
//     osc.stop(ctx.currentTime + duration);
//     osc.addEventListener('ended', () => ctx.close());
//   } catch {
//     // abaikan
//   }
// }

// // Daftar voice dimuat asinkron oleh browser, jadi disimpan di cache saat siap.
// let voiceCache = [];

// function loadVoices() {
//   if (typeof window === 'undefined' || !window.speechSynthesis) return [];
//   const list = window.speechSynthesis.getVoices();
//   if (list.length) voiceCache = list;
//   return voiceCache;
// }

// function pickIndonesianVoice() {
//   const id = loadVoices().filter(
//     (v) => /^id([-_]|$)/i.test(v.lang) || /indonesia|gadis|ardi|damayanti/i.test(v.name)
//   );
//   // Utamakan voice "Natural"/online (Edge), lalu perempuan, lalu yang pertama.
//   return (
//     id.find((v) => /natural|online/i.test(v.name)) ||
//     id.find((v) => /gadis|damayanti|female|wanita/i.test(v.name)) ||
//     id[0] ||
//     null
//   );
// }

// function speak(text, { rate = 1, pitch = 1 } = {}) {
//   const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
//   if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
//   try {
//     synth.cancel();
//     const u = new SpeechSynthesisUtterance(text);
//     u.lang = 'id-ID';
//     const voice = pickIndonesianVoice();
//     // Tanpa voice Indonesia, teks Indonesia akan terdengar aneh (dibaca logat asing): pakai nada saja.
//     if (!voice) return false;
//     u.voice = voice;
//     u.rate = rate;
//     u.pitch = pitch;
//     u.volume = 1;
//     synth.speak(u);
//     return true;
//   } catch {
//     return false;
//   }
// }

// function firstName(name) {
//   const n = String(name || '').trim().split(/\s+/)[0];
//   return n || '';
// }

// function successSpeech(data) {
//   const name = firstName(data.studentName);
//   const late = /late|terlambat/i.test(String(data.status || ''));
//   if (isCheckOut(data.scanType)) {
//     return `Sampai jumpa${name ? ', ' + name : ''}. Hati-hati di jalan.`;
//   }
//   return `Selamat datang${name ? ', ' + name : ''}.${late ? ' Anda terlambat hari ini.' : ' Presensi berhasil.'}`;
// }

// const FAIL_SPEECH = 'Maaf, scan gagal. Silakan coba lagi.';

// // ---------------------------------------------------------------------------
// // Tampilan
// // ---------------------------------------------------------------------------

// const STATUS_STYLE = {
//   ready: { text: 'text-emerald-300', dot: 'bg-emerald-400' },
//   processing: { text: 'text-amber-300', dot: 'bg-amber-400 animate-pulse' },
//   error: { text: 'text-rose-300', dot: 'bg-rose-400' },
// };

// const CSS = `
// @keyframes ss-ring { 0% { transform: scale(.6); opacity: .55 } 100% { transform: scale(2.1); opacity: 0 } }
// @keyframes ss-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
// @keyframes ss-pop { 0% { transform: translateY(24px) scale(.94); opacity: 0 } 100% { transform: none; opacity: 1 } }
// @keyframes ss-shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-10px) } 40% { transform: translateX(9px) } 60% { transform: translateX(-6px) } 80% { transform: translateX(4px) } }
// @keyframes ss-row { 0% { transform: translateX(-14px); opacity: 0; background: rgba(52,211,153,.25) } 100% { transform: none; opacity: 1; background: transparent } }
// @keyframes ss-flash-ok { 0% { opacity: .55 } 100% { opacity: 0 } }
// @keyframes ss-draw { to { stroke-dashoffset: 0 } }
// @keyframes ss-scanline { 0% { top: 8% } 50% { top: 88% } 100% { top: 8% } }
// @keyframes ss-blob { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(30px,-40px) scale(1.15) } }
// .ss-ring { animation: ss-ring 2.6s ease-out infinite }
// .ss-float { animation: ss-float 3.2s ease-in-out infinite }
// .ss-pop { animation: ss-pop .45s cubic-bezier(.2,.9,.3,1.2) both }
// .ss-shake { animation: ss-shake .5s ease-in-out }
// .ss-row { animation: ss-row .9s ease-out both }
// .ss-flash { animation: ss-flash-ok .9s ease-out forwards }
// .ss-draw { stroke-dasharray: 60; stroke-dashoffset: 60; animation: ss-draw .5s .15s ease-out forwards }
// .ss-scanline { animation: ss-scanline 2.4s ease-in-out infinite }
// .ss-blob { animation: ss-blob 14s ease-in-out infinite }
// @media (prefers-reduced-motion: reduce) {
//   .ss-ring, .ss-float, .ss-scanline, .ss-blob { animation: none }
// }
// `;

// function Clock() {
//   const [now, setNow] = useState(() => new Date());
//   useEffect(() => {
//     const t = setInterval(() => setNow(new Date()), 1000);
//     return () => clearInterval(t);
//   }, []);
//   return (
//     <div className="text-right leading-tight">
//       <div className="text-2xl font-bold tabular-nums">
//         {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
//       </div>
//       <div className="text-xs text-slate-400">
//         {now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
//       </div>
//     </div>
//   );
// }

// function ScanList({ title, icon: Icon, accent, rows }) {
//   return (
//     <section className="flex flex-col min-h-0 rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5">
//       <div className="flex items-center justify-between mb-3">
//         <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
//           <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${accent}`}>
//             <Icon size={16} />
//           </span>
//           {title}
//         </h3>
//         <span className="text-xs text-slate-400">
//           Hari Ini · <span className="font-semibold text-slate-200">{rows.length}</span>
//         </span>
//       </div>
//       <div className="flex-1 overflow-y-auto">
//         {rows.length === 0 ? (
//           <p className="text-center text-slate-500 text-sm py-10">Belum ada scan</p>
//         ) : (
//           <ul className="space-y-2">
//             {rows.map((r, i) => (
//               <li
//                 key={r.key}
//                 className={`flex items-center gap-3 rounded-xl px-3 py-2 ${i === 0 ? 'ss-row' : ''}`}
//               >
//                 <span className="w-6 text-xs text-slate-500 tabular-nums">{i + 1}</span>
//                 <div className="flex-1 min-w-0">
//                   <p className="text-sm font-medium text-white truncate">{r.studentName || '-'}</p>
//                   <p className="text-xs text-slate-400 truncate">{r.classRoomName || '-'}</p>
//                 </div>
//                 <span className="text-xs text-slate-300 tabular-nums">{formatTime(r.scanTime)}</span>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>
//     </section>
//   );
// }

// function ResultCard({ result }) {
//   const d = result.data;

//   if (!result.ok) {
//     return (
//       <div className="ss-pop ss-shake w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-rose-500/15 border border-rose-400/40 text-rose-100">
//         <div className="flex items-center gap-3 mb-2">
//           <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
//             <circle cx="20" cy="20" r="19" stroke="#fb7185" strokeWidth="2" />
//             <path d="M13 13l14 14M27 13L13 27" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
//           </svg>
//           <p className="font-bold text-lg">Absensi gagal</p>
//         </div>
//         <p className="text-base font-medium">{result.message}</p>
//       </div>
//     );
//   }

//   const initial = (d.studentName || '?').trim().charAt(0).toUpperCase();

//   return (
//     <div className="ss-pop w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-emerald-500/15 border border-emerald-400/40 text-emerald-50">
//       <div className="flex items-center gap-4">
//         <div className="relative w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-2xl font-bold text-slate-900">
//           {initial}
//           <svg className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full" width="28" height="28" viewBox="0 0 28 28" fill="none">
//             <circle cx="14" cy="14" r="13" stroke="#34d399" strokeWidth="2" />
//             <path className="ss-draw" d="M8 14.5l4 4 8-9" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
//           </svg>
//         </div>
//         <div className="min-w-0">
//           <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">{result.message}</p>
//           <p className="text-2xl font-bold text-white truncate">{d.studentName || '-'}</p>
//           <p className="text-sm text-emerald-100/80">{d.classRoomName ? `Kelas ${d.classRoomName}` : '-'}</p>
//         </div>
//       </div>

//       <span className="inline-block mt-4 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-sm font-bold">
//         {d.status || '-'}
//       </span>

//       <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs text-emerald-100/80">
//         <dt>RFID</dt><dd className="text-white">{d.barcodeValue || '-'}</dd>
//         <dt>Tipe</dt><dd className="text-white">{d.scanType || '-'}</dd>
//         <dt>Waktu</dt><dd className="text-white">{formatDateTime(d.scanTime)}</dd>
//         <dt>Point</dt><dd className="text-white">{d.point ?? 0}</dd>
//         <dt>Keterangan</dt><dd className="text-white">{d.reason || '-'}</dd>
//       </dl>
//     </div>
//   );
// }

// export default function ScanPage() {
//   const { user } = useAuth();
//   const backPath = homePathForRole(user?.role) || '/';

//   const inputRef = useRef(null);
//   const [value, setValue] = useState('');
//   const [busy, setBusy] = useState(false);
//   const [status, setStatus] = useState({ kind: 'ready', text: 'Scanner Ready' });
//   const [result, setResult] = useState(null); // { ok, message, data, id }
//   const [checkIns, setCheckIns] = useState([]);
//   const [checkOuts, setCheckOuts] = useState([]);
//   const [voiceName, setVoiceName] = useState(null); // null = belum ada voice Indonesia
//   const [soundOn, setSoundOn] = useState(() => {
//     try {
//       return localStorage.getItem(SOUND_KEY) !== 'off';
//     } catch {
//       return true;
//     }
//   });

//   const scanTimer = useRef(null);
//   const resetTimer = useRef(null);
//   const busyRef = useRef(false);
//   const soundRef = useRef(soundOn);
//   const last = useRef({ barcode: '', at: 0 });
//   const seq = useRef(0);

//   useEffect(() => {
//     soundRef.current = soundOn;
//     try {
//       localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
//     } catch {
//       // abaikan
//     }
//     if (!soundOn) window.speechSynthesis?.cancel();
//   }, [soundOn]);

//   // Daftar suara browser dimuat asinkron; panggil sekali agar siap saat scan pertama.
//   useEffect(() => {
//     const synth = window.speechSynthesis;
//     const refresh = () => setVoiceName(pickIndonesianVoice()?.name ?? null);
//     refresh();
//     synth?.addEventListener?.('voiceschanged', refresh);
//     return () => {
//       synth?.removeEventListener?.('voiceschanged', refresh);
//       synth?.cancel();
//     };
//   }, []);

//   const announce = useCallback((ok, text) => {
//     if (!soundRef.current) return;
//     // Suara manusia dulu; bila tidak tersedia pakai nada seperti versi sebelumnya.
//     const spoken = speak(text, ok ? { rate: 1, pitch: 1.05 } : { rate: 0.95, pitch: 0.9 });
//     if (!spoken) {
//       if (ok) playTone(880, 'sine', 0.3);
//       else playTone(300, 'sawtooth', 0.5);
//     }
//   }, []);

//   const focusInput = useCallback(() => {
//     if (!busyRef.current) inputRef.current?.focus();
//   }, []);

//   const resetScanner = useCallback(() => {
//     clearTimeout(scanTimer.current);
//     busyRef.current = false;
//     setBusy(false);
//     setValue('');
//     setResult(null);
//     setStatus({ kind: 'ready', text: 'Scanner Ready' });
//     // input baru aktif setelah render; fokus di tick berikutnya
//     setTimeout(() => inputRef.current?.focus(), 0);
//   }, []);

//   const addToList = useCallback((data) => {
//     const row = { ...data, key: ++seq.current };

//     if (isCheckIn(data.scanType)) {
//       setCheckIns((prev) => [row, ...prev].slice(0, MAX_ROWS));
//     } else if (isCheckOut(data.scanType)) {
//       setCheckOuts((prev) => [row, ...prev].slice(0, MAX_ROWS));
//     } else {
//       console.warn('scanType tidak dikenali:', data.scanType);
//     }
//   }, []);

//   const submit = useCallback(
//     async (raw) => {
//       const barcode = raw.trim();
//       if (!barcode || busyRef.current) return;

//       const now = Date.now();
//       if (barcode === last.current.barcode && now - last.current.at < DUPLICATE_SCAN_WINDOW) {
//         setValue('');
//         return;
//       }
//       last.current = { barcode, at: now };

//       busyRef.current = true;
//       setBusy(true);
//       clearTimeout(resetTimer.current);
//       setResult(null);
//       setStatus({ kind: 'processing', text: 'Processing...' });

//       try {
//         const body = await scanAttendance(barcode);

//         if (body?.success === false) {
//           throw new Error(body.message || 'Absensi gagal.');
//         }
//         if (!body?.data) {
//           throw new Error('Data absensi tidak ditemukan.');
//         }

//         setResult({ ok: true, message: body.message || 'Absensi berhasil', data: body.data, id: ++seq.current });
//         addToList(body.data);
//         announce(true, successSpeech(body.data));
//         setStatus({ kind: 'ready', text: 'Scan berikutnya...' });
//       } catch (err) {
//         setResult({
//           ok: false,
//           message: err.response ? getErrorMessage(err) : err.message || 'Terjadi kesalahan saat memproses absensi.',
//           id: ++seq.current,
//         });
//         announce(false, FAIL_SPEECH);
//         setStatus({ kind: 'error', text: 'Scan gagal' });
//       } finally {
//         resetTimer.current = setTimeout(resetScanner, RESET_DELAY);
//       }
//     },
//     [addToList, announce, resetScanner]
//   );

//   function handleChange(e) {
//     const next = e.target.value;
//     setValue(next);
//     if (busyRef.current) return;

//     clearTimeout(scanTimer.current);
//     scanTimer.current = setTimeout(() => submit(next), SCAN_COMPLETE_DELAY);
//   }

//   // Fokus awal, klik di mana saja mengembalikan fokus ke input, dan bersihkan timer saat keluar halaman.
//   useEffect(() => {
//     focusInput();
//     document.addEventListener('click', focusInput);
//     return () => {
//       document.removeEventListener('click', focusInput);
//       clearTimeout(scanTimer.current);
//       clearTimeout(resetTimer.current);
//     };
//   }, [focusInput]);

//   function toggleFullscreen() {
//     if (document.fullscreenElement) document.exitFullscreen?.();
//     else document.documentElement.requestFullscreen?.();
//   }

//   const s = STATUS_STYLE[status.kind];

//   return (
//     <div className="relative h-screen w-full overflow-hidden bg-slate-950 text-white p-6 flex flex-col">
//       <style>{CSS}</style>

//       {/* Latar bergerak */}
//       <div className="pointer-events-none absolute inset-0 overflow-hidden">
//         <div className="ss-blob absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-blue-600/30 blur-3xl" />
//         <div className="ss-blob absolute -bottom-40 right-0 w-[32rem] h-[32rem] rounded-full bg-indigo-500/25 blur-3xl" style={{ animationDelay: '-6s' }} />
//       </div>

//       {/* Kilatan hijau saat berhasil */}
//       {result?.ok && <div key={result.id} className="ss-flash pointer-events-none absolute inset-0 bg-emerald-400/30" />}

//       {/* Header */}
//       <header className="relative flex items-center justify-between mb-5">
//         <div className="flex items-center gap-4">
//           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold shadow-lg shadow-blue-600/30">
//             SS
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold leading-tight">SmartSchool</h1>
//             <p className="text-sm text-slate-400">Attendance Scanner</p>
//           </div>
//         </div>

//         <div className="flex items-center gap-5">
//           <div className={`flex items-center gap-2 text-sm font-bold ${s.text}`}>
//             <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
//             {status.text}
//           </div>
//           {soundOn && (
//             <span
//               className={`hidden xl:inline text-xs max-w-[16rem] truncate ${voiceName ? 'text-slate-400' : 'text-amber-300'}`}
//               title={voiceName ?? 'Voice Indonesia belum terpasang di komputer ini'}
//             >
//               {voiceName ? `Suara: ${voiceName}` : 'Voice Indonesia belum terpasang — memakai nada'}
//             </span>
//           )}
//           <button
//             onClick={() => setSoundOn((v) => !v)}
//             title={soundOn ? 'Matikan suara' : 'Nyalakan suara'}
//             className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
//           >
//             {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} className="text-slate-400" />}
//           </button>
//           <button
//             onClick={toggleFullscreen}
//             title="Layar penuh"
//             className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
//           >
//             <Expand size={18} />
//           </button>
//           <Link
//             to={backPath}
//             className="hidden sm:flex items-center gap-2 px-3 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm"
//           >
//             <ArrowLeft size={16} /> Dashboard
//           </Link>
//           <Clock />
//         </div>
//       </header>

//       {/* Isi */}
//       <main className="relative flex-1 min-h-0 grid gap-5 grid-cols-1 lg:grid-cols-[minmax(400px,1.4fr)_minmax(300px,1fr)_minmax(300px,1fr)]">
//         <section className="relative flex flex-col items-center justify-center text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-8 overflow-y-auto">
//           {/* Ikon dengan cincin berdenyut */}
//           <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
//             {!busy && (
//               <>
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" />
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '.9s' }} />
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '1.8s' }} />
//               </>
//             )}
//             <div
//               className={`ss-float relative w-28 h-28 rounded-full flex items-center justify-center overflow-hidden shadow-2xl ${
//                 busy ? 'bg-amber-500/80 shadow-amber-500/40' : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-600/40'
//               }`}
//             >
//               <Radio size={48} />
//               {busy && <span className="ss-scanline absolute left-3 right-3 h-0.5 bg-white/80 rounded" />}
//             </div>
//           </div>

//           <h2 className="text-3xl font-bold">Silakan Tap Kartu</h2>
//           <p className="text-slate-400 mt-1 mb-6">Arahkan barcode ke scanner — scan akan diproses otomatis</p>

//           <input
//             ref={inputRef}
//             type="text"
//             value={value}
//             onChange={handleChange}
//             onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
//             disabled={busy}
//             autoComplete="off"
//             placeholder="Menunggu barcode..."
//             className="w-full max-w-md px-5 py-4 rounded-2xl bg-slate-900/70 border border-white/15 text-center text-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-60"
//           />

//           {busy && <p className="mt-4 text-sm font-bold text-amber-300 animate-pulse">Memproses...</p>}

//           {result && <ResultCard key={result.id} result={result} />}
//         </section>

//         <ScanList title="Check In" icon={LogIn} accent="bg-emerald-400/20 text-emerald-300" rows={checkIns} />
//         <ScanList title="Check Out" icon={LogOut} accent="bg-sky-400/20 text-sky-300" rows={checkOuts} />
//       </main>

//       <footer className="relative text-center text-[11px] text-slate-500 mt-4">SmartSchool Attendance System</footer>
//     </div>
//   );
// }

//fix update camera
// import { useCallback, useEffect, useRef, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { ArrowLeft, Camera, CameraOff, Expand, LogIn, LogOut, Radio, Volume2, VolumeX } from 'lucide-react';
// import { scanAttendance } from '../services/scanService';
// import { getErrorMessage } from '../services/api';
// import { formatTime } from '../utils/format';
// import useAuth from '../hooks/useAuth';
// import { homePathForRole } from '../utils/roles';

// // Scanner USB bekerja seperti keyboard dan tidak perlu Enter: barcode dianggap selesai
// // bila tidak ada karakter baru selama SCAN_COMPLETE_DELAY ms.
// const SCAN_COMPLETE_DELAY = 120;
// const RESET_DELAY = 2000;
// const DUPLICATE_SCAN_WINDOW = 1500;
// const MAX_ROWS = 10;
// const SOUND_KEY = 'smartschool.scanner.sound';
// const CAMERA_INTERVAL = 200; // ms antar percobaan baca barcode dari kamera
// const CAMERA_REARM = 2500; // kartu harus hilang dari kamera selama ini sebelum boleh dibaca lagi

// // Di layar sentuh yang sempit (HP) kamera menyala otomatis; di PC memakai alat scanner/keyboard.
// function prefersCamera() {
//   try {
//     return navigator.maxTouchPoints > 0 && window.innerWidth < 768;
//   } catch {
//     return false;
//   }
// }

// // ---------------------------------------------------------------------------
// // Waktu
// // ---------------------------------------------------------------------------

// function toDate(value) {
//   if (!value) return null;
//   const v = /Z|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`;
//   const d = new Date(v);
//   return Number.isNaN(d.getTime()) ? null : d;
// }

// function formatDateTime(value) {
//   const d = toDate(value);
//   return d ? d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
// }

// function isCheckIn(type) {
//   const t = String(type || '').trim().toUpperCase();
//   return t === 'CHECK_IN' || t === 'CHECKIN';
// }

// function isCheckOut(type) {
//   const t = String(type || '').trim().toUpperCase();
//   return t === 'CHECK_OUT' || t === 'CHECKOUT';
// }

// // ---------------------------------------------------------------------------
// // Suara. Utama: suara manusia (Web Speech API, bahasa Indonesia).
// // Bila browser tidak punya speechSynthesis, jatuh ke nada Web Audio seperti sebelumnya.
// // ---------------------------------------------------------------------------

// function playTone(frequency, type, duration) {
//   try {
//     const Ctx = window.AudioContext || window.webkitAudioContext;
//     if (!Ctx) return;
//     const ctx = new Ctx();
//     const osc = ctx.createOscillator();
//     const gain = ctx.createGain();
//     osc.connect(gain);
//     gain.connect(ctx.destination);
//     osc.frequency.value = frequency;
//     osc.type = type;
//     gain.gain.setValueAtTime(0.3, ctx.currentTime);
//     gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
//     osc.start();
//     osc.stop(ctx.currentTime + duration);
//     osc.addEventListener('ended', () => ctx.close());
//   } catch {
//     // abaikan
//   }
// }

// // Daftar voice dimuat asinkron oleh browser, jadi disimpan di cache saat siap.
// let voiceCache = [];

// function loadVoices() {
//   if (typeof window === 'undefined' || !window.speechSynthesis) return [];
//   const list = window.speechSynthesis.getVoices();
//   if (list.length) voiceCache = list;
//   return voiceCache;
// }

// function pickIndonesianVoice() {
//   const id = loadVoices().filter(
//     (v) => /^id([-_]|$)/i.test(v.lang) || /indonesia|gadis|ardi|damayanti/i.test(v.name)
//   );
//   // Utamakan voice "Natural"/online (Edge), lalu perempuan, lalu yang pertama.
//   return (
//     id.find((v) => /natural|online/i.test(v.name)) ||
//     id.find((v) => /gadis|damayanti|female|wanita/i.test(v.name)) ||
//     id[0] ||
//     null
//   );
// }

// function speak(text, { rate = 1, pitch = 1 } = {}) {
//   const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
//   if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
//   try {
//     synth.cancel();
//     const u = new SpeechSynthesisUtterance(text);
//     u.lang = 'id-ID';
//     const voice = pickIndonesianVoice();
//     // Tanpa voice Indonesia, teks Indonesia akan terdengar aneh (dibaca logat asing): pakai nada saja.
//     if (!voice) return false;
//     u.voice = voice;
//     u.rate = rate;
//     u.pitch = pitch;
//     u.volume = 1;
//     synth.speak(u);
//     return true;
//   } catch {
//     return false;
//   }
// }

// function firstName(name) {
//   const n = String(name || '').trim().split(/\s+/)[0];
//   return n || '';
// }

// function successSpeech(data) {
//   const name = firstName(data.studentName);
//   const late = /late|terlambat/i.test(String(data.status || ''));
//   if (isCheckOut(data.scanType)) {
//     return `Sampai jumpa${name ? ', ' + name : ''}. Hati-hati di jalan.`;
//   }
//   return `Selamat datang${name ? ', ' + name : ''}.${late ? ' Anda terlambat hari ini.' : ' Presensi berhasil.'}`;
// }

// const FAIL_SPEECH = 'Maaf, scan gagal. Silakan coba lagi.';

// // ---------------------------------------------------------------------------
// // Tampilan
// // ---------------------------------------------------------------------------

// const STATUS_STYLE = {
//   ready: { text: 'text-emerald-300', dot: 'bg-emerald-400' },
//   processing: { text: 'text-amber-300', dot: 'bg-amber-400 animate-pulse' },
//   error: { text: 'text-rose-300', dot: 'bg-rose-400' },
// };

// const CSS = `
// @keyframes ss-ring { 0% { transform: scale(.6); opacity: .55 } 100% { transform: scale(2.1); opacity: 0 } }
// @keyframes ss-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
// @keyframes ss-pop { 0% { transform: translateY(24px) scale(.94); opacity: 0 } 100% { transform: none; opacity: 1 } }
// @keyframes ss-shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-10px) } 40% { transform: translateX(9px) } 60% { transform: translateX(-6px) } 80% { transform: translateX(4px) } }
// @keyframes ss-row { 0% { transform: translateX(-14px); opacity: 0; background: rgba(52,211,153,.25) } 100% { transform: none; opacity: 1; background: transparent } }
// @keyframes ss-flash-ok { 0% { opacity: .55 } 100% { opacity: 0 } }
// @keyframes ss-draw { to { stroke-dashoffset: 0 } }
// @keyframes ss-scanline { 0% { top: 8% } 50% { top: 88% } 100% { top: 8% } }
// @keyframes ss-blob { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(30px,-40px) scale(1.15) } }
// .ss-ring { animation: ss-ring 2.6s ease-out infinite }
// .ss-float { animation: ss-float 3.2s ease-in-out infinite }
// .ss-pop { animation: ss-pop .45s cubic-bezier(.2,.9,.3,1.2) both }
// .ss-shake { animation: ss-shake .5s ease-in-out }
// .ss-row { animation: ss-row .9s ease-out both }
// .ss-flash { animation: ss-flash-ok .9s ease-out forwards }
// .ss-draw { stroke-dasharray: 60; stroke-dashoffset: 60; animation: ss-draw .5s .15s ease-out forwards }
// .ss-scanline { animation: ss-scanline 2.4s ease-in-out infinite }
// .ss-blob { animation: ss-blob 14s ease-in-out infinite }
// @media (prefers-reduced-motion: reduce) {
//   .ss-ring, .ss-float, .ss-scanline, .ss-blob { animation: none }
// }
// `;

// function Clock() {
//   const [now, setNow] = useState(() => new Date());
//   useEffect(() => {
//     const t = setInterval(() => setNow(new Date()), 1000);
//     return () => clearInterval(t);
//   }, []);
//   return (
//     <div className="text-right leading-tight">
//       <div className="text-2xl font-bold tabular-nums">
//         {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
//       </div>
//       <div className="text-xs text-slate-400">
//         {now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
//       </div>
//     </div>
//   );
// }

// function ScanList({ title, icon: Icon, accent, rows }) {
//   return (
//     <section className="flex flex-col min-h-0 rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5">
//       <div className="flex items-center justify-between mb-3">
//         <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
//           <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${accent}`}>
//             <Icon size={16} />
//           </span>
//           {title}
//         </h3>
//         <span className="text-xs text-slate-400">
//           Hari Ini · <span className="font-semibold text-slate-200">{rows.length}</span>
//         </span>
//       </div>
//       <div className="flex-1 overflow-y-auto">
//         {rows.length === 0 ? (
//           <p className="text-center text-slate-500 text-sm py-10">Belum ada scan</p>
//         ) : (
//           <ul className="space-y-2">
//             {rows.map((r, i) => (
//               <li
//                 key={r.key}
//                 className={`flex items-center gap-3 rounded-xl px-3 py-2 ${i === 0 ? 'ss-row' : ''}`}
//               >
//                 <span className="w-6 text-xs text-slate-500 tabular-nums">{i + 1}</span>
//                 <div className="flex-1 min-w-0">
//                   <p className="text-sm font-medium text-white truncate">{r.studentName || '-'}</p>
//                   <p className="text-xs text-slate-400 truncate">{r.classRoomName || '-'}</p>
//                 </div>
//                 <span className="text-xs text-slate-300 tabular-nums">{formatTime(r.scanTime)}</span>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>
//     </section>
//   );
// }

// function ResultCard({ result }) {
//   const d = result.data;

//   if (!result.ok) {
//     return (
//       <div className="ss-pop ss-shake w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-rose-500/15 border border-rose-400/40 text-rose-100">
//         <div className="flex items-center gap-3 mb-2">
//           <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
//             <circle cx="20" cy="20" r="19" stroke="#fb7185" strokeWidth="2" />
//             <path d="M13 13l14 14M27 13L13 27" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
//           </svg>
//           <p className="font-bold text-lg">Absensi gagal</p>
//         </div>
//         <p className="text-base font-medium">{result.message}</p>
//       </div>
//     );
//   }

//   const initial = (d.studentName || '?').trim().charAt(0).toUpperCase();

//   return (
//     <div className="ss-pop w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-emerald-500/15 border border-emerald-400/40 text-emerald-50">
//       <div className="flex items-center gap-4">
//         <div className="relative w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-2xl font-bold text-slate-900">
//           {initial}
//           <svg className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full" width="28" height="28" viewBox="0 0 28 28" fill="none">
//             <circle cx="14" cy="14" r="13" stroke="#34d399" strokeWidth="2" />
//             <path className="ss-draw" d="M8 14.5l4 4 8-9" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
//           </svg>
//         </div>
//         <div className="min-w-0">
//           <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">{result.message}</p>
//           <p className="text-2xl font-bold text-white truncate">{d.studentName || '-'}</p>
//           <p className="text-sm text-emerald-100/80">{d.classRoomName ? `Kelas ${d.classRoomName}` : '-'}</p>
//         </div>
//       </div>

//       <span className="inline-block mt-4 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-sm font-bold">
//         {d.status || '-'}
//       </span>

//       <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs text-emerald-100/80">
//         <dt>RFID</dt><dd className="text-white">{d.barcodeValue || '-'}</dd>
//         <dt>Tipe</dt><dd className="text-white">{d.scanType || '-'}</dd>
//         <dt>Waktu</dt><dd className="text-white">{formatDateTime(d.scanTime)}</dd>
//         <dt>Point</dt><dd className="text-white">{d.point ?? 0}</dd>
//         <dt>Keterangan</dt><dd className="text-white">{d.reason || '-'}</dd>
//       </dl>
//     </div>
//   );
// }

// export default function ScanPage() {
//   const { user } = useAuth();
//   const backPath = homePathForRole(user?.role) || '/';

//   const inputRef = useRef(null);
//   const [value, setValue] = useState('');
//   const [busy, setBusy] = useState(false);
//   const [status, setStatus] = useState({ kind: 'ready', text: 'Scanner Ready' });
//   const [result, setResult] = useState(null); // { ok, message, data, id }
//   const [checkIns, setCheckIns] = useState([]);
//   const [checkOuts, setCheckOuts] = useState([]);
//   const [cameraOn, setCameraOn] = useState(prefersCamera);
//   const [cameraError, setCameraError] = useState(null);
//   const [voiceName, setVoiceName] = useState(null); // null = belum ada voice Indonesia
//   const [soundOn, setSoundOn] = useState(() => {
//     try {
//       return localStorage.getItem(SOUND_KEY) !== 'off';
//     } catch {
//       return true;
//     }
//   });

//   const videoRef = useRef(null);
//   const cameraRef = useRef(prefersCamera());
//   const scanTimer = useRef(null);
//   const resetTimer = useRef(null);
//   const busyRef = useRef(false);
//   const soundRef = useRef(soundOn);
//   const last = useRef({ barcode: '', at: 0 });
//   const seq = useRef(0);

//   useEffect(() => {
//     soundRef.current = soundOn;
//     try {
//       localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
//     } catch {
//       // abaikan
//     }
//     if (!soundOn) window.speechSynthesis?.cancel();
//   }, [soundOn]);

//   // Daftar suara browser dimuat asinkron; panggil sekali agar siap saat scan pertama.
//   useEffect(() => {
//     const synth = window.speechSynthesis;
//     const refresh = () => setVoiceName(pickIndonesianVoice()?.name ?? null);
//     refresh();
//     synth?.addEventListener?.('voiceschanged', refresh);
//     return () => {
//       synth?.removeEventListener?.('voiceschanged', refresh);
//       synth?.cancel();
//     };
//   }, []);

//   const announce = useCallback((ok, text) => {
//     if (!soundRef.current) return;
//     // Suara manusia dulu; bila tidak tersedia pakai nada seperti versi sebelumnya.
//     const spoken = speak(text, ok ? { rate: 1, pitch: 1.05 } : { rate: 0.95, pitch: 0.9 });
//     if (!spoken) {
//       if (ok) playTone(880, 'sine', 0.3);
//       else playTone(300, 'sawtooth', 0.5);
//     }
//   }, []);

//   const focusInput = useCallback(() => {
//     if (!busyRef.current && !cameraRef.current) inputRef.current?.focus();
//   }, []);

//   const resetScanner = useCallback(() => {
//     clearTimeout(scanTimer.current);
//     busyRef.current = false;
//     setBusy(false);
//     setValue('');
//     setResult(null);
//     setStatus({ kind: 'ready', text: 'Scanner Ready' });
//     // input baru aktif setelah render; fokus di tick berikutnya
//     setTimeout(() => {
//       if (!cameraRef.current) inputRef.current?.focus();
//     }, 0);
//   }, []);

//   const addToList = useCallback((data) => {
//     const row = { ...data, key: ++seq.current };

//     if (isCheckIn(data.scanType)) {
//       setCheckIns((prev) => [row, ...prev].slice(0, MAX_ROWS));
//     } else if (isCheckOut(data.scanType)) {
//       setCheckOuts((prev) => [row, ...prev].slice(0, MAX_ROWS));
//     } else {
//       console.warn('scanType tidak dikenali:', data.scanType);
//     }
//   }, []);

//   const submit = useCallback(
//     async (raw) => {
//       const barcode = raw.trim();
//       if (!barcode || busyRef.current) return;

//       const now = Date.now();
//       if (barcode === last.current.barcode && now - last.current.at < DUPLICATE_SCAN_WINDOW) {
//         setValue('');
//         return;
//       }
//       last.current = { barcode, at: now };

//       busyRef.current = true;
//       setBusy(true);
//       clearTimeout(resetTimer.current);
//       setResult(null);
//       setStatus({ kind: 'processing', text: 'Processing...' });

//       try {
//         const body = await scanAttendance(barcode);

//         if (body?.success === false) {
//           throw new Error(body.message || 'Absensi gagal.');
//         }
//         if (!body?.data) {
//           throw new Error('Data absensi tidak ditemukan.');
//         }

//         setResult({ ok: true, message: body.message || 'Absensi berhasil', data: body.data, id: ++seq.current });
//         addToList(body.data);
//         announce(true, successSpeech(body.data));
//         setStatus({ kind: 'ready', text: 'Scan berikutnya...' });
//       } catch (err) {
//         setResult({
//           ok: false,
//           message: err.response ? getErrorMessage(err) : err.message || 'Terjadi kesalahan saat memproses absensi.',
//           id: ++seq.current,
//         });
//         announce(false, FAIL_SPEECH);
//         setStatus({ kind: 'error', text: 'Scan gagal' });
//       } finally {
//         resetTimer.current = setTimeout(resetScanner, RESET_DELAY);
//       }
//     },
//     [addToList, announce, resetScanner]
//   );

//   function handleChange(e) {
//     const next = e.target.value;
//     setValue(next);
//     if (busyRef.current) return;

//     clearTimeout(scanTimer.current);
//     scanTimer.current = setTimeout(() => submit(next), SCAN_COMPLETE_DELAY);
//   }

//   // Fokus awal, klik di mana saja mengembalikan fokus ke input, dan bersihkan timer saat keluar halaman.
//   useEffect(() => {
//     focusInput();
//     document.addEventListener('click', focusInput);
//     return () => {
//       document.removeEventListener('click', focusInput);
//       clearTimeout(scanTimer.current);
//       clearTimeout(resetTimer.current);
//     };
//   }, [focusInput]);

//   // Pemindai kamera HP: memakai BarcodeDetector bawaan browser (tanpa library tambahan).
//   // Butuh HTTPS dan Chrome/Edge (Android atau desktop). Safari iPhone belum mendukungnya.
//   useEffect(() => {
//     cameraRef.current = cameraOn;
//     if (!cameraOn) return undefined;

//     let stream = null;
//     let timer = null;
//     let cancelled = false;
//     const seen = { code: '', at: 0 };

//     (async () => {
//       try {
//         if (!('BarcodeDetector' in window)) {
//           throw new Error(
//             'Browser ini belum mendukung pemindai kamera. Gunakan Chrome atau Edge (Android), atau ketik NIS / pakai alat scanner.'
//           );
//         }
//         if (!navigator.mediaDevices?.getUserMedia) {
//           throw new Error('Kamera tidak tersedia. Buka halaman lewat HTTPS.');
//         }

//         stream = await navigator.mediaDevices.getUserMedia({
//           video: { facingMode: { ideal: 'environment' } },
//           audio: false,
//         });

//         if (cancelled) {
//           stream.getTracks().forEach((t) => t.stop());
//           return;
//         }

//         const video = videoRef.current;
//         video.srcObject = stream;
//         await video.play();

//         const formats = await window.BarcodeDetector.getSupportedFormats();
//         const detector = new window.BarcodeDetector({ formats });
//         setCameraError(null);

//         timer = setInterval(async () => {
//           if (busyRef.current || video.readyState < 2) return;

//           try {
//             const codes = await detector.detect(video);
//             const code = codes[0]?.rawValue?.trim();
//             if (!code) return;

//             const now = Date.now();

//             // Kartu yang masih terlihat tidak dibaca ulang (mencegah check in lalu check out tak sengaja).
//             if (code === seen.code && now - seen.at < CAMERA_REARM) {
//               seen.at = now;
//               return;
//             }

//             seen.code = code;
//             seen.at = now;
//             submit(code);
//           } catch {
//             // frame belum siap / gagal dibaca: coba lagi di putaran berikutnya
//           }
//         }, CAMERA_INTERVAL);
//       } catch (err) {
//         if (cancelled) return;
//         const denied = err?.name === 'NotAllowedError';
//         setCameraError(
//           denied ? 'Izin kamera ditolak. Aktifkan izin kamera untuk situs ini di pengaturan browser.' : err.message || 'Kamera gagal dibuka.'
//         );
//         setCameraOn(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//       clearInterval(timer);
//       stream?.getTracks().forEach((t) => t.stop());
//     };
//   }, [cameraOn, submit]);

//   function toggleFullscreen() {
//     if (document.fullscreenElement) document.exitFullscreen?.();
//     else document.documentElement.requestFullscreen?.();
//   }

//   const s = STATUS_STYLE[status.kind];

//   return (
//     <div className="relative min-h-screen lg:h-screen w-full lg:overflow-hidden bg-slate-950 text-white p-4 sm:p-6 flex flex-col">
//       <style>{CSS}</style>

//       {/* Latar bergerak */}
//       <div className="pointer-events-none absolute inset-0 overflow-hidden">
//         <div className="ss-blob absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-blue-600/30 blur-3xl" />
//         <div className="ss-blob absolute -bottom-40 right-0 w-[32rem] h-[32rem] rounded-full bg-indigo-500/25 blur-3xl" style={{ animationDelay: '-6s' }} />
//       </div>

//       {/* Kilatan hijau saat berhasil */}
//       {result?.ok && <div key={result.id} className="ss-flash pointer-events-none absolute inset-0 bg-emerald-400/30" />}

//       {/* Header */}
//       <header className="relative flex flex-wrap items-center justify-between gap-3 mb-5">
//         <div className="flex items-center gap-4">
//           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold shadow-lg shadow-blue-600/30">
//             SS
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold leading-tight">SmartSchool</h1>
//             <p className="text-sm text-slate-400">Attendance Scanner</p>
//           </div>
//         </div>

//         <div className="flex flex-wrap items-center gap-3 sm:gap-5">
//           <div className={`flex items-center gap-2 text-sm font-bold ${s.text}`}>
//             <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
//             {status.text}
//           </div>
//           {soundOn && (
//             <span
//               className={`hidden xl:inline text-xs max-w-[16rem] truncate ${voiceName ? 'text-slate-400' : 'text-amber-300'}`}
//               title={voiceName ?? 'Voice Indonesia belum terpasang di komputer ini'}
//             >
//               {voiceName ? `Suara: ${voiceName}` : 'Voice Indonesia belum terpasang — memakai nada'}
//             </span>
//           )}
//           <button
//             onClick={() => { setCameraError(null); setCameraOn((v) => !v); }}
//             title={cameraOn ? 'Matikan kamera' : 'Scan dengan kamera HP'}
//             className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
//               cameraOn ? 'border-blue-400/60 bg-blue-500/20 text-blue-200' : 'border-white/10 bg-white/5 hover:bg-white/10'
//             }`}
//           >
//             {cameraOn ? <CameraOff size={18} /> : <Camera size={18} />}
//           </button>
//           <button
//             onClick={() => setSoundOn((v) => !v)}
//             title={soundOn ? 'Matikan suara' : 'Nyalakan suara'}
//             className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
//           >
//             {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} className="text-slate-400" />}
//           </button>
//           <button
//             onClick={toggleFullscreen}
//             title="Layar penuh"
//             className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
//           >
//             <Expand size={18} />
//           </button>
//           <Link
//             to={backPath}
//             className="hidden sm:flex items-center gap-2 px-3 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm"
//           >
//             <ArrowLeft size={16} /> Dashboard
//           </Link>
//           <Clock />
//         </div>
//       </header>

//       {/* Isi */}
//       <main className="relative flex-1 min-h-0 grid gap-5 grid-cols-1 [&>section]:min-h-[16rem] lg:grid-cols-[minmax(400px,1.4fr)_minmax(300px,1fr)_minmax(300px,1fr)]">
//         <section className="relative flex flex-col items-center justify-center text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5 sm:p-8 overflow-y-auto">
//           {cameraOn ? (
//             // Pratinjau kamera dengan bingkai bidik
//             <div className="relative w-full max-w-sm aspect-[4/3] mb-6 rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl">
//               <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover" />
//               <div className="pointer-events-none absolute inset-6">
//                 <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl-xl" />
//                 <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr-xl" />
//                 <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl-xl" />
//                 <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br-xl" />
//                 {!busy && <span className="ss-scanline absolute left-2 right-2 h-0.5 bg-blue-300/90 rounded shadow-[0_0_12px_rgba(96,165,250,.9)]" />}
//               </div>
//               {busy && <div className="absolute inset-0 bg-amber-500/20 animate-pulse" />}
//             </div>
//           ) : (
//             <>
//           <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
//             {!busy && (
//               <>
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" />
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '.9s' }} />
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '1.8s' }} />
//               </>
//             )}
//             <div
//               className={`ss-float relative w-28 h-28 rounded-full flex items-center justify-center overflow-hidden shadow-2xl ${
//                 busy ? 'bg-amber-500/80 shadow-amber-500/40' : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-600/40'
//               }`}
//             >
//               <Radio size={48} />
//               {busy && <span className="ss-scanline absolute left-3 right-3 h-0.5 bg-white/80 rounded" />}
//             </div>
//           </div>

//             </>
//           )}

//           <h2 className="text-3xl font-bold">Silakan Tap Kartu</h2>
//           <p className="text-slate-400 mt-1 mb-6">
//             {cameraOn ? 'Arahkan barcode kartu ke kamera — terbaca otomatis' : 'Arahkan barcode ke scanner — scan akan diproses otomatis'}
//           </p>

//           <input
//             ref={inputRef}
//             type="text"
//             value={value}
//             onChange={handleChange}
//             onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
//             disabled={busy}
//             autoComplete="off"
//             placeholder={cameraOn ? 'Atau ketik NIS lalu tunggu sebentar...' : 'Menunggu barcode...'}
//             className="w-full max-w-md px-4 sm:px-5 py-3 sm:py-4 rounded-2xl bg-slate-900/70 border border-white/15 text-center text-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-60"
//           />

//           {cameraError && <p className="mt-3 max-w-md text-sm text-amber-300">{cameraError}</p>}

//           {busy && <p className="mt-4 text-sm font-bold text-amber-300 animate-pulse">Memproses...</p>}

//           {result && <ResultCard key={result.id} result={result} />}
//         </section>

//         <ScanList title="Check In" icon={LogIn} accent="bg-emerald-400/20 text-emerald-300" rows={checkIns} />
//         <ScanList title="Check Out" icon={LogOut} accent="bg-sky-400/20 text-sky-300" rows={checkOuts} />
//       </main>

//       <footer className="relative text-center text-[11px] text-slate-500 mt-4">SmartSchool Attendance System</footer>
//     </div>
//   );
// }

//adjust klik
// import { useCallback, useEffect, useRef, useState } from 'react';
// import { Link } from 'react-router-dom';
// import { ArrowLeft, Camera, CameraOff, Expand, LogIn, LogOut, Radio, Volume2, VolumeX } from 'lucide-react';
// import { scanAttendance } from '../services/scanService';
// import { getErrorMessage } from '../services/api';
// import { formatTime } from '../utils/format';
// import useAuth from '../hooks/useAuth';
// import { homePathForRole } from '../utils/roles';

// // Scanner USB bekerja seperti keyboard dan tidak perlu Enter: barcode dianggap selesai
// // bila tidak ada karakter baru selama SCAN_COMPLETE_DELAY ms.
// const SCAN_COMPLETE_DELAY = 120;
// const RESET_DELAY = 2000;
// const DUPLICATE_SCAN_WINDOW = 1500;
// const MAX_ROWS = 10;
// const SOUND_KEY = 'smartschool.scanner.sound';
// const CAMERA_INTERVAL = 200; // ms antar percobaan baca barcode dari kamera
// const CAMERA_REARM = 2500; // kartu harus hilang dari kamera selama ini sebelum boleh dibaca lagi

// // Di layar sentuh yang sempit (HP) kamera menyala otomatis; di PC memakai alat scanner/keyboard.
// function prefersCamera() {
//   try {
//     return navigator.maxTouchPoints > 0 && window.innerWidth < 768;
//   } catch {
//     return false;
//   }
// }

// // ---------------------------------------------------------------------------
// // Waktu
// // ---------------------------------------------------------------------------

// function toDate(value) {
//   if (!value) return null;
//   const v = /Z|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`;
//   const d = new Date(v);
//   return Number.isNaN(d.getTime()) ? null : d;
// }

// function formatDateTime(value) {
//   const d = toDate(value);
//   return d ? d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
// }

// function isCheckIn(type) {
//   const t = String(type || '').trim().toUpperCase();
//   return t === 'CHECK_IN' || t === 'CHECKIN';
// }

// function isCheckOut(type) {
//   const t = String(type || '').trim().toUpperCase();
//   return t === 'CHECK_OUT' || t === 'CHECKOUT';
// }

// // ---------------------------------------------------------------------------
// // Suara. Utama: suara manusia (Web Speech API, bahasa Indonesia).
// // Bila browser tidak punya speechSynthesis, jatuh ke nada Web Audio seperti sebelumnya.
// // ---------------------------------------------------------------------------

// function playTone(frequency, type, duration) {
//   try {
//     const Ctx = window.AudioContext || window.webkitAudioContext;
//     if (!Ctx) return;
//     const ctx = new Ctx();
//     const osc = ctx.createOscillator();
//     const gain = ctx.createGain();
//     osc.connect(gain);
//     gain.connect(ctx.destination);
//     osc.frequency.value = frequency;
//     osc.type = type;
//     gain.gain.setValueAtTime(0.3, ctx.currentTime);
//     gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
//     osc.start();
//     osc.stop(ctx.currentTime + duration);
//     osc.addEventListener('ended', () => ctx.close());
//   } catch {
//     // abaikan
//   }
// }

// // Daftar voice dimuat asinkron oleh browser, jadi disimpan di cache saat siap.
// let voiceCache = [];

// function loadVoices() {
//   if (typeof window === 'undefined' || !window.speechSynthesis) return [];
//   const list = window.speechSynthesis.getVoices();
//   if (list.length) voiceCache = list;
//   return voiceCache;
// }

// function pickIndonesianVoice() {
//   const id = loadVoices().filter(
//     (v) => /^id([-_]|$)/i.test(v.lang) || /indonesia|gadis|ardi|damayanti/i.test(v.name)
//   );
//   // Utamakan voice "Natural"/online (Edge), lalu perempuan, lalu yang pertama.
//   return (
//     id.find((v) => /natural|online/i.test(v.name)) ||
//     id.find((v) => /gadis|damayanti|female|wanita/i.test(v.name)) ||
//     id[0] ||
//     null
//   );
// }

// function speak(text, { rate = 1, pitch = 1 } = {}) {
//   const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
//   if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
//   try {
//     synth.cancel();
//     const u = new SpeechSynthesisUtterance(text);
//     u.lang = 'id-ID';
//     const voice = pickIndonesianVoice();
//     // Tanpa voice Indonesia, teks Indonesia akan terdengar aneh (dibaca logat asing): pakai nada saja.
//     if (!voice) return false;
//     u.voice = voice;
//     u.rate = rate;
//     u.pitch = pitch;
//     u.volume = 1;
//     synth.speak(u);
//     return true;
//   } catch {
//     return false;
//   }
// }

// function firstName(name) {
//   const n = String(name || '').trim().split(/\s+/)[0];
//   return n || '';
// }

// function successSpeech(data) {
//   const name = firstName(data.studentName);
//   const late = /late|terlambat/i.test(String(data.status || ''));
//   if (isCheckOut(data.scanType)) {
//     return `Sampai jumpa${name ? ', ' + name : ''}. Hati-hati di jalan.`;
//   }
//   return `Selamat datang${name ? ', ' + name : ''}.${late ? ' Anda terlambat hari ini.' : ' Presensi berhasil.'}`;
// }

// const FAIL_SPEECH = 'Maaf, scan gagal. Silakan coba lagi.';

// // ---------------------------------------------------------------------------
// // Tampilan
// // ---------------------------------------------------------------------------

// const STATUS_STYLE = {
//   ready: { text: 'text-emerald-300', dot: 'bg-emerald-400' },
//   processing: { text: 'text-amber-300', dot: 'bg-amber-400 animate-pulse' },
//   error: { text: 'text-rose-300', dot: 'bg-rose-400' },
// };

// const CSS = `
// @keyframes ss-ring { 0% { transform: scale(.6); opacity: .55 } 100% { transform: scale(2.1); opacity: 0 } }
// @keyframes ss-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
// @keyframes ss-pop { 0% { transform: translateY(24px) scale(.94); opacity: 0 } 100% { transform: none; opacity: 1 } }
// @keyframes ss-shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-10px) } 40% { transform: translateX(9px) } 60% { transform: translateX(-6px) } 80% { transform: translateX(4px) } }
// @keyframes ss-row { 0% { transform: translateX(-14px); opacity: 0; background: rgba(52,211,153,.25) } 100% { transform: none; opacity: 1; background: transparent } }
// @keyframes ss-flash-ok { 0% { opacity: .55 } 100% { opacity: 0 } }
// @keyframes ss-draw { to { stroke-dashoffset: 0 } }
// @keyframes ss-scanline { 0% { top: 8% } 50% { top: 88% } 100% { top: 8% } }
// @keyframes ss-blob { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(30px,-40px) scale(1.15) } }
// .ss-ring { animation: ss-ring 2.6s ease-out infinite }
// .ss-float { animation: ss-float 3.2s ease-in-out infinite }
// .ss-pop { animation: ss-pop .45s cubic-bezier(.2,.9,.3,1.2) both }
// .ss-shake { animation: ss-shake .5s ease-in-out }
// .ss-row { animation: ss-row .9s ease-out both }
// .ss-flash { animation: ss-flash-ok .9s ease-out forwards }
// .ss-draw { stroke-dasharray: 60; stroke-dashoffset: 60; animation: ss-draw .5s .15s ease-out forwards }
// .ss-scanline { animation: ss-scanline 2.4s ease-in-out infinite }
// .ss-blob { animation: ss-blob 14s ease-in-out infinite }
// @media (prefers-reduced-motion: reduce) {
//   .ss-ring, .ss-float, .ss-scanline, .ss-blob { animation: none }
// }
// `;

// function Clock() {
//   const [now, setNow] = useState(() => new Date());
//   useEffect(() => {
//     const t = setInterval(() => setNow(new Date()), 1000);
//     return () => clearInterval(t);
//   }, []);
//   return (
//     <div className="text-right leading-tight">
//       <div className="text-2xl font-bold tabular-nums">
//         {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
//       </div>
//       <div className="text-xs text-slate-400">
//         {now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
//       </div>
//     </div>
//   );
// }

// function ScanList({ title, icon: Icon, accent, rows }) {
//   return (
//     <section className="flex flex-col min-h-0 rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5">
//       <div className="flex items-center justify-between mb-3">
//         <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
//           <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${accent}`}>
//             <Icon size={16} />
//           </span>
//           {title}
//         </h3>
//         <span className="text-xs text-slate-400">
//           Hari Ini · <span className="font-semibold text-slate-200">{rows.length}</span>
//         </span>
//       </div>
//       <div className="flex-1 overflow-y-auto">
//         {rows.length === 0 ? (
//           <p className="text-center text-slate-500 text-sm py-10">Belum ada scan</p>
//         ) : (
//           <ul className="space-y-2">
//             {rows.map((r, i) => (
//               <li
//                 key={r.key}
//                 className={`flex items-center gap-3 rounded-xl px-3 py-2 ${i === 0 ? 'ss-row' : ''}`}
//               >
//                 <span className="w-6 text-xs text-slate-500 tabular-nums">{i + 1}</span>
//                 <div className="flex-1 min-w-0">
//                   <p className="text-sm font-medium text-white truncate">{r.studentName || '-'}</p>
//                   <p className="text-xs text-slate-400 truncate">{r.classRoomName || '-'}</p>
//                 </div>
//                 <span className="text-xs text-slate-300 tabular-nums">{formatTime(r.scanTime)}</span>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>
//     </section>
//   );
// }

// function ResultCard({ result }) {
//   const d = result.data;

//   if (!result.ok) {
//     return (
//       <div className="ss-pop ss-shake w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-rose-500/15 border border-rose-400/40 text-rose-100">
//         <div className="flex items-center gap-3 mb-2">
//           <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
//             <circle cx="20" cy="20" r="19" stroke="#fb7185" strokeWidth="2" />
//             <path d="M13 13l14 14M27 13L13 27" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
//           </svg>
//           <p className="font-bold text-lg">Absensi gagal</p>
//         </div>
//         <p className="text-base font-medium">{result.message}</p>
//       </div>
//     );
//   }

//   const initial = (d.studentName || '?').trim().charAt(0).toUpperCase();

//   return (
//     <div className="ss-pop w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-emerald-500/15 border border-emerald-400/40 text-emerald-50">
//       <div className="flex items-center gap-4">
//         <div className="relative w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-2xl font-bold text-slate-900">
//           {initial}
//           <svg className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full" width="28" height="28" viewBox="0 0 28 28" fill="none">
//             <circle cx="14" cy="14" r="13" stroke="#34d399" strokeWidth="2" />
//             <path className="ss-draw" d="M8 14.5l4 4 8-9" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
//           </svg>
//         </div>
//         <div className="min-w-0">
//           <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">{result.message}</p>
//           <p className="text-2xl font-bold text-white truncate">{d.studentName || '-'}</p>
//           <p className="text-sm text-emerald-100/80">{d.classRoomName ? `Kelas ${d.classRoomName}` : '-'}</p>
//         </div>
//       </div>

//       <span className="inline-block mt-4 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-sm font-bold">
//         {d.status || '-'}
//       </span>

//       <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs text-emerald-100/80">
//         <dt>RFID</dt><dd className="text-white">{d.barcodeValue || '-'}</dd>
//         <dt>Tipe</dt><dd className="text-white">{d.scanType || '-'}</dd>
//         <dt>Waktu</dt><dd className="text-white">{formatDateTime(d.scanTime)}</dd>
//         <dt>Point</dt><dd className="text-white">{d.point ?? 0}</dd>
//         <dt>Keterangan</dt><dd className="text-white">{d.reason || '-'}</dd>
//       </dl>
//     </div>
//   );
// }

// export default function ScanPage() {
//   const { user } = useAuth();
//   const backPath = homePathForRole(user?.role) || '/';

//   const inputRef = useRef(null);
//   const [value, setValue] = useState('');
//   const [busy, setBusy] = useState(false);
//   const [status, setStatus] = useState({ kind: 'ready', text: 'Scanner Ready' });
//   const [result, setResult] = useState(null); // { ok, message, data, id }
//   const [checkIns, setCheckIns] = useState([]);
//   const [checkOuts, setCheckOuts] = useState([]);
//   const [cameraOn, setCameraOn] = useState(prefersCamera);
//   const [cameraError, setCameraError] = useState(null);
//   const [voiceName, setVoiceName] = useState(null); // null = belum ada voice Indonesia
//   const [soundOn, setSoundOn] = useState(() => {
//     try {
//       return localStorage.getItem(SOUND_KEY) !== 'off';
//     } catch {
//       return true;
//     }
//   });

//   const videoRef = useRef(null);
//   const cameraRef = useRef(prefersCamera());
//   const scanTimer = useRef(null);
//   const resetTimer = useRef(null);
//   const busyRef = useRef(false);
//   const soundRef = useRef(soundOn);
//   const last = useRef({ barcode: '', at: 0 });
//   const seq = useRef(0);

//   useEffect(() => {
//     soundRef.current = soundOn;
//     try {
//       localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
//     } catch {
//       // abaikan
//     }
//     if (!soundOn) window.speechSynthesis?.cancel();
//   }, [soundOn]);

//   // Daftar suara browser dimuat asinkron; panggil sekali agar siap saat scan pertama.
//   useEffect(() => {
//     const synth = window.speechSynthesis;
//     const refresh = () => setVoiceName(pickIndonesianVoice()?.name ?? null);
//     refresh();
//     synth?.addEventListener?.('voiceschanged', refresh);
//     return () => {
//       synth?.removeEventListener?.('voiceschanged', refresh);
//       synth?.cancel();
//     };
//   }, []);

//   const announce = useCallback((ok, text) => {
//     if (!soundRef.current) return;
//     // Suara manusia dulu; bila tidak tersedia pakai nada seperti versi sebelumnya.
//     const spoken = speak(text, ok ? { rate: 1, pitch: 1.05 } : { rate: 0.95, pitch: 0.9 });
//     if (!spoken) {
//       if (ok) playTone(880, 'sine', 0.3);
//       else playTone(300, 'sawtooth', 0.5);
//     }
//   }, []);

//   // Setelah proses scan selesai (busy kembali false), kembalikan kursor ke input.
//   useEffect(() => {
//     if (!busy && !cameraRef.current) inputRef.current?.focus();
//   }, [busy]);

//   const focusInput = useCallback(() => {
//     if (!busyRef.current && !cameraRef.current) inputRef.current?.focus();
//   }, []);

//   const resetScanner = useCallback(() => {
//     clearTimeout(scanTimer.current);
//     busyRef.current = false;
//     setBusy(false);
//     setValue('');
//     setResult(null);
//     setStatus({ kind: 'ready', text: 'Scanner Ready' });
//     // input baru aktif setelah render; fokus di tick berikutnya
//     setTimeout(() => {
//       if (!cameraRef.current) inputRef.current?.focus();
//     }, 0);
//   }, []);

//   const addToList = useCallback((data) => {
//     const row = { ...data, key: ++seq.current };

//     if (isCheckIn(data.scanType)) {
//       setCheckIns((prev) => [row, ...prev].slice(0, MAX_ROWS));
//     } else if (isCheckOut(data.scanType)) {
//       setCheckOuts((prev) => [row, ...prev].slice(0, MAX_ROWS));
//     } else {
//       console.warn('scanType tidak dikenali:', data.scanType);
//     }
//   }, []);

//   const submit = useCallback(
//     async (raw) => {
//       const barcode = raw.trim();
//       if (!barcode || busyRef.current) return;

//       const now = Date.now();
//       if (barcode === last.current.barcode && now - last.current.at < DUPLICATE_SCAN_WINDOW) {
//         setValue('');
//         return;
//       }
//       last.current = { barcode, at: now };

//       busyRef.current = true;
//       setBusy(true);
//       clearTimeout(resetTimer.current);
//       setResult(null);
//       setStatus({ kind: 'processing', text: 'Processing...' });

//       try {
//         const body = await scanAttendance(barcode);

//         if (body?.success === false) {
//           throw new Error(body.message || 'Absensi gagal.');
//         }
//         if (!body?.data) {
//           throw new Error('Data absensi tidak ditemukan.');
//         }

//         setResult({ ok: true, message: body.message || 'Absensi berhasil', data: body.data, id: ++seq.current });
//         addToList(body.data);
//         announce(true, successSpeech(body.data));
//         setStatus({ kind: 'ready', text: 'Scan berikutnya...' });
//       } catch (err) {
//         setResult({
//           ok: false,
//           message: err.response ? getErrorMessage(err) : err.message || 'Terjadi kesalahan saat memproses absensi.',
//           id: ++seq.current,
//         });
//         announce(false, FAIL_SPEECH);
//         setStatus({ kind: 'error', text: 'Scan gagal' });
//       } finally {
//         resetTimer.current = setTimeout(resetScanner, RESET_DELAY);
//       }
//     },
//     [addToList, announce, resetScanner]
//   );

//   function handleChange(e) {
//     const next = e.target.value;
//     setValue(next);
//     if (busyRef.current) return;

//     clearTimeout(scanTimer.current);
//     scanTimer.current = setTimeout(() => submit(next), SCAN_COMPLETE_DELAY);
//   }

//   // Fokus awal, klik di mana saja mengembalikan fokus ke input, dan bersihkan timer saat keluar halaman.
//   useEffect(() => {
//     focusInput();
//     document.addEventListener('click', focusInput);
//     return () => {
//       document.removeEventListener('click', focusInput);
//       clearTimeout(scanTimer.current);
//       clearTimeout(resetTimer.current);
//     };
//   }, [focusInput]);

//   // Pemindai kamera HP: memakai BarcodeDetector bawaan browser (tanpa library tambahan).
//   // Butuh HTTPS dan Chrome/Edge (Android atau desktop). Safari iPhone belum mendukungnya.
//   useEffect(() => {
//     cameraRef.current = cameraOn;
//     if (!cameraOn) return undefined;

//     let stream = null;
//     let timer = null;
//     let cancelled = false;
//     const seen = { code: '', at: 0 };

//     (async () => {
//       try {
//         if (!('BarcodeDetector' in window)) {
//           throw new Error(
//             'Browser ini belum mendukung pemindai kamera. Gunakan Chrome atau Edge (Android), atau ketik NIS / pakai alat scanner.'
//           );
//         }
//         if (!navigator.mediaDevices?.getUserMedia) {
//           throw new Error('Kamera tidak tersedia. Buka halaman lewat HTTPS.');
//         }

//         stream = await navigator.mediaDevices.getUserMedia({
//           video: { facingMode: { ideal: 'environment' } },
//           audio: false,
//         });

//         if (cancelled) {
//           stream.getTracks().forEach((t) => t.stop());
//           return;
//         }

//         const video = videoRef.current;
//         video.srcObject = stream;
//         await video.play();

//         const formats = await window.BarcodeDetector.getSupportedFormats();
//         const detector = new window.BarcodeDetector({ formats });
//         setCameraError(null);

//         timer = setInterval(async () => {
//           if (busyRef.current || video.readyState < 2) return;

//           try {
//             const codes = await detector.detect(video);
//             const code = codes[0]?.rawValue?.trim();
//             if (!code) return;

//             const now = Date.now();

//             // Kartu yang masih terlihat tidak dibaca ulang (mencegah check in lalu check out tak sengaja).
//             if (code === seen.code && now - seen.at < CAMERA_REARM) {
//               seen.at = now;
//               return;
//             }

//             seen.code = code;
//             seen.at = now;
//             submit(code);
//           } catch {
//             // frame belum siap / gagal dibaca: coba lagi di putaran berikutnya
//           }
//         }, CAMERA_INTERVAL);
//       } catch (err) {
//         if (cancelled) return;
//         const denied = err?.name === 'NotAllowedError';
//         setCameraError(
//           denied ? 'Izin kamera ditolak. Aktifkan izin kamera untuk situs ini di pengaturan browser.' : err.message || 'Kamera gagal dibuka.'
//         );
//         setCameraOn(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//       clearInterval(timer);
//       stream?.getTracks().forEach((t) => t.stop());
//     };
//   }, [cameraOn, submit]);

//   function toggleFullscreen() {
//     if (document.fullscreenElement) document.exitFullscreen?.();
//     else document.documentElement.requestFullscreen?.();
//   }

//   const s = STATUS_STYLE[status.kind];

//   return (
//     <div className="relative min-h-screen lg:h-screen w-full lg:overflow-hidden bg-slate-950 text-white p-4 sm:p-6 flex flex-col">
//       <style>{CSS}</style>

//       {/* Latar bergerak */}
//       <div className="pointer-events-none absolute inset-0 overflow-hidden">
//         <div className="ss-blob absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-blue-600/30 blur-3xl" />
//         <div className="ss-blob absolute -bottom-40 right-0 w-[32rem] h-[32rem] rounded-full bg-indigo-500/25 blur-3xl" style={{ animationDelay: '-6s' }} />
//       </div>

//       {/* Kilatan hijau saat berhasil */}
//       {result?.ok && <div key={result.id} className="ss-flash pointer-events-none absolute inset-0 bg-emerald-400/30" />}

//       {/* Header */}
//       <header className="relative flex flex-wrap items-center justify-between gap-3 mb-5">
//         <div className="flex items-center gap-4">
//           <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold shadow-lg shadow-blue-600/30">
//             SS
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold leading-tight">SmartSchool</h1>
//             <p className="text-sm text-slate-400">Attendance Scanner</p>
//           </div>
//         </div>

//         <div className="flex flex-wrap items-center gap-3 sm:gap-5">
//           <div className={`flex items-center gap-2 text-sm font-bold ${s.text}`}>
//             <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
//             {status.text}
//           </div>
//           {soundOn && (
//             <span
//               className={`hidden xl:inline text-xs max-w-[16rem] truncate ${voiceName ? 'text-slate-400' : 'text-amber-300'}`}
//               title={voiceName ?? 'Voice Indonesia belum terpasang di komputer ini'}
//             >
//               {voiceName ? `Suara: ${voiceName}` : 'Voice Indonesia belum terpasang — memakai nada'}
//             </span>
//           )}
//           <button
//             onClick={() => { setCameraError(null); setCameraOn((v) => !v); }}
//             title={cameraOn ? 'Matikan kamera' : 'Scan dengan kamera HP'}
//             className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
//               cameraOn ? 'border-blue-400/60 bg-blue-500/20 text-blue-200' : 'border-white/10 bg-white/5 hover:bg-white/10'
//             }`}
//           >
//             {cameraOn ? <CameraOff size={18} /> : <Camera size={18} />}
//           </button>
//           <button
//             onClick={() => setSoundOn((v) => !v)}
//             title={soundOn ? 'Matikan suara' : 'Nyalakan suara'}
//             className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
//           >
//             {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} className="text-slate-400" />}
//           </button>
//           <button
//             onClick={toggleFullscreen}
//             title="Layar penuh"
//             className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
//           >
//             <Expand size={18} />
//           </button>
//           <Link
//             to={backPath}
//             className="hidden sm:flex items-center gap-2 px-3 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm"
//           >
//             <ArrowLeft size={16} /> Dashboard
//           </Link>
//           <Clock />
//         </div>
//       </header>

//       {/* Isi */}
//       <main className="relative flex-1 min-h-0 grid gap-5 grid-cols-1 [&>section]:min-h-[16rem] lg:grid-cols-[minmax(400px,1.4fr)_minmax(300px,1fr)_minmax(300px,1fr)]">
//         <section className="relative flex flex-col items-center justify-center text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5 sm:p-8 overflow-y-auto">
//           {cameraOn ? (
//             // Pratinjau kamera dengan bingkai bidik
//             <div className="relative w-full max-w-sm aspect-[4/3] mb-6 rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl">
//               <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover" />
//               <div className="pointer-events-none absolute inset-6">
//                 <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl-xl" />
//                 <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr-xl" />
//                 <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl-xl" />
//                 <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br-xl" />
//                 {!busy && <span className="ss-scanline absolute left-2 right-2 h-0.5 bg-blue-300/90 rounded shadow-[0_0_12px_rgba(96,165,250,.9)]" />}
//               </div>
//               {busy && <div className="absolute inset-0 bg-amber-500/20 animate-pulse" />}
//             </div>
//           ) : (
//             <>
//           <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
//             {!busy && (
//               <>
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" />
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '.9s' }} />
//                 <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '1.8s' }} />
//               </>
//             )}
//             <div
//               className={`ss-float relative w-28 h-28 rounded-full flex items-center justify-center overflow-hidden shadow-2xl ${
//                 busy ? 'bg-amber-500/80 shadow-amber-500/40' : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-600/40'
//               }`}
//             >
//               <Radio size={48} />
//               {busy && <span className="ss-scanline absolute left-3 right-3 h-0.5 bg-white/80 rounded" />}
//             </div>
//           </div>

//             </>
//           )}

//           <h2 className="text-3xl font-bold">Silakan Tap Kartu</h2>
//           <p className="text-slate-400 mt-1 mb-6">
//             {cameraOn ? 'Arahkan barcode kartu ke kamera — terbaca otomatis' : 'Arahkan barcode ke scanner — scan akan diproses otomatis'}
//           </p>

//           <input
//             ref={inputRef}
//             type="text"
//             value={value}
//             onChange={handleChange}
//             onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
//             readOnly={busy}
//             autoComplete="off"
//             placeholder={cameraOn ? 'Atau ketik NIS lalu tunggu sebentar...' : 'Menunggu barcode...'}
//             className="w-full max-w-md px-4 sm:px-5 py-3 sm:py-4 rounded-2xl bg-slate-900/70 border border-white/15 text-center text-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400 read-only:opacity-60"
//           />

//           {cameraError && <p className="mt-3 max-w-md text-sm text-amber-300">{cameraError}</p>}

//           {busy && <p className="mt-4 text-sm font-bold text-amber-300 animate-pulse">Memproses...</p>}

//           {result && <ResultCard key={result.id} result={result} />}
//         </section>

//         <ScanList title="Check In" icon={LogIn} accent="bg-emerald-400/20 text-emerald-300" rows={checkIns} />
//         <ScanList title="Check Out" icon={LogOut} accent="bg-sky-400/20 text-sky-300" rows={checkOuts} />
//       </main>

//       <footer className="relative text-center text-[11px] text-slate-500 mt-4">SmartSchool Attendance System</footer>
//     </div>
//   );
// }

//adjust camera iphone
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Camera, CameraOff, Expand, LogIn, LogOut, Radio, Volume2, VolumeX } from 'lucide-react';
import { scanAttendance } from '../services/scanService';
import { getErrorMessage } from '../services/api';
import { formatTime } from '../utils/format';
import useAuth from '../hooks/useAuth';
import { homePathForRole } from '../utils/roles';

// Scanner USB bekerja seperti keyboard dan tidak perlu Enter: barcode dianggap selesai
// bila tidak ada karakter baru selama SCAN_COMPLETE_DELAY ms.
const SCAN_COMPLETE_DELAY = 120;
const RESET_DELAY = 2000;
const DUPLICATE_SCAN_WINDOW = 1500;
const MAX_ROWS = 10;
const SOUND_KEY = 'smartschool.scanner.sound';
const CAMERA_INTERVAL = 200; // ms antar percobaan baca barcode dari kamera
const CAMERA_REARM = 2500; // kartu harus hilang dari kamera selama ini sebelum boleh dibaca lagi

// Di layar sentuh yang sempit (HP) kamera menyala otomatis; di PC memakai alat scanner/keyboard.
function prefersCamera() {
  try {
    return navigator.maxTouchPoints > 0 && window.innerWidth < 768;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Waktu
// ---------------------------------------------------------------------------

function toDate(value) {
  if (!value) return null;
  const v = /Z|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDateTime(value) {
  const d = toDate(value);
  return d ? d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' }) : '-';
}

function isCheckIn(type) {
  const t = String(type || '').trim().toUpperCase();
  return t === 'CHECK_IN' || t === 'CHECKIN';
}

function isCheckOut(type) {
  const t = String(type || '').trim().toUpperCase();
  return t === 'CHECK_OUT' || t === 'CHECKOUT';
}

// ---------------------------------------------------------------------------
// Suara. Utama: suara manusia (Web Speech API, bahasa Indonesia).
// Bila browser tidak punya speechSynthesis, jatuh ke nada Web Audio seperti sebelumnya.
// ---------------------------------------------------------------------------

function playTone(frequency, type, duration) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = frequency;
    osc.type = type;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    osc.addEventListener('ended', () => ctx.close());
  } catch {
    // abaikan
  }
}

// Daftar voice dimuat asinkron oleh browser, jadi disimpan di cache saat siap.
let voiceCache = [];

function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length) voiceCache = list;
  return voiceCache;
}

function pickIndonesianVoice() {
  const id = loadVoices().filter(
    (v) => /^id([-_]|$)/i.test(v.lang) || /indonesia|gadis|ardi|damayanti/i.test(v.name)
  );
  // Utamakan voice "Natural"/online (Edge), lalu perempuan, lalu yang pertama.
  return (
    id.find((v) => /natural|online/i.test(v.name)) ||
    id.find((v) => /gadis|damayanti|female|wanita/i.test(v.name)) ||
    id[0] ||
    null
  );
}

function speak(text, { rate = 1, pitch = 1 } = {}) {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    const voice = pickIndonesianVoice();
    // Tanpa voice Indonesia, teks Indonesia akan terdengar aneh (dibaca logat asing): pakai nada saja.
    if (!voice) return false;
    u.voice = voice;
    u.rate = rate;
    u.pitch = pitch;
    u.volume = 1;
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}

function firstName(name) {
  const n = String(name || '').trim().split(/\s+/)[0];
  return n || '';
}

function successSpeech(data) {
  const name = firstName(data.studentName);
  const late = /late|terlambat/i.test(String(data.status || ''));
  if (isCheckOut(data.scanType)) {
    return `Sampai jumpa${name ? ', ' + name : ''}. Hati-hati di jalan.`;
  }
  return `Selamat datang${name ? ', ' + name : ''}.${late ? ' Anda terlambat hari ini.' : ' Presensi berhasil.'}`;
}

const FAIL_SPEECH = 'Maaf, scan gagal. Silakan coba lagi.';

// ---------------------------------------------------------------------------
// Tampilan
// ---------------------------------------------------------------------------

const STATUS_STYLE = {
  ready: { text: 'text-emerald-300', dot: 'bg-emerald-400' },
  processing: { text: 'text-amber-300', dot: 'bg-amber-400 animate-pulse' },
  error: { text: 'text-rose-300', dot: 'bg-rose-400' },
};

const CSS = `
@keyframes ss-ring { 0% { transform: scale(.6); opacity: .55 } 100% { transform: scale(2.1); opacity: 0 } }
@keyframes ss-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes ss-pop { 0% { transform: translateY(24px) scale(.94); opacity: 0 } 100% { transform: none; opacity: 1 } }
@keyframes ss-shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-10px) } 40% { transform: translateX(9px) } 60% { transform: translateX(-6px) } 80% { transform: translateX(4px) } }
@keyframes ss-row { 0% { transform: translateX(-14px); opacity: 0; background: rgba(52,211,153,.25) } 100% { transform: none; opacity: 1; background: transparent } }
@keyframes ss-flash-ok { 0% { opacity: .55 } 100% { opacity: 0 } }
@keyframes ss-draw { to { stroke-dashoffset: 0 } }
@keyframes ss-scanline { 0% { top: 8% } 50% { top: 88% } 100% { top: 8% } }
@keyframes ss-blob { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(30px,-40px) scale(1.15) } }
.ss-ring { animation: ss-ring 2.6s ease-out infinite }
.ss-float { animation: ss-float 3.2s ease-in-out infinite }
.ss-pop { animation: ss-pop .45s cubic-bezier(.2,.9,.3,1.2) both }
.ss-shake { animation: ss-shake .5s ease-in-out }
.ss-row { animation: ss-row .9s ease-out both }
.ss-flash { animation: ss-flash-ok .9s ease-out forwards }
.ss-draw { stroke-dasharray: 60; stroke-dashoffset: 60; animation: ss-draw .5s .15s ease-out forwards }
.ss-scanline { animation: ss-scanline 2.4s ease-in-out infinite }
.ss-blob { animation: ss-blob 14s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) {
  .ss-ring, .ss-float, .ss-scanline, .ss-blob { animation: none }
}
`;

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="text-right leading-tight">
      <div className="text-2xl font-bold tabular-nums">
        {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>
      <div className="text-xs text-slate-400">
        {now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </div>
    </div>
  );
}

function ScanList({ title, icon: Icon, accent, rows }) {
  return (
    <section className="flex flex-col min-h-0 rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
          <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${accent}`}>
            <Icon size={16} />
          </span>
          {title}
        </h3>
        <span className="text-xs text-slate-400">
          Hari Ini · <span className="font-semibold text-slate-200">{rows.length}</span>
        </span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {rows.length === 0 ? (
          <p className="text-center text-slate-500 text-sm py-10">Belum ada scan</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((r, i) => (
              <li
                key={r.key}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 ${i === 0 ? 'ss-row' : ''}`}
              >
                <span className="w-6 text-xs text-slate-500 tabular-nums">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{r.studentName || '-'}</p>
                  <p className="text-xs text-slate-400 truncate">{r.classRoomName || '-'}</p>
                </div>
                <span className="text-xs text-slate-300 tabular-nums">{formatTime(r.scanTime)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ResultCard({ result }) {
  const d = result.data;

  if (!result.ok) {
    return (
      <div className="ss-pop ss-shake w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-rose-500/15 border border-rose-400/40 text-rose-100">
        <div className="flex items-center gap-3 mb-2">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <circle cx="20" cy="20" r="19" stroke="#fb7185" strokeWidth="2" />
            <path d="M13 13l14 14M27 13L13 27" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <p className="font-bold text-lg">Absensi gagal</p>
        </div>
        <p className="text-base font-medium">{result.message}</p>
      </div>
    );
  }

  const initial = (d.studentName || '?').trim().charAt(0).toUpperCase();

  return (
    <div className="ss-pop w-full max-w-md mt-6 p-5 rounded-3xl text-left bg-emerald-500/15 border border-emerald-400/40 text-emerald-50">
      <div className="flex items-center gap-4">
        <div className="relative w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-2xl font-bold text-slate-900">
          {initial}
          <svg className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full" width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" stroke="#34d399" strokeWidth="2" />
            <path className="ss-draw" d="M8 14.5l4 4 8-9" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">{result.message}</p>
          <p className="text-2xl font-bold text-white truncate">{d.studentName || '-'}</p>
          <p className="text-sm text-emerald-100/80">{d.classRoomName ? `Kelas ${d.classRoomName}` : '-'}</p>
        </div>
      </div>

      <span className="inline-block mt-4 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-200 text-sm font-bold">
        {d.status || '-'}
      </span>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs text-emerald-100/80">
        <dt>RFID</dt><dd className="text-white">{d.barcodeValue || '-'}</dd>
        <dt>Tipe</dt><dd className="text-white">{d.scanType || '-'}</dd>
        <dt>Waktu</dt><dd className="text-white">{formatDateTime(d.scanTime)}</dd>
        <dt>Point</dt><dd className="text-white">{d.point ?? 0}</dd>
        <dt>Keterangan</dt><dd className="text-white">{d.reason || '-'}</dd>
      </dl>
    </div>
  );
}

export default function ScanPage() {
  const { user } = useAuth();
  const backPath = homePathForRole(user?.role) || '/';

  const inputRef = useRef(null);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ kind: 'ready', text: 'Scanner Ready' });
  const [result, setResult] = useState(null); // { ok, message, data, id }
  const [checkIns, setCheckIns] = useState([]);
  const [checkOuts, setCheckOuts] = useState([]);
  const [cameraOn, setCameraOn] = useState(prefersCamera);
  const [cameraError, setCameraError] = useState(null);
  const [voiceName, setVoiceName] = useState(null); // null = belum ada voice Indonesia
  const [soundOn, setSoundOn] = useState(() => {
    try {
      return localStorage.getItem(SOUND_KEY) !== 'off';
    } catch {
      return true;
    }
  });

  const videoRef = useRef(null);
  const cameraRef = useRef(prefersCamera());
  const scanTimer = useRef(null);
  const resetTimer = useRef(null);
  const busyRef = useRef(false);
  const soundRef = useRef(soundOn);
  const last = useRef({ barcode: '', at: 0 });
  const seq = useRef(0);

  useEffect(() => {
    soundRef.current = soundOn;
    try {
      localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off');
    } catch {
      // abaikan
    }
    if (!soundOn) window.speechSynthesis?.cancel();
  }, [soundOn]);

  // Daftar suara browser dimuat asinkron; panggil sekali agar siap saat scan pertama.
  useEffect(() => {
    const synth = window.speechSynthesis;
    const refresh = () => setVoiceName(pickIndonesianVoice()?.name ?? null);
    refresh();
    synth?.addEventListener?.('voiceschanged', refresh);
    return () => {
      synth?.removeEventListener?.('voiceschanged', refresh);
      synth?.cancel();
    };
  }, []);

  const announce = useCallback((ok, text) => {
    if (!soundRef.current) return;
    // Suara manusia dulu; bila tidak tersedia pakai nada seperti versi sebelumnya.
    const spoken = speak(text, ok ? { rate: 1, pitch: 1.05 } : { rate: 0.95, pitch: 0.9 });
    if (!spoken) {
      if (ok) playTone(880, 'sine', 0.3);
      else playTone(300, 'sawtooth', 0.5);
    }
  }, []);

  // Setelah proses scan selesai (busy kembali false), kembalikan kursor ke input.
  useEffect(() => {
    if (!busy && !cameraRef.current) inputRef.current?.focus();
  }, [busy]);

  const focusInput = useCallback(() => {
    if (!busyRef.current && !cameraRef.current) inputRef.current?.focus();
  }, []);

  const resetScanner = useCallback(() => {
    clearTimeout(scanTimer.current);
    busyRef.current = false;
    setBusy(false);
    setValue('');
    setResult(null);
    setStatus({ kind: 'ready', text: 'Scanner Ready' });
    // input baru aktif setelah render; fokus di tick berikutnya
    setTimeout(() => {
      if (!cameraRef.current) inputRef.current?.focus();
    }, 0);
  }, []);

  const addToList = useCallback((data) => {
    const row = { ...data, key: ++seq.current };

    if (isCheckIn(data.scanType)) {
      setCheckIns((prev) => [row, ...prev].slice(0, MAX_ROWS));
    } else if (isCheckOut(data.scanType)) {
      setCheckOuts((prev) => [row, ...prev].slice(0, MAX_ROWS));
    } else {
      console.warn('scanType tidak dikenali:', data.scanType);
    }
  }, []);

  const submit = useCallback(
    async (raw) => {
      const barcode = raw.trim();
      if (!barcode || busyRef.current) return;

      const now = Date.now();
      if (barcode === last.current.barcode && now - last.current.at < DUPLICATE_SCAN_WINDOW) {
        setValue('');
        return;
      }
      last.current = { barcode, at: now };

      busyRef.current = true;
      setBusy(true);
      clearTimeout(resetTimer.current);
      setResult(null);
      setStatus({ kind: 'processing', text: 'Processing...' });

      try {
        const body = await scanAttendance(barcode);

        if (body?.success === false) {
          throw new Error(body.message || 'Absensi gagal.');
        }
        if (!body?.data) {
          throw new Error('Data absensi tidak ditemukan.');
        }

        setResult({ ok: true, message: body.message || 'Absensi berhasil', data: body.data, id: ++seq.current });
        addToList(body.data);
        announce(true, successSpeech(body.data));
        setStatus({ kind: 'ready', text: 'Scan berikutnya...' });
      } catch (err) {
        setResult({
          ok: false,
          message: err.response ? getErrorMessage(err) : err.message || 'Terjadi kesalahan saat memproses absensi.',
          id: ++seq.current,
        });
        announce(false, FAIL_SPEECH);
        setStatus({ kind: 'error', text: 'Scan gagal' });
      } finally {
        resetTimer.current = setTimeout(resetScanner, RESET_DELAY);
      }
    },
    [addToList, announce, resetScanner]
  );

  function handleChange(e) {
    const next = e.target.value;
    setValue(next);
    if (busyRef.current) return;

    clearTimeout(scanTimer.current);
    scanTimer.current = setTimeout(() => submit(next), SCAN_COMPLETE_DELAY);
  }

  // Fokus awal, klik di mana saja mengembalikan fokus ke input, dan bersihkan timer saat keluar halaman.
  useEffect(() => {
    focusInput();
    document.addEventListener('click', focusInput);
    return () => {
      document.removeEventListener('click', focusInput);
      clearTimeout(scanTimer.current);
      clearTimeout(resetTimer.current);
    };
  }, [focusInput]);

  // Pemindai kamera HP.
  //  - Android/Chrome desktop: BarcodeDetector bawaan browser (cepat, tanpa library).
  //  - iPhone (semua browser, karena memakai WebKit) dan browser lain: fallback library ZXing.
  useEffect(() => {
    cameraRef.current = cameraOn;
    if (!cameraOn) return undefined;

    let stream = null;
    let timer = null;
    let zxingControls = null;
    let cancelled = false;
    const seen = { code: '', at: 0 };

    // Kartu yang masih terlihat tidak dibaca ulang (mencegah check in lalu check out tak sengaja).
    const handleCode = (raw) => {
      const code = String(raw || '').trim();
      if (!code || busyRef.current) return;

      const now = Date.now();
      if (code === seen.code && now - seen.at < CAMERA_REARM) {
        seen.at = now;
        return;
      }

      seen.code = code;
      seen.at = now;
      submit(code);
    };

    const startNative = async () => {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();

      const formats = await window.BarcodeDetector.getSupportedFormats();
      const detector = new window.BarcodeDetector({ formats });

      timer = setInterval(async () => {
        if (busyRef.current || video.readyState < 2) return;
        try {
          const codes = await detector.detect(video);
          if (codes[0]) handleCode(codes[0].rawValue);
        } catch {
          // frame belum siap: coba lagi di putaran berikutnya
        }
      }, CAMERA_INTERVAL);
    };

    const startZxing = async () => {
      // Dimuat hanya saat dibutuhkan agar halaman tetap ringan.
      const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
        import('@zxing/browser'),
        import('@zxing/library'),
      ]);

      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.CODE_128,
        BarcodeFormat.CODE_39,
        BarcodeFormat.CODE_93,
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,
        BarcodeFormat.ITF,
        BarcodeFormat.CODABAR,
        BarcodeFormat.QR_CODE,
        BarcodeFormat.DATA_MATRIX,
      ]);
      hints.set(DecodeHintType.TRY_HARDER, true);

      const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 120 });

      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: { ideal: 'environment' } }, audio: false },
        videoRef.current,
        (result) => {
          // callback juga terpanggil saat tidak ada barcode di frame (result kosong)
          if (result) handleCode(result.getText());
        }
      );

      if (cancelled) {
        controls.stop();
        return;
      }
      zxingControls = controls;
    };

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Kamera tidak tersedia. Buka halaman lewat HTTPS.');
        }

        if ('BarcodeDetector' in window) await startNative();
        else await startZxing();

        if (!cancelled) setCameraError(null);
      } catch (err) {
        if (cancelled) return;
        let message = err?.message || 'Kamera gagal dibuka.';
        if (err?.name === 'NotAllowedError') {
          message = 'Izin kamera ditolak. Aktifkan izin kamera untuk situs ini di pengaturan browser.';
        } else if (/Failed to fetch dynamically imported|Cannot find module|Importing a module script failed/i.test(message)) {
          message = 'Pustaka pemindai belum terpasang. Jalankan: npm install @zxing/browser @zxing/library';
        }
        setCameraError(message);
        setCameraOn(false);
      }
    })();

    return () => {
      cancelled = true;
      clearInterval(timer);
      zxingControls?.stop();
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [cameraOn, submit]);

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  }

  const s = STATUS_STYLE[status.kind];

  return (
    <div className="relative min-h-screen lg:h-screen w-full lg:overflow-hidden bg-slate-950 text-white p-4 sm:p-6 flex flex-col">
      <style>{CSS}</style>

      {/* Latar bergerak */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ss-blob absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-blue-600/30 blur-3xl" />
        <div className="ss-blob absolute -bottom-40 right-0 w-[32rem] h-[32rem] rounded-full bg-indigo-500/25 blur-3xl" style={{ animationDelay: '-6s' }} />
      </div>

      {/* Kilatan hijau saat berhasil */}
      {result?.ok && <div key={result.id} className="ss-flash pointer-events-none absolute inset-0 bg-emerald-400/30" />}

      {/* Header */}
      <header className="relative flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold shadow-lg shadow-blue-600/30">
            SS
          </div>
          <div>
            <h1 className="text-2xl font-bold leading-tight">SmartSchool</h1>
            <p className="text-sm text-slate-400">Attendance Scanner</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className={`flex items-center gap-2 text-sm font-bold ${s.text}`}>
            <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
            {status.text}
          </div>
          {soundOn && (
            <span
              className={`hidden xl:inline text-xs max-w-[16rem] truncate ${voiceName ? 'text-slate-400' : 'text-amber-300'}`}
              title={voiceName ?? 'Voice Indonesia belum terpasang di komputer ini'}
            >
              {voiceName ? `Suara: ${voiceName}` : 'Voice Indonesia belum terpasang — memakai nada'}
            </span>
          )}
          <button
            onClick={() => { setCameraError(null); setCameraOn((v) => !v); }}
            title={cameraOn ? 'Matikan kamera' : 'Scan dengan kamera HP'}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
              cameraOn ? 'border-blue-400/60 bg-blue-500/20 text-blue-200' : 'border-white/10 bg-white/5 hover:bg-white/10'
            }`}
          >
            {cameraOn ? <CameraOff size={18} /> : <Camera size={18} />}
          </button>
          <button
            onClick={() => setSoundOn((v) => !v)}
            title={soundOn ? 'Matikan suara' : 'Nyalakan suara'}
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} className="text-slate-400" />}
          </button>
          <button
            onClick={toggleFullscreen}
            title="Layar penuh"
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
          >
            <Expand size={18} />
          </button>
          <Link
            to={backPath}
            className="hidden sm:flex items-center gap-2 px-3 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm"
          >
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <Clock />
        </div>
      </header>

      {/* Isi */}
      <main className="relative flex-1 min-h-0 grid gap-5 grid-cols-1 [&>section]:min-h-[16rem] lg:grid-cols-[minmax(400px,1.4fr)_minmax(300px,1fr)_minmax(300px,1fr)]">
        <section className="relative flex flex-col items-center justify-center text-center rounded-3xl border border-white/10 bg-white/5 backdrop-blur p-5 sm:p-8 overflow-y-auto">
          {cameraOn ? (
            // Pratinjau kamera dengan bingkai bidik
            <div className="relative w-full max-w-sm aspect-[4/3] mb-6 rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl">
              <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover" />
              <div className="pointer-events-none absolute inset-6">
                <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-400 rounded-tl-xl" />
                <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-400 rounded-tr-xl" />
                <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-400 rounded-bl-xl" />
                <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-400 rounded-br-xl" />
                {!busy && <span className="ss-scanline absolute left-2 right-2 h-0.5 bg-blue-300/90 rounded shadow-[0_0_12px_rgba(96,165,250,.9)]" />}
              </div>
              {busy && <div className="absolute inset-0 bg-amber-500/20 animate-pulse" />}
            </div>
          ) : (
            <>
          <div className="relative w-36 h-36 mb-6 flex items-center justify-center">
            {!busy && (
              <>
                <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" />
                <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '.9s' }} />
                <span className="ss-ring absolute inset-0 rounded-full border-2 border-blue-400/60" style={{ animationDelay: '1.8s' }} />
              </>
            )}
            <div
              className={`ss-float relative w-28 h-28 rounded-full flex items-center justify-center overflow-hidden shadow-2xl ${
                busy ? 'bg-amber-500/80 shadow-amber-500/40' : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-600/40'
              }`}
            >
              <Radio size={48} />
              {busy && <span className="ss-scanline absolute left-3 right-3 h-0.5 bg-white/80 rounded" />}
            </div>
          </div>

            </>
          )}

          <h2 className="text-3xl font-bold">Silakan Tap Kartu</h2>
          <p className="text-slate-400 mt-1 mb-6">
            {cameraOn ? 'Arahkan barcode kartu ke kamera — terbaca otomatis' : 'Arahkan barcode ke scanner — scan akan diproses otomatis'}
          </p>

          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleChange}
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            readOnly={busy}
            autoComplete="off"
            placeholder={cameraOn ? 'Atau ketik NIS lalu tunggu sebentar...' : 'Menunggu barcode...'}
            className="w-full max-w-md px-4 sm:px-5 py-3 sm:py-4 rounded-2xl bg-slate-900/70 border border-white/15 text-center text-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400 read-only:opacity-60"
          />

          {cameraError && <p className="mt-3 max-w-md text-sm text-amber-300">{cameraError}</p>}

          {busy && <p className="mt-4 text-sm font-bold text-amber-300 animate-pulse">Memproses...</p>}

          {result && <ResultCard key={result.id} result={result} />}
        </section>

        <ScanList title="Check In" icon={LogIn} accent="bg-emerald-400/20 text-emerald-300" rows={checkIns} />
        <ScanList title="Check Out" icon={LogOut} accent="bg-sky-400/20 text-sky-300" rows={checkOuts} />
      </main>

      <footer className="relative text-center text-[11px] text-slate-500 mt-4">SmartSchool Attendance System</footer>
    </div>
  );
}

