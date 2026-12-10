import React, { useState } from 'react';
import {
  Crown,
  Sparkles,
  ShieldCheck,
  Send,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';
import { submitContactInquiry } from '../services/inquiryService';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/common/SafeImage';
import { ROYAL_MEDIA } from '../utils/royalMedia';

interface InfoPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<InfoPageProps> = ({ onNavigate }) => {
  const { settings } = useStore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7D1128] dark:text-[#D4AF70]">
          About {settings.storeName}
        </p>
        <h1 className="font-royal text-3xl sm:text-5xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Every Celebration Deserves Royalty
        </h1>
        <p className="text-sm sm:text-base text-[#574D4B] dark:text-[#C9BCB8] max-w-2xl mx-auto">
          Thoughtfully curated Indian wedding and occasionwear for Men, Women, Boys, and Girls—combining timeless embroidery with contemporary tailoring.
        </p>
      </div>

      <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#E6DDD0] dark:border-[#2B1B20] relative">
        <SafeImage
          src={ROYAL_MEDIA.heroWedding}
          alt="Royal Threads wedding and occasionwear showcase"
          loading="eager"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-6 sm:p-8">
          <p className="text-[#FAF7F2] text-xs sm:text-sm max-w-xl leading-relaxed">
            Atelier story placeholder — update this brand overview with your own workshop locations, founder note, and craftsmanship heritage in the site configuration.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#7D1128] text-[#FAF7F2] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="font-royal text-xl font-bold text-[#171414] dark:text-[#F6F1EA]">Regional Fabrics</h2>
          <p className="text-xs text-[#574D4B] dark:text-[#C9BCB8] leading-relaxed">
            Collections spanning raw silk, Banarasi brocade, velvet, Chanderi, and georgette, with fabric and care notes listed clearly on every garment page.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#7D1128] text-[#FAF7F2] flex items-center justify-center">
            <Crown className="w-5 h-5" />
          </div>
          <h2 className="font-royal text-xl font-bold text-[#171414] dark:text-[#F6F1EA]">Ceremonial Craft</h2>
          <p className="text-xs text-[#574D4B] dark:text-[#C9BCB8] leading-relaxed">
            Silhouettes finished with zardozi, resham, gota patti, and sequin detailing suited to weddings, sangeets, receptions, and family festivities.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#7D1128] text-[#FAF7F2] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="font-royal text-xl font-bold text-[#171414] dark:text-[#F6F1EA]">Attire for Everyone</h2>
          <p className="text-xs text-[#574D4B] dark:text-[#C9BCB8] leading-relaxed">
            Coordinated occasion clothing across Men&apos;s, Women&apos;s, Boys&apos;, and Girls&apos; collections with size charts available on every piece.
          </p>
        </div>
      </div>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => onNavigate('/wedding')}
          className="px-8 py-3.5 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          Shop Wedding Edit
        </button>
      </div>
    </div>
  );
};

