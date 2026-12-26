import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Plus,
  RotateCcw,
  ClipboardList,
  Package,
  Cpu,
  Wrench,
  Wallet,
  Download,
  Upload,
  X,
} from 'lucide-react';
import {
  INITIAL_INVENTORY,
  INITIAL_LEDGER,
  INITIAL_MACHINES,
  INITIAL_WORK_ORDERS,
  type WorkOrder,
  type WorkOrderStatus,
  type StockStatus,
  type MachineStatus,
  type LedgerStatus,
} from '../data/workshopData';

type PanelModule = 'orders' | 'inventory' | 'ledger' | 'machines';

const STATUS_SEQUENCE: WorkOrderStatus[] = [
  'Beklemede',
  'Üretimde',
  'Kalite Kontrol',
  'Tamamlandı',
];

function WorkOrderStatusLabel({ status }: { status: WorkOrderStatus }) {
  if (status === 'Tamamlandı') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
        Tamamlandı
      </span>
    );
  }
  if (status === 'Üretimde') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 whitespace-nowrap">
        <Cpu className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Üretimde
      </span>
    );
  }
  if (status === 'Kalite Kontrol') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Kalite Kontrol
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Beklemede
    </span>
  );
}

function StockStatusLabel({ status }: { status: StockStatus }) {
  if (status === 'Kritik Seviye') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Kritik Seviye
      </span>
    );
  }
  if (status === 'Sipariş Verildi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Sipariş Verildi
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
      Yeterli
    </span>
  );
}

function LedgerStatusLabel({ status }: { status: LedgerStatus }) {
  if (status === 'Tahsil Edildi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
        Tahsil Edildi
      </span>
    );
  }
  if (status === 'Gecikmiş') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Gecikmiş
      </span>
    );
  }
  if (status === 'Çek Portföyde') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 whitespace-nowrap">
        <Wallet className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Çek Portföyde
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Vadesi Yakın
    </span>
  );
}

function MachineStatusLabel({ status }: { status: MachineStatus }) {
  if (status === 'Çalışıyor') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
        Çalışıyor
      </span>
    );
  }
  if (status === 'Bakım Planlı') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Bakım Planlı
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Hazırlık
    </span>
  );
}

const LANDING_DEMO_STORAGE_KEY = 'atolye_landing_demo_preview_v1';

