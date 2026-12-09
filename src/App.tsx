import React, { useEffect, useRef } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

// Providers
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LanguageProvider } from './context/LanguageContext';
import { AppSettingsProvider } from './context/AppSettingsContext';
import { CheckoutModalProvider } from './context/CheckoutModalContext';

// Layout & Global Status
import UserLayout from './components/layout/UserLayout';
import ServerStatusOverlay from './components/common/ServerStatusOverlay';
import { pingRenderServer } from './services/serverStatus';

// Student Pages
import HomePage from './pages/user/HomePage';
import CoursesPage from './pages/user/CoursesPage';
import CourseDetailPage from './pages/user/CourseDetailPage';
import CoursePlayerPage from './pages/user/CoursePlayerPage';
import StudyMaterialsPage from './pages/user/StudyMaterialsPage';
import MaterialDetailPage from './pages/user/MaterialDetailPage';
import NcertBooksPage from './pages/user/NcertBooksPage';
import NcertBookDetailPage from './pages/user/NcertBookDetailPage';
import TestSeriesPage from './pages/user/TestSeriesPage';
import TestAttemptPage from './pages/user/TestAttemptPage';
import TestResultPage from './pages/user/TestResultPage';
import TypingTestPage from './pages/user/TypingTestPage';
import CartPage from './pages/user/CartPage';
import WishlistPage from './pages/user/WishlistPage';
import NotificationsPage from './pages/user/NotificationsPage';
import ArticleDetailPage from './pages/user/ArticleDetailPage';
import LoginPage from './pages/user/LoginPage';
import RegisterPage from './pages/user/RegisterPage';
import DashboardPage from './pages/user/DashboardPage';
import MyCoursesPage from './pages/user/MyCoursesPage';
import MyTestsPage from './pages/user/MyTestsPage';
import SavedLibraryPage from './pages/user/SavedLibraryPage';
import LegalInfoPage from './pages/user/LegalInfoPage';
import NotFoundPage from './pages/user/NotFoundPage';
import LiveClassesHubPage from './pages/user/LiveClassesHubPage';
import LiveClassRoomPage from './pages/user/LiveClassRoomPage';

