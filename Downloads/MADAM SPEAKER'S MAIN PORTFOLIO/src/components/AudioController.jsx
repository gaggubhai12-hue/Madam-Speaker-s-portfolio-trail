import React, { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

export default function AudioController() {
  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    // Elegant, soothing, slow-tempo background instrumental
    const audio = new Audio('/NOT FADE IN FADE OUT.mp3')
    audio.loop = true
    audio.volume = 0.15 // Gentle, non-intrusive background volume
    audio.muted = true // Start muted to allow browser autoplay policies
    audioRef.current = audio

    // Add error handler
    const handleError = () => {
      console.error("Audio loading error:", audio.error)
    }
    audio.addEventListener('error', handleError)

    // Enable play on first user interaction to satisfy browser security policies
    const handleFirstInteraction = () => {
      if (audioRef.current && !audioRef.current.paused === false) {
        // Start playing on first interaction
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true)
            // Remove listeners after first successful start
            removeInteractionListeners()
          })
          .catch((err) => console.log("Audio autoplay postponed:", err))
      }
    }

    const addInteractionListeners = () => {
      window.addEventListener('click', handleFirstInteraction)
      window.addEventListener('scroll', handleFirstInteraction)
      window.addEventListener('touchstart', handleFirstInteraction)
    }

    const removeInteractionListeners = () => {
      window.removeEventListener('click', handleFirstInteraction)
      window.removeEventListener('scroll', handleFirstInteraction)
      window.removeEventListener('touchstart', handleFirstInteraction)
    }

    addInteractionListeners()

    return () => {
      removeInteractionListeners()
      audio.removeEventListener('error', handleError)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const toggleMute = (e) => {
    e.stopPropagation() // Don't trigger 3D raycaster clicks
    
    if (!audioRef.current) return

    if (isMuted) {
      // Unmuting: unmute first, then ensure it's playing
      audioRef.current.muted = false
      setIsMuted(false)
      
      // If not already playing, start playing
      if (audioRef.current.paused) {
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true)
          })
          .catch(err => console.error("Error playing audio on unmute:", err))
      } else {
        setIsPlaying(true)
      }
    } else {
      // Muting: just mute, keep playing in background
      audioRef.current.muted = true
      setIsMuted(true)
    }
  }

  return (
    <div className="fixed top-6 right-6 z-50 pointer-auto">
      <button
        onClick={toggleMute}
        className="glass-card hover:bg-forest-mid/50 border border-sage-soft/20 text-cream-light p-3.5 rounded-full flex items-center justify-center gap-2.5 transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 group focus:outline-none focus:ring-2 focus:ring-sunlight/50"
        title={isMuted ? "Unmute Ambient Sound" : "Mute Ambient Sound"}
        id="audio-toggle-btn"
      >
        {isMuted ? (
          <VolumeX className="w-5 h-5 text-sage-soft group-hover:text-cream-light transition-colors" />
        ) : (
          <Volume2 className="w-5 h-5 text-sunlight animate-pulse-slow" />
        )}
        
        {/* Sound Wave Micro-Animation */}
        <div className="flex items-end gap-0.5 h-3.5 w-6">
          <span className={`w-0.5 bg-sunlight rounded-full transition-all ${isPlaying && !isMuted ? 'animate-[wave_1s_ease-in-out_infinite_0.1s]' : 'h-1'}`} style={{ height: isPlaying && !isMuted ? '' : '3px' }}></span>
          <span className={`w-0.5 bg-sunlight rounded-full transition-all ${isPlaying && !isMuted ? 'animate-[wave_1s_ease-in-out_infinite_0.4s]' : 'h-2'}`} style={{ height: isPlaying && !isMuted ? '' : '5px' }}></span>
          <span className={`w-0.5 bg-sunlight rounded-full transition-all ${isPlaying && !isMuted ? 'animate-[wave_1s_ease-in-out_infinite_0.2s]' : 'h-1.5'}`} style={{ height: isPlaying && !isMuted ? '' : '4px' }}></span>
          <span className={`w-0.5 bg-sunlight rounded-full transition-all ${isPlaying && !isMuted ? 'animate-[wave_1s_ease-in-out_infinite_0.6s]' : 'h-2.5'}`} style={{ height: isPlaying && !isMuted ? '' : '6px' }}></span>
        </div>
      </button>

      {/* Tailwind wave anim classes */}
      <style>{`
        @keyframes wave {
          0%, 100% { height: 3px; }
          50% { height: 14px; }
        }
      `}</style>
    </div>
  )
}