function readStoredLandingDemo(): { workOrders?: WorkOrder[]; ledgerEntries?: typeof INITIAL_LEDGER } {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LANDING_DEMO_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function CloudPanelPreview() {
  const [activeModule, setActiveModule] = useState<PanelModule>('orders');
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(() => {
    const stored = readStoredLandingDemo();
    return Array.isArray(stored.workOrders) && stored.workOrders.length > 0
      ? stored.workOrders
      : INITIAL_WORK_ORDERS;
  });
  const [ledgerEntries, setLedgerEntries] = useState(() => {
    const stored = readStoredLandingDemo();
    return Array.isArray(stored.ledgerEntries) && stored.ledgerEntries.length > 0
      ? stored.ledgerEntries
      : INITIAL_LEDGER;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Tümü' | WorkOrderStatus>('Tümü');
  const [isAddingOrder, setIsAddingOrder] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        LANDING_DEMO_STORAGE_KEY,
        JSON.stringify({ workOrders, ledgerEntries })
      );
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [workOrders, ledgerEntries]);

  const [newCustomer, setNewCustomer] = useState('');
  const [newProject, setNewProject] = useState('');
  const [newStation, setNewStation] = useState('5 Eksen CNC');
  const [newQuantity, setNewQuantity] = useState('25');

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workOrders.filter((order) => {
      const matchesStatus = statusFilter === 'Tümü' || order.status === statusFilter;
      const matchesQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.project.toLowerCase().includes(q) ||
        order.station.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [workOrders, searchQuery, statusFilter]);

  const filteredInventory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return INITIAL_INVENTORY;
    return INITIAL_INVENTORY.filter(
      (item) =>
        item.sku.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredLedger = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ledgerEntries;
    return ledgerEntries.filter(
      (entry) =>
        entry.docNo.toLowerCase().includes(q) ||
        entry.accountName.toLowerCase().includes(q) ||
        entry.type.toLowerCase().includes(q)
    );
  }, [ledgerEntries, searchQuery]);

  const filteredMachines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return INITIAL_MACHINES;
    return INITIAL_MACHINES.filter(
      (machine) =>
        machine.code.toLowerCase().includes(q) ||
        machine.name.toLowerCase().includes(q) ||
        machine.operator.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const cycleOrderStatus = (id: string) => {
    setWorkOrders((prev) =>
      prev.map((order) => {
        if (order.id !== id) return order;
        const currentIndex = STATUS_SEQUENCE.indexOf(order.status);
        const nextStatus = STATUS_SEQUENCE[(currentIndex + 1) % STATUS_SEQUENCE.length];
        const nextProgress =
          nextStatus === 'Beklemede'
            ? 15
            : nextStatus === 'Üretimde'
              ? 60
              : nextStatus === 'Kalite Kontrol'
                ? 90
                : 100;
        return { ...order, status: nextStatus, progress: nextProgress };
      })
    );
  };

  const markLedgerPaid = (docNo: string) => {
    setLedgerEntries((prev) =>
      prev.map((entry) =>
        entry.docNo === docNo
          ? {
              ...entry,
              status: entry.status === 'Tahsil Edildi' ? 'Vadesi Yakın' : 'Tahsil Edildi',
            }
          : entry
      )
    );
  };

  const handleAddOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.trim() || !newProject.trim()) return;
    const nextNum = 26041 + workOrders.length;
    const created: WorkOrder = {
      id: `IS-${nextNum}`,
      customer: newCustomer.trim(),
      project: newProject.trim(),
      station: newStation,
      quantity: Math.max(1, Number(newQuantity) || 1),
      unit: 'Adet',
      dueDate: '08 Oca',
      progress: 10,
      status: 'Beklemede',
    };
    setWorkOrders((prev) => [created, ...prev]);
    setNewCustomer('');
    setNewProject('');
    setNewQuantity('25');
    setIsAddingOrder(false);
    setActiveModule('orders');
    setStatusFilter('Tümü');
  };

  const handleResetDemo = () => {
    try {
      window.localStorage.removeItem(LANDING_DEMO_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    setWorkOrders(INITIAL_WORK_ORDERS);
    setLedgerEntries(INITIAL_LEDGER);
    setSearchQuery('');
    setStatusFilter('Tümü');
    setIsAddingOrder(false);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      workOrders,
      ledgerEntries,
      inventory: INITIAL_INVENTORY,
      machines: INITIAL_MACHINES,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'atolyebulut-yedek.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.workOrders)) {
          setWorkOrders(parsed.workOrders);
        }
        if (Array.isArray(parsed.ledgerEntries)) {
          setLedgerEntries(parsed.ledgerEntries);
        }
      } catch {
        // Ignore malformed JSON silently in preview
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const totalReceivable = ledgerEntries
    .filter((l) => l.direction === 'Alacak' && l.status !== 'Tahsil Edildi')
    .reduce((acc, item) => acc + item.amount, 0);
  const criticalStockCount = INITIAL_INVENTORY.filter((i) => i.status === 'Kritik Seviye').length;

  const moduleLabel =
    activeModule === 'orders'
      ? 'İş Emirleri'
      : activeModule === 'inventory'
        ? 'Stok & Hammadde'
        : activeModule === 'ledger'
          ? 'Cari & Çek Takibi'
          : 'Tezgâh & Kapasite';

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      {/* Panel Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
          <span className="font-display font-semibold text-slate-900 whitespace-nowrap">
            AtölyeBulut Canlı Demo
          </span>
          <span aria-hidden="true">/</span>
          <span className="truncate">Örnek Atölye Verileri</span>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-medium truncate">{moduleLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            JSON İndir
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer">
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            JSON Yükle
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Demoyu Sıfırla
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveModule('orders');
              setIsAddingOrder((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {isAddingOrder ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Vazgeç
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Tekliften İş Emri Aç
              </>
            )}
          </button>
        </div>
      </div>

      {/* Workspace Body */}
      <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr]">
        <aside className="min-w-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/50 p-4 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-3 px-2">Yönetim Modülleri</p>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto" aria-label="Panel Modülleri">
              <button
                type="button"
                onClick={() => setActiveModule('orders')}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeModule === 'orders'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ClipboardList className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  İş Emirleri
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {workOrders.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveModule('inventory');
                  setIsAddingOrder(false);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeModule === 'inventory'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  Stok &amp; Hammadde
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {INITIAL_INVENTORY.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveModule('ledger');
                  setIsAddingOrder(false);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeModule === 'ledger'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                  Cari &amp; Çek Takibi
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {ledgerEntries.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveModule('machines');
                  setIsAddingOrder(false);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeModule === 'machines'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Cpu className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  Tezgâh &amp; Kapasite
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {INITIAL_MACHINES.length}
                </span>
              </button>
            </nav>
          </div>

          <div className="hidden lg:block pt-4 border-t border-slate-200 space-y-3 px-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Bekleyen Alacak</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-600">
                ₺{totalReceivable.toLocaleString('tr-TR')}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Kritik Stok</span>
              <span className="font-mono tabular-nums font-medium text-red-700">
                {criticalStockCount} kalem
              </span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="p-5 min-w-0">
          {isAddingOrder && activeModule === 'orders' && (
            <form
              onSubmit={handleAddOrder}
              className="mb-5 p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Cari / Müşteri
                </label>
                <input
                  type="text"
                  required
                  value={newCustomer}
                  onChange={(e) => setNewCustomer(e.target.value)}
                  placeholder="Örn. TeknoMak A.Ş."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Parça / İş Tanımı
                </label>
                <input
                  type="text"
                  required
                  value={newProject}
                  onChange={(e) => setNewProject(e.target.value)}
                  placeholder="Örn. Bağlantı Braketi"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  İstasyon
                </label>
                <select
                  value={newStation}
                  onChange={(e) => setNewStation(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                >
                  <option>5 Eksen CNC</option>
                  <option>Lazer Kesim</option>
                  <option>Ahşap İşleme</option>
                  <option>Prototip Lab</option>
                  <option>Yüzey İşlem</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Miktar (Adet)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Kuyruğa Ekle
              </button>
            </form>
          )}

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kod, cari veya malzeme ara..."
                aria-label="Canlı demo içinde ara"
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            {activeModule === 'orders' && (
              <div
                className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
                role="tablist"
                aria-label="İş emri durum filtresi"
              >
                {(['Tümü', 'Üretimde', 'Beklemede', 'Kalite Kontrol', 'Tamamlandı'] as const).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === tab}
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {activeModule === 'orders' && (
            <>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-3 whitespace-nowrap">İş Kodu</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Müşteri / Proje</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">İstasyon</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Miktar</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">İlerleme</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Termin</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Durum (Tıkla)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 px-4 text-center">
                          <p className="text-sm font-medium text-slate-900 mb-1">
                            Eşleşen iş emri bulunamadı
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setStatusFilter('Tümü');
                            }}
                            className="mt-2 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                          >
                            Filtreleri Temizle
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 font-mono text-xs tabular-nums font-medium text-slate-900 whitespace-nowrap">
                            {order.id}
                          </td>
                          <td className="py-2.5 px-3 min-w-[200px]">
                            <div className="font-medium text-slate-900 truncate max-w-[250px]">
                              {order.project}
                            </div>
                            <div className="text-xs text-slate-500 truncate max-w-[250px]">
                              {order.customer}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                            {order.station}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                            {order.quantity} {order.unit}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                            %{order.progress}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                            {order.dueDate}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => cycleOrderStatus(order.id)}
                              className="px-2.5 py-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              <WorkOrderStatusLabel status={order.status} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                İpucu: Durum etiketlerine tıklayarak iş emri aşamalarını canlı değiştirebilirsiniz.
              </p>
            </>
          )}

          {activeModule === 'inventory' && (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-3 whitespace-nowrap">Stok Kodu</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Malzeme Tanımı</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Tedarikçi</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Mevcut</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Min. Eşik</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredInventory.map((item) => (
                    <tr key={item.sku} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-xs tabular-nums font-medium text-slate-900 whitespace-nowrap">
                        {item.sku}
                      </td>
                      <td className="py-2.5 px-3 min-w-[200px]">
                        <div className="font-medium text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-500">{item.category}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {item.supplier}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums font-medium text-slate-900 whitespace-nowrap">
                        {item.stock} {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                        {item.minThreshold} {item.unit}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <StockStatusLabel status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeModule === 'ledger' && (
            <>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                      <th className="py-2.5 px-3 whitespace-nowrap">Belge No</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Cari Hesap</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Tür</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Vade</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Tutar</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Durum (Tıkla)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredLedger.map((entry) => (
                      <tr key={entry.docNo} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-mono text-xs tabular-nums font-medium text-slate-900 whitespace-nowrap">
                          {entry.docNo}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                          {entry.accountName}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                          {entry.type}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                          {entry.dueDate}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono text-xs tabular-nums font-semibold whitespace-nowrap ${
                            entry.direction === 'Alacak' ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {entry.direction === 'Alacak' ? '+' : '-'}₺
                          {entry.amount.toLocaleString('tr-TR')}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => markLedgerPaid(entry.docNo)}
                            className="px-2.5 py-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <LedgerStatusLabel status={entry.status} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                İpucu: Cari / çek satırlarındaki duruma tıklayarak tahsilat onayı verebilirsiniz.
              </p>
            </>
          )}

          {activeModule === 'machines' && (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-3 whitespace-nowrap">Kod</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Tezgâh / İstasyon</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Operatör</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Aktif İş</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Vardiya</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Doluluk</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredMachines.map((machine) => (
                    <tr key={machine.code} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-mono text-xs tabular-nums font-medium text-slate-900 whitespace-nowrap">
                        {machine.code}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                        {machine.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {machine.operator}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                        {machine.activeOrder}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {machine.shiftHours}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums font-medium text-slate-900 whitespace-nowrap">
                        %{machine.utilization}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <MachineStatusLabel status={machine.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
