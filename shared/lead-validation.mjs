export const interests = ['ERP · Gestão integrada', 'Software sob medida', 'Outsourcing de software', 'Quero entender as possibilidades'];
const clean = (value, max) => typeof value === 'string' ? value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max) : '';

export function validateLead(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Envie os dados do formulário.' };
  if (typeof input.website === 'string' && input.website.trim()) return { spam: true };
  const lead = {
    name: clean(input.name, 100), company: clean(input.company, 150),
    email: clean(input.email, 160).toLowerCase(), phone: clean(input.phone, 22),
    interest: clean(input.interest, 100), message: clean(input.message, 3000),
    consent: input.consent === true, source: clean(input.source, 200),
    submissionId: clean(input.submissionId, 60),
  };
  if (lead.name.length < 2 || lead.company.length < 2) return { error: 'Informe seu nome e o nome da empresa.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) return { error: 'Informe um e-mail válido.' };
  const digits = lead.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15 || !/^[+()\d\s.\-]+$/.test(lead.phone)) return { error: 'Informe um telefone válido com DDD.' };
  if (!interests.includes(lead.interest)) return { error: 'Selecione a solução de interesse.' };
  if (!lead.consent) return { error: 'Autorize o contato para registrar sua solicitação.' };
  if (!/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(lead.submissionId)) return { error: 'Atualize a página e tente novamente.' };
  return { lead };
}

