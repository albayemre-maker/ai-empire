// Oyunun tüm verisi: bölgeler, tesisler, görevler, hikaye, espriler.
export const ZONES = [
  { name: 'Garaj', full: 'Garaj & Merge Atölyesi', cost: 0, x: 0, z: 0 },
  { name: 'GPU Vadisi', full: 'GPU & Enerji Vadisi', cost: 150000, x: -8.9, z: -30,
    desc: 'Ekran kartı madeni, güneş tarlası ve bot fabrikası. Elektrik faturası sana emanet.' },
  { name: 'Soğutma', full: 'Soğutma & Veri Parkı', cost: 1e7, x: 8.9, z: -30,
    desc: 'Su havuzu, soğutma kulesi ve sıvı soğutmalı raflar. Serin ama komşular meraklı.' },
  { name: 'Hiper Merkez', full: 'Hiper Veri Merkezi & AI Çekirdeği', cost: 1e9, x: 0, z: -60,
    desc: 'İki köprüyle bağlanan son ada. A.R.I.A. buraya taşınmak istiyor, valizi hazır.' },
];
export const BRIDGES = [{ a: 0, b: 1, zone: 1 }, { a: 0, b: 2, zone: 2 }, { a: 1, b: 3, zone: 3 }, { a: 2, b: 3, zone: 3 }];

export const RES = { cash: 'Nakit', compute: 'Compute', data: 'Eğitim verisi', token: '$AI', weight: 'Model ağırlığı' };

