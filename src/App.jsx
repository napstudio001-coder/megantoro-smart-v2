import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Wallet,
  BookOpen,
  FileText,
  UtensilsCrossed,
  Calendar,
  MessageSquareWarning,
  Package,
  Camera,
  UserCheck,
  AlertTriangle,
  ShieldCheck,
  Home,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  Send,
  Search,
  Settings,
  CheckCircle2,
  Phone,
  Sparkles,
  Lock,
  LogOut,
  X,
} from 'lucide-react';

// ==========================================
// KONFIGURASI SUPABASE (OPSIONAL / REALTIME)
// ==========================================
// Untuk mengaktifkan Realtime di Vercel + Supabase:
// 1. npm install @supabase/supabase-js
// 2. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di Vercel
// 3. Uncomment bagian client di bawah saat sudah siap di GitHub.
// import { createClient } from '@supabase/supabase-js';
// const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
// export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
import { createClient } from '@supabase/supabase-js';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const STATE_ROW_ID = 'megantoro_v2';
const ALLOWED_ADMIN_EMAILS = ['admin@megantoro.id'];

const FEATURE_ICONS = {
  kk: Users,
  jimpitan: Wallet,
  kas: BookOpen,
  surat: FileText,
  mfood: UtensilsCrossed,
  ronda: Calendar,
  aduan: MessageSquareWarning,
  assets: Package,
  gallery: Camera,
  pengurus: UserCheck,
  panic: AlertTriangle,
  privasi: ShieldCheck,
};

const idr = (num) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(num || 0));

// ==========================================
// DATA AWAL (DEFAULT SEED)
// ==========================================
const INITIAL_STORES = [
  {
    id: 'st-1',
    name: 'Dapur Bu Megantoro',
    wa: '081234567890',
    open: true,
    desc: 'Masakan rumahan hangat, siap antar ke blok RT.',
    products: [
      { id: 'p-1', name: 'Nasi Kikil', price: 18000 },
      { id: 'p-2', name: 'Nasi Rendang', price: 22000 },
      { id: 'p-3', name: 'Nasi Ayam', price: 16000 },
    ],
  },
];

const INITIAL_DATA = {
  kkCount: 58,
  kkTarget: 100,
  jimpitanSaldo: 1250000,
  kasTransactions: [
    { id: 1, title: 'Iuran Warga Mei', type: 'in', amount: 850000, date: '2026-05-01' },
    { id: 2, title: 'Perbaikan Lampu Gang', type: 'out', amount: 220000, date: '2026-05-04' },
  ],
  suratList: [
    { id: 1, name: 'Budi Santoso', type: 'Surat Pengantar KTP', status: 'Tunggu', date: '2026-05-10' },
  ],
  aduanList: [
    { id: 1, title: 'Saluran air depan Blok C mampet', status: 'Aktif', date: '2026-05-09' },
  ],
  rondaRegu: 'Regu A',
  assets: [
    { id: 1, name: 'Tenda RT (4x6m)', qty: 2 },
    { id: 2, name: 'Kursi Plastik', qty: 40 },
    { id: 3, name: 'Sound System Portable', qty: 1 },
  ],
  gallery: [
    { id: 1, title: 'Kerja Bakti Minggu Pagi', date: 'Mei 2026' },
    { id: 2, title: 'Rapat Bulanan RT', date: 'April 2026' },
  ],
  pengurus: [
    { id: 1, role: 'Ketua RT', name: 'H. Megantoro', phone: '081234567890' },
    { id: 2, role: 'Sekretaris', name: 'Siti Rahma', phone: '081298765432' },
    { id: 3, role: 'Bendahara', name: 'Agus Wijaya', phone: '081355566677' },
  ],
};

