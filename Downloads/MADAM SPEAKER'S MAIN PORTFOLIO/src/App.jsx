import React, { useState, useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { Compass } from 'lucide-react'

import EnvironmentEffects from './three/EnvironmentEffects.jsx'
import Hills, { getTerrainHeight } from './three/Hills.jsx'
import Tree from './three/Tree.jsx'
import Leaves from './three/Leaves.jsx'
import Lantern from './three/Lantern.jsx'
import Portal from './three/Portal.jsx'
import CameraController from './three/CameraController.jsx'
import River from './three/River.jsx'

import Moon from './three/Moon.jsx'
import WeatherProvider from './WeatherContext.jsx'

// UI Components
import AudioController from './components/AudioController.jsx'
import NavigationOverlay from './components/NavigationOverlay.jsx'
import StoryOverlay from './components/StoryOverlay.jsx'
import ProjectModal from './components/ProjectModal.jsx'
import Boat from './three/Boat.jsx'


// ─── Darshini's Project Data ────────────────────────────────────────────────
const PROJECTS = [
  {
    title: 'Derma Safe AI',
    description:
      'A fully immersive AI application that detects skin diseases from images and provides treatment suggestions. It uses a deep learning model trained on thousands of skin images to accurately identify various skin conditions. The application also includes a chatbot feature to answer user queries about skin health.',
    specs: {
      focus: 'AI Skin,Hair,Scalp Detection & Treatment Suggestions',
      architecture: 'HTML, CSS, Javascript and Python',
    },
    tags: ['HTML', 'CSS', 'Javascript', 'Python'],
    color: '#00cc99',
    glowColor: '#00cc99',
    position: [8, 0.8, -20],
    scale: [1, 1, 1],
    liveLink: 'https://github.com',
    githubLink: 'https://github.com',
  },
  {
    title: 'Bill Tracker',
    description:
      'A bill-tracking application that helps users keep track of their bills and manage their finances. The application also includes a feature to track expenses and provides insights into spending patterns.',
    specs: {
      focus: 'Bill Tracking & Expense Management',
      architecture: 'HTML · CSS · JavaScript · Python · Node.js · MongoDB · WebSockets',
    },
    tags: ['HTML', 'CSS', 'JavaScript', 'Python', 'Node.js', 'MongoDB', 'WebSockets'],
    color: '#81e6d9',
    glowColor: '#1a6b6b',
    position: [11.5, 1.4, -24],
    scale: [1, 1, 1],
    liveLink: 'https://github.com',
    githubLink: 'https://github.com',
  },
  {
    title: 'Darshi AI',
    description:
      'Darshi AI is an intelligent, low-latency voice assistant that processes real-time spoken commands to deliver immediate, context-aware audio and text responses.',
    specs: {
      focus: 'Real-Time Voice Automation & Contextual Speech Interaction',
      architecture: 'HTML5 · CSS3 · JavaScript (Web Audio API) · Python (Flask/FastAPI & Speech Recognition)',
    },
    tags: ['Web Audio API', 'HTML5', 'CSS3', 'JavaScript', 'Python'],
    color: '#ffd966',
    glowColor: '#b58900',
    position: [14.5, 0.8, -28],
    scale: [1, 1, 1],
    liveLink: 'https://github.com',
    githubLink: 'https://github.com',
  },
]

