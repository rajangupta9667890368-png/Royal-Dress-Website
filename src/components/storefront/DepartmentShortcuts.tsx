import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Department } from '../../types';
import { ROYAL_MEDIA } from '../../utils/royalMedia';
import { SafeImage } from '../common/SafeImage';

interface DepartmentShortcutsProps {
  onNavigate: (path: string) => void;
}

const DEPARTMENTS: {
  id: Department;
  title: string;
  categoriesSummary: string;
  path: string;
  image: string;
}[] = [
  {
    id: 'men',
    title: 'Men',
    categoriesSummary: 'Sherwanis, Jodhpuri suits, Indo-Western, Nehru jackets & kurtas',
    path: '/men',
    image: ROYAL_MEDIA.departments.men,
  },
  {
    id: 'women',
    title: 'Women',
    categoriesSummary: 'Bridal lehengas, sarees, Anarkalis, sharara sets & gowns',
    path: '/women',
    image: ROYAL_MEDIA.departments.women,
  },
  {
    id: 'boys',
    title: 'Boys',
    categoriesSummary: 'Sherwanis, kurta pajamas, Nehru sets & Indo-Western outfits',
    path: '/boys',
    image: ROYAL_MEDIA.departments.boys,
  },
  {
    id: 'girls',
    title: 'Girls',
    categoriesSummary: 'Lehenga cholis, gowns, sharara sets & festive ethnic outfits',
    path: '/girls',
    image: ROYAL_MEDIA.departments.girls,
  },
];

export const DepartmentShortcuts: React.FC<DepartmentShortcutsProps> = ({ onNavigate }) => {
  return (
    <section
      aria-labelledby="shop-by-department-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7D1128] dark:text-[#D4AF70]">
            Shop by Collection
          </p>
          <h2
            id="shop-by-department-heading"
            className="font-royal text-3xl sm:text-4xl font-semibold text-[#171414] dark:text-[#F6F1EA] mt-1"
          >
            Wedding & Occasionwear for Every Generation
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept.id}
            type="button"
            onClick={() => onNavigate(dept.path)}
            className="group relative aspect-[3/4] w-full rounded-xl overflow-hidden text-left bg-[#EFE8DC] dark:bg-[#1B1014] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#7D1128]"
          >
            <SafeImage
              src={dept.image}
              alt={`${dept.title} Royal Threads ethnic occasionwear`}
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />

            {/* Measured bottom contrast scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#120609]/90 via-[#120609]/35 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-royal text-2xl sm:text-3xl font-semibold text-white">
                  {dept.title}
                </h3>
                <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="w-4 h-4 text-[#F3DCA8]" />
                </span>
              </div>
              <p className="text-xs text-[#EFE8DC]/90 line-clamp-2 leading-relaxed">
                {dept.categoriesSummary}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
