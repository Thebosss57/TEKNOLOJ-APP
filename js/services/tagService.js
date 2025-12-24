// Etiket Servisi
import { collections } from './firebase.js';

export const tagService = {
  // Tüm etiketleri getir
  async getAllTags() {
    if (!collections.tags()) {
      return this.getAllTagsLocal();
    }

    const snapshot = await collections.tags().get();
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  },

  getAllTagsLocal() {
    const posts = JSON.parse(localStorage.getItem('posts') || '[]');
    const tagMap = {};
    
    posts.forEach(post => {
      if (post.tags && Array.isArray(post.tags)) {
        post.tags.forEach(tag => {
          if (!tagMap[tag]) {
            tagMap[tag] = { name: tag, count: 0 };
          }
          tagMap[tag].count++;
        });
      }
    });

    return Object.values(tagMap).sort((a, b) => b.count - a.count);
  },

  // Etiket bulutu için popüler etiketler
  async getPopularTags(limit = 20) {
    const tags = await this.getAllTags();
    return tags
      .sort((a, b) => (b.count || 0) - (a.count || 0))
      .slice(0, limit);
  },

  // Etikete göre makaleleri getir
  async getPostsByTag(tagName) {
    const posts = JSON.parse(localStorage.getItem('posts') || '[]');
    return posts.filter(post => 
      post.tags && Array.isArray(post.tags) && post.tags.includes(tagName)
    );
  }
};

