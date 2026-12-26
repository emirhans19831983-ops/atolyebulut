export type WorkOrderStatus = 'Üretimde' | 'Beklemede' | 'Kalite Kontrol' | 'Tamamlandı';

export interface WorkOrder {
  id: string;
  customer: string;
  project: string;
  station: string;
  quantity: number;
  unit: string;
  dueDate: string;
  progress: number;
  status: WorkOrderStatus;
}

export type StockStatus = 'Yeterli' | 'Kritik Seviye' | 'Sipariş Verildi';

export interface InventoryItem {
  sku: string;
  name: string;
  category: string;
  stock: number;
  minThreshold: number;
  unit: string;
  supplier: string;
  status: StockStatus;
}

export type LedgerStatus = 'Tahsil Edildi' | 'Vadesi Yakın' | 'Çek Portföyde' | 'Gecikmiş';

export interface LedgerEntry {
  docNo: string;
  accountName: string;
  type: 'Satış Faturası' | 'Müşteri Çeki' | 'Tedarikçi Ödemesi';
  dueDate: string;
  amount: number;
  direction: 'Alacak' | 'Borç';
  status: LedgerStatus;
}

export type MachineStatus = 'Çalışıyor' | 'Hazırlık' | 'Bakım Planlı';

export interface MachineStation {
  code: string;
  name: string;
  operator: string;
  activeOrder: string;
  utilization: number;
  shiftHours: string;
  status: MachineStatus;
}

export const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: 'IS-26041',
    customer: 'Kuzey Otomasyon Ltd.',
    project: 'Alüminyum Servo Gövde Rev.4',
    station: '5 Eksen CNC',
    quantity: 48,
    unit: 'Adet',
    dueDate: '29 Ara',
    progress: 75,
    status: 'Üretimde',
  },
  {
    id: 'IS-26042',
    customer: 'Marmara Mimari Tasarım',
    project: 'Masif Meşe Resepsiyon Bankosu',
    station: 'Ahşap İşleme',
    quantity: 2,
    unit: 'Takım',
    dueDate: '30 Ara',
    progress: 90,
    status: 'Kalite Kontrol',
  },
  {
    id: 'IS-26043',
    customer: 'Ege Medikal Cihazlar',
    project: 'Paslanmaz Sensör Muhafaza',
    station: 'Lazer Kesim',
    quantity: 120,
    unit: 'Adet',
    dueDate: '02 Oca',
    progress: 20,
    status: 'Beklemede',
  },
  {
    id: 'IS-26044',
    customer: 'Delta Robotics A.Ş.',
    project: 'SLA Prototip Kavrayıcı Seti',
    station: 'Prototip Lab',
    quantity: 16,
    unit: 'Set',
    dueDate: '27 Ara',
    progress: 100,
    status: 'Tamamlandı',
  },
  {
    id: 'IS-26045',
    customer: 'Bosphorus Aydınlatma',
    project: 'Eloksallı Sarkıt Profil',
    station: 'Yüzey İşlem',
    quantity: 85,
    unit: 'Metre',
    dueDate: '04 Oca',
    progress: 55,
    status: 'Üretimde',
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    sku: 'HM-6061',
    name: '6061-T6 Alüminyum Blok 40mm',
    category: 'Metal Hammadde',
    stock: 42,
    minThreshold: 25,
    unit: 'Plaka',
    supplier: 'Seydişehir Metal',
    status: 'Yeterli',
  },
  {
    sku: 'HM-304P',
    name: '304 Paslanmaz Çelik Sac 3mm',
    category: 'Sac & Levha',
    stock: 8,
    minThreshold: 15,
    unit: 'Levha',
    supplier: 'Gebze Çelik',
    status: 'Kritik Seviye',
  },
  {
    sku: 'AH-MESE',
    name: 'Fırınlanmış Masif Meşe 45mm',
    category: 'Ahşap Kereste',
    stock: 19,
    minThreshold: 12,
    unit: 'm³',
    supplier: 'Düzce Orman Ürünleri',
    status: 'Yeterli',
  },
  {
    sku: 'PR-RECN',
    name: 'Mühendislik Grisi Fotopolimer Reçine',
    category: 'Sarf Malzeme',
    stock: 4,
    minThreshold: 6,
    unit: 'Litre',
    supplier: 'TeknoKatman',
    status: 'Sipariş Verildi',
  },
  {
    sku: 'BG-M8IN',
    name: 'M8x30 Paslanmaz İmbus Cıvata',
    category: 'Bağlantı Elemanı',
    stock: 1450,
    minThreshold: 500,
    unit: 'Adet',
    supplier: 'İkitelli Hırdavat',
    status: 'Yeterli',
  },
];

