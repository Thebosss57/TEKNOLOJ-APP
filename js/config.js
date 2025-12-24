// Teknoloji Blog Site Yapılandırması
// Browser ortamı için global config (module export kullanmıyoruz)
window.siteConfig = {
  brandName: "Berat Özsoy | Teknoloji Blog",
  author: "Berat Özsoy",
  email: "beratozsoy@example.com",
  description: "Teknoloji ve yazılım dünyasından ipuçları, eğitim içerikleri ve kişisel blog yazıları."
};

// Ortam tespiti: Development (localhost) veya Production (gerçek domain)
const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const isFileProtocol = window.location.protocol === 'file:';
const API_BASE_URL = isDevelopment ? 'http://localhost:4000' : 'https://yourdomain.com/api'; // Production'da backend URL'inizi yazın

// Sosyal medya OAuth yapılandırmaları
// Production'da otomatik olarak gerçek domain kullanılır, development'ta localhost kullanılır

window.SOCIAL_AUTH_CONFIG = {
  instagram: {
    clientId: 'INSTAGRAM_CLIENT_IDINIZ',
    // Otomatik olarak mevcut domain'i kullanır (production'da gerçek domain, development'ta localhost)
    redirectUri: `${window.location.origin}/instagram-callback.html`,
    scope: 'user_profile,user_media',
    authorizationUrl: 'https://api.instagram.com/oauth/authorize',
    exchangeEndpoint: `${API_BASE_URL}/instagram/exchange`,
    responseType: 'code'
  },
  google: {
    clientId: '160309147526-tev5tb1jos1uqv7j4r8kmeu6tu2m73r2.apps.googleusercontent.com',
    // file:// protokolü için localhost kullan, aksi halde mevcut domain'i kullan
    redirectUri: isFileProtocol ? 'http://localhost:5500/google-callback.html' : `${window.location.origin}/google-callback.html`,
    scope: 'openid email profile',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    exchangeEndpoint: `${API_BASE_URL}/google/exchange`,
    prompt: 'select_account',
    accessType: 'offline',
    includeGrantedScopes: 'true'
  },
  facebook: {
    clientId: 'FACEBOOK_APP_IDINIZ',
    redirectUri: `${window.location.origin}/facebook-callback.html`,
    scope: 'email,public_profile',
    authorizationUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
    exchangeEndpoint: `${API_BASE_URL}/facebook/exchange`,
    display: 'popup'
  }
};

window.SOCIAL_AUTH_DEBUG = false;

