import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AdminLayout } from './components/admin/AdminLayout';
import { RequireAuth } from './components/admin/RequireAuth';
import { PublicLayout } from './components/layout/PublicLayout';
import { AuthProvider } from './lib/auth';
import { AboutPage } from './pages/AboutPage';
import { AdminCategoryListPage } from './pages/admin/AdminCategoryListPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminGalleryListPage } from './pages/admin/AdminGalleryListPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminProductFormPage } from './pages/admin/AdminProductFormPage';
import { AdminProductListPage } from './pages/admin/AdminProductListPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminUserListPage } from './pages/admin/AdminUserListPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReadyStockPage } from './pages/ReadyStockPage';
import { ServerErrorPage } from './pages/ServerErrorPage';
import { ServicesPage } from './pages/ServicesPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/ready-stock" element={<ReadyStockPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/500" element={<ServerErrorPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductListPage />} />
            <Route path="products/new" element={<AdminProductFormPage />} />
            <Route path="products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="categories" element={<AdminCategoryListPage />} />
            <Route path="gallery" element={<AdminGalleryListPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="users" element={<AdminUserListPage />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}
