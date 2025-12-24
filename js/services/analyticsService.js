// Analitik Servisi
import { collections } from './firebase.js';

export const analyticsService = {
  // Sayfa görüntülenme kaydet
  async trackPageView(postId, path = null) {
    const data = {
      postId: postId || 'home',
      path: path || window.location.pathname,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      referrer: document.referrer || 'direct'
    };

    if (!collections.analytics()) {
      // LocalStorage'a kaydet
      const views = JSON.parse(localStorage.getItem('analytics_views') || '[]');
      views.push(data);
      // Son 1000 kaydı tut
      if (views.length > 1000) views.shift();
      localStorage.setItem('analytics_views', JSON.stringify(views));
      return;
    }

    await collections.analytics().add({
      ...data,
      createdAt: (typeof firebase !== 'undefined' && firebase.firestore)
        ? firebase.firestore.FieldValue.serverTimestamp()
        : new Date().toISOString()
    });
  },

  // Okuma süresi kaydet
  async trackReadingTime(postId, seconds) {
    if (!collections.analytics()) {
      const readingTimes = JSON.parse(localStorage.getItem('analytics_reading') || '{}');
      if (!readingTimes[postId]) readingTimes[postId] = [];
      readingTimes[postId].push(seconds);
      localStorage.setItem('analytics_reading', JSON.stringify(readingTimes));
      return;
    }

    await collections.analytics().add({
      type: 'reading_time',
      postId,
      seconds,
      createdAt: (typeof firebase !== 'undefined' && firebase.firestore)
        ? firebase.firestore.FieldValue.serverTimestamp()
        : new Date().toISOString()
    });
  },

  // İstatistikleri getir
  async getStats(postId = null) {
    if (!collections.analytics()) {
      return this.getStatsLocal(postId);
    }

    let query = collections.analytics();
    
    if (postId) {
      query = query.where('postId', '==', postId);
    }

    const snapshot = await query.get();
    const data = snapshot.docs.map(doc => doc.data());

    return {
      totalViews: data.length,
      uniqueViews: new Set(data.map(d => d.path)).size,
      averageReadingTime: this.calculateAverageReadingTime(data)
    };
  },

  getStatsLocal(postId = null) {
    const views = JSON.parse(localStorage.getItem('analytics_views') || '[]');
    const filtered = postId ? views.filter(v => v.postId === postId) : views;
    
    return {
      totalViews: filtered.length,
      uniqueViews: new Set(filtered.map(v => v.path)).size,
      averageReadingTime: 0
    };
  },

  calculateAverageReadingTime(data) {
    const readingTimes = data.filter(d => d.type === 'reading_time');
    if (readingTimes.length === 0) return 0;
    
    const total = readingTimes.reduce((sum, d) => sum + (d.seconds || 0), 0);
    return Math.round(total / readingTimes.length);
  }
};