// ─── Stable Forest Layout ────────────────────────────────────────────────────
const TREES = [
  // Left corridor
  { pos: [-16, -4, 12], size: 1.1, color: '#1b4d3e' },
  { pos: [-12, -4.5, 8], size: 0.95, color: '#2d6a4f' },
  { pos: [-18, -4, 4], size: 1.3, color: '#163c2e' },
  { pos: [-14, -3.8, -2], size: 1.0, color: '#2d8265' },
  { pos: [-15, -4, -8], size: 1.25, color: '#1b4d3e' },
  { pos: [-13, -3.5, -12], size: 0.8, color: '#40916c' },
  { pos: [-20, -4, -5], size: 1.4, color: '#163c2e' },
  { pos: [-17, -4, -16], size: 1.05, color: '#2d8265' },
  // Right corridor
  { pos: [14, -4, 14], size: 1.2, color: '#1b4d3e' },
  { pos: [12, -4.2, 7], size: 0.85, color: '#40916c' },
  { pos: [16, -4, 0], size: 1.15, color: '#2d8265' },
  { pos: [13, -3.8, -6], size: 1.0, color: '#163c2e' },
  { pos: [11, -3.5, -12], size: 0.75, color: '#52b788' },
  { pos: [15, -4.2, -16], size: 1.3, color: '#1b4d3e' },
  { pos: [19, -4, -3], size: 1.45, color: '#163c2e' },
  // Background deep forest
  { pos: [-22, -4, -22], size: 1.3, color: '#0f2d1a' },
  { pos: [22, -4, -22], size: 1.2, color: '#0f2d1a' },
  { pos: [-18, -4, -30], size: 1.5, color: '#0a1f12' },
  { pos: [18, -4, -30], size: 1.4, color: '#0a1f12' },
  { pos: [-12, -4, -36], size: 1.2, color: '#0f2d1a' },
  { pos: [12, -4, -36], size: 1.15, color: '#0f2d1a' },
  { pos: [-10, -4, -40], size: 1.3, color: '#0a1f12' },
  { pos: [10, -4, -40], size: 1.25, color: '#0a1f12' },
  // Hero clearing flanks
  { pos: [-10, -4, 16], size: 0.9, color: '#2d8265' },
  { pos: [10, -4, 16], size: 0.85, color: '#2d8265' },
  { pos: [-8, -4, 20], size: 0.7, color: '#40916c' },
  { pos: [8, -4, 20], size: 0.75, color: '#40916c' },
]

