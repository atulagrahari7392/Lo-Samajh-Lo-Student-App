import { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCart } from '../context/CartContext';
import { useCheckoutModal } from '../context/CheckoutModalContext';
import { launchRazorpayModal } from '../utils/razorpay';

export interface InitiateCheckoutParams {
  itemType: 'COURSE' | 'TEST_SERIES' | 'CART' | 'SUBSCRIPTION' | 'PLAN';
  itemId: string;
  title: string;
  description?: string;
  amount?: number;
  promoCode?: string | null;
  courseIds?: string[];
  onSuccess?: (result: { order: any; payment: any }) => void;
  onError?: (err: any) => void;
}

export const useRazorpayCheckout = () => {
  const { user, refreshUser } = useAuth();
  const { success: toastSuccess, error: toastError, info: toastInfo } = useToast();
  const { refreshCart } = useCart();
  const { openTestEnrollmentModal } = useCheckoutModal();
  const [isProcessing, setIsProcessing] = useState(false);

  const startCheckout = async (params: InitiateCheckoutParams) => {
    if (!user) {
      toastError('Please log in to purchase courses or test series.');
      return false;
    }

    try {
      setIsProcessing(true);

      // 1. Create order on backend
      const res = await api.payments.createOrder({
        amount: params.amount,
        itemType: params.itemType,
        itemId: params.itemId,
        promoCode: params.promoCode,
        courseIds: params.courseIds,
      });

      if (!res.success) {
        toastError(res.message || 'Failed to initiate payment.');
        setIsProcessing(false);
        return false;
      }

      // If item is completely free, no Razorpay modal needed
      if (res.isFree) {
        await Promise.all([refreshCart().catch(() => {}), refreshUser().catch(() => {})]);
        window.dispatchEvent(
          new CustomEvent('lsl:enrollment-updated', {
            detail: { itemId: params.itemId, itemType: params.itemType, courseIds: params.courseIds },
          })
        );
        toastSuccess('Enrolled successfully!');
        setIsProcessing(false);
        params.onSuccess?.({ order: res.order || null, payment: res.payment || null });
        return true;
      }

      // If Testing-Phase Enrollment Override is active, show Test Mode Enrollment confirmation modal
      if (res.testMode || res.requiresTestConfirmation || res.isTestBypass) {
        setIsProcessing(false);
        openTestEnrollmentModal({
          itemType: params.itemType,
          itemId: res.itemId || params.itemId,
          title: res.itemTitle || params.title,
          amount: typeof res.amount === 'number' ? res.amount : params.amount || 0,
          originalAmount: res.originalAmount,
          discount: res.discount,
          promoCode: params.promoCode,
          courseIds: res.courseIds || params.courseIds,
          onSuccess: params.onSuccess,
          onError: params.onError,
        });
        return true;
      }

      // 2. Open Razorpay modal
      await launchRazorpayModal({
        key_id: res.key_id,
        order_id: res.order.id,
        amount: res.order.amount,
        currency: res.order.currency || 'INR',
        name: 'Lo Samajh Lo',
        description: params.title,
        prefill: {
          name: user.name || '',
          email: user.email || '',
          contact: user.phone || '',
        },
        themeColor: '#6C63FF',
        onSuccess: async (paymentResult) => {
          try {
            // 3. Verify signature on backend
            const verifyRes = await api.payments.verifyPayment({
              razorpay_order_id: paymentResult.razorpay_order_id,
              razorpay_payment_id: paymentResult.razorpay_payment_id,
              razorpay_signature: paymentResult.razorpay_signature,
              itemId: params.itemId,
              itemType: params.itemType,
            });

            if (verifyRes.success) {
              await Promise.all([refreshCart().catch(() => {}), refreshUser().catch(() => {})]);
              window.dispatchEvent(
                new CustomEvent('lsl:enrollment-updated', {
                  detail: { itemId: params.itemId, itemType: params.itemType, courseIds: params.courseIds },
                })
              );
              toastSuccess('Payment successful! You are now enrolled.');
              params.onSuccess?.(verifyRes);
            } else {
              toastError(verifyRes.message || 'Payment verification failed.');
              params.onError?.(verifyRes);
            }
          } catch (verifyErr: any) {
            toastError(verifyErr.message || 'Error verifying payment.');
            params.onError?.(verifyErr);
          } finally {
            setIsProcessing(false);
          }
        },
        onError: (err) => {
          setIsProcessing(false);
          toastError(err?.description || err?.message || 'Payment was cancelled or failed.');
          params.onError?.(err);
        },
        onDismiss: () => {
          setIsProcessing(false);
          toastInfo('Payment checkout closed.');
        },
      });

      return true;
    } catch (err: any) {
      setIsProcessing(false);
      toastError(err.message || 'Unable to launch checkout.');
      params.onError?.(err);
      return false;
    }
  };

  return {
    startCheckout,
    isProcessing,
  };
};

export default useRazorpayCheckout;
