document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById('theme-toggle');
  const currentTheme = localStorage.getItem('theme');
  const scrollTopBtn = document.getElementById("scrollTopBtn");

  // Kullanıcı durumunu kontrol et ve navbar'ı güncelle
  updateNavbarForUser();

  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 60) {
      navbar.classList.add("sticky", "scrolled");
    } else {
      navbar.classList.remove("sticky", "scrolled");
    }
  });

  const scrollBtn = document.getElementById('scrollTopBtn');

window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    scrollBtn.classList.add('visible');
  } else {
    scrollBtn.classList.remove('visible');
  }
});

scrollBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

  scrollBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  if (currentTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
  }

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });

if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 300) {
        scrollTopBtn.style.display = "block";
      } else {
        scrollTopBtn.style.display = "none";
      }
    });

    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }
});

// Navbar'ı kullanıcı durumuna göre güncelle
function updateNavbarForUser() {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const userStr = localStorage.getItem('currentUser');
  
  if (isLoggedIn && userStr) {
    try {
      const user = JSON.parse(userStr);
      const nav = document.querySelector('.navbar nav ul');
      
      if (nav) {
        // "Giris Yap" linkini bul ve değiştir
        const loginLink = nav.querySelector('a[href="giris.html"]');
        if (loginLink) {
          const listItem = loginLink.parentElement;
          
          // Kullanıcı menüsü oluştur
          const userMenu = document.createElement('li');
          userMenu.className = 'user-menu';
          userMenu.innerHTML = `
            <div class="user-dropdown">
              <button class="user-btn">
                <span class="user-name">${user.name}</span>
                <span class="user-icon">👤</span>
              </button>
              <div class="user-dropdown-content">
                <a href="profile.html">Profilim</a>
                <a href="#" onclick="socialAuth.signOut(); return false;">Çıkış Yap</a>
              </div>
            </div>
          `;
          
          listItem.replaceWith(userMenu);
        }
      }
    } catch (e) {
      console.error('Kullanıcı bilgisi yüklenemedi:', e);
    }
  }
}

// Sosyal paylaşım fonksiyonları (genişletilmiş)
function shareOnFacebook(title) {
  const url = window.location.href;
  const text = `${title} - Berat Özsoy Teknoloji Blog`;
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`, '_blank');
}

function shareOnTwitter(title) {
  const url = window.location.href;
  const text = `${title} - @BeratOzsoy`;
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
}

function shareOnLinkedIn(title) {
  const url = window.location.href;
  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
}

function shareOnWhatsApp(title) {
  const url = window.location.href;
  const text = `${title} - Berat Özsoy Teknoloji Blog`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
}

function shareOnTelegram(title) {
  const url = window.location.href;
  const text = `${title} - Berat Özsoy Teknoloji Blog`;
  window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
}

function copyPostLink(postId, title) {
  const url = `${window.location.origin}/post.html?id=${postId}`;
  navigator.clipboard.writeText(url)
    .then(() => alert(`Link kopyalandı: ${title}`))
    .catch(() => alert('Link kopyalanamadı'));
}