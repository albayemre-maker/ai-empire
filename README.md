# AI Empire

Tarayıcıda çalışan, Türkçe 3D idle tycoon. `index.html` tek başına oynanır: harici istek, CDN ya da sunucu gerekmez.

- Harita: köprülerle bağlanan 4 ada (Garaj, GPU Vadisi, Soğutma, Hiper Merkez). Her şey haritada dokunarak kurulur ve yükseltilir.
- Ekip: her tesisin altındaki − / + ile mühendisler haritada dağıtılır; 10. ve 25. seviyede yeni yer açılır.
- Zincir: GPU Rig (compute) → Rack (veri) → Edge (`$AI`) → Borsa (nakit). Girdi bolsa sinerji, azsa darboğaz.
- 4×4 merge masası A.R.I.A.'yı besler, A.R.I.A. seviyesi kalıcı kâr çarpanıdır.
- AI Çekirdeği 5. seviyede Model Damıtma (prestij) açılır.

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
