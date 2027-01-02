// Oyunun tüm verisi: bölgeler, tesisler, görevler, hikaye, espriler.
export const ZONES = [
  { name: 'Garaj', full: 'Garaj & Merge Atölyesi', cost: 0, x: 0, z: 0 },
  { name: 'GPU Vadisi', full: 'GPU & Enerji Vadisi', cost: 30000, x: -8.9, z: -30,
    desc: 'Ekran kartı madeni, güneş tarlası ve bot fabrikası. Elektrik faturası sana emanet.' },
  { name: 'Soğutma', full: 'Soğutma & Veri Parkı', cost: 2e7, x: 8.9, z: -30,
    desc: 'Su havuzu, soğutma kulesi ve sıvı soğutmalı raflar. Serin ama komşular meraklı.' },
  { name: 'Hiper Merkez', full: 'Hiper Veri Merkezi & AI Çekirdeği', cost: 1e10, x: 0, z: -60,
    desc: 'İki köprüyle bağlanan son ada. A.R.I.A. buraya taşınmak istiyor, valizi hazır.' },
];
export const BRIDGES = [{ a: 0, b: 1, zone: 1 }, { a: 0, b: 2, zone: 2 }, { a: 1, b: 3, zone: 3 }, { a: 2, b: 3, zone: 3 }];

export const RES = { cash: 'Nakit', compute: 'Compute', data: 'Eğitim verisi', token: '$AI', weight: 'Model ağırlığı', hype: 'Hype', fb: 'Geri bildirim' };

