# AI Empire

Tarayıcıda çalışan, Türkçe 3D idle tycoon. `index.html` tek başına oynanır: harici istek, CDN ya da sunucu gerekmez.

- Harita: köprülerle bağlanan 4 ada (Garaj, GPU Vadisi, Soğutma, Hiper Merkez). Her şey haritada dokunarak kurulur ve yükseltilir.
- Ekip: mühendisler tezgahta çalışır, ürünü istife taşır. − / + ile tesislere dağıtılır.
- Hype: Stand-up Çemberi doldurur. %100 olunca duraktaki aday işe alınır ya da beta testine girer (geri bildirim ve nakit).
- Kademe: her tesis 5 adımda büyür, sonra "Kademe atla" ile üretimi sıçrar.
- Anıtlar: geri bildirimle parça parça kurulur, kalıcı bonus verir.
- Bölümler: aynı anda birkaç hedef. Bölüm bitince ekip sınırı büyür, yeni ada açılır.
- Zincir: GPU Madeni (compute) → Rack (veri) → Edge (`$AI`) → Borsa (nakit). Girdi bolsa sinerji, azsa darboğaz.
- 4×4 merge masası A.R.I.A.'yı besler, A.R.I.A. seviyesi kalıcı kâr çarpanıdır.
- AI Çekirdeği 2. kademede Model Damıtma (prestij) açılır.

## Geliştirme

```
npm install
npm run build     # src/ -> index.html
npm run balance   # denge botu, ilerlemenin dakikalarını yazar
npm test          # gerçek dokunuşlarla mobil (390×844) ve masaüstü (1280×720); Playwright gerekir
```

| Dosya | İçerik |
| --- | --- |
| `src/data.js` | Adalar, tesisler, fiyatlar, görevler, hikaye, espriler |
| `src/sim.js` | Ekonomi (DOM'suz) |
| `src/world.js`, `models.js`, `kit.js` | 3D harita, tesis modelleri, karakterler |
| `src/main.js`, `style.css` | Arayüz, dokunma, merge masası, rehber |

3D için [three.js](https://threejs.org) (MIT), yazı tipi Baloo 2 (OFL); ikisi de dosyaya gömülüdür. Tüm modeller ve ikonlar kodla çizilir.
