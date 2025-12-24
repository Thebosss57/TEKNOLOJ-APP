// Firebase Configuration ve Servisleri
// Firebase Console'dan aldığınız config değerlerini buraya ekleyin

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Global erişim için window'a ekle
window.firebaseConfig = firebaseConfig;

// Firebase'i sadece config varsa başlat
let firebaseApp = null;
let auth = null;
let db = null;
let storage = null;
let messaging = null;

if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY") {
  try {
    // Firebase SDK'ları yüklü mü kontrol et
    if (typeof firebase !== 'undefined') {
      firebaseApp = firebase.initializeApp(firebaseConfig);
      auth = firebase.auth();
      db = firebase.firestore();
      storage = firebase.storage();
      
      // Messaging için service worker gerekli
      if ('serviceWorker' in navigator) {
        messaging = firebase.messaging();
      }
    }
  } catch (error) {
    console.warn('Firebase başlatılamadı:', error);
  }
}

// Firebase servisleri export et
export { firebaseApp, auth, db, storage, messaging };

// Kullanıcı yönetimi
export const userService = {
  // Mevcut kullanıcıyı al
  getCurrentUser() {
    if (!auth) return null;
    return auth.currentUser;
  },

  // Kullanıcı durumunu dinle
  onAuthStateChanged(callback) {
    if (!auth) {
      callback(null);
      return () => {};
    }
    return auth.onAuthStateChanged(callback);
  },

  // Çıkış yap
  async signOut() {
    if (!auth) return;
    await auth.signOut();
    localStorage.removeItem('currentUser');
    localStorage.setItem('isLoggedIn', 'false');
  }
};

// Firestore koleksiyon referansları
export const collections = {
  posts: () => db?.collection('posts'),
  comments: () => db?.collection('comments'),
  favorites: () => db?.collection('favorites'),
  tags: () => db?.collection('tags'),
  analytics: () => db?.collection('analytics'),
  subscribers: () => db?.collection('subscribers'),
  notifications: () => db?.collection('notifications')
};

