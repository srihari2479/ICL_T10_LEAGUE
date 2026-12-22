import { createScope } from './scope';

// Enquiry / sponsorship / contact modals. UI, copy and validation follow the site design.
// NOTE: these forms are not posted anywhere yet: `submitForm` below is the
// single place to connect your own backend.

export type FormKind = 'enquiry' | 'register' | 'sponsor' | 'contact';
const KINDS: FormKind[] = ['enquiry', 'register', 'sponsor', 'contact'];
const REGISTER_PATH = '/player-registration';
const PRIVACY = '/privacy-policy';

const SPONSOR_INTERESTS = [
  'Franchise Ownership or Operation', 'Creator Franchise Co-Owner', 'Strategic Equity Partner',
  'Creator Brand Ambassador', 'Team-Level Sponsorship', 'Media or Content Partnership',
  'Local Brand Partnership', 'Other',
];
const CONTACT_CATEGORIES = ['Franchise Participation', 'Sponsorship', 'Player Registration', 'Media & Broadcasting', 'General Enquiries'];
export const CITIES: Record<string, string[]> = {
  Telangana: ['Deccan Capitals', 'Warangal Panthers', 'Nizamabad Lions', 'Mahabubnagar Royals'],
  'Andhra Pradesh': ['Vizag Strikers', 'Amarawathi Titans', 'Rayalaseema Rangers', 'Godavari Kings'],
};

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || (import.meta.env.DEV ? 'http://localhost:4000/api/v1' : '/api/v1')).replace(/\/$/, '');

/** Maps the modal's field names to the backend's enquiry schema (see icl-t10-backend/src/modules/enquiries/schema.ts). */
function toEnquiry(kind: FormKind, d: Record<string, string>) {
  const common = { name: d['Last Name'], email: d.Email, phone: d.Phone, consent: d.consent === 'yes' };
  if (kind === 'enquiry') {
    return { type: 'franchise', ...common, company: d.Company || '', preferredState: d.preferred_franchise, franchise: d.LEADCF8, note: d.LEADCF13 || '' };
  }
  if (kind === 'sponsor') {
    return {
      type: 'sponsor', ...common, brand: d.LEADCF12, designation: d.LEADCF16, category: d.LEADCF14, interest: d.LEADCF15,
      budget: d.LEADCF9 || '', website: d.Website || '', objectives: d.LEADCF10, message: d.LEADCF11 || '',
    };
  }
  return { type: 'contact', ...common, category: d.LEADCF19, organization: d.LEADCF18 || '', subject: d.LEADCF17, message: d.LEADCF11 || '' };
}

/** Sends the enquiry to the ICL T10 backend. Rejects on any non-2xx so the modal shows its error state. */
export async function submitForm(kind: FormKind, data: Record<string, string>): Promise<void> {
  const res = await fetch(API_BASE + '/enquiries', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(toEnquiry(kind, data)),
  });
  if (!res.ok) throw new Error('Enquiry failed: ' + res.status);
}

let navigateTo: (path: string) => void = (p) => window.location.assign(p);
export function setNavigator(fn: (path: string) => void) { navigateTo = fn; }

const esc = (v: string) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
const options = (list: string[], sel?: string) => list.map((o) => '<option value="' + esc(o) + '"' + (o === sel ? ' selected' : '') + '>' + esc(o) + '</option>').join('');
const CLOSE_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

interface FieldSpec { id: string; name: string; label: string; type?: string; optional?: boolean; wide?: boolean; select?: boolean; control?: string; attrs?: string }
function field(e: FieldSpec) {
  const label = esc(e.label) + (e.optional ? ' <span class="tat-field__optional">(optional)</span>' : '');
  const control = e.control || '<input class="tat-field__input" id="' + e.id + '" name="' + e.name + '" type="' + (e.type || 'text') + '"' + (e.optional ? '' : ' required') + ' ' + (e.attrs || '') + '>';
  return '<div class="tat-field' + (e.wide ? ' tat-field--wide' : '') + (e.select ? ' tat-field--select' : '') + '"><label class="tat-field__label" for="' + e.id + '">' + label + '</label>' + control + '<p class="tat-field__error" id="' + e.id + '-error" hidden></p></div>';
}
const select = (id: string, name: string, placeholder: string, opts: string) =>
  '<select class="tat-field__input tat-field__select" id="' + id + '" name="' + name + '" required><option value="" disabled selected>' + esc(placeholder) + '</option>' + opts + '</select>';

