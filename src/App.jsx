import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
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
  Share2,
  Printer,
  Check,
  Edit3,
  Archive,
  BarChart3,
  Store,
  Image as ImageIcon,
  ShieldAlert,
} from 'lucide-react';

// ==========================================
// KONFIGURASI SUPABASE & KEAMANAN ADMIN
// ==========================================
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const STATE_ROW_ID = 'megantoro_v2';
const ALLOWED_ADMIN_EMAILS = ['admin@megantoro.id'];
const WEEKS_IN_MONTH = ['M1', 'M2', 'M3', 'M4'];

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

const toWaPhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  return digits;
};

const makePlaceholderImage = (label, bg = '638BAA', fg = 'FFFFFF') => {
  const safe = String(label || 'Megantoro').slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#${bg}"/><stop offset="100%" stop-color="#88AAC4"/></linearGradient></defs><rect width="400" height="260" rx="28" fill="url(#g)"/><circle cx="330" cy="48" r="70" fill="#FBECE6" opacity="0.22"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#${fg}" font-family="system-ui, sans-serif" font-size="22" font-weight="700">${safe}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// ==========================================
// DATA AWAL (DEFAULT SEED)
// ==========================================
const INITIAL_STORES = [
  {
    id: 'st-1',
    name: 'Dapur Bu Megantoro',
    wa: '081234567890',
    open: true,
    desc: 'Masakan rumahan hangat, siap antar ke blok RT 01 / RW 02.',
    products: [
      {
        id: 'p-1',
        name: 'Nasi Kikil',
        price: 18000,
        photo: makePlaceholderImage('Nasi Kikil', '638BAA'),
      },
      {
        id: 'p-2',
        name: 'Nasi Rendang',
        price: 22000,
        photo: makePlaceholderImage('Nasi Rendang', 'B07A67'),
      },
      {
        id: 'p-3',
        name: 'Nasi Ayam',
        price: 16000,
        photo: makePlaceholderImage('Nasi Ayam', '4F8A7B'),
      },
    ],
  },
];

const INITIAL_DATA = {
  kkTarget: 100,
  kkList: [
    { id: 'kk-1', head: 'H. Megantoro', block: 'Blok A No. 01', members: 4, phone: '081234567890' },
    { id: 'kk-2', head: 'Siti Rahma', block: 'Blok A No. 02', members: 3, phone: '081298765432' },
    { id: 'kk-3', head: 'Agus Wijaya', block: 'Blok B No. 01', members: 5, phone: '081355566677' },
  ],
  jimpitanMonth: '2026-05',
  jimpitanNominal: 2000,
  jimpitanRecords: [
    { id: 'j-1', head: 'H. Megantoro', block: 'Blok A No. 01', checks: [true, true, false, false] },
    { id: 'j-2', head: 'Siti Rahma', block: 'Blok A No. 02', checks: [true, false, false, false] },
    { id: 'j-3', head: 'Agus Wijaya', block: 'Blok B No. 01', checks: [true, true, true, false] },
  ],
  kasCorrection: 0,
  kasCorrectionNote: 'Saldo awal terverifikasi',
  kasTransactions: [
    { id: 1, title: 'Iuran Warga Mei', type: 'in', category: 'Iuran', amount: 850000, date: '2026-05-01' },
    { id: 2, title: 'Perbaikan Lampu Gang', type: 'out', category: 'Operasional', amount: 220000, date: '2026-05-04' },
  ],
  suratList: [
    {
      id: 1,
      name: 'Budi Santoso',
      nik: '3321010101900001',
      type: 'Surat Pengantar KTP',
      purpose: 'Perpanjangan KTP Elektronik',
      status: 'Tunggu',
      archiveNumber: '',
      date: '2026-05-10',
    },
  ],
  aduanList: [
    {
      id: 1,
      title: 'Saluran air depan Blok C mampet',
      category: 'Kebersihan',
      status: 'Aktif',
      reply: 'Menunggu jadwal kerja bakti.',
      date: '2026-05-09',
    },
  ],
  rondaPublished: true,
  rondaSchedule: [
    { id: 'r-1', day: 'Senin', regu: 'Regu A', members: ['H. Megantoro', 'Budi Santoso', 'Rudi Hartono'] },
    { id: 'r-2', day: 'Selasa', regu: 'Regu B', members: ['Agus Wijaya', 'Darmanto', 'Eko Prasetyo'] },
    { id: 'r-3', day: 'Rabu', regu: 'Regu C', members: ['Slamet Riyadi', 'Wahyu', 'Tono'] },
  ],
  assets: [
    { id: 1, name: 'Tenda RT (4x6m)', qty: 2, condition: 'Baik' },
    { id: 2, name: 'Kursi Plastik', qty: 40, condition: 'Baik' },
    { id: 3, name: 'Sound System Portable', qty: 1, condition: 'Rusak' },
  ],
  assetLoans: [
    { id: 'ln-1', borrower: 'Siti Rahma', assetName: 'Kursi Plastik', qty: 15, date: '2026-05-18', status: 'Tunggu' },
  ],
  gallery: [
    { id: 1, title: 'Kerja Bakti Minggu Pagi', date: '2026-05-03', photo: makePlaceholderImage('Kerja Bakti', '4F8A7B') },
    { id: 2, title: 'Rapat Bulanan RT', date: '2026-04-20', photo: makePlaceholderImage('Rapat RT', '638BAA') },
    { id: 3, title: 'Posyandu Balita', date: '2026-04-12', photo: makePlaceholderImage('Posyandu', 'B07A67') },
    { id: 4, title: 'Siskamling Malam', date: '2026-04-05', photo: makePlaceholderImage('Siskamling', '5A7D95') },
  ],
  pengurus: [
    { id: 1, role: 'Ketua RT', name: 'H. Megantoro', phone: '081234567890', photo: makePlaceholderImage('Ketua RT', '638BAA') },
    { id: 2, role: 'Sekretaris', name: 'Siti Rahma', phone: '081298765432', photo: makePlaceholderImage('Sekretaris', 'B07A67') },
    { id: 3, role: 'Bendahara', name: 'Agus Wijaya', phone: '081355566677', photo: makePlaceholderImage('Bendahara', '4F8A7B') },
  ],
  emergencyContacts: [
    { id: 'ec-1', label: 'Ketua RT', phone: '081234567890' },
    { id: 'ec-2', label: 'Pemadam Kebakaran', phone: '113' },
    { id: 'ec-3', label: 'Puskesmas Kebonagung', phone: '0291690118' },
    { id: 'ec-4', label: 'Polsek Kebonagung', phone: '0291690110' },
  ],
  panicLogs: [],
};

// ==========================================
// GAYA SOFT 3D / NEUMORPHIC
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
    background: rgba(252, 248, 244, 0.94);
    box-shadow: 10px 10px 24px rgba(186, 166, 158, 0.28), -8px -8px 20px rgba(255, 255, 255, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.78);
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
    border: 1px solid rgba(230, 218, 211, 0.75);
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
  @media print {
    .no-print { display: none !important; }
    body { background: #fff !important; }
  }
`;

// ==========================================
// ERROR BOUNDARY
// ==========================================
class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Terjadi kesalahan tampilan.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen soft-bg flex items-center justify-center p-6">
          <div className="soft-card rounded-3xl p-6 max-w-sm text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-[#C85C5C] mx-auto" />
            <h2 className="text-base font-extrabold text-[#4A403A]">Pemulihan Aplikasi</h2>
            <p className="text-xs text-[#7D6E67]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="soft-card-blue text-white px-4 py-2 rounded-full text-xs font-bold"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <MegantoroApp />
    </AppErrorBoundary>
  );
}

// ==========================================
// KOMPONEN UTAMA
// ==========================================
function MegantoroApp() {
  const [showSplash, setShowSplash] = useState(true);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [toast, setToast] = useState('');
  const [syncStatus, setSyncStatus] = useState('Lokal');

  // State Auth Admin (Supabase Auth Email & Password - tanpa prefill kredensial di UI)
  const [adminUser, setAdminUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // State Data Aplikasi
  const [stores, setStores] = useState(INITIAL_STORES);
  const [appData, setAppData] = useState(INITIAL_DATA);
  const [remoteReady, setRemoteReady] = useState(false);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  // Splash Screen 7 detik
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

  // Validasi email admin
  const isEmailAllowed = (email) => {
    if (!email) return false;
    if (ALLOWED_ADMIN_EMAILS.length === 0) return true;
    return ALLOWED_ADMIN_EMAILS.map((e) => e.toLowerCase()).includes(email.toLowerCase());
  };

  // Sinkronisasi sesi Supabase Auth
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const loadSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const user = data?.session?.user || null;
        if (!active) return;
        if (user && isEmailAllowed(user.email)) {
          setAdminUser(user);
          setIsAdmin(true);
        } else {
          setAdminUser(null);
          setIsAdmin(false);
        }
      } catch (err) {
        console.error('Auth getSession error:', err);
      }
    };

    loadSession();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user || null;
      if (user && isEmailAllowed(user.email)) {
        setAdminUser(user);
        setIsAdmin(true);
      } else {
        setAdminUser(null);
        setIsAdmin(false);
      }
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  // Muat & dengarkan Realtime Supabase app_state
  useEffect(() => {
    if (!supabase) {
      setSyncStatus('Lokal');
      setRemoteReady(true);
      return;
    }

    let mounted = true;
    const fetchInitial = async () => {
      try {
        setSyncStatus('Sinkron...');
        const { data, error } = await supabase
          .from('app_state')
          .select('data')
          .eq('id', STATE_ROW_ID)
          .maybeSingle();

        if (!mounted) return;
        if (error) {
          console.warn('Supabase read warning:', error.message);
          setSyncStatus('Lokal');
          setRemoteReady(true);
          return;
        }

        const payload = data?.data;
        if (payload && typeof payload === 'object') {
          if (Array.isArray(payload.stores) && payload.stores.length > 0) {
            setStores(payload.stores);
          }
          if (payload.appData && typeof payload.appData === 'object') {
            setAppData((prev) => ({ ...prev, ...payload.appData }));
          }
        }
        setSyncStatus('Realtime');
        setRemoteReady(true);
      } catch (err) {
        console.error('Supabase fetch error:', err);
        if (mounted) {
          setSyncStatus('Lokal');
          setRemoteReady(true);
        }
      }
    };

    fetchInitial();

    const channel = supabase
      .channel(`app_state_${STATE_ROW_ID}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_state', filter: `id=eq.${STATE_ROW_ID}` },
        (payload) => {
          const next = payload?.new?.data;
          if (!next) return;
          if (Array.isArray(next.stores) && next.stores.length > 0) {
            setStores(next.stores);
          }
          if (next.appData && typeof next.appData === 'object') {
            setAppData((prev) => ({ ...prev, ...next.appData }));
          }
          setSyncStatus('Realtime');
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Simpan perubahan ke Supabase (saat admin login & remoteReady)
  const persistToSupabase = async (nextStores, nextAppData) => {
    if (!supabase || !isAdmin || !remoteReady) return;
    try {
      setSyncStatus('Menyimpan...');
      const { error } = await supabase.from('app_state').upsert({
        id: STATE_ROW_ID,
        data: { stores: nextStores, appData: nextAppData },
        updated_at: new Date().toISOString(),
      });
      if (error) {
        console.warn('Supabase upsert warning:', error.message);
        setSyncStatus('Lokal');
      } else {
        setSyncStatus('Realtime');
      }
    } catch (err) {
      console.error('Supabase upsert error:', err);
      setSyncStatus('Lokal');
    }
  };

  const updateStores = (updater) => {
    setStores((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistToSupabase(next, appData);
      return next;
    });
  };

  const updateAppData = (updater) => {
    setAppData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistToSupabase(stores, next);
      return next;
    });
  };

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
      setAuthEmail('');
      setAuthPassword('');
      notify(`Login berhasil: ${data.user?.email}`);
    } catch (err) {
      console.error('Login error:', err);
      setAuthError('Terjadi kesalahan saat login.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      if (supabase) await supabase.auth.signOut();
      setAdminUser(null);
      setIsAdmin(false);
      notify('Keluar dari mode Admin');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Metrik turunan
  const kkCount = appData.kkList.length;
  const totalMembers = useMemo(
    () => appData.kkList.reduce((sum, kk) => sum + Number(kk.members || 0), 0),
    [appData.kkList]
  );

  const kasTotal = useMemo(() => {
    const trxSum = appData.kasTransactions.reduce(
      (sum, t) => sum + (t.type === 'in' ? Number(t.amount || 0) : -Number(t.amount || 0)),
      0
    );
    return trxSum + Number(appData.kasCorrection || 0);
  }, [appData.kasTransactions, appData.kasCorrection]);

  const jimpitanChecklistCount = useMemo(
    () =>
      appData.jimpitanRecords.reduce(
        (sum, r) => sum + (r.checks || []).filter(Boolean).length,
        0
      ),
    [appData.jimpitanRecords]
  );

  const jimpitanTotal = jimpitanChecklistCount * Number(appData.jimpitanNominal || 0);
  const pendingSuratCount = appData.suratList.filter((s) => s.status !== 'Disetujui').length;
  const activeAduanCount = appData.aduanList.filter((a) => a.status !== 'Selesai').length;
  const todayRonda = appData.rondaSchedule[0];

  const tiles = [
    { id: 'kk', title: 'Data KK', stat: `${kkCount}/${appData.kkTarget}`, tone: 'blue' },
    { id: 'jimpitan', title: 'Jimpitan', stat: idr(jimpitanTotal), tone: 'peach' },
    { id: 'kas', title: 'Buku Kas', stat: 'Kas RT', tone: 'blue' },
    { id: 'surat', title: 'E-Surat', stat: `${pendingSuratCount} Tunggu`, tone: 'peach' },
    { id: 'mfood', title: 'Mega Food', stat: `${stores.length} Gerai`, tone: 'peach' },
    { id: 'ronda', title: 'Jaga Warga', stat: todayRonda?.regu || 'Regu A', tone: 'blue' },
    { id: 'aduan', title: 'Aduan', stat: `${activeAduanCount} Aktif`, tone: 'peach' },
    { id: 'assets', title: 'Aset RT', stat: `${appData.assets.length} Jenis`, tone: 'blue' },
    { id: 'gallery', title: 'Galeri', stat: `${appData.gallery.length} Foto`, tone: 'peach' },
    { id: 'pengurus', title: 'Pengurus', stat: `${appData.pengurus.length} Staf`, tone: 'peach' },
    { id: 'panic', title: 'Panic', stat: 'Darurat', tone: 'rose' },
    { id: 'privasi', title: 'Privasi', stat: 'Kebijakan', tone: 'blue' },
  ];

  // ==========================================
  // SPLASH SCREEN
  // ==========================================
  if (showSplash) {
    return (
      <div className="min-h-screen soft-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <style>{softStyles}</style>
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#6E95B3]/25 blur-2xl" />
        <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#F1CFC2]/50 blur-2xl" />

        <div className="soft-card rounded-[2.5rem] p-8 w-full max-w-xs flex flex-col items-center text-center relative z-10">
          <div className="w-24 h-24 rounded-full soft-card-peach flex items-center justify-center mb-5 splash-logo-wave">
            <Sparkles className="w-11 h-11 text-[#638BAA]" />
          </div>
          <h1 className="text-xl font-extrabold text-[#4A403A] tracking-tight">Megantoro Smart</h1>
          <p className="text-[11px] text-[#8A7B74] mt-1 mb-6">
            RT 01 / RW 02 Desa Mijen • Kebonagung, Demak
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

      {/* TOAST */}
      {toast && (
        <div className="no-print fixed top-4 left-1/2 -translate-x-1/2 z-50 soft-card-blue text-white px-4 py-2.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 max-w-[90%]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* HEADER */}
      <header className="no-print px-4 pt-5 pb-3 max-w-md mx-auto flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold text-[#8A7B74] truncate">
            {isAdmin ? `Admin • ${adminUser?.email || 'Pengurus'}` : 'Jl. Senggreng, RT 01/RW 02 Mijen'}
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

      {/* MODAL LOGIN ADMIN (TANPA MENAMPILKAN/PREFILL KREDENSIAL) */}
      {showAuthModal && (
        <div className="no-print fixed inset-0 z-50 bg-[#4A403A]/40 flex items-center justify-center p-4">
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

            <form onSubmit={handleAdminLogin} className="space-y-3" autoComplete="off">
              <input
                type="email"
                required
                placeholder="Email pengurus"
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
            {/* HERO BANNER */}
            <div className="soft-card rounded-[2rem] p-5 relative overflow-hidden">
              <div
                className="absolute -bottom-8 -right-6 w-40 h-28 rounded-tl-[3rem] opacity-90"
                style={{ background: 'linear-gradient(135deg, #91B2CB 0%, #638BAA 100%)' }}
              />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FBECE6] text-[#B07A67] text-[10px] font-bold mb-2">
                    RT 01 / RW 02 • {syncStatus}
                  </span>
                  <h2 className="text-xl font-extrabold text-[#4A403A]">{idr(kasTotal)}</h2>
                  <p className="text-[11px] text-[#7D6E67] mt-0.5">
                    Saldo Buku Kas • {totalMembers} Jiwa
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full soft-card-peach flex flex-col items-center justify-center shrink-0">
                  <span className="text-sm font-extrabold text-[#4A403A]">{kkCount}</span>
                  <span className="text-[9px] font-bold text-[#8A7B74]">KK</span>
                </div>
              </div>
            </div>

            {/* RINGKASAN JADWAL RONDA DITERBITKAN */}
            {appData.rondaPublished && todayRonda && (
              <div className="soft-card rounded-[1.75rem] p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-[#638BAA]">
                    Jaga Warga Terbit • {todayRonda.day} ({todayRonda.regu})
                  </p>
                  <p className="text-xs font-extrabold text-[#4A403A] truncate">
                    {todayRonda.members.join(', ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('ronda')}
                  className="soft-btn px-3 py-1.5 rounded-full text-[10px] font-bold text-[#638BAA] shrink-0"
                >
                  Jadwal
                </button>
              </div>
            )}

            {/* GRID 12 MODUL */}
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
                      <span className="text-[9px] font-bold text-[#638BAA] w-full truncate">
                        {t.stat}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#4A403A] w-full truncate mt-0.5">
                        {t.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === 'kk' && (
          <KkModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'jimpitan' && (
          <JimpitanModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'kas' && (
          <KasModule
            appData={appData}
            updateAppData={updateAppData}
            kasTotal={kasTotal}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'surat' && (
          <SuratModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'mfood' && (
          <MegaFoodModule
            stores={stores}
            updateStores={updateStores}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'ronda' && (
          <RondaModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'aduan' && (
          <AduanModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'assets' && (
          <AssetsModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'gallery' && (
          <GalleryModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'pengurus' && (
          <PengurusModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'panic' && (
          <PanicModule
            appData={appData}
            updateAppData={updateAppData}
            isAdmin={isAdmin}
            notify={notify}
            onBack={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'privasi' && (
          <ModuleShell
            title="Kebijakan Privasi"
            subtitle="Megantoro Smart • RT 01 / RW 02 Mijen"
            onBack={() => setActiveTab('home')}
          >
            <div className="space-y-2.5 text-xs text-[#5E534D] leading-relaxed">
              <p className="font-extrabold text-[#4A403A]">
                Jl. Senggreng, RT 01 / RW 02, Desa Mijen, Kec. Kebonagung, Kab. Demak
              </p>
              <p>
                1. Data KK, Jimpitan, Buku Kas, E-Surat, dan Aduan digunakan khusus untuk administrasi lingkungan dan transparansi warga.
              </p>
              <p>
                2. Akses ubah data (Edit Admin) dibatasi melalui autentikasi Email & Password Supabase Auth; kredensial tidak ditampilkan di halaman publik.
              </p>
              <p>
                3. Pemesanan Mega Food dan panggilan Panic Button diteruskan langsung ke nomor WhatsApp/kontak resmi terkait.
              </p>
            </div>
          </ModuleShell>
        )}
      </main>

      {/* BOTTOM NAV */}
      <nav className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm soft-card rounded-full px-3 py-2 flex items-center justify-around z-40">
        {[
          { id: 'home', label: 'Beranda', icon: Home },
          { id: 'mfood', label: 'Mega Food', icon: ShoppingBag },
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
// SHELL MODUL
// ==========================================
function ModuleShell({ title, subtitle, onBack, children }) {
  return (
    <div className="space-y-4 w-full max-w-full overflow-x-hidden">
      <div className="no-print flex items-center gap-3">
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
// 1. DATA KK
// ==========================================
function KkModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ head: '', block: '', members: 3, phone: '' });
  const [editingId, setEditingId] = useState(null);

  const filtered = appData.kkList.filter(
    (k) =>
      k.head.toLowerCase().includes(query.toLowerCase()) ||
      k.block.toLowerCase().includes(query.toLowerCase())
  );

  const totalJiwa = appData.kkList.reduce((s, k) => s + Number(k.members || 0), 0);

  const handleSave = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (editingId) {
      updateAppData((prev) => ({
        ...prev,
        kkList: prev.kkList.map((k) =>
          k.id === editingId ? { ...k, ...form, members: Math.max(1, Number(form.members || 1)) } : k
        ),
      }));
      setEditingId(null);
      notify('Data KK diperbarui');
    } else {
      const newKk = {
        id: `kk-${Date.now()}`,
        head: form.head.trim(),
        block: form.block.trim(),
        members: Math.max(1, Number(form.members || 1)),
        phone: form.phone.trim(),
      };
      updateAppData((prev) => ({
        ...prev,
        kkList: [...prev.kkList, newKk],
        jimpitanRecords: [
          ...prev.jimpitanRecords,
          { id: `j-${Date.now()}`, head: newKk.head, block: newKk.block, checks: [false, false, false, false] },
        ],
      }));
      notify('KK baru ditambahkan');
    }
    setForm({ head: '', block: '', members: 3, phone: '' });
  };

  const adjustMembers = (id, delta) => {
    if (!isAdmin) return;
    updateAppData((prev) => ({
      ...prev,
      kkList: prev.kkList.map((k) =>
        k.id === id ? { ...k, members: Math.max(1, Number(k.members || 1) + delta) } : k
      ),
    }));
  };

  return (
    <ModuleShell
      title="Data KK"
      subtitle={`${appData.kkList.length}/${appData.kkTarget} KK • ${totalJiwa} Jiwa`}
      onBack={onBack}
    >
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#8A7B74] absolute left-3.5 top-3" />
        <input
          placeholder="Cari kepala keluarga / blok..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="soft-pill rounded-2xl pl-9 pr-3 py-2 text-xs w-full outline-none"
        />
      </div>

      {isAdmin && (
        <div className="soft-pill rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span>Target KK: {appData.kkTarget}</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateAppData((p) => ({ ...p, kkTarget: Math.max(1, p.kkTarget - 5) }))}
                className="soft-btn px-2 py-0.5 rounded-full"
              >
                -5
              </button>
              <button
                type="button"
                onClick={() => updateAppData((p) => ({ ...p, kkTarget: p.kkTarget + 5 }))}
                className="soft-btn px-2 py-0.5 rounded-full"
              >
                +5
              </button>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-2">
            <input
              required
              placeholder="Nama Kepala Keluarga"
              value={form.head}
              onChange={(e) => setForm({ ...form, head: e.target.value })}
              className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Blok / No. Rumah"
                value={form.block}
                onChange={(e) => setForm({ ...form, block: e.target.value })}
                className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
              />
              <input
                type="number"
                min={1}
                required
                placeholder="Jumlah Anggota"
                value={form.members}
                onChange={(e) => setForm({ ...form, members: e.target.value })}
                className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
              />
            </div>
            <input
              placeholder="No. WA (opsional)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 soft-card-blue text-white py-2 rounded-full text-xs font-bold"
              >
                {editingId ? 'Simpan Perubahan KK' : '+ Tambah KK'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm({ head: '', block: '', members: 3, phone: '' });
                  }}
                  className="soft-btn px-3 py-2 rounded-full text-xs font-bold"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map((kk) => (
          <div key={kk.id} className="soft-pill rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-extrabold truncate">{kk.head}</p>
              <p className="text-[10px] text-[#8A7B74] truncate">
                {kk.block} • {kk.members} Jiwa
              </p>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => adjustMembers(kk.id, -1)}
                  className="soft-btn w-7 h-7 rounded-full flex items-center justify-center"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustMembers(kk.id, 1)}
                  className="soft-card-blue text-white w-7 h-7 rounded-full flex items-center justify-center"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(kk.id);
                    setForm({ head: kk.head, block: kk.block, members: kk.members, phone: kk.phone || '' });
                  }}
                  className="soft-btn w-7 h-7 rounded-full flex items-center justify-center text-[#638BAA]"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateAppData((p) => ({ ...p, kkList: p.kkList.filter((x) => x.id !== kk.id) }));
                    notify('KK dihapus');
                  }}
                  className="w-7 h-7 rounded-full bg-[#FCE7E7] text-[#C85C5C] flex items-center justify-center"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 2. JIMPITAN (CEKLIST M1-M4 + SHARE WA)
// ==========================================
function JimpitanModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const nominal = Number(appData.jimpitanNominal || 5000);
  const totalChecks = appData.jimpitanRecords.reduce(
    (s, r) => s + (r.checks || []).filter(Boolean).length,
    0
  );
  const totalSaldo = totalChecks * nominal;

  const toggleWeek = (recId, weekIdx) => {
    if (!isAdmin) return notify('Login Admin untuk mengubah ceklist jimpitan.');
    updateAppData((prev) => ({
      ...prev,
      jimpitanRecords: prev.jimpitanRecords.map((r) => {
        if (r.id !== recId) return r;
        const nextChecks = [...(r.checks || [false, false, false, false])];
        nextChecks[weekIdx] = !nextChecks[weekIdx];
        return { ...r, checks: nextChecks };
      }),
    }));
  };

  const shareWA = () => {
    const lines = appData.jimpitanRecords
      .map((r, i) => {
        const done = (r.checks || []).filter(Boolean).length;
        const statusWeeks = WEEKS_IN_MONTH.map((w, idx) => (r.checks?.[idx] ? `✅${w}` : `⬜${w}`)).join(' ');
        return `${i + 1}. *${r.head}* (${r.block}) — ${statusWeeks} = ${idr(done * nominal)}`;
      })
      .join('\n');

    const text =
      `*REKAP JIMPITAN RT 01 / RW 02 MIJEN*\n` +
      `Periode: ${appData.jimpitanMonth}\n` +
      `Tarif per ceklist: ${idr(nominal)}\n\n` +
      `${lines}\n\n` +
      `*Total Terkumpul: ${idr(totalSaldo)}*`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <ModuleShell
      title="Jimpitan Bulanan"
      subtitle={`Saldo: ${idr(totalSaldo)} • Periode ${appData.jimpitanMonth}`}
      onBack={onBack}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <input
            type="month"
            disabled={!isAdmin}
            value={appData.jimpitanMonth}
            onChange={(e) => updateAppData((p) => ({ ...p, jimpitanMonth: e.target.value }))}
            className="soft-pill rounded-xl px-2.5 py-1.5 text-xs outline-none"
          />
          {isAdmin && (
            <input
              type="number"
              min={500}
              step={500}
              value={nominal}
              onChange={(e) => updateAppData((p) => ({ ...p, jimpitanNominal: Number(e.target.value || 0) }))}
              className="soft-pill rounded-xl px-2.5 py-1.5 text-xs w-24 outline-none"
            />
          )}
        </div>
        <button
          type="button"
          onClick={shareWA}
          className="soft-card-blue text-white px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1"
        >
          <Share2 className="w-3.5 h-3.5" /> Share WA
        </button>
      </div>

      <div className="space-y-2">
        {appData.jimpitanRecords.map((rec) => {
          const done = (rec.checks || []).filter(Boolean).length;
          return (
            <div key={rec.id} className="soft-pill rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">{rec.head}</p>
                  <p className="text-[10px] text-[#8A7B74] truncate">{rec.block}</p>
                </div>
                <span className="text-xs font-extrabold text-[#4F8A7B]">
                  {idr(done * nominal)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {WEEKS_IN_MONTH.map((w, idx) => {
                  const checked = Boolean(rec.checks?.[idx]);
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => toggleWeek(rec.id, idx)}
                      className={`py-1.5 rounded-xl text-[10px] font-extrabold flex items-center justify-center gap-1 transition ${
                        checked ? 'soft-card-blue text-white' : 'soft-btn text-[#7D6E67]'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />} {w}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 3. BUKU KAS (GRAFIK + TABEL + KOREKSI SALDO)
// ==========================================
function KasModule({ appData, updateAppData, kasTotal, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ title: '', type: 'in', category: 'Iuran', amount: '' });
  const [correctionInput, setCorrectionInput] = useState(String(appData.kasCorrection || 0));
  const [correctionNote, setCorrectionNote] = useState(appData.kasCorrectionNote || '');

  const totalIn = appData.kasTransactions
    .filter((t) => t.type === 'in')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalOut = appData.kasTransactions
    .filter((t) => t.type === 'out')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const maxBar = Math.max(totalIn, totalOut, 1);

  const addTrx = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const amt = Number(form.amount || 0);
    if (!amt) return;
    updateAppData((prev) => ({
      ...prev,
      kasTransactions: [
        {
          id: Date.now(),
          title: form.title.trim(),
          type: form.type,
          category: form.category,
          amount: amt,
          date: new Date().toISOString().slice(0, 10),
        },
        ...prev.kasTransactions,
      ],
    }));
    setForm({ title: '', type: 'in', category: 'Iuran', amount: '' });
    notify('Transaksi kas ditambahkan');
  };

  const saveCorrection = () => {
    if (!isAdmin) return;
    updateAppData((prev) => ({
      ...prev,
      kasCorrection: Number(correctionInput || 0),
      kasCorrectionNote: correctionNote.trim() || 'Koreksi admin',
    }));
    notify('Koreksi saldo disimpan');
  };

  return (
    <ModuleShell title="Buku Kas RT" subtitle={`Saldo: ${idr(kasTotal)}`} onBack={onBack}>
      {/* GRAFIK BATANG SEDERHANA */}
      <div className="soft-pill rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#4A403A]">
          <BarChart3 className="w-3.5 h-3.5 text-[#638BAA]" /> Grafik Keuangan
        </div>
        <div className="space-y-1.5 text-[10px]">
          <div className="flex items-center gap-2">
            <span className="w-14 font-bold text-[#4F8A7B]">Masuk</span>
            <div className="flex-1 h-3 bg-[#E6DDD5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#4F8A7B] rounded-full"
                style={{ width: `${Math.round((totalIn / maxBar) * 100)}%` }}
              />
            </div>
            <span className="font-bold">{idr(totalIn)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-14 font-bold text-[#C85C5C]">Keluar</span>
            <div className="flex-1 h-3 bg-[#E6DDD5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C85C5C] rounded-full"
                style={{ width: `${Math.round((totalOut / maxBar) * 100)}%` }}
              />
            </div>
            <span className="font-bold">{idr(totalOut)}</span>
          </div>
        </div>
      </div>

      {isAdmin && (
        <>
          <form onSubmit={addTrx} className="soft-pill rounded-2xl p-3 space-y-2">
            <p className="text-[11px] font-extrabold">Tambah Transaksi</p>
            <input
              required
              placeholder="Uraian transaksi"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="soft-pill rounded-xl px-2 py-2 text-xs outline-none"
              >
                <option value="in">Masuk</option>
                <option value="out">Keluar</option>
              </select>
              <input
                placeholder="Kategori"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="soft-pill rounded-xl px-2.5 py-2 text-xs outline-none"
              />
              <input
                type="number"
                required
                placeholder="Nominal"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="soft-pill rounded-xl px-2.5 py-2 text-xs outline-none"
              />
            </div>
            <button type="submit" className="w-full soft-card-blue text-white py-2 rounded-full text-xs font-bold">
              Simpan Transaksi
            </button>
          </form>

          <div className="soft-pill rounded-2xl p-3 space-y-2">
            <p className="text-[11px] font-extrabold">Koreksi Saldo Admin</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={correctionInput}
                onChange={(e) => setCorrectionInput(e.target.value)}
                placeholder="Selisih koreksi (+/-)"
                className="soft-pill rounded-xl px-3 py-2 text-xs outline-none"
              />
              <input
                value={correctionNote}
                onChange={(e) => setCorrectionNote(e.target.value)}
                placeholder="Catatan koreksi"
                className="soft-pill rounded-xl px-3 py-2 text-xs outline-none"
              />
            </div>
            <button
              type="button"
              onClick={saveCorrection}
              className="w-full soft-btn py-2 rounded-full text-xs font-bold text-[#638BAA]"
            >
              Terapkan Koreksi Saldo
            </button>
          </div>
        </>
      )}

      {/* TABEL TRANSAKSI */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[11px]">
          <thead>
            <tr className="border-b border-[#E6DDD5] text-[#8A7B74]">
              <th className="py-1.5">Uraian</th>
              <th className="py-1.5">Kategori</th>
              <th className="py-1.5 text-right">Nominal</th>
            </tr>
          </thead>
          <tbody>
            {appData.kasTransactions.map((trx) => (
              <tr key={trx.id} className="border-b border-[#EFE6DF]">
                <td className="py-2 pr-2">
                  <p className="font-bold">{trx.title}</p>
                  <p className="text-[9px] text-[#8A7B74]">{trx.date}</p>
                </td>
                <td className="py-2 text-[#638BAA] font-semibold">{trx.category || 'Umum'}</td>
                <td
                  className={`py-2 text-right font-extrabold whitespace-nowrap ${
                    trx.type === 'in' ? 'text-[#4F8A7B]' : 'text-[#C85C5C]'
                  }`}
                >
                  {trx.type === 'in' ? '+' : '-'}
                  {idr(trx.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 4. E-SURAT (AJUKAN, KOREKSI, SETUJUI, ARSIP, CETAK)
// ==========================================
function SuratModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ name: '', nik: '', type: 'Surat Pengantar KTP', purpose: '' });
  const [selectedPrint, setSelectedPrint] = useState(null);

  const submitSurat = (e) => {
    e.preventDefault();
    const item = {
      id: Date.now(),
      name: form.name.trim(),
      nik: form.nik.trim(),
      type: form.type,
      purpose: form.purpose.trim(),
      status: 'Tunggu',
      archiveNumber: '',
      date: new Date().toISOString().slice(0, 10),
    };
    updateAppData((prev) => ({ ...prev, suratList: [item, ...prev.suratList] }));
    setForm({ name: '', nik: '', type: 'Surat Pengantar KTP', purpose: '' });
    notify('Pengajuan E-Surat terkirim');
  };

  const approveAndArchive = (item) => {
    if (!isAdmin) return;
    const noArsip = item.archiveNumber || `RT01-RW02/${new Date().getFullYear()}/${String(item.id).slice(-3)}`;
    updateAppData((prev) => ({
      ...prev,
      suratList: prev.suratList.map((s) =>
        s.id === item.id ? { ...s, status: 'Disetujui', archiveNumber: noArsip } : s
      ),
    }));
    notify(`Surat disetujui & diarsipkan (${noArsip})`);
  };

  return (
    <ModuleShell title="E-Surat" subtitle="Pengajuan, Persetujuan & Arsip Cetak" onBack={onBack}>
      <form onSubmit={submitSurat} className="soft-pill rounded-2xl p-3 space-y-2">
        <p className="text-[11px] font-extrabold">Ajukan Surat Baru</p>
        <input
          required
          placeholder="Nama Pemohon"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            required
            placeholder="NIK"
            value={form.nik}
            onChange={(e) => setForm({ ...form, nik: e.target.value })}
            className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="soft-pill rounded-xl px-2.5 py-2 text-xs w-full outline-none"
          >
            <option>Surat Pengantar KTP</option>
            <option>Surat Keterangan Domisili</option>
            <option>Surat Pengantar SKCK</option>
          </select>
        </div>
        <input
          required
          placeholder="Keperluan"
          value={form.purpose}
          onChange={(e) => setForm({ ...form, purpose: e.target.value })}
          className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
        />
        <button type="submit" className="w-full soft-card-blue text-white py-2 rounded-full text-xs font-bold">
          Kirim Pengajuan
        </button>
      </form>

      <div className="space-y-2">
        {appData.suratList.map((s) => (
          <div key={s.id} className="soft-pill rounded-2xl p-3 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-extrabold">{s.type}</p>
                <p className="text-[10px] text-[#7D6E67]">
                  {s.name} • NIK {s.nik || '-'} • {s.date}
                </p>
                {s.archiveNumber && (
                  <p className="text-[10px] font-bold text-[#4F8A7B] flex items-center gap-1 mt-0.5">
                    <Archive className="w-3 h-3" /> Arsip: {s.archiveNumber}
                  </p>
                )}
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  s.status === 'Disetujui' ? 'bg-[#E3F3EE] text-[#4F8A7B]' : 'bg-[#FBECE6] text-[#B07A67]'
                }`}
              >
                {s.status}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {isAdmin && s.status !== 'Disetujui' && (
                <button
                  type="button"
                  onClick={() => approveAndArchive(s)}
                  className="soft-card-blue text-white px-3 py-1 rounded-full text-[10px] font-bold"
                >
                  Setujui & Arsipkan
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedPrint(s);
                  setTimeout(() => window.print(), 120);
                }}
                className="soft-btn px-3 py-1 rounded-full text-[10px] font-bold text-[#4A403A] flex items-center gap-1"
              >
                <Printer className="w-3 h-3" /> Cetak
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedPrint && (
        <div className="soft-pill rounded-2xl p-4 text-xs space-y-1.5 border border-[#638BAA]/40">
          <p className="font-extrabold text-center uppercase">
            Pengurus RT 01 / RW 02 Desa Mijen
          </p>
          <p className="text-[10px] text-center text-[#7D6E67]">
            Jl. Senggreng, Kec. Kebonagung, Kab. Demak
          </p>
          <p className="pt-2">No. Arsip: <b>{selectedPrint.archiveNumber || 'DRAFT'}</b></p>
          <p>Jenis Surat: <b>{selectedPrint.type}</b></p>
          <p>Pemohon: <b>{selectedPrint.name}</b> (NIK: {selectedPrint.nik})</p>
          <p>Keperluan: {selectedPrint.purpose}</p>
        </div>
      )}
    </ModuleShell>
  );
}

// ==========================================
// 5. MEGA FOOD (GERAI + FOTO/NAMA/HARGA + KERANJANG + WA)
// ==========================================
function MegaFoodModule({ stores, updateStores, isAdmin, notify, onBack }) {
  const [activeStoreId, setActiveStoreId] = useState(stores[0]?.id || null);
  const [cart, setCart] = useState([]);
  const [newStore, setNewStore] = useState({ name: '', wa: '', desc: '' });
  const [newProduct, setNewProduct] = useState({ name: '', price: '', photo: '' });
  const [orderForm, setOrderForm] = useState({
    customer: '',
    address: '',
    payment: 'Cash',
    delivery: 'Diantar',
  });

  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0];

  const selectStore = (id) => {
    setActiveStoreId(id);
    setCart([]);
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    notify(`${product.name} masuk keranjang`);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const cartTotal = useMemo(
    () => cart.reduce((s, i) => s + Number(i.price || 0) * i.qty, 0),
    [cart]
  );

  const addStore = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const st = {
      id: `st-${Date.now()}`,
      name: newStore.name.trim(),
      wa: newStore.wa.trim(),
      open: true,
      desc: newStore.desc.trim() || 'Gerai UMKM warga RT 01 / RW 02.',
      products: [],
    };
    updateStores((prev) => [...prev, st]);
    setActiveStoreId(st.id);
    setCart([]);
    setNewStore({ name: '', wa: '', desc: '' });
    notify('Gerai UMKM ditambahkan');
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!isAdmin || !activeStore) return;
    const prod = {
      id: `p-${Date.now()}`,
      name: newProduct.name.trim(),
      price: Number(newProduct.price || 0),
      photo: newProduct.photo.trim() || makePlaceholderImage(newProduct.name, '638BAA'),
    };
    updateStores((prev) =>
      prev.map((s) => (s.id === activeStore.id ? { ...s, products: [...s.products, prod] } : s))
    );
    setNewProduct({ name: '', price: '', photo: '' });
    notify('Produk ditambahkan ke gerai');
  };

  const checkoutWA = (e) => {
    e.preventDefault();
    if (!activeStore) return;
    if (cart.length === 0) return notify('Pilih minimal 1 produk ke keranjang.');

    const itemsText = cart
      .map((item, idx) => `${idx + 1}. ${item.name} (${item.qty}x) = ${idr(item.price * item.qty)}`)
      .join('\n');

    const msg =
      `Halo *${activeStore.name}* (Mega Food RT 01/RW 02),\n` +
      `Saya mau pesan:\n\n` +
      `${itemsText}\n\n` +
      `*Total: ${idr(cartTotal)}*\n` +
      `Nama: ${orderForm.customer}\n` +
      `Alamat/Lokasi: ${orderForm.address}\n` +
      `Pembayaran: ${orderForm.payment}\n` +
      `Pengambilan: ${orderForm.delivery}`;

    const phone = toWaPhone(activeStore.wa);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <ModuleShell
      title={activeStore?.name || 'Mega Food'}
      subtitle={activeStore?.desc || 'Marketplace UMKM Warga'}
      onBack={onBack}
    >
      {/* PILIH GERAI */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {stores.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => selectStore(st.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1 ${
              st.id === activeStore?.id ? 'soft-card-blue text-white' : 'soft-btn text-[#4A403A]'
            }`}
          >
            <Store className="w-3 h-3" /> {st.name}
          </button>
        ))}
      </div>

      {/* ADMIN: TAMBAH GERAI & PRODUK */}
      {isAdmin && (
        <div className="space-y-2.5 soft-pill rounded-2xl p-3">
          <form onSubmit={addStore} className="space-y-2">
            <p className="text-[11px] font-extrabold">Admin: Tambah Gerai UMKM</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Nama Gerai"
                value={newStore.name}
                onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
              />
              <input
                required
                placeholder="No. WA Gerai"
                value={newStore.wa}
                onChange={(e) => setNewStore({ ...newStore, wa: e.target.value })}
                className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
              />
            </div>
            <input
              placeholder="Deskripsi singkat"
              value={newStore.desc}
              onChange={(e) => setNewStore({ ...newStore, desc: e.target.value })}
              className="soft-pill rounded-xl px-3 py-1.5 text-xs w-full outline-none"
            />
            <button type="submit" className="w-full soft-btn py-1.5 rounded-full text-[11px] font-bold text-[#638BAA]">
              + Tambah Gerai
            </button>
          </form>

          {activeStore && (
            <form onSubmit={addProduct} className="space-y-2 pt-2 border-t border-[#E6DDD5]">
              <p className="text-[11px] font-extrabold">Admin: Tambah Menu di {activeStore.name}</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Nama Produk"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
                />
                <input
                  type="number"
                  required
                  placeholder="Harga (Rp)"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
                />
              </div>
              <input
                placeholder="URL Foto Produk (opsional)"
                value={newProduct.photo}
                onChange={(e) => setNewProduct({ ...newProduct, photo: e.target.value })}
                className="soft-pill rounded-xl px-3 py-1.5 text-xs w-full outline-none"
              />
              <button type="submit" className="w-full soft-card-blue text-white py-1.5 rounded-full text-[11px] font-bold">
                + Tambah Produk
              </button>
            </form>
          )}
        </div>
      )}

      {/* DAFTAR PRODUK (FOTO, NAMA, HARGA) */}
      <div className="space-y-2.5">
        {(activeStore?.products || []).map((p) => (
          <div key={p.id} className="soft-pill rounded-2xl p-2.5 flex items-center gap-3">
            <img
              src={p.photo || makePlaceholderImage(p.name)}
              alt={p.name}
              className="w-16 h-14 rounded-xl object-cover shrink-0 bg-[#E5EFF5]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold truncate">{p.name}</p>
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

      {/* KERANJANG & CHECKOUT WA */}
      <form onSubmit={checkoutWA} className="soft-pill rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold">
            Keranjang ({cart.reduce((s, i) => s + i.qty, 0)})
          </p>
          {cart.length > 0 && (
            <button type="button" onClick={() => setCart([])} className="text-[10px] font-bold text-[#C85C5C]">
              Kosongkan
            </button>
          )}
        </div>

        {cart.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2 text-xs bg-white/70 rounded-xl p-2">
            <div className="min-w-0 flex-1">
              <p className="font-bold truncate">{item.name}</p>
              <p className="text-[10px] text-[#638BAA]">{idr(item.price * item.qty)}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button type="button" onClick={() => updateQty(item.id, -1)} className="soft-btn w-6 h-6 rounded-full flex items-center justify-center">
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-5 text-center font-extrabold text-[11px]">{item.qty}</span>
              <button type="button" onClick={() => updateQty(item.id, 1)} className="soft-card-blue text-white w-6 h-6 rounded-full flex items-center justify-center">
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}

        <input
          required
          placeholder="Nama Pelanggan"
          value={orderForm.customer}
          onChange={(e) => setOrderForm({ ...orderForm, customer: e.target.value })}
          className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
        />
        <input
          required
          placeholder="Alamat / Lokasi Blok"
          value={orderForm.address}
          onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
          className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={orderForm.payment}
            onChange={(e) => setOrderForm({ ...orderForm, payment: e.target.value })}
            className="soft-pill rounded-xl px-2.5 py-2 text-xs outline-none"
          >
            <option value="Cash">Cash</option>
            <option value="Transfer">Transfer</option>
          </select>
          <select
            value={orderForm.delivery}
            onChange={(e) => setOrderForm({ ...orderForm, delivery: e.target.value })}
            className="soft-pill rounded-xl px-2.5 py-2 text-xs outline-none"
          >
            <option value="Diantar">Diantar</option>
            <option value="Diambil di Gerai">Diambil di Gerai</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full soft-card-blue text-white py-2.5 rounded-full text-xs font-extrabold flex items-center justify-center gap-2"
        >
          <Send className="w-3.5 h-3.5" /> Checkout WA ({idr(cartTotal)})
        </button>
      </form>
    </ModuleShell>
  );
}

// ==========================================
// 6. JAGA WARGA (JADWAL RONDA + TERBIT BERANDA)
// ==========================================
function RondaModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ day: 'Kamis', regu: 'Regu D', membersText: '' });

  const addSchedule = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const members = form.membersText
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);
    if (!members.length) return;
    updateAppData((prev) => ({
      ...prev,
      rondaSchedule: [
        ...prev.rondaSchedule,
        { id: `r-${Date.now()}`, day: form.day, regu: form.regu, members },
      ],
    }));
    setForm({ day: 'Jumat', regu: 'Regu E', membersText: '' });
    notify('Jadwal ronda ditambahkan');
  };

  return (
    <ModuleShell title="Jaga Warga" subtitle="Jadwal Ronda & Publikasi Beranda" onBack={onBack}>
      {isAdmin && (
        <div className="soft-pill rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold">Terbitkan ke Beranda</span>
            <button
              type="button"
              onClick={() => {
                updateAppData((p) => ({ ...p, rondaPublished: !p.rondaPublished }));
                notify('Status terbit beranda diperbarui');
              }}
              className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                appData.rondaPublished ? 'soft-card-blue text-white' : 'soft-btn'
              }`}
            >
              {appData.rondaPublished ? 'Terbit' : 'Draft'}
            </button>
          </div>
          <form onSubmit={addSchedule} className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Hari"
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
              />
              <input
                placeholder="Regu"
                value={form.regu}
                onChange={(e) => setForm({ ...form, regu: e.target.value })}
                className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
              />
            </div>
            <input
              required
              placeholder="Nama warga (pisahkan koma)"
              value={form.membersText}
              onChange={(e) => setForm({ ...form, membersText: e.target.value })}
              className="soft-pill rounded-xl px-3 py-1.5 text-xs w-full outline-none"
            />
            <button type="submit" className="w-full soft-card-blue text-white py-2 rounded-full text-xs font-bold">
              + Simpan Jadwal
            </button>
          </form>
        </div>
      )}

      <div className="space-y-2">
        {appData.rondaSchedule.map((row) => (
          <div key={row.id} className="soft-pill rounded-2xl p-3">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>{row.day}</span>
              <span className="text-[#638BAA]">{row.regu}</span>
            </div>
            <p className="text-[11px] text-[#7D6E67] mt-1">{row.members.join(' • ')}</p>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 7. ADUAN WARGA
// ==========================================
function AduanModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ title: '', category: 'Lampu PJU' });
  const [replies, setReplies] = useState({});

  const addAduan = (e) => {
    e.preventDefault();
    updateAppData((prev) => ({
      ...prev,
      aduanList: [
        {
          id: Date.now(),
          title: form.title.trim(),
          category: form.category,
          status: 'Aktif',
          reply: '',
          date: new Date().toISOString().slice(0, 10),
        },
        ...prev.aduanList,
      ],
    }));
    setForm({ title: '', category: 'Lampu PJU' });
    notify('Aduan warga terkirim');
  };

  const respondAduan = (id) => {
    if (!isAdmin) return;
    const text = (replies[id] || '').trim();
    updateAppData((prev) => ({
      ...prev,
      aduanList: prev.aduanList.map((a) =>
        a.id === id ? { ...a, reply: text || a.reply, status: 'Selesai' } : a
      ),
    }));
    notify('Tanggapan aduan disimpan');
  };

  return (
    <ModuleShell title="Aduan Warga" subtitle="Lampu PJU • Kebersihan • Keamanan" onBack={onBack}>
      <form onSubmit={addAduan} className="soft-pill rounded-2xl p-3 space-y-2">
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
        >
          <option value="Lampu PJU">Lampu PJU</option>
          <option value="Kebersihan">Kebersihan</option>
          <option value="Keamanan Lingkungan">Keamanan Lingkungan</option>
        </select>
        <input
          required
          placeholder="Detail aduan di lingkungan RT..."
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="soft-pill rounded-xl px-3 py-2 text-xs w-full outline-none"
        />
        <button type="submit" className="w-full soft-card-blue text-white py-2 rounded-full text-xs font-bold">
          Kirim Aduan
        </button>
      </form>

      <div className="space-y-2">
        {appData.aduanList.map((a) => (
          <div key={a.id} className="soft-pill rounded-2xl p-3 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-[#638BAA]">{a.category}</span>
                <p className="font-extrabold">{a.title}</p>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  a.status === 'Selesai' ? 'bg-[#E3F3EE] text-[#4F8A7B]' : 'bg-[#FBECE6] text-[#B07A67]'
                }`}
              >
                {a.status}
              </span>
            </div>
            {a.reply && (
              <p className="text-[11px] bg-white/75 rounded-xl p-2 text-[#4A403A]">
                <b>Tanggapan Admin:</b> {a.reply}
              </p>
            )}
            {isAdmin && (
              <div className="flex gap-1.5">
                <input
                  placeholder="Tulis tanggapan..."
                  value={replies[a.id] ?? a.reply ?? ''}
                  onChange={(e) => setReplies((p) => ({ ...p, [a.id]: e.target.value }))}
                  className="soft-pill rounded-xl px-2.5 py-1.5 text-[11px] flex-1 outline-none"
                />
                <button
                  type="button"
                  onClick={() => respondAduan(a.id)}
                  className="soft-card-blue text-white px-3 py-1.5 rounded-xl text-[10px] font-bold"
                >
                  Balas
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 8. ASET RT & PENGAJUAN PINJAMAN
// ==========================================
function AssetsModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [assetForm, setAssetForm] = useState({ name: '', qty: 1, condition: 'Baik' });
  const [loanForm, setLoanForm] = useState({ borrower: '', assetName: 'Tenda RT (4x6m)', qty: 1, date: '' });

  const addAsset = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    updateAppData((prev) => ({
      ...prev,
      assets: [
        ...prev.assets,
        { id: Date.now(), name: assetForm.name.trim(), qty: Number(assetForm.qty || 1), condition: assetForm.condition },
      ],
    }));
    setAssetForm({ name: '', qty: 1, condition: 'Baik' });
    notify('Aset RT ditambahkan');
  };

  const submitLoan = (e) => {
    e.preventDefault();
    updateAppData((prev) => ({
      ...prev,
      assetLoans: [
        { id: `ln-${Date.now()}`, ...loanForm, qty: Number(loanForm.qty || 1), status: 'Tunggu' },
        ...prev.assetLoans,
      ],
    }));
    setLoanForm({ borrower: '', assetName: appData.assets[0]?.name || '', qty: 1, date: '' });
    notify('Pengajuan pinjaman aset terkirim');
  };

  return (
    <ModuleShell title="Aset RT" subtitle="Inventaris & Peminjaman Warga" onBack={onBack}>
      {isAdmin && (
        <form onSubmit={addAsset} className="soft-pill rounded-2xl p-3 space-y-2">
          <p className="text-[11px] font-extrabold">Admin: Tambah Aset RT</p>
          <input
            required
            placeholder="Nama aset"
            value={assetForm.name}
            onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
            className="soft-pill rounded-xl px-3 py-1.5 text-xs w-full outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              value={assetForm.qty}
              onChange={(e) => setAssetForm({ ...assetForm, qty: e.target.value })}
              className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
            />
            <select
              value={assetForm.condition}
              onChange={(e) => setAssetForm({ ...assetForm, condition: e.target.value })}
              className="soft-pill rounded-xl px-2.5 py-1.5 text-xs outline-none"
            >
              <option value="Baik">Baik</option>
              <option value="Rusak">Rusak</option>
            </select>
          </div>
          <button type="submit" className="w-full soft-card-blue text-white py-1.5 rounded-full text-xs font-bold">
            + Simpan Aset
          </button>
        </form>
      )}

      <div className="space-y-2">
        {appData.assets.map((a) => (
          <div key={a.id} className="soft-pill rounded-2xl p-3 flex items-center justify-between text-xs">
            <div>
              <p className="font-extrabold">{a.name}</p>
              <p className="text-[10px] text-[#7D6E67]">Jumlah: {a.qty}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!isAdmin) return;
                updateAppData((p) => ({
                  ...p,
                  assets: p.assets.map((x) =>
                    x.id === a.id ? { ...x, condition: x.condition === 'Baik' ? 'Rusak' : 'Baik' } : x
                  ),
                }));
              }}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                a.condition === 'Baik' ? 'bg-[#E3F3EE] text-[#4F8A7B]' : 'bg-[#FCE7E7] text-[#C85C5C]'
              }`}
            >
              {a.condition}
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={submitLoan} className="soft-pill rounded-2xl p-3 space-y-2">
        <p className="text-[11px] font-extrabold">Form Pengajuan Pinjaman Aset</p>
        <input
          required
          placeholder="Nama Peminjam"
          value={loanForm.borrower}
          onChange={(e) => setLoanForm({ ...loanForm, borrower: e.target.value })}
          className="soft-pill rounded-xl px-3 py-1.5 text-xs w-full outline-none"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={loanForm.assetName}
            onChange={(e) => setLoanForm({ ...loanForm, assetName: e.target.value })}
            className="soft-pill rounded-xl px-2.5 py-1.5 text-xs outline-none"
          >
            {appData.assets.map((a) => (
              <option key={a.id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            required
            value={loanForm.date}
            onChange={(e) => setLoanForm({ ...loanForm, date: e.target.value })}
            className="soft-pill rounded-xl px-2.5 py-1.5 text-xs outline-none"
          />
        </div>
        <button type="submit" className="w-full soft-btn py-2 rounded-full text-xs font-bold text-[#638BAA]">
          Ajukan Pinjaman
        </button>
      </form>

      <div className="space-y-1.5">
        {appData.assetLoans.map((ln) => (
          <div key={ln.id} className="soft-pill rounded-xl p-2.5 flex items-center justify-between text-[11px]">
            <div>
              <p className="font-bold">{ln.borrower} • {ln.assetName}</p>
              <p className="text-[10px] text-[#8A7B74]">Tgl: {ln.date} • Status: {ln.status}</p>
            </div>
            {isAdmin && ln.status === 'Tunggu' && (
              <button
                type="button"
                onClick={() => {
                  updateAppData((p) => ({
                    ...p,
                    assetLoans: p.assetLoans.map((x) => (x.id === ln.id ? { ...x, status: 'Disetujui' } : x)),
                  }));
                  notify('Pinjaman disetujui');
                }}
                className="soft-card-blue text-white px-2.5 py-1 rounded-full text-[10px] font-bold"
              >
                Setujui
              </button>
            )}
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 9. GALERI (MINIMAL 4 FOTO + TANGGAL)
// ==========================================
function GalleryModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ title: '', date: '', photo: '' });

  const addPhoto = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    updateAppData((prev) => ({
      ...prev,
      gallery: [
        {
          id: Date.now(),
          title: form.title.trim(),
          date: form.date || new Date().toISOString().slice(0, 10),
          photo: form.photo.trim() || makePlaceholderImage(form.title, '638BAA'),
        },
        ...prev.gallery,
      ],
    }));
    setForm({ title: '', date: '', photo: '' });
    notify('Foto kegiatan ditambahkan');
  };

  return (
    <ModuleShell
      title="Galeri Kegiatan"
      subtitle={`Minimal 4 Foto • Tersimpan ${appData.gallery.length} Foto`}
      onBack={onBack}
    >
      {appData.gallery.length < 4 && (
        <p className="text-[11px] font-bold text-[#B07A67] bg-[#FBECE6] rounded-xl px-3 py-2">
          Catatan: disarankan minimal 4 foto kegiatan warga.
        </p>
      )}

      {isAdmin && (
        <form onSubmit={addPhoto} className="soft-pill rounded-2xl p-3 space-y-2">
          <p className="text-[11px] font-extrabold flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5 text-[#638BAA]" /> Admin: Tambah Foto Kegiatan
          </p>
          <input
            required
            placeholder="Judul kegiatan"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="soft-pill rounded-xl px-3 py-1.5 text-xs w-full outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="soft-pill rounded-xl px-2.5 py-1.5 text-xs outline-none"
            />
            <input
              placeholder="URL Foto (opsional)"
              value={form.photo}
              onChange={(e) => setForm({ ...form, photo: e.target.value })}
              className="soft-pill rounded-xl px-2.5 py-1.5 text-xs outline-none"
            />
          </div>
          <button type="submit" className="w-full soft-card-blue text-white py-2 rounded-full text-xs font-bold">
            + Tambah ke Galeri
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        {appData.gallery.map((g) => (
          <div key={g.id} className="soft-pill rounded-2xl overflow-hidden">
            <img
              src={g.photo || makePlaceholderImage(g.title)}
              alt={g.title}
              className="w-full h-24 object-cover"
            />
            <div className="p-2">
              <p className="text-[11px] font-extrabold truncate">{g.title}</p>
              <p className="text-[10px] text-[#8A7B74]">{g.date}</p>
            </div>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 10. PENGURUS RT
// ==========================================
function PengurusModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [form, setForm] = useState({ name: '', role: '', phone: '', photo: '' });

  const addPengurus = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    updateAppData((prev) => ({
      ...prev,
      pengurus: [
        ...prev.pengurus,
        {
          id: Date.now(),
          name: form.name.trim(),
          role: form.role.trim(),
          phone: form.phone.trim(),
          photo: form.photo.trim() || makePlaceholderImage(form.role || form.name, '638BAA'),
        },
      ],
    }));
    setForm({ name: '', role: '', phone: '', photo: '' });
    notify('Pengurus RT ditambahkan');
  };

  return (
    <ModuleShell title="Struktur Pengurus" subtitle="RT 01 / RW 02 Desa Mijen" onBack={onBack}>
      {isAdmin && (
        <form onSubmit={addPengurus} className="soft-pill rounded-2xl p-3 space-y-2">
          <p className="text-[11px] font-extrabold">Admin: Tambah / Ganti Pengurus</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Nama"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
            />
            <input
              required
              placeholder="Jabatan"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="No. WA"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
            />
            <input
              placeholder="URL Foto (opsional)"
              value={form.photo}
              onChange={(e) => setForm({ ...form, photo: e.target.value })}
              className="soft-pill rounded-xl px-3 py-1.5 text-xs outline-none"
            />
          </div>
          <button type="submit" className="w-full soft-card-blue text-white py-2 rounded-full text-xs font-bold">
            + Simpan Pengurus
          </button>
        </form>
      )}

      <div className="space-y-2.5">
        {appData.pengurus.map((p) => (
          <div key={p.id} className="soft-pill rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={p.photo || makePlaceholderImage(p.name)}
                alt={p.name}
                className="w-11 h-11 rounded-full object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">{p.name}</p>
                <p className="text-[10px] font-semibold text-[#638BAA]">{p.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={`https://wa.me/${toWaPhone(p.phone)}`}
                target="_blank"
                rel="noreferrer"
                className="soft-btn px-3 py-1.5 rounded-full text-[11px] font-bold text-[#4F8A7B] flex items-center gap-1"
              >
                <Phone className="w-3 h-3" /> WA
              </a>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    updateAppData((prev) => ({
                      ...prev,
                      pengurus: prev.pengurus.filter((x) => x.id !== p.id),
                    }));
                    notify('Pengurus dihapus');
                  }}
                  className="w-7 h-7 rounded-full bg-[#FCE7E7] text-[#C85C5C] flex items-center justify-center"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}

// ==========================================
// 11. PANIC BUTTON
// ==========================================
function PanicModule({ appData, updateAppData, isAdmin, notify, onBack }) {
  const [selectedType, setSelectedType] = useState('Kebakaran');
  const types = ['Kebakaran', 'Pencurian', 'Keributan', 'Bencana'];

  const triggerPanic = (contact) => {
    const log = {
      id: Date.now(),
      type: selectedType,
      target: contact.label,
      time: new Date().toLocaleTimeString('id-ID'),
    };
    updateAppData((prev) => ({ ...prev, panicLogs: [log, ...(prev.panicLogs || [])] }));
    notify(`Peringatan ${selectedType} -> ${contact.label}`);
    const phone = toWaPhone(contact.phone);
    if (phone.length >= 8) {
      const msg = `DARURAT *${selectedType}* di Jl. Senggreng, RT 01/RW 02 Desa Mijen, Kebonagung, Demak. Mohon bantuan segera!`;
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  return (
    <ModuleShell title="Panic Button" subtitle="Darurat RT 01 / RW 02 Mijen" onBack={onBack}>
      <div className="grid grid-cols-2 gap-2">
        {types.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSelectedType(t)}
            className={`py-2 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
              selectedType === t ? 'bg-[#C85C5C] text-white' : 'soft-btn text-[#4A403A]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> {t}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {appData.emergencyContacts.map((c) => (
          <div key={c.id} className="soft-pill rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0 flex-1">
              <p className="font-extrabold truncate">{c.label}</p>
              {isAdmin ? (
                <input
                  value={c.phone}
                  onChange={(e) =>
                    updateAppData((prev) => ({
                      ...prev,
                      emergencyContacts: prev.emergencyContacts.map((x) =>
                        x.id === c.id ? { ...x, phone: e.target.value } : x
                      ),
                    }))
                  }
                  className="soft-pill rounded-lg px-2 py-0.5 text-[11px] mt-1 w-full outline-none"
                />
              ) : (
                <p className="text-[10px] text-[#7D6E67]">{c.phone}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => triggerPanic(c)}
              className="shrink-0 bg-[#C85C5C] text-white px-3 py-2 rounded-full text-[11px] font-extrabold"
            >
              Hubungi
            </button>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}
