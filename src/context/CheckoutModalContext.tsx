import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { FlaskConical, ShieldCheck, X, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { useCart } from './CartContext';

export interface TestEnrollmentRequest {
  itemType: 'COURSE' | 'TEST_SERIES' | 'CART' | 'SUBSCRIPTION' | 'PLAN';
  itemId: string;
  title: string;
  amount: number;
  originalAmount?: number;
  discount?: number;
  promoCode?: string | null;
  courseIds?: string[];
  onSuccess?: (result: { order: any; payment: any }) => void;
  onError?: (err: any) => void;
  onCancel?: () => void;
}

interface CheckoutModalContextType {
  openTestEnrollmentModal: (req: TestEnrollmentRequest) => void;
}

const CheckoutModalContext = createContext<CheckoutModalContextType | undefined>(undefined);

export const CheckoutModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { refreshUser } = useAuth();
  const { success: toastSuccess, error: toastError, info: toastInfo } = useToast();
  const { refreshCart } = useCart();
  const [activeRequest, setActiveRequest] = useState<TestEnrollmentRequest | null>(null);
  const [confirming, setConfirming] = useState(false);

  const openTestEnrollmentModal = useCallback((req: TestEnrollmentRequest) => {
    setConfirming(false);
    setActiveRequest(req);
  }, []);

  useEffect(() => {
    if (!activeRequest) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeRequest]);

  const handleClose = () => {
    if (confirming) return;
    const req = activeRequest;
    setActiveRequest(null);
    toastInfo('Test enrollment cancelled.');
    req?.onCancel?.();
  };

  const handleConfirm = async () => {
    if (!activeRequest || confirming) return;
    try {
      setConfirming(true);
      const res = await api.payments.testEnroll({
        itemType: activeRequest.itemType,
        itemId: activeRequest.itemId,
        amount: activeRequest.amount,
        promoCode: activeRequest.promoCode,
        courseIds: activeRequest.courseIds,
      });

      if (res.success) {
        const cb = activeRequest.onSuccess;
        const enrolledItemId = activeRequest.itemId;
        const enrolledItemType = activeRequest.itemType;
        const enrolledCourseIds = activeRequest.courseIds;
        setActiveRequest(null);
        await Promise.all([
          refreshCart().catch(() => {}),
          refreshUser().catch(() => {}),
        ]);
        window.dispatchEvent(
          new CustomEvent('lsl:enrollment-updated', {
            detail: { itemId: enrolledItemId, itemType: enrolledItemType, courseIds: enrolledCourseIds },
          })
        );
        toastSuccess('Test Mode Enrollment confirmed! Full access unlocked.');
        cb?.({ order: res.order, payment: res.payment });
      } else {
        toastError(res.message || 'Test enrollment failed.');
        activeRequest.onError?.(res);
      }
    } catch (err: any) {
      toastError(err?.message || 'Could not complete test enrollment.');
      activeRequest.onError?.(err);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <CheckoutModalContext.Provider value={{ openTestEnrollmentModal }}>
      {children}

      {activeRequest &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm"
            onClick={handleClose}
          >
            <div
              className="w-full max-w-md max-h-[88dvh] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="shrink-0 flex items-center justify-between border-b border-slate-100 px-5 py-3.5 bg-amber-50/70">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 block leading-none">
                      Sandbox Testing Mode
                    </span>
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight mt-0.5">
                      Test Mode Enrollment
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={confirming}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white/80 disabled:opacity-40"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Selected {activeRequest.itemType === 'TEST_SERIES' ? 'Test Series' : 'Course'}
                    </span>
                    <p className="text-sm font-extrabold text-slate-900 leading-snug mt-0.5">
                      {activeRequest.title}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold">Course Price</span>
                    <span className="font-bold text-slate-400 line-through">
                      ₹{activeRequest.amount}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 font-bold">Test Enrollment Fee</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-black text-sm">
                      ₹0 (FREE TEST)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-2.5 text-xs text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-[#0B2A63] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Razorpay live checkout is currently in <strong>Testing Bypass</strong> mode.
                    Confirming will activate a real enrollment in your account (
                    <span className="font-mono text-[11px]">TEST_BYPASS</span>) with full access to
                    videos, PDFs, and My Courses.
                  </p>
                </div>
              </div>

              {/* Sticky Footer */}
              <div
                className="shrink-0 border-t border-slate-100 bg-white px-5 py-3.5 flex items-center gap-3"
                style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
              >
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={confirming}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={confirming}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0B2A63] to-[#6C63FF] hover:opacity-95 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5 transition disabled:opacity-60"
                >
                  {confirming ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Enrolling...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Free Test Enrollment</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </CheckoutModalContext.Provider>
  );
};

export const useCheckoutModal = () => {
  const ctx = useContext(CheckoutModalContext);
  if (!ctx) {
    throw new Error('useCheckoutModal must be used within a CheckoutModalProvider');
  }
  return ctx;
};
