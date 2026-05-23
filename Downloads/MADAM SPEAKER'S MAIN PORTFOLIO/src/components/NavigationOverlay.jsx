import React from 'react'

export default function NavigationOverlay({ activeSection }) {
  // Jump to specific scroll offsets based on the milestone
  const scrollToMilestone = (percent) => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight
    const target = totalHeight * percent
    window.scrollTo({
      top: target,
      behavior: 'smooth'
    })
  }

  // Active section calculation based on prop
  const active = activeSection

  // Get current scroll percentage for initial state on render
  const getScrollPercent = () => {
    if (typeof window === 'undefined') return 0
    const total = document.documentElement.scrollHeight - window.innerHeight
    return total > 0 ? (window.scrollY / total) * 100 : 0
  }

  return (
    <>
      {/* Top Scroll Progress Indicator */}
      <div
        id="scroll-progress-bar"
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-sunlight via-emerald-glowing to-sunlight-soft z-50 transition-all duration-75"
        style={{ width: `${getScrollPercent()}%` }}
      />

      {/* Main Header / Navigation */}
      <header className="fixed top-0 left-0 w-full px-6 md:px-12 py-5 z-40 flex items-center justify-between pointer-none select-none">
        
        {/* Branding Logo */}
        <div 
          onClick={() => scrollToMilestone(0)}
          className="flex items-center gap-2 cursor-pointer pointer-auto group"
        >
          <img
            src="/dk-logo.png"
            alt="DK Logo"
            className="h-10 w-10 rounded-full object-cover ring-2 ring-yellow-400/60 group-hover:ring-yellow-300 transition-all duration-300 shadow-lg"
          />
          <span className="text-cream-light font-display font-semibold text-xl tracking-wider group-hover:text-sunlight transition-colors duration-300">DARSHINI KANAPARTHI</span>
        </div>

        {/* Minimalist Nav Links */}
        <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-full glass-card border border-sage-soft/10 shadow-lg pointer-auto">
          <button
            onClick={() => scrollToMilestone(0)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 focus:outline-none ${
              active === 'hero'
                ? 'bg-cream-light text-forest-darkest shadow-md'
                : 'text-sage-soft hover:text-cream-light'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => scrollToMilestone(0.33)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 focus:outline-none ${
              active === 'about'
                ? 'bg-cream-light text-forest-darkest shadow-md'
                : 'text-sage-soft hover:text-cream-light'
            }`}
          >
            About
          </button>
          <button
            onClick={() => scrollToMilestone(0.66)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 focus:outline-none ${
              active === 'projects'
                ? 'bg-cream-light text-forest-darkest shadow-md'
                : 'text-sage-soft hover:text-cream-light'
            }`}
          >
            Projects
          </button>
          <button
            onClick={() => scrollToMilestone(1.0)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 focus:outline-none ${
              active === 'contact'
                ? 'bg-cream-light text-forest-darkest shadow-md'
                : 'text-sage-soft hover:text-cream-light'
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Empty placeholder to balance header layout (right side occupied by AudioController) */}
        <div className="w-10 h-10 md:w-16" />
      </header>
    </>
  )
}