export const INITIAL_LEDGER: LedgerEntry[] = [
  {
    docNo: 'FAT-2026-0812',
    accountName: 'Kuzey Otomasyon Ltd.',
    type: 'Satış Faturası',
    dueDate: '30 Ara',
    amount: 148500,
    direction: 'Alacak',
    status: 'Vadesi Yakın',
  },
  {
    docNo: 'CEK-449102',
    accountName: 'Delta Robotics A.Ş.',
    type: 'Müşteri Çeki',
    dueDate: '15 Oca',
    amount: 92000,
    direction: 'Alacak',
    status: 'Çek Portföyde',
  },
  {
    docNo: 'FAT-2026-0794',
    accountName: 'Marmara Mimari Tasarım',
    type: 'Satış Faturası',
    dueDate: '26 Ara',
    amount: 215000,
    direction: 'Alacak',
    status: 'Tahsil Edildi',
  },
  {
    docNo: 'TED-2026-0318',
    accountName: 'Seydişehir Metal A.Ş.',
    type: 'Tedarikçi Ödemesi',
    dueDate: '04 Oca',
    amount: 64200,
    direction: 'Borç',
    status: 'Vadesi Yakın',
  },
  {
    docNo: 'FAT-2026-0761',
    accountName: 'Anadolu Tarım Makina',
    type: 'Satış Faturası',
    dueDate: '20 Ara',
    amount: 38400,
    direction: 'Alacak',
    status: 'Gecikmiş',
  },
];

export const INITIAL_MACHINES: MachineStation[] = [
  {
    code: 'TZ-01',
    name: 'Haas VF-2 5 Eksen CNC',
    operator: 'Murat Demirci',
    activeOrder: 'IS-26041',
    utilization: 88,
    shiftHours: '14.2 / 16 sa',
    status: 'Çalışıyor',
  },
  {
    code: 'TZ-02',
    name: 'Homag Venture CNC Router',
    operator: 'Selim Aksoy',
    activeOrder: 'IS-26042',
    utilization: 76,
    shiftHours: '12.1 / 16 sa',
    status: 'Çalışıyor',
  },
  {
    code: 'TZ-03',
    name: 'TruLaser 3030 Fiber Kesim',
    operator: 'Emre Kılıç',
    activeOrder: 'IS-26043',
    utilization: 42,
    shiftHours: '6.7 / 16 sa',
    status: 'Hazırlık',
  },
  {
    code: 'TZ-04',
    name: 'Formlabs Form 4L Prototip',
    operator: 'Zeynep Karahan',
    activeOrder: '—',
    utilization: 18,
    shiftHours: '2.8 / 16 sa',
    status: 'Bakım Planlı',
  },
];

export interface PricingTier {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  annualPrice: number;
  isFreeForever?: boolean;
  highlighted?: boolean;
  ctaLabel: string;
  actionMode?: 'demo' | 'register';
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'kesif-demo',
    name: 'Keşif & Demo Paketi',
    audience: 'Sistemi giriş yapmadan örnek verilerle test etmek isteyenler için',
    monthlyPrice: 0,
    annualPrice: 0,
    isFreeForever: true,
    ctaLabel: 'Canlı Demoyu Başlat',
    actionMode: 'demo',
    features: [
      'Giriş yapmadan örnek verilerle tam erişim',
      'Teklif oluşturma ve stok simülasyonu',
      'JSON Yedek Al / Yükle desteği',
    ],
  },
  {
    id: 'atolye-pro',
    name: 'Atölye Pro Paketi',
    audience: 'Üretim, stok ve tahsilatını tek bulut panelinde büyüten atölyeler için',
    monthlyPrice: 2490,
    annualPrice: 1992,
    highlighted: true,
    ctaLabel: '14 Gün Ücretsiz Dene',
    actionMode: 'register',
    features: [
      'Sınırsız Teklif ve İş Emri dönüştürme',
      'Tam kapsamlı Cari, Tahsilat ve Çek/Senet takibi',
      'Kritik hammadde stok uyarıları ve tedarikçi ödemeleri',
      'İzole bulut veritabanı ve otomatik yedekleme',
    ],
  },
  {
    id: 'kurumsal-uretim',
    name: 'Kurumsal Üretim Paketi',
    audience: 'Birden fazla şubesi veya özel veri izolasyonu gerektiren tesisler için',
    monthlyPrice: 5490,
    annualPrice: 4392,
    ctaLabel: 'Teklif Alın',
    features: [
      'Çoklu şube ve sınırsız kullanıcı yetkilendirme',
      'Özel kiracı (Dedicated Tenant) bulut izolasyonu',
      'Öncelikli 7/24 teknik destek ve veri aktarım hizmeti',
    ],
  },
];
