import { Outlet } from 'react-router-dom';
import { CatalogProvider } from '../../lib/catalog';
import { SettingsProvider } from '../../lib/settings';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function PublicLayout() {
  return (
    <SettingsProvider>
      <CatalogProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">
            <Outlet />
          </main>
          <SiteFooter />
          <FloatingWhatsApp />
        </div>
      </CatalogProvider>
    </SettingsProvider>
  );
}
