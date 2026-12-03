import React, { useState } from 'react';
import { X, Ruler, Sparkles, CheckCircle2 } from 'lucide-react';

interface SizeGuideModalProps {
  onClose: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'men' | 'women' | 'kids'>('women');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-[#FFF9F0] dark:bg-[#160C10] rounded-3xl shadow-2xl border border-[#D4AF70]/40 overflow-hidden animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#5E0619] via-[#8B112B] to-[#A81B3A] text-[#FFF9F0] flex items-center justify-between border-b border-[#D4AF70]/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF9F0]/10 flex items-center justify-center border border-[#D4AF70]/40">
              <Ruler className="w-5 h-5 text-[#D4AF70]" />
            </div>
            <div>
              <h3 className="font-royal text-xl font-bold">Royal Size & Fit Concierge</h3>
              <p className="text-xs text-[#D4AF70]">Tailored specifically for Indian bridal and ethnic wear</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF9F0] flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="p-6">
          <div className="flex rounded-2xl bg-[#EDE1D0]/60 dark:bg-[#200D15] p-1.5 mb-6 border border-[#D4AF70]/30">
            <button
              onClick={() => setActiveTab('women')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                activeTab === 'women' ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md' : 'text-[#171414] dark:text-gray-300 hover:text-[#8B112B] dark:hover:text-[#E84A6A]'
              }`}
            >
              Women's Couture (Lehengas, Sarees, Suits)
            </button>
            <button
              onClick={() => setActiveTab('men')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                activeTab === 'men' ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md' : 'text-[#171414] dark:text-gray-300 hover:text-[#8B112B] dark:hover:text-[#E84A6A]'
              }`}
            >
              Men's Royal Fit (Sherwanis, Kurtas)
            </button>
            <button
              onClick={() => setActiveTab('kids')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                activeTab === 'kids' ? 'bg-[#8B112B] text-[#FFF9F0] shadow-md' : 'text-[#171414] dark:text-gray-300 hover:text-[#8B112B] dark:hover:text-[#E84A6A]'
              }`}
            >
              Little Princes & Princesses (2Y - 14Y)
            </button>
          </div>

          {/* Women's Table */}
          {activeTab === 'women' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse text-gray-800 dark:text-gray-200">
                <thead>
                  <tr className="bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] border-b border-[#D4AF70]/50 font-royal">
                    <th className="p-3 font-bold">Standard Size</th>
                    <th className="p-3 font-bold">Bust (inches)</th>
                    <th className="p-3 font-bold">Waist (inches)</th>
                    <th className="p-3 font-bold">Hip (inches)</th>
                    <th className="p-3 font-bold">Skirt Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE1D0] dark:divide-[#2A1520]">
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">XS (34)</td><td className="p-3">32 - 33</td><td className="p-3">26 - 27</td><td className="p-3">35 - 36</td><td className="p-3">41 - 42"</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">S (36)</td><td className="p-3">34 - 35</td><td className="p-3">28 - 29</td><td className="p-3">37 - 38</td><td className="p-3">42"</td></tr>
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">M (38)</td><td className="p-3">36 - 37</td><td className="p-3">30 - 31</td><td className="p-3">39 - 40</td><td className="p-3">42"</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">L (40)</td><td className="p-3">38 - 39</td><td className="p-3">32 - 33</td><td className="p-3">41 - 42</td><td className="p-3">43"</td></tr>
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">XL (42)</td><td className="p-3">40 - 41</td><td className="p-3">34 - 35</td><td className="p-3">43 - 44</td><td className="p-3">43"</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">Custom Tailored</td><td colSpan={4} className="p-3 text-[#8B112B] dark:text-[#E84A6A] font-semibold">Our bridal master tailors reach out post-order for bespoke millimeter stitching.</td></tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Men's Table */}
          {activeTab === 'men' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse text-gray-800 dark:text-gray-200">
                <thead>
                  <tr className="bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] border-b border-[#D4AF70]/50 font-royal">
                    <th className="p-3 font-bold">Standard Size</th>
                    <th className="p-3 font-bold">Chest (inches)</th>
                    <th className="p-3 font-bold">Shoulder (inches)</th>
                    <th className="p-3 font-bold">Waist (inches)</th>
                    <th className="p-3 font-bold">Kurta / Sherwani Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE1D0] dark:divide-[#2A1520]">
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">38 (S)</td><td className="p-3">38 - 39</td><td className="p-3">17.5"</td><td className="p-3">32 - 33</td><td className="p-3">42"</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">40 (M)</td><td className="p-3">40 - 41</td><td className="p-3">18.0"</td><td className="p-3">34 - 35</td><td className="p-3">43"</td></tr>
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">42 (L)</td><td className="p-3">42 - 43</td><td className="p-3">18.5"</td><td className="p-3">36 - 37</td><td className="p-3">44"</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">44 (XL)</td><td className="p-3">44 - 45</td><td className="p-3">19.0"</td><td className="p-3">38 - 39</td><td className="p-3">45"</td></tr>
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">46 (XXL)</td><td className="p-3">46 - 47</td><td className="p-3">19.5"</td><td className="p-3">40 - 42</td><td className="p-3">45"</td></tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Kids Table */}
          {activeTab === 'kids' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse text-gray-800 dark:text-gray-200">
                <thead>
                  <tr className="bg-[#EDE1D0] dark:bg-[#2A1520] text-[#8B112B] dark:text-[#E84A6A] border-b border-[#D4AF70]/50 font-royal">
                    <th className="p-3 font-bold">Age Group</th>
                    <th className="p-3 font-bold">Height (cm)</th>
                    <th className="p-3 font-bold">Chest (inches)</th>
                    <th className="p-3 font-bold">Waist (inches)</th>
                    <th className="p-3 font-bold">Fit Advice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE1D0] dark:divide-[#2A1520]">
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">2 - 3 Years</td><td className="p-3">92 - 98 cm</td><td className="p-3">21 - 22"</td><td className="p-3">20"</td><td className="p-3">Elasticated ease</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">4 - 5 Years</td><td className="p-3">104 - 110 cm</td><td className="p-3">23 - 24"</td><td className="p-3">21"</td><td className="p-3">True to age</td></tr>
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">6 - 7 Years</td><td className="p-3">116 - 122 cm</td><td className="p-3">25 - 26"</td><td className="p-3">22"</td><td className="p-3">Comfort cotton lined</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">8 - 9 Years</td><td className="p-3">128 - 134 cm</td><td className="p-3">27 - 28"</td><td className="p-3">24"</td><td className="p-3">Room for movement</td></tr>
                  <tr><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">10 - 11 Years</td><td className="p-3">140 - 146 cm</td><td className="p-3">29 - 30"</td><td className="p-3">25"</td><td className="p-3">Standard fit</td></tr>
                  <tr className="bg-[#FFF9F0]/60 dark:bg-zinc-900/40"><td className="p-3 font-bold text-[#8B112B] dark:text-[#E84A6A]">12 - 14 Years</td><td className="p-3">152 - 160 cm</td><td className="p-3">31 - 33"</td><td className="p-3">26 - 27"</td><td className="p-3">Teen cut</td></tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Measuring Tips */}
          <div className="mt-6 p-4 rounded-2xl bg-[#EDE1D0]/40 dark:bg-[#200D15] border border-[#D4AF70]/30 text-xs text-[#171414] dark:text-gray-200 space-y-2">
            <h4 className="font-bold text-[#8B112B] dark:text-[#E84A6A] flex items-center gap-1.5 font-royal">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF70]" /> Master Tailor Advice for Indian Celebrations
            </h4>
            <p>
              • <strong>Sherwanis & Kurtas:</strong> Allow 2-3 inches of breathing ease around the chest for comfortable dancing and ceremonial seating.
            </p>
            <p>
              • <strong>Lehenga Blouse:</strong> Measure across the fullest part of the bust wearing the exact foundation garments planned for the wedding day.
            </p>
            <p>
              • <strong>Complimentary Alterations:</strong> Every Royal Threads order includes free minor fitting adjustments through our authorized boutique network.
            </p>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={onClose}
              className="py-2.5 px-8 rounded-xl foam-button-primary font-bold text-xs uppercase tracking-wider"
            >
              Understood, Return to Couture
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
