import type { Product } from '@/types';

// Sample products with real Unsplash images
const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life and crystal-clear sound quality.',
    price: 0.05,
    priceUSD: 150,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
    category: 'Electronics',
    rating: 4.8,
    reviews: 245,
    inStock: true,
    tags: ['wireless', 'audio', 'headphones', 'bluetooth'],
  },
  {
    id: '2',
    name: 'Smart Watch Pro',
    description: 'Advanced fitness tracking, heart rate monitor, GPS, and 7-day battery life in a sleek design.',
    price: 0.08,
    priceUSD: 250,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
    category: 'Electronics',
    rating: 4.6,
    reviews: 189,
    inStock: true,
    tags: ['smartwatch', 'fitness', 'wearable', 'tech'],
  },
  {
    id: '3',
    name: 'Leather Messenger Bag',
    description: 'Handcrafted genuine leather messenger bag with laptop compartment and multiple pockets.',
    price: 0.12,
    priceUSD: 350,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=60',
    category: 'Fashion',
    rating: 4.9,
    reviews: 156,
    inStock: true,
    tags: ['leather', 'bag', 'fashion', 'accessories'],
  },
  {
    id: '4',
    name: '4K Webcam',
    description: 'Professional 4K webcam with auto-focus, noise reduction microphones, and wide-angle lens.',
    price: 0.04,
    priceUSD: 120,
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&auto=format&fit=crop&q=60',
    category: 'Electronics',
    rating: 4.5,
    reviews: 312,
    inStock: true,
    tags: ['webcam', '4k', 'video', 'streaming'],
  },
  {
    id: '5',
    name: 'Mechanical Keyboard',
    description: 'RGB backlit mechanical keyboard with Cherry MX switches and customizable keycaps.',
    price: 0.06,
    priceUSD: 180,
    image: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=500&auto=format&fit=crop&q=60',
    category: 'Electronics',
    rating: 4.7,
    reviews: 423,
    inStock: true,
    tags: ['keyboard', 'gaming', 'mechanical', 'rgb'],
  },
  {
    id: '6',
    name: 'Running Shoes',
    description: 'Lightweight breathable running shoes with cushioned sole and superior grip.',
    price: 0.03,
    priceUSD: 90,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60',
    category: 'Sports',
    rating: 4.4,
    reviews: 567,
    inStock: true,
    tags: ['shoes', 'running', 'sports', 'fitness'],
  },
  {
    id: '7',
    name: 'Coffee Maker',
    description: 'Programmable coffee maker with thermal carafe, brew strength control, and auto-shutoff.',
    price: 0.025,
    priceUSD: 75,
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500&auto=format&fit=crop&q=60',
    category: 'Home',
    rating: 4.6,
    reviews: 234,
    inStock: true,
    tags: ['coffee', 'kitchen', 'appliances', 'home'],
  },
  {
    id: '8',
    name: 'Yoga Mat',
    description: 'Eco-friendly non-slip yoga mat with alignment lines and carrying strap.',
    price: 0.015,
    priceUSD: 45,
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500&auto=format&fit=crop&q=60',
    category: 'Sports',
    rating: 4.8,
    reviews: 789,
    inStock: true,
    tags: ['yoga', 'fitness', 'mat', 'exercise'],
  },
  {
    id: '9',
    name: 'Portable SSD 1TB',
    description: 'Ultra-fast portable SSD with USB-C connectivity and rugged shock-resistant design.',
    price: 0.07,
    priceUSD: 200,
    image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500&auto=format&fit=crop&q=60',
    category: 'Electronics',
    rating: 4.9,
    reviews: 445,
    inStock: true,
    tags: ['ssd', 'storage', 'tech', 'portable'],
  },
  {
    id: '10',
    name: 'Sunglasses',
    description: 'Polarized UV400 protection sunglasses with lightweight frame and premium lenses.',
    price: 0.02,
    priceUSD: 60,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&auto=format&fit=crop&q=60',
    category: 'Fashion',
    rating: 4.3,
    reviews: 321,
    inStock: true,
    tags: ['sunglasses', 'fashion', 'accessories', 'eyewear'],
  },
  {
    id: '11',
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse with precision tracking and customizable buttons.',
    price: 0.018,
    priceUSD: 55,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&auto=format&fit=crop&q=60',
    category: 'Electronics',
    rating: 4.5,
    reviews: 678,
    inStock: true,
    tags: ['mouse', 'wireless', 'tech', 'computer'],
  },
  {
    id: '12',
    name: 'Backpack',
    description: 'Water-resistant laptop backpack with USB charging port and anti-theft design.',
    price: 0.022,
    priceUSD: 65,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&auto=format&fit=crop&q=60',
    category: 'Fashion',
    rating: 4.7,
    reviews: 432,
    inStock: true,
    tags: ['backpack', 'travel', 'bag', 'laptop'],
  },
];

