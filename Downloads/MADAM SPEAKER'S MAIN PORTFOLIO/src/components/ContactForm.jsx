import React, { useState } from 'react'
import { Send, CheckCircle2, User, Mail, MessageSquare } from 'lucide-react'
import confetti from 'canvas-confetti'

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const validate = () => {
    const tempErrors = {}
    if (!form.name.trim()) tempErrors.name = 'Please provide your name.'
    if (!form.email.trim()) {
      tempErrors.email = 'Please provide your email address.'
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      tempErrors.email = 'Please enter a valid email address.'
    }
    if (!form.message.trim()) tempErrors.message = 'Please write a message.'
    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!validate()) return

    setIsSubmitting(true)

    // Simulate mock secure server submission delay
    setTimeout(() => {
      setIsSubmitting(false)
      setIsSubmitted(true)
      
      // Trigger a gorgeous celebratory confetti burst!
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ffd966', '#48bb78', '#a3f7bf', '#ffffff']
      })
      
      // Reset form fields
      setForm({ name: '', email: '', message: '' })
    }, 1500)
  }

  return (
    <div className="w-full max-w-lg glass-card rounded-3xl p-6 md:p-8 border border-sage-soft/10 shadow-2xl pointer-auto">
      
      {isSubmitted ? (
        <div className="text-center py-8 space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-emerald-glowing/10 border border-emerald-glowing/30 rounded-full text-emerald-glowing animate-bounce mb-2">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h3 className="font-display font-bold text-2xl text-cream-light">
            Message Sent!
          </h3>
          <p className="text-sm text-sage-soft leading-relaxed max-w-sm mx-auto">
            Thank you for reaching out. Darshini has received your message and will get back to you shortly!
          </p>
          <button
            onClick={() => setIsSubmitted(false)}
            className="mt-6 px-6 py-2 rounded-xl bg-forest-mid text-cream-light border border-sage-soft/15 text-xs font-semibold uppercase tracking-wider hover:bg-forest-light transition-all active:scale-95 cursor-pointer"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-2xl text-cream-light text-glow">
              Get In Touch
            </h3>
            <p className="text-xs text-sage-soft font-normal">
              Have an exciting idea or project? Drop a message in the clearing.
            </p>
          </div>

          {/* Name Input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-sage-soft tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-emerald-glowing" />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Jane Doe"
              className="w-full px-4 py-2.5 rounded-xl text-sm glass-input"
            />
            {errors.name && (
              <span className="text-[10px] text-red-400 font-semibold tracking-wide block pl-1">
                {errors.name}
              </span>
            )}
          </div>

          {/* Email Input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-sage-soft tracking-wider flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-emerald-glowing" />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="e.g. jane@example.com"
              className="w-full px-4 py-2.5 rounded-xl text-sm glass-input"
            />
            {errors.email && (
              <span className="text-[10px] text-red-400 font-semibold tracking-wide block pl-1">
                {errors.email}
              </span>
            )}
          </div>

          {/* Message Input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-sage-soft tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-glowing" />
              <span>Your Message</span>
            </label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell me about your project..."
              className="w-full px-4 py-2.5 rounded-xl text-sm glass-input resize-none no-scrollbar"
            />
            {errors.message && (
              <span className="text-[10px] text-red-400 font-semibold tracking-wide block pl-1">
                {errors.message}
              </span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 rounded-xl bg-gradient-to-r from-sunlight via-emerald-glowing to-sunlight-soft text-forest-darkest font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:brightness-110 active:scale-[0.98] ${
              isSubmitting ? 'opacity-80 cursor-wait' : ''
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-forest-darkest border-t-transparent rounded-full animate-spin" />
                <span>Sending...</span>
              </span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Cast Message</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  )
}
