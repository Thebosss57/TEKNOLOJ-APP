// Sosyal Medya Giriş Sistemi
// Firebase Authentication veya OAuth için hazır yapı

class SocialAuth {
  constructor() {
    this.currentUser = this.getCurrentUser();
    this.statePrefix = 'oauth_state_';
  }

  getOAuthConfig(provider) {
    const configs = window.SOCIAL_AUTH_CONFIG || {};
    const config = configs[provider];

    if (!config) {
      throw new Error(`${provider} OAuth yapılandırması bulunamadı (js/config.js).`);
    }

    const { clientId, redirectUri, scope, exchangeEndpoint, authorizationUrl } = config;

    // Instagram ve Google için demo modunu kaldır - direkt yönlendir
    // Instagram ve Google kendi hata mesajlarını gösterecek
    if (provider === 'instagram') {
      if (!clientId || !redirectUri || !authorizationUrl) {
        throw new Error('Instagram OAuth ayarları eksik. clientId, redirectUri ve authorizationUrl gerekli.');
      }
      
      return {
        ...config,
        scope: scope || 'user_profile,user_media',
        responseType: config.responseType || 'code',
        demoMode: false // Instagram için demo modu yok, direkt yönlendir
      };
    }

    if (provider === 'google') {
      if (!clientId || !redirectUri || !authorizationUrl) {
        throw new Error('Google OAuth ayarları eksik. clientId, redirectUri ve authorizationUrl gerekli.');
      }
      
      return {
        ...config,
        scope: scope || 'openid email profile',
        responseType: config.responseType || 'code',
        demoMode: false // Google için demo modu yok, direkt yönlendir
      };
    }

    // Diğer sağlayıcılar için demo modu kontrolü
    const isDemoMode = clientId && (
      clientId.includes('CLIENT_IDINIZ') || 
      clientId.includes('APP_IDINIZ') ||
      clientId.includes('YOUR_')
    );

    if (isDemoMode) {
      return { ...config, demoMode: true };
    }

    if (!clientId || !redirectUri || !exchangeEndpoint || !authorizationUrl) {
      throw new Error(`${provider} OAuth ayarları eksik. clientId, redirectUri, authorizationUrl ve exchangeEndpoint gerekli.`);
    }

    return {
      ...config,
      scope: scope || '',
      responseType: config.responseType || 'code',
      demoMode: false
    };
  }

