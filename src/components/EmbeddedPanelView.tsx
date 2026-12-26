import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Loader2, RefreshCw, RotateCcw } from 'lucide-react';

export type PanelLaunchMode = 'demo' | 'login' | 'register';

const PANEL_ASSET_PATH = '/assets/aistudio/Paste_December_26__2026_-_3_32PM_da2a07f0';

let cachedRawPanelHtml: string | null = null;

function buildEmbeddedPanelHtml(rawHtml: string, initialMode: PanelLaunchMode): string {
  let html = rawHtml;

  // Remove missing Vite bundle/bridge tags from raw asset so it boots cleanly without 404s
  html = html.replace(
    /<script\s+type=["']module["']\s+src=["']\/src\/vendor-bundle\.ts["']><\/script>/i,
    ''
  );
  html = html.replace(
    /<script\s+type=["']module["']\s+src=["']\/src\/firebase-bridge\.ts["']><\/script>/i,
    ''
  );

  // Replace the file://-only conditional script loader with unconditional Lucide + html2pdf + runtime shims + 375px mobile responsive CSS guards
  const headShim = `
  <script src="https://unpkg.com/lucide@latest" onload="if(typeof refreshIcons==='function')refreshIcons()"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
  <style id="atolye-mobile-responsive-guard">
    html, body {
      max-width: 100%;
      overflow-x: clip;
    }
    #auth-screen, #app-shell, #main-content {
      max-width: 100%;
      min-width: 0;
    }
    @media (max-width: 639px) {
      #auth-screen > div {
        padding: 1.25rem !important;
      }
      #app-shell header {
        height: auto !important;
        min-height: 3.75rem;
        padding-top: 0.5rem !important;
        padding-bottom: 0.5rem !important;
        flex-wrap: wrap;
        gap: 0.5rem !important;
      }
      #app-shell header > div:first-child {
        flex: 1 1 100%;
      }
      #app-shell header > div:last-child {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
      }
      #main-content {
        padding: 0.75rem !important;
      }
      #main-content [class*="min-w-["] {
        min-width: 0 !important;
      }
      #main-content .overflow-hidden:has(> table),
      #modal-root .overflow-hidden:has(> table) {
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
      }
      #toast-root {
        right: 0.5rem !important;
        left: 0.5rem !important;
        width: auto !important;
        max-width: none !important;
      }
    }
  </style>
  <script>
    window.__ATOLYE_TARGET_MODE__ = ${JSON.stringify(initialMode)};
    window.__ATOLYE_DEMO_ISOLATED__ = ${JSON.stringify(initialMode === 'demo')};
    (function () {
      try {
        if (window.location && window.location.protocol === "about:") {
          var origReplaceState = window.history.replaceState.bind(window.history);
          window.history.replaceState = function (state, title, url) {
            try {
              if (!url || url === "srcdoc" || String(url).indexOf("about:") === 0) return;
              origReplaceState(state, title, url);
            } catch (e) {}
          };
        }
      } catch (e) {}
    })();
  </script>`;

  const fileOnlyFallbackRegex =
    /<!--\s*Fallback CDNs only for direct file:\/\/ execution\s*-->[\s\S]*?<script>[\s\S]*?window\.location\.protocol === "file:"[\s\S]*?<\/script>/i;

  if (fileOnlyFallbackRegex.test(html)) {
    html = html.replace(fileOnlyFallbackRegex, headShim);
  } else {
    html = html.replace('</head>', `${headShim}\n</head>`);
  }

  // Ensure demo mode always uses isolated browser localStorage tenant key ("demo_local") and never collides with cloud or local registered accounts
  const actionScriptReplacement = `
  <script>
    (function setupInAppActionBridge() {
      var origGetActiveCompanyId = typeof getActiveCompanyId === "function" ? getActiveCompanyId : null;
      if (origGetActiveCompanyId) {
        getActiveCompanyId = function () {
          if (window.__ATOLYE_DEMO_ISOLATED__ && !isCloudMode) {
            return "demo_local";
          }
          return origGetActiveCompanyId();
        };
      }

      async function enterIsolatedDemoMode(forceFreshSeed) {
        window.__ATOLYE_DEMO_ISOLATED__ = true;
        isCloudMode = false;
        currentUser = null;
        currentCompanyContext = { companyId: "demo_local", role: "Admin", isInvitedMember: false };
        currentUserRole = "Admin";

        var authScreen = document.getElementById("auth-screen");
        var appShell = document.getElementById("app-shell");

        if (forceFreshSeed) {
          try {
            if (typeof getTenantDataKey === "function") {
              localStorage.removeItem(getTenantDataKey("demo_local"));
            }
            if (typeof LS_DATA_KEY !== "undefined") {
              localStorage.removeItem(LS_DATA_KEY);
            }
          } catch (e) {}
          if (typeof resetDemoData === "function") {
            resetDemoData();
          } else if (typeof createSeedState === "function") {
            appState = createSeedState();
            if (typeof saveAppData === "function") await saveAppData();
            if (typeof renderApp === "function") renderApp();
          }
          if (authScreen) authScreen.classList.add("hidden");
          if (appShell) appShell.classList.remove("hidden");
          if (typeof refreshIcons === "function") refreshIcons();
          return;
        }

        if (typeof loadAppData === "function") {
          appState = await loadAppData();
        } else if (typeof createSeedState === "function") {
          appState = createSeedState();
        }
        if (typeof resetIdleTimer === "function") resetIdleTimer();
        if (authScreen) authScreen.classList.add("hidden");
        if (appShell) appShell.classList.remove("hidden");
        if (typeof renderApp === "function") renderApp();
        if (typeof showToast === "function") {
          showToast("Canlı demo verileri tarayıcınızda izole olarak açıldı.", "info");
        }
        if (typeof refreshIcons === "function") refreshIcons();
      }

      function applyPanelMode(mode) {
        var authScreen = document.getElementById("auth-screen");
        var appShell = document.getElementById("app-shell");

        if (mode === "demo") {
          enterIsolatedDemoMode(false);
          return;
        }

        window.__ATOLYE_DEMO_ISOLATED__ = false;

        if (mode === "register") {
          if (appShell) appShell.classList.add("hidden");
          if (authScreen) authScreen.classList.remove("hidden");
          if (typeof switchAuthTab === "function") {
            switchAuthTab("register");
          } else {
            var registerBtn = document.getElementById("auth-tab-register");
            if (registerBtn) registerBtn.click();
          }
          if (typeof refreshIcons === "function") refreshIcons();
          return;
        }

        if (mode === "login") {
          if (appShell) appShell.classList.add("hidden");
          if (authScreen) authScreen.classList.remove("hidden");
          if (typeof switchAuthTab === "function") {
            switchAuthTab("login");
          } else {
            var loginBtn = document.getElementById("auth-tab-login");
            if (loginBtn) loginBtn.click();
          }
          if (typeof refreshIcons === "function") refreshIcons();
        }
      }

      function releaseLocalCloudWait() {
        try {
          window.dispatchEvent(new CustomEvent("erp-cloud-ready"));
        } catch (e) {}
      }

      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () {
          setTimeout(releaseLocalCloudWait, 0);
        });
      } else {
        setTimeout(releaseLocalCloudWait, 0);
      }

      var readyPromise =
        window.__initialSessionReady instanceof Promise
          ? window.__initialSessionReady
          : Promise.resolve();

      readyPromise.finally(function () {
        setTimeout(function () {
          applyPanelMode(window.__ATOLYE_TARGET_MODE__ || "demo");
        }, 60);
      });

      window.addEventListener("message", function (event) {
        if (!event || !event.data) return;
        if (event.data.type === "ATOLYE_SWITCH_MODE") {
          window.__ATOLYE_TARGET_MODE__ = event.data.mode;
          applyPanelMode(event.data.mode);
        } else if (event.data.type === "ATOLYE_RESET_DEMO") {
          window.__ATOLYE_TARGET_MODE__ = "demo";
          enterIsolatedDemoMode(true);
        }
      });
    })();
  </script>`;

  const trailingActionRegex =
    /<!--\s*URL Action Geçiş Kodu[\s\S]*?<\/script>\s*(?=<\/body>)/i;

  if (trailingActionRegex.test(html)) {
    html = html.replace(trailingActionRegex, actionScriptReplacement);
  } else {
    html = html.replace('</body>', `${actionScriptReplacement}\n</body>`);
  }

  return html;
}

interface EmbeddedPanelViewProps {
  mode: PanelLaunchMode;
  onModeChange: (mode: PanelLaunchMode) => void;
  onClose: () => void;
}

export function EmbeddedPanelView({ mode, onModeChange, onClose }: EmbeddedPanelViewProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [srcDocHtml, setSrcDocHtml] = useState<string | null>(() =>
    cachedRawPanelHtml ? buildEmbeddedPanelHtml(cachedRawPanelHtml, mode) : null
  );
  const [isLoading, setIsLoading] = useState(!cachedRawPanelHtml);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadPanelHtml = async () => {
      if (cachedRawPanelHtml) {
        setSrcDocHtml(buildEmbeddedPanelHtml(cachedRawPanelHtml, mode));
        setIsLoading(false);
        setLoadError(null);
        return;
      }

      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(PANEL_ASSET_PATH);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const rawText = await res.text();
        if (!rawText || !rawText.includes('id="app-shell"')) {
          throw new Error('Panel içeriği doğrulanamadı');
        }
        cachedRawPanelHtml = rawText;
        if (!cancelled) {
          setSrcDocHtml(buildEmbeddedPanelHtml(rawText, mode));
          setIsLoading(false);
        }
      } catch {
        if (!cancelled) {
          setLoadError('AtölyeBulut paneli yüklenemedi. Lütfen tekrar deneyin.');
          setIsLoading(false);
        }
      }
    };

    loadPanelHtml();
    return () => {
      cancelled = true;
    };
    // Initial document is built once; subsequent mode changes are synced via postMessage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadNonce]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ type: 'ATOLYE_SWITCH_MODE', mode }, '*');
  }, [mode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleManualReload = () => {
    cachedRawPanelHtml = null;
    setReloadNonce((n) => n + 1);
  };

  const handleResetDemo = () => {
    if (mode !== 'demo') {
      onModeChange('demo');
    }
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'ATOLYE_RESET_DEMO' }, '*');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950 flex flex-col max-w-full overflow-x-clip"
      role="dialog"
      aria-modal="true"
      aria-label="AtölyeBulut Yönetim Paneli"
    >
      {/* Uygulama İçi Üst Panel Çubuğu (375px Mobil Uyumlu) */}
      <div className="min-h-12 shrink-0 bg-slate-900 border-b border-slate-800 px-3 sm:px-5 py-2 sm:py-0 flex flex-wrap items-center justify-between gap-2 text-white">
        <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Tanıtım Sitesine Dön
          </button>

          <div className="hidden lg:flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-600 to-blue-700 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
              A
            </span>
            <span className="font-display text-sm font-bold tracking-tight truncate">
              AtölyeBulut Panel
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            title="Demo verilerini başlangıç haline döndür"
            className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-amber-200 bg-amber-950/70 hover:bg-amber-900/80 border border-amber-700/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Demoyu Sıfırla
          </button>
        </div>

        {/* Mod Geçiş ve Demo Sıfırlama Düğmeleri */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto min-w-0">
          <button
            type="button"
            onClick={handleResetDemo}
            title="Demo verilerini başlangıç haline döndür"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-200 bg-amber-950/70 hover:bg-amber-900/80 border border-amber-700/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer mr-1"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Demoyu Sıfırla
          </button>

          <button
            type="button"
            onClick={() => onModeChange('demo')}
            className={`flex-1 sm:flex-initial px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'demo'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Canlı Demo
          </button>
          <button
            type="button"
            onClick={() => onModeChange('login')}
            className={`flex-1 sm:flex-initial px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'login'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => onModeChange('register')}
            className={`flex-1 sm:flex-initial px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'register'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Yeni Firma Kaydı
          </button>
        </div>
      </div>

      {/* Gerçek AtölyeBulut Panel İçeriği */}
      <div className="flex-1 relative bg-slate-100 min-w-0">
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950 text-slate-200 px-4 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-blue-500" aria-hidden="true" />
            <p className="text-sm font-medium">AtölyeBulut paneli hazırlanıyor...</p>
          </div>
        )}

        {loadError && !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950 text-slate-200 p-6 text-center">
            <p className="text-sm text-red-300 max-w-md">{loadError}</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleManualReload}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Tekrar Dene
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        )}

        {srcDocHtml && !isLoading && !loadError && (
          <iframe
            ref={iframeRef}
            title="AtölyeBulut Gerçek Yönetim Paneli"
            srcDoc={srcDocHtml}
            className="w-full h-full border-0 bg-white block"
          />
        )}
      </div>
    </div>
  );
}
