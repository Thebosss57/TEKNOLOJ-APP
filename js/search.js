document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  
  // Kategorileri dinamik olarak yükle
  fetch("data/posts.json")
    .then(res => res.json())
    .then(posts => {
      const categories = ['Tüm Kategoriler', ...new Set(posts.map(p => p.category))];
      
      // Category filter'ı güncelle
      if (categoryFilter) {
        categoryFilter.innerHTML = categories.map(cat => 
          `<option value="${cat === 'Tüm Kategoriler' ? 'all' : cat}">${cat}</option>`
        ).join('');
      }
    })
    .catch(err => console.error("Kategoriler yüklenemedi:", err));

  if (searchInput && categoryFilter) {
    searchInput.addEventListener("input", filterPosts);
    categoryFilter.addEventListener("change", filterPosts);
  }

  function filterPosts() {
    const query = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    
    // Tüm post card'ları bul
    const postCards = document.querySelectorAll('.post-card[data-post-id]');
    
    let visibleCount = 0;
    
    postCards.forEach(card => {
      const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const excerpt = card.querySelector('.post-content > p')?.textContent.toLowerCase() || '';
      const category = card.querySelector('.post-tags .tag')?.textContent || '';
      
      const matchesQuery = !query || title.includes(query) || excerpt.includes(query);
      const matchesCategory = selectedCategory === 'all' || category === selectedCategory;
      
      if (matchesQuery && matchesCategory) {
        card.style.display = 'block';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });
    
    // Eğer sonuç yoksa mesaj göster
    const mainPostList = document.getElementById('mainPostList');
    let noResults = document.querySelector('.no-results-message');
    
    if (visibleCount === 0 && mainPostList) {
      if (!noResults) {
        noResults = document.createElement('p');
        noResults.classList.add('no-results-message');
        noResults.textContent = '😔 Aradığınız kriterlere uygun makale bulunamadı.';
        noResults.style.cssText = 'text-align: center; padding: 40px; color: #888; font-size: 1.2rem;';
        mainPostList.appendChild(noResults);
      }
    } else if (noResults) {
      noResults.remove();
    }
  }
});
