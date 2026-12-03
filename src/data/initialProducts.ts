import { Product } from '../types';

export const INITIAL_PRODUCTS: Omit<Product, 'id'>[] = [
  // MEN'S COLLECTION
  {
    productName: "The Maharaja Royal Maroon Embroidered Sherwani",
    description: "An opulent groom sherwani handcrafted from raw silk, intricately embellished with antique gold zardozi, French wire knots, and delicate pearls. Includes coordinated churidar, embellished stole, and embroidered safa.",
    department: "men",
    category: "Designer Sherwani",
    price: 38999,
    originalPrice: 48999,
    discount: 20,
    sizes: ["38", "40", "42", "44", "46"],
    colors: [
      { name: "Royal Maroon", hex: "#641B32" },
      { name: "Champagne Gold", hex: "#D4AF70" },
      { name: "Midnight Navy", hex: "#1C2D42" }
    ],
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 12,
    rating: 4.9,
    reviewsCount: 48,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Pure Raw Silk with Micro Velvet Accents",
    occasion: "Groom Wedding / Royal Barat",
    careInstructions: "Strictly Dry Clean Only. Store in breathable muslin bag."
  },
  {
    productName: "Imperial Ivory Silk Groom Sherwani with Pearl Work",
    description: "Handcrafted cream and ivory silk sherwani featuring micro pearl work and tonal resham thread embroidery. Designed with bespoke royal silhouette cut and crested brass buttons.",
    department: "men",
    category: "Designer Sherwani",
    price: 42500,
    originalPrice: 52000,
    discount: 18,
    sizes: ["38", "40", "42", "44"],
    colors: [
      { name: "Ivory White", hex: "#FFF9F0" },
      { name: "Warm Beige", hex: "#EDE1D0" }
    ],
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 8,
    rating: 5.0,
    reviewsCount: 32,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: true,
    isBestSeller: false,
    fabric: "Matka Raw Silk",
    occasion: "Wedding Ceremony / Pheras",
    careInstructions: "Specialist Dry Clean Only."
  },
  {
    productName: "Obsidian Black Velvet Indo-Western Tuxedo",
    description: "Contemporary cross-over lapel Indo-Western jacket crafted from rich black Italian velvet, accented with metallic bullion embroidery along the collar and cuffs.",
    department: "men",
    category: "Indo-Western",
    price: 24999,
    originalPrice: 29999,
    discount: 16,
    sizes: ["38", "40", "42", "44"],
    colors: [
      { name: "Deep Black", hex: "#171414" },
      { name: "Royal Maroon", hex: "#641B32" }
    ],
    images: [
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 15,
    rating: 4.8,
    reviewsCount: 29,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: true,
    isBestSeller: true,
    fabric: "Italian Micro Velvet",
    occasion: "Cocktail / Sangeet / Reception",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Sunset Rust Chanderi Silk Kurta Churidar Set",
    description: "Artisanal rust orange chanderi silk kurta paired with tonal churidar and hand-woven zari borders. Breathable luxury for daytime celebration rituals.",
    department: "men",
    category: "Kurta Sets",
    price: 8999,
    originalPrice: 11999,
    discount: 25,
    sizes: ["38", "40", "42", "44", "46"],
    colors: [
      { name: "Rust Amber", hex: "#C86432" },
      { name: "Warm Beige", hex: "#EDE1D0" },
      { name: "Royal Maroon", hex: "#641B32" }
    ],
    images: [
      "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 24,
    rating: 4.7,
    reviewsCount: 19,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Pure Chanderi Silk with Mulmul Lining",
    occasion: "Haldi / Mehendi / Puja",
    careInstructions: "Dry Clean Recommended or Gentle Hand Wash."
  },
  {
    productName: "Royal Burgundy Velvet Jodhpuri Bandhgala Suit",
    description: "Classic royal tailored Jodhpuri Bandhgala with bespoke gold embossed buttons, chest pocket welt, and structured shoulders. Paired with tailored charcoal trousers.",
    department: "men",
    category: "Wedding Suits",
    price: 21999,
    originalPrice: 26999,
    discount: 18,
    sizes: ["38", "40", "42", "44"],
    colors: [
      { name: "Burgundy Maroon", hex: "#641B32" },
      { name: "Deep Black", hex: "#171414" }
    ],
    images: [
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 14,
    rating: 4.8,
    reviewsCount: 37,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: false,
    fabric: "Imported Poly-Wool Blend with Velvet Collar",
    occasion: "Reception / Engagement",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Banarasi Gold Woven Festive Nehru Jacket",
    description: "A statement sleeveless Nehru jacket woven with authentic Banarasi brocade motifs in antique gold threads. Designed to be styled over silk kurtas.",
    department: "men",
    category: "Nehru Jackets",
    price: 7499,
    originalPrice: 9999,
    discount: 25,
    sizes: ["38", "40", "42", "44", "46"],
    colors: [
      { name: "Champagne Gold", hex: "#D4AF70" },
      { name: "Ivory Beige", hex: "#FFF9F0" }
    ],
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 30,
    rating: 4.9,
    reviewsCount: 54,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: true,
    isBestSeller: true,
    fabric: "Banarasi Katan Brocade",
    occasion: "Festivals / Sangeet / Festive Evenings",
    careInstructions: "Dry Clean Only."
  },

  // WOMEN'S COLLECTION
  {
    productName: "The Empress Crimson Gold Zardozi Bridal Lehenga",
    description: "A masterwork heirloom bridal lehenga created with 16 kalis in crimson raw silk, covered with 350+ hours of hand zardozi, dabka, tilla work, and Swarovski crystals. Paired with double dupattas.",
    department: "women",
    category: "Bridal Lehengas",
    price: 68999,
    originalPrice: 85000,
    discount: 19,
    sizes: ["XS", "S", "M", "L", "XL", "Custom Tailored"],
    colors: [
      { name: "Crimson Maroon", hex: "#641B32" },
      { name: "Heritage Red", hex: "#9E1C2B" }
    ],
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 6,
    rating: 5.0,
    reviewsCount: 84,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Pure Mulberry Silk & Fine Net Double Dupatta",
    occasion: "Bridal Wedding Ceremony",
    careInstructions: "Specialist Bridal Dry Clean Only. Preserve with acid-free tissue paper."
  },
  {
    productName: "Royal Kanjivaram Pure Silk Gold Zari Saree",
    description: "Authentic handwoven Kanchipuram silk saree with pure silver electroplated 24k gold zari temple borders and grandiose floral pallu motif. Comes with unstitched embroidered blouse piece.",
    department: "women",
    category: "Designer Sarees",
    price: 32999,
    originalPrice: 39999,
    discount: 17,
    sizes: ["Free Size (6.3m with Blouse)"],
    colors: [
      { name: "Royal Maroon", hex: "#641B32" },
      { name: "Emerald Green", hex: "#1C5B3E" },
      { name: "Champagne Gold", hex: "#D4AF70" }
    ],
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 18,
    rating: 4.9,
    reviewsCount: 62,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "100% Certified Mulberry Silk with Silk Mark",
    occasion: "Muhurtham / Reception / Festive Gala",
    careInstructions: "Roll-press dry clean only."
  },
  {
    productName: "Maroon Velvet Royal Flared Anarkali Suit",
    description: "Floor-sweeping flared anarkali suit in plush velvet, detailed with intricate pita work and Kashmiri embroidery. Complemented with heavy organza dupatta and churidar.",
    department: "women",
    category: "Anarkali Suits",
    price: 19999,
    originalPrice: 24999,
    discount: 20,
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Royal Maroon", hex: "#641B32" },
      { name: "Deep Navy", hex: "#1C2D42" }
    ],
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 10,
    rating: 4.8,
    reviewsCount: 41,
    featured: false,
    isWeddingSpecial: true,
    isNewArrival: true,
    isBestSeller: false,
    fabric: "Micro Velvet with Silk Organza",
    occasion: "Sangeet / Winter Wedding Reception",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Champagne Gold Crystal Embellished Wedding Gown",
    description: "Indo-Western fusion couture gown with cascading layered trail, detailed with thousands of shimmering glass beads, sequins, and crystal cut-dana work.",
    department: "women",
    category: "Wedding Gowns",
    price: 36999,
    originalPrice: 45000,
    discount: 18,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Champagne Gold", hex: "#D4AF70" },
      { name: "Ivory White", hex: "#FFF9F0" }
    ],
    images: [
      "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 7,
    rating: 4.9,
    reviewsCount: 35,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: true,
    isBestSeller: false,
    fabric: "Fine Tulle Net & Satin Silk Lining",
    occasion: "Reception / Engagement / Cocktail Night",
    careInstructions: "Specialist Dry Clean Only."
  },
  {
    productName: "Heritage Emerald Green Handloom Georgette Sharara Set",
    description: "Three-piece festive sharara set with peplum style kurti adorned with mirror work, matching flared sharara pants, and scalloped border dupatta.",
    department: "women",
    category: "Sharara Sets",
    price: 16999,
    originalPrice: 21999,
    discount: 22,
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Emerald Green", hex: "#1C5B3E" },
      { name: "Royal Maroon", hex: "#641B32" }
    ],
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 16,
    rating: 4.8,
    reviewsCount: 50,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Pure Viscose Georgette with Shantoon Lining",
    occasion: "Mehendi / Sangeet Celebration",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Peacock Blue Embroidered Organza Party Wear Saree",
    description: "Weightless pastel organza saree featuring delicate hand-painted floral motifs outlined with intricate silver sequin work and cutwork scalloped borders.",
    department: "women",
    category: "Party Wear",
    price: 11499,
    originalPrice: 14999,
    discount: 23,
    sizes: ["Free Size (6.3m with Blouse)"],
    colors: [
      { name: "Peacock Blue", hex: "#1A5B7E" },
      { name: "Pastel Peach", hex: "#E8B298" }
    ],
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 22,
    rating: 4.7,
    reviewsCount: 28,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: true,
    isBestSeller: false,
    fabric: "Pure Tissue Organza",
    occasion: "Wedding Guests / Cocktail Evening",
    careInstructions: "Dry Clean Only."
  },

  // BOYS COLLECTION
  {
    productName: "Prince Royal Ivory & Maroon Embroidered Sherwani Set",
    description: "Regal miniature sherwani for young princes, crafted in luxurious brocade silk with antique gold button accents, matching maroon churidar, and brocade stole.",
    department: "boys",
    category: "Sherwani",
    price: 6499,
    originalPrice: 8499,
    discount: 23,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-14Y"],
    colors: [
      { name: "Royal Maroon & Ivory", hex: "#641B32" },
      { name: "Champagne Gold", hex: "#D4AF70" }
    ],
    images: [
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 20,
    rating: 4.9,
    reviewsCount: 42,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Brocade Silk with Cotton Lining for Gentle Skin",
    occasion: "Barat / Family Wedding / Festive Celebration",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Emperor Brocade Kurta Pajama with Dupatta",
    description: "Classic silk blend festive kurta set with subtle zari weaving, elasticated comfortable pajama pants, and lightweight crinkled dupatta.",
    department: "boys",
    category: "Kurta Pajama",
    price: 3499,
    originalPrice: 4499,
    discount: 22,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    colors: [
      { name: "Champagne Gold", hex: "#D4AF70" },
      { name: "Warm Beige", hex: "#EDE1D0" }
    ],
    images: [
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 25,
    rating: 4.7,
    reviewsCount: 31,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: true,
    isBestSeller: true,
    fabric: "Art Silk & Soft Pure Cotton Lining",
    occasion: "Festivals / Puja / Wedding Celebrations",
    careInstructions: "Hand wash with mild detergent or dry clean."
  },
  {
    productName: "Jade Green Silk Indo-Western Suit for Boys",
    description: "Modern asymmetrical cut Indo-Western jacket with metallic crested brooch, paired with stylish tapered trousers.",
    department: "boys",
    category: "Indo-Western",
    price: 5299,
    originalPrice: 6999,
    discount: 24,
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-14Y"],
    colors: [
      { name: "Emerald Green", hex: "#1C5B3E" },
      { name: "Royal Maroon", hex: "#641B32" }
    ],
    images: [
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 18,
    rating: 4.8,
    reviewsCount: 22,
    featured: false,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: false,
    fabric: "Raw Silk Blend with Soft Cotton Voile Lining",
    occasion: "Reception / Sangeet",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Golden Mustard Zari Nehru Jacket Set",
    description: "Three-piece festive set featuring an ethnic woven Nehru jacket in auspicious mustard yellow, white silk kurta, and comfortable churidar.",
    department: "boys",
    category: "Nehru Jackets",
    price: 4199,
    originalPrice: 5499,
    discount: 23,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    colors: [
      { name: "Mustard Gold", hex: "#D4AF70" },
      { name: "Royal Maroon", hex: "#641B32" }
    ],
    images: [
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 32,
    rating: 4.8,
    reviewsCount: 38,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: true,
    isBestSeller: true,
    fabric: "Silk Blend Brocade & Pure Cotton Base",
    occasion: "Haldi / Mehendi / Diwali Celebrations",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Royal Velvet Bandhgala Wedding Suit",
    description: "Structured navy velvet bandhgala jacket with brass filigree buttons and tailored matching trousers, made for weddings and formal grand entries.",
    department: "boys",
    category: "Wedding Suits",
    price: 6999,
    originalPrice: 8999,
    discount: 22,
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-14Y"],
    colors: [
      { name: "Midnight Navy", hex: "#1C2D42" },
      { name: "Deep Black", hex: "#171414" }
    ],
    images: [
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 14,
    rating: 4.9,
    reviewsCount: 19,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: false,
    fabric: "Micro Velvet with Satin Trim",
    occasion: "Formal Wedding Reception",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Peshawari Silk Festive Kurta Dhoti Set",
    description: "Traditional draped ready-to-wear dhoti pants paired with rich ruby embroidered kurta with side angrakha buttoning.",
    department: "boys",
    category: "Festive Wear",
    price: 3899,
    originalPrice: 4999,
    discount: 22,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    colors: [
      { name: "Ruby Maroon", hex: "#641B32" },
      { name: "Champagne Gold", hex: "#D4AF70" }
    ],
    images: [
      "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 22,
    rating: 4.7,
    reviewsCount: 26,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Mulberry Silk Blend & Pure Cotton Lining",
    occasion: "Puja / Family Weddings",
    careInstructions: "Gentle Hand Wash or Dry Clean."
  },

  // GIRLS COLLECTION
  {
    productName: "Princess Crimson Heritage Zari Lehenga Choli",
    description: "A breath-taking miniature bridal lehenga for young girls with rich zardozi border, embroidered silk blouse with latkan tassels, and net dupatta.",
    department: "girls",
    category: "Lehenga Choli",
    price: 7999,
    originalPrice: 9999,
    discount: 20,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-14Y"],
    colors: [
      { name: "Royal Maroon", hex: "#641B32" },
      { name: "Champagne Gold", hex: "#D4AF70" },
      { name: "Pastel Pink", hex: "#E8A2A8" }
    ],
    images: [
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 18,
    rating: 5.0,
    reviewsCount: 52,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Raw Silk & Net Dupatta with Inner Cotton Lining",
    occasion: "Family Wedding / Sangeet Gala",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Regal Emerald Silk Anarkali Suit for Girls",
    description: "Graceful full-flared anarkali dress with metallic gotta patti motifs, elasticated churidar, and scalloped border organza dupatta.",
    department: "girls",
    category: "Anarkali Suits",
    price: 5499,
    originalPrice: 6999,
    discount: 21,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    colors: [
      { name: "Emerald Green", hex: "#1C5B3E" },
      { name: "Royal Maroon", hex: "#641B32" }
    ],
    images: [
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 22,
    rating: 4.8,
    reviewsCount: 34,
    featured: false,
    isWeddingSpecial: true,
    isNewArrival: true,
    isBestSeller: false,
    fabric: "Chanderi Silk with 100% Breathable Cotton Lining",
    occasion: "Mehendi / Wedding Functions",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Pastel Peach Mirror Work Sharara Set",
    description: "Trendy three-piece sharara set with short peplum kurti adorned with foil mirrors and lace trims, voluminous sharara pants, and soft dupatta.",
    department: "girls",
    category: "Sharara Sets",
    price: 4999,
    originalPrice: 6499,
    discount: 23,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-14Y"],
    colors: [
      { name: "Pastel Peach", hex: "#E8B298" },
      { name: "Champagne Gold", hex: "#D4AF70" }
    ],
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 25,
    rating: 4.9,
    reviewsCount: 45,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Georgette with Soft Cotton Lining",
    occasion: "Sangeet / Haldi / Festive Party",
    careInstructions: "Gentle Hand Wash or Dry Clean."
  },
  {
    productName: "Champagne Gold Embroidered Wedding Gown for Girls",
    description: "Fairytale floor-length ball gown with soft cascading tulle, sequined bodice, and satin inner skirt with pre-stitched cancan for a royal bounce.",
    department: "girls",
    category: "Wedding Gowns",
    price: 8499,
    originalPrice: 10999,
    discount: 22,
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-14Y"],
    colors: [
      { name: "Champagne Gold", hex: "#D4AF70" },
      { name: "Ivory White", hex: "#FFF9F0" }
    ],
    images: [
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 12,
    rating: 4.9,
    reviewsCount: 29,
    featured: true,
    isWeddingSpecial: true,
    isNewArrival: true,
    isBestSeller: false,
    fabric: "Layered Tulle & Satin Silk with In-built Cancan",
    occasion: "Reception / Birthday / Wedding Gala",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Royal Plum Banarasi Ethnic Dress",
    description: "Fit-and-flare ethnic one-piece dress woven with authentic Banarasi brocade motifs in deep plum, finished with jewel neckline and gold tie-up belt.",
    department: "girls",
    category: "Ethnic Dresses",
    price: 4499,
    originalPrice: 5999,
    discount: 25,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    colors: [
      { name: "Royal Plum", hex: "#4D1325" },
      { name: "Champagne Gold", hex: "#D4AF70" }
    ],
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 20,
    rating: 4.8,
    reviewsCount: 31,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: false,
    isBestSeller: true,
    fabric: "Banarasi Art Silk with Mulmul Lining",
    occasion: "Festive Puja / Diwali / Family Dinners",
    careInstructions: "Dry Clean Only."
  },
  {
    productName: "Festive Magenta Gotta Patti Kurti Sharara Set",
    description: "Vibrant festive kurti paired with voluminous tier sharara and contrasting organza dupatta, embellished with authentic Rajasthani gotta patti work.",
    department: "girls",
    category: "Festive Wear",
    price: 3999,
    originalPrice: 4999,
    discount: 20,
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    colors: [
      { name: "Festive Magenta", hex: "#8B2344" },
      { name: "Mustard Gold", hex: "#D4AF70" }
    ],
    images: [
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80"
    ],
    stock: 28,
    rating: 4.8,
    reviewsCount: 39,
    featured: false,
    isWeddingSpecial: false,
    isNewArrival: true,
    isBestSeller: true,
    fabric: "Cotton Silk Blend with Soft Lining",
    occasion: "Haldi / Navratri / Sangeet",
    careInstructions: "Hand wash separately or dry clean."
  }
];
