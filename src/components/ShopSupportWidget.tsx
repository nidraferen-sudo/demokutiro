import React, { useState } from 'react';
import { MessageCircle, Send, ShieldCheck } from 'lucide-react';
import { invokeKutiroAi } from '../lib/aiEngine';
import { useKutiro } from '../lib/store';
import { AiResponse, Seller } from '../types/kutiro';

export function ShopSupportWidget({ seller }: { seller: Seller }) {
  const { lang, products, orders, knowledgeEntries, currentUser } = useKutiro();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{ q: string; res: AiResponse }[]>([]);

  const shopProducts = products.filter((p) => p.sellerId === seller.id && p.isPublished && p.isApproved);
  const approvedKb = knowledgeEntries.filter((k) => k.sellerId === seller.id && k.isApproved);
  const verifiedBuyerOrders = currentUser
    ? orders.filter((o) => o.sellerId === seller.id && o.buyerId === currentUser.id)
    : [];

  const handleAsk = async (qText?: string) => {
    const prompt = (qText ?? question).trim();
    if (!prompt) return;
    setLoading(true);
    const res = await invokeKutiroAi({
      agent: 'shop_support',
      prompt,
      language: lang,
      seller,
      shopProducts,
      buyerVerifiedOrders: verifiedBuyerOrders,
      knowledgeEntries: approvedKb,
    });
    setHistory((prev) => [...prev, { q: prompt, res }]);
    setQuestion('');
    setLoading(false);
  };

  const quickPrompts =
    lang === 'bn'
      ? ['ডেলিভারি চার্জ কত?', 'এই দোকানে কী কী পণ্য আছে?', 'আমার অর্ডারের অবস্থা কী?']
      : ['What are the delivery fees?', 'What products are in stock?', 'Check my order status'];

  return (
    <div className="bg-white rounded-2xl border border-[#E8D7BE] p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display font-bold text-base text-[#3A2115] flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#8A2E1C]" />
            <span>
              {lang === 'bn'
                ? `${seller.shopNameBn} — শপ সাপোর্ট সহায়ক`
                : `${seller.shopNameEn} — Shop Support`}
            </span>
          </h3>
          <p className="text-xs text-[#6E5041] mt-0.5">
            {lang === 'bn'
              ? 'শুধুমাত্র এই দোকানের অনুমোদিত পণ্য, ডেলিভারি ও FAQ থেকে উত্তর দেয়। অন্য ক্রেতা বা ব্যক্তিগত নোট দেখায় না।'
              : 'Strictly scoped to this shop’s approved catalog, delivery rules, FAQ, and your own verified orders.'}
          </p>
        </div>
        <ShieldCheck className="w-4 h-4 text-[#1B5E4B] shrink-0 mt-1" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => void handleAsk(qp)}
            className="text-xs px-3 py-1.5 rounded-full bg-[#FFF7E9] hover:bg-[#F6E9D2] border border-[#DFC9A8] text-[#3A2115] cursor-pointer"
          >
            {qp}
          </button>
        ))}
      </div>

      {history.length > 0 && (
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {history.map((item, idx) => (
            <div key={idx} className="space-y-1.5 text-sm">
              <div className="bg-[#FFF7E9] rounded-xl px-3 py-2 text-[#3A2115] font-medium">
                {item.q}
              </div>
              <div className="bg-[#FAF8F5] border border-[#E8D7BE] rounded-xl px-3 py-2 text-[#3A2115] whitespace-pre-line">
                <div>{item.res.text}</div>
                <div className="mt-1.5 text-[11px] font-mono text-[#6E5041]">
                  {item.res.isFallback ? 'Non-AI Fallback' : item.res.provider} · {item.res.model}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleAsk();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={lang === 'bn' ? 'দোকান সম্পর্কে প্রশ্ন লিখুন...' : 'Ask about products, delivery, or FAQ...'}
          className="flex-1 h-10 px-3.5 rounded-full border border-[#DFC9A8] bg-[#FFF7E9]/40 text-sm focus:outline-none focus:border-[#8A2E1C]"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-10 px-4 rounded-full bg-[#8A2E1C] hover:bg-[#6D2214] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{lang === 'bn' ? 'জিজ্ঞাসা' : 'Ask'}</span>
        </button>
      </form>
    </div>
  );
}
