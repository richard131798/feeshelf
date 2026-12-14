(() => {
  try {
    const host = (window.location.hostname || '').toLowerCase().replace(/^www\./, '');
    const url = window.location.href || '';

    const parsePrice = (raw) => {
      if (raw === null || raw === undefined) return null;
      if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0 && raw < 1000000) {
        return Math.round(raw * 100) / 100;
      }
      const str = String(raw).replace(/\s+/g, ' ').trim();
      if (!str) return null;
      const m = str.match(/(?:US\s*)?\$?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/);
      if (!m) return null;
      const val = parseFloat(m[1].replace(/,/g, ''));
      if (!Number.isFinite(val) || val <= 0 || val >= 1000000) return null;
      return Math.round(val * 100) / 100;
    };

    const textFromSelectors = (selectors) => {
      for (const sel of selectors) {
        try {
          const el = document.querySelector(sel);
          if (!el) continue;
          const val = el.getAttribute('content') || el.getAttribute('data-price') || el.textContent || '';
          const clean = val.replace(/\s+/g, ' ').trim();
          if (clean) return clean;
        } catch {}
      }
      return '';
    };

    const priceFromSelectors = (selectors) => {
      for (const sel of selectors) {
        try {
          const els = document.querySelectorAll(sel);
          for (const el of els) {
            const raw = el.getAttribute('content') || el.getAttribute('value') || el.textContent || '';
            const p = parsePrice(raw);
            if (p !== null) return p;
          }
        } catch {}
      }
      return null;
    };

    const extractJsonLdProduct = () => {
      const scripts = document.querySelectorAll('script[type="application/ld+json"]');
      const visit = (node) => {
        if (!node || typeof node !== 'object') return null;
        if (Array.isArray(node)) {
          for (const item of node) {
            const found = visit(item);
            if (found) return found;
          }
          return null;
        }
        const t = node['@type'];
        const isProduct = Array.isArray(t) ? t.includes('Product') : t === 'Product';
        if (isProduct && node.offers) {
          const offers = Array.isArray(node.offers) ? node.offers[0] : node.offers;
          const price = parsePrice(offers?.price ?? offers?.lowPrice ?? offers?.highPrice);
          if (price !== null) {
            return {
              price,
              title: typeof node.name === 'string' ? node.name.trim() : '',
            };
          }
        }
        if (node['@graph']) return visit(node['@graph']);
        return null;
      };
      for (const s of scripts) {
        try {
          const parsed = JSON.parse(s.textContent || '');
          const hit = visit(parsed);
          if (hit) return hit;
        } catch {}
      }
      return null;
    };

    let platform = '';
    let platformLabel = '';
    let price = null;
    let title = '';

    if (/(^|\.)ebay\.(com|co\.uk|ca|com\.au)$/.test(host)) {
      platform = 'ebay';
      platformLabel = 'eBay';
      price = priceFromSelectors([
        '.x-price-primary .ux-textspans',
        '[data-testid="x-price-primary"] .ux-textspans',
        '#prcIsum',
        '#mm-saleDscPrc',
        '[itemprop="price"]',
      ]);
      title = textFromSelectors([
        'h1.x-item-title__mainTitle .ux-textspans',
        'h1.x-item-title__mainTitle',
        '#itemTitle',
        'h1',
      ]);
    } else if (/(^|\.)etsy\.com$/.test(host)) {
      platform = 'etsy';
      platformLabel = 'Etsy';
      price = priceFromSelectors([
        '[data-buy-box-region="price"] p',
        '[data-selector="price-only"] span',
        'meta[property="product:price:amount"]',
        '[itemprop="price"]',
      ]);
      title = textFromSelectors([
        'h1[data-buy-box-listing-title]',
        'h1.wt-text-body-01',
        'h1',
      ]);
    } else if (/(^|\.)poshmark\.(com|ca)$/.test(host)) {
      platform = 'poshmark';
      platformLabel = 'Poshmark';
      price = priceFromSelectors([
        '[data-test="listing-price"]',
        '.listing__ipad-centered .h1',
        '.listing__price',
        'meta[property="product:price:amount"]',
      ]);
      title = textFromSelectors([
        '[data-test="listing-title"]',
        'h1.listing__title-container',
        'h1',
      ]);
    } else if (/(^|\.)mercari\.com$/.test(host)) {
      platform = 'mercari';
      platformLabel = 'Mercari';
      price = priceFromSelectors([
        '[data-testid="ItemPrice"]',
        'meta[property="product:price:amount"]',
        '[itemprop="price"]',
      ]);
      title = textFromSelectors([
        '[data-testid="ItemName"]',
        'h1',
      ]);
    } else if (/(^|\.)depop\.com$/.test(host)) {
      platform = 'depop';
      platformLabel = 'Depop';
      price = priceFromSelectors([
        '[data-testid="fullPrice"]',
        '[aria-label*="Price"]',
        'meta[property="product:price:amount"]',
        '[itemprop="price"]',
      ]);
      title = textFromSelectors([
        '[data-testid="product__description"] p',
        'h1',
      ]);
    } else if (/(^|\.)amazon\.(com|ca|co\.uk)$/.test(host)) {
      platform = 'amazon';
      platformLabel = 'Amazon';
      price = priceFromSelectors([
        '#corePriceDisplay_desktop_feature_div .priceToPay .a-offscreen',
        '#corePrice_feature_div .a-offscreen',
        '.a-price.priceToPay .a-offscreen',
        '#priceblock_ourprice',
        '#priceblock_dealprice',
        '#price_inside_buybox',
      ]);
      title = textFromSelectors(['#productTitle', 'h1']);
    } else {
      const isShopify = Boolean(
        document.querySelector('meta[name="shopify-checkout-api-token"]') ||
        document.querySelector('link[href*="cdn.shopify.com"]') ||
        document.querySelector('script[src*="cdn.shopify.com"]') ||
        host.endsWith('.myshopify.com')
      );
      if (isShopify) {
        platform = 'shopify';
        platformLabel = 'Shopify Store';
      }
    }

    // Fallback to Schema.org JSON-LD & standard product meta tags
    if (price === null || !title) {
      const ld = extractJsonLdProduct();
      if (price === null && ld?.price) price = ld.price;
      if (!title && ld?.title) title = ld.title;
    }
    if (price === null) {
      price = priceFromSelectors([
        'meta[property="product:price:amount"]',
        'meta[property="og:price:amount"]',
        '[itemprop="price"]',
      ]);
    }
    if (!title) {
      title = textFromSelectors(['meta[property="og:title"]', 'h1']) || document.title || '';
    }

    if (price !== null && !platform) {
      platform = 'shopify';
      platformLabel = 'Product Page';
    }

    return {
      detected: price !== null,
      platform,
      platformLabel,
      price,
      title: String(title || '').replace(/\s+/g, ' ').trim().slice(0, 72),
      host,
      url,
    };
  } catch {
    return { detected: false, platform: '', platformLabel: '', price: null, title: '', host: '', url: '' };
  }
})();
