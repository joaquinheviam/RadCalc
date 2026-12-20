import { useState } from 'react';
import { useLang } from '../../i18n/LangContext.js';
import { copyToClipboard } from '../../utils/clipboard.js';
import { buildMailto, REPORT_EMAIL, LINKEDIN_URL, getInstagram } from '../../utils/mailto.js';
import { IconLinkedin, IconInstagram, IconMail, IconCopy, IconInfo, IconClock, IconStar } from '../icons/index.js';
import DonationButton from './DonationButton.jsx';
import Changelog from './Changelog.jsx';
import AboutInfo from './AboutInfo.jsx';
import Sponsors from './Sponsors.jsx';
import LegalInfo, { legalFromHash } from './LegalInfo.jsx';
import { OPEN_EVENT as OPEN_LANG_PROMPT_EVENT } from '../../hooks/useLanguageRequestPrompt.js';

export default function SiteFooter() {
  const { t, lang } = useLang();
  const [openModal, setOpenModal] = useState(legalFromHash); // null | 'changelog' | 'about' | 'sponsors' | 'terms' | 'privacy' | 'permission'
  return (
    <footer className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4 text-center">
      <DonationButton />
      <div className="flex items-center justify-center gap-4 flex-wrap">
        <button
          onClick={() => setOpenModal('about')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconInfo size={16} />
          {t.common.aboutButton}
        </button>
        <button
          onClick={() => setOpenModal('changelog')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconClock size={16} />
          {t.common.changelogButton}
        </button>
        <button
          onClick={() => setOpenModal('sponsors')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconStar size={16} />
          {t.common.sponsorsButton}
        </button>
        <button
          onClick={() => window.dispatchEvent(new Event(OPEN_LANG_PROMPT_EVENT))}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <span aria-hidden="true">🌐</span>
          {t.common.otherLanguageLink}
        </button>
      </div>
      {openModal === 'changelog' && <Changelog onClose={() => setOpenModal(null)} />}
      {openModal === 'about' && <AboutInfo onClose={() => setOpenModal(null)} />}
      {openModal === 'sponsors' && (
        <Sponsors onClose={() => setOpenModal(null)} onOpenAbout={() => setOpenModal('about')} />
      )}
      {['terms', 'privacy', 'permission'].includes(openModal) && (
        <LegalInfo view={openModal} onView={setOpenModal} onClose={() => setOpenModal(null)} />
      )}
      <div data-nosnippet="" className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
        {t.common.disclaimer}
      </div>
      <div className="flex items-center justify-center gap-4 flex-wrap">
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconLinkedin size={16} />
          {t.common.createdBy} Dr. Joaquín Hevia M.
        </a>
        <a
          href={getInstagram(lang).url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.common.instagramAria}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
        >
          <IconInstagram size={16} />
          {getInstagram(lang).handle}
        </a>
        <a
          href={buildMailto(null, lang, 'bug')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconMail size={16} />
          {t.common.reportBugGeneral}
        </a>
        <a
          href={buildMailto(null, lang, 'update')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconMail size={16} />
          {t.common.suggestUpdate}
        </a>
        <a
          href={buildMailto(null, lang, 'suggestion')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconMail size={16} />
          {t.common.suggestGeneral}
        </a>
        <button
          onClick={() => copyToClipboard(REPORT_EMAIL, t.common.emailCopiedOk, t.common.copiedErr)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        >
          <IconCopy size={16} />
          {t.common.copyEmail}
        </button>
      </div>
      <div className="flex items-center justify-center gap-4 flex-wrap">
        <button type="button" onClick={() => setOpenModal('terms')} className="text-xs text-slate-500 dark:text-slate-400 underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
          {t.legal.termsButton}
        </button>
        <button type="button" onClick={() => setOpenModal('privacy')} className="text-xs text-slate-500 dark:text-slate-400 underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
          {t.legal.privacyButton}
        </button>
        <button type="button" onClick={() => setOpenModal('permission')} className="text-xs text-slate-500 dark:text-slate-400 underline hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
          {t.legal.permissionButton}
        </button>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{t.common.copyright}</p>
      <p className="text-[11px] text-slate-300 dark:text-slate-600">{REPORT_EMAIL} · RadioCalc Clinical</p>
    </footer>
  );
}
