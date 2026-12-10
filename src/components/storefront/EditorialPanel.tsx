import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../common/SafeImage';

interface EditorialPanelProps {
  eyebrow: string;
  heading: string;
  body: string;
  image: string;
  imageAlt: string;
  primaryCtaLabel: string;
  onPrimaryClick: () => void;
  secondaryCtaLabel?: string;
  onSecondaryClick?: () => void;
}

export const EditorialPanel: React.FC<EditorialPanelProps> = ({
  eyebrow,
  heading,
  body,
  image,
  imageAlt,
  primaryCtaLabel,
  onPrimaryClick,
  secondaryCtaLabel,
  onSecondaryClick,
}) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white dark:bg-[#150D10] border border-[#E8DFD1] dark:border-[#2A1C21] items-stretch">
        <div className="lg:col-span-7 aspect-[4/3] lg:aspect-auto min-h-[300px] bg-[#EFE8DC] dark:bg-[#1B1014] overflow-hidden">
          <SafeImage
            src={image}
            alt={imageAlt}
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7D1128] dark:text-[#D4AF70]">
              {eyebrow}
            </p>
            <h2 className="font-royal text-3xl sm:text-4xl font-semibold text-[#171414] dark:text-[#F6F1EA] leading-tight">
              {heading}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#4E4442] dark:text-[#C9BCB8] leading-relaxed">
              {body}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onPrimaryClick}
              className="min-h-[44px] px-6 py-2.5 rounded-lg btn-royal-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {secondaryCtaLabel && onSecondaryClick && (
              <button
                type="button"
                onClick={onSecondaryClick}
                className="min-h-[44px] px-5 py-2.5 rounded-lg btn-royal-outline text-sm font-semibold cursor-pointer"
              >
                {secondaryCtaLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
