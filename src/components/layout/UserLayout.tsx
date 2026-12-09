import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../navbar/Navbar';
import Footer from '../footer/Footer';
import BottomNav from './BottomNav';
import FloatingSocialSidebar from '../common/FloatingSocialSidebar';
import LslAiMitraChatbot from '../common/LslAiMitraChatbot';

interface UserLayoutProps {
  children: React.ReactNode;
}

export const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
};

export const UserLayout: React.FC<UserLayoutProps> = ({ children }) => {
  const { pathname } = useLocation();
  const [isExamActive, setIsExamActive] = useState(false);

  useEffect(() => {
    const checkExamState = () => {
      setIsExamActive(document.body.classList.contains('typing-exam-active'));
    };

    checkExamState();

    const observer = new MutationObserver(checkExamState);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className={`min-h-dvh flex flex-col w-full max-w-full overflow-x-clip ${
        isExamActive ? 'bg-[#f2f4f8]' : 'bg-[#F5F7FB]'
      }`}
    >
      <ScrollToTop />
      {!isExamActive && <Navbar />}
      {!isExamActive && <FloatingSocialSidebar />}
      {!isExamActive && <LslAiMitraChatbot />}
      <main
        key={pathname}
        className={`flex-1 w-full max-w-full overflow-x-clip ${
          isExamActive
            ? 'min-h-dvh p-0 m-0'
            : 'lsl-main-content min-h-[calc(100dvh-140px)] pb-28 lg:pb-8 page-enter'
        }`}
      >
        {children}
      </main>
      {!isExamActive && (
        <div className="hidden lg:block">
          <Footer />
        </div>
      )}
      <BottomNav />
    </div>
  );
};

export default UserLayout;
