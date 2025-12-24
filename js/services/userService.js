// Kullanıcı Veritabanı Servisi - Firebase Firestore
// Kullanıcıları Firestore veritabanına kaydeder ve yönetir

class UserService {
  constructor() {
    this.db = null;
    this.initFirestore();
  }

  initFirestore() {
    // Firebase Firestore'u başlat
    if (typeof firebase !== 'undefined' && firebase.firestore) {
      try {
        // Firebase config'i window'dan al (firebase.js tarafından set edilmiş olmalı)
        const firebaseConfig = window.firebaseConfig || {
          apiKey: "YOUR_API_KEY",
          authDomain: "YOUR_AUTH_DOMAIN",
          projectId: "YOUR_PROJECT_ID",
          storageBucket: "YOUR_STORAGE_BUCKET",
          messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
          appId: "YOUR_APP_ID"
        };

        // Firebase zaten başlatılmış mı kontrol et
        let app;
        try {
          app = firebase.app();
          // Firebase zaten başlatılmış, Firestore'u al
          this.db = firebase.firestore();
          console.log('✅ Firestore başarıyla başlatıldı (mevcut Firebase app)');
        } catch (e) {
          // Firebase başlatılmamış, başlat
          if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY") {
            app = firebase.initializeApp(firebaseConfig);
            this.db = firebase.firestore();
            console.log('✅ Firestore başarıyla başlatıldı (yeni Firebase app)');
          } else {
            console.warn('⚠️ Firebase yapılandırması eksik. LocalStorage kullanılacak.');
            return;
          }
        }
      } catch (error) {
        console.warn('⚠️ Firestore başlatılamadı:', error);
      }
    } else {
      console.warn('⚠️ Firebase SDK yüklenmemiş. LocalStorage kullanılacak.');
    }
  }

  // Kullanıcıyı Firestore'a kaydet veya güncelle
  async saveUserToDatabase(userData) {
    if (!this.db) {
      console.warn('Firestore kullanılamıyor, localStorage kullanılıyor');
      return this.saveUserToLocalStorage(userData);
    }

    try {
      const userRef = this.db.collection('users').doc(userData.id);
      
      // Kullanıcı zaten var mı kontrol et
      const userDoc = await userRef.get();
      
      const userRecord = {
        name: userData.name,
        email: userData.email || '',
        photoURL: userData.photoURL || '',
        provider: userData.provider || 'local',
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
        createdAt: userDoc.exists ? userDoc.data().createdAt : firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      if (userDoc.exists) {
        // Kullanıcı var, güncelle
        await userRef.update({
          ...userRecord,
          createdAt: userDoc.data().createdAt // createdAt'i koru
        });
        console.log('✅ Kullanıcı güncellendi:', userData.id);
      } else {
        // Yeni kullanıcı, oluştur
        await userRef.set(userRecord);
        console.log('✅ Yeni kullanıcı kaydedildi:', userData.id);
      }

      // LocalStorage'a da kaydet (offline erişim için)
      this.saveUserToLocalStorage(userData);
      
      return userRecord;
    } catch (error) {
      console.error('Kullanıcı kaydetme hatası:', error);
      // Hata durumunda localStorage'a kaydet
      return this.saveUserToLocalStorage(userData);
    }
  }

  // LocalStorage'a kaydet (fallback)
  saveUserToLocalStorage(userData) {
    localStorage.setItem('currentUser', JSON.stringify(userData));
    localStorage.setItem('isLoggedIn', 'true');
    return userData;
  }

  // Firestore'dan kullanıcı bilgilerini al
  async getUserFromDatabase(userId) {
    if (!this.db) {
      return this.getUserFromLocalStorage();
    }

    try {
      const userDoc = await this.db.collection('users').doc(userId).get();
      
      if (userDoc.exists) {
        const userData = userDoc.data();
        return {
          id: userId,
          name: userData.name,
          email: userData.email,
          photoURL: userData.photoURL,
          provider: userData.provider,
          createdAt: userData.createdAt?.toDate?.() || userData.createdAt,
          lastLogin: userData.lastLogin?.toDate?.() || userData.lastLogin
        };
      }
      
      return null;
    } catch (error) {
      console.error('Kullanıcı getirme hatası:', error);
      return this.getUserFromLocalStorage();
    }
  }

  // LocalStorage'dan kullanıcı bilgilerini al
  getUserFromLocalStorage() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  }

  // Email'e göre kullanıcı ara
  async findUserByEmail(email) {
    if (!this.db) {
      return null;
    }

    try {
      const usersRef = this.db.collection('users');
      const snapshot = await usersRef.where('email', '==', email).limit(1).get();
      
      if (!snapshot.empty) {
        const userDoc = snapshot.docs[0];
        return {
          id: userDoc.id,
          ...userDoc.data()
        };
      }
      
      return null;
    } catch (error) {
      console.error('Email ile kullanıcı arama hatası:', error);
      return null;
    }
  }

  // Provider ve ID'ye göre kullanıcı ara
  async findUserByProvider(provider, providerId) {
    if (!this.db) {
      return null;
    }

    try {
      const usersRef = this.db.collection('users');
      const snapshot = await usersRef
        .where('provider', '==', provider)
        .where('id', '==', providerId)
        .limit(1)
        .get();
      
      if (!snapshot.empty) {
        const userDoc = snapshot.docs[0];
        return {
          id: userDoc.id,
          ...userDoc.data()
        };
      }
      
      return null;
    } catch (error) {
      console.error('Provider ile kullanıcı arama hatası:', error);
      return null;
    }
  }

  // Kullanıcı istatistiklerini al
  async getUserStats(userId) {
    if (!this.db) {
      return null;
    }

    try {
      const userDoc = await this.db.collection('users').doc(userId).get();
      if (!userDoc.exists) {
        return null;
      }

      const userData = userDoc.data();
      
      // Kullanıcının yorum sayısını al
      const commentsRef = this.db.collection('comments');
      const commentsSnapshot = await commentsRef.where('userId', '==', userId).get();
      
      // Kullanıcının favori sayısını al
      const favoritesRef = this.db.collection('favorites');
      const favoritesSnapshot = await favoritesRef.where('userId', '==', userId).get();

      return {
        totalComments: commentsSnapshot.size,
        totalFavorites: favoritesSnapshot.size,
        memberSince: userData.createdAt?.toDate?.() || userData.createdAt,
        lastLogin: userData.lastLogin?.toDate?.() || userData.lastLogin
      };
    } catch (error) {
      console.error('Kullanıcı istatistikleri alma hatası:', error);
      return null;
    }
  }

  // Kullanıcıyı sil (admin işlemi)
  async deleteUser(userId) {
    if (!this.db) {
      console.warn('Firestore kullanılamıyor');
      return false;
    }

    try {
      await this.db.collection('users').doc(userId).delete();
      localStorage.removeItem('currentUser');
      localStorage.removeItem('isLoggedIn');
      console.log('✅ Kullanıcı silindi:', userId);
      return true;
    } catch (error) {
      console.error('Kullanıcı silme hatası:', error);
      return false;
    }
  }
}

// Global instance oluştur
const userService = new UserService();

// Eğer module sistemi kullanılıyorsa export et
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { UserService, userService };
}

