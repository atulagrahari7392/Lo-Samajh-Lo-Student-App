package com.losamajhlo.student;

import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.BridgeWebViewClient;
import java.net.URISyntaxException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class MainActivity extends BridgeActivity {

    private static final Set<String> EXTERNAL_SCHEMES = new HashSet<>(
        Arrays.asList(
            "upi",
            "tez",
            "phonepe",
            "paytmmp",
            "gpay",
            "bhim",
            "credpay",
            "paytm",
            "amazonpay",
            "mobikwik",
            "freecharge",
            "whatsapp",
            "tel",
            "mailto",
            "sms",
            "geo"
        )
    );

    private View customFullscreenView = null;
    private BridgeWebChromeClient.CustomViewCallback customViewCallback = null;
    private OnBackPressedCallback fullscreenBackCallback;
    private Boolean lastKeyboardVisible = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        setTheme(R.style.AppTheme_NoActionBar);
        supportRequestWindowFeature(Window.FEATURE_NO_TITLE);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        EdgeToEdge.enable(
            this,
            SystemBarStyle.light(Color.WHITE, Color.WHITE),
            SystemBarStyle.light(Color.WHITE, Color.WHITE)
        );
        super.onCreate(savedInstanceState);
        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }
        if (getActionBar() != null) {
            getActionBar().hide();
        }

        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(
            getWindow(),
            getWindow().getDecorView()
        );
        if (controller != null) {
            controller.setAppearanceLightStatusBars(true);
            controller.setAppearanceLightNavigationBars(true);
        }

        fullscreenBackCallback = new OnBackPressedCallback(false) {
            @Override
            public void handleOnBackPressed() {
                exitCustomFullscreenView();
            }
        };
        getOnBackPressedDispatcher().addCallback(this, fullscreenBackCallback);

        applySafeSystemInsets();
        configureStudentWebView();
    }

    private void applySafeSystemInsets() {
        View rootView = findViewById(android.R.id.content);
        if (rootView == null) return;

        rootView.setBackgroundColor(Color.WHITE);

        ViewCompat.setOnApplyWindowInsetsListener(rootView, (v, windowInsets) -> {
            Insets sysBars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            Insets ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime());
            boolean keyboardVisible =
                windowInsets.isVisible(WindowInsetsCompat.Type.ime()) && ime.bottom > sysBars.bottom;
            int bottomPad = keyboardVisible ? ime.bottom : sysBars.bottom;

            v.setPadding(sysBars.left, sysBars.top, sysBars.right, bottomPad);
            notifyWebViewKeyboardState(keyboardVisible);

            return new WindowInsetsCompat.Builder(windowInsets)
                .setInsets(
                    WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout(),
                    Insets.NONE
                )
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE)
                .setVisible(WindowInsetsCompat.Type.ime(), false)
                .build();
        });
        ViewCompat.requestApplyInsets(rootView);
    }

    private void notifyWebViewKeyboardState(boolean visible) {
        if (lastKeyboardVisible != null && lastKeyboardVisible == visible) {
            return;
        }
        lastKeyboardVisible = visible;
        if (bridge == null || bridge.getWebView() == null) {
            return;
        }
        WebView webView = bridge.getWebView();
        String js =
            "try{if(document&&document.body){" +
            "document.body.classList.toggle('keyboard-open'," + visible + ");" +
            "window.dispatchEvent(new CustomEvent('lsl:keyboard',{detail:{visible:" + visible + "}}));" +
            "}}catch(e){}";
        webView.post(() -> webView.evaluateJavascript(js, null));
    }

    private void configureStudentWebView() {
        if (bridge == null || bridge.getWebView() == null) return;

        WebView webView = bridge.getWebView();
        webView.setVerticalScrollBarEnabled(true);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        // Native screen-protection bridge (FLAG_SECURE) for paid videos & protected PDFs
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void setSecureScreen(final boolean enabled) {
                runOnUiThread(() -> {
                    Window win = getWindow();
                    if (win == null) return;
                    if (enabled) {
                        win.addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                    } else {
                        win.clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
                    }
                });
            }
        }, "AndroidSecurity");

        // Preserve Capacitor's BridgeWebViewClient while handling UPI, Payment, and Intent URIs
        bridge.setWebViewClient(
            new BridgeWebViewClient(bridge) {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri uri = request.getUrl();
                    if (handleExternalOrPaymentUri(uri)) {
                        return true;
                    }
                    return super.shouldOverrideUrlLoading(view, request);
                }

                @Override
                public boolean shouldOverrideUrlLoading(WebView view, String url) {
                    if (url != null && handleExternalOrPaymentUri(Uri.parse(url))) {
                        return true;
                    }
                    return super.shouldOverrideUrlLoading(view, url);
                }
            }
        );

        // Support fullscreen HTML5/YouTube video & popup windows (Razorpay UPI/3DS, PDF/E-Book new tab)
        webView.setWebChromeClient(
            new BridgeWebChromeClient(bridge) {
                @Override
                public void onShowCustomView(View view, CustomViewCallback callback) {
                    if (customFullscreenView != null) {
                        callback.onCustomViewHidden();
                        return;
                    }
                    customFullscreenView = view;
                    customViewCallback = callback;
                    customFullscreenView.setBackgroundColor(Color.BLACK);

                    FrameLayout decor = (FrameLayout) getWindow().getDecorView();
                    decor.addView(
                        customFullscreenView,
                        new FrameLayout.LayoutParams(
                            ViewGroup.LayoutParams.MATCH_PARENT,
                            ViewGroup.LayoutParams.MATCH_PARENT
                        )
                    );
                    if (fullscreenBackCallback != null) {
                        fullscreenBackCallback.setEnabled(true);
                    }
                }

                @Override
                public void onHideCustomView() {
                    exitCustomFullscreenView();
                }

                @Override
                public boolean onCreateWindow(
                    WebView view,
                    boolean isDialog,
                    boolean isUserGesture,
                    Message resultMsg
                ) {
                    WebView tempWebView = new WebView(view.getContext());
                    tempWebView.setWebViewClient(
                        new WebViewClient() {
                            @Override
                            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                                Uri targetUri = req.getUrl();
                                openUrlFromPopup(targetUri);
                                return true;
                            }

                            @Override
                            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                                if (url != null) {
                                    openUrlFromPopup(Uri.parse(url));
                                }
                                return true;
                            }
                        }
                    );
                    WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                    transport.setWebView(tempWebView);
                    resultMsg.sendToTarget();
                    return true;
                }
            }
        );

        // Native DownloadManager support for PDFs, NCERT ZIPs, and Offline HTML E-Books
        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            if (url == null) return;
            if (!url.startsWith("http://") && !url.startsWith("https://")) {
                handleExternalOrPaymentUri(Uri.parse(url));
                return;
            }
            try {
                DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                String fileName = URLUtil.guessFileName(url, contentDisposition, mimeType);
                req.setMimeType(mimeType);
                req.addRequestHeader("User-Agent", userAgent);
                String cookies = CookieManager.getInstance().getCookie(url);
                if (cookies != null) {
                    req.addRequestHeader("Cookie", cookies);
                }
                req.setTitle(fileName);
                req.setDescription("Downloading Lo Samajh Lo study file...");
                req.setNotificationVisibility(
                    DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                );
                req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);

                DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                if (dm != null) {
                    dm.enqueue(req);
                    Toast.makeText(
                        MainActivity.this,
                        "Downloading " + fileName + " to Downloads...",
                        Toast.LENGTH_SHORT
                    ).show();
                }
            } catch (Exception ex) {
                openInExternalViewer(Uri.parse(url));
            }
        });
    }

    private void exitCustomFullscreenView() {
        if (customFullscreenView != null) {
            FrameLayout decor = (FrameLayout) getWindow().getDecorView();
            decor.removeView(customFullscreenView);
            customFullscreenView = null;
        }
        if (customViewCallback != null) {
            customViewCallback.onCustomViewHidden();
            customViewCallback = null;
        }
        if (fullscreenBackCallback != null) {
            fullscreenBackCallback.setEnabled(false);
        }
    }

    private void openUrlFromPopup(Uri uri) {
        if (uri == null) return;
        if (handleExternalOrPaymentUri(uri)) {
            return;
        }
        openInExternalViewer(uri);
    }

    private boolean handleExternalOrPaymentUri(Uri uri) {
        if (uri == null) return false;
        String rawUrl = uri.toString();
        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";

        // 1. Handle Android intent:// URIs (Razorpay UPI / GPay / PhonePe / Paytm intents)
        if ("intent".equals(scheme)) {
            try {
                Intent intent = Intent.parseUri(rawUrl, Intent.URI_INTENT_SCHEME);
                if (intent != null) {
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    if (intent.resolveActivity(getPackageManager()) != null) {
                        startActivity(intent);
                        return true;
                    }
                    String fallbackUrl = intent.getStringExtra("browser_fallback_url");
                    if (fallbackUrl != null && !fallbackUrl.isEmpty()) {
                        openInExternalViewer(Uri.parse(fallbackUrl));
                        return true;
                    }
                    String pkg = intent.getPackage();
                    if (pkg != null && !pkg.isEmpty()) {
                        try {
                            startActivity(
                                new Intent(
                                    Intent.ACTION_VIEW,
                                    Uri.parse("market://details?id=" + pkg)
                                ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            );
                            return true;
                        } catch (ActivityNotFoundException ignored) {}
                    }
                }
            } catch (URISyntaxException | ActivityNotFoundException ignored) {}

            Toast.makeText(
                this,
                "Required payment or target app is not installed on this device.",
                Toast.LENGTH_SHORT
            ).show();
            return true;
        }

        // 2. Handle UPI, Tez, PhonePe, Paytm, WhatsApp, Tel, Mailto schemes
        if (EXTERNAL_SCHEMES.contains(scheme)) {
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
            } catch (ActivityNotFoundException e) {
                Toast.makeText(
                    this,
                    "No compatible app found on your phone to open this link.",
                    Toast.LENGTH_SHORT
                ).show();
            }
            return true;
        }

        return false;
    }

    private void openInExternalViewer(Uri uri) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "Unable to open external link.", Toast.LENGTH_SHORT).show();
        }
    }
}