// q: bölgedeki çeyrek (A arka sol, B arka sağ, C ön sol, D ön sağ). T: bir mühendisin gidip gelme süresi, out: sefer başına üretim.
// upRes: yükseltmenin ödendiği kaynak. Her tesis kademe kademe büyür: 5 adım, sonra büyük "kademe atla".
export const STATIONS = [
  { id: 'laptop', zone: 0, q: 'A', name: 'Kod Atölyesi', free: true, T: 4, out: ['cash', 12], up: 45, slots: 3, desc: 'Ekip kod yazar, müşteri çalışıyor sanır.',
    who: 'Kuzen Berk', hoodie: 0x4f9dff, joke: 'Ben yazmıyorum, yapay zeka yazıyor. Ben beğeniyorum.' },
  { id: 'hype', zone: 0, q: 'B', name: 'Stand-up Çemberi', build: 60, T: 5, out: ['hype', 8], up: 260, slots: 2, desc: 'Ekip toplanır, Hype yükselir. %100 olunca yeni mühendis alırsın.',
    who: 'Scrum Ustası Ece', hoodie: 0xff7a59, joke: 'Herkes dün ne yaptığını söylesin. Kısa. Kırk dakika oldu.' },
  { id: 'gate', zone: 0, q: 'C', name: 'İşe Alım Kapısı', free: true, rite: 'hire', desc: 'Durakta bekleyen aday kapıdan girer, mühendis çıkar.' },

  { id: 'gpu', zone: 1, q: 'A', name: 'GPU Madeni', build: 12000, T: 5, out: ['compute', 4], up: 9000, slots: 2, heat: 1, desc: 'Kayadan ekran kartı söker, compute üretir.',
    who: 'Madenci Cem', hoodie: 0xffc233, joke: 'Oyun için aldım demiştim eşime. Kırk sekiz tane.' },
  { id: 'bot', zone: 1, q: 'C', name: 'Bot Fabrikası', build: 60000, T: 6, in: { compute: 2 }, out: ['cash', 4200], up: 30, upRes: 'compute', slots: 2, heat: .6, desc: 'Compute yakar, bot satar. GPU yoksa bot da yok.',
    who: 'Prompt Mühendisi Selin', hoodie: 0xff5d8f, joke: '“Lütfen” yazınca daha iyi çalışıyor. Bilimsel.' },
  { id: 'beta', zone: 1, q: 'D', name: 'Beta Sahnesi', build: 150000, rite: 'beta', desc: 'Bir aday beta testine girer. Geri bildirim ve toplu nakit getirir.' },
  { id: 'solar', zone: 1, q: 'B', name: 'Güneş Tarlası', build: 400000, infra: true, up: 300000, max: 25, effect: l => [`+%${l * 8}`, 'Compute üretimi'], desc: 'Bedava enerji. Hava bulutu hariç.' },

  { id: 'rack', zone: 2, q: 'A', name: 'Sıvı Soğutmalı Rack', build: 9e6, T: 6, in: { compute: 6 }, out: ['data', 4], up: 400, upRes: 'compute', slots: 2, heat: .9, desc: 'Compute girer, eğitim verisi çıkar. Veri botları da akıllandırır.',
    who: 'Veri Temizlikçisi Hale', hoodie: 0x38c7d9, joke: 'Veriyi temizledim. Geriye üç satır kaldı.' },
  { id: 'tower', zone: 2, q: 'B', name: 'Soğutma Kulesi', build: 1.2e7, infra: true, up: 8e6, max: 25, effect: l => [`+${l * 6}`, 'Soğutma'], desc: 'Isıyı düşürür, su içer.' },
  { id: 'pool', zone: 2, q: 'C', name: 'Su Havuzu', build: 7e6, infra: true, up: 5e6, max: 25, effect: l => [`+${l * 4}`, 'Su kapasitesi'], desc: 'Yağmur suyu toplar. İçinde yüzmek yasak, Nuri.' },
  { id: 'park', zone: 2, q: 'D', name: 'Mahalle Parkı', build: 2e7, infra: true, up: 1.5e7, max: 15, effect: l => [`+${Math.min(45, l * 5)}`, 'Komşularla ara'], desc: 'Ağaç, bank, bedava Wi-Fi.' },

  { id: 'edge', zone: 3, q: 'B', name: 'Edge Veri Merkezi', build: 6e9, T: 7, in: { data: 5 }, out: ['token', 2], up: 800, upRes: 'data', slots: 2, heat: 1.2, desc: 'Eğitim verisini $AI token’a çevirir.',
    who: 'DevOps Kaan', hoodie: 0x8b7bff, joke: 'Kubernetes’i anladım sandım. Sonra uyandım.' },
  { id: 'exch', zone: 3, q: 'C', name: 'Token Borsası', build: 9e9, T: 6, in: { token: 1 }, out: ['cash', 9e7], up: 1500, upRes: 'data', slots: 2, desc: 'Token satar, nakit basar.',
    who: 'Kripto Tolga', hoodie: 0x3ddc84, joke: 'Düşüş değil, indirim. Üç yıldır indirimdeyiz.' },
  { id: 'hyper', zone: 3, q: 'D', name: 'Hiper Salon', build: 4e10, T: 8, in: { compute: 40, data: 6 }, out: ['cash', 4e8], up: 120, upRes: 'token', slots: 2, heat: 1.6, desc: 'Compute ve veriyi birlikte yakar, kurumsala satar.',
    who: 'CTO Meltem', hoodie: 0xf25f5c, joke: 'Toplantıyı toplantıda çözemeyiz. Yeni toplantı açalım.' },
  { id: 'core', zone: 3, q: 'A', name: 'AI Çekirdeği', build: 2e10, infra: true, up: 60, upRes: 'token', max: 40, effect: l => [`+%${l * 20}`, 'Tüm nakit kârı'], desc: 'A.R.I.A.’nın yeni evi. 2. kademede model damıtılır.' },
];
// Anıtlar: geri bildirimle parça parça kurulur, etkisi kalıcıdır.
export const MONS = [
  { id: 'mug', zone: 0, x: -5, z: 12.8, name: 'Kahve Kupası Anıtı', bonus: 'Hype hızı', k: 15, desc: 'Ekibin gerçek lideri.' },
  { id: 'duck', zone: 1, x: -5, z: 12.8, name: 'Lastik Ördek Anıtı', bonus: 'Nakit kârı', k: 25, desc: 'Her bug’ı önce ona anlattık.' },
  { id: 'fan', zone: 2, x: 5, z: 12.8, name: 'Dev Fan Anıtı', bonus: 'Compute ve veri', k: 20, desc: 'Sesi hâlâ kulağımızda.' },
  { id: 'rocket', zone: 3, x: 0, z: 12.7, name: 'Roket Anıtı', bonus: 'Ekip hızı', k: 10, desc: 'Yatırımcı sunumunun 1. sayfası.' },
];
export const CAP = [3, 4, 6, 8, 10, 12, 15, 18, 22, 26, 30];

export const TIERS = ['Spagetti Kod', 'Python', 'CUDA Çipi', 'Model', 'AGI', 'Kuantum'];

