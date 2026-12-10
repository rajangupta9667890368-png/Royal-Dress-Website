import React, { useState, useEffect } from 'react';
import { X, Ruler } from 'lucide-react';

interface SizeGuideModalProps {
  onClose: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'women' | 'men' | 'kids'>('women');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Garment Size Guide"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-[#FAF7F2] dark:bg-[#150D10] rounded-2xl shadow-2xl border border-[#E5DCCD] dark:border-[#2B1B22] overflow-hidden z-10">
        <div className="px-6 py-4 bg-[#7D1128] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Ruler className="w-5 h-5 text-[#E6C88F]" />
            <div>
              <h2 className="font-royal text-2xl font-semibold">Size & Fit Reference</h2>
              <p className="text-xs text-[#EFE8DC]">Standard measurement chart in inches and cm</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="min-w-[44px] min-h-[44px] rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex rounded-lg bg-[#EFE8DC] dark:bg-[#1B1014] p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('women')}
              className={`flex-1 min-h-[40px] px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'women'
                  ? 'bg-[#7D1128] text-white'
                  : 'text-[#2B2423] dark:text-[#E5DDD5]'
              }`}
            >
              Women
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('men')}
              className={`flex-1 min-h-[40px] px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'men'
                  ? 'bg-[#7D1128] text-white'
                  : 'text-[#2B2423] dark:text-[#E5DDD5]'
              }`}
            >
              Men
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('kids')}
              className={`flex-1 min-h-[40px] px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'kids'
                  ? 'bg-[#7D1128] text-white'
                  : 'text-[#2B2423] dark:text-[#E5DDD5]'
              }`}
            >
              Boys & Girls (2Y–14Y)
            </button>
          </div>

          {activeTab === 'women' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse text-[#2B2423] dark:text-[#E5DDD5] tabular-nums">
                <thead>
                  <tr className="bg-[#EFE8DC] dark:bg-[#1B1014] text-[#171414] dark:text-[#F6F1EA] border-b border-[#D6CBB8] dark:border-[#36242A]">
                    <th className="p-3 font-semibold">Size</th>
                    <th className="p-3 font-semibold">Bust (in)</th>
                    <th className="p-3 font-semibold">Waist (in)</th>
                    <th className="p-3 font-semibold">Hip (in)</th>
                    <th className="p-3 font-semibold">Skirt Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE8DC] dark:divide-[#24171C]">
                  <tr><td className="p-3 font-semibold">XS (34)</td><td className="p-3">32–33</td><td className="p-3">26–27</td><td className="p-3">35–36</td><td className="p-3">41–42"</td></tr>
                  <tr><td className="p-3 font-semibold">S (36)</td><td className="p-3">34–35</td><td className="p-3">28–29</td><td className="p-3">37–38</td><td className="p-3">42"</td></tr>
                  <tr><td className="p-3 font-semibold">M (38)</td><td className="p-3">36–37</td><td className="p-3">30–31</td><td className="p-3">39–40</td><td className="p-3">42"</td></tr>
                  <tr><td className="p-3 font-semibold">L (40)</td><td className="p-3">38–39</td><td className="p-3">32–33</td><td className="p-3">41–42</td><td className="p-3">43"</td></tr>
                  <tr><td className="p-3 font-semibold">XL (42)</td><td className="p-3">40–41</td><td className="p-3">34–35</td><td className="p-3">43–44</td><td className="p-3">43"</td></tr>
                  <tr><td className="p-3 font-semibold">Custom Tailored</td><td colSpan={4} className="p-3 text-[#6B5D5A] dark:text-[#B8A8A4]">Select Custom Tailored and add measurement details via our contact inquiry form after ordering.</td></tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'men' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse text-[#2B2423] dark:text-[#E5DDD5] tabular-nums">
                <thead>
                  <tr className="bg-[#EFE8DC] dark:bg-[#1B1014] text-[#171414] dark:text-[#F6F1EA] border-b border-[#D6CBB8] dark:border-[#36242A]">
                    <th className="p-3 font-semibold">Size</th>
                    <th className="p-3 font-semibold">Chest (in)</th>
                    <th className="p-3 font-semibold">Shoulder (in)</th>
                    <th className="p-3 font-semibold">Waist (in)</th>
                    <th className="p-3 font-semibold">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE8DC] dark:divide-[#24171C]">
                  <tr><td className="p-3 font-semibold">38 (S)</td><td className="p-3">38–39</td><td className="p-3">17.5"</td><td className="p-3">32–33</td><td className="p-3">42"</td></tr>
                  <tr><td className="p-3 font-semibold">40 (M)</td><td className="p-3">40–41</td><td className="p-3">18.0"</td><td className="p-3">34–35</td><td className="p-3">43"</td></tr>
                  <tr><td className="p-3 font-semibold">42 (L)</td><td className="p-3">42–43</td><td className="p-3">18.5"</td><td className="p-3">36–37</td><td className="p-3">44"</td></tr>
                  <tr><td className="p-3 font-semibold">44 (XL)</td><td className="p-3">44–45</td><td className="p-3">19.0"</td><td className="p-3">38–39</td><td className="p-3">45"</td></tr>
                  <tr><td className="p-3 font-semibold">46 (XXL)</td><td className="p-3">46–47</td><td className="p-3">19.5"</td><td className="p-3">40–42</td><td className="p-3">45"</td></tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'kids' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse text-[#2B2423] dark:text-[#E5DDD5] tabular-nums">
                <thead>
                  <tr className="bg-[#EFE8DC] dark:bg-[#1B1014] text-[#171414] dark:text-[#F6F1EA] border-b border-[#D6CBB8] dark:border-[#36242A]">
                    <th className="p-3 font-semibold">Age Size</th>
                    <th className="p-3 font-semibold">Height</th>
                    <th className="p-3 font-semibold">Chest (in)</th>
                    <th className="p-3 font-semibold">Waist (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE8DC] dark:divide-[#24171C]">
                  <tr><td className="p-3 font-semibold">2–3Y</td><td className="p-3">92–98 cm</td><td className="p-3">21–22"</td><td className="p-3">20"</td></tr>
                  <tr><td className="p-3 font-semibold">4–5Y</td><td className="p-3">104–110 cm</td><td className="p-3">23–24"</td><td className="p-3">21"</td></tr>
                  <tr><td className="p-3 font-semibold">6–7Y</td><td className="p-3">116–122 cm</td><td className="p-3">25–26"</td><td className="p-3">22"</td></tr>
                  <tr><td className="p-3 font-semibold">8–9Y</td><td className="p-3">128–134 cm</td><td className="p-3">27–28"</td><td className="p-3">24"</td></tr>
                  <tr><td className="p-3 font-semibold">10–11Y</td><td className="p-3">140–146 cm</td><td className="p-3">29–30"</td><td className="p-3">25"</td></tr>
                  <tr><td className="p-3 font-semibold">12–14Y</td><td className="p-3">152–160 cm</td><td className="p-3">31–33"</td><td className="p-3">26–27"</td></tr>
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-6 rounded-lg btn-royal-primary text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