const NativeAppLifecycle: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { info } = useToast();
  const lastBackPressRef = useRef<number>(0);
  const pathRef = useRef(location.pathname);
  const nativeKeyboardControlledRef = useRef(false);
  const baselineHeightRef = useRef(typeof window !== 'undefined' ? window.innerHeight : 0);

  useEffect(() => {
    pathRef.current = location.pathname;
    if (!nativeKeyboardControlledRef.current) {
      document.body.classList.remove('keyboard-open');
    }
  }, [location.pathname]);

  // Mobile soft-keyboard visibility & focused input auto-scroll helper
  useEffect(() => {
    const isTextControl = (el: EventTarget | null): el is HTMLElement => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (tag !== 'INPUT') return false;
      const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
      return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'hidden', 'range', 'color'].includes(type);
    };

    const handleNativeKeyboard = (ev: Event) => {
      nativeKeyboardControlledRef.current = true;
      const visible = Boolean((ev as CustomEvent<{ visible?: boolean }>).detail?.visible);
      document.body.classList.toggle('keyboard-open', visible);
      if (visible && isTextControl(document.activeElement) && !document.activeElement.closest('[data-fixed-overlay="true"]')) {
        setTimeout(() => {
          (document.activeElement as HTMLElement | null)?.scrollIntoView?.({
            behavior: 'smooth',
            block: 'center',
          });
        }, 120);
      }
    };

    const handleViewportResize = () => {
      const currentH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      if (currentH > baselineHeightRef.current) {
        baselineHeightRef.current = currentH;
      }
      if (!nativeKeyboardControlledRef.current) {
        const isMobile = window.innerWidth < 1024;
        const shrunk = baselineHeightRef.current - currentH > 140;
        document.body.classList.toggle('keyboard-open', isMobile && shrunk);
      }
    };

    const handleFocusIn = (ev: FocusEvent) => {
      const target = ev.target;
      if (!isTextControl(target)) return;
      if (target.closest('[data-fixed-overlay="true"]')) return;
      setTimeout(() => {
        if (document.activeElement === target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 260);
    };

    window.addEventListener('lsl:keyboard', handleNativeKeyboard);
    window.addEventListener('resize', handleViewportResize);
    window.visualViewport?.addEventListener('resize', handleViewportResize);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      window.removeEventListener('lsl:keyboard', handleNativeKeyboard);
      window.removeEventListener('resize', handleViewportResize);
      window.visualViewport?.removeEventListener('resize', handleViewportResize);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, []);

  // Initial Render warm-up check & native status bar setup
  useEffect(() => {
    pingRenderServer(2400);

    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: Style.Light }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#FFFFFF' }).catch(() => {});
      SplashScreen.hide({ fadeOutDuration: 0 }).catch(() => {});
    }
  }, []);

  // Android Hardware Back Button Handling
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const listenerPromise = CapApp.addListener('backButton', ({ canGoBack }) => {
      // If a reader modal, sidebar drawer, social sheet, or AI chat is open, trigger Escape key so it closes cleanly
      if (
        document.body.classList.contains('reader-modal-open') ||
        document.body.classList.contains('social-modal-open') ||
        document.body.classList.contains('ai-chat-open')
      ) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return;
      }

      // If at root Home tab, require double back tap within 2s to exit app
      if (pathRef.current === '/') {
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          CapApp.exitApp();
        } else {
          lastBackPressRef.current = now;
          info('Press back again to exit Lo Samajh Lo');
        }
        return;
      }

      // Otherwise navigate back inside SPA
      if (canGoBack || window.history.length > 1) {
        navigate(-1);
      } else {
        navigate('/', { replace: true });
      }
    });

    return () => {
      listenerPromise.then((h) => h.remove()).catch(() => {});
    };
  }, [navigate, info]);

  return null;
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppSettingsProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <LanguageProvider>
                <CheckoutModalProvider>
                  <Router>
                <NativeAppLifecycle />
                <ServerStatusOverlay />
                <Routes>
                  {/* Immersive Focus Mode Routes (Auto-hide Navbar/BottomNav/Footer) */}
                  <Route path="/courses/:slug/learn" element={<CoursePlayerPage />} />
                  <Route path="/test-series/:id/attempt" element={<TestAttemptPage />} />
                  <Route path="/tests/:id/attempt" element={<TestAttemptPage />} />
                  <Route path="/live/:slug" element={<LiveClassRoomPage />} />

                  {/* Primary Student Routes */}
                  <Route
                    path="/"
                    element={
                      <UserLayout>
                        <HomePage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/live-classes"
                    element={
                      <UserLayout>
                        <LiveClassesHubPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/courses"
                    element={
                      <UserLayout>
                        <CoursesPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/courses/:slug"
                    element={
                      <UserLayout>
                        <CourseDetailPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-materials"
                    element={
                      <UserLayout>
                        <StudyMaterialsPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-materials/:slug"
                    element={
                      <UserLayout>
                        <MaterialDetailPage />
                      </UserLayout>
                    }
                  />

                  {/* NCERT Official Books Library (Class 1–12) */}
                  <Route
                    path="/study-material/ncert"
                    element={
                      <UserLayout>
                        <NcertBooksPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-material/ncert/:classNumber"
                    element={
                      <UserLayout>
                        <NcertBooksPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-material/ncert/:classNumber/:subject"
                    element={
                      <UserLayout>
                        <NcertBooksPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-material/ncert/:classNumber/:subject/:bookSlug"
                    element={
                      <UserLayout>
                        <NcertBookDetailPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-material/ncert/book/:slug"
                    element={
                      <UserLayout>
                        <NcertBookDetailPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-materials/ncert"
                    element={
                      <UserLayout>
                        <NcertBooksPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-materials/ncert/:classNumber"
                    element={
                      <UserLayout>
                        <NcertBooksPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-materials/ncert/:classNumber/:subject"
                    element={
                      <UserLayout>
                        <NcertBooksPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-materials/ncert/:classNumber/:subject/:bookSlug"
                    element={
                      <UserLayout>
                        <NcertBookDetailPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/study-materials/ncert/book/:slug"
                    element={
                      <UserLayout>
                        <NcertBookDetailPage />
                      </UserLayout>
                    }
                  />

                  {/* Mock Tests & Results */}
                  <Route
                    path="/test-series"
                    element={
                      <UserLayout>
                        <TestSeriesPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/test-series/:id/result/:attemptId"
                    element={
                      <UserLayout>
                        <TestResultPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/test-series/:id/result"
                    element={
                      <UserLayout>
                        <TestResultPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/tests/:id/result/:attemptId"
                    element={
                      <UserLayout>
                        <TestResultPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/tests/:id/result"
                    element={
                      <UserLayout>
                        <TestResultPage />
                      </UserLayout>
                    }
                  />

                  {/* Typing Speed Engine */}
                  <Route
                    path="/typing-test"
                    element={
                      <UserLayout>
                        <TypingTestPage />
                      </UserLayout>
                    }
                  />

                  {/* Cart, Wishlist, Notifications, Auth & Profile */}
                  <Route
                    path="/cart"
                    element={
                      <UserLayout>
                        <CartPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/wishlist"
                    element={
                      <UserLayout>
                        <WishlistPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/notifications"
                    element={
                      <UserLayout>
                        <NotificationsPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/notifications/:slug"
                    element={
                      <UserLayout>
                        <ArticleDetailPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/login"
                    element={
                      <UserLayout>
                        <LoginPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/register"
                    element={
                      <UserLayout>
                        <RegisterPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <UserLayout>
                        <DashboardPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/my-courses"
                    element={
                      <UserLayout>
                        <MyCoursesPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/my-tests"
                    element={
                      <UserLayout>
                        <MyTestsPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/saved-library"
                    element={
                      <UserLayout>
                        <SavedLibraryPage />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/terms"
                    element={
                      <UserLayout>
                        <LegalInfoPage mode="terms" />
                      </UserLayout>
                    }
                  />
                  <Route
                    path="/privacy"
                    element={
                      <UserLayout>
                        <LegalInfoPage mode="privacy" />
                      </UserLayout>
                    }
                  />

                  {/* 404 Fallback */}
                  <Route
                    path="*"
                    element={
                      <UserLayout>
                        <NotFoundPage />
                      </UserLayout>
                    }
                  />
                </Routes>
              </Router>
                </CheckoutModalProvider>
            </LanguageProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
      </AppSettingsProvider>
    </ToastProvider>
  );
};

export default App;
