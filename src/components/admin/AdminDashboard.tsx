import { useCallback, useState } from 'react';
import {
  Briefcase,
  Database,
  ExternalLink,
  FileText,
  Images,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSiteData } from '../../contexts/SiteDataContext';
import { formatAdminErrorMessage } from '../../lib/firebase';
import { AdminAboutPanel, AdminAppearancePanel, AdminContactPanel } from './AdminContentPanels';
import { AdminGalleryPanel } from './AdminGalleryPanel';
import { AdminProductsPanel } from './AdminProductsPanel';
import { AdminServicesPanel } from './AdminServicesPanel';
import { AdminToast, ToastNotice } from './AdminToast';

type AdminTab =
  | 'overview'
  | 'products'
  | 'gallery'
  | 'services'
  | 'about'
  | 'appearance'
  | 'contact';

interface AdminDashboardProps {
  onBackToSite: () => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'products', label: 'Products', Icon: Package },
  { id: 'gallery', label: 'Gallery', Icon: Images },
  { id: 'services', label: 'Services', Icon: Briefcase },
  { id: 'about', label: 'About Us', Icon: FileText },
  { id: 'appearance', label: 'Homepage', Icon: Sparkles },
  { id: 'contact', label: 'Contact', Icon: Phone },
];

export function AdminDashboard({ onBackToSite }: AdminDashboardProps) {
  const { user, logout } = useAuth();
  const {
    products,
    allGalleryItems,
    services,
    auditLogs,
    hasLiveCatalog,
    initializeLiveCatalog,
  } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [seeding, setSeeding] = useState(false);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await initializeLiveCatalog();
      notify('success', 'Live storefront database initialized with all existing catalog items.');
    } catch (err) {
      notify('error', formatAdminErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const visibleGalleryCount = allGalleryItems.filter((g) => g.visible !== false).length;
  const activeTabLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview';

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 gap-6">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2.5 px-2">
          <img
            src="/apple-touch-icon.png"
            alt="Real and Random logo"
            width={34}
            height={34}
            className="w-8 h-8 rounded-full object-contain border border-light-outline-variant shrink-0"
          />
          <div className="min-w-0">
            <p className="font-headline text-title-md text-light-primary leading-tight truncate">
              Real and Random
            </p>
            <p className="font-label text-label-sm text-light-outline">
              Admin Console
            </p>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors text-left cursor-pointer ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
        <p className="px-2 font-body text-label-sm text-light-on-surface-variant truncate">
          {user?.email}
        </p>
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
        >
          <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>View Public Website</span>
        </button>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded font-label text-label-sm text-light-error hover:bg-light-error-container/40 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-light-outline-variant bg-light-surface-container-lowest sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close admin menu backdrop"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-light-on-surface/40 cursor-default"
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full bg-light-surface-container-lowest border-r border-light-outline-variant overflow-y-auto">
            <div className="flex justify-end p-2 border-b border-light-outline-variant">
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close admin navigation"
                className="p-2 rounded border border-light-outline-variant cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-8 border-b border-light-outline-variant bg-light-surface/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden p-2 rounded border border-light-outline-variant bg-light-surface-container-lowest cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 font-label text-label-lg truncate">
              <span className="text-light-outline hidden sm:inline">Admin</span>
              <span className="text-light-outline hidden sm:inline">/</span>
              <span className="text-light-primary truncate">{activeTabLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">View Website</span>
            <span className="sm:hidden">Site</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-headline text-headline-lg text-light-on-surface">
                    Studio Overview
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Manage your catalog, gallery, services, and website details.
                  </p>
                </div>
              </div>

              {!hasLiveCatalog && (
                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Database className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h2 className="font-title text-title-md text-light-on-surface">
                        Connect existing catalog to live database
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Import all 13 products, 15 gallery photos, 3 services, and page text into Firestore so every edit saves permanently.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void handleSeed()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {seeding && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    <span>Initialize Live Data</span>
                  </button>
                </div>
              )}

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Total Products
                  </span>
                  <span className="font-mono text-headline-lg text-light-primary tabular-nums">
                    {products.length}
                  </span>
                  <span className="font-body text-label-sm text-light-outline">
                    {products.filter((p) => p.available !== false).length} available
                  </span>
                </div>

                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Gallery Images
                  </span>
                  <span className="font-mono text-headline-lg text-light-primary tabular-nums">
                    {allGalleryItems.length}
                  </span>
                  <span className="font-body text-label-sm text-light-outline">
                    {visibleGalleryCount} visible publicly
                  </span>
                </div>

                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Services
                  </span>
                  <span className="font-mono text-headline-lg text-light-primary tabular-nums">
                    {services.length}
                  </span>
                  <span className="font-body text-label-sm text-light-outline">
                    Displayed on site
                  </span>
                </div>

                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Website Sections
                  </span>
                  <span className="font-mono text-headline-lg text-light-primary tabular-nums">
                    6
                  </span>
                  <span className="font-body text-label-sm text-light-outline">
                    Home · Products · Gallery · About · Services · Contact
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { tab: 'products' as AdminTab, title: 'Manage Products', desc: 'Add, edit, or mark unavailable' },
                    { tab: 'gallery' as AdminTab, title: 'Manage Gallery', desc: 'Upload, reorder, or hide slides' },
                    { tab: 'appearance' as AdminTab, title: 'Homepage & Banner', desc: 'Edit banner & featured piece' },
                    { tab: 'contact' as AdminTab, title: 'Contact Details', desc: 'Update WhatsApp, email, address' },
                  ].map((action) => (
                    <button
                      key={action.tab}
                      type="button"
                      onClick={() => setActiveTab(action.tab)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 text-left hover:bg-light-surface-container-low transition-colors cursor-pointer"
                    >
                      <p className="font-title text-body-md font-semibold text-light-primary">
                        {action.title}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant mt-0.5">
                        {action.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Changes */}
              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Recent Changes
                </h2>
                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
                  {auditLogs.length === 0 ? (
                    <div className="p-6 font-body text-body-md text-light-on-surface-variant">
                      No changes recorded yet. Updates you save will appear here automatically.
                    </div>
                  ) : (
                    <ul className="divide-y divide-light-outline-variant">
                      {auditLogs.map((log) => (
                        <li
                          key={log.id}
                          className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                        >
                          <div className="min-w-0">
                            <p className="font-body text-body-md text-light-on-surface">
                              {log.summary}
                            </p>
                            <p className="font-label text-label-sm text-light-outline">
                              {log.action} · {log.entityType} · {log.actorEmail}
                            </p>
                          </div>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                            {new Date(log.createdAtMs).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && <AdminProductsPanel onNotify={notify} />}
          {activeTab === 'gallery' && <AdminGalleryPanel onNotify={notify} />}
          {activeTab === 'services' && <AdminServicesPanel onNotify={notify} />}
          {activeTab === 'about' && <AdminAboutPanel onNotify={notify} />}
          {activeTab === 'appearance' && <AdminAppearancePanel onNotify={notify} />}
          {activeTab === 'contact' && <AdminContactPanel onNotify={notify} />}
        </main>
      </div>

      <AdminToast notice={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
