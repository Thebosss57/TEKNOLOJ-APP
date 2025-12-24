// Newsletter Bileşeni
import { newsletterService } from '../services/newsletterService.js';

export class NewsletterComponent {
  constructor(containerId) {
    this.containerId = containerId;
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="newsletter-box">
        <div class="newsletter-content">
          <h3>📧 Newsletter'a Abone Ol</h3>
          <p>Yeni makalelerden haberdar olmak için e-posta adresinizi girin.</p>
          <form class="newsletter-form" id="newsletterForm">
            <div class="newsletter-input-group">
              <input 
                type="email" 
                id="newsletterEmail" 
                placeholder="E-posta adresiniz" 
                required>
              <button type="submit" class="btn btn-primary">Abone Ol</button>
            </div>
            <div class="newsletter-preferences" id="newsletterPreferences" style="display: none;">
              <label>
                <input type="checkbox" name="newPosts" checked>
                Yeni makale bildirimleri
              </label>
              <label>
                <input type="checkbox" name="weeklyDigest">
                Haftalık özet
              </label>
            </div>
          </form>
          <div class="newsletter-message" id="newsletterMessage"></div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  attachEventListeners() {
    const form = document.getElementById('newsletterForm');
    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
  }

  async handleSubmit(e) {
    e.preventDefault();
    const emailInput = document.getElementById('newsletterEmail');
    const form = document.getElementById('newsletterForm');
    const email = emailInput.value.trim();
    const messageDiv = document.getElementById('newsletterMessage');

    if (!email) {
      this.showMessage('Lütfen e-posta adresinizi girin', 'error');
      return;
    }

    try {
      const preferences = {
        newPosts: form?.querySelector('[name="newPosts"]')?.checked !== false,
        weeklyDigest: !!form?.querySelector('[name="weeklyDigest"]')?.checked
      };

      await newsletterService.subscribe(email, preferences);
      this.showMessage('Ailemize hoş geldin! 🎉 Aboneliğin başarıyla tamamlandı.', 'success');
      emailInput.value = '';
    } catch (error) {
      this.showMessage(error.message, 'error');
    }
  }

  showMessage(message, type = 'info') {
    const messageDiv = document.getElementById('newsletterMessage');
    if (messageDiv) {
      messageDiv.textContent = message;
      messageDiv.className = `newsletter-message newsletter-message-${type}`;
      messageDiv.style.display = 'block';
      
      setTimeout(() => {
        messageDiv.style.display = 'none';
      }, 5000);
    }
  }
}