function successBlock(kind: FormKind) {
  const t = kind === 'enquiry'
    ? { title: 'Thank you. Your enquiry is in.', text: 'A member of the ICL T10 team will get back to you within two working days to talk through the franchise package and your region.' }
    : kind === 'sponsor'
      ? { title: 'Thank you. Your enquiry is in.', text: 'A member of the ICL T10 partnerships team will contact you within two days to talk through the options for your brand.' }
      : kind === 'contact'
        ? { title: 'Thank you. Your message is in.', text: 'A member of the ICL T10 team will get back to you within two working days.' }
        : { title: 'You are registered.', text: 'We will contact you about verification, your district hub and trial dates as soon as they are fixed.' };
  return '<div class="tat-form-success" data-success hidden tabindex="-1"><svg class="tat-form-success__icon" viewBox="0 0 48 48" width="56" height="56" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="22" fill="#ff5500"/><path d="M14 24.5l7 7 13-14" fill="none" stroke="#011238" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><h3 class="tat-form-success__title">' + t.title + '</h3><p class="tat-form-success__text">' + t.text + '</p><button class="tat-btn tat-btn--primary" type="button" data-modal-close>Close</button></div>';
}

const MESSAGES: Record<string, string | Record<string, string>> = {
  'Last Name': { enquiry: 'Please enter your full name.', register: 'Please enter your full name.', sponsor: "Please enter the contact person's name.", contact: 'Please enter your name.' },
  Company: 'Please enter your company name.',
  Phone: 'Please enter a valid 10-digit mobile number.',
  LEADCF19: 'Please choose an enquiry category.', LEADCF18: 'Please enter your organization name.',
  LEADCF17: 'Please enter a subject.', LEADCF12: 'Please enter your brand name.', LEADCF16: 'Please enter your designation.',
  LEADCF14: 'Please enter your business category.', LEADCF15: 'Please choose a sponsorship interest.',
  LEADCF9: 'Please enter your budget range.', LEADCF10: 'Please tell us your marketing objectives.',
  LEADCF11: 'Please enter your message.', Email: 'Please enter a valid email address.', LEADCF8: 'Please choose a franchise.', pathway: 'Please choose your player pathway.',
  preferred_franchise: 'Please choose a preferred franchise.', LEADCF5: 'Please choose a preferred franchise.',
  date_of_birth: 'Please enter your date of birth.', LEADCF52: 'Please enter your date of birth.',
  LEADCF7: 'Please choose your district.', state: 'Please choose your state.', LEADCF4: 'Please choose your state.',
  LEADCF3: 'Please choose your playing role.', LEADCF1: 'Please enter your batting & bowling style.',
  LEADCF2: 'Please enter a full link, starting with https://', SingleLine: 'Please enter your full name.',
  PhoneNumber_countrycode: 'Please enter a valid phone number.', Dropdown: 'Please choose your district.',
  Radio: 'Please choose your playing role.', Website: 'Please enter a full link, starting with https://',
  consent: 'Please agree to the terms and privacy policy to continue.',
};

export type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Show/clear the validation state for one field (shared with the registration page form). */
export function setFieldState(el: Field, kind: string, invalid: boolean) {
  const form = el.form!;
  const errEl = form.querySelector<HTMLElement>('#' + (el.type === 'radio' ? (el.name === 'pathway' ? 'regPath' : 'regRole') : el.id) + '-error');
  const group: Field[] = el.type === 'radio' ? Array.from(form.querySelectorAll<HTMLInputElement>('input[name="' + el.name + '"]')) : [el];
  group.forEach((g) => {
    if (invalid) { g.setAttribute('aria-invalid', 'true'); if (errEl) g.setAttribute('aria-describedby', errEl.id); }
    else { g.removeAttribute('aria-invalid'); g.removeAttribute('aria-describedby'); }
  });
  const wrap = el.closest('.tat-field, .tat-pills, .tat-check');
  if (wrap) wrap.classList.toggle('is-invalid', invalid);
  if (errEl) {
    errEl.textContent = invalid ? messageFor(el, kind) : '';
    errEl.hidden = !invalid;
  }
}
function messageFor(el: Field, kind: string) {
  if ((el.name === 'date_of_birth' || el.name === 'LEADCF52') && el.value) return 'Please enter a valid date of birth.';
  let m = MESSAGES[el.name];
  if (m && typeof m === 'object') m = m[kind];
  return (m as string) || 'Please check this field.';
}