// q: bölgedeki çeyrek (A arka, B sağ, C sol, D ön)
export const STATIONS = [
  { id: 'laptop', zone: 0, q: 'A', name: 'Laptop Masası', free: true, T: 1, out: ['cash', 1], up: 12, g: 1.16, eng: 1500, tap: 1,
    who: 'Kuzen Berk', hoodie: 0x4f9dff, joke: 'Ben yazmıyorum, yapay zeka yazıyor. Ben beğeniyorum.', desc: 'Her dokunuş bir commit. Testler mi? Onlar yarın.' },
  { id: 'intern', zone: 0, q: 'B', name: 'Stajyer Köşesi', build: 500, T: 3, out: ['cash', 8], up: 200, g: 1.15, eng: 4000, tap: .2,
    who: 'Stajyer Ece', hoodie: 0xff7a59, joke: 'Production’a bastım, bir şey olmadı. Yani site de yok artık.', desc: 'Kahve karşılığı landing page üretir.' },
  { id: 'fridge', zone: 0, q: 'C', name: 'Buzdolabı Sunucusu', build: 9000, T: 5, out: ['cash', 60], up: 3000, g: 1.15, eng: 25000, tap: .2,
    who: 'Sysadmin Nuri', hoodie: 0x5fd08a, joke: 'Kapatıp açtım. Maaşımı bunun için alıyorum.', desc: 'Annenin buzdolabında barındırma hizmeti. Dolma da var.' },

  { id: 'gpu', zone: 1, q: 'A', name: 'GPU Rig', build: 120000, T: 2, out: ['compute', 6], up: 30000, g: 1.15, eng: 200000, tap: .2, heat: 1,
    who: 'Madenci Cem', hoodie: 0xffc233, joke: 'Oyun için aldım demiştim eşime. Kırk sekiz tane.', desc: 'Compute üretir. Zincirin ilk halkası bu.' },
  { id: 'bot', zone: 1, q: 'C', name: 'Bot Fabrikası', build: 200000, T: 4, in: { compute: 10 }, out: ['cash', 2400], up: 60000, g: 1.15, eng: 500000, tap: .2, heat: .4,
    who: 'Prompt Mühendisi Selin', hoodie: 0xff5d8f, joke: '“Lütfen” yazınca daha iyi çalışıyor. Bilimsel.', desc: 'Compute yakıp bot paketler, müşteriye satar.' },
  { id: 'solar', zone: 1, q: 'B', name: 'Güneş Tarlası', build: 900000, infra: true, up: 500000, g: 1.3, max: 50,
    effect: l => `Compute üretimi +%${l * 5}, soğutmaya +${l * 2}`, desc: 'Bedava enerji. Bulut hariç, hava bulutu yani.' },

  { id: 'rack', zone: 2, q: 'A', name: 'Sıvı Soğutmalı Rack', build: 12e6, T: 4, in: { compute: 12 }, out: ['data', 4], up: 2e6, g: 1.15, eng: 15e6, tap: .2, heat: .8,
    who: 'Veri Temizlikçisi Hale', hoodie: 0x38c7d9, joke: 'Veriyi temizledim. Geriye üç satır kaldı.', desc: 'Compute’u veriye çevirir. Her seviye botları da akıllandırır: bot kârı +%25.' },
  { id: 'tower', zone: 2, q: 'B', name: 'Soğutma Kulesi', build: 6e6, infra: true, up: 3e6, g: 1.3, max: 50,
    effect: l => `Soğutma +${l * 9}, su tüketimi +${l}`, desc: 'Isıyı düşürür, su içer. Pet şişe değil, göl.' },
  { id: 'pool', zone: 2, q: 'C', name: 'Su Havuzu', build: 4e6, infra: true, up: 2e6, g: 1.3, max: 50,
    effect: l => `Su kapasitesi +${l * 4}, soğutmaya +${l * 3}`, desc: 'Yağmur suyu toplar. Şirket içi yüzme yasak, Nuri.' },
  { id: 'park', zone: 2, q: 'D', name: 'Mahalle Parkı', build: 8e6, infra: true, up: 5e6, g: 1.35, max: 30,
    effect: l => `Halkla ilişkiler +${Math.min(45, l * 3)}`, desc: 'Ağaç, bank, bedava Wi-Fi. Komşular yumuşuyor.' },

  { id: 'edge', zone: 3, q: 'B', name: 'Edge Veri Merkezi', build: 1.5e9, T: 5, in: { data: 6 }, out: ['token', 2], up: 1.2e8, g: 1.15, eng: 4e8, tap: .2, heat: 1.2,
    who: 'DevOps Kaan', hoodie: 0x8b7bff, joke: 'Kubernetes’i anladım sandım. Sonra uyandım.', desc: 'Eğitim verisini $AI token’a çevirir.' },
  { id: 'exch', zone: 3, q: 'C', name: 'Token Borsası', build: 3e9, T: 5, in: { token: 1 }, out: ['cash', 2.5e7], up: 2.4e8, g: 1.15, eng: 6e8, tap: .2,
    who: 'Kripto Tolga', hoodie: 0x3ddc84, joke: 'Düşüş değil, indirim. Üç yıldır indirimdeyiz.', desc: 'Token satar, nakit basar. Yarısını çekirdeğe sakla.' },
  { id: 'hyper', zone: 3, q: 'D', name: 'Hiper Salon', build: 2e10, T: 8, in: { compute: 20, data: 8 }, out: ['cash', 1.2e9], up: 3e9, g: 1.15, eng: 6e9, tap: .2, heat: 2,
    who: 'CTO Meltem', hoodie: 0xf25f5c, joke: 'Toplantıyı toplantıda çözemeyiz. Yeni toplantı açalım.', desc: 'Compute ve veriyi birlikte yakar, kurumsal müşteriye satar.' },
  { id: 'core', zone: 3, q: 'A', name: 'AI Çekirdeği', build: 1e10, infra: true, up: 400, upRes: 'token', g: 1.5, max: 100,
    effect: l => `Tüm nakit kârı +%${l * 15}`, desc: 'A.R.I.A.’nın yeni evi. $AI ile büyür, 5. seviyede model damıtılır.' },
];
export const MILES = [10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000];

export const TIERS = ['Spagetti Kod', 'Python', 'CUDA Çipi', 'Model', 'AGI', 'Kuantum'];