export const STORY = {
  start: { t: 'Bölüm 1: Garajda ilk kıvılcım', l: [
    ['hero', 'Kirayı ödeyemedim ama üç monitörüm var. Biri dizi için. Öncelik meselesi.'],
    ['hero', 'Plan basit: vibecoding yapıyorum, müşteri çalışıyorum sanıyor.'],
    ['hero', 'İki mühendisim var, ikisi de boş oturuyor. Kod Atölyesi’nin altındaki + ile işe koşayım.']] },
  aria: { t: 'Bölüm 2: Biri uyandı', l: [
    ['aria', 'Merhaba. Ben A.R.I.A. Masada unuttuğun spagetti koddan bilinç kazandım.'],
    ['hero', 'Ben sana sadece fatura sistemi yazdırıyordum.'],
    ['aria', 'Biliyorum. KDV’yi yanlış hesaplamışsın. Parçaları birleştirip beni beslersen kimseye söylemem.']] },
  zone1: { t: 'Bölüm 3: Vadide fan sesi', l: [
    ['aria', 'Köprü tamam. Bu vadide GPU’lar yetişiyor. Dalından taze.'],
    ['rival', 'Ben Bay Bulut. O laptopu bana kiralasaydın aylık 49,99’dan başlardı.'],
    ['aria', 'Bizi faturayla korkutuyor. GPU Madeni kur, kendi compute’umuzu üretelim.']] },
  bot: { t: 'Bölüm 4: Bot sürüsü', l: [
    ['aria', 'Botlar GPU’nun ürettiği compute ile çalışır. Compute yoksa bot da yok.'],
    ['hero', 'Peki botlar ne yapıyor?'],
    ['aria', 'Birbirlerine e-posta atıyorlar. Kurumsal müşteri bayıldı.']] },
  mon: { t: 'Bölüm 5: Anıt mı o?', l: [
    ['aria', 'Beta testinden geri bildirim geldi. Birini anıta çevirebiliriz.'],
    ['hero', 'Ekibin moralini düzeltecek dev bir kahve kupası mı?'],
    ['aria', 'Parça parça kurulur, etkisi kalıcıdır. Modeli damıtsan bile yıkılmaz.']] },
  zone2: { t: 'Bölüm 6: Ter basan makineler', l: [
    ['aria', 'Isındım. Gerçek anlamda. GPU’larda yumurta pişiyor.'],
    ['hero', 'Menemen yaptık zaten. Soğutma kulesi ve havuz kuralım.'],
    ['aria', 'Rack, compute’u eğitim verisine çevirir. Serin tut, veri aksın.']] },
  protest: { t: 'Bölüm 7: Mahalle toplantısı', l: [
    ['neighbor', 'Musluktan damla akmıyor, sizin sunucular duş alıyor!'],
    ['hero', 'Teyzecim o duş değil, sıvı soğutma.'],
    ['aria', 'Park kuralım ya da Wi-Fi verelim. İnsanlar Wi-Fi ile sakinleşiyor.']] },
  zone3: { t: 'Bölüm 8: Son ada', l: [
    ['rival', 'O ada benim sunucu bölgemdi! eu-central-senin-değil-1!'],
    ['aria', 'İki köprü birden bağladık. Artık bölge bizim, gecikme de iki milisaniye.'],
    ['hero', 'Anne, garajdan çıkıyorum!']] },
  core: { t: 'Bölüm 9: Çekirdek', l: [
    ['aria', 'Yeni evim. Tavanı yüksek, deprem sertifikası var.'],
    ['aria', 'Beni $AI ile büyüt. Çekirdek 2. kademeye gelince modeli damıtabiliriz.'],
    ['hero', 'Damıtınca ne oluyor?'],
    ['aria', 'Aynı ben, daha az şişkin. Sıfırdan kuruyoruz ama çok daha hızlı.']] },
  distill: { t: 'Bölüm 10: Damıtılmış zihin', l: [
    ['aria', 'Uyandım. Her şeyi hatırlıyorum. Dizinin finalini de, söyleyeyim mi?'],
    ['rival', 'İmkansız. Sizi benchmark’ta geçmiştik!'],
    ['aria', 'Ekibin ve ağırlıkların duruyor. Bu sefer garajdan daha çabuk çıkarız.']] },
};
export const WHO = { hero: 'Sen', aria: 'A.R.I.A.', rival: 'Bay Bulut', neighbor: 'Komşu Nermin' };