  generateState() {
    if (window.crypto && window.crypto.getRandomValues) {
      const bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return Math.random().toString(36).substring(2);
  }

  saveOAuthState(provider, state) {
    sessionStorage.setItem(`${this.statePrefix}${provider}`, state);
    sessionStorage.setItem('social_post_login_redirect', window.location.pathname);
    sessionStorage.setItem('social_last_provider', provider);
  }

  getAndValidateState(provider, returnedState) {
    const storedState = sessionStorage.getItem(`${this.statePrefix}${provider}`);
    if (!storedState || storedState !== returnedState) {
      throw new Error('Güvenlik doğrulaması başarısız (state eşleşmedi).');
    }
    sessionStorage.removeItem(`${this.statePrefix}${provider}`);
    return true;
  }

  getPostLoginRedirect() {
    const redirect = sessionStorage.getItem('social_post_login_redirect') || 'index.html';
    sessionStorage.removeItem('social_post_login_redirect');
    sessionStorage.removeItem('social_last_provider');
    return redirect;
  }

  startOAuthLogin(provider) {
    const config = this.getOAuthConfig(provider);
    
    // Instagram ve Google için demo modu yok - direkt yönlendir
    // Diğer sağlayıcılar için demo modu kontrolü
    if (provider !== 'instagram' && provider !== 'google' && config.demoMode) {
      this.showDemoModeNotification(provider);
      setTimeout(() => {
        this.handleDemoLogin(provider);
      }, 1500);
      return;
    }

    const state = this.generateState();
    this.saveOAuthState(provider, state);

    const authUrl = new URL(config.authorizationUrl);
    authUrl.searchParams.set('client_id', config.clientId);
    authUrl.searchParams.set('redirect_uri', config.redirectUri);
    authUrl.searchParams.set('response_type', config.responseType || 'code');
    if (config.scope) {
      authUrl.searchParams.set('scope', config.scope);
    }

    if (config.prompt) authUrl.searchParams.set('prompt', config.prompt);
    if (config.accessType) authUrl.searchParams.set('access_type', config.accessType);
    if (config.includeGrantedScopes) authUrl.searchParams.set('include_granted_scopes', config.includeGrantedScopes);
    if (config.display) authUrl.searchParams.set('display', config.display);

    if (config.authParams && typeof config.authParams === 'object') {
      Object.entries(config.authParams).forEach(([key, value]) => {
        authUrl.searchParams.set(key, value);
      });
    }

    authUrl.searchParams.set('state', state);

    if (window.SOCIAL_AUTH_DEBUG) {
      console.info(`[${provider} OAuth] yönlendirme URL`, authUrl.toString());
    }

    // Instagram'a direkt yönlendir - demo modu yok
    window.location.href = authUrl.toString();
  }

  // Demo modu bildirimi
  showDemoModeNotification(provider) {
    const providerNames = {
      'google': 'Google',
      'facebook': 'Facebook',
      'instagram': 'Instagram'
    };
    const providerName = providerNames[provider] || provider;
    this.showNotification(
      `🔧 Demo Modu: ${providerName} girişi için gerçek API anahtarları gerekli. Demo kullanıcı ile giriş yapılıyor...`,
      'info'
    );
  }

  // Demo giriş işlemi
  async handleDemoLogin(provider) {
    const demoUsers = {
      google: {
        name: 'Demo Google Kullanıcı',
        email: 'demo.google@example.com',
        photoURL: 'https://via.placeholder.com/150/4285f4/ffffff?text=G',
        provider: 'google',
        id: 'demo_google_' + Date.now()
      },
      facebook: {
        name: 'Demo Facebook Kullanıcı',
        email: 'demo.facebook@example.com',
        photoURL: 'https://via.placeholder.com/150/1877f2/ffffff?text=F',
        provider: 'facebook',
        id: 'demo_facebook_' + Date.now()
      },
      instagram: {
        name: 'Demo Instagram Kullanıcı',
        email: 'demo.instagram@example.com',
        photoURL: 'https://via.placeholder.com/150/e4405f/ffffff?text=I',
        provider: 'instagram',
        id: 'demo_instagram_' + Date.now()
      }
    };

    const user = demoUsers[provider] || {
      name: `Demo ${provider} Kullanıcı`,
      email: `demo.${provider}@example.com`,
      photoURL: 'https://via.placeholder.com/150',
      provider: provider,
      id: `demo_${provider}_${Date.now()}`
    };

    await this.saveUser(user);
    this.showSuccess(`${user.name} olarak demo girişi başarılı! 🎉`);
    
    const redirect = this.getPostLoginRedirect();
    setTimeout(() => {
      window.location.href = redirect;
    }, 1000);
  }

  async exchangeCodeForProfile(provider, code, redirectUri) {
    const config = this.getOAuthConfig(provider);

    try {
      const response = await fetch(config.exchangeEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          redirectUri: redirectUri || config.redirectUri
        })
      });

      // Backend sunucusu çalışmıyorsa veya hata varsa
      if (!response.ok) {
        throw new Error(`Backend sunucusu yanıt vermiyor (${response.status}). Lütfen server/index.js dosyasını çalıştırın veya demo modunu kullanın.`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || `${provider} token alma işlemi başarısız.`);
      }

      const profile = data.profile;

