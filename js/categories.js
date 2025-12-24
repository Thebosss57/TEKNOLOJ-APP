document.addEventListener('DOMContentLoaded', async () => {
  try {
    let posts = [];
    
    try {
      const response = await fetch('data/posts.json');
      if (response.ok) {
        posts = await response.json();
      }
    } catch (e) {
      console.log('Fetch hatası, embedded data kullanılacak');
    }
    
    // Eğer posts boşsa, embedded data kullan
    if (!posts || posts.length === 0) {
      if (typeof POSTS_DATA !== 'undefined' && POSTS_DATA.length > 0) {
        posts = POSTS_DATA;
      }
    }
    
    if (!Array.isArray(posts) || posts.length === 0) {
      throw new Error('Posts verisi geçersiz veya boş');
    }
    
    // Kategorileri grupla
    const categories = {};
    
    posts.forEach(post => {
      if (!categories[post.category]) {
        categories[post.category] = {
          name: post.category,
          count: 0,
          posts: [],
          icon: getCategoryIcon(post.category)
        };
      }
      categories[post.category].count++;
      categories[post.category].posts.push(post);
    });
    
    displayCategories(categories);
  } catch (error) {
    console.error('Kategoriler yüklenemedi:', error);
    const container = document.getElementById('categoriesContainer');
    if (container) {
      container.innerHTML = '<p style="text-align: center; padding: 40px; color: #888;">Kategoriler yüklenemedi. Lütfen sayfayı yenileyin.</p>';
    }
  }
});

function displayCategories(categories) {
  const container = document.getElementById('categoriesContainer');
  const sortedCategories = Object.values(categories).sort((a, b) => b.count - a.count);
  
  container.innerHTML = sortedCategories.map(cat => `
    <div class="category-card" onclick="showCategoryPosts('${cat.name}')" style="
      background: linear-gradient(135deg, #00bcd4, #4dd0e1);
      border-radius: 15px;
      padding: 25px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      color: white;
    " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
      <div style="font-size: 3rem; margin-bottom: 15px;">${cat.icon}</div>
      <h2 style="margin: 10px 0; color: white; font-size: 1.5rem;">${cat.name}</h2>
      <p style="font-size: 1.2rem; opacity: 0.9;">${cat.count} Makale</p>
      <button style="margin-top: 15px; padding: 10px 25px; background: rgba(255,255,255,0.2); border: 2px solid white; border-radius: 25px; color: white; cursor: pointer;">Kategorideki Makaleleri Gör</button>
    </div>
  `).join('');
}

function getCategoryIcon(category) {
  const icons = {
    'Web Geliştirme': '🌐',
    'JavaScript': '⚡',
    'Tasarım': '🎨',
    'Backend': '⚙️',
    'Python': '🐍',
    'Araçlar': '🛠️',
    'React': '⚛️',
    'Node.js': '📦'
  };
  return icons[category] || '📝';
}

function showCategoryPosts(categoryName) {
  // Kategori linklerini localStorage ile saklayıp index.html'e yönlendir
  localStorage.setItem('selectedCategory', categoryName);
  window.location.href = 'index.html';
}