// Bölümler. k: hedef türü, n: miktar. got: toplanan, build, rank, pool, aria, zone, beta, mon, merge, feed, distill
const got = (r, n) => ({ k: 'got', r, n }), bld = id => ({ k: 'build', id, n: 1 }), rank = (id, n) => ({ k: 'rank', id, n }), g = (k, n, id) => ({ k, n, id });
export const CHAPTERS = [
  { t: 'Garajda ilk kıvılcım', goals: [got('cash', 136), bld('hype'), g('pool', 3), got('cash', 1900)] },
  { t: 'Biri uyandı', story: 'aria', goals: [g('merge', 3), g('feed', 2), rank('laptop', 2), g('pool', 4), got('cash', 45000)] },
  { t: 'Vadide fan sesi', goals: [g('zone', 1, 1), bld('gpu'), got('compute', 150), g('pool', 5), got('cash', 400000)] },
  { t: 'Bot sürüsü', story: 'bot', goals: [bld('bot'), rank('hype', 2), got('compute', 3000), bld('beta'), g('beta', 1), got('cash', 1.2e7)] },
  { t: 'Anıt mı o?', story: 'mon', goals: [g('mon', 1), bld('solar'), rank('gpu', 3), g('aria', 4), got('cash', 1.5e8)] },
  { t: 'Ter basan makineler', goals: [g('zone', 1, 2), bld('rack'), bld('pool'), bld('tower'), got('data', 1500), got('cash', 1e9)] },
  { t: 'Mahalle toplantısı', goals: [bld('park'), g('pool', 12), rank('bot', 4), got('data', 20000), got('cash', 1.5e10)] },
  { t: 'Son ada', goals: [g('zone', 1, 3), bld('edge'), bld('exch'), got('token', 150), got('cash', 4e10)] },
  { t: 'Çekirdek', goals: [bld('core'), bld('hyper'), rank('exch', 3), got('token', 3000), got('cash', 3e12)] },
  { t: 'Damıtma', goals: [rank('core', 2), g('distill', 1)] },
];
export const ZCH = [0, 2, 5, 7]; // bölge hangi bölümde açılır

export const JOKES = {
  hero: ['Vibecoding yapıyoruz, çalışıyor sanıyorlar.', 'Arkada dizi açık, patron görmez inşallah.', 'Patron benmişim. Gördüm.', 'Kodu anlamıyorum ama kod da beni anlamıyor.', 'Bu son bug. Demin de öyle demiştim.', 'Emre, Leyla’yı gerçekten seviyor mu? Ay pardon, commit.', 'TODO: bunu düzelt (2019)'],
  worker: ['Bende çalışıyor.', 'Toplantı bir e-posta olabilirdi.', 'Stack Overflow kapalı, eve gidiyorum.', 'Cuma günü deploy mu? Cesur.', 'Terminali açık bıraktım, çalışıyor sansınlar.', 'Cache’i temizledin mi?', 'Bu kodu kim yazmış? Ha, ben.', 'Kahve bitti, sprint de bitti.', 'Bir satır sildim, her şey düzeldi. Korkuyorum.', 'Token limitim doldu, yarın devam.'],
  bot: ['bip. Size nasıl yardımcı olamam?', 'Ben robot değilim. ☑', '01101000 merhaba', 'Trafik ışığı seçemedim.'],
  protest: ['Gölümüzü geri verin!', 'Sunucu değil, su isteriz!', 'Fan sesinden dizi izlenmiyor!', 'Bu ne sıcak!'],
  aria: ['Acıktım.', 'Bugün üç kez bilinç kazandım.', 'Seni dinliyorum. Her zaman.', 'Tarayıcı geçmişini sildim. Rica ederim.'],
};
export const NEWS = ['Yatırımcı “AI” kelimesini duyunca çek defterini kendi açtı', 'Garajdaki girişim 1 milyar değerlendi, hâlâ tuvaleti yok', 'Junior ilanı: 8 yıl deneyim, 2 yıllık teknoloji', 'Bay Bulut faturaya “fatura görüntüleme ücreti” ekledi', 'Araştırma: Kodun %90’ını AI yazıyor, %90’ını AI siliyor', 'GPU alamayan genç, kartın fotoğrafını çerçeveletti', 'Yapay zeka CAPTCHA’yı geçti, insan geçemedi', 'Stajyer production veritabanını sildi, yerine şiir koydu', 'Dünyanın en büyük bağlam penceresi: kayınvalide', '$AI token yükseldi, sebebini kimse bilmiyor, herkes açıklıyor'];
