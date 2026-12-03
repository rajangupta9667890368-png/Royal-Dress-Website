import React, { useState } from 'react';
import { 
  Crown, 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Send, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { submitContactInquiry } from '../services/inquiryService';

interface InfoPageProps {
  onNavigate: (path: string) => void;
}

// ABOUT US
export const AboutPage: React.FC<InfoPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B112B] text-[#D4AF70] text-xs font-bold uppercase tracking-wider shadow-sm">
          <Crown className="w-3.5 h-3.5" />
          <span>Haute Couture Legacy</span>
        </div>
        <h1 className="font-royal text-3xl sm:text-5xl font-black text-[#171414] dark:text-[#FFF9F0]">
          The Heritage of Royal Threads
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-serif-luxury">
          "Every Celebration Deserves Royalty." Rooted in centuries-old imperial courts and reimagined for the modern Indian wedding.
        </p>
      </div>

      <div className="aspect-[16/9] w-full rounded-3xl overflow-hidden shadow-2xl relative">
        <img
          src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1400&q=80"
          alt="Royal Threads Heritage"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-8">
          <p className="text-[#FFF9F0] text-xs sm:text-sm font-serif-luxury max-w-xl">
            Our atelier clusters in Varanasi, Jaipur, and Kanchipuram sustain over 1,200 generational master weavers and zardozi artisans.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-3 foam-card">
          <div className="w-12 h-12 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center font-bold shadow-md">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-royal text-lg font-bold text-[#8B112B] dark:text-[#E84A6A]">Certified Pure Silks</h3>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            Every garment features authenticated pure raw silk, Banarasi brocades, or handloom chanderi certified with the Silk Mark of India.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-3 foam-card">
          <div className="w-12 h-12 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center font-bold shadow-md">
            <Crown className="w-6 h-6" />
          </div>
          <h3 className="font-royal text-lg font-bold text-[#8B112B] dark:text-[#E84A6A]">Heirloom Bullion Zardozi</h3>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            Our bridal kalis and groom collars are hand-sewn with real metallic threads, antique dabka, French knots, and Swarovski elements.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-3 foam-card">
          <div className="w-12 h-12 rounded-2xl bg-[#8B112B] text-[#D4AF70] flex items-center justify-center font-bold shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-royal text-lg font-bold text-[#8B112B] dark:text-[#E84A6A]">Bespoke Master Tailoring</h3>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            We provide complimentary video consultations and millimeter adjustments to guarantee that you step into your wedding day flawlessly.
          </p>
        </div>
      </div>

      <div className="text-center pt-4">
        <button
          onClick={() => onNavigate('/wedding')}
          className="px-8 py-3.5 rounded-2xl foam-button-primary text-xs font-bold uppercase tracking-wider"
        >
          Explore The Collection
        </button>
      </div>
    </div>
  );
};