/** Validate every named control of a form; focuses the first invalid one. Returns true when valid. */
export function validateForm(form: HTMLFormElement, kind: string) {
  let firstBad: Field | null = null;
  const seen: Record<string, boolean> = {};
  Array.from(form.elements).forEach((raw) => {
    const el = raw as Field;
    if (!el.name || el.tagName === 'FIELDSET' || el.tagName === 'BUTTON' || seen[el.name]) return;
    seen[el.name] = true;
    if (el.tagName === 'INPUT' && /^(text|email|tel|url)$/.test((el as HTMLInputElement).type)) el.value = el.value.trim();
    const ok = el.checkValidity();
    setFieldState(el, kind, !ok);
    if (!ok && !firstBad) firstBad = el;
  });
  if (firstBad) (firstBad as Field).focus();
  return !firstBad;
}

function buildModal(kind: FormKind): HTMLDialogElement {
  const wrap = document.createElement('div');
  if (kind === 'enquiry') {
    const cityOpts = Object.keys(CITIES).map((s) => '<optgroup label="' + esc(s) + '">' + options(CITIES[s]) + '</optgroup>').join('');
    wrap.innerHTML = '<dialog class="tat-modal" id="enquiryModal" aria-labelledby="enquiryModalTitle" aria-describedby="enquiryModalIntro"><button class="tat-modal__close" type="button" data-modal-close aria-label="Close the enquiry form">' + CLOSE_ICON + '</button><div class="tat-modal__body"><h2 class="tat-modal__title" id="enquiryModalTitle">Enquire About an ICL&nbsp;T10 Franchise</h2><p class="tat-modal__intro" id="enquiryModalIntro">Tell us who you are and which region you want to represent. A member of the ICL T10 team will get back to you within two working days. Whether you run a business in Warangal or invest from Visakhapatnam, the conversation starts with your region.</p><ol class="tat-steps" aria-label="What happens next"><li class="tat-steps__item"><span class="tat-steps__num" aria-hidden="true">1</span><span class="tat-steps__label">We Call You</span></li><li class="tat-steps__item"><span class="tat-steps__num" aria-hidden="true">2</span><span class="tat-steps__label">You See the Details</span></li><li class="tat-steps__item"><span class="tat-steps__num" aria-hidden="true">3</span><span class="tat-steps__label">You Decide</span></li></ol><form id="enquiryForm" class="tat-form" data-form-name="enquiry" novalidate><div class="tat-form__grid">' +
      field({ id: 'enqName', name: 'Last Name', label: 'Full Name', wide: true, attrs: 'autocomplete="name" maxlength="80"' }) +
      field({ id: 'enqCompany', name: 'Company', label: 'Company', optional: true, attrs: 'autocomplete="organization" maxlength="200"' }) +
      field({ id: 'enqPhone', name: 'Phone', label: 'Phone Number', type: 'tel', attrs: 'autocomplete="tel" inputmode="tel" placeholder="+91 98765 43210" maxlength="30" pattern="^(\\+91[\\s\\-]?)?[6-9][0-9]{4}[\\s\\-]?[0-9]{5}$"' }) +
      field({ id: 'enqEmail', name: 'Email', label: 'Email', type: 'email', attrs: 'autocomplete="email" maxlength="100"' }) +
      field({ id: 'enqState', name: 'preferred_franchise', label: 'Preferred Franchise', select: true, control: select('enqState', 'preferred_franchise', 'Select a state', options(['Telangana', 'Andhra Pradesh', 'No preference'])) }) +
      field({ id: 'enqCity', name: 'LEADCF8', label: 'Franchise', select: true, control: select('enqCity', 'LEADCF8', 'Select a franchise', cityOpts) }) +
      field({ id: 'enqNote', name: 'LEADCF13', label: 'Anything You Would Like Us to Know', optional: true, attrs: 'maxlength="500"' }) +
      '</div><div class="tat-check"><input class="tat-check__input" id="enqConsent" name="consent" type="checkbox" value="yes" required><label class="tat-check__label" for="enqConsent">I agree to be contacted about ICL&nbsp;T10 franchise ownership and accept the <a href="' + PRIVACY + '" target="_blank" rel="noopener">privacy policy</a>.</label><p class="tat-field__error tat-check__error" id="enqConsent-error" hidden></p></div><div class="tat-form__actions"><button class="tat-btn tat-btn--primary tat-form__submit" type="submit">Send Enquiry</button><p class="tat-form__status" role="alert" hidden></p><p class="tat-form__note">The franchise package is proposed. Final terms are set out in the franchise agreement.</p></div></form>' + successBlock('enquiry') + '</div></dialog>';
  } else if (kind === 'sponsor') {
    wrap.innerHTML = '<dialog class="tat-modal" id="sponsorModal" aria-labelledby="sponsorModalTitle"><button class="tat-modal__close" type="button" data-modal-close aria-label="Close the sponsorship enquiry form">' + CLOSE_ICON + '</button><div class="tat-modal__body"><h2 class="tat-modal__title" id="sponsorModalTitle">Sponsorship Enquiry</h2><form id="sponsorForm" class="tat-form tat-form--sponsor" data-form-name="sponsor" novalidate><div class="tat-form__grid">' +
      field({ id: 'spoBrand', name: 'LEADCF12', label: 'Brand Name', attrs: 'autocomplete="organization" maxlength="255"' }) +
      field({ id: 'spoContact', name: 'Last Name', label: 'Contact Person', attrs: 'autocomplete="name" maxlength="80"' }) +
      field({ id: 'spoDesignation', name: 'LEADCF16', label: 'Designation', attrs: 'autocomplete="organization-title" maxlength="255"' }) +
      field({ id: 'spoPhone', name: 'Phone', label: 'Phone Number', type: 'tel', attrs: 'autocomplete="tel" inputmode="tel" placeholder="+91 98765 43210" maxlength="30" pattern="^(\\+91[\\s\\-]?)?[6-9][0-9]{4}[\\s\\-]?[0-9]{5}$"' }) +
      field({ id: 'spoEmail', name: 'Email', label: 'Email', type: 'email', attrs: 'autocomplete="email" maxlength="100"' }) +
      field({ id: 'spoCategory', name: 'LEADCF14', label: 'Business Category', attrs: 'maxlength="255"' }) +
      field({ id: 'spoInterest', name: 'LEADCF15', label: 'Sponsorship Interest', select: true, control: select('spoInterest', 'LEADCF15', 'Select an interest', options(SPONSOR_INTERESTS)) }) +
      field({ id: 'spoBudget', name: 'LEADCF9', label: 'Budget Range', optional: true, attrs: 'maxlength="255"' }) +
      field({ id: 'spoWebsite', name: 'Website', label: 'Website', type: 'url', optional: true, wide: true, attrs: 'autocomplete="url" inputmode="url" maxlength="255"' }) +
      field({ id: 'spoObjectives', name: 'LEADCF10', label: 'Marketing Objectives', wide: true, attrs: 'maxlength="500"' }) +
      field({ id: 'spoMessage', name: 'LEADCF11', label: 'Message', optional: true, wide: true, attrs: 'maxlength="1000"' }) +
      '</div><div class="tat-check"><input class="tat-check__input" id="spoConsent" name="consent" type="checkbox" value="yes" required><label class="tat-check__label" for="spoConsent">I agree that ICL T10 may store and use the information I have provided to respond to this enquiry, in line with the <a href="' + PRIVACY + '" target="_blank" rel="noopener">privacy policy</a>.</label><p class="tat-field__error tat-check__error" id="spoConsent-error" hidden></p></div><div class="tat-form__actions"><button class="tat-btn tat-btn--primary tat-form__submit" type="submit">Send Enquiry</button><p class="tat-form__status" role="alert" hidden></p></div></form>' + successBlock('sponsor') + '</div></dialog>';
  } else {
    wrap.innerHTML = '<dialog class="tat-modal" id="contactModal" aria-labelledby="contactModalTitle"><button class="tat-modal__close" type="button" data-modal-close aria-label="Close the contact form">' + CLOSE_ICON + '</button><div class="tat-modal__body"><h2 class="tat-modal__title" id="contactModalTitle">Contact Us</h2><form id="contactForm" class="tat-form tat-form--contact" data-form-name="contact" novalidate><div class="tat-form__grid">' +
      field({ id: 'conCategory', name: 'LEADCF19', label: 'Enquiry Category', select: true, control: select('conCategory', 'LEADCF19', 'Select a category', options(CONTACT_CATEGORIES)) }) +
      field({ id: 'conName', name: 'Last Name', label: 'Name', attrs: 'autocomplete="name" maxlength="80"' }) +
      field({ id: 'conOrganization', name: 'LEADCF18', label: 'Organization', optional: true, attrs: 'autocomplete="organization" maxlength="255"' }) +
      field({ id: 'conEmail', name: 'Email', label: 'Email', type: 'email', attrs: 'autocomplete="email" maxlength="100"' }) +
      field({ id: 'conPhone', name: 'Phone', label: 'Phone Number', type: 'tel', attrs: 'autocomplete="tel" inputmode="tel" placeholder="+91 98765 43210" maxlength="30" pattern="^(\\+91[\\s\\-]?)?[6-9][0-9]{4}[\\s\\-]?[0-9]{5}$"' }) +
      field({ id: 'conSubject', name: 'LEADCF17', label: 'Subject', attrs: 'maxlength="255"' }) +
      field({ id: 'conMessage', name: 'LEADCF11', label: 'Message', optional: true, wide: true, attrs: 'maxlength="1000"' }) +
      '</div><div class="tat-check"><input class="tat-check__input" id="conConsent" name="consent" type="checkbox" value="yes" required><label class="tat-check__label" for="conConsent">I agree that ICL T10 may store and use the information I have provided to respond to this enquiry, in line with the <a href="' + PRIVACY + '" target="_blank" rel="noopener">privacy policy</a>.</label><p class="tat-field__error tat-check__error" id="conConsent-error" hidden></p></div><div class="tat-form__actions"><button class="tat-btn tat-btn--primary tat-form__submit" type="submit">Send Enquiry</button><p class="tat-form__status" role="alert" hidden></p></div></form>' + successBlock('contact') + '</div></dialog>';
  }
  return wrap.firstChild as HTMLDialogElement;
}

