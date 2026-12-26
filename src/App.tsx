import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  DatabaseBackup,
  FileCheck2,
  Lock,
  MailCheck,
  Menu,
  PackagePlus,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { CloudPanelPreview } from './components/CloudPanelPreview';
import { EmbeddedPanelView, type PanelLaunchMode } from './components/EmbeddedPanelView';
import { HeroDashboardMockup } from './components/HeroDashboardMockup';
import { PRICING_TIERS } from './data/workshopData';

type BillingCycle = 'monthly' | 'annual';
type LegalDocType = 'kvkk' | 'privacy' | 'terms' | 'cookies' | null;

// WhatsApp iletişim numarasını buradan kolayca güncelleyebilirsiniz (ülke kodu ile bitişik)
const WHATSAPP_PHONE = '905XXXXXXXXX';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_PHONE}?text=Merhaba,%20AtölyeBulut%20hakkında%20bilgi%20almak%20istiyorum.`;

interface QuoteFormState {
  fullName: string;
  companyName: string;
  phone: string;
  userCount: '1-5' | '6-20' | '20+';
  notes: string;
}

const INITIAL_QUOTE: QuoteFormState = {
  fullName: '',
  companyName: '',
  phone: '',
  userCount: '6-20',
  notes: '',
};

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Canlı demo modunda yaptığım işlemler gerçek hesabımı etkiler mi?',
    answer: 'Hayır, örnek verilerle izole çalışır, bulut hesabınıza dokunmaz.',
  },
  {
    question: 'Verilerim diğer firmalarla karışır mı?',
    answer: 'Hayır, çoklu kiracı mimarisiyle her işletmenin verisi tamamen izole tutulur.',
  },
  {
    question: 'Verilerimi bilgisayarıma yedekleyebilir miyim?',
    answer:
      'Evet, panel içindeki JSON Yedek Al / Yükle özelliği ile tüm verilerinizi dilediğiniz an indirebilirsiniz.',
  },
];

interface SignupFormState {
  fullName: string;
  workshopName: string;
  email: string;
  phone: string;
  selectedPlan: string;
}

const INITIAL_SIGNUP: SignupFormState = {
  fullName: '',
  workshopName: '',
  email: '',
  phone: '',
  selectedPlan: 'Atölye Pro Paketi',
};

export default function App() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [signupState, setSignupState] = useState<SignupFormState>(INITIAL_SIGNUP);
  const [signupErrors, setSignupErrors] = useState<Partial<Record<keyof SignupFormState, string>>>(
    {}
  );
  const [submittedAccount, setSubmittedAccount] = useState<SignupFormState | null>(null);
  const [legalModal, setLegalModal] = useState<LegalDocType>(null);

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteForm, setQuoteForm] = useState<QuoteFormState>(INITIAL_QUOTE);
  const [quoteErrors, setQuoteErrors] = useState<Partial<Record<keyof QuoteFormState, string>>>({});
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  const [embeddedPanelMode, setEmbeddedPanelMode] = useState<PanelLaunchMode | null>(() => {
    if (typeof window === 'undefined') return null;
    const action = new URLSearchParams(window.location.search).get('action');
    if (action === 'demo' || action === 'login' || action === 'register') {
      return action;
    }
    return null;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('action')) {
      params.delete('action');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, document.title, nextUrl);
    }
  }, []);

  const openEmbeddedPanel = (mode: PanelLaunchMode) => {
    setMobileMenuOpen(false);
    setEmbeddedPanelMode(mode);
  };

  const handleOpenQuoteModal = () => {
    setQuoteErrors({});
    setQuoteSubmitted(false);
    setQuoteModalOpen(true);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Partial<Record<keyof QuoteFormState, string>> = {};
    if (quoteForm.fullName.trim().length < 3) {
      errors.fullName = 'Lütfen adınızı ve soyadınızı girin.';
    }
    if (quoteForm.companyName.trim().length < 2) {
      errors.companyName = 'Lütfen firma adını girin.';
    }
    if (quoteForm.phone.replace(/\D/g, '').length < 10) {
      errors.phone = 'En az 10 haneli bir telefon numarası girin.';
    }
    if (Object.keys(errors).length > 0) {
      setQuoteErrors(errors);
      return;
    }
    setQuoteErrors({});
    setQuoteSubmitted(true);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Partial<Record<keyof SignupFormState, string>> = {};
    if (signupState.fullName.trim().length < 3) {
      errors.fullName = 'Lütfen adınızı ve soyadınızı girin.';
    }
    if (signupState.workshopName.trim().length < 2) {
      errors.workshopName = 'Lütfen atölye veya şirket adını girin.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupState.email.trim())) {
      errors.email = 'Geçerli bir iş e-postası girin.';
    }
    if (signupState.phone.replace(/\D/g, '').length < 10) {
      errors.phone = 'En az 10 haneli bir telefon numarası girin.';
    }

    if (Object.keys(errors).length > 0) {
      setSignupErrors(errors);
      return;
    }

    setSignupErrors({});
    setSubmittedAccount(signupState);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Left: 'A' Logo + AtölyeBulut */}
          <a
            href="#hero"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white font-display font-bold text-base shadow-xs ring-1 ring-blue-500/20 flex items-center justify-center shrink-0">
              A
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              AtölyeBulut
            </span>
          </a>

          {/* Center: Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
            aria-label="Ana menü"
          >
            <a
              href="#ozellikler"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Özellikler
            </a>
            <a
              href="#guvenlik"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Güvenlik
            </a>
            <a
              href="#nasil-calisir"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Nasıl Çalışır?
            </a>
            <a
              href="#fiyatlandirma"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Fiyatlandırma
            </a>
          </nav>

          {/* Right: Giriş Yap + Canlı Demoyu İncele */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openEmbeddedPanel('login')}
              className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => openEmbeddedPanel('demo')}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Canlı Demoyu İncele
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            className="lg:hidden p-2 text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <a
                href="#ozellikler"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-2 rounded-md hover:bg-slate-50"
              >
                Özellikler
              </a>
              <a
                href="#guvenlik"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-2 rounded-md hover:bg-slate-50"
              >
                Güvenlik
              </a>
              <a
                href="#nasil-calisir"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-2 rounded-md hover:bg-slate-50"
              >
                Nasıl Çalışır?
              </a>
              <a
                href="#fiyatlandirma"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-2 rounded-md hover:bg-slate-50"
              >
                Fiyatlandırma
              </a>
            </nav>
            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => openEmbeddedPanel('login')}
                className="w-full py-2.5 px-4 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg text-center cursor-pointer"
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => openEmbeddedPanel('demo')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 rounded-lg text-center cursor-pointer"
              >
                Canlı Demoyu İncele
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="hero" className="bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Copy & CTAs */}
              <div className="lg:col-span-6 space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200">
                    Bulut Güvenlik
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200">
                    İzole
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200">
                    Firma Demo Modu
                  </span>
                </div>

                <h1 className="font-display font-bold tracking-tight text-slate-900 text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] [text-wrap:balance]">
                  Üretimden Tahsilata Tüm Atölyeniz Tek Bulutta.
                </h1>

                <p className="text-base lg:text-[17px] leading-relaxed text-slate-600 max-w-xl">
                  Tekliflerinizi tek tıkla iş emrine dönüştürün, hammadde stoklarınızı ve
                  cari/çek dengenizi KVKK uyumlu izole bulut altyapısıyla her yerden yönetin.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openEmbeddedPanel('register')}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    Ücretsiz Hesap Oluştur
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEmbeddedPanel('demo')}
                    className="inline-flex items-center justify-center px-5 py-3.5 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 rounded-lg transition-colors text-center cursor-pointer"
                  >
                    Giriş Yapmadan Canlı Demoyu İncele (Örnek Verilerle Açılır)
                  </button>
                </div>

                <div className="pt-4 border-t border-slate-200 grid grid-cols-3 gap-4 text-xs text-slate-600">
                  <div>
                    <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      14 Gün
                    </div>
                    <div className="mt-0.5">Ücretsiz tam erişim</div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-emerald-600 tabular-nums">
                      Tek Tık
                    </div>
                    <div className="mt-0.5">Tekliften iş emrine</div>
                  </div>
                  <div>
                    <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      %100 İzole
                    </div>
                    <div className="mt-0.5">KVKK bulut veritabanı</div>
                  </div>
                </div>
              </div>

              {/* Right Dashboard Mockup */}
              <div className="lg:col-span-6">
                <HeroDashboardMockup onInspectDemo={() => openEmbeddedPanel('demo')} />
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Live Demo Section */}
        <section id="canli-demo" className="py-16 lg:py-24 border-b border-slate-200 bg-slate-50">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <div className="mb-2.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200">
                    Firma Demo Modu
                  </span>
                </div>
                <h2 className="font-display font-bold tracking-tight text-slate-900 text-2xl lg:text-4xl [text-wrap:balance]">
                  AtölyeBulut yönetim panelini şimdi canlı test edin.
                </h2>
              </div>
              <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                İş Emirleri, Stok &amp; Hammadde, Cari &amp; Çek Takibi ve Tezgâh Kapasitesi
                modülleri arasında geçiş yapabilir, yeni iş emri açabilirsiniz.
              </p>
            </div>

            <CloudPanelPreview />
          </div>
        </section>

        {/* 1. Hızlı İşlemler ve Temel Modüller (4'lü Grid Kart Yapısı) */}
        <section id="ozellikler" className="py-16 lg:py-24 bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-blue-600 mb-2">
                Hızlı İşlemler ve Temel Modüller
              </p>
              <h2 className="font-display font-bold tracking-tight text-slate-900 text-2xl lg:text-4xl [text-wrap:balance]">
                Atölyenizin günlük operasyonunu hızlandıran dört temel yapı.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <article className="p-6 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-6">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center mb-5">
                    <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                    Teklif &amp; İş Emri Yönetimi
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Müşteri tekliflerini hazırlama ve onaylanan teklifi tek tıkla üretime/iş emrine
                    dönüştürme.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200 text-xs font-medium text-blue-600">
                  Tek tıkla üretime aktarım
                </div>
              </article>

              <article className="p-6 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-6">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-emerald-500 text-white flex items-center justify-center mb-5">
                    <Wallet className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                    Cari, Tahsilat &amp; Çek Takibi
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Müşteri tahsilatları, tedarikçi ödemeleri ve vadeli çek/senet nakit akışı
                    kontrolü.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200 text-xs font-medium text-emerald-600">
                  Anlık vade &amp; bakiye dengesi
                </div>
              </article>

              <article className="p-6 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-6">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center mb-5">
                    <PackagePlus className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                    Hammadde &amp; Stok Girişi
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Depo giriş-çıkışları, kritik stok uyarıları ve üretim maliyet takibi.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200 text-xs font-medium text-slate-700">
                  Kritik eşik ve maliyet hesabı
                </div>
              </article>

              <article className="p-6 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-6">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center mb-5">
                    <DatabaseBackup className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2.5">
                    Yerel Demo &amp; JSON Yedekleme
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Verileri tek tıkla JSON olarak yedekleme/geri yükleme ve bulut senkronizasyonu.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-200 text-xs font-medium text-blue-600">
                  Taşınabilir tam veri yedeği
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 2. Kurumsal Bulut Güvenliği ve Veri İzolasyonu (Koyu Temalı Vurgu Alanı) */}
        <section id="guvenlik" className="py-16 lg:py-24 bg-slate-900 text-white border-b border-slate-800">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-blue-300 bg-blue-950/70 border border-blue-800/80">
                    Bulut Güvenlik
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-emerald-300 bg-emerald-950/70 border border-emerald-800/80">
                    İzole
                  </span>
                </div>
                <h2 className="font-display font-bold tracking-tight text-white text-2xl lg:text-4xl [text-wrap:balance]">
                  Her işletmenin verisi kendi kiracı alanında (Tenant Isolation) izole edilir.
                </h2>
                <p className="text-sm lg:text-base text-slate-300 leading-relaxed">
                  AtölyeBulut mimarisinde hiçbir işletmenin müşteri carisi, çek bordrosu, reçete
                  maliyeti veya üretim kaydı başka bir firmayla aynı veri havuzunu paylaşmaz. Tüm
                  sorgular işletme bazlı izole erişim katmanından geçer.
                </p>
                <div className="pt-2 flex items-center gap-2 text-xs font-mono text-emerald-400">
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Tenant Isolation · Uçtan Uca Şifreli Oturum Yönetimi</span>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-6 rounded-xl bg-slate-800/60 border border-slate-700/80">
                  <UserCheck className="w-5 h-5 text-blue-400 mb-3" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-white mb-2">
                    Google ile Hızlı Giriş
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Kurumsal Google Workspace veya Gmail hesaplarınızla ekstra parola karmaşası
                    yaşamadan güvenli tek tıkla oturum açın.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-slate-800/60 border border-slate-700/80">
                  <MailCheck className="w-5 h-5 text-emerald-400 mb-3" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-white mb-2">
                    E-posta Doğrulama Zorunluluğu
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Yetkisiz hesap açılışlarını engellemek için her yeni kullanıcı ve firma kaydı
                    onaylı e-posta doğrulaması ile aktif edilir.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-slate-800/60 border border-slate-700/80">
                  <ShieldAlert className="w-5 h-5 text-amber-400 mb-3" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-white mb-2">
                    3 Hatalı Denemede Geçici Hesap Kilidi
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Kaba kuvvet parola denemelerine karşı 3 başarısız giriş sonrası hesap otomatik
                    olarak geçici korumaya alınır.
                  </p>
                </div>

                <div className="p-6 rounded-xl bg-slate-800/60 border border-slate-700/80">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 mb-3" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-white mb-2">
                    %100 KVKK Uyumlu Veri Saklama
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Tüm ticari ve kişisel kayıtlar Türkiye içi veri merkezlerinde şifreli, denetlenebilir
                    ve günlük yedekli olarak saklanır.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. 3 Adımda Dijitalleşin Bölümü */}
        <section id="nasil-calisir" className="py-16 lg:py-24 bg-white border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-blue-600 mb-2">Nasıl Çalışır?</p>
              <h2 className="font-display font-bold tracking-tight text-slate-900 text-2xl lg:text-4xl [text-wrap:balance]">
                3 Adımda Dijitalleşin
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-7 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-sm font-semibold text-blue-600">Adım 1</span>
                    <MailCheck className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                    Hesap &amp; Doğrulama
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Firma kaydınızı oluşturun ve e-postanızı doğrulayın.
                  </p>
                </div>
              </div>

              <div className="p-7 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-sm font-semibold text-blue-600">Adım 2</span>
                    <DatabaseBackup className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                    Cari &amp; Stok Aktarımı
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Cari ve hammadde stoklarınızı girin (veya JSON yedeğinizi yükleyin).
                  </p>
                </div>
              </div>

              <div className="p-7 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-sm font-semibold text-emerald-600">Adım 3</span>
                    <FileCheck2 className="w-5 h-5 text-emerald-500" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                    Üretim &amp; Nakit Akışı
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Teklif oluşturun, üretimi ve nakit akışını anlık takip edin.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Fiyatlandırma Paketleri Bölümü */}
        <section id="fiyatlandirma" className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-blue-600 mb-2">Fiyatlandırma Paketleri</p>
                <h2 className="font-display font-bold tracking-tight text-slate-900 text-2xl lg:text-4xl [text-wrap:balance]">
                  Atölyenizin ölçeğine uygun şeffaf bulut paketleri.
                </h2>
              </div>

              {/* Aylık / Yıllık (%20 indirimli) Geçiş Anahtarı */}
              <div className="flex items-center gap-3 self-start md:self-auto">
                <span
                  className={`text-xs font-medium ${
                    billingCycle === 'monthly' ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  Aylık
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={billingCycle === 'annual'}
                  aria-label="Aylık ve yıllık fiyatlandırma arasında geçiş yap"
                  onClick={() =>
                    setBillingCycle((prev) => (prev === 'annual' ? 'monthly' : 'annual'))
                  }
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    billingCycle === 'annual' ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                      billingCycle === 'annual' ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
                <span
                  className={`text-xs font-medium whitespace-nowrap ${
                    billingCycle === 'annual' ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  Yıllık <span className="text-emerald-600 font-semibold">(%20 indirimli)</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {PRICING_TIERS.map((tier) => {
                const price =
                  billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
                return (
                  <div
                    key={tier.id}
                    className={`rounded-xl p-7 flex flex-col justify-between gap-8 border ${
                      tier.highlighted
                        ? 'border-blue-600 bg-white shadow-md ring-1 ring-blue-600/20'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {tier.name}
                        </h3>
                        {tier.highlighted && (
                          <span className="text-xs font-semibold text-emerald-600 whitespace-nowrap">
                            En Popüler
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600 mb-6 min-h-[40px]">{tier.audience}</p>

                      <div className="pb-6 mb-6 border-b border-slate-200">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-display text-3xl font-bold tabular-nums text-slate-900">
                            {price.toLocaleString('tr-TR')} ₺
                          </span>
                          <span className="text-xs text-slate-500">
                            {tier.isFreeForever ? '/ Süresiz' : '/ ay + KDV'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {tier.isFreeForever
                            ? 'Kredi kartı veya firma kaydı gerektirmez'
                            : billingCycle === 'annual'
                              ? 'Yıllık peşin ödemede %20 indirimli birim fiyat'
                              : 'Aylık taahhütsüz faturalandırma'}
                        </p>
                      </div>

                      <ul className="space-y-3.5 text-sm">
                        {tier.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5 text-slate-700">
                            <Check
                              className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {tier.actionMode ? (
                      <button
                        type="button"
                        onClick={() => openEmbeddedPanel(tier.actionMode!)}
                        className={`w-full py-2.5 px-4 text-sm font-semibold text-center rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          tier.highlighted
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {tier.ctaLabel}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleOpenQuoteModal}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-center rounded-lg transition-colors whitespace-nowrap cursor-pointer bg-slate-900 hover:bg-slate-800 text-white"
                      >
                        {tier.ctaLabel}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Free Account Creation Section */}
        <section id="ucretsiz-hesap" className="py-16 lg:py-24 bg-white">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs font-semibold text-blue-600">14 Gün Ücretsiz Deneme</p>
                <h2 className="font-display font-bold tracking-tight text-slate-900 text-2xl lg:text-4xl [text-wrap:balance]">
                  Ücretsiz AtölyeBulut hesabınızı hemen oluşturun.
                </h2>
                <p className="text-sm lg:text-base text-slate-600 leading-relaxed">
                  Kredi kartı bilgisi girmeden kendi izole bulut panelinizi açın. Ekibinizle 14 gün
                  boyunca tüm üretim, stok ve cari modüllerini sınırsız deneyin.
                </p>

                <ul className="space-y-3 pt-2 text-sm text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                    Kurulum ve Excel veri aktarımı desteği dahil
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                    KVKK uyumlu izole veritabanı anında açılır
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true" />
                    Tek tıkla canlı destek ve online eğitim seansı
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 lg:p-8">
                {submittedAccount ? (
                  <div className="py-8 text-center max-w-md mx-auto">
                    <CheckCircle2
                      className="w-10 h-10 text-emerald-500 mx-auto mb-4"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
                      Bulut çalışma alanınız hazırlandı
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      Sayın <span className="font-semibold text-slate-900">{submittedAccount.fullName}</span>,{' '}
                      <span className="font-semibold text-slate-900">{submittedAccount.workshopName}</span>{' '}
                      için <span className="font-semibold text-slate-900">{submittedAccount.selectedPlan}</span>{' '}
                      deneme hesabı oluşturuldu. Aktivasyon bağlantısı{' '}
                      <span className="font-mono text-xs text-slate-900">{submittedAccount.email}</span>{' '}
                      adresinize gönderildi.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedAccount(null);
                        setSignupState(INITIAL_SIGNUP);
                      }}
                      className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Yeni Hesap Formuna Dön
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="signupName"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Ad Soyad
                        </label>
                        <input
                          id="signupName"
                          type="text"
                          value={signupState.fullName}
                          onChange={(e) =>
                            setSignupState((prev) => ({ ...prev, fullName: e.target.value }))
                          }
                          placeholder="Örn. Ahmet Kaya"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                        />
                        {signupErrors.fullName && (
                          <p className="mt-1 text-xs text-red-700">{signupErrors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="signupWorkshop"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Atölye / Şirket Adı
                        </label>
                        <input
                          id="signupWorkshop"
                          type="text"
                          value={signupState.workshopName}
                          onChange={(e) =>
                            setSignupState((prev) => ({ ...prev, workshopName: e.target.value }))
                          }
                          placeholder="Örn. Kaya Metal Sanayi"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                        />
                        {signupErrors.workshopName && (
                          <p className="mt-1 text-xs text-red-700">{signupErrors.workshopName}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="signupEmail"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          İş E-postası
                        </label>
                        <input
                          id="signupEmail"
                          type="email"
                          value={signupState.email}
                          onChange={(e) =>
                            setSignupState((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="ad@firmaniz.com"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                        />
                        {signupErrors.email && (
                          <p className="mt-1 text-xs text-red-700">{signupErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="signupPhone"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Telefon Numarası
                        </label>
                        <input
                          id="signupPhone"
                          type="tel"
                          value={signupState.phone}
                          onChange={(e) =>
                            setSignupState((prev) => ({ ...prev, phone: e.target.value }))
                          }
                          placeholder="0532 000 00 00"
                          className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                        />
                        {signupErrors.phone && (
                          <p className="mt-1 text-xs text-red-700">{signupErrors.phone}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signupPlan"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Seçilen Deneme Paketi
                      </label>
                      <select
                        id="signupPlan"
                        value={signupState.selectedPlan}
                        onChange={(e) =>
                          setSignupState((prev) => ({ ...prev, selectedPlan: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                      >
                        {PRICING_TIERS.map((tier) => (
                          <option key={tier.id} value={tier.name}>
                            {tier.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-xs text-slate-500">
                        Kredi kartı gerekmez · 14 gün ücretsiz deneme.
                      </p>
                      <button
                        type="submit"
                        className="px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Ücretsiz Hesap Oluştur
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
        {/* Sıkça Sorulan Sorular (SSS) Akordeon Menüsü */}
        <section id="sss" className="py-16 lg:py-24 bg-slate-50 border-t border-slate-200">
          <div className="max-w-[900px] mx-auto px-4 sm:px-6">
            <div className="mb-10">
              <p className="text-xs font-semibold text-blue-600 mb-2">Merak Edilenler</p>
              <h2 className="font-display font-bold tracking-tight text-slate-900 text-2xl lg:text-4xl [text-wrap:balance]">
                Sıkça Sorulan Sorular (SSS)
              </h2>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={item.question}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <span className="font-display text-base font-semibold text-slate-900">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-blue-600' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Alt Çağrı Alanı (CTA Banner) */}
        <section className="py-16 lg:py-20 bg-slate-900 text-white border-t border-slate-800">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display font-bold tracking-tight text-white text-2xl lg:text-4xl [text-wrap:balance]">
                Atölyenizi bugün buluta taşıyın
              </h2>
              <p className="text-sm lg:text-base text-slate-300 mt-3 leading-relaxed">
                Teklif, iş emri, hammadde stoğu ve cari/çek dengenizi KVKK uyumlu izole bulut
                altyapısıyla dakikalar içinde yönetmeye başlayın.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openEmbeddedPanel('register')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hemen Başla
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openEmbeddedPanel('demo')}
                className="inline-flex items-center px-5 py-3.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Canlı Demoyu İncele
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Kurumsal Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-md bg-blue-600 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              A
            </span>
            <div>
              <div className="font-display text-sm font-bold text-white">AtölyeBulut</div>
              <div className="text-xs text-slate-400">
                Üretim, Ticaret ve Cari Takip Sistemi ·{' '}
                <button
                  type="button"
                  onClick={handleOpenQuoteModal}
                  className="text-slate-300 hover:text-white underline underline-offset-2 cursor-pointer"
                >
                  merhaba@atolyebulut.com
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <button
              type="button"
              onClick={handleOpenQuoteModal}
              className="hover:text-white transition-colors cursor-pointer"
            >
              İletişim &amp; Teklif
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('kvkk')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              KVKK Aydınlatma Metni
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Gizlilik Politikası
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Kullanım Koşulları
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('cookies')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Çerezler
            </button>
          </div>

          <div className="text-xs text-slate-500">
            © {new Date().getFullYear()} AtölyeBulut. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>

      {/* Legal Info Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <h3 id="legal-modal-title" className="font-display text-lg font-bold text-slate-900">
                {legalModal === 'kvkk'
                  ? 'KVKK Aydınlatma Metni'
                  : legalModal === 'privacy'
                    ? 'Gizlilik Politikası'
                    : legalModal === 'terms'
                      ? 'Kullanım Koşulları'
                      : 'Çerez Politikası'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Kapat"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="py-4 text-sm text-slate-600 space-y-3 leading-relaxed">
              {legalModal === 'kvkk' && (
                <>
                  <p>
                    6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca, AtölyeBulut hesabınız
                    kapsamında işlenen tüm cari, çek, stok ve üretim verileri Türkiye içi
                    sunucularda izole kiracı (Tenant Isolation) yapısıyla korunur.
                  </p>
                  <p>
                    Verileriniz hiçbir üçüncü tarafla paylaşılmaz ve şifreli günlük yedekleme
                    politikasına tabidir.
                  </p>
                </>
              )}
              {legalModal === 'privacy' && (
                <>
                  <p>
                    AtölyeBulut, firma ve kullanıcı bilgilerinizi yalnızca hizmet sunumu, e-posta
                    doğrulaması ve hesap güvenliği (3 hatalı denemede geçici hesap kilidi dahil)
                    amacıyla işler.
                  </p>
                  <p>
                    Müşteri listeleriniz, teknik reçeteleriniz ve cari hareketleriniz diğer
                    işletmelere kesinlikle kapalıdır.
                  </p>
                </>
              )}
              {legalModal === 'terms' && (
                <>
                  <p>
                    AtölyeBulut abonelikleri 14 günlük ücretsiz deneme sonrasında seçilen paket
                    limitleriyle aylık veya yıllık olarak faturalandırılır.
                  </p>
                  <p>
                    Deneme süresi boyunca oluşturduğunuz tüm teklif, iş emri ve cari kayıtlarını
                    dilediğiniz zaman JSON olarak yedekleyebilir veya aboneliğe aktarabilirsiniz.
                  </p>
                </>
              )}
              {legalModal === 'cookies' && (
                <>
                  <p>
                    AtölyeBulut web sitesi ve paneli, oturum güvenliği, dil tercihi ve canlı demo
                    oturum durumunu korumak amacıyla yalnızca zorunlu teknik çerezleri kullanır.
                  </p>
                  <p>
                    Üçüncü taraf reklam veya izleme çerezi kullanılmaz.
                  </p>
                </>
              )}
            </div>
            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Kurumsal Teklif Alın Modal Penceresi */}
      {quoteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 id="quote-modal-title" className="font-display text-lg font-bold text-slate-900">
                  Kurumsal Üretim Paketi Teklif Talebi
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Özel kiracı izolasyonu ve çoklu şube kurulumu için size özel teklif hazırlayalım.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                aria-label="Kapat"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {quoteSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-900 leading-relaxed max-w-sm mx-auto">
                  Talebiniz alındı, kurumsal ekibimiz en kısa sürede sizinle iletişime geçecektir.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuoteModalOpen(false);
                    setQuoteForm(INITIAL_QUOTE);
                    setQuoteSubmitted(false);
                  }}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  Kapat
                </button>
              </div>
            ) : (
              <form
                method="POST"
                onSubmit={handleQuoteSubmit}
                noValidate
                className="pt-5 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quoteFullName"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Ad Soyad
                    </label>
                    <input
                      id="quoteFullName"
                      name="fullName"
                      type="text"
                      required
                      value={quoteForm.fullName}
                      onChange={(e) =>
                        setQuoteForm((prev) => ({ ...prev, fullName: e.target.value }))
                      }
                      placeholder="Örn. Kemal Aydın"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                    />
                    {quoteErrors.fullName && (
                      <p className="mt-1 text-xs text-red-700">{quoteErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quoteCompany"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Firma Adı
                    </label>
                    <input
                      id="quoteCompany"
                      name="companyName"
                      type="text"
                      required
                      value={quoteForm.companyName}
                      onChange={(e) =>
                        setQuoteForm((prev) => ({ ...prev, companyName: e.target.value }))
                      }
                      placeholder="Örn. Aydın Makina A.Ş."
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                    />
                    {quoteErrors.companyName && (
                      <p className="mt-1 text-xs text-red-700">{quoteErrors.companyName}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quotePhone"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Telefon Numarası
                    </label>
                    <input
                      id="quotePhone"
                      name="phone"
                      type="tel"
                      required
                      value={quoteForm.phone}
                      onChange={(e) =>
                        setQuoteForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="0532 000 00 00"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                    />
                    {quoteErrors.phone && (
                      <p className="mt-1 text-xs text-red-700">{quoteErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quoteUsers"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Çalışan / Kullanıcı Sayısı
                    </label>
                    <select
                      id="quoteUsers"
                      name="userCount"
                      value={quoteForm.userCount}
                      onChange={(e) =>
                        setQuoteForm((prev) => ({
                          ...prev,
                          userCount: e.target.value as QuoteFormState['userCount'],
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                    >
                      <option value="1-5">1-5</option>
                      <option value="6-20">6-20</option>
                      <option value="20+">20+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quoteNotes"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Kısa Not
                  </label>
                  <textarea
                    id="quoteNotes"
                    name="notes"
                    rows={3}
                    value={quoteForm.notes}
                    onChange={(e) =>
                      setQuoteForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Şube sayısı, özel entegrasyon veya veri aktarımı ihtiyaçlarınız..."
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setQuoteModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                  >
                    Gönder
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Sabit WhatsApp Hızlı Destek Butonu */}
      <div className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5">
        <span
          role="tooltip"
          className="pointer-events-none px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 border border-slate-700 rounded-lg shadow-md whitespace-nowrap opacity-0 translate-x-1 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 group-focus-within:opacity-100 group-focus-within:translate-x-0"
        >
          Canlı Destek / Soru Sorun
        </span>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Canlı Destek / Soru Sorun"
          className="w-13 h-13 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6 fill-current"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.12c-.24.68-1.41 1.3-1.95 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.93-4.3-5.08-4.5-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.45.54-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.73.82 2.02.97.3.15.49.22.56.34.08.12.08.7-.16 1.38z" />
          </svg>
        </a>
      </div>
      {/* Uygulama İçi Gerçek AtölyeBulut Paneli */}
      {embeddedPanelMode && (
        <EmbeddedPanelView
          mode={embeddedPanelMode}
          onModeChange={setEmbeddedPanelMode}
          onClose={() => setEmbeddedPanelMode(null)}
        />
      )}
    </div>
  );
}
