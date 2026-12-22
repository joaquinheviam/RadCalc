import { useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '../../i18n/LangContext.js';
import { IS_INTRANET } from '../../utils/buildTarget.js';
import { REPORT_EMAIL } from '../../utils/mailto.js';
import { copyToClipboard } from '../../utils/clipboard.js';
import { EMPTY_REQUEST, validateRequest, buildRequest } from '../../utils/permissionRequest.js';
import { IconMail, IconCopy, IconPrinter } from '../icons/index.js';
import Modal from './Modal.jsx';

// Enlaces directos: radiocalc.app/es/#terminos, #privacidad y #permiso. En la
// intranet el # lo usa el router, así que ahí no se aplican.
const HASHES = { '#terminos': 'terms', '#privacidad': 'privacy', '#permiso': 'permission' };
export const legalFromHash = () => (IS_INTRANET ? null : HASHES[window.location.hash] || null);

const FIELD_CLASS = 'w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border rounded-lg p-2.5 text-base focus:ring-2 focus:ring-blue-500 outline-none';

function Sections({ items }) {
  return items.map(({ h, p }) => (
    <section key={h}>
      <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">{h}</h3>
      <p>{p}</p>
    </section>
  ));
}

// Copia del texto legal solo para papel o PDF: está oculta en pantalla y, al
// imprimir, reemplaza a toda la página (ver .legal-print en index.css).
function PrintSheet({ title, items }) {
  const { t, lang } = useLang();
  return createPortal(
    <div className="legal-print" aria-hidden="true">
      <h1>{`RadioCalc Clinical: ${title}`}</h1>
      {items.map(({ h, p }) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}
      <footer>
        <p>{t.legal.updated}</p>
        <p>{`https://radiocalc.app/${lang}/ · ${REPORT_EMAIL}`}</p>
        <p>{t.common.copyright}</p>
      </footer>
    </div>,
    document.body,
  );
}

function PrintButton() {
  const { t } = useLang();
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-medium px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
      <IconPrinter size={16} />
      {t.legal.print}
    </button>
  );
}

function Field({ label, error, hint, as: Tag = 'input', children, ...props }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">{label}</label>
      <Tag
        id={id}
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={`${FIELD_CLASS} ${error ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
        {...props}
      >
        {children}
      </Tag>
      {(error || hint) && (
        <p id={`${id}-msg`} className={`mt-1 text-xs ${error ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>{error || hint}</p>
      )}
    </div>
  );
}

function PermissionForm() {
  const { t } = useLang();
  const c = t.legal;
  const [form, setForm] = useState(EMPTY_REQUEST);
  const [tried, setTried] = useState(false);
  const errors = tried ? validateRequest(form) : {};
  const hasErrors = Object.keys(errors).length > 0;

  const field = (name) => ({
    label: c[name],
    name,
    value: form[name],
    error: errors[name] && c[errors[name]],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  // Sin todos los datos no se abre el correo ni se copia el mensaje.
  const submit = (action) => {
    setTried(true);
    const invalid = Object.keys(validateRequest(form));
    if (invalid.length) {
      document.querySelector(`[data-permission-form] [name="${invalid[0]}"]`)?.focus();
      return;
    }
    const { subject, body } = buildRequest(form, t);
    if (action === 'copy') {
      copyToClipboard(`${c.mailTo}: ${REPORT_EMAIL}\n${c.mailSubjectLabel}: ${subject}\n\n${body}`, c.copiedOk, t.common.copiedErr);
    } else {
      window.location.href = `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
    }
  };

  return (
    <div data-permission-form className="space-y-4 text-left">
      <p className="text-sm text-slate-600 dark:text-slate-300">{c.permissionIntro}</p>
      <Field {...field('name')} autoComplete="name" maxLength={120} />
      <Field {...field('email')} type="email" autoComplete="email" maxLength={120} />
      <Field {...field('institution')} autoComplete="organization" maxLength={120} />
      <Field {...field('country')} autoComplete="country-name" maxLength={60} />
      <Field {...field('useType')} as="select">
        <option value="">{c.useTypePlaceholder}</option>
        {Object.entries(c.useTypes).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
      </Field>
      {form.useType === 'hospital' && <Field {...field('beds')} hint={c.bedsHint} inputMode="numeric" maxLength={6} />}
      <Field {...field('users')} inputMode="numeric" maxLength={8} />
      <Field {...field('commercial')} as="select">
        <option value="">{c.useTypePlaceholder}</option>
        <option value="yes">{t.common.yes}</option>
        <option value="no">{t.common.no}</option>
      </Field>
      <Field {...field('content')} placeholder={c.contentPlaceholder} maxLength={200} />
      <Field {...field('purpose')} as="textarea" rows={3} maxLength={600} />
      <details className="text-sm text-slate-600 dark:text-slate-300">
        <summary className="cursor-pointer font-medium text-blue-600 dark:text-blue-400">{c.readTerms}</summary>
        <div className="mt-3 space-y-4 leading-relaxed"><Sections items={c.termsSections} /></div>
      </details>
      <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
        <input
          type="checkbox"
          name="wantsPrint"
          checked={form.wantsPrint}
          onChange={(e) => setForm((f) => ({ ...f, wantsPrint: e.target.checked }))}
          className="mt-0.5 h-4 w-4 shrink-0"
        />
        {c.wantsPrint}
      </label>
      {form.wantsPrint && <PrintButton />}
      <PrintSheet title={c.termsTitle} items={c.termsSections} />
      {hasErrors && <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">{c.fixErrors}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => submit('mail')} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 transition-colors">
          <IconMail size={16} />
          {c.send}
        </button>
        <button type="button" onClick={() => submit('copy')} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 text-sm font-medium px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
          <IconCopy size={16} />
          {c.copy}
        </button>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{c.noMailHint}</p>
    </div>
  );
}

export default function LegalInfo({ view, onView, onClose }) {
  const { t } = useLang();
  const c = t.legal;
  const privacy = IS_INTRANET
    ? c.privacySections.map((s, i) => (i === 1 ? { ...s, p: c.privacyIntranet } : s))
    : c.privacySections;

  // Quita el # del enlace directo, para que no se vuelva a abrir al recargar.
  const close = () => {
    if (legalFromHash()) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    onClose();
  };

  return createPortal(
    <Modal key={view} title={c[`${view}Title`]} onClose={close} closeLabel={t.common.closeAria}>
      {view === 'permission' ? <PermissionForm /> : (
        <div className="space-y-4 text-sm text-left text-slate-600 dark:text-slate-300 leading-relaxed">
          <Sections items={view === 'terms' ? c.termsSections : privacy} />
          <PrintSheet title={c[`${view}Title`]} items={view === 'terms' ? c.termsSections : privacy} />
          <div className="flex flex-wrap gap-3">
            {view === 'terms' && (
              <button type="button" onClick={() => onView('permission')} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 transition-colors">
                <IconMail size={16} />
                {c.permissionButton}
              </button>
            )}
            <PrintButton />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{c.updated}</p>
        </div>
      )}
    </Modal>,
    document.body,
  );
}
