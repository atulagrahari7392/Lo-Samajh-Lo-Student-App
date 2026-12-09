import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.losamajhlo.student',
  appName: 'Lo Samajh Lo',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: [
      'lo-samajh-lo.onrender.com',
      '*.razorpay.com',
      'api.razorpay.com',
      'checkout.razorpay.com',
      'drive.google.com',
      'docs.google.com',
      '*.googleusercontent.com',
      'ncert.nic.in',
      '*.youtube.com',
      'www.youtube-nocookie.com',
    ],
  },
  android: {
    allowMixedContent: true,
    captureInput: false,
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'disable',
    },
    SplashScreen: {
      launchShowDuration: 600,
      launchAutoHide: true,
      launchFadeOutDuration: 0,
      backgroundColor: '#FFFFFF',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_INSIDE',
      showSpinner: false,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#FFFFFF',
      overlaysWebView: false,
    },
  },
};

export default config;
