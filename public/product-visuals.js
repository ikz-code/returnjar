/**
 * Product thumbnails from item name (all platforms) + retailer logo fallbacks.
 * Loaded after dashboard.js so cards re-map images on render.
 */
(function () {
  const retailerLogos = {
    Amazon: "https://cdn.simpleicons.org/amazon/FF9900",
    Walmart: "https://cdn.simpleicons.org/walmart/0071CE",
    eBay: "https://cdn.simpleicons.org/ebay/E53238",
    Target: "https://cdn.simpleicons.org/target/CC0000",
    "Best Buy": "https://cdn.simpleicons.org/bestbuy/0A4ABF",
    Nike: "https://cdn.simpleicons.org/nike/111111",
    Adidas: "https://cdn.simpleicons.org/adidas/111111",
    Apple: "https://cdn.simpleicons.org/apple/111111",
    Costco: "https://cdn.simpleicons.org/costco/E31837",
    Sephora: "https://cdn.simpleicons.org/sephora/111111",
  };

  const productVisuals = [
    { test: /shoe|sneaker|boot|sandal|heel|loafer|slipper|footwear|trainer/i, src: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=240&h=180&fit=crop", alt: "Running shoes" },
    { test: /headphone|earbud|earphone|airpod|headset/i, src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=240&h=180&fit=crop", alt: "Headphones" },
    { test: /phone|iphone|android|pixel|galaxy\s?s|smartphone/i, src: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=240&h=180&fit=crop", alt: "Smartphone" },
    { test: /laptop|macbook|notebook|chromebook/i, src: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=240&h=180&fit=crop", alt: "Laptop" },
    { test: /watch|smartwatch|fitbit|garmin/i, src: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=240&h=180&fit=crop", alt: "Watch" },
    { test: /coffee|maker|kettle|blender|toaster|kitchen|appliance/i, src: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=240&h=180&fit=crop", alt: "Kitchen appliance" },
    { test: /sofa|couch|chair|table|desk|furniture|organizer|storage/i, src: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=240&h=180&fit=crop", alt: "Furniture" },
    { test: /shirt|hoodie|jacket|coat|dress|pant|jean|apparel|clothing|tee/i, src: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=240&h=180&fit=crop", alt: "Clothing" },
    { test: /bag|backpack|purse|tote|luggage/i, src: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=240&h=180&fit=crop", alt: "Bag" },
    { test: /toy|lego|game|console|playstation|xbox|nintendo/i, src: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=240&h=180&fit=crop", alt: "Game or toy" },
    { test: /beauty|makeup|skincare|cosmetic|perfume|lotion/i, src: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=240&h=180&fit=crop", alt: "Beauty product" },
    { test: /book|novel|textbook/i, src: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=240&h=180&fit=crop", alt: "Book" },
  ];
  const defaultProduct = {
    src: "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=240&h=180&fit=crop",
    alt: "Product package",
  };

  function productVisualForItem(itemName) {
    const name = itemName || "";
    const match = productVisuals.find((entry) => entry.test.test(name));
    return match ? { src: match.src, alt: match.alt } : { src: defaultProduct.src, alt: name || defaultProduct.alt };
  }

  function applyCardVisuals(root) {
    (root || document).querySelectorAll(".return-card").forEach((card) => {
      const title = card.querySelector(".return-title")?.textContent?.trim() || "";
      const retailer = card.querySelector(".retailer-name")?.textContent?.trim() || "";
      const thumb = card.querySelector(".product-thumbnail");
      if (thumb && title) {
        const visual = productVisualForItem(title);
        if (thumb.getAttribute("src") !== visual.src) {
          thumb.src = visual.src;
          thumb.alt = visual.alt || title;
          thumb.hidden = false;
        }
      }
      const logo = card.querySelector(".retailer-logo");
      if (logo && retailer) {
        const url = retailerLogos[retailer];
        if (url && logo.getAttribute("src") !== url) {
          logo.src = url;
        }
      }
    });
  }

  function ensureExtractedItemField() {
    const status = document.querySelector("#order-read-status");
    const form = document.querySelector("#return-form");
    if (!status || !form) return;
    const itemField = form.elements?.namedItem?.("item") || form.querySelector('[name="item"]');
    if (!itemField || itemField.value.trim()) return;
    const text = status.textContent || "";
    if (!/extracted|order details found/i.test(text)) return;
    const paste = document.querySelector("#order-details-text")?.value || "";
    const fromPaste = paste.match(/(?:item(?: name)?|product(?: name)?|description)\s*[:#-]\s*([^\n]+)/i);
    if (fromPaste?.[1]) itemField.value = fromPaste[1].trim();
  }

  const list = document.querySelector("#returns");
  if (list) {
    const observer = new MutationObserver(() => {
      applyCardVisuals(list);
    });
    observer.observe(list, { childList: true, subtree: true });
  }

  document.addEventListener("DOMContentLoaded", () => applyCardVisuals(document));
  window.addEventListener("load", () => applyCardVisuals(document));

  const form = document.querySelector("#return-form");
  if (form) {
    form.addEventListener("input", ensureExtractedItemField);
  }
  const statusNode = document.querySelector("#order-read-status");
  if (statusNode) {
    new MutationObserver(ensureExtractedItemField).observe(statusNode, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  document.addEventListener("click", () => {
    window.setTimeout(() => {
      applyCardVisuals(document);
      ensureExtractedItemField();
    }, 50);
  });
})();
