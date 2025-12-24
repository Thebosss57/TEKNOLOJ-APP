// Yorum Servisi - Firestore ile
import { collections, userService } from './firebase.js';

export const commentService = {
  // Yorum ekle
  async addComment(postId, content, parentId = null) {
    const user = userService.getCurrentUser();
    if (!user) throw new Error('Giriş yapmanız gerekiyor');
    if (!content || content.trim().length < 3) {
      throw new Error('Yorum en az 3 karakter olmalıdır');
    }

    if (!collections.comments()) {
      // Firebase yoksa localStorage'a kaydet
      return this.addCommentLocal(postId, content, parentId);
    }

    const commentData = {
      postId,
      content: content.trim(),
      authorId: user.uid,
      authorName: user.displayName || 'Anonim',
      authorPhoto: user.photoURL || '',
      parentId: parentId || null,
      createdAt: (typeof firebase !== 'undefined' && firebase.firestore) 
        ? firebase.firestore.FieldValue.serverTimestamp() 
        : new Date().toISOString(),
      updatedAt: (typeof firebase !== 'undefined' && firebase.firestore)
        ? firebase.firestore.FieldValue.serverTimestamp()
        : new Date().toISOString(),
      likes: 0,
      likedBy: [],
      isApproved: true // Admin onayı için false yapılabilir
    };

    const docRef = await collections.comments().add(commentData);
    return { id: docRef.id, ...commentData };
  },

  // LocalStorage fallback
  addCommentLocal(postId, content, parentId = null) {
    const comments = JSON.parse(localStorage.getItem('comments') || '{}');
    const commentId = 'local_' + Date.now();
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');

    const comment = {
      id: commentId,
      postId,
      content: content.trim(),
      authorId: user.id || 'anonymous',
      authorName: user.name || 'Anonim',
      authorPhoto: user.photoURL || '',
      parentId: parentId || null,
      createdAt: new Date().toISOString(),
      likes: 0,
      likedBy: []
    };

    if (!comments[postId]) comments[postId] = [];
    comments[postId].push(comment);
    localStorage.setItem('comments', JSON.stringify(comments));
    return comment;
  },

  // Yorumları getir
  async getComments(postId) {
    if (!collections.comments()) {
      return this.getCommentsLocal(postId);
    }

    const snapshot = await collections.comments()
      .where('postId', '==', postId)
      .where('isApproved', '==', true)
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  },

  getCommentsLocal(postId) {
    const comments = JSON.parse(localStorage.getItem('comments') || '{}');
    return comments[postId] || [];
  },

  // Yorum beğen
  async likeComment(commentId) {
    const user = userService.getCurrentUser();
    if (!user) throw new Error('Giriş yapmanız gerekiyor');

    if (!collections.comments()) {
      return this.likeCommentLocal(commentId);
    }

    const commentRef = collections.comments().doc(commentId);
    const commentDoc = await commentRef.get();
    
    if (!commentDoc.exists) throw new Error('Yorum bulunamadı');

    const comment = commentDoc.data();
    const likedBy = comment.likedBy || [];
    const isLiked = likedBy.includes(user.uid);

    if (isLiked) {
      await commentRef.update({
        likes: (typeof firebase !== 'undefined' && firebase.firestore)
          ? firebase.firestore.FieldValue.increment(-1)
          : (comment.likes || 0) - 1,
        likedBy: (typeof firebase !== 'undefined' && firebase.firestore)
          ? firebase.firestore.FieldValue.arrayRemove(user.uid)
          : likedBy.filter(id => id !== user.uid)
      });
      return false;
    } else {
      await commentRef.update({
        likes: (typeof firebase !== 'undefined' && firebase.firestore)
          ? firebase.firestore.FieldValue.increment(1)
          : (comment.likes || 0) + 1,
        likedBy: (typeof firebase !== 'undefined' && firebase.firestore)
          ? firebase.firestore.FieldValue.arrayUnion(user.uid)
          : [...likedBy, user.uid]
      });
      return true;
    }
  },

  likeCommentLocal(commentId) {
    const comments = JSON.parse(localStorage.getItem('comments') || '{}');
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    for (const postId in comments) {
      const comment = comments[postId].find(c => c.id === commentId);
      if (comment) {
        const isLiked = comment.likedBy?.includes(user.id);
        if (isLiked) {
          comment.likes = (comment.likes || 0) - 1;
          comment.likedBy = comment.likedBy.filter(id => id !== user.id);
        } else {
          comment.likes = (comment.likes || 0) + 1;
          comment.likedBy = [...(comment.likedBy || []), user.id];
        }
        localStorage.setItem('comments', JSON.stringify(comments));
        return !isLiked;
      }
    }
    return false;
  },

  // Yorum sil
  async deleteComment(commentId) {
    const user = userService.getCurrentUser();
    if (!user) throw new Error('Giriş yapmanız gerekiyor');

    if (!collections.comments()) {
      return this.deleteCommentLocal(commentId);
    }

    const commentRef = collections.comments().doc(commentId);
    const commentDoc = await commentRef.get();
    
    if (!commentDoc.exists) throw new Error('Yorum bulunamadı');
    if (commentDoc.data().authorId !== user.uid) {
      throw new Error('Bu yorumu silemezsiniz');
    }

    await commentRef.delete();
    return true;
  },

  deleteCommentLocal(commentId) {
    const comments = JSON.parse(localStorage.getItem('comments') || '{}');
    for (const postId in comments) {
      comments[postId] = comments[postId].filter(c => c.id !== commentId);
    }
    localStorage.setItem('comments', JSON.stringify(comments));
    return true;
  }
};

