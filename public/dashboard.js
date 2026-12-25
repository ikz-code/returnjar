const API_BASE = "https://api.returnjar.com";
const popularRetailers = [
  "Amazon",
  "Walmart",
  "eBay",
  "Target",
  "Best Buy",
  "Costco",
  "Sam's Club",
  "Home Depot",
  "Lowe's",
  "Macy's",
  "Kohl's",
  "Nordstrom",
  "Nordstrom Rack",
  "TJ Maxx",
  "Marshalls",
  "Ross",
  "Burlington",
  "JCPenney",
  "Dillard's",
  "Neiman Marcus",
  "Saks Fifth Avenue",
  "Bloomingdale's",
  "Gap",
  "Old Navy",
  "Banana Republic",
  "Athleta",
  "Nike",
  "Adidas",
  "Foot Locker",
  "Dick's Sporting Goods",
  "REI",
  "Patagonia",
  "Lululemon",
  "Sephora",
  "Ulta Beauty",
  "Bath & Body Works",
  "Victoria's Secret",
  "IKEA",
  "Wayfair",
  "Chewy",
  "Petco",
  "PetSmart",
  "Etsy",
  "Temu",
  "Shein",
  "AliExpress",
  "Apple",
  "Samsung",
  "Dell",
  "HP"
];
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

/** Product thumbnail chosen from item name keywords (all platforms). */
const productVisuals = [
  { test: /shoe|sneaker|boot|sandal|heel|loafer|slipper|footwear/i, src: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=240&h=180&fit=crop", alt: "Running shoes" },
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
const defaultProductVisual = {
  src: "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?w=240&h=180&fit=crop",
  alt: "Product package",
};

function productVisualForItem(itemName) {
  const name = itemName || "";
  const match = productVisuals.find((entry) => entry.test.test(name));
  return match ? { src: match.src, alt: match.alt } : { src: defaultProductVisual.src, alt: name || defaultProductVisual.alt };
}

function retailerLogoUrl(retailer) {
  return retailerLogos[retailer] || "";
}
