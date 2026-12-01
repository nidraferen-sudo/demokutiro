import React, { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { buildShareLinks } from '../lib/i18n';
import { useKutiro } from '../lib/store';

export function ShareButtonRow({ path, titleBn }: { path: string; titleBn: string }) {
  const { lang } = useKutiro();
  const [copied, setCopied] = useState(false);
  const { fullUrl, facebookUrl, whatsappUrl } = buildShareLinks(path, titleBn);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="h-9 px-3 rounded-full border border-[#DFC9A8] bg-white hover:bg-[#FFF7E9] text-xs font-semibold text-[#3A2115] flex items-center gap-1.5 cursor-pointer"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-[#1B5E4B]" /> : <Copy className="w-3.5 h-3.5 text-[#8A2E1C]" />}
        <span>{copied ? (lang === 'bn' ? 'লিংক কপি হয়েছে' : 'Link Copied') : lang === 'bn' ? 'লিংক কপি' : 'Copy Link'}</span>
      </button>
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="h-9 px-3 rounded-full border border-[#1877F2]/30 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-xs font-semibold text-[#1877F2] flex items-center gap-1.5"
      >
        <Share2 className="w-3.5 h-3.5" />
        <span>Facebook</span>
      </a>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="h-9 px-3 rounded-full border border-[#1B5E4B]/30 bg-[#E5F3EE] hover:bg-[#d3ebe2] text-xs font-semibold text-[#1B5E4B] flex items-center gap-1.5"
      >
        <Share2 className="w-3.5 h-3.5" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
