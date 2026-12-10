import { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2, HelpCircle } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const faqs = [
  {
    q: 'How do Students and Teachers log in?',
    a: 'Both roles use the shared /login page. Based on your account role, ShikshaMitra automatically routes you to either the Student Portal or the Teacher Studio.',
  },
  {
    q: 'Can I test both roles right away?',
    a: 'Yes! Visit /login and click "Use Student Demo" or "Use Teacher Demo" to populate the seeded credentials.',
  },
  {
    q: 'Are course progress and grades persisted?',
    a: 'Yes, all users, courses, lessons, enrollments, submissions, and grades are stored in MongoDB.',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', role: 'Student', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: '', email: '', role: 'Student', message: '' });
  };

  return (
    <div className="bg-[#f8faff] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Contact <span className="brand-text-gradient">ShikshaMitra</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Have questions about onboarding your institution, courses, or role workspaces? Reach out below.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Contact Form */}
          <Card className="lg:col-span-7">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Send us a Message</h2>
            {submitted ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Inquiry Received
                </div>
                <p className="text-sm">
                  Thank you for contacting ShikshaMitra! Our academic support team will respond shortly.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  onClick={() => setSubmitted(false)}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Aarav Mehta"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@shikshamitra.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    I am a
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="Student">Student</option>
                    <option value="Teacher">Teacher / Faculty</option>
                    <option value="Administrator">Academic Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can we help you on ShikshaMitra?"
                    className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <Button type="submit" variant="primary">
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            )}
          </Card>

          {/* Info & FAQs */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Academic Helpdesk</h2>
              <div className="space-y-3 text-sm text-slate-600">
                <p className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-violet-600 shrink-0" />
                  support@shikshamitra.edu
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-blue-600 shrink-0" />
                  +91 (080) 4123-9800
                </p>
                <p className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-violet-600 shrink-0" />
                  ShikshaMitra Digital Campus, Bengaluru
                </p>
              </div>
            </Card>

            <Card className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 inline-flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-blue-600" />
                Quick FAQs
              </h2>
              <div className="space-y-3">
                {faqs.map((faq) => (
                  <div key={faq.q} className="pb-3 last:pb-0 border-b last:border-b-0 border-slate-100">
                    <p className="text-sm font-bold text-slate-900">{faq.q}</p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