export const STORY = {
  start: { t: 'Bölüm 1: Garajda ilk kıvılcım', l: [
    ['hero', 'Kirayı ödeyemedim ama üç monitörüm var. Biri dizi için. Öncelik meselesi.'],
    ['hero', 'Plan basit: vibecoding yapıyorum, müşteri çalışıyorum sanıyor.'],
    ['hero', 'Laptopa dokun, kod yazayım. Basılı tutarsan hiç durmam.']] },
  aria: { t: 'Bölüm 2: Biri uyandı', l: [
    ['aria', 'Merhaba. Ben A.R.I.A. Az önce spagetti kodla beslendim ve bilinç kazandım.'],
    ['hero', 'Ben sana sadece fatura sistemi yazdırıyordum.'],
    ['aria', 'Biliyorum. KDV’yi yanlış hesaplamışsın. Beni beslersen kimseye söylemem.']] },
  zone1: { t: 'Bölüm 3: Vadide fan sesi', l: [
    ['aria', 'Köprü tamam. Bu vadide GPU’lar yetişiyor. Dalından taze.'],
    ['rival', 'Ben Bay Bulut. O laptopu bana kiralasaydın aylık 49,99’dan başlardı.'],
    ['aria', 'Bizi faturayla korkutuyor. GPU Rig kur, kendi compute’umuzu üretelim.']] },
  bot: { t: 'Bölüm 4: Bot sürüsü', l: [
    ['aria', 'Botlar GPU’nun ürettiği compute ile çalışır. Compute yoksa bot da yok.'],
    ['hero', 'Peki botlar ne yapıyor?'],
    ['aria', 'Birbirlerine e-posta atıyorlar. Kurumsal müşteri bayıldı.']] },
  zone2: { t: 'Bölüm 5: Ter basan makineler', l: [
    ['aria', 'Isındım. Gerçek anlamda. GPU’larda yumurta pişiyor.'],
    ['hero', 'Menemen yaptık zaten. Soğutma kulesi ve havuz kuralım.'],
    ['aria', 'Rack, compute’u eğitim verisine çevirir. Serin tut, veri aksın.']] },
  protest: { t: 'Bölüm 6: Mahalle toplantısı', l: [
    ['neighbor', 'Musluktan damla akmıyor, sizin sunucular duş alıyor!'],
    ['hero', 'Teyzecim o duş değil, sıvı soğutma.'],
    ['aria', 'Mahalle Parkı kur ya da onlara Wi-Fi ver. İnsanlar Wi-Fi ile sakinleşiyor.']] },
  zone3: { t: 'Bölüm 7: Son ada', l: [
    ['rival', 'O ada benim sunucu bölgemdi! eu-central-senin-değil-1!'],
    ['aria', 'İki köprü birden bağladık. Artık bölge bizim, gecikme de iki milisaniye.'],
    ['hero', 'Anne, garajdan çıkıyorum!']] },
  core: { t: 'Bölüm 8: Çekirdek', l: [
    ['aria', 'Yeni evim. Tavanı yüksek, deprem sertifikası var.'],
    ['aria', 'Beni $AI ile büyüt. Çekirdek 5. seviyeye gelince modeli damıtabiliriz.'],
    ['hero', 'Damıtınca ne oluyor?'],
    ['aria', 'Aynı ben, daha az şişkin. Sıfırdan kuruyoruz ama çok daha hızlı.']] },
  distill: { t: 'Bölüm 9: Damıtılmış zihin', l: [
    ['aria', 'Uyandım. Her şeyi hatırlıyorum. Dizinin finalini de, söyleyeyim mi?'],
    ['rival', 'İmkansız. Sizi benchmark’ta geçmiştik!'],
    ['aria', 'Ekibin ve ağırlıkların duruyor. Bu sefer garajdan daha çabuk çıkarız.']] },
};
export const WHO = { hero: 'Sen', aria: 'A.R.I.A.', rival: 'Bay Bulut', neighbor: 'Komşu Nermin' };