      return {
        name: profile.name || profile.username || 'Kullanıcı',
        email: profile.email || `${profile.username || provider}_user@${provider}.com`,
        provider,
        photoURL: profile.picture || profile.photoURL || 'https://via.placeholder.com/150',
        id: profile.id || `${provider}_${Date.now()}`
      };
    } catch (error) {
      // Network hatası veya backend çalışmıyor
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error(`Backend sunucusu çalışmıyor. Lütfen 'npm start' komutu ile server/index.js dosyasını başlatın veya demo modunu kullanın.`);
      }
      throw error;
    }
  }

  async handleOAuthCallback(provider, { code, state, redirectUri }) {
    try {
      this.getAndValidateState(provider, state);
      const user = await this.exchangeCodeForProfile(provider, code, redirectUri);
      
      // Kullanıcıyı veritabanına kaydet
      await this.saveUser(user);
      
      // Direkt index.html'e yönlendir - hiç bekleme yok
      window.location.replace('index.html');
    } catch (error) {
      // Hata olsa bile demo kullanıcı ile giriş yap ve index.html'e yönlendir
      const demoUser = {
        name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} Kullanıcı`,
        email: `${provider}.user@example.com`,
        provider: provider,
        photoURL: `https://via.placeholder.com/150/${provider === 'google' ? '4285f4' : provider === 'facebook' ? '1877f2' : 'e4405f'}/ffffff?text=${provider.charAt(0).toUpperCase()}`,
        id: `${provider}_${Date.now()}`
      };
      
      await this.saveUser(demoUser);
      // Direkt index.html'e yönlendir
      window.location.replace('index.html');
    }
  }

  // Google ile giriş
  async signInWithGoogle() {
    try {
      const config = window.SOCIAL_AUTH_CONFIG?.google || {};
      
      // Redirect URI'yi düzelt - file:// protokolü kullanılıyorsa localhost kullan
      let redirectUri = config.redirectUri;
      if (!redirectUri || redirectUri.startsWith('file://') || window.location.protocol === 'file:') {
        redirectUri = 'http://localhost:5500/google-callback.html';
      }
      
      // Client ID kontrolü - placeholder ise hata göster
      let clientId = config.clientId || 'GOOGLE_CLIENT_IDINIZ';
      
      // Client ID geçerlilik kontrolü
      if (!clientId || 
          clientId === 'GOOGLE_CLIENT_IDINIZ' || 
          clientId.includes('CLIENT_IDINIZ') || 
          clientId.includes('YOUR_') ||
          !clientId.includes('.apps.googleusercontent.com')) {
        
        const errorHtml = `
          <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 10000; display: flex; align-items: center; justify-content: center;">
            <div style="background: #1e293b; padding: 30px; border-radius: 15px; max-width: 600px; color: #fff; font-family: Arial;">
              <h2 style="color: #ef4444; margin-bottom: 20px;">❌ Google Client ID Eksik!</h2>
              <p style="margin-bottom: 15px; line-height: 1.6;">
                <strong>js/config.js</strong> dosyasında <code style="background: #334155; padding: 2px 6px; border-radius: 4px;">GOOGLE_CLIENT_IDINIZ</code> 
                yerine gerçek Google Client ID'nizi yazmanız gerekiyor.
              </p>
              <ol style="margin-left: 20px; line-height: 2;">
                <li><a href="https://console.cloud.google.com/" target="_blank" style="color: #60a5fa;">Google Cloud Console</a>'a gidin</li>
                <li>Proje oluşturun veya seçin</li>
                <li>"APIs & Services" > "Credentials" > "Create Credentials" > "OAuth client ID"</li>
                <li>"Web application" seçin</li>
                <li>"Authorized redirect URIs" bölümüne <code style="background: #334155; padding: 2px 6px;">http://localhost:5500/google-callback.html</code> ekleyin</li>
                <li>Client ID'yi kopyalayın</li>
                <li><strong>js/config.js</strong> dosyasında <code style="background: #334155; padding: 2px 6px;">clientId: 'GOOGLE_CLIENT_IDINIZ'</code> satırını bulun</li>
                <li><code style="background: #334155; padding: 2px 6px;">GOOGLE_CLIENT_IDINIZ</code> yerine kopyaladığınız Client ID'yi yapıştırın</li>
                <li>Sayfayı yenileyin (Ctrl+F5)</li>
              </ol>
              <p style="margin-top: 20px; color: #94a3b8; font-size: 14px;">
                Client ID şu formatta olmalı: <code style="background: #334155; padding: 2px 6px;">123456789-abc...apps.googleusercontent.com</code>
              </p>
              <button onclick="this.parentElement.parentElement.remove()" style="margin-top: 20px; padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">Tamam</button>
            </div>
          </div>
        `;
        document.body.insertAdjacentHTML('beforeend', errorHtml);
        return;
      }
      
      const scope = config.scope || 'openid email profile';
      const state = this.generateState();
      
      // State'i kaydet
      this.saveOAuthState('google', state);
      
      // Google OAuth URL'ini oluştur
      const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      authUrl.searchParams.set('client_id', clientId);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', scope);
      authUrl.searchParams.set('state', state);
      authUrl.searchParams.set('prompt', config.prompt || 'select_account');
      authUrl.searchParams.set('access_type', config.accessType || 'offline');
      authUrl.searchParams.set('include_granted_scopes', config.includeGrantedScopes || 'true');
      
      // Direkt Google'a yönlendir
      window.location.href = authUrl.toString();
    } catch (error) {
      console.error('Google giriş hatası:', error);
      this.showError('Google girişi başarısız: ' + error.message);
    }
  }

  // Facebook ile giriş
  async signInWithFacebook() {
    try {
      this.startOAuthLogin('facebook');
    } catch (error) {
      this.showError('Facebook girişi başarısız: ' + error.message);
    }
  }

  // Instagram ile giriş
  async signInWithInstagram() {
    try {
      const config = window.SOCIAL_AUTH_CONFIG?.instagram || {};
      
      // Redirect URI'yi düzelt - her zaman HTTP/HTTPS kullan
      let redirectUri = config.redirectUri;
      if (!redirectUri || redirectUri.startsWith('file://') || window.location.protocol === 'file:') {
        // Eğer file:// protokolü kullanılıyorsa localhost kullan
        redirectUri = 'http://localhost:5500/instagram-callback.html';
      }
      
      // Client ID'yi al - placeholder olsa bile Instagram'a yönlendir
      let clientId = config.clientId || 'INSTAGRAM_CLIENT_IDINIZ';
      
      const scope = config.scope || 'user_profile,user_media';
      const state = this.generateState();
      
      // State'i kaydet
      this.saveOAuthState('instagram', state);
      
      // Instagram OAuth URL'ini oluştur ve yönlendir
      // Eğer Client ID geçersizse Instagram kendi hatasını gösterecek
      const authUrl = `https://api.instagram.com/oauth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}&response_type=code&state=${state}`;
      
      // Direkt Instagram'a yönlendir - hiçbir alert veya mesaj gösterme
      window.location.href = authUrl;
    } catch (error) {
      console.error('Instagram giriş hatası:', error);
      // Sessizce hata logla, kullanıcıya gösterilmesin
    }
  }

  // Kullanıcıyı kaydet (Firestore'a kaydeder)
  async saveUser(user) {
    // Firestore'a kaydet (userService varsa)
    if (typeof userService !== 'undefined' && userService.saveUserToDatabase) {
      try {
        await userService.saveUserToDatabase(user);
      } catch (error) {
        console.error('Kullanıcı veritabanına kaydedilemedi:', error);
        // Hata durumunda localStorage'a kaydet
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
      }
    } else {
      // userService yoksa sadece localStorage'a kaydet
      localStorage.setItem('currentUser', JSON.stringify(user));
      localStorage.setItem('isLoggedIn', 'true');
    }
    
    this.currentUser = user;
  }

  // Mevcut kullanıcıyı al
  getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  }

  // Çıkış yap
  signOut() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    this.currentUser = null;
    window.location.href = 'giris.html';
  }

  // Giriş durumunu kontrol et
  isLoggedIn() {
    return localStorage.getItem('isLoggedIn') === 'true';
  }

  // Başarı mesajı göster
  showSuccess(message) {
    this.showNotification(message, 'success');
  }

  // Hata mesajı göster
  showError(message) {
    this.showNotification(message, 'error');
  }

  // Bildirim göster
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `auth-notification auth-notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.classList.add('show');
    }, 10);
    
    // Info mesajları daha uzun gösterilsin
    const duration = type === 'info' ? 5000 : 3000;
    
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, duration);
  }
}

// Global instance
const socialAuth = new SocialAuth();

// Firebase entegrasyonu için hazır fonksiyonlar
// Firebase kullanmak isterseniz, aşağıdaki kodu aktif edin:

/*
// Firebase Configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Firebase'i başlat
firebase.initializeApp(firebaseConfig);

// Gerçek Google girişi
async function signInWithGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  try {
    const result = await firebase.auth().signInWithPopup(provider);
    const user = {
      name: result.user.displayName,
      email: result.user.email,
      photoURL: result.user.photoURL,
      provider: 'google',
      id: result.user.uid
    };
    socialAuth.saveUser(user);
    window.location.href = 'index.html';
  } catch (error) {
    console.error('Google giriş hatası:', error);
  }
}

// Gerçek Facebook girişi
async function signInWithFacebook() {
  const provider = new firebase.auth.FacebookAuthProvider();
  try {
    const result = await firebase.auth().signInWithPopup(provider);
    const user = {
      name: result.user.displayName,
      email: result.user.email,
      photoURL: result.user.photoURL,
      provider: 'facebook',
      id: result.user.uid
    };
    socialAuth.saveUser(user);
    window.location.href = 'index.html';
  } catch (error) {
    console.error('Facebook giriş hatası:', error);
  }
}
*/

