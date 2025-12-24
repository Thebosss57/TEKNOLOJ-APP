import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const {
  INSTAGRAM_CLIENT_ID,
  INSTAGRAM_CLIENT_SECRET,
  INSTAGRAM_REDIRECT_URI,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI,
  FACEBOOK_APP_ID,
  FACEBOOK_APP_SECRET,
  FACEBOOK_REDIRECT_URI,
  PORT = 4000,
  ALLOWED_ORIGIN = '*'
} = process.env;

function warnMissing(provider, required = []) {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    console.warn(`⚠️  ${provider} OAuth ayarları eksik: ${missing.join(', ')}`);
  }
}

warnMissing('Instagram', ['INSTAGRAM_CLIENT_ID', 'INSTAGRAM_CLIENT_SECRET', 'INSTAGRAM_REDIRECT_URI']);
warnMissing('Google', ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI']);
warnMissing('Facebook', ['FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET', 'FACEBOOK_REDIRECT_URI']);

const app = express();
app.use(express.json());

const allowedOrigins = ALLOWED_ORIGIN === '*' ? '*' : ALLOWED_ORIGIN.split(',').map((o) => o.trim());
app.use(
  cors({
    origin: allowedOrigins === '*' ? true : allowedOrigins,
    methods: ['POST', 'GET', 'OPTIONS'],
    allowedHeaders: ['Content-Type']
  })
);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

app.post('/api/instagram/exchange', async (req, res) => {
  try {
    const { code, redirectUri } = req.body || {};

    if (!code) {
      return res.status(400).json({ success: false, message: 'code parametresi eksik' });
    }

    if (!INSTAGRAM_CLIENT_ID || !INSTAGRAM_CLIENT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Instagram OAuth yapılandırması eksik. Lütfen .env dosyasını kontrol edin.'
      });
    }

    const redirectTarget = redirectUri || INSTAGRAM_REDIRECT_URI;

    // Instagram Basic Display API - Token Exchange
    const form = new URLSearchParams({
      client_id: INSTAGRAM_CLIENT_ID,
      client_secret: INSTAGRAM_CLIENT_SECRET,
      grant_type: 'authorization_code',
      redirect_uri: redirectTarget,
      code
    });

    const tokenResponse = await axios.post('https://api.instagram.com/oauth/access_token', form, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    const { access_token: accessToken, user_id: userId } = tokenResponse.data;

    if (!accessToken || !userId) {
      throw new Error('Instagram token yanıtında access_token veya user_id bulunamadı');
    }

    // Instagram Basic Display API - User Info
    const profileResponse = await axios.get('https://graph.instagram.com/me', {
      params: {
        fields: 'id,username,account_type,media_count',
        access_token: accessToken
      }
    });

    const profile = profileResponse.data;

    res.json({
      success: true,
      profile: {
        id: profile.id || userId,
        username: profile.username || 'instagram_user',
        name: profile.username || 'Instagram Kullanıcısı',
        picture: null,
        email: `${profile.username || 'user'}@instagram.com`
      }
    });
  } catch (error) {
    console.error('Instagram token değişimi hatası:', error.response?.data || error.message);
    
    let errorMessage = 'Instagram token alma işlemi başarısız';
    if (error.response?.data?.error_message) {
      errorMessage = error.response.data.error_message;
    } else if (error.response?.data?.error) {
      errorMessage = `Instagram API Hatası: ${error.response.data.error.message || error.response.data.error}`;
    }
    
    res.status(500).json({
      success: false,
      message: errorMessage,
      details: error.response?.data || error.message
    });
  }
});

app.post('/api/google/exchange', async (req, res) => {
  try {
    const { code, redirectUri } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, message: 'code parametresi eksik' });
    }

    const redirectTarget = redirectUri || GOOGLE_REDIRECT_URI;

    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectTarget
    });

    const { access_token: accessToken, id_token: idToken } = tokenResponse.data;

    let profile = {};
    if (accessToken) {
      const profileResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      profile = profileResponse.data;
    }

    res.json({
      success: true,
      profile: {
        id: profile.id,
        name: profile.name || profile.given_name || profile.email,
        email: profile.email,
        picture: profile.picture,
        raw: { idToken }
      }
    });
  } catch (error) {
    console.error('Google token değişimi hatası:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Google token alma işlemi başarısız',
      details: error.response?.data || error.message
    });
  }
});

app.post('/api/facebook/exchange', async (req, res) => {
  try {
    const { code, redirectUri } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, message: 'code parametresi eksik' });
    }

    const redirectTarget = redirectUri || FACEBOOK_REDIRECT_URI;

    const tokenResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        client_id: FACEBOOK_APP_ID,
        client_secret: FACEBOOK_APP_SECRET,
        redirect_uri: redirectTarget,
        code
      }
    });

    const { access_token: accessToken } = tokenResponse.data;

    const profileResponse = await axios.get('https://graph.facebook.com/me', {
      params: {
        fields: 'id,name,email,picture',
        access_token: accessToken
      }
    });

    const profile = profileResponse.data;

    res.json({
      success: true,
      profile: {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        picture: profile.picture?.data?.url
      }
    });
  } catch (error) {
    console.error('Facebook token değişimi hatası:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Facebook token alma işlemi başarısız',
      details: error.response?.data || error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Instagram OAuth sunucusu ${PORT} portunda çalışıyor`);
});

