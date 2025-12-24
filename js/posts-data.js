// posts.js dosyası yerine doğrudan veriyi HTML içine gömüyoruz
const POSTS_DATA = [
  {
    "id": 1,
    "title": "HTML ve CSS ile Modern Web Tasarım",
    "date": "2025-10-15",
    "category": "Web Geliştirme",
    "image": "assets/images/kapak1.jpg",
    "excerpt": "HTML ve CSS kullanarak şık, mobil uyumlu web siteleri oluşturmanın temelleri...",
    "content": "<p>HTML, bir web sayfasının iskeletini oluştururken; CSS, bu yapıya stil kazandırır. Modern web tasarımı için temel prensiplerin anlaşılması gerekmektedir.</p><h2>Temel HTML Yapısı</h2><p>Her HTML sayfası DOCTYPE ile başlar ve temel etiketler içerir.</p><h2>CSS ile Stilleştirme</h2><p>CSS, sayfaların görsel tasarımını belirleyen temel teknolojidir.</p>",
    "metaDescription": "Modern web tasarımın temellerini HTML ve CSS ile öğrenin. Responsive, sade ve etkili sayfa yapıları.",
    "metaKeywords": "HTML, CSS, Web Tasarım, Responsive, Frontend"
  },
  {
    "id": 2,
    "title": "JavaScript ile Etkileşimli Sayfalar",
    "date": "2025-10-10",
    "category": "JavaScript",
    "image": "assets/images/kapak2.jpg",
    "excerpt": "Kullanıcı etkileşimlerine tepki veren dinamik sayfalar için temel JS uygulamaları...",
    "content": "<p>JavaScript, web sitelerine dinamiklik kazandırmak için kullanılan bir programlama dilidir. Modern web geliştirmenin vazgeçilmez bir parçasıdır.</p><h2>JavaScript'e Giriş</h2><p>JavaScript ile sayfa öğelerini manipüle edebilir, event'leri yönetebilirsiniz.</p><h2>Pratik Örnekler</h2><p>Form validasyonları, slider'lar ve daha fazlası...</p>"
  },
  {
    "id": 3,
    "title": "React ile Modern Web Uygulamaları",
    "date": "2025-10-05",
    "category": "Web Geliştirme",
    "image": "assets/images/kapak1.jpg",
    "excerpt": "React.js ile component tabanlı uygulama geliştirme ve state management...",
    "content": "<p>React, Facebook tarafından geliştirilen popüler bir JavaScript kütüphanesidir. Component tabanlı yapısı sayesinde modüler ve yeniden kullanılabilir kod yazabilirsiniz.</p><h2>React Nedir?</h2><p>React, kullanıcı arayüzleri oluşturmak için kullanılan bir JavaScript kütüphanesidir.</p><h2>Component Yapısı</h2><p>Her component bağımsız bir parça halinde geliştirilebilir.</p>"
  },
  {
    "id": 4,
    "title": "Node.js ile Backend Geliştirme",
    "date": "2025-09-28",
    "category": "Backend",
    "image": "assets/images/kapak2.jpg",
    "excerpt": "Node.js kullanarak hızlı ve ölçeklenebilir web sunucuları oluşturmanın yolları...",
    "content": "<p>Node.js, JavaScript'i sunucu tarafında çalıştırmamıza olanak sağlar. Async programlama ve event-driven architecture ile güçlü backend uygulamaları geliştirebilirsiniz.</p><h2>Node.js Kurulumu</h2><p>Npm ile paket yönetimi ve modül sistemini öğrenin.</p><h2>Express Framework</h2><p>En popüler Node.js framework'ü ile RESTful API geliştirme.</p>"
  },
  {
    "id": 5,
    "title": "Python ile Veri Bilimi",
    "date": "2025-09-20",
    "category": "Python",
    "image": "assets/images/kapak1.jpg",
    "excerpt": "Pandas, NumPy ve Matplotlib ile veri analizi ve görselleştirme teknikleri...",
    "content": "<p>Python, veri bilimi alanında en popüler programlama dillerinden biridir. Pandas ile veri manipülasyonu, NumPy ile matematiksel işlemler yapabilirsiniz.</p><h2>Veri Analizi</h2><p>Pandas DataFrame ile veri okuma ve analiz etme.</p><h2>Görselleştirme</h2><p>Matplotlib ile profesyonel grafikler oluşturma.</p>"
  },
  {
    "id": 6,
    "title": "Responsive Tasarım Prensipleri",
    "date": "2025-09-15",
    "category": "Tasarım",
    "image": "assets/images/kapak2.jpg",
    "excerpt": "Mobil, tablet ve masaüstü için optimize edilmiş web sayfaları tasarlama...",
    "content": "<p>Responsive design, farklı ekran boyutlarına uyum sağlayan web sayfaları tasarlama sanatıdır. Flexbox ve Grid ile modern layout'lar oluşturarak tüm cihazlarda mükemmel görünüm sağlayabilirsiniz.</p><h2>Media Queries</h2><p>Farklı ekran boyutları için özel stiller tanımlama.</p><h2>Mobile First</h2><p>Önce mobil için tasarlayıp sonra büyük ekranlara uyarlama yaklaşımı.</p>"
  },
  {
    "id": 7,
    "title": "Git & GitHub ile Versiyon Kontrolü",
    "date": "2025-09-10",
    "category": "Araçlar",
    "image": "assets/images/kapak1.jpg",
    "excerpt": "Projelerinde düzenli kalmanın ve işbirliği yapmanın en iyi yolu...",
    "content": "<p>Git, yazılım geliştirmede kullanılan en popüler versiyon kontrol sistemidir. GitHub ile projelerinizi bulutta saklayabilir, açık kaynak katkıları verebilirsiniz.</p><h2>Git Temelleri</h2><p>Commit, branch ve merge işlemleri.</p><h2>GitHub Workflow</h2><p>Pull request, issue ve collaboration best practices.</p>"
  },
  {
    "id": 8,
    "title": "SQL Veritabanı Yönetimi",
    "date": "2025-09-05",
    "category": "Backend",
    "image": "assets/images/kapak2.jpg",
    "excerpt": "MySQL ve PostgreSQL ile veritabanı tasarımı ve sorgu yazma teknikleri...",
    "content": "<p>SQL, ilişkisel veritabanları ile çalışmak için kullanılan standart dildir. Veritabanı tasarımından JOIN işlemlerine kadar kapsamlı bir rehber.</p><h2>Veritabanı Tasarımı</h2><p>Normalizasyon ve ilişki kurma teknikleri.</p><h2>SQL Sorguları</h2><p>SELECT, WHERE, JOIN ve aggregate fonksiyonları.</p>"
  }
];

