import { useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { Shield } from 'lucide-react';

interface LeadFormProps {
  variant?: 'hero' | 'closing';
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const INTAKE_URL = SUPABASE_URL
  ? `${SUPABASE_URL}/functions/v1/abg-lead-intake`
  : 'https://ochuyydjomkpxbzrnptq.supabase.co/functions/v1/abg-lead-intake';
const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;

export function LeadForm({ variant = 'hero' }: LeadFormProps) {
  const [firstName, setFirstName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const recaptchaRef = useRef<ReCAPTCHA | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !phone.trim() || !address.trim()) return;

    if (RECAPTCHA_SITE_KEY && !captchaToken) {
      setError('Please complete the CAPTCHA.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (captchaToken) {
        headers['x-recaptcha-token'] = captchaToken;
      }

      const res = await fetch(INTAKE_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source: 'adu-levenue',
          first_name: firstName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          email: email.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setError('Something went wrong. Please try again.');
        recaptchaRef.current?.reset();
        setCaptchaToken(null);
        return;
      }

      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
        <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">We received your property.</h3>
        <p className="text-gray-500">Someone will review it and reach out shortly. Real response within hours.</p>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 ${variant === 'hero' ? 'p-6 md:p-8' : 'p-8'}`}>
      {variant === 'hero' && (
        <h3 className="text-xl font-bold text-gray-900 mb-1">Get Your ADU Income Plan</h3>
      )}
      {variant === 'closing' && (
        <h3 className="text-xl font-bold text-gray-900 mb-1">Send Us Your Property</h3>
      )}
      <p className="text-sm text-gray-500 mb-5">No commitment. Real property review. Response within hours.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">First Name *</label>
          <input
            type="text"
            required
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
            placeholder="Maria"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition text-gray-900 placeholder-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">Phone Number *</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="(555) 000-0000"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition text-gray-900 placeholder-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">Property Address *</label>
          <input
            type="text"
            required
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="123 Main St, Brooklyn, NY"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition text-gray-900 placeholder-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">Email <span className="text-gray-400 font-normal">(optional)</span></label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition text-gray-900 placeholder-gray-400"
          />
        </div>

        {RECAPTCHA_SITE_KEY ? (
          <div className="flex justify-center">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={RECAPTCHA_SITE_KEY}
              onChange={(token: string | null) => setCaptchaToken(token)}
            />
          </div>
        ) : (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
            Configure VITE_RECAPTCHA_SITE_KEY in Cloudflare Pages before production deploy.
          </p>
        )}

        {error && (
          <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting || !firstName.trim() || !phone.trim() || !address.trim()}
          className="w-full btn-primary text-base py-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Sending...' : 'Get My ADU Plan'}
        </button>

        <div className="flex items-center gap-2 text-xs text-gray-500 justify-center pt-1">
          <Shield className="w-3.5 h-3.5" />
          <span>Your info stays private and is never sold.</span>
        </div>
      </form>
    </div>
  );
}