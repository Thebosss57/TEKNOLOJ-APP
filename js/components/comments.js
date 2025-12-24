// Yorum Bileşeni
import { commentService } from '../services/commentService.js';
import { userService } from '../services/firebase.js';

export class CommentsComponent {
  constructor(postId, containerId) {
    this.postId = postId;
    this.containerId = containerId;
    this.comments = [];
  }

  async init() {
    await this.loadComments();
    this.render();
    this.attachEventListeners();
  }

  async loadComments() {
    try {
      this.comments = await commentService.getComments(this.postId);
    } catch (error) {
      console.error('Yorumlar yüklenemedi:', error);
      this.comments = [];
    }
  }

  render() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    const user = userService.getCurrentUser() || 
                 JSON.parse(localStorage.getItem('currentUser') || 'null');

    container.innerHTML = `
      <div class="comments-header">
        <h3>Yorumlar (${this.comments.length})</h3>
      </div>
      
      <div class="comments-list" id="commentsList-${this.postId}">
        ${this.renderComments()}
      </div>

      ${user ? this.renderCommentForm() : this.renderLoginPrompt()}
    `;
  }

  renderComments() {
    if (this.comments.length === 0) {
      return '<p class="no-comments">Henüz yorum yapılmamış. İlk yorumu sen yap!</p>';
    }

    return this.comments
      .filter(c => !c.parentId)
      .map(comment => this.renderComment(comment))
      .join('');
  }

  renderComment(comment) {
    const replies = this.comments.filter(c => c.parentId === comment.id);
    const user = userService.getCurrentUser() || 
                 JSON.parse(localStorage.getItem('currentUser') || 'null');
    const isAuthor = user && (user.uid === comment.authorId || user.id === comment.authorId);
    const isLiked = comment.likedBy?.includes(user?.uid || user?.id);

    return `
      <div class="comment-item" data-comment-id="${comment.id}">
        <div class="comment-header">
          <img src="${comment.authorPhoto || 'https://via.placeholder.com/40'}" 
               alt="${comment.authorName}" class="comment-avatar">
          <div class="comment-author">
            <strong>${comment.authorName}</strong>
            <span class="comment-date">${this.formatDate(comment.createdAt)}</span>
          </div>
        </div>
        <div class="comment-content">${this.escapeHtml(comment.content)}</div>
        <div class="comment-actions">
          <button class="comment-like-btn ${isLiked ? 'liked' : ''}" 
                  data-comment-id="${comment.id}"
                  ${!user ? 'disabled' : ''}>
            <span class="like-icon">${isLiked ? '❤️' : '🤍'}</span>
            <span class="like-count">${comment.likes || 0}</span>
          </button>
          ${user ? `
            <button class="comment-reply-btn" data-comment-id="${comment.id}">
              Yanıtla
            </button>
          ` : ''}
          ${isAuthor ? `
            <button class="comment-delete-btn" data-comment-id="${comment.id}">
              Sil
            </button>
          ` : ''}
        </div>
        ${replies.length > 0 ? `
          <div class="comment-replies">
            ${replies.map(reply => this.renderComment(reply)).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  renderCommentForm() {
    return `
      <form class="comment-form" id="commentForm-${this.postId}">
        <textarea 
          id="commentText-${this.postId}" 
          placeholder="Yorumunuzu yazın..." 
          required
          rows="4"></textarea>
        <div class="comment-form-actions">
          <button type="submit" class="btn btn-primary">Yorum Gönder</button>
        </div>
      </form>
    `;
  }

  renderLoginPrompt() {
    return `
      <div class="comment-login-prompt">
        <p>Yorum yapmak için <a href="giris.html">giriş yapın</a></p>
      </div>
    `;
  }

  attachEventListeners() {
    // Yorum formu
    const form = document.getElementById(`commentForm-${this.postId}`);
    if (form) {
      form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    // Beğeni butonları
    document.querySelectorAll(`.comment-like-btn`).forEach(btn => {
      btn.addEventListener('click', (e) => this.handleLike(e));
    });

    // Yanıtla butonları
    document.querySelectorAll(`.comment-reply-btn`).forEach(btn => {
      btn.addEventListener('click', (e) => this.handleReply(e));
    });

    // Sil butonları
    document.querySelectorAll(`.comment-delete-btn`).forEach(btn => {
      btn.addEventListener('click', (e) => this.handleDelete(e));
    });
  }

  async handleSubmit(e) {
    e.preventDefault();
    const textarea = document.getElementById(`commentText-${this.postId}`);
    const content = textarea.value.trim();

    if (!content || content.length < 3) {
      alert('Yorum en az 3 karakter olmalıdır');
      return;
    }

    try {
      await commentService.addComment(this.postId, content);
      textarea.value = '';
      await this.loadComments();
      this.render();
      this.attachEventListeners();
      this.showNotification('Yorumunuz eklendi!', 'success');
    } catch (error) {
      this.showNotification('Yorum eklenemedi: ' + error.message, 'error');
    }
  }

  async handleLike(e) {
    const commentId = e.currentTarget.dataset.commentId;
    try {
      await commentService.likeComment(commentId);
      await this.loadComments();
      this.render();
      this.attachEventListeners();
    } catch (error) {
      this.showNotification('Beğeni işlemi başarısız: ' + error.message, 'error');
    }
  }

  handleReply(e) {
    const commentId = e.currentTarget.dataset.commentId;
    const commentItem = e.currentTarget.closest('.comment-item');
    // Yanıt formu ekle
    const replyForm = `
      <form class="comment-reply-form" data-parent-id="${commentId}">
        <textarea placeholder="Yanıtınızı yazın..." required rows="3"></textarea>
        <div class="comment-form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Gönder</button>
          <button type="button" class="btn btn-ghost btn-sm cancel-reply">İptal</button>
        </div>
      </form>
    `;
    commentItem.insertAdjacentHTML('beforeend', replyForm);
    
    const form = commentItem.querySelector('.comment-reply-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const content = form.querySelector('textarea').value.trim();
      if (content) {
        try {
          await commentService.addComment(this.postId, content, commentId);
          await this.loadComments();
          this.render();
          this.attachEventListeners();
        } catch (error) {
          this.showNotification('Yanıt eklenemedi: ' + error.message, 'error');
        }
      }
    });

    form.querySelector('.cancel-reply').addEventListener('click', () => {
      form.remove();
    });
  }

  async handleDelete(e) {
    if (!confirm('Bu yorumu silmek istediğinize emin misiniz?')) return;

    const commentId = e.currentTarget.dataset.commentId;
    try {
      await commentService.deleteComment(commentId);
      await this.loadComments();
      this.render();
      this.attachEventListeners();
      this.showNotification('Yorum silindi', 'success');
    } catch (error) {
      this.showNotification('Yorum silinemedi: ' + error.message, 'error');
    }
  }

  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dakika önce`;
    if (hours < 24) return `${hours} saat önce`;
    if (days < 7) return `${days} gün önce`;
    return date.toLocaleDateString('tr-TR');
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

