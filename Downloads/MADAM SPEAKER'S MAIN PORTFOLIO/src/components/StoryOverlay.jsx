import React, { useState } from 'react';
import { CircleOverlay } from './PhotoOverlay';
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowDown, Info, Sparkles, FolderGit,
  User, Code2, Heart, ChevronRight, Briefcase, GraduationCap
} from 'lucide-react'

const TABS = [
  { id: 'bio', icon: User, label: 'Bio' },
  { id: 'tech', icon: Code2, label: 'Tech' },
  { id: 'exp', icon: Briefcase, label: 'Journey' },
  { id: 'edu', icon: GraduationCap, label: 'Education' },
]

const SKILLS = {
  Frontend: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
  '3D & Graphics': ['Three.js', 'React Three Fiber', 'WebGL', 'GLSL Shaders', 'Blender'],
  Backend: ['Node.js', 'Express', 'Firebase', 'MongoDB', 'REST APIs'],
  Tools: ['Git & GitHub', 'Figma', 'Vite', 'Vercel', 'Docker Basics'],
}

const cardVariants = {
  hidden: { opacity: 0, y: 48, scale: 0.96, filter: 'blur(8px)' },
  visible: {
    opacity: 1, y: 0, scale: 1, filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 90, damping: 18, duration: 0.7 }
  },
  exit: {
    opacity: 0, y: -24, scale: 0.97, filter: 'blur(5px)',
    transition: { duration: 0.4 }
  }
}

const tabContent = {
  hidden: { opacity: 0, x: 18, filter: 'blur(4px)' },
  visible: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.35 } },
  exit: { opacity: 0, x: -18, filter: 'blur(4px)', transition: { duration: 0.25 } },
}