// CONTACT US
export const ContactPage: React.FC<InfoPageProps> = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitContactInquiry({
        name,
        email,
        phone,
        subject: subject || 'General Couture Consultation',
        message
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (e) {
      console.warn('Inquiry submit note:', e);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-2">
        <h1 className="font-royal text-3xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
          Contact The Royal Concierge
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
          Schedule private bridal styling appointments, discuss bespoke customizations, or get instant order assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Contact info cards */}
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-3 foam-card">
            <div className="flex items-center gap-3 text-[#8B112B] dark:text-[#E84A6A]">
              <Phone className="w-5 h-5 text-[#D4AF70]" />
              <h4 className="font-bold text-sm">Priority Client Line</h4>
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 font-mono">+91 1800 200 7890 (Toll Free)</p>
            <p className="text-[11px] text-gray-400">Available 10:00 AM – 8:00 PM IST, Monday to Sunday</p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-3 foam-card">
            <div className="flex items-center gap-3 text-[#8B112B] dark:text-[#E84A6A]">
              <Mail className="w-5 h-5 text-[#D4AF70]" />
              <h4 className="font-bold text-sm">Concierge Email</h4>
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 font-mono">concierge@royalthreads.in</p>
            <p className="text-[11px] text-gray-400">Response guaranteed within 4 royal hours</p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-md space-y-3 foam-card">
            <div className="flex items-center gap-3 text-[#8B112B] dark:text-[#E84A6A]">
              <MapPin className="w-5 h-5 text-[#D4AF70]" />
              <h4 className="font-bold text-sm">Flagship Ateliers</h4>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              • The Grand Palace Arcade, Jaipur, Rajasthan<br/>
              • DLF Emporio Luxury Suite, New Delhi<br/>
              • Kala Ghoda Art District, Mumbai
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-2 p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/40 shadow-xl space-y-6 foam-card">
          <h3 className="font-royal text-lg font-bold text-[#8B112B] dark:text-[#E84A6A] pb-2 border-b border-[#EDE1D0] dark:border-[#2A1520]">
            Send an Inquiry or Book Atelier Appointment
          </h3>

          {submitted && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Thank you! Your royal inquiry has been received. Our concierge will contact you promptly.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Your Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rohan Singhania"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rohan@singhania.com"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Mobile Phone (Optional)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Bridal Consultation / Custom Fit"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Message / Celebration Details *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about the upcoming wedding date, desired styles, and any customized tailoring requirements..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-300 dark:border-zinc-700 bg-transparent text-gray-900 dark:text-white focus:outline-none focus:border-[#8B112B] dark:focus:border-[#E84A6A]"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 rounded-xl foam-button-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
              >
                <Send className="w-3.5 h-3.5 text-[#D4AF70]" />
                <span>{submitting ? 'Sending Request...' : 'Dispatch Inquiry'}</span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

// FAQ
export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "How does Royal Threads guarantee the authenticity of silk and handwork?",
      a: "Every fabric in our catalog undergoes rigorous yarn-testing for pure mulberry silk, tussar, or pure chanderi. We are certified by the Silk Mark Organisation of India. Each bridal lehenga and groom sherwani comes with an embossed Certificate of Authenticity and the artisan's signature tag."
    },
    {
      q: "Can I request custom measurements or bespoke tailoring for my wedding?",
      a: "Yes. Simply select 'Custom Tailored' or your closest standard size during checkout. Once your order is placed, our Master Tailoring Concierge will connect with you via video call or WhatsApp to record exact measurements."
    },
    {
      q: "What is your shipping and delivery timeline across India?",
      a: "Standard ready-to-wear items are dispatched within 24-48 hours via insured air courier and arrive in 4-6 business days. Bespoke bridal orders require 10-14 days for hand-tailoring."
    },
    {
      q: "What if the size does not fit comfortably after arrival?",
      a: "We offer a 7-day Complimentary Royal Exchange policy. If you need a size alteration or alternate size, we arrange free doorstep pickup and express redelivery."
    },
    {
      q: "Can I pay via Cash on Delivery (COD)?",
      a: "Yes! We support Cash on Delivery across 19,000+ PIN codes in India. You may inspect the tamper-evident packaging and pay via cash or UPI directly to the delivery personnel."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-royal text-3xl sm:text-4xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">
          Frequently Asked Questions
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400">Everything you need to know about our luxury bridal couture</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <div key={idx} className="rounded-2xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm overflow-hidden">
            <button
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              className="w-full p-4 text-left font-bold text-xs sm:text-sm text-[#171414] dark:text-[#FFF9F0] flex items-center justify-between gap-4 hover:bg-[#EDE1D0]/30 dark:hover:bg-[#200D15]/40"
            >
              <span>{faq.q}</span>
              <ChevronDown className={`w-4 h-4 text-[#8B112B] dark:text-[#E84A6A] transition-transform ${openIndex === idx ? 'rotate-180' : ''}`} />
            </button>
            {openIndex === idx && (
              <div className="px-4 pb-4 text-xs text-gray-600 dark:text-gray-300 leading-relaxed border-t border-[#EDE1D0]/50 dark:border-[#2A1520] pt-3">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// POLICIES
export const PolicyPage: React.FC<{ type: 'shipping' | 'returns' | 'privacy' | 'terms' }> = ({ type }) => {
  if (type === 'shipping') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 className="font-royal text-3xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">Shipping & Delivery Policy</h1>
        <div className="p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-serif-luxury">
          <p>At Royal Threads, each order is treated as a sovereign ceremonial consignment. We package all couture in breathable muslin garment bags packed in rigid presentation boxes with tamper-evident wax seals.</p>
          <h3 className="font-royal text-sm font-bold text-[#8B112B] dark:text-[#E84A6A]">1. Complimentary Shipping Threshold</h3>
          <p>All orders with a final merchandise value exceeding ₹5,000 qualify for complimentary insured air express delivery to all service locations in India. Orders below ₹5,000 incur a flat ₹250 logistics charge.</p>
          <h3 className="font-royal text-sm font-bold text-[#8B112B] dark:text-[#E84A6A]">2. Dispatch Timelines</h3>
          <p>In-stock couture items are prepared and dispatched within 24 to 48 hours of order confirmation. Transit times range from 3 to 6 business days depending on destination.</p>
        </div>
      </div>
    );
  }

  if (type === 'returns') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 className="font-royal text-3xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">Return & Exchange Policy</h1>
        <div className="p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-serif-luxury">
          <p>We want you to feel extraordinary in every Royal Threads creation. If a standard size does not fit as desired, our 7-day Exchange Guarantee ensures hassle-free resolution.</p>
          <h3 className="font-royal text-sm font-bold text-[#8B112B] dark:text-[#E84A6A]">1. Eligibility for Exchange</h3>
          <p>Items must be in unworn, unwashed condition with all original brand tags, zardozi seals, and packaging intact. Exchange requests must be initiated within 7 calendar days of delivery.</p>
          <h3 className="font-royal text-sm font-bold text-[#8B112B] dark:text-[#E84A6A]">2. Doorstep Pickup</h3>
          <p>Our courier partners provide complimentary reverse pickup from your residence. Once inspected at our atelier, the replacement size is dispatched with top priority.</p>
        </div>
      </div>
    );
  }

  if (type === 'privacy') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 className="font-royal text-3xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">Privacy & Data Security Policy</h1>
        <div className="p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-serif-luxury">
          <p>Royal Threads Haute Couture is committed to safeguarding the privacy and confidentiality of our royal patrons. We adhere strictly to Indian data protection regulations.</p>
          <p>We do not sell, rent, or trade your personal telephone numbers, delivery addresses, or payment data. All transactional details are processed through encrypted 256-bit SSL connections.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-royal text-3xl font-extrabold text-[#171414] dark:text-[#FFF9F0]">Terms & Conditions</h1>
      <div className="p-8 rounded-3xl bg-white dark:bg-[#160C10] border border-[#D4AF70]/30 shadow-sm space-y-4 text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-serif-luxury">
        <p>Welcome to Royal Threads. By browsing, creating an account, or placing an order on our platform, you agree to comply with our commercial terms and acceptable use guidelines.</p>
        <p>All photography, textile motifs, trademarks, and design rights remain the exclusive intellectual property of Royal Threads Haute Couture Ltd.</p>
      </div>
    </div>
  );
};
