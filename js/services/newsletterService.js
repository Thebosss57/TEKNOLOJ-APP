// Newsletter Servisi
import { collections } from './firebase.js';

export const newsletterService = {
  // Abone ol
  async subscribe(email, preferences = {}) {
    if (!email || !this.isValidEmail(email)) {
      throw new Error('Geçerli bir e-posta adresi giriniz');
    }

    if (!collections.subscribers()) {
      return this.subscribeLocal(email, preferences);
    }

    // Zaten abone mi kontrol et
    const existing = await collections.subscribers()
      .where('email', '==', email)
      .limit(1)
      .get();

    if (!existing.empty) {
      throw new Error('Bu e-posta adresi zaten kayıtlı');
    }

    await collections.subscribers().add({
      email,
      preferences: {
        newPosts: preferences.newPosts !== false,
        weeklyDigest: preferences.weeklyDigest || false,
        categories: preferences.categories || []
      },
      subscribedAt: (typeof firebase !== 'undefined' && firebase.firestore)
        ? firebase.firestore.FieldValue.serverTimestamp()
        : new Date().toISOString(),
      isActive: true
    });

    return true;
  },

  subscribeLocal(email, preferences) {
    const subscribers = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
    
    if (subscribers.includes(email)) {
      throw new Error('Bu e-posta adresi zaten kayıtlı');
    }

    subscribers.push({
      email,
      preferences,
      subscribedAt: new Date().toISOString()
    });

    localStorage.setItem('newsletter_subscribers', JSON.stringify(subscribers));
    return true;
  },

  // Abonelikten çık
  async unsubscribe(email) {
    if (!collections.subscribers()) {
      return this.unsubscribeLocal(email);
    }

    const snapshot = await collections.subscribers()
      .where('email', '==', email)
      .limit(1)
      .get();

    if (snapshot.empty) {
      throw new Error('E-posta adresi bulunamadı');
    }

    await snapshot.docs[0].ref.update({
      isActive: false,
      unsubscribedAt: (typeof firebase !== 'undefined' && firebase.firestore)
        ? firebase.firestore.FieldValue.serverTimestamp()
        : new Date().toISOString()
    });

    return true;
  },

  unsubscribeLocal(email) {
    const subscribers = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
    const filtered = subscribers.filter(s => s.email !== email);
    localStorage.setItem('newsletter_subscribers', JSON.stringify(filtered));
    return true;
  },

  // E-posta doğrulama
  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
};

