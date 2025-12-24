document.addEventListener("DOMContentLoaded", () => {
  const postContainer = document.getElementById("postContent");
  const relatedSection = document.getElementById("relatedPosts");

  const urlParams = new URLSearchParams(window.location.search);
  const postId = parseInt(urlParams.get("id"));

  if (!postId) {
    // ID yoksa default olarak ilk makaleyi göster
    postContainer.innerHTML = `
      <article class="post-full" style="padding: 40px; background: white; border-radius: 15px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
        <h1>Yeni Başlayanlar İçin Web Geliştirme Rehberi</h1>
        <div style="color: #888; margin: 20px 0;">
          <span>📅 20 Ekim 2025</span> | 
          <span>👤 Berat Özsoy</span> | 
          <span>📂 Web Geliştirme</span>
        </div>
        <p>Web geliştirme, günümüzde en popüler ve yaratıcı alanlardan biridir. 
        Bu alanda ilerlemek isteyen herkesin temel olarak HTML, CSS ve JavaScript öğrenmesi gerekir.</p>
        <h2>1. HTML: Yapıyı Oluşturmak</h2>
        <p>HTML (HyperText Markup Language), bir web sayfasının iskeletini oluşturur.</p>
        <h2>2. CSS: Görselliği Kazandırmak</h2>
        <p>CSS sayesinde web siteleri daha profesyonel ve estetik görünür.</p>
        <h2>3. JavaScript: Etkileşimi Sağlamak</h2>
        <p>JavaScript, kullanıcıyla etkileşime giren dinamik web sayfaları oluşturmak için kullanılır.</p>
        <a href="index.html" class="btn" style="display: inline-block; margin-top: 20px;">← Ana Sayfaya Dön</a>
      </article>
    `;
    return;
  }

  let posts = [];
  
  // Önce fetch dene
  fetch("data/posts.json")
    .then(res => {
      if (res.ok) return res.json();
      throw new Error('Posts dosyası bulunamadı');
    })
    .then(data => {
      posts = data;
      processPost();
    })
    .catch(err => {
      console.log('Fetch hatası, embedded data kullanılacak');
      if (typeof POSTS_DATA !== 'undefined' && POSTS_DATA.length > 0) {
        posts = POSTS_DATA;
      }
      processPost();
    });

  function processPost() {
    const post = posts.find(p => p.id === postId);

    if (!post) {
      postContainer.innerHTML = `
        <div style="text-align: center; padding: 40px;">
          <p style="color: #888; font-size: 1.2rem;">Yazı bulunamadı.</p>
          <a href="index.html" class="btn" style="margin-top: 20px;">Ana Sayfaya Dön</a>
        </div>
      `;
      return;
    }

    document.title = `${post.title} | Berat Özsoy`;
    if (document.querySelector('meta[name="description"]')) {
      document.querySelector('meta[name="description"]').setAttribute("content", post.metaDescription || post.excerpt);
    }

    postContainer.innerHTML = `
      <article class="post-full" style="padding: 40px; background: white; border-radius: 15px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
        <img src="${post.image}" alt="${post.title}" style="width: 100%; max-height: 400px; object-fit: cover; border-radius: 10px; margin-bottom: 30px;">
        <h1 style="color: #333; margin-bottom: 15px;">${post.title}</h1>
        <div style="color: #888; margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 10px;">
          <span>📅 ${new Date(post.date).toLocaleDateString('tr-TR')}</span> |
          <span>📂 ${post.category}</span>
        </div>
        <div id="postBody" style="line-height: 1.8; color: #555;">${post.content}</div>
        <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #f0f0f0;">
          <a href="index.html" class="btn">← Ana Sayfaya Dön</a>
        </div>
      </article>
    `;

    // İçindekiler (TOC)
    buildToc();
    // Kod bloklarına kopyala butonu
    enhanceCodeBlocks();
    // Yazar kutusu
    renderAuthorBox(post);

    // İlgili makaleleri yükle
    const related = posts.filter(p => p.category === post.category && p.id !== post.id).slice(0, 3);
    
    if (related.length > 0 && relatedSection) {
      relatedSection.innerHTML = `
        <div style="margin-top: 50px; padding: 30px; background: white; border-radius: 15px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
          <h2 style="color: #00bcd4; margin-bottom: 25px;">📚 Benzer Yazılar</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px;">
            ${related.map(rp => `
              <div style="border: 1px solid #eee; border-radius: 10px; overflow: hidden; transition: all 0.3s;" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                <img src="${rp.image}" alt="${rp.title}" style="width: 100%; height: 150px; object-fit: cover;">
                <div style="padding: 15px;">
                  <h3 style="margin: 10px 0; color: #333;">${rp.title}</h3>
                  <p style="color: #888; font-size: 0.9rem;">${rp.excerpt.substring(0, 80)}...</p>
                  <a href="post.html?id=${rp.id}" class="btn" style="margin-top: 10px; display: inline-block;">Oku</a>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
  }

  function buildToc() {
    const toc = document.getElementById('tocBox');
    const body = document.getElementById('postBody');
    if (!toc || !body) return;

    const headings = body.querySelectorAll('h2, h3');
    if (!headings.length) {
      toc.style.display = 'none';
      return;
    }

    let html = '<h3>İçindekiler</h3><ul class="toc-list">';
    headings.forEach((h, idx) => {
      const id = h.id || `toc-${idx}`;
      h.id = id;
      html += `<li class="toc-item toc-${h.tagName.toLowerCase()}"><a href="#${id}">${h.textContent}</a></li>`;
    });
    html += '</ul>';
    toc.innerHTML = html;
  }

  function enhanceCodeBlocks() {
    const body = document.getElementById('postBody');
    if (!body) return;
    body.querySelectorAll('pre').forEach((pre, idx) => {
      pre.style.position = 'relative';
      const btn = document.createElement('button');
      btn.className = 'copy-code-btn';
      btn.type = 'button';
      btn.textContent = 'Kopyala';
      btn.style.position = 'absolute';
      btn.style.top = '8px';
      btn.style.right = '8px';
      btn.style.padding = '6px 10px';
      btn.style.borderRadius = '6px';
      btn.style.border = 'none';
      btn.style.background = '#0ea5e9';
      btn.style.color = '#fff';
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', () => {
        navigator.clipboard.writeText(pre.innerText).then(() => {
          btn.textContent = 'Kopyalandı!';
          setTimeout(() => (btn.textContent = 'Kopyala'), 1200);
        });
      });
      pre.appendChild(btn);
    });
  }

  function renderAuthorBox(post) {
    const box = document.getElementById('authorBox');
    if (!box) return;
    const author = {
      name: 'Berat Özsoy',
      title: 'Yazar & Geliştirici',
      bio: 'Web geliştirme, JS ve modern frontend teknolojileri üzerine yazıyorum.',
      avatar: 'assets/images/profile.jpg',
      socials: [
        { name: 'GitHub', url: 'https://github.com', icon: '🐙' },
        { name: 'LinkedIn', url: 'https://linkedin.com', icon: '💼' },
        { name: 'Twitter', url: 'https://twitter.com', icon: '🐦' }
      ]
    };

    box.innerHTML = `
      <div class="author-box">
        <img src="${author.avatar}" alt="${author.name}" class="author-avatar">
        <div>
          <h3>${author.name}</h3>
          <p class="author-title">${author.title}</p>
          <p class="author-bio">${author.bio}</p>
          <div class="author-socials">
            ${author.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.icon} ${s.name}</a>`).join('')}
          </div>
        </div>
      </div>
    `;
  }
  
  // Yorum sistemi
  const commentForm = document.getElementById("commentForm");
  const commentList = document.getElementById("commentList");

  if (commentForm && commentList) {
    // Yorumları yükle
    function loadComments() {
      const saved = localStorage.getItem("comments");
      const allComments = saved ? JSON.parse(saved) : {};
      const postComments = allComments[postId] || [];

      commentList.innerHTML = "";

      if (postComments.length === 0) {
        commentList.innerHTML = "<p style='text-align: center; color: #888; padding: 20px;'>Henüz yorum yapılmamış. İlk yorumu sen yap!</p>";
        return;
      }

      postComments.forEach(c => {
        const div = document.createElement("div");
        div.style.cssText = "padding: 20px; margin-bottom: 15px; background: white; border-radius: 10px; border-left: 4px solid #00bcd4;";
        div.innerHTML = `
          <div style="font-weight: bold; color: #00bcd4; margin-bottom: 10px;">${c.name}</div>
          <div style="color: #555; margin-bottom: 10px;">${c.text}</div>
          <div style="color: #999; font-size: 0.9rem;">${c.date}</div>
        `;
        commentList.appendChild(div);
      });
    }

    commentForm.addEventListener("submit", e => {
      e.preventDefault();

      const name = document.getElementById("commentName").value.trim();
      const text = document.getElementById("commentText").value.trim();

      if (!name || !text) return;

      const newComment = {
        name,
        text,
        date: new Date().toLocaleString("tr-TR")
      };

      const saved = localStorage.getItem("comments");
      const allComments = saved ? JSON.parse(saved) : {};
      if (!allComments[postId]) allComments[postId] = [];
      allComments[postId].push(newComment);
      localStorage.setItem("comments", JSON.stringify(allComments));

      commentForm.reset();
      loadComments();
    });

    loadComments();
  }
});
