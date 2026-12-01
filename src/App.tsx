import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { KutiroProvider } from './lib/store';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { InviteAcceptPage, ResellerLoginPage } from './pages/ResellerAuthPages';
import {
  LiveSessionPage,
  ProductDetailPage,
  SearchPage,
  SellersPage,
  ShopPage,
} from './pages/StoreBrowsePages';
import {
  CartPage,
  CheckoutSelectorPage,
  OrderDetailPage,
  ShopCheckoutPage,
} from './pages/CartCheckoutPages';
import { BuyerAccountPage } from './pages/BuyerAccountPages';
import { ResellerDashboardPage } from './pages/ResellerDashboardPage';
import { SellerWorkspacePage } from './pages/SellerWorkspacePage';
import { AdminPage } from './pages/AdminPage';
import {
  AppHubPage,
  AuditPage,
  DemoAdminPage,
  DemoUserPage,
  PromptPage,
} from './pages/DeliverableHubPages';
import {
  ArchitecturePage,
  DataPage,
  DocumentationPage,
  SecurityPage,
} from './pages/DeliverableGovernancePages';
import { PitchDeckPage, PresentationPage } from './pages/DeliverableDeckPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <KutiroProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Storefront Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/sellers" element={<SellersPage />} />
          <Route path="/shop/:sellerSlug" element={<ShopPage />} />
          <Route path="/product/:productId" element={<ProductDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutSelectorPage />} />
          <Route path="/checkout/:sellerSlug" element={<ShopCheckoutPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailPage />} />
          <Route path="/track" element={<Navigate to="/orders/track" replace />} />
          <Route path="/live/:sessionId" element={<LiveSessionPage />} />

          {/* Authentication & Reseller Onboarding */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reseller/login" element={<ResellerLoginPage />} />
          <Route path="/invite/:token" element={<InviteAcceptPage />} />

          {/* 12 Public Deliverable Routes */}
          <Route path="/app" element={<AppHubPage />} />
          <Route path="/demo-user" element={<DemoUserPage />} />
          <Route path="/demo-admin" element={<DemoAdminPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/data" element={<DataPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/presentation" element={<PresentationPage />} />
          <Route path="/pitchdeck" element={<PitchDeckPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/prompt" element={<PromptPage />} />
          <Route path="/documentation" element={<DocumentationPage />} />

          {/* Buyer Private Routes */}
          <Route path="/account" element={<Navigate to="/account/orders" replace />} />
          <Route path="/account/orders" element={<BuyerAccountPage section="orders" />} />
          <Route path="/account/messages" element={<BuyerAccountPage section="messages" />} />
          <Route path="/account/reviews" element={<BuyerAccountPage section="reviews" />} />
          <Route path="/account/settings" element={<BuyerAccountPage section="settings" />} />

          {/* Reseller Private Route */}
          <Route path="/reseller" element={<Navigate to="/reseller/dashboard" replace />} />
          <Route path="/reseller/dashboard" element={<ResellerDashboardPage />} />

          {/* Seller Private Routes (14 routes) */}
          <Route path="/seller" element={<Navigate to="/seller/dashboard" replace />} />
          <Route path="/seller/dashboard" element={<SellerWorkspacePage section="dashboard" />} />
          <Route path="/seller/products" element={<SellerWorkspacePage section="products" />} />
          <Route path="/seller/orders" element={<SellerWorkspacePage section="orders" />} />
          <Route path="/seller/customers" element={<SellerWorkspacePage section="customers" />} />
          <Route path="/seller/inbox" element={<SellerWorkspacePage section="inbox" />} />
          <Route path="/seller/inventory" element={<SellerWorkspacePage section="inventory" />} />
          <Route path="/seller/live" element={<SellerWorkspacePage section="live" />} />
          <Route path="/seller/resellers" element={<SellerWorkspacePage section="resellers" />} />
          <Route path="/seller/payments" element={<SellerWorkspacePage section="payments" />} />
          <Route path="/seller/knowledge" element={<SellerWorkspacePage section="knowledge" />} />
          <Route path="/seller/commissions" element={<SellerWorkspacePage section="commissions" />} />
          <Route path="/seller/analytics" element={<SellerWorkspacePage section="analytics" />} />
          <Route path="/seller/marketing" element={<SellerWorkspacePage section="marketing" />} />
          <Route path="/seller/settings" element={<SellerWorkspacePage section="settings" />} />

          {/* Clean Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </KutiroProvider>
  );
}
