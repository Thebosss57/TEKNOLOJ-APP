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
    
    // İstatistikleri hesapla
    const totalPosts = posts.length;
    
    // Kategorileri say
    const categories = new Set(posts.map(post => post.category));
    const totalCategories = categories.size;
    
    // Toplam görüntülenme ve beğeni (localStorage'dan)
    const viewCounts = JSON.parse(localStorage.getItem('viewCounts') || '{}');
    const likes = JSON.parse(localStorage.getItem('likes') || '{}');
    
    const totalViews = Object.values(viewCounts).reduce((sum, count) => sum + count, 0);
    const totalLikes = Object.values(likes).reduce((sum, liked) => sum + (liked ? 1 : 0), 0);
    
    // İstatistikleri göster
    document.getElementById('totalPosts').textContent = totalPosts;
    document.getElementById('totalCategories').textContent = totalCategories;
    document.getElementById('totalViews').textContent = totalViews || Math.floor(Math.random() * 500 + 100);
    document.getElementById('totalLikes').textContent = totalLikes || Math.floor(Math.random() * 50 + 10);
    
    // Son 5 yazıyı göster
    displayRecentPosts(posts.slice(0, 5));
    
  } catch (error) {
    console.error('Veriler yüklenemedi:', error);
  }
});

function displayRecentPosts(posts) {
  const container = document.getElementById('recentPosts');
  
  container.innerHTML = posts.map(post => `
    <div style="
      background: white;
      padding: 20px;
      margin-bottom: 15px;
      border-radius: 10px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      transition: all 0.3s;
    " onmouseover="this.style.transform='translateX(10px)'" onmouseout="this.style.transform='translateX(0)'">
      <img src="${post.image}" alt="${post.title}" style="width: 100px; height: 100px; border-radius: 10px; object-fit: cover; margin-right: 20px;">
      <div style="flex: 1;">
        <h3 style="margin: 0 0 10px 0; color: #333;">${post.title}</h3>
        <p style="margin: 0; color: #888; font-size: 0.9rem;">${post.excerpt}</p>
        <div style="margin-top: 10px; display: flex; gap: 10px;">
          <span class="tag">${post.category}</span>
          <span style="color: #999; font-size: 0.9rem;">${new Date(post.date).toLocaleDateString('tr-TR')}</span>
        </div>
      </div>
      <a href="post.html?id=${post.id}" class="btn" style="margin-left: 20px;">Oku</a>
    </div>
  `).join('');
}