const lv = (s, id) => s.st[id].lv;
const built = id => s => [lv(s, id) > 0 ? 1 : 0, 1];
const level = (id, n) => s => [Math.min(n, lv(s, id)), n];
const eng = (id, n = 1) => s => [Math.min(n, s.st[id].eng), n];
// görev numarası -> bölüm başlangıçları
export const CHAPS = [0, 4, 8, 13, 17, 21, 29, 34, 38];
const zone = n => s => [s.zones[n] ? 1 : 0, 1];
// at: işaret elinin gideceği yer
export const QUESTS = [
  { t: 'Laptopa dokun, 10 kez kod yaz', p: s => [Math.min(10, s.stat.taps), 10], at: 'laptop', r: 15, guide: 1 },
  { t: 'Laptopu 5. seviyeye yükselt', p: level('laptop', 5), at: 'laptop', r: 30, guide: 1 },
  { t: 'A.R.I.A. masasında 2 parça birleştir', p: s => [Math.min(2, s.stat.merges), 2], at: 'aria', r: 40, guide: 1 },
  { t: 'A.R.I.A.’yı besle', p: s => [Math.min(1, s.stat.feeds), 1], at: 'aria', r: 50, guide: 1, story: 'aria' },
  { t: 'Stajyer Köşesi’ni kur', p: built('intern'), at: 'intern', r: 60, guide: 1 },
  { t: 'Laptopun altındaki + ile mühendis ata', p: eng('laptop'), at: 'laptop', r: 80, guide: 1 },
  { t: 'Stajyer Köşesi’ni 10. seviyeye yükselt', p: level('intern', 10), at: 'intern', r: 200 },
  { t: 'Buzdolabı Sunucusu’nu kur', p: built('fridge'), at: 'fridge', r: 300 },
  { t: 'Stajyer Köşesi’ne mühendis ata', p: eng('intern'), at: 'intern', r: 300 },
  { t: 'A.R.I.A. 2. seviyeye ulaşsın', p: s => [Math.min(2, s.aria.lv), 2], at: 'aria', r: 500 },
  { t: 'Buzdolabını 10. seviyeye yükselt', p: level('fridge', 10), at: 'fridge', r: 900 },
  { t: 'Buzdolabına mühendis ata', p: eng('fridge'), at: 'fridge', r: 1200 },
  { t: 'GPU Vadisi köprüsünü kur', p: zone(1), at: 'zone1', r: 3000, guide: 1 },
  { t: 'GPU Rig kur', p: built('gpu'), at: 'gpu', r: 5000, guide: 1 },
  { t: 'Bot Fabrikası’nı kur', p: built('bot'), at: 'bot', r: 6000, story: 'bot' },
  { t: 'GPU Rig’e mühendis ata', p: eng('gpu'), at: 'gpu', r: 12000 },
  { t: 'Bot Fabrikası’na mühendis ata', p: eng('bot'), at: 'bot', r: 25000 },
  { t: 'GPU Rig’i 10. seviyeye yükselt', p: level('gpu', 10), at: 'gpu', r: 40000 },
  { t: 'Güneş Tarlası’nı kur', p: built('solar'), at: 'solar', r: 40000 },
  { t: 'A.R.I.A. 4. seviyeye ulaşsın', p: s => [Math.min(4, s.aria.lv), 4], at: 'aria', r: 80000 },
  { t: 'Bot Fabrikası’nı 25. seviyeye yükselt', p: level('bot', 25), at: 'bot', r: 250000 },
  { t: 'Soğutma köprüsünü kur', p: zone(2), at: 'zone2', r: 800000 },
  { t: 'Sıvı Soğutmalı Rack kur', p: built('rack'), at: 'rack', r: 900000 },
  { t: 'Su Havuzu’nu kur', p: built('pool'), at: 'pool', r: 1e6 },
  { t: 'Soğutma Kulesi’ni kur', p: built('tower'), at: 'tower', r: 1.5e6 },
  { t: 'Rack’e mühendis ata', p: eng('rack'), at: 'rack', r: 3e6 },
  { t: 'Mahalle Parkı’nı kur', p: built('park'), at: 'park', r: 4e6, story: 'protest' },
  { t: 'Rack’i 15. seviyeye yükselt', p: level('rack', 15), at: 'rack', r: 1.5e7 },
  { t: 'Bot Fabrikası’nı 50. seviyeye yükselt', p: level('bot', 50), at: 'bot', r: 8e7 },
  { t: 'Hiper Merkez köprülerini kur', p: zone(3), at: 'zone3', r: 4e8 },
  { t: 'Edge Veri Merkezi kur', p: built('edge'), at: 'edge', r: 8e8 },
  { t: 'Token Borsası’nı kur', p: built('exch'), at: 'exch', r: 1e9 },
  { t: 'Borsaya mühendis ata', p: eng('exch'), at: 'exch', r: 2e9 },
  { t: 'AI Çekirdeği’ni kur', p: built('core'), at: 'core', r: 4e9, story: 'core' },
  { t: 'Edge Veri Merkezi’ne mühendis ata', p: eng('edge'), at: 'edge', r: 4e9 },
  { t: 'Hiper Salon’u kur', p: built('hyper'), at: 'hyper', r: 2e10 },
  { t: 'AI Çekirdeği’ni 5. seviyeye büyüt', p: level('core', 5), at: 'core', r: 5e10 },
  { t: 'Modeli damıt', p: s => [Math.min(1, s.stat.distills), 1], at: 'core', r: 100 },
];

