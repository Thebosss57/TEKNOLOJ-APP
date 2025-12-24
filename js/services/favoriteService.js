// Favoriler Servisi - Firestore ile
import { collections, userService } from './firebase.js';

export const favoriteService = {
  // Favorilere ekle/çıkar
  async toggleFavorite(postId) {
    const user = userService.getCurrentUser();
    if (!user) throw new Error('Giriş yapmanız gerekiyor');

    if (!collections.favorites()) {
      return this.toggleFavoriteLocal(postId);
    }

    const favoriteRef = collections.favorites()
      .where('userId', '==', user.uid)
      .where('postId', '==', postId)
      .limit(1);

    const snapshot = await favoriteRef.get();

    if (snapshot.empty) {
      // Favorilere ekle
      await collections.favorites().add({
        userId: user.uid,
        postId,
        createdAt: (typeof firebase !== 'undefined' && firebase.firestore)
          ? firebase.firestore.FieldValue.serverTimestamp()
          : new Date().toISOString()
      });
      return true;
    } else {
      // Favorilerden çıkar
      await snapshot.docs[0].ref.delete();
      return false;
    }
  },

  toggleFavoriteLocal(postId) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const index = favorites.indexOf(postId);
    
    if (index > -1) {
      favorites.splice(index, 1);
      localStorage.setItem('favorites', JSON.stringify(favorites));
      return false;
    } else {
      favorites.push(postId);
      localStorage.setItem('favorites', JSON.stringify(favorites));
      return true;
    }
  },

  // Favori mi kontrol et
  async isFavorite(postId) {
    const user = userService.getCurrentUser();
    if (!user) return false;

    if (!collections.favorites()) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      return favorites.includes(postId);
    }

    const snapshot = await collections.favorites()
      .where('userId', '==', user.uid)
      .where('postId', '==', postId)
      .limit(1)
      .get();

    return !snapshot.empty;
  },

  // Kullanıcının favorilerini getir
  async getUserFavorites() {
    const user = userService.getCurrentUser();
    if (!user) return [];

    if (!collections.favorites()) {
      return JSON.parse(localStorage.getItem('favorites') || '[]');
    }

    const snapshot = await collections.favorites()
      .where('userId', '==', user.uid)
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map(doc => doc.data().postId);
  }
};