export const ContactPage: React.FC<InfoPageProps> = () => {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      await submitContactInquiry({
        name,
        email,
        phone,
        subject: subject || 'General Couture Consultation',
        message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      console.warn('Inquiry submit error:', err);
      setSubmitError('Unable to send inquiry right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-2">
        <h1 className="font-royal text-3xl sm:text-4xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Contact Us
        </h1>
        <p className="text-xs sm:text-sm text-[#574D4B] dark:text-[#C9BCB8] max-w-lg mx-auto">
          Questions about sizing, styling, or an existing order? Reach out to the {settings.storeName} team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-2">
            <div className="flex items-center gap-3 text-[#7D1128] dark:text-[#D4AF70]">
              <Phone className="w-5 h-5" />
              <h2 className="font-semibold text-sm text-[#171414] dark:text-[#F6F1EA]">Store Phone</h2>
            </div>
            <p className="text-xs text-[#4A4240] dark:text-[#D5CBC7] font-mono">{settings.contactPhone}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-2">
            <div className="flex items-center gap-3 text-[#7D1128] dark:text-[#D4AF70]">
              <Mail className="w-5 h-5" />
              <h2 className="font-semibold text-sm text-[#171414] dark:text-[#F6F1EA]">Email Support</h2>
            </div>
            <p className="text-xs text-[#4A4240] dark:text-[#D5CBC7] font-mono">{settings.contactEmail}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-2">
            <div className="flex items-center gap-3 text-[#7D1128] dark:text-[#D4AF70]">
              <MapPin className="w-5 h-5" />
              <h2 className="font-semibold text-sm text-[#171414] dark:text-[#F6F1EA]">Store Address</h2>
            </div>
            <p className="text-xs text-[#4A4240] dark:text-[#D5CBC7] leading-relaxed">{settings.atelierAddress}</p>
          </div>
        </div>

        <div className="lg:col-span-2 p-8 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-6">
          <h2 className="font-royal text-xl font-bold text-[#171414] dark:text-[#F6F1EA] pb-3 border-b border-[#E6DDD0] dark:border-[#2B1B20]">
            Send an Inquiry
          </h2>

          {submitted && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Thank you. Your inquiry has been received and saved for our team.</span>
            </div>
          )}

          {submitError && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E6DDD0] dark:border-[#2B1B20] bg-transparent text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E6DDD0] dark:border-[#2B1B20] bg-transparent text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-1">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E6DDD0] dark:border-[#2B1B20] bg-transparent text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-1">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Sizing question / Order support"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E6DDD0] dark:border-[#2B1B20] bg-transparent text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-[#171414] dark:text-[#F6F1EA] block mb-1">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your garment question, preferred size, or order number..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E6DDD0] dark:border-[#2B1B20] bg-transparent text-[#171414] dark:text-[#F6F1EA] focus:outline-none focus:border-[#7D1128]"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 rounded-xl bg-[#7D1128] hover:bg-[#5E0B1D] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { settings } = useStore();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const paymentSummary = [
    settings.codEnabled ? 'Cash on Delivery (COD)' : null,
    settings.onlinePaymentEnabled ? 'UPI & Cards (Online)' : null,
  ]
    .filter(Boolean)
    .join(' and ');

  const faqs = [
    {
      q: 'What fabrics and work details are listed on garment pages?',
      a: 'Each product page displays the garment fabric (such as raw silk, Banarasi brocade, Chanderi, velvet, or georgette), work technique, occasion, and dry-clean care guidance configured in our catalog.',
    },
    {
      q: 'How do I select the right size across Men, Women, Boys, and Girls?',
      a: 'Use the Size Guide link available on every product page and quick-view dialog to compare chest, waist, and length measurements in inches before adding to your bag.',
    },
    {
      q: 'How are shipping charges calculated?',
      a: `Orders above ${settings.currencySymbol}${settings.freeShippingThreshold.toLocaleString('en-IN')} qualify for complimentary shipping. Orders below that threshold carry a flat ${settings.currencySymbol}${settings.standardDeliveryCharge.toLocaleString('en-IN')} shipping charge.`,
    },
    {
      q: 'Can I request a size exchange after delivery?',
      a: 'Policy placeholder — please review the Return & Exchange Policy page or contact store support directly with your order number for exchange eligibility and pickup availability.',
    },
    {
      q: 'Which payment methods are currently enabled at checkout?',
      a: paymentSummary
        ? `At this time, checkout supports ${paymentSummary} in ${settings.currency}.`
        : `Checkout payment options are managed directly in ${settings.storeName} store settings.`,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-royal text-3xl sm:text-4xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Frequently Asked Questions
        </h1>
        <p className="text-xs text-[#574D4B] dark:text-[#C9BCB8]">
          Sizing, fabric care, shipping thresholds, and checkout details
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              aria-expanded={openIndex === idx}
              className="w-full p-4 sm:p-5 text-left font-semibold text-xs sm:text-sm text-[#171414] dark:text-[#F6F1EA] flex items-center justify-between gap-4 hover:bg-[#FAF7F2] dark:hover:bg-[#1B1014] cursor-pointer"
            >
              <span>{faq.q}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#7D1128] dark:text-[#D4AF70] shrink-0 transition-transform ${
                  openIndex === idx ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openIndex === idx && (
              <div className="px-4 sm:px-5 pb-5 text-xs text-[#4A4240] dark:text-[#D5CBC7] leading-relaxed border-t border-[#E6DDD0]/60 dark:border-[#2B1B20] pt-3">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ type: 'shipping' | 'returns' | 'privacy' | 'terms' }> = ({ type }) => {
  const { settings } = useStore();
  if (type === 'shipping') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 className="font-royal text-3xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Shipping & Delivery Policy
        </h1>
        <div className="p-8 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-4 text-xs sm:text-sm text-[#4A4240] dark:text-[#D5CBC7] leading-relaxed">
          <p className="text-[11px] uppercase tracking-wider text-[#6B5D5A] dark:text-[#B8A8A4]">
            Editable store policy · Shipping rules below reflect active store settings
          </p>
          <h2 className="font-royal text-base font-bold text-[#7D1128] dark:text-[#D4AF70]">
            1. Shipping Charges & Free Delivery Threshold
          </h2>
          <p className="tabular-nums">
            Orders with a subtotal above {settings.currencySymbol}
            {settings.freeShippingThreshold.toLocaleString('en-IN')} qualify for complimentary shipping. Orders below{' '}
            {settings.currencySymbol}
            {settings.freeShippingThreshold.toLocaleString('en-IN')} carry a standard delivery fee of{' '}
            {settings.currencySymbol}
            {settings.standardDeliveryCharge.toLocaleString('en-IN')}.
          </p>
          <h2 className="font-royal text-base font-bold text-[#7D1128] dark:text-[#D4AF70]">2. Dispatch Windows</h2>
          <p>
            Dispatch timelines depend on each garment&apos;s ready-to-ship or made-to-order status shown on its product page. Tracking numbers are visible once an order status is updated.
          </p>
        </div>
      </div>
    );
  }

  if (type === 'returns') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 className="font-royal text-3xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Return & Exchange Policy
        </h1>
        <div className="p-8 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-4 text-xs sm:text-sm text-[#4A4240] dark:text-[#D5CBC7] leading-relaxed">
          <p className="text-[11px] uppercase tracking-wider text-[#6B5D5A] dark:text-[#B8A8A4]">
            Policy placeholder — site owner should customize final return/exchange window and conditions
          </p>
          <h2 className="font-royal text-base font-bold text-[#7D1128] dark:text-[#D4AF70]">
            1. Condition for Exchange
          </h2>
          <p>
            Standard-size clothing should remain unworn, unwashed, and complete with original tags when requesting an exchange with {settings.storeName} support.
          </p>
          <h2 className="font-royal text-base font-bold text-[#7D1128] dark:text-[#D4AF70]">2. How to Request</h2>
          <p>
            Reach out via the Contact page or at {settings.contactEmail} with your order number to check exchange availability.
          </p>
        </div>
      </div>
    );
  }

  if (type === 'privacy') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <h1 className="font-royal text-3xl font-bold text-[#171414] dark:text-[#F6F1EA]">
          Privacy Policy
        </h1>
        <div className="p-8 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-4 text-xs sm:text-sm text-[#4A4240] dark:text-[#D5CBC7] leading-relaxed">
          <p>
            {settings.storeName} stores customer account profiles, saved addresses, wishlists, and order records strictly to fulfill and support customer orders.
          </p>
          <p>
            Internal supplier and store configuration details remain restricted from public customer access.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-royal text-3xl font-bold text-[#171414] dark:text-[#F6F1EA]">Terms & Conditions</h1>
      <div className="p-8 rounded-2xl bg-white dark:bg-[#150D10] border border-[#E6DDD0] dark:border-[#2B1B20] space-y-4 text-xs sm:text-sm text-[#4A4240] dark:text-[#D5CBC7] leading-relaxed">
        <p>
          By browsing or placing an order on {settings.storeName}, you agree to provide accurate delivery information and comply with applicable store terms.
        </p>
        <p>
          Product pricing, stock availability, and order totals are validated prior to order confirmation.
        </p>
      </div>
    </div>
  );
};
