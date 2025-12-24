let allPosts = [];
let filteredPosts = [];

async function loadPosts() {
  try {
    // Önce veriyi yüklemeyi dene
    try {
      const response = await fetch('data/posts.json');
      if (response.ok) {
        allPosts = await response.json();
      }
    } catch (e) {
      console.log('Fetch hatası, embedded data kullanılacak');
    }
    
    // Eğer allPosts hala boşsa, embedded data kullan
    if (!allPosts || allPosts.length === 0) {
      // posts-data.js'den POSTS_DATA'yı kullan
      if (typeof POSTS_DATA !== 'undefined' && POSTS_DATA.length > 0) {
        allPosts = POSTS_DATA;
        console.log('Embedded data kullanılıyor');
      } else {
        throw new Error('Veri bulunamadı');
      }
    }
    
    if (!Array.isArray(allPosts) || allPosts.length === 0) {
      throw new Error('Posts verisi boş');
    }
    
    filteredPosts = [...allPosts];
    
    // Kategori filtresi varsa uygula
    const selectedCategory = localStorage.getItem('selectedCategory');
    if (selectedCategory) {
      filteredPosts = allPosts.filter(post => post.category === selectedCategory);
      localStorage.removeItem('selectedCategory');
    }
    
    displayPosts();
    displayFeaturedPosts();
  } catch (error) {
    console.error('Makaleler yüklenemedi:', error);
    
    const mainContainer = document.getElementById('mainPostList');
    const featuredContainer = document.getElementById('featuredPosts');
    
    if (mainContainer) {
      mainContainer.innerHTML = `
        <div style="text-align:center; color: #888; padding: 40px;">
          <p style="font-size: 1.2rem; margin-bottom: 20px;">Makaleler yüklenemedi</p>
          <p>Lütfen browser console'u kontrol edin (F12)</p>
          <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 25px; background: #00bcd4; color: white; border: none; border-radius: 25px; cursor: pointer;">Sayfayı Yenile</button>
        </div>
      `;
    }
    
    if (featuredContainer) {
      featuredContainer.innerHTML = '';
    }
  }
}

function displayPosts() {
  const container = document.getElementById('mainPostList');
  
  if (!container) {
    console.error('mainPostList container bulunamadı');
    return;
  }
  
  if (filteredPosts.length === 0) {
    container.innerHTML = '<p style="text-align:center; padding: 40px; color: #888;">Bu kategoriye ait makale bulunamadı.</p>';
    return;
  }
  
  container.innerHTML = filteredPosts.map(post => `
    <article class="post-card" data-post-id="${post.id}" role="link" tabindex="0">
      <a class="post-card-link" href="post.html?id=${post.id}" aria-label="${post.title}">
        <img src="${post.image}" alt="${post.title}">
        <div class="post-content">
          <h3>${post.title}</h3>
          <p>${post.excerpt}</p>
          <div class="post-meta">
            <div class="meta-left">
              <div class="like-container">
                <button class="like-btn" onclick="toggleLike(${post.id}); event.stopPropagation();">
                  <span class="like-icon">❤️</span>
                  <span class="like-count" id="likes-${post.id}">0</span>
                </button>
              </div>
              <div class="reading-time">
                <span>⏱️</span>
                <span>${getReadingTime(post)} dk okuma</span>
              </div>
              <div class="view-count">
                <span>👁️</span>
                <span class="view-num" id="views-${post.id}">0</span>
              </div>
            </div>
            <div class="post-tags">
              <span class="tag">${post.category}</span>
            </div>
          </div>
          <div class="share-buttons">
            <button class="share-btn facebook" onclick="shareOnFacebook('${post.title}'); event.stopPropagation();">
              <span>📘</span> Facebook
            </button>
            <button class="share-btn twitter" onclick="shareOnTwitter('${post.title}'); event.stopPropagation();">
              <span>🐦</span> Twitter
            </button>
            <button class="share-btn linkedin" onclick="shareOnLinkedIn('${post.title}'); event.stopPropagation();">
              <span>💼</span> LinkedIn
            </button>
            <button class="share-btn whatsapp" onclick="shareOnWhatsApp('${post.title}'); event.stopPropagation();">
              <span>🟢</span> WhatsApp
            </button>
            <button class="share-btn telegram" onclick="shareOnTelegram('${post.title}'); event.stopPropagation();">
              <span>📨</span> Telegram
            </button>
            <button class="share-btn copylink" onclick="copyPostLink('${post.id}', '${post.title}'); event.stopPropagation();">
              <span>🔗</span> Linki Kopyala
            </button>
          </div>
          <a href="post.html?id=${post.id}" class="btn" onclick="event.stopPropagation();">Devamını Oku</a>
        </div>
      </a>
    </article>
  `).join('');
  
  // Kartların tamamı tıklanabilir olsun
  initPostCardClicks();
  updateViewCounts();
}