export default function StoryOverlay({ visibleSection, projects = [] }) {
  const [activeTab, setActiveTab] = useState('bio')
  const section = visibleSection

  return (
    <div className="fixed inset-0 z-30 pointer-none select-none flex items-center justify-center px-4">
      <AnimatePresence mode="wait">

        {/* ─── HERO ─────────────────────────────────────────── */}
        {section === 'hero' && (
          <motion.div
            key="hero"
            variants={cardVariants}
            initial="hidden" animate="visible" exit="exit"
            className="text-center max-w-4xl px-4 flex flex-col items-center"
          >

            <h1 className="font-display font-extrabold text-6xl md:text-9xl tracking-tight
                           leading-none drop-shadow-2xl">
              <span style={{ color: '#000000', WebkitTextStroke: '2px #ffd966' }}>Darshini</span>
            </h1>

            {/* Kanaparthi text with photo overlaid on the "p" */}
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginTop: '0.15em' }}>
              {/* Text layer (behind photo — gold outline stays under) */}
              <h1
                className="font-display font-extrabold text-6xl md:text-9xl tracking-tight leading-none"
                style={{ color: '#ffffff', WebkitTextStroke: '2px #ffd966', position: 'relative', zIndex: 1 }}
              >
                Kanaparthi
              </h1>

                <CircleOverlay left='115%' top='-45%' />
            </div>

          </motion.div>
        )}

        {/* ─── ABOUT ME (Tabbed) ───────────────────────────── */}
        {section === 'about' && (
          <motion.div
            key="about"
            variants={cardVariants}
            initial="hidden" animate="visible" exit="exit"
            className="absolute left-4 md:left-20 max-w-md w-full text-left pointer-auto"
          >
            <div className="glass-card p-6 md:p-7 rounded-3xl border border-sage-soft/10
                            text-cream-light shadow-2xl relative">

              {/* Section badge */}
              <div className="absolute -top-3.5 left-7 inline-flex items-center gap-1.5
                              px-3.5 py-1 rounded-full bg-forest-mid border border-emerald-glowing/30
                              text-emerald-glowing text-xs font-bold tracking-wider shadow-md">
                <Info className="w-3.5 h-3.5" />
                ABOUT DARSHINI KANAPARTHI
              </div>

              {/* Tab bar */}
              <div className="flex gap-1 mt-3 mb-5 p-1 rounded-xl bg-forest-darkest/50
                              border border-sage-soft/10">
                {TABS.map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-1
                                 rounded-lg text-[10px] sm:text-xs font-bold tracking-wide uppercase transition-all
                                 duration-300 focus:outline-none cursor-pointer
                                 ${activeTab === id
                        ? 'bg-cream-light text-forest-darkest shadow-md'
                        : 'text-sage-soft hover:text-cream-light'}`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="block">{label}</span>
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <AnimatePresence mode="wait">

                {activeTab === 'bio' && (
                  <motion.div key="bio" variants={tabContent}
                    initial="hidden" animate="visible" exit="exit"
                    className="space-y-3 text-sm text-sage-soft leading-relaxed">
                    <p>
                      Hey there! I'm <span className="text-cream-light font-semibold">Darshini Kanaparthi</span> —
                      a passionate full-stack developer and immersive web engineer with a deep love
                      for building digital experiences that blur the line between art and technology.
                    </p>
                    <p>
                      I specialize in creating <span className="text-sunlight font-semibold">
                        real-time 3D environments</span>, interactive UI systems, and
                      high-performance web applications that feel <em>cinematic</em>.
                    </p>
                    <p>
                      Currently pursuing B.Tech in Computer Science &amp; Engineering, I am exploring
                      the frontiers of <span className="text-emerald-glowing font-semibold">
                        WebXR, generative art</span>, and procedural world-building on the web.
                    </p>
                    <div className="flex items-center gap-2 pt-2 text-xs text-emerald-glowing/90
                                    font-semibold italic">
                      <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
                    </div>
                  </motion.div>
                )}

                {activeTab === 'tech' && (
                  <motion.div key="tech" variants={tabContent}
                    initial="hidden" animate="visible" exit="exit"
                    className="space-y-4">
                    {Object.entries(SKILLS).map(([cat, skills]) => (
                      <div key={cat}>
                        <p className="text-[10px] uppercase font-bold tracking-widest
                                      text-emerald-glowing mb-2">{cat}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {skills.map(s => (
                            <span key={s}
                              className="px-2.5 py-1 rounded-lg bg-forest-darkest/60
                                         border border-sage-soft/10 text-xs text-sage-soft
                                         hover:border-sunlight/25 hover:text-cream-light
                                         transition-colors duration-200">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeTab === 'exp' && (
                  <motion.div key="exp" variants={tabContent}
                    initial="hidden" animate="visible" exit="exit"
                    className="space-y-3.5 max-h-[220px] overflow-y-auto no-scrollbar pr-1">
                    {[
                      {
                        role: 'Frontend And Backend Developer',
                        company: 'DermaSafe AI',
                        period: '2026 present',
                        details: 'Developed a responsive AI-powered web application for skin condition analysis using HTML, CSS,Javascript and Python.'
                      },
                      {
                        role: 'Web Developer Intern',
                        company: 'Saiket System',
                        period: 'Febraury 2026',
                        details: 'Working on building  a new ecommerce website for Saiket System. Saiket Systems is an Indian IT services firm specializing in cloud computing, AI, and software solutions, widely known for providing remote, task-based technology internships for students.'
                      }
                    ].map((item, idx) => (
                      <div key={idx} className="border-l-2 border-emerald-glowing/40 pl-3 py-0.5 space-y-1">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-xs font-bold text-cream-light leading-tight">{item.role}</h4>
                          <span className="text-[10px] text-sunlight font-medium whitespace-nowrap">{item.period}</span>
                        </div>
                        <p className="text-[11px] text-emerald-glowing font-semibold uppercase tracking-wider">{item.company}</p>
                        <p className="text-xs text-sage-soft font-light leading-normal">{item.details}</p>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeTab === 'edu' && (
                  <motion.div key="edu" variants={tabContent}
                    initial="hidden" animate="visible" exit="exit"
                    className="space-y-3.5 max-h-[220px] overflow-y-auto no-scrollbar pr-1">
                    <div className="border-l-2 border-sunlight/40 pl-3 py-0.5 space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-bold text-cream-light leading-tight">B.Tech in Computer Science</h4>
                        <span className="text-[10px] text-emerald-glowing font-medium whitespace-nowrap">2025 - Present</span>
                      </div>
                      <p className="text-[11px] text-sunlight font-semibold uppercase tracking-wider">ST. PETER'S ENGINEERING COLLEGE (HYDERABAD)</p>
                      <p className="text-xs text-sage-soft font-light leading-normal">Focusing on AI , Machine Learning , Problem Solving and algorithms. Current CGPA: 8.85/10.0</p>
                    </div>

                    <div className="space-y-1.5 pl-3">
                      <p className="text-[10px] uppercase font-bold tracking-widest text-emerald-glowing">Specialized Learning</p>
                      <div className="flex flex-wrap gap-1.5">
                        {['Three.js Journey (Bruno Simon)', 'Advanced GLSL', 'Creative WebGL Systems'].map(cert => (
                          <span key={cert} className="text-[11px] px-2 py-0.5 rounded bg-forest-darkest/60 border border-sage-soft/10 text-sage-soft">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}


              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* ─── PROJECTS ─────────────────────────────────────── */}
        {section === 'projects' && (
          <motion.div
            key="projects"
            variants={cardVariants}
            initial="hidden" animate="visible" exit="exit"
            className="absolute right-4 md:right-20 max-w-md w-full text-left pointer-auto"
          >
            <div className="glass-card p-6 md:p-7 rounded-3xl border border-sage-soft/10
                            text-cream-light shadow-2xl relative">
              <div className="absolute -top-3.5 left-7 inline-flex items-center gap-1.5
                              px-3.5 py-1 rounded-full bg-forest-mid border border-emerald-glowing/30
                              text-emerald-glowing text-xs font-bold tracking-wider shadow-md">
                <FolderGit className="w-3.5 h-3.5" />
                SELECTED WORKS
              </div>

              <h2 className="font-display text-3xl font-bold text-glow mt-2 mb-3">
                My Projects
              </h2>

              <p className="text-sm text-sage-soft leading-relaxed mb-5">
                Three living crystals float ahead — each holding a capsule of my
                most immersive engineering experiments.
              </p>

              <div className="space-y-2.5">
                {projects.map((proj, i) => {
                  const emojis = ['', '', ''];
                  const emoji = emojis[i % emojis.length];
                  return (
                    <div key={i}
                      className="flex items-center gap-3 p-3 rounded-xl bg-forest-darkest/40
                                 border border-sage-soft/10">
                      <span className="w-2 h-2 rounded-full bg-emerald-glowing animate-ping flex-shrink-0" />
                      <span className="text-xs font-semibold text-cream-light">{emoji} {proj.title}</span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 bg-forest-darkest/40 border border-sunlight/15 rounded-2xl p-4">
                <p className="text-xs text-sunlight font-bold uppercase tracking-widest mb-1">
                  ✨ Interaction Guide
                </p>
                <p className="text-xs text-sage-soft leading-relaxed">
                  Hover a <span className="text-sunlight font-semibold">spinning crystal</span> —
                  then <span className="text-emerald-glowing font-semibold">click to open</span> its
                  full showcase with specs, tech stack, and links.
                </p>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  )
}