// ==========================================
// GAYA NEUMORPHIC / SOFT 3D (DARI GAMBAR REFERENSI)
// ==========================================
const softStyles = `
  @keyframes logoWave {
    0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
    25% { transform: translateY(-7px) rotate(-1.5deg) scale(1.02); }
    50% { transform: translateY(2px) rotate(0deg) scale(0.99); }
    75% { transform: translateY(-5px) rotate(1.5deg) scale(1.015); }
  }
  .splash-logo-wave {
    animation: logoWave 3.2s ease-in-out infinite;
    will-change: transform;
  }
  .soft-bg {
    background: linear-gradient(155deg, #F6EDE7 0%, #EFE2DC 48%, #E7DDD9 100%);
  }
  .soft-card {
    background: rgba(252, 248, 244, 0.92);
    box-shadow: 10px 10px 24px rgba(186, 166, 158, 0.28), -8px -8px 20px rgba(255, 255, 255, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.75);
  }
  .soft-card-peach {
    background: linear-gradient(145deg, #FBECE6 0%, #F1CFC2 100%);
    box-shadow: 10px 10px 22px rgba(196, 152, 138, 0.28), -6px -6px 16px rgba(255, 255, 255, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.65);
  }
  .soft-card-blue {
    background: linear-gradient(145deg, #88AAC4 0%, #638BAA 100%);
    box-shadow: 8px 10px 22px rgba(99, 139, 170, 0.35), -4px -4px 12px rgba(255, 255, 255, 0.45);
  }
  .soft-pill {
    background: #FCF9F6;
    box-shadow: inset 2px 2px 5px rgba(196, 178, 170, 0.25), inset -2px -2px 5px rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(230, 218, 211, 0.7);
  }
  .soft-btn {
    background: linear-gradient(145deg, #FFFFFF 0%, #F4EAE4 100%);
    box-shadow: 5px 5px 12px rgba(186, 166, 158, 0.28), -4px -4px 10px rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(255, 255, 255, 0.8);
  }
  .soft-btn:active {
    box-shadow: inset 3px 3px 7px rgba(186, 166, 158, 0.35), inset -3px -3px 7px rgba(255, 255, 255, 0.85);
    transform: scale(0.97);
  }
`;

