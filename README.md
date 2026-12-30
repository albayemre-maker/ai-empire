# AI Empire — 3D WebGL2 PBR Idle Tycoon

Sıfır harici kütüphane bağımlılığıyla (~168 KB toplam boyut) CrazyGames ve Poki teknik şartlarına doğrudan uyumlu HTML5 3D idle oyunu.

## Klasör Yapısı
- `index.html` — Ana HTML giriş dosyası (inline SVG favicon, safe-area desteği)
- `styles.css` — Apple HIG, Material Design 3 (≥48px dokunma alanları), Fluent 2 (4px boşluk ızgarası), IBM Carbon (tablo başlıkları, `tabular-nums`, renkten bağımsız durum etiketleri)
- `engine3d.js` — Özel WebGL2 PBR 3D motoru (HDRI IBL, GGX PBR, prosedürel gürültü/normal/pürüzlülük, PCF yumuşak gölge, düzlemsel yansıma, su/soğutucu kostikleri, SSS, Fresnel kenar ışığı, hacimsel sis/ışık hüzmesi, HDR Bloom, ACES ton eşleme, Düşük/Orta/Yüksek kalite + canlı FPS)
- `game.js` — AdVenture Capitalist + AdVenture Communist hibrit ekonomisi (8 tesis, kilometre taşları, yönetici kartları, görev sandıkları, Prestige/Model Eğitimi, ödüllü reklam kancaları)
- `portal-sdk.js` — CrazyGames SDK v3, Poki SDK ve yerel ödüllü reklam simülatörü köprüsü (Gizli sekme/Incognito güvenli `localStorage`)
- `audio.js` — Harici ses dosyası gerektirmeyen prosedürel Web Audio sentezleyici

## CrazyGames & Poki Yayınlama Adımları
1. **CrazyGames Basic Launch (Test):** Bu klasörü (`index.html` kök dizinde olacak şekilde) doğrudan yükleyin. Harici reklam veya SDK gerekmez; boyut (~168 KB) mobil 20 MB sınırının çok altındadır.
2. **CrazyGames Full Launch (Gelir):** `index.html` `<head>` içine tek satır ekleyin:
   ```html
   <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
   ```
   `portal-sdk.js` bunu otomatik algılar ve tüm ödüllü reklam butonlarını (`2× Profit`, `+30m Warp`, `Investor Drone`, `2× Offline`, `+25% Prestige`) gerçek CrazyGames SDK'ya bağlar.
3. **Poki:** `index.html` `<head>` içine tek satır ekleyin:
   ```html
   <script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>
   ```
   `portal-sdk.js` otomatik olarak `PokiSDK.init()`, `gameplayStart()`, `gameplayStop()` ve `rewardedBreak()` çağrılarını devreye alır.
