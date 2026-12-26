import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Lock, Package, Wallet } from 'lucide-react';

interface HeroDashboardMockupProps {
  onInspectDemo: () => void;
}

export function HeroDashboardMockup({ onInspectDemo }: HeroDashboardMockupProps) {
  const [screenshotUnavailable, setScreenshotUnavailable] = useState(false);

  return (
    <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col">
      {/* Browser Frame Chrome */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/80">
        <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
          <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
        </div>

        <div className="flex-1 max-w-xs mx-2 px-3 py-1 rounded-md bg-slate-900 border border-slate-800 flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-400 truncate">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="truncate">app.atolyebulut.com/panel</span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium text-blue-300 bg-blue-950/70 border border-blue-800/80 whitespace-nowrap">
            Bulut Güvenlik
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium text-emerald-300 bg-emerald-950/70 border border-emerald-800/80 whitespace-nowrap">
            İzole
          </span>
        </div>
      </div>

      {/* Screenshot Slot with Automatic Coded Fallback */}
      {!screenshotUnavailable ? (
        <div className="relative bg-slate-900">
          <img
            src="dashboard-onizleme.png"
            alt="AtölyeBulut Panel Ekran Görüntüsü"
            referrerPolicy="no-referrer"
            onError={() => setScreenshotUnavailable(true)}
            className="w-full h-auto block object-cover"
          />
        </div>
      ) : (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Fallback Panel Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 ring-1 ring-blue-400/30 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                A
              </div>
              <span className="text-xs font-semibold text-slate-100 truncate">
                AtölyeBulut · Yönetim Özeti
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
              Örnek Önizleme
            </span>
          </div>

          {/* KPI Row */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="p-2.5 sm:p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/80 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-400 mb-1.5">
                <span className="truncate">Aktif İş Emri</span>
                <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
              </div>
              <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-white">24</div>
              <div className="text-[10px] sm:text-[11px] text-emerald-400 mt-1 tabular-nums truncate">
                6 teklif dönüştü
              </div>
            </div>

            <div className="p-2.5 sm:p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/80 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-400 mb-1.5">
                <span className="truncate">Stok Sağlığı</span>
                <Package className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              </div>
              <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-white">%94</div>
              <div className="text-[10px] sm:text-[11px] text-slate-400 mt-1 tabular-nums truncate">
                1 kritik hammadde
              </div>
            </div>

            <div className="p-2.5 sm:p-3.5 rounded-xl bg-slate-800/70 border border-slate-700/80 min-w-0">
              <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-400 mb-1.5">
                <span className="truncate">Cari &amp; Çek</span>
                <Wallet className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              </div>
              <div className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-white">₺455K</div>
              <div className="text-[10px] sm:text-[11px] text-emerald-400 mt-1 tabular-nums truncate">
                +₺215K tahsilat
              </div>
            </div>
          </div>

          {/* Active Production Queue List */}
          <div className="rounded-xl bg-slate-800/50 border border-slate-700/70 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/70 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">Canlı Üretim &amp; Tahsilat Akışı</span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">Bugün</span>
            </div>

            <div className="divide-y divide-slate-800 text-xs">
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-slate-100 truncate">
                    IS-26041 · Alüminyum Servo Gövde
                  </div>
                  <div className="text-slate-400 truncate mt-0.5">
                    Kuzey Otomasyon · 5 Eksen CNC
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-emerald-400 tabular-nums font-medium">%75</div>
                  <div className="w-20 h-1.5 bg-slate-700 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full w-3/4" />
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-slate-100 truncate">
                    FAT-0794 · Marmara Mimari Tasarım
                  </div>
                  <div className="text-slate-400 truncate mt-0.5">
                    Satış Faturası · Tahsilat Onaylandı
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400 font-mono tabular-nums shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ₺215.000
                </div>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-slate-100 truncate">
                    CEK-449102 · Delta Robotics A.Ş.
                  </div>
                  <div className="text-slate-400 truncate mt-0.5">
                    Müşteri Çeki · Vade: 15 Ocak
                  </div>
                </div>
                <div className="font-mono text-blue-400 tabular-nums shrink-0">₺92.000</div>
              </div>
            </div>
          </div>

          {/* Bottom Interactive Trigger */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="text-xs text-slate-400">
              Örnek atölye verileriyle canlı paneli test edin
            </div>
            <button
              type="button"
              onClick={onInspectDemo}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Paneli Aç
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
