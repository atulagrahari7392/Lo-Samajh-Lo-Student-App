import { BACKEND_ORIGIN } from '../config/env';

/**
 * Dynamic Razorpay Checkout SDK Loader & Helpers
 */
declare global {
  interface Window {
    Razorpay: any;
  }
}

let razorpayPromise: Promise<boolean> | null = null;

export const loadRazorpayScript = (): Promise<boolean> => {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  if (razorpayPromise) return razorpayPromise;

  razorpayPromise = new Promise((resolve) => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true));
      existingScript.addEventListener('error', () => {
        razorpayPromise = null;
        resolve(false);
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('Failed to load Razorpay Checkout script.');
      razorpayPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayPromise;
};

export interface RazorpayPaymentOptions {
  key_id: string;
  order_id: string;
  amount: number; // in paise
  currency?: string;
  name?: string;
  description?: string;
  image?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  themeColor?: string;
  onSuccess: (paymentResult: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => Promise<void> | void;
  onError?: (error: any) => void;
  onDismiss?: () => void;
}

export const launchRazorpayModal = async (options: RazorpayPaymentOptions): Promise<boolean> => {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error('Razorpay payment SDK failed to load. Please check your internet connection.');
  }

  const rzpOptions: any = {
    key: options.key_id,
    amount: options.amount,
    currency: options.currency || 'INR',
    name: options.name || 'Lo Samajh Lo',
    description: options.description || 'Course & E-Learning Access',
    image: options.image || `${BACKEND_ORIGIN}/logo.png`,
    order_id: options.order_id,
    prefill: {
      name: options.prefill?.name || '',
      email: options.prefill?.email || '',
      contact: options.prefill?.contact || '',
    },
    theme: {
      color: options.themeColor || '#0B2A63',
    },
    modal: {
      ondismiss: () => {
        if (options.onDismiss) options.onDismiss();
      },
    },
    handler: async (response: any) => {
      try {
        await options.onSuccess({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      } catch (err) {
        if (options.onError) options.onError(err);
      }
    },
  };

  const razorpayInstance = new window.Razorpay(rzpOptions);

  razorpayInstance.on('payment.failed', (response: any) => {
    if (options.onError) {
      options.onError(response.error);
    }
  });

  razorpayInstance.open();
  return true;
};