function setModalOpenClass(on: boolean) {
  document.documentElement.classList.toggle('tat-modal-open', on);
  document.body.classList.toggle('tat-modal-open', on);
}
function closeModal(d: HTMLDialogElement) {
  if (typeof d.close === 'function') { if (d.open) d.close(); } else d.removeAttribute('open');
  setModalOpenClass(false);
}

export function initForms() {
  const scope = createScope();
  const modals: Partial<Record<FormKind, HTMLDialogElement>> = {};

  function getModal(kind: FormKind) {
    if (modals[kind]) return modals[kind]!;
    const dlg = buildModal(kind);
    document.body.appendChild(dlg);
    modals[kind] = dlg;
    const form = dlg.querySelector('form')!;
    const success = dlg.querySelector<HTMLElement>('[data-success]')!;

    dlg.addEventListener('click', (ev) => {
      const t = ev.target as HTMLElement;
      if (t.closest('[data-modal-close]')) return closeModal(dlg);
      if (t === dlg) {
        const r = dlg.getBoundingClientRect();
        if (!(ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom)) closeModal(dlg);
      }
    });
    dlg.addEventListener('close', () => setModalOpenClass(false));
    const revalidate = (ev: Event) => {
      const t = ev.target as Field;
      if (t.name && t.closest('.is-invalid')) setFieldState(t, kind, !t.checkValidity());
    };
    form.addEventListener('input', revalidate);
    form.addEventListener('change', revalidate);

    if (kind === 'enquiry') {
      const city = form.querySelector<HTMLSelectElement>('#enqCity')!;
      const state = form.querySelector<HTMLSelectElement>('#enqState')!;
      city.addEventListener('change', () => {
        Object.keys(CITIES).forEach((s) => { if (CITIES[s].indexOf(city.value) !== -1) state.value = s; });
        if (state.value) setFieldState(state, kind, false);
      });
    }

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!validateForm(form, kind)) return;
      const status = form.querySelector<HTMLElement>('.tat-form__status')!;
      const btn = form.querySelector<HTMLButtonElement>('.tat-form__submit')!;
      status.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      const data: Record<string, string> = {};
      new FormData(form).forEach((v, k) => { data[k] = String(v); });
      try {
        await submitForm(kind, data);
        form.hidden = true;
        dlg.querySelectorAll<HTMLElement>('.tat-steps, .tat-modal__intro, .tat-modal__title').forEach((e) => { e.hidden = true; });
        success.hidden = false;
        dlg.scrollTop = 0;
        dlg.querySelector<HTMLElement>('.tat-modal__body')!.scrollTop = 0;
        success.focus();
      } catch {
        status.textContent = 'Something went wrong. Please try again, or call +91 93955 67567.';
        status.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send Enquiry';
      }
    });
    return dlg;
  }

  function open(kind: FormKind, trigger?: Element | null) {
    if (kind === 'register') { navigateTo(REGISTER_PATH); return; }
    const dlg = getModal(kind);
    const form = dlg.querySelector('form')!;
    if (form.hidden) { // came back after a successful send: reset
      form.reset();
      form.hidden = false;
      dlg.querySelectorAll<HTMLElement>('.tat-steps, .tat-modal__intro, .tat-modal__title').forEach((e) => { e.hidden = false; });
      dlg.querySelector<HTMLElement>('[data-success]')!.hidden = true;
    }
    if (kind === 'enquiry') {
      let city = trigger && trigger.getAttribute('data-city');
      if (!city) { try { city = (JSON.parse(window.sessionStorage.getItem('icl-t10-franchises') || '[]') || [])[0]; } catch { city = null; } }
      const sel = form.querySelector<HTMLSelectElement>('#enqCity')!;
      if (city && !sel.value) { sel.value = city; if (sel.value) sel.dispatchEvent(new Event('change')); }
    }
    const interest = trigger && trigger.getAttribute('data-interest');
    if (kind === 'sponsor' && interest) {
      const sel = form.querySelector<HTMLSelectElement>('#spoInterest');
      if (sel) { sel.value = interest; if (sel.value) sel.dispatchEvent(new Event('change')); }
    }
    const team = trigger && trigger.getAttribute('data-team');
    if (kind === 'sponsor') {
      const msg = form.querySelector<HTMLInputElement>('#spoMessage');
      if (msg && (!msg.value || msg.value === msg.dataset.teamPrefill)) {
        const text = team ? `I am interested in sponsoring the ${team} team. Please share available opportunities.` : '';
        msg.value = text;
        msg.dataset.teamPrefill = text;
      }
    }
    // close the mobile menu if the trigger lives inside it
    const oc = trigger && trigger.closest('.offcanvas.show');
    const bs = (window as unknown as { bootstrap?: { Offcanvas: { getOrCreateInstance(e: Element): { hide(): void } } } }).bootstrap;
    if (oc && bs) bs.Offcanvas.getOrCreateInstance(oc).hide();

    setModalOpenClass(true);
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    dlg.scrollTop = 0;
    dlg.querySelector<HTMLElement>('.tat-modal__body')!.scrollTop = 0;
    const first = dlg.querySelector<HTMLElement>('.tat-field__input');
    if (first && window.matchMedia('(hover: hover) and (pointer: fine)').matches) first.focus({ preventScroll: true });
  }

  function fromHash() {
    const h = window.location.hash;
    if (h === '#register') open('register');
    if (h === '#enquire-form') open('enquiry');
    if (h === '#sponsor-form') open('sponsor');
    if (h === '#contact-form') open('contact');
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement | null;
    const a = t && t.closest ? t.closest('[data-form]') : null;
    if (!a) return;
    const kind = a.getAttribute('data-form') as FormKind;
    if (!kind || KINDS.indexOf(kind) === -1 || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault();
    open(kind, a);
  }, { signal: scope.signal });
  window.addEventListener('hashchange', fromHash, { signal: scope.signal });
  fromHash();
  (window as unknown as { ICLForms: unknown }).ICLForms = { open };

  return () => {
    scope.dispose();
    (Object.keys(modals) as FormKind[]).forEach((k) => { modals[k]!.remove(); delete modals[k]; });
    setModalOpenClass(false);
    delete (window as unknown as { ICLForms?: unknown }).ICLForms;
  };
}
