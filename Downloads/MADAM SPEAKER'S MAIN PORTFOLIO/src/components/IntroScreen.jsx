import React, { useState, useEffect } from 'react'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function IntroScreen({ onComplete }) {
  const [isVisible, setIsVisible] = useState(true)
  const [isExiting, setIsExiting] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const handleEnter = () => {
    setIsExiting(true)
    setTimeout(() => {
      setIsVisible(false)
      onComplete()
    }, 1000)
  }

  if (!isVisible) return null

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-1000 ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Animated background with gradient mesh */}
      <div className="absolute inset-0 bg-forest-darkest">
        {/* Flowing gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-forest-mid/20 via-forest-darkest to-forest-darkest"></div>

        {/* Animated orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-glowing rounded-full mix-blend-screen filter blur-3xl opacity-5 animate-pulse" style={{ animationDuration: '4s' }}></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sunlight rounded-full mix-blend-screen filter blur-3xl opacity-5 animate-pulse" style={{ animationDuration: '6s' }}></div>
        <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-emerald-glowing rounded-full mix-blend-screen filter blur-3xl opacity-5 animate-float"></div>

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(72, 187, 120, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(72, 187, 120, 0.5) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        ></div>

        {/* Cursor glow effect */}
        <div
          className="absolute w-96 h-96 rounded-full bg-emerald-glowing/10 filter blur-3xl pointer-events-none transition-all duration-300"
          style={{
            left: mousePos.x - 192,
            top: mousePos.y - 192,
          }}
        ></div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-emerald-glowing rounded-full opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${8 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
            }}
          ></div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-20 h-full flex flex-col items-center justify-center px-6 py-20">
        {/* Top accent */}
        <div className="mb-16 animate-fade-in-up">
          <div className="flex items-center gap-3 justify-center">
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-emerald-glowing"></div>
            <span className="text-xs font-display font-semibold text-emerald-glowing tracking-widest uppercase">Welcome to</span>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-emerald-glowing"></div>
          </div>
        </div>

        {/* Main Title - Staggered letter animation */}
        <div className="mb-8 text-center overflow-hidden max-w-4xl">
          <h1 className="text-7xl md:text-8xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-cream-light via-emerald-glowing to-sunlight mb-4" style={{
            animation: 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}>
            Darshini
          </h1>
          <h1 className="text-7xl md:text-8xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-sunlight via-emerald-glowing to-cream-light" style={{
            animation: 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards',
            opacity: 0,
          }}>
            Kanaparthi
          </h1>
        </div>

        {/* Subtitle with animated underline */}
        <div className="mb-12 text-center overflow-hidden" style={{
          animation: 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards',
          opacity: 0,
        }}>
          <p className="text-xl md:text-2xl text-sage-soft font-light mb-4">
            Creative Engineer & Full-Stack Developer
          </p>
          <div className="h-1 w-32 mx-auto bg-gradient-to-r from-emerald-glowing via-sunlight to-emerald-glowing rounded-full opacity-60"></div>
        </div>

        {/* Tech Stack Preview */}
        <div className="mb-16 glass-card rounded-xl p-6 md:p-8 max-w-2xl border border-emerald-glowing/20 backdrop-blur-xl" style={{
          animation: 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards',
          opacity: 0,
        }}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-emerald-glowing" />
            <p className="text-xs font-display font-semibold text-emerald-glowing tracking-widest uppercase">Featured Work</p>
          </div>
          <p className="text-sm md:text-base text-sage-soft leading-relaxed">
            Explore an immersive 3D forest environment showcasing AI applications, full-stack development, and voice automation systems. Each location tells a story of innovation and creativity.
          </p>
        </div>

        {/* CTA Buttons */}
        <div
          className="flex flex-col md:flex-row gap-4 items-center justify-center"
          style={{
            animation: 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.6s forwards',
            opacity: 0,
          }}
        >
          <button
            onClick={handleEnter}
            className="group relative px-10 py-4 rounded-lg font-semibold text-forest-darkest overflow-hidden transition-all duration-300"
          >
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-glowing via-sunlight to-emerald-glowing group-hover:via-emerald-glowing transition-all duration-500"></div>
            <div className="absolute inset-0.5 bg-forest-darkest rounded-[6px] group-hover:opacity-0 transition-opacity duration-300"></div>

            {/* Text */}
            <span className="relative flex items-center gap-2 justify-center">
              Enter the Forest
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </span>
          </button>

          <button
            onClick={handleEnter}
            className="px-8 py-4 rounded-lg font-semibold text-cream-light border border-emerald-glowing/40 hover:border-emerald-glowing transition-all duration-300 hover:bg-emerald-glowing/10"
          >
            Learn More
          </button>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-3"
          style={{
            animation: 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards',
            opacity: 0,
          }}
        >
          <p className="text-xs text-sage-soft/60 tracking-widest uppercase">Scroll or click to begin</p>
          <div className="flex flex-col gap-2">
            <div className="w-6 h-10 border border-emerald-glowing/40 rounded-full flex items-start justify-center p-2">
              <div className="w-1 h-2 bg-emerald-glowing rounded-full animate-bounce"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative elements - corners */}
      <div className="absolute top-0 left-0 w-40 h-40 border-t border-l border-emerald-glowing/20 rounded-br-3xl"></div>
      <div className="absolute bottom-0 right-0 w-40 h-40 border-b border-r border-sunlight/20 rounded-tl-3xl"></div>
    </div>
  )
}
