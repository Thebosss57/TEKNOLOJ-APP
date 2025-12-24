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
    
    // Tarihe göre grupla (ay/yıl)
    const archiveByMonth = {};
    
    posts.forEach(post => {
      const date = new Date(post.date);
      const monthYear = date.toLocaleDateString('tr-TR', { year: 'numeric', month: 'long' });
      
      if (!archiveByMonth[monthYear]) {
        archiveByMonth[monthYear] = [];
      }
      archiveByMonth[monthYear].push(post);
    });
    
    displayArchive(archiveByMonth);
  } catch (error) {
    console.error('Arşiv yüklenemedi:', error);
    const container = document.getElementById('archiveContainer');
    if (container) {
      container.innerHTML = '<p style="text-align: center; padding: 40px; color: #888;">Arşiv yüklenemedi. Lütfen sayfayı yenileyin.</p>';
    }
  }
});

function displayArchive(archiveByMonth) {
  const container = document.getElementById('archiveContainer');
  
  // Tarihleri sırala (yeniden eskiye)
  const sortedMonths = Object.keys(archiveByMonth).sort((a, b) => {
    return new Date(b + ' 1') - new Date(a + ' 1');
  });
  
  container.innerHTML = sortedMonths.map(monthYear => {
    const monthPosts = archiveByMonth[monthYear];
    
    return `
      <div class="archive-month" style="
        margin-bottom: 40px;
        padding: 25px;
        background: linear-gradient(135deg, rgba(0, 188, 212, 0.1), rgba(77, 208, 225, 0.1));
        border-left: 4px solid #00bcd4;
        border-radius: 10px;
      ">
        <h2 style="color: #00bcd4; margin-bottom: 20px; font-size: 1.8rem;">
          📅 ${monthYear} (${monthPosts.length} makale)
        </h2>
        <div style="display: grid; gap: 15px;">
          ${monthPosts.map(post => `
            <div style="
              background: white;
              padding: 20px;
              border-radius: 10px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              box-shadow: 0 2px 5px rgba(0,0,0,0.1);
              transition: all 0.3s;
            " onmouseover="this.style.transform='translateX(10px)'" onmouseout="this.style.transform='translateX(0)'">
              <div style="flex: 1;">
                <h3 style="margin: 0 0 10px 0; color: #333;">${post.title}</h3>
                <p style="margin: 0; color: #888; font-size: 0.9rem;">${post.excerpt}</p>
                <div style="margin-top: 10px;">
                  <span class="tag">${post.category}</span>
                  <span style="color: #999; margin-left: 10px;">${new Date(post.date).toLocaleDateString('tr-TR')}</span>
                </div>
              </div>
              <a href="post.html?id=${post.id}" class="btn" style="margin-left: 20px;">Oku</a>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}