export default function App() {
  const [activeSection, setActiveSection] = useState('hero')
  const [visibleStorySection, setVisibleStorySection] = useState('hero')
  const [activeProject, setActiveProject] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Calculate correct heights dynamically to ensure trees sit perfectly on the terrain surface
  const positionedTrees = useMemo(() => {
    return TREES.map((t) => {
      const [x, , z] = t.pos
      const y = getTerrainHeight(x, z)
      return {
        ...t,
        pos: [x, y, z]
      }
    })
  }, [])

  // Track scroll and update discrete sections & progress bar directly
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      if (total <= 0) return
      const progress = window.scrollY / total

      // Update progress bar DOM directly to avoid triggering React reconciliation
      const progressBar = document.getElementById('scroll-progress-bar')
      if (progressBar) {
        progressBar.style.width = `${progress * 100}%`
      }

      // Update active section states only when they change
      const newActive = progress < 0.2 ? 'hero' : progress < 0.5 ? 'about' : progress < 0.8 ? 'projects' : 'contact'
      setActiveSection((prev) => (prev !== newActive ? newActive : prev))

      const newVisible =
        progress >= 0.0 && progress < 0.18
          ? 'hero'
          : progress >= 0.22 && progress < 0.48
          ? 'about'
          : progress >= 0.52 && progress < 0.78
          ? 'projects'
          : null
      setVisibleStorySection((prev) => (prev !== newVisible ? newVisible : prev))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handlePortalClick = (project) => {
    setActiveProject(project)
    setIsModalOpen(true)
  }

  const handleLanternClick = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: total * 0.33, behavior: 'smooth' })
  }

  return (
    <WeatherProvider>
    <div className="relative min-h-screen w-full bg-forest-darkest overflow-x-hidden select-none">

      {/* ── Global HUD ── */}
      <AudioController />
      <NavigationOverlay activeSection={activeSection} />
      <StoryOverlay visibleSection={visibleStorySection} projects={PROJECTS} />

      {/* ── 3D Canvas ── */}
      <div className="canvas-container">
        <Canvas
          shadows
          camera={{ fov: 50, near: 0.1, far: 200 }}
          gl={{ antialias: true, alpha: false, toneMapping: 4 /* ACESFilmicToneMapping */ }}
          dpr={[1, 1.5]}
        >
          {/* Physically-based sky, HDR environment, fireflies — all driven by live weather + IST time */}
          <EnvironmentEffects />

          {/* Moon appears at night according to IST time */}
          <Moon />

          {/* Flock of flying birds in the sky */}
{/* Birds removed */}

          {/* Winding animated river in the background */}
          <River />

          {/* Four wooden boats — arranged in a 2x2 staggered formation */}
          {/* Front row (closer, narrower spacing) */}
          <Boat position={isMobile ? [-3.8, -5.1, -57] : [-6, -5.1, -57]} phaseOffset={0.0}
            linkData={{ emoji: '💻', label: 'GitHub',   href: 'https://github.com/darshinikanaparthi2709-hu' }} />
          <Boat position={isMobile ? [3.8, -5.1, -57] : [6, -5.1, -57]} phaseOffset={1.6}
            linkData={{ emoji: '🔗', label: 'LinkedIn', href: 'https://www.linkedin.com/in/darshini-kanaparthi-1570b637a/' }} />
          {/* Back row (further back, wider spacing to avoid blocking) */}
          <Boat position={isMobile ? [-7.5, -5.1, -64] : [-11, -5.1, -64]} phaseOffset={3.2}
            linkData={{ emoji: '🐦', label: 'Twitter',  href: 'https://twitter.com' }} />
          <Boat position={isMobile ? [7.5, -5.1, -64] : [11, -5.1, -64]} phaseOffset={4.8}
            linkData={{ emoji: '📧', label: 'Email',    href: 'mailto:darshinikanaparthi2709@gmail.com' }} />

          {/* Smooth rolling hills + 800 swaying grass blades */}
          <Hills />

          {/* Realistic soft shadow plane anchoring 3D objects */}
          <ContactShadows
            position={[0, -4.9, -10]}
            opacity={0.45}
            scale={70}
            blur={2.5}
            far={12}
            color="#000000"
          />

          {/* Forest canopy */}
          {positionedTrees.map((t, i) => (
            <Tree
              key={i}
              position={t.pos}
              scale={[t.size, t.size, t.size]}
              color={t.color}
              speed={0.9}
              amplitude={0.045}
            />
          ))}

          {/* Magical falling leaves */}
          <Leaves count={50} />

          {/* About Me Island — glowing lanterns */}
          <Lantern position={[-8, 0.5, 0]} scale={[0.85, 0.85, 0.85]} lightColor="#ffd966" glowColor="#d69e2e" onClick={handleLanternClick} />
          <Lantern position={[-11, 1.3, -4]} scale={[1.05, 1.05, 1.05]} lightColor="#ffe79a" glowColor="#ffd966" onClick={handleLanternClick} />
          <Lantern position={[-13.5, 0.2, -1]} scale={[0.7, 0.7, 0.7]} lightColor="#a3f7bf" glowColor="#38a169" onClick={handleLanternClick} />

          {/* Projects Island — glass crystals */}
          {PROJECTS.map((proj, i) => (
            <Portal
              key={i}
              position={proj.position}
              scale={proj.scale}
              color={proj.color}
              glowColor={proj.glowColor}
              title={proj.title}
              onClick={() => handlePortalClick(proj)}
            />
          ))}

          {/* Fluid scroll-linked camera */}
          <CameraController />
        </Canvas>
      </div>

      {/* ── Scroll driver (4 × 100vh = total scroll height) ── */}
      <div className="scroll-wrapper">

        {/* Section 1 – Hero */}
        <section className="scroll-section" />

        {/* Section 2 – About */}
        <section className="scroll-section" />

        {/* Section 3 – Projects */}
        <section className="scroll-section" />

        {/* Section 4 – Contact */}
        <section className="scroll-section flex items-start pt-14 md:items-center md:pt-0 justify-center px-6 pointer-none">
          <div className="pointer-auto w-full max-w-md flex flex-col items-center gap-6 mt-6 md:mt-12">
            {/* Glass backdrop card */}
            <div className="glass-card w-full rounded-2xl px-6 py-8 md:px-8 md:py-10 flex flex-col items-center gap-6">
              {/* Contact Header */}
              <div className="text-center pointer-none">
                <p className="text-xs uppercase font-bold tracking-widest text-sunlight mb-2">
                  ✉️ Let's Build Something Together
                </p>
                <h2 className="font-display font-extrabold text-4xl text-cream-light text-glow">
                  Get In Touch
                </h2>
                <p className="text-sm text-sage-soft mt-2 max-w-sm mx-auto">
                  Open to collaborations, freelance projects, and creative engineering challenges.
                </p>
              </div>

              {/* Socials now live on the boat sails in the 3D scene */}
            </div>

            <p className="text-sage-soft/30 text-[10px] uppercase tracking-widest mt-2 pointer-none">
              © 2026 Darshini Kanaparthi · Crafted with passion &amp; code
            </p>
          </div>
        </section>

      </div>

      {/* ── Project Modal ── */}
      <ProjectModal
        project={activeProject}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
    </WeatherProvider>
  )
}
