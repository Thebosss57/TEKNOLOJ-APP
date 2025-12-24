// Gelişmiş Arama Servisi
export const searchService = {
  // Tam metin arama
  searchPosts(query, filters = {}) {
    const posts = JSON.parse(localStorage.getItem('posts') || '[]');
    const lowerQuery = query.toLowerCase().trim();

    if (!lowerQuery) return posts;

    let results = posts.filter(post => {
      // Başlıkta ara
      const titleMatch = post.title?.toLowerCase().includes(lowerQuery);
      
      // İçerikte ara
      const contentMatch = post.content?.toLowerCase().includes(lowerQuery) ||
                          post.excerpt?.toLowerCase().includes(lowerQuery);
      
      // Kategoride ara
      const categoryMatch = post.category?.toLowerCase().includes(lowerQuery);
      
      // Etiketlerde ara
      const tagMatch = post.tags?.some(tag => 
        tag.toLowerCase().includes(lowerQuery)
      );

      return titleMatch || contentMatch || categoryMatch || tagMatch;
    });

    // Filtreleme
    if (filters.category && filters.category !== 'all') {
      results = results.filter(p => p.category === filters.category);
    }

    if (filters.tags && filters.tags.length > 0) {
      results = results.filter(p => 
        filters.tags.some(tag => p.tags?.includes(tag))
      );
    }

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      results = results.filter(p => new Date(p.date) >= fromDate);
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      results = results.filter(p => new Date(p.date) <= toDate);
    }

    // Sıralama
    const sortBy = filters.sortBy || 'date';
    results.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'title':
          return a.title.localeCompare(b.title, 'tr');
        case 'views':
          return (b.views || 0) - (a.views || 0);
        case 'likes':
          return (b.likes || 0) - (a.likes || 0);
        default:
          return 0;
      }
    });

    return results;
  },

  // Benzer makaleler bul
  findSimilarPosts(postId, limit = 3) {
    const posts = JSON.parse(localStorage.getItem('posts') || '[]');
    const currentPost = posts.find(p => p.id === postId);
    
    if (!currentPost) return [];

    const currentTags = currentPost.tags || [];
    const currentCategory = currentPost.category;

    const scored = posts
      .filter(p => p.id !== postId)
      .map(p => {
        let score = 0;
        
        // Aynı kategori +2
        if (p.category === currentCategory) score += 2;
        
        // Ortak etiketler +1
        const commonTags = (p.tags || []).filter(t => 
          currentTags.includes(t)
        );
        score += commonTags.length;

        return { post: p, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.post);

    return scored;
  }
};

