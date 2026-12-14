import { useState } from 'react'
import Seo from '../components/Seo.jsx'
import { Mail, Clock, Send, CheckCircle2, Loader2 } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumb from '../components/Breadcrumb.jsx'
import { ContactApi } from '../lib/api/resources.js'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await ContactApi.submit(form)
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Could not send your message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Seo title="Contact Us" description="Get in touch with the flysimer support team for help with your eSIM data plan." path="/contact" />
      <Breadcrumb items={[{ label: 'Contact' }]} />
      <PageHeader
        eyebrow="Get In Touch"
        title="Contact Us"
        description="Questions about a plan, activation, or a trip you're planning? Send us a message and we'll get back to you shortly."
      />

      <section className="section-pad">
        <div className="container-app grid grid-cols-1 gap-10 lg:grid-cols-[1.3fr_0.9fr]">
          <div className="card-base p-6 md:p-8">
            {submitted ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
                  <CheckCircle2 size={28} />
                </span>
                <p className="text-lg font-bold text-text-main">Message sent!</p>
                <p className="max-w-xs text-sm text-text-muted">
                  Thanks for reaching out. Our support team will get back to you within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Name">
                    <input
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="input-base"
                    />
                  </Field>
                  <Field label="Email">
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="input-base"
                    />
                  </Field>
                </div>
                <Field label="Subject">
                  <input
                    name="subject"
                    required
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    className="input-base"
                  />
                </Field>
                <Field label="Message">
                  <textarea
                    name="message"
                    required
                    minLength={10}
                    rows={6}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us more..."
                    className="input-base !rounded-3xl resize-none"
                  />
                </Field>
                {error && <p className="text-xs text-red-400">{error}</p>}
                <button type="submit" disabled={submitting} className="btn-primary mt-2 self-start disabled:opacity-60">
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <div className="card-base p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple/10 text-purple-bright">
                <Clock size={20} />
              </span>
              <p className="mt-4 text-sm font-bold text-text-main">Customer Support</p>
              <p className="mt-1 text-sm text-text-muted">24/7 assistance, every day of the year.</p>
            </div>
            <div className="card-base p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple/10 text-purple-bright">
                <Mail size={20} />
              </span>
              <p className="mt-4 text-sm font-bold text-text-main">Email</p>
              <a href="mailto:support@flysimer.com" className="mt-1 block text-sm text-purple-bright hover:text-white">
                support@flysimer.com
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-medium text-text-secondary">{label}</span>
      {children}
    </label>
  )
}