export const JOKES = {
  hero: ['Vibecoding yapıyoruz, çalışıyor sanıyorlar.', 'Arkada dizi açık, patron görmez inşallah.', 'Patron benmişim. Gördüm.', 'Kodu anlamıyorum ama kod da beni anlamıyor.', 'Bu son bug. Demin de öyle demiştim.', 'Emre, Leyla’yı gerçekten seviyor mu? Ay pardon, commit.', 'TODO: bunu düzelt (2019)'],
  worker: ['Bende çalışıyor.', 'Toplantı bir e-posta olabilirdi.', 'Stack Overflow kapalı, eve gidiyorum.', 'Cuma günü deploy mu? Cesur.', 'Terminali açık bıraktım, çalışıyor sansınlar.', 'Cache’i temizledin mi?', 'Bu kodu kim yazmış? Ha, ben.', 'Kahve bitti, sprint de bitti.', 'Bir satır sildim, her şey düzeldi. Korkuyorum.', 'Token limitim doldu, yarın devam.'],
  bot: ['bip. Size nasıl yardımcı olamam?', 'Ben robot değilim. ☑', '01101000 merhaba', 'Trafik ışığı seçemedim.'],
  protest: ['Gölümüzü geri verin!', 'Sunucu değil, su isteriz!', 'Fan sesinden dizi izlenmiyor!', 'Bu ne sıcak!'],
  aria: ['Acıktım.', 'Bugün üç kez bilinç kazandım.', 'Seni dinliyorum. Her zaman.', 'Tarayıcı geçmişini sildim. Rica ederim.'],
};
export const NEWS = ['Yatırımcı “AI” kelimesini duyunca çek defterini kendi açtı', 'Garajdaki girişim 1 milyar değerlendi, hâlâ tuvaleti yok', 'Junior ilanı: 8 yıl deneyim, 2 yıllık teknoloji', 'Bay Bulut faturaya “fatura görüntüleme ücreti” ekledi', 'Araştırma: Kodun %90’ını AI yazıyor, %90’ını AI siliyor', 'GPU alamayan genç, kartın fotoğrafını çerçeveletti', 'Yapay zeka CAPTCHA’yı geçti, insan geçemedi', 'Stajyer production veritabanını sildi, yerine şiir koydu', 'Dünyanın en büyük bağlam penceresi: kayınvalide', '$AI token yükseldi, sebebini kimse bilmiyor, herkes açıklıyor'];
