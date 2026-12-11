import heroRoyalWedding from '../assets/images/hero_royal_wedding_1796927289793.webp';
import deptMenSherwani from '../assets/images/dept_men_sherwani_1796927289333.webp';
import deptWomenLehenga from '../assets/images/dept_women_lehenga_1796927291522.webp';
import deptBoysEthnic from '../assets/images/dept_boys_ethnic_1796927291410.webp';
import deptGirlsLehenga from '../assets/images/dept_girls_lehenga_1796927291290.webp';
import editorialBridalGroom from '../assets/images/editorial_bridal_groom_1796927291657.webp';
import { Department, Product } from '../types';

export const ROYAL_MEDIA = {
  heroWedding: heroRoyalWedding,
  editorialBridalGroom,
  departments: {
    men: deptMenSherwani,
    women: deptWomenLehenga,
    boys: deptBoysEthnic,
    girls: deptGirlsLehenga,
  } as Record<Department, string>,
};

// Known repeated/mismatched Unsplash IDs from initial legacy seed that paired wrong genders/ages
const LEGACY_SHARED_PLACEHOLDER_URLS = new Set([
  'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=80',
]);

export function resolveDepartmentFallbackImage(department?: Department | string): string {
  if (department === 'men' || department === 'women' || department === 'boys' || department === 'girls') {
    return ROYAL_MEDIA.departments[department];
  }
  return ROYAL_MEDIA.departments.women;
}

/**
 * Ensures product photography accurately represents the garment's department and loads reliably.
 * Preserves custom Firebase Storage uploads or verified unique photos, while replacing mismatched
 * legacy cross-department placeholder URLs with curated Royal Threads studio photography.
 */
export function resolveProductImage(product: Pick<Product, 'images' | 'department' | 'category'>, index = 0): string {
  const candidate = Array.isArray(product.images) ? product.images[index] : undefined;
  if (!candidate || typeof candidate !== 'string' || !candidate.trim()) {
    return resolveDepartmentFallbackImage(product.department);
  }

  // Always prefer admin-uploaded Firebase Storage or custom verified assets
  if (!LEGACY_SHARED_PLACEHOLDER_URLS.has(candidate)) {
    return candidate;
  }

  // For legacy reused stock URLs, prevent mismatched gender/age portraits on cards
  return resolveDepartmentFallbackImage(product.department);
}

export function resolveProductGallery(product: Pick<Product, 'images' | 'department' | 'category'>): string[] {
  const raw = Array.isArray(product.images) ? product.images : [];
  const customOnly = raw.filter((img) => img && !LEGACY_SHARED_PLACEHOLDER_URLS.has(img));
  if (customOnly.length > 0) {
    return customOnly;
  }
  return [resolveDepartmentFallbackImage(product.department)];
}
