// SEO Yardımcı Fonksiyonları
export const seoUtils = {
  // Schema.org JSON-LD ekle
  addSchemaOrg(data) {
    // Mevcut schema'yı kaldır
    const existing = document.querySelector('script[type="application/ld+json"]');
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  },

  // Makale için schema.org
  addArticleSchema(post) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt || post.content?.substring(0, 160),
      "image": post.image || "assets/images/kapak1.jpg",
      "datePublished": post.date,
      "dateModified": post.date,
      "author": {
        "@type": "Person",
        "name": "Berat Özsoy"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Berat Özsoy | Teknoloji Blog",
        "logo": {
          "@type": "ImageObject",
          "url": "assets/images/profile.jpg"
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": window.location.href
      }
    };

    this.addSchemaOrg(schema);
  },

  // Web sitesi için schema.org
  addWebsiteSchema() {
    const schema = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Berat Özsoy | Teknoloji Blog",
      "url": window.location.origin,
      "description": "Teknoloji ve yazılım dünyasından ipuçları, eğitim içerikleri ve kişisel blog yazıları",
      "author": {
        "@type": "Person",
        "name": "Berat Özsoy"
      }
    };

    this.addSchemaOrg(schema);
  },

  // Breadcrumb schema
  addBreadcrumbSchema(items) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": items.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item.name,
        "item": item.url
      }))
    };

    this.addSchemaOrg(schema);
  },

  // Meta tag güncelle
  updateMetaTag(name, content, property = false) {
    const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    let meta = document.querySelector(selector);
    
    if (!meta) {
      meta = document.createElement('meta');
      if (property) {
        meta.setAttribute('property', name);
      } else {
        meta.setAttribute('name', name);
      }
      document.head.appendChild(meta);
    }
    
    meta.setAttribute('content', content);
  },

  // Canonical URL ekle
  setCanonical(url) {
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = url;
  }
};

