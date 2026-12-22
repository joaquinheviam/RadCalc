// Solicitud de permiso de uso: validación y texto del correo. El formulario
// (components/shared/LegalInfo.jsx) no guarda ni envía nada: solo arma el
// correo que la persona manda desde su propia cuenta.
const FIELDS = ['name', 'email', 'institution', 'country', 'useType', 'beds', 'users', 'commercial', 'content', 'purpose'];

export const EMPTY_REQUEST = { ...Object.fromEntries(FIELDS.map((f) => [f, ''])), wantsPrint: false };

// El tamaño del hospital solo se pide si el uso es hospitalario.
const activeFields = (form) => FIELDS.filter((f) => f !== 'beds' || form.useType === 'hospital');

// Devuelve { campo: claveDelMensaje } con los errores; vacío si está completo.
export function validateRequest(form) {
  const errors = {};
  for (const f of activeFields(form)) {
    const v = form[f].trim();
    if (!v) errors[f] = 'required';
    else if (f === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f] = 'invalidEmail';
    else if (f === 'beds' && !/^\d+$/.test(v)) errors[f] = 'invalidNumber';
    else if (f === 'users' && !(/^\d+$/.test(v) && Number(v) > 0)) errors[f] = 'invalidUsers';
  }
  return errors;
}

export function buildRequest(form, t) {
  const c = t.legal;
  const value = (f) => {
    if (f === 'useType') return c.useTypes[form.useType];
    if (f === 'commercial') return form.commercial === 'yes' ? t.common.yes : t.common.no;
    return form[f].trim();
  };
  const lines = activeFields(form).map((f, i) => `${i + 1}. ${c[f]}\n${value(f)}`);
  // Casilla opcional: queda registrada la respuesta, sea sí o no.
  lines.push(`${lines.length + 1}. ${c.wantsPrintMail}\n${form.wantsPrint ? t.common.yes : t.common.no}`);
  return {
    subject: `${c.mailSubject} (${form.institution.trim()})`,
    body: [c.mailGreeting, c.mailIntro, ...lines, c.mailClosing].join('\n\n'),
  };
}