const electronicsNames = ["Smartphone Pro Max", "Gaming Laptop", "4K OLED TV", "Wireless Earbuds", "Smart Home Hub", "Digital Camera", "Noise Cancelling Headphones", "Bluetooth Speaker", "Tablet Air", "Mechanical Keyboard", "Wireless Mouse", "Webcam 4K", "Portable SSD 2TB", "Monitor 27-inch", "Power Bank", "Gaming Console", "VR Headset", "Smart Thermostat", "Security Camera", "Router Wi-Fi 6", "Drone 4K", "Smart Display"];
const fashionNames = ["Men's Classic Suit", "Women's Summer Dress", "Leather Jacket", "Running Sneakers", "Designer Sunglasses", "Denim Jeans", "Cotton T-Shirt", "Formal Handbag", "Winter Coat", "Silver Necklace", "Gold Watch", "Silk Scarf", "Canvas Backpack", "Leather Belt", "Fedora Hat", "Wool Sweater", "Polo Shirt", "Cargo Pants", "Ankle Boots", "Baseball Cap", "Tie Set", "Chronograph Watch"];
const sportsNames = ["Carbon Fiber Bicycle", "Dumbbell Set", "Yoga Mat Pro", "Tennis Racket", "Basketball", "Camping Tent", "Hiking Boots", "Surfboard", "Protein Powder", "Golf Clubs", "Soccer Ball", "Boxing Gloves", "Resistance Bands", "Jump Rope", "Treadmill", "Exercise Bike", "Swimming Goggles", "Skateboard", "Snowboard", "Climbing Gear", "Sleeping Bag", "Water Bottle"];
const homeNames = ["Robot Vacuum", "Air Purifier", "King Size Mattress", "Sofa Set", "Dining Table", "Blender", "Microwave Oven", "Desk Lamp", "Throw Pillows", "Stand Mixer", "Toaster 4-Slice", "Slow Cooker", "Dutch Oven", "Knife Set", "Bed Sheets", "Bath Towels", "Area Rug", "Wall Clock", "Bookshelf", "Plant Pot", "Smart Lock", "Juicer"];

const categoryNames = {
  Electronics: electronicsNames,
  Fashion: fashionNames,
  Sports: sportsNames,
  Home: homeNames
};

const genCategories = ['Electronics', 'Fashion', 'Sports', 'Home'] as const;

const generatedProducts: Product[] = Array.from({ length: 88 }, (_, i) => {
  const catName = genCategories[i % 4];
  const nameList = categoryNames[catName];
  const nameIdx = Math.floor(i / 4) % nameList.length;
  const productName = nameList[nameIdx];
  
  // Find a matching image from initialProducts to keep aesthetics perfectly realistic
  const matchingImages = initialProducts.filter(p => p.category === catName).map(p => p.image);
  const image = matchingImages[i % matchingImages.length] || `https://picsum.photos/seed/${i + 500}/500/500`;
  
  return {
    id: `generated-${i + 13}`,
    name: productName,
    description: `High-quality ${productName.toLowerCase()} perfect for your daily needs. Designed with premium materials and excellent craftsmanship.`,
    price: Number((Math.random() * 0.5 + 0.01).toFixed(3)),
    priceUSD: Math.floor(Math.random() * 800) + 20,
    image,
    category: catName,
    rating: Number((Math.random() * 1.5 + 3.5).toFixed(1)),
    reviews: Math.floor(Math.random() * 500) + 12,
    inStock: Math.random() > 0.05,
    tags: [catName.toLowerCase(), 'premium', 'shop'],
  };
});

export const products: Product[] = [...initialProducts, ...generatedProducts];

// Categories
export const categories = [
  'All',
  'Electronics',
  'Fashion',
  'Sports',
  'Home',
];

// Get product by ID
export const getProductById = (id: string): Product | undefined => {
  return products.find((product) => product.id === id);
};

// Get products by category
export const getProductsByCategory = (category: string): Product[] => {
  if (category === 'All') return products;
  return products.filter((product) => product.category === category);
};

// Search products
export const searchProducts = (query: string): Product[] => {
  const lowercaseQuery = query.toLowerCase();
  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(lowercaseQuery) ||
      product.description.toLowerCase().includes(lowercaseQuery) ||
      product.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery))
  );
};

// ETH to USD conversion (mock rate)
export const ETH_TO_USD_RATE = 3000;

export const convertETHtoUSD = (eth: number): number => {
  return eth * ETH_TO_USD_RATE;
};

export const convertUSDtoETH = (usd: number): number => {
  return usd / ETH_TO_USD_RATE;
};