// ==========================================
// KOMPONEN UTAMA
// ==========================================
export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('home'); // home | mfood | kas | pengurus
  const [isAdmin, setIsAdmin] = useState(false);
  const [toast, setToast] = useState('');

  // State Autentikasi Admin (Supabase Auth Email & Password)
  const [adminUser, setAdminUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // State Data Aplikasi
  const [stores, setStores] = useState(INITIAL_STORES);
  const [appData, setAppData] = useState(INITIAL_DATA);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  // Validasi email pengurus yang diizinkan
  const isEmailAllowed = (email) => {
    if (!email) return false;
    if (ALLOWED_ADMIN_EMAILS.length === 0) return true;
    return ALLOWED_ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(email.toLowerCase());
  };

  // Sinkronisasi sesi Supabase Auth saat aplikasi dimuat & berubah
  useEffect(() => {
    if (!supabase) return;

    const checkSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const sessionUser = data?.session?.user || null;
        if (sessionUser && isEmailAllowed(sessionUser.email)) {
          setAdminUser(sessionUser);
          setIsAdmin(true);
        } else {
          setAdminUser(null);
          setIsAdmin(false);
        }
      } catch (err) {
        console.error('Gagal cek sesi auth:', err);
      }
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user || null;
      if (sessionUser && isEmailAllowed(sessionUser.email)) {
        setAdminUser(sessionUser);
        setIsAdmin(true);
      } else {
        setAdminUser(null);
        setIsAdmin(false);
      }
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // Proses login email & password admin
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');

    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail || !authPassword) {
      setAuthError('Email dan kata sandi wajib diisi.');
      return;
    }

    if (!isEmailAllowed(cleanEmail)) {
      setAuthError('Email ini tidak terdaftar sebagai Admin/Pengurus.');
      return;
    }

    if (!supabase) {
      setAuthError('Supabase belum dikonfigurasi di Environment Variables Vercel.');
      return;
    }

    try {
      setAuthLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: authPassword,
      });

      if (error) {
        setAuthError(error.message || 'Login gagal. Periksa email & kata sandi.');
        return;
      }

      setAdminUser(data.user);
      setIsAdmin(true);
      setShowAuthModal(false);
      setAuthPassword('');
      notify(`Login berhasil: ${data.user?.email}`);
    } catch (err) {
      console.error('Error login admin:', err);
      setAuthError('Terjadi kesalahan saat login.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Proses keluar dari mode Admin
  const handleAdminLogout = async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      setAdminUser(null);
      setIsAdmin(false);
      notify('Keluar dari mode Admin/Pengurus');
    } catch (err) {
      console.error('Gagal logout:', err);
    }
  };

  // Splash Screen 7 Detik
  useEffect(() => {
    const start = Date.now();
    const duration = 7000;
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setShowSplash(false);
      }
    }, 70);
    return () => clearInterval(timer);
  }, []);

  const kasTotal = useMemo(
    () =>
      appData.kasTransactions.reduce(
        (sum, t) => sum + (t.type === 'in' ? t.amount : -t.amount),
        0
      ),
    [appData.kasTransactions]
  );

  // Definisi 12 Tile Menu Utama
  const tiles = [
    { id: 'kk', title: 'Data KK', stat: `${appData.kkCount}/${appData.kkTarget}`, tone: 'blue' },
    { id: 'jimpitan', title: 'Jimpitan', stat: idr(appData.jimpitanSaldo), tone: 'peach' },
    { id: 'kas', title: 'Buku Kas', stat: 'Kas RT', tone: 'blue' },
    { id: 'surat', title: 'E-Surat', stat: `${appData.suratList.length} Tunggu`, tone: 'peach' },
    { id: 'mfood', title: 'M-Food', stat: `${stores.length} Gerai`, tone: 'peach' },
    { id: 'ronda', title: 'Jadwal', stat: appData.rondaRegu, tone: 'blue' },
    { id: 'aduan', title: 'Aduan', stat: `${appData.aduanList.length} Aktif`, tone: 'peach' },
    { id: 'assets', title: 'Aset RT', stat: `${appData.assets.length} Jenis`, tone: 'blue' },
    { id: 'gallery', title: 'Galeri', stat: `${appData.gallery.length} Album`, tone: 'peach' },
    { id: 'pengurus', title: 'Pengurus', stat: 'Struktur', tone: 'peach' },
    { id: 'panic', title: 'Panic', stat: 'Darurat', tone: 'rose' },
    { id: 'privasi', title: 'Privasi', stat: '/privasi', tone: 'blue' },
  ];

  // ==========================================
  // TAMPILAN SPLASH SCREEN (SOFT 3D WAVE)
  // ==========================================
  if (showSplash) {
    return (
      <div className="min-h-screen soft-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <style>{softStyles}</style>
        {/* Dekorasi Gelombang Pastel */}
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#6E95B3]/25 blur-2xl" />
        <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#F1CFC2]/50 blur-2xl" />

        <div className="soft-card rounded-[2.5rem] p-8 w-full max-w-xs flex flex-col items-center text-center relative z-10">
          <div className="w-24 h-24 rounded-full soft-card-peach flex items-center justify-center mb-5 splash-logo-wave">
            <Sparkles className="w-11 h-11 text-[#638BAA]" />
          </div>
          <h1 className="text-xl font-extrabold text-[#4A403A] tracking-tight">
            Megantoro Smart
          </h1>
          <p className="text-xs text-[#8A7B74] mt-1 mb-6">
            Digitalisasi Lingkungan RT • Soft 3D
          </p>

          <div className="w-full h-3 rounded-full soft-pill overflow-hidden p-0.5">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #88AAC4 0%, #F1CFC2 100%)',
              }}
            />
          </div>
          <span className="text-[11px] font-bold text-[#6E95B3] mt-2">
            Memuat sistem... {progress}%
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen soft-bg text-[#4A403A] pb-28 w-full max-w-full overflow-x-hidden font-sans">
      <style>{softStyles}</style>

      {/* TOAST NOTIFIKASI */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 soft-card-blue text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 max-w-[90%]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* HEADER UTAMA */}
      <header className="px-4 pt-5 pb-3 max-w-md mx-auto flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#8A7B74]">
            {isAdmin ? `Admin • ${adminUser?.email || 'Pengurus'}` : 'Selamat datang di'}
          </p>
          <h1 className="text-lg font-extrabold text-[#4A403A] truncate">Megantoro Smart</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            if (isAdmin) {
              handleAdminLogout();
            } else {
              setAuthError('');
              setShowAuthModal(true);
            }
          }}
          className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition ${
            isAdmin ? 'soft-card-blue text-white' : 'soft-btn text-[#638BAA]'
          }`}
        >
          {isAdmin ? <LogOut className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          {isAdmin ? 'Keluar' : 'Admin'}
        </button>
      </header>

      {/* MODAL LOGIN EMAIL & PASSWORD ADMIN */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-[#4A403A]/40 flex items-center justify-center p-4">
          <div className="soft-card rounded-[2rem] p-5 w-full max-w-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#638BAA]" />
                <h2 className="text-sm font-extrabold">Login Admin & Pengurus</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="soft-btn w-8 h-8 rounded-full flex items-center justify-center text-[#7D6E67]"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-3">
              <input
                type="email"
                required
                placeholder="Email pengurus (admin@megantoro.id)"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="soft-pill rounded-2xl px-3.5 py-2.5 text-xs w-full outline-none"
              />
              <input
                type="password"
                required
                placeholder="Kata sandi"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="soft-pill rounded-2xl px-3.5 py-2.5 text-xs w-full outline-none"
              />

              {authError && (
                <p className="text-[11px] font-bold text-[#C85C5C] bg-[#FCE7E7] rounded-xl px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full soft-card-blue text-white py-2.5 rounded-full text-xs font-extrabold disabled:opacity-60"
              >
                {authLoading ? 'Memverifikasi...' : 'Masuk Mode Admin'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* KONTEN UTAMA */}
      <main className="px-4 max-w-md mx-auto space-y-5">
        {activeTab === 'home' && (
          <>
            {/* HERO BANNER SOFT 3D WAVE */}
            <div className="soft-card rounded-[2rem] p-5 relative overflow-hidden">
              <div
                className="absolute -bottom-8 -right-6 w-40 h-28 rounded-tl-[3rem] opacity-90"
                style={{ background: 'linear-gradient(135deg, #91B2CB 0%, #638BAA 100%)' }}
              />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FBECE6] text-[#B07A67] text-[10px] font-bold mb-2">
                    RT 01 • Realtime Ready
                  </span>
                  <h2 className="text-xl font-extrabold text-[#4A403A]">
                    {idr(kasTotal)}
                  </h2>
                  <p className="text-[11px] text-[#7D6E67] mt-0.5">
                    Total Saldo Buku Kas RT
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full soft-card-peach flex flex-col items-center justify-center shrink-0">
                  <span className="text-sm font-extrabold text-[#4A403A]">
                    {appData.kkCount}
                  </span>
                  <span className="text-[9px] font-bold text-[#8A7B74]">KK</span>
                </div>
              </div>
            </div>

            {/* GRID 12 MENU UTAMA (RAPI, CENTER, ANTI-OVERLAP) */}
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#7D6E67]">
                  Layanan Warga
                </h3>
                <span className="text-[10px] font-semibold text-[#638BAA]">12 Modul</span>
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {tiles.map((t) => {
                  const Icon = FEATURE_ICONS[t.id] || Home;
                  const iconBg =
                    t.tone === 'blue'
                      ? 'bg-[#E5EFF5] text-[#638BAA]'
                      : t.tone === 'rose'
                      ? 'bg-[#FCE7E7] text-[#C85C5C]'
                      : 'bg-[#FBECE6] text-[#C08570]';

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className="soft-card rounded-2xl p-2 flex flex-col items-center justify-between text-center min-w-0 overflow-hidden active:scale-95 transition"
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 mx-auto mb-1.5 ${iconBg}`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <span className="text-[9px] font-bold text-[#638BAA] w-full truncate text-center leading-tight">
                        {t.stat}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#4A403A] w-full truncate text-center mt-0.5 leading-tight">
                        {t.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RINGKASAN CEPAT */}
            <div className="soft-card rounded-[1.75rem] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl soft-card-peach flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-5 h-5 text-[#B07A67]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#4A403A] truncate">
                    Pesan Makan di M-Food
                  </p>
                  <p className="text-[11px] text-[#8A7B74] truncate">
                    Keranjang multi-produk & WA otomatis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('mfood')}
                className="soft-card-blue text-white px-3 py-2 rounded-full text-[11px] font-bold shrink-0"
              >
                Buka
              </button>
            </div>
          </>
        )}

        {/* MODUL M-FOOD (DENGAN KERANJANG MULTI-PRODUK & FORM RAPI) */}
        {activeTab === 'mfood' && (
          <MFoodModule
            stores={stores}
            setStores={setStores}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {/* MODUL BUKU KAS RT */}
        {activeTab === 'kas' && (
          <SimpleModule
            title="Buku Kas RT"
            subtitle={`Total Saldo: ${idr(kasTotal)}`}
            onBack={() => setActiveTab('home')}
          >
            <div className="space-y-2.5">
              {appData.kasTransactions.map((trx) => (
                <div
                  key={trx.id}
                  className="soft-pill rounded-2xl p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#4A403A] truncate">{trx.title}</p>
                    <p className="text-[10px] text-[#8A7B74]">{trx.date}</p>
                  </div>
                  <span
                    className={`font-extrabold shrink-0 ${
                      trx.type === 'in' ? 'text-[#4F8A7B]' : 'text-[#C85C5C]'
                    }`}
                  >
                    {trx.type === 'in' ? '+' : '-'}
                    {idr(trx.amount)}
                  </span>
                </div>
              ))}
            </div>
          </SimpleModule>
        )}

        {/* MODUL PENGURUS */}
        {activeTab === 'pengurus' && (
          <SimpleModule
            title="Struktur Pengurus RT"
            subtitle="Kontak resmi pengurus lingkungan"
            onBack={() => setActiveTab('home')}
          >
            <div className="space-y-2.5">
              {appData.pengurus.map((p) => (
                <div
                  key={p.id}
                  className="soft-pill rounded-2xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#4A403A] truncate">{p.name}</p>
                    <p className="text-[10px] font-semibold text-[#638BAA]">{p.role}</p>
                  </div>
                  <a
                    href={`https://wa.me/${p.phone.replace(/^0/, '62')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="soft-btn px-3 py-1.5 rounded-full text-[11px] font-bold text-[#4F8A7B] flex items-center gap-1 shrink-0"
                  >
                    <Phone className="w-3 h-3" /> WA
                  </a>
                </div>
              ))}
            </div>
          </SimpleModule>
        )}

        {/* MODUL LAINNYA (KK, JIMPITAN, E-SURAT, RONDA, ADUAN, ASET, GALERI, PANIC, PRIVASI) */}
        {!['home', 'mfood', 'kas', 'pengurus'].includes(activeTab) && (
          <SimpleModule
            title={tiles.find((t) => t.id === activeTab)?.title || 'Layanan RT'}
            subtitle={tiles.find((t) => t.id === activeTab)?.stat || 'Megantoro Smart'}
            onBack={() => setActiveTab('home')}
          >
            {activeTab === 'panic' ? (
              <div className="text-center py-4 space-y-4">
                <div className="w-24 h-24 mx-auto rounded-full bg-[#FCE7E7] flex items-center justify-center shadow-inner">
                  <AlertTriangle className="w-12 h-12 text-[#C85C5C]" />
                </div>
                <p className="text-xs text-[#7D6E67]">
                  Gunakan hanya untuk kondisi darurat di lingkungan RT (kebakaran, keamanan, medis).
                </p>
                <button
                  type="button"
                  onClick={() => notify('Sinyal darurat dikirim ke grup pengurus!')}
                  className="w-full py-3 rounded-full bg-[#C85C5C] text-white font-bold text-sm shadow-md active:scale-95 transition"
                >
                  Kirim Peringatan Darurat
                </button>
              </div>
            ) : (
              <div className="soft-pill rounded-2xl p-4 text-center space-y-2">
                <p className="text-xs font-bold text-[#4A403A]">
                  Modul {tiles.find((t) => t.id === activeTab)?.title} siap dihubungkan ke Supabase
                </p>
                <p className="text-[11px] text-[#8A7B74]">
                  Tampilan sudah menggunakan desain Soft Pastel 3D agar konsisten dan rapi di layar HP.
                </p>
              </div>
            )}
          </SimpleModule>
        )}
      </main>

      {/* BOTTOM NAVIGATION MENGAMBANG (SOFT 3D PILL) */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm soft-card rounded-full px-3 py-2 flex items-center justify-around z-40">
        {[
          { id: 'home', label: 'Beranda', icon: Home },
          { id: 'mfood', label: 'M-Food', icon: ShoppingBag },
          { id: 'kas', label: 'Kas RT', icon: BookOpen },
          { id: 'pengurus', label: 'Pengurus', icon: UserCheck },
        ].map((nav) => {
          const Icon = nav.icon;
          const active = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id)}
              className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-full transition ${
                active ? 'soft-card-blue text-white' : 'text-[#8A7B74]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-bold mt-0.5">{nav.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ==========================================
// KOMPONEN PEMBUNGKUS MODUL SEDERHANA
// ==========================================
function SimpleModule({ title, subtitle, onBack, children }) {
  return (
    <div className="space-y-4 w-full max-w-full overflow-x-hidden">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="soft-btn w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[#4A403A]"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-[#4A403A] truncate">{title}</h2>
          <p className="text-[11px] text-[#8A7B74] truncate">{subtitle}</p>
        </div>
      </div>
      <div className="soft-card rounded-[1.75rem] p-4 space-y-3">{children}</div>
    </div>
  );
}

// ==========================================
// MODUL M-FOOD (KERANJANG + CHECKOUT WA)
// ==========================================
function MFoodModule({ stores, notify, onBack }) {
  const [activeStoreId, setActiveStoreId] = useState(stores[0]?.id || null);
  const [cart, setCart] = useState([]);
  const [orderForm, setOrderForm] = useState({
    customer: '',
    address: '',
    payment: 'Cash',
    delivery: 'Diantar',
  });

  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0];

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    notify?.(`${product.name} masuk keranjang`);
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0),
    [cart]
  );

  const handleCheckoutWA = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      return notify?.('Pilih minimal 1 menu ke keranjang dulu.');
    }
    const itemsText = cart
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.qty}x) = ${idr(item.price * item.qty)}`
      )
      .join('\n');

    const msg =
      `Halo *${activeStore.name}*, saya mau pesan:\n\n` +
      `${itemsText}\n\n` +
      `*Total: ${idr(cartTotal)}*\n` +
      `Nama: ${orderForm.customer}\n` +
      `Alamat/Blok: ${orderForm.address}\n` +
      `Pembayaran: ${orderForm.payment}\n` +
      `Pengambilan: ${orderForm.delivery}`;

    const phone = String(activeStore.wa || '').replace(/\D/g, '').replace(/^0/, '62');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="space-y-4 w-full max-w-full overflow-x-hidden">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="soft-btn w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[#4A403A]"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-[#4A403A] truncate">
            {activeStore?.name || 'M-Food'}
          </h2>
          <p className="text-[11px] text-[#8A7B74] truncate">{activeStore?.desc}</p>
        </div>
      </div>

      {/* DAFTAR MENU */}
      <div className="soft-card rounded-[1.75rem] p-4 space-y-3">
        <h3 className="text-xs font-extrabold text-[#4A403A] uppercase tracking-wider">
          Daftar Menu
        </h3>
        <div className="space-y-2.5">
          {activeStore?.products.map((p) => (
            <div
              key={p.id}
              className="soft-pill rounded-2xl p-3 flex items-center justify-between gap-2"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#4A403A] truncate">{p.name}</p>
                <p className="text-[11px] font-bold text-[#638BAA]">{idr(p.price)}</p>
              </div>
              <button
                type="button"
                onClick={() => addToCart(p)}
                className="shrink-0 soft-card-peach text-[#7A4E3F] px-3 py-1.5 rounded-full text-[11px] font-extrabold active:scale-95 transition"
              >
                + Keranjang
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* KERANJANG BELANJA & CHECKOUT WA */}
      <form onSubmit={handleCheckoutWA} className="soft-card rounded-[1.75rem] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-[#4A403A] uppercase tracking-wider">
            Keranjang Belanja ({cart.reduce((a, b) => a + b.qty, 0)})
          </h3>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="text-[11px] font-bold text-[#C85C5C]"
            >
              Kosongkan
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <p className="text-[11px] text-[#8A7B74] soft-pill rounded-2xl p-3 text-center">
            Belum ada produk dipilih. Tekan <b>+ Keranjang</b> pada menu di atas.
          </p>
        ) : (
          <div className="space-y-2">
            {cart.map((item) => (
              <div
                key={item.id}
                className="soft-pill rounded-2xl p-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#4A403A] truncate">{item.name}</p>
                  <p className="text-[10px] font-bold text-[#638BAA]">
                    {idr(item.price)} x {item.qty} = {idr(item.price * item.qty)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, -1)}
                    className="soft-btn w-7 h-7 rounded-full flex items-center justify-center"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center font-extrabold text-[11px]">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, 1)}
                    className="soft-card-blue text-white w-7 h-7 rounded-full flex items-center justify-center"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCart((prev) => prev.filter((c) => c.id !== item.id))}
                    className="w-7 h-7 rounded-full bg-[#FCE7E7] text-[#C85C5C] flex items-center justify-center"
                    aria-label="Hapus"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
            <div className="flex justify-between items-center pt-2 px-1 border-t border-[#E6DDD5] text-sm font-extrabold">
              <span>Total</span>
              <span className="text-[#638BAA]">{idr(cartTotal)}</span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2.5 pt-2">
          <input
            required
            placeholder="Nama Pelanggan"
            value={orderForm.customer}
            onChange={(e) => setOrderForm({ ...orderForm, customer: e.target.value })}
            className="soft-pill rounded-2xl px-3.5 py-2.5 text-xs w-full min-w-0 box-border outline-none"
          />
          <input
            required
            placeholder="Alamat / Blok"
            value={orderForm.address}
            onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
            className="soft-pill rounded-2xl px-3.5 py-2.5 text-xs w-full min-w-0 box-border outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={orderForm.payment}
              onChange={(e) => setOrderForm({ ...orderForm, payment: e.target.value })}
              className="soft-pill rounded-2xl px-3 py-2.5 text-xs w-full min-w-0 box-border outline-none"
            >
              <option>Cash</option>
              <option>Transfer</option>
            </select>
            <select
              value={orderForm.delivery}
              onChange={(e) => setOrderForm({ ...orderForm, delivery: e.target.value })}
              className="soft-pill rounded-2xl px-3 py-2.5 text-xs w-full min-w-0 box-border outline-none"
            >
              <option>Diantar</option>
              <option>Diambil di Gerai</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full soft-card-blue text-white py-3 rounded-full text-xs font-extrabold flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <Send className="w-3.5 h-3.5" />
          Pesan via WhatsApp ({idr(cartTotal)})
        </button>
      </form>
    </div>
  );
}
