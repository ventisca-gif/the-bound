package com.thebound.game;

// Edición Play Store (com.thebound.play): la misma pantalla que la actividad hecha a mano de tools/apk/mkdex.py
// (WebView a pantalla completa con file:///android_asset/index.html, «atrás» va al juego) y además:
//   - Google Play Billing: compras únicas (Pase Dorado, packs) que se recuperan solas al reinstalar.
//   - AdMob: anuncios con recompensa que el jugador elige ver (nunca saltan solos) y el aviso de consentimiento (UMP).
//   - Actualizaciones de Play dentro de la app (1.0.89): 3+ versiones atrás = obligatoria (pantalla de Google, no deja jugar);
//     1-2 atrás = aviso que se puede saltar (una vez al día), se baja en segundo plano y el juego pregunta si reiniciar.
// El juego habla con esto a través de window.TBPlay (métodos de abajo) y recibe respuestas en window.tbPlayEv(tipo, json).

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.annotation.NonNull;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.InstallStateUpdatedListener;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.InstallStatus;
import com.google.android.play.core.install.model.UpdateAvailability;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

public class MainActivity extends Activity {
    private WebView w;
    private BillingClient billing;
    private final Map<String, ProductDetails> details = new HashMap<>();
    private ConsentInformation consent;
    private final AtomicBoolean adsStarted = new AtomicBoolean(false);
    private RewardedAd rewarded;
    private boolean loadingAd;
    // actualizaciones dentro de la app
    private static final int UPD_FORCE_BEHIND = 3;      // versiones de diferencia a partir de las que es obligatoria
    private static final int UPD_REQ = 7301;
    private AppUpdateManager upd;
    private boolean updForced;                           // hay una obligatoria pendiente: se vuelve a mostrar hasta que actualice
    private final InstallStateUpdatedListener updListener = st -> { if (st.installStatus() == InstallStatus.DOWNLOADED) emit("updReady", "{}"); };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        w = new WebView(this);
        w.setBackgroundColor(0xff000000);
        w.setWebViewClient(new WebViewClient());
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        w.addJavascriptInterface(new Bridge(), "TBPlay");
        setContentView(w);
        w.loadUrl("file:///android_asset/index.html");
        startBilling();
        startConsentAndAds();
        startUpdateCheck();
    }

    @Override
    public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) getWindow().getDecorView().setSystemUiVisibility(0x1706);   // igual que el APK: modo inmersivo fijo
    }

    @Override
    public void onBackPressed() { w.evaluateJavascript("window.onAndroidBack&&window.onAndroidBack()", null); }

    @Override
    protected void onPause() { super.onPause(); w.onPause(); }

    @Override
    protected void onResume() {
        super.onResume(); w.onResume();
        if (billing != null && billing.isReady()) queryOwned();   // compras pendientes que se pagaron fuera (p. ej. en efectivo)
        resumeUpdate();
    }

    @Override
    protected void onDestroy() { if (billing != null) billing.endConnection(); if (upd != null) upd.unregisterListener(updListener); super.onDestroy(); }

    // ---------- actualizaciones de Google Play dentro de la app ----------
    // Solo funciona si la app se instaló desde Play; si algo falla (sin internet, sin Play) se deja jugar normal.
    private void startUpdateCheck() {
        try {
            upd = AppUpdateManagerFactory.create(this);
            upd.registerListener(updListener);
            upd.getAppUpdateInfo().addOnSuccessListener(this::onUpdateInfo);
        } catch (Throwable t) { upd = null; }
    }

    private void onUpdateInfo(AppUpdateInfo i) {
        if (i.installStatus() == InstallStatus.DOWNLOADED) { emit("updReady", "{}"); return; }
        if (i.updateAvailability() != UpdateAvailability.UPDATE_AVAILABLE) return;
        int behind = i.availableVersionCode() - BuildConfig.VERSION_CODE;
        if (behind >= UPD_FORCE_BEHIND && i.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
            updForced = true; emit("updForce", "{\"behind\":" + behind + "}"); launchUpdate(i, AppUpdateType.IMMEDIATE);
        } else if (behind >= 1 && i.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)) {
            SharedPreferences sp = getSharedPreferences("tbupd", MODE_PRIVATE);
            long day = System.currentTimeMillis() / 86400000L;
            if (sp.getLong("askDay", -1) == day) return;   // el aviso suave, como mucho una vez al día
            sp.edit().putLong("askDay", day).apply();
            launchUpdate(i, AppUpdateType.FLEXIBLE);
        }
    }

    private void launchUpdate(AppUpdateInfo i, int type) {
        try { upd.startUpdateFlowForResult(i, this, AppUpdateOptions.newBuilder(type).build(), UPD_REQ); }
        catch (Throwable t) { updForced = false; }
    }

    // al volver a la app: si la obligatoria se canceló o quedó a medias, se vuelve a pedir
    private void resumeUpdate() {
        if (upd == null) return;
        upd.getAppUpdateInfo().addOnSuccessListener(i -> {
            if (i.installStatus() == InstallStatus.DOWNLOADED) emit("updReady", "{}");
            else if (i.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS && updForced) launchUpdate(i, AppUpdateType.IMMEDIATE);
            else if (updForced && i.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE) launchUpdate(i, AppUpdateType.IMMEDIATE);
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != UPD_REQ || !updForced || res == RESULT_OK) return;
        // canceló la obligatoria (botón atrás): se vuelve a mostrar; si Play dio error, se deja jugar para no bloquear a nadie
        if (res == RESULT_CANCELED) upd.getAppUpdateInfo().addOnSuccessListener(i -> { if (i.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE) launchUpdate(i, AppUpdateType.IMMEDIATE); });
        else updForced = false;
    }

    // ---------- avisos al juego ----------
    private void emit(String type, Object data) {
        final String js = "window.tbPlayEv&&window.tbPlayEv(" + JSONObject.quote(type) + "," + JSONObject.quote(String.valueOf(data)) + ")";
        runOnUiThread(() -> w.evaluateJavascript(js, null));
    }

    // ---------- compras (Google Play Billing) ----------
    private List<String> productIds() {
        List<String> l = new ArrayList<>();
        for (String p : BuildConfig.PRODUCTS.split(",")) if (!p.trim().isEmpty()) l.add(p.trim());
        return l;
    }

    private void startBilling() {
        billing = BillingClient.newBuilder(this)
                .setListener((r, purchases) -> {
                    if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null) {
                        for (Purchase p : purchases) handlePurchase(p, true);
                    } else if (r.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED) emit("buyCancel", "{}");
                    else if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) queryOwned();
                    else emit("buyFail", "{\"code\":" + r.getResponseCode() + "}");
                })
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection()
                .build();
        billing.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(@NonNull BillingResult r) {
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) { queryProducts(); queryOwned(); emit("billing", "{\"ok\":true}"); }
                else emit("billing", "{\"ok\":false,\"code\":" + r.getResponseCode() + "}");
            }
            @Override public void onBillingServiceDisconnected() { emit("billing", "{\"ok\":false}"); }
        });
    }

    private void queryProducts() {
        List<String> ids = productIds();
        if (ids.isEmpty()) return;
        List<QueryProductDetailsParams.Product> ps = new ArrayList<>();
        for (String id : ids) ps.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        billing.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(ps).build(), (r, res) -> {
            try {
                JSONObject o = new JSONObject();
                for (ProductDetails d : res.getProductDetailsList()) {
                    details.put(d.getProductId(), d);
                    ProductDetails.OneTimePurchaseOfferDetails od = d.getOneTimePurchaseOfferDetails();
                    o.put(d.getProductId(), od != null ? od.getFormattedPrice() : "");
                }
                emit("prices", o.toString());
            } catch (Exception e) { emit("prices", "{}"); }
        });
    }

    private void queryOwned() {
        billing.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, list) -> {
            JSONArray a = new JSONArray();
            for (Purchase p : list) {
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { for (String id : p.getProducts()) a.put(id); handlePurchase(p, false); }
            }
            emit("owned", a.toString());
        });
    }

    private void handlePurchase(Purchase p, boolean fresh) {
        if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) { emit("buyPending", "{}"); return; }
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return;
        if (fresh) {
            try {
                JSONObject o = new JSONObject();
                o.put("ids", new JSONArray(p.getProducts()));
                o.put("order", p.getOrderId() == null ? "" : p.getOrderId());
                emit("bought", o.toString());
            } catch (Exception ignored) { }
        }
        // Compra única: hay que «reconocerla» antes de 3 días o Google la devuelve sola.
        if (!p.isAcknowledged()) {
            billing.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), r -> { });
        }
    }

    private void buy(String id) {
        ProductDetails d = details.get(id);
        if (d == null || billing == null || !billing.isReady()) { emit("buyFail", "{\"code\":-1}"); if (billing != null && billing.isReady()) queryProducts(); return; }
        List<BillingFlowParams.ProductDetailsParams> l = new ArrayList<>();
        l.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build());
        runOnUiThread(() -> billing.launchBillingFlow(this, BillingFlowParams.newBuilder().setProductDetailsParamsList(l).build()));
    }

    // ---------- anuncios con recompensa (AdMob + consentimiento UMP) ----------
    private void startConsentAndAds() {
        consent = UserMessagingPlatform.getConsentInformation(this);
        consent.requestConsentInfoUpdate(this, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, err -> { if (consent.canRequestAds()) startAds(); }),
                err -> { if (consent.canRequestAds()) startAds(); });
        if (consent.canRequestAds()) startAds();   // consentimiento de una sesión anterior
    }

    private void startAds() {
        if (adsStarted.getAndSet(true)) return;
        new Thread(() -> MobileAds.initialize(this, st -> runOnUiThread(this::loadRewarded))).start();
    }

    private void loadRewarded() {
        if (rewarded != null || loadingAd) return;
        loadingAd = true;
        RewardedAd.load(this, BuildConfig.REWARDED_UNIT, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull RewardedAd ad) { rewarded = ad; loadingAd = false; emit("adReady", "{\"ok\":true}"); }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { rewarded = null; loadingAd = false; emit("adReady", "{\"ok\":false}"); w.postDelayed(MainActivity.this::loadRewarded, 60000); }
        });
    }

    private void showRewarded(String placement) {
        if (rewarded == null) { emit("adFail", JSONObject.quote(placement)); loadRewarded(); return; }
        RewardedAd ad = rewarded; rewarded = null;
        final boolean[] earned = {false};
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { emit(earned[0] ? "adDone" : "adSkip", JSONObject.quote(placement)); w.onResume(); loadRewarded(); }
            @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { emit("adFail", JSONObject.quote(placement)); loadRewarded(); }
        });
        ad.show(this, item -> { earned[0] = true; emit("reward", JSONObject.quote(placement)); });
    }

    // ---------- lo que ve el juego: window.TBPlay ----------
    private class Bridge {
        @JavascriptInterface public String info() {
            try {
                JSONObject o = new JSONObject();
                o.put("billing", billing != null && billing.isReady());
                o.put("ad", rewarded != null);
                o.put("test", BuildConfig.ADS_TEST);
                o.put("privacy", consent != null && consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED);
                o.put("products", new JSONArray(productIds()));
                return o.toString();
            } catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface public void updInstall() { if (upd != null) runOnUiThread(() -> upd.completeUpdate()); }
        @JavascriptInterface public void prices() { if (billing != null && billing.isReady()) queryProducts(); }
        @JavascriptInterface public void owned() { if (billing != null && billing.isReady()) queryOwned(); }
        @JavascriptInterface public void buy(String id) { MainActivity.this.buy(id); }
        @JavascriptInterface public void showAd(String placement) { runOnUiThread(() -> showRewarded(placement)); }
        @JavascriptInterface public void privacy() { runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(MainActivity.this, err -> { })); }
    }
}