function displayFeaturedPosts() {
  const container = document.getElementById('featuredPosts');
  if (!container) return;
  
  // En popüler 3 makaleyi göster (örnek: ID'ye göre sıralama veya beğeni sayısına göre)
  const featured = allPosts.slice(0, 3);
  
  container.innerHTML = featured.map(post => `
    <article class="post-card featured" data-post-id="${post.id}" style="border: 2px solid #00bcd4;" role="link" tabindex="0">
      <a class="post-card-link" href="post.html?id=${post.id}" aria-label="${post.title}">
        <img src="${post.image}" alt="${post.title}">
        <div class="post-content">
          <div style="background: linear-gradient(135deg, #00bcd4, #4dd0e1); color: white; padding: 5px 10px; border-radius: 15px; display: inline-block; font-size: 0.8rem; margin-bottom: 10px;">ÖNE ÇIKAN</div>
          <h3>${post.title}</h3>
          <p>${post.excerpt}</p>
          <div class="post-meta">
            <div class="meta-left">
              <div class="like-container">
                <button class="like-btn" onclick="toggleLike(${post.id}); event.stopPropagation();">
                  <span class="like-icon">❤️</span>
                  <span class="like-count" id="likes-${post.id}">0</span>
                </button>
              </div>
              <div class="reading-time">
                <span>⏱️</span>
                <span>${getReadingTime(post)} dk</span>
              </div>
            </div>
            <div class="post-tags">
              <span class="tag">${post.category}</span>
            </div>
          </div>
          <div class="share-buttons">
            <button class="share-btn facebook" onclick="shareOnFacebook('${post.title}'); event.stopPropagation();">
              <span>📘</span> Facebook
            </button>
            <button class="share-btn twitter" onclick="shareOnTwitter('${post.title}'); event.stopPropagation();">
              <span>🐦</span> Twitter
            </button>
            <button class="share-btn linkedin" onclick="shareOnLinkedIn('${post.title}'); event.stopPropagation();">
              <span>💼</span> LinkedIn
            </button>
            <button class="share-btn whatsapp" onclick="shareOnWhatsApp('${post.title}'); event.stopPropagation();">
              <span>🟢</span> WhatsApp
            </button>
            <button class="share-btn telegram" onclick="shareOnTelegram('${post.title}'); event.stopPropagation();">
              <span>📨</span> Telegram
            </button>
            <button class="share-btn copylink" onclick="copyPostLink('${post.id}', '${post.title}'); event.stopPropagation();">
              <span>🔗</span> Linki Kopyala
            </button>
          </div>
          <a href="post.html?id=${post.id}" class="btn" onclick="event.stopPropagation();">Devamını Oku</a>
        </div>
      </a>
    </article>
  `).join('');
}

function getReadingTime(post) {
  const words = post.content.split(' ').length;
  const minutes = Math.ceil(words / 200);
  return minutes;
}

function updateViewCounts() {
  const viewCounts = JSON.parse(localStorage.getItem('viewCounts') || '{}');
  
  document.querySelectorAll('.view-num').forEach(el => {
    const parent = el.closest('.post-card');
    if (parent) {
      const postId = parseInt(parent.dataset.postId);
      if (!viewCounts[postId]) {
        viewCounts[postId] = 0;
      }
      viewCounts[postId]++;
      el.textContent = viewCounts[postId];
      localStorage.setItem('viewCounts', JSON.stringify(viewCounts));
    }
  });
}

// Kart tıklanabilirliği
function initPostCardClicks() {
  document.querySelectorAll('.post-card').forEach(card => {
    card.addEventListener('click', (e) => {
      // Eğer buton veya linke tıklanmadıysa kartı yönlendir
      const isButton = e.target.closest('button, a');
      if (isButton) return;
      const postId = card.dataset.postId;
      if (postId) {
        window.location.href = `post.html?id=${postId}`;
      }
    });
  });
}

// Sayfa yüklendiğinde makaleleri yükle
if (document.getElementById('mainPostList') || document.getElementById('featuredPosts')) {
  loadPosts();
}

// Global functions
window.loadPosts = loadPosts;
window.displayPosts = displayPosts;
window.updateViewCounts = updateViewCounts;
