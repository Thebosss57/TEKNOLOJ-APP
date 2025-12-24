// Etiket Bulutu Bileşeni
import { tagService } from '../services/tagService.js';

export class TagCloudComponent {
  constructor(containerId) {
    this.containerId = containerId;
    this.tags = [];
  }

  async init() {
    await this.loadTags();
    this.render();
  }

  async loadTags() {
    try {
      this.tags = await tagService.getPopularTags(30);
    } catch (error) {
      console.error('Etiketler yüklenemedi:', error);
      this.tags = [];
    }
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    if (this.tags.length === 0) {
      container.innerHTML = '<p class="no-tags">Henüz etiket bulunmuyor.</p>';
      return;
    }

    // En büyük ve en küçük sayıları bul
    const counts = this.tags.map(t => t.count || 0);
    const maxCount = Math.max(...counts);
    const minCount = Math.min(...counts);
    const range = maxCount - minCount || 1;

    container.innerHTML = `
      <h3>Popüler Etiketler</h3>
      <div class="tag-cloud">
        ${this.tags.map(tag => {
          // Font boyutunu sayıya göre ayarla (0.8em - 1.8em)
          const size = 0.8 + ((tag.count - minCount) / range) * 1.0;
          return `
            <a href="?tag=${encodeURIComponent(tag.name)}" 
               class="tag-cloud-item" 
               style="font-size: ${size}em;"
               data-count="${tag.count}">
              ${this.escapeHtml(tag.name)}
              <span class="tag-count">(${tag.count})</span>
            </a>
          `;
        }).join('')}
      </div>
    `;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

