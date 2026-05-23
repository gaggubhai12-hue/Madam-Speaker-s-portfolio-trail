import React from 'react'
import { useWeatherContext } from '../WeatherContext'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ExternalLink, Github, Sparkles, Terminal } from 'lucide-react'

export default function ProjectModal({ project, isOpen, onClose }) {
  const { time } = useWeatherContext();
  const isNight = time?.phase === 'night' || time?.phase === 'dusk' || time?.phase === 'dawn' || time?.phase === 'sunset';
  if (!project) return null

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  }

  const modalVariants = {
    hidden: { scale: 0.9, y: 30, opacity: 0, filter: 'blur(8px)' },
    visible: { 
      scale: 1, 
      y: 0, 
      opacity: 1, 
      filter: 'blur(0px)',
      transition: { type: "spring", stiffness: 150, damping: 20 }
    },
    exit: { 
      scale: 0.95, 
      y: 15, 
      opacity: 0, 
      filter: 'blur(4px)',
      transition: { duration: 0.3 }
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-darkest/75 backdrop-blur-md p-4 md:p-6"
        >
          {/* Modal Container */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()} // Stop click through to backdrop
            className="w-full max-w-3xl glass-card rounded-3xl border border-sage-soft/15 shadow-2xl overflow-hidden text-cream-light pointer-auto max-h-[90vh] flex flex-col"
          >
            {/* Header / Banner */}
            <div className="relative h-44 md:h-56 bg-gradient-to-r from-forest-dark via-forest-mid to-forest-darkest flex items-end p-6 border-b border-sage-soft/10">
              {/* Floating Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 bg-forest-darkest/65 hover:bg-forest-mid border border-sage-soft/20 text-cream-light p-2 rounded-full transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Programmatic visual graphic to prevent broken image assets */}
              <div 
                className="absolute inset-0 opacity-20 pointer-none"
                style={{
                  backgroundImage: `radial-gradient(circle at 20% 50%, ${project.color} 0%, transparent 60%), radial-gradient(circle at 80% 80%, #ffd966 0%, transparent 50%)`
                }}
              />

              <div className="z-10 flex flex-col">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-forest-darkest/60 border border-sunlight/25 text-sunlight text-[10px] font-bold tracking-wider uppercase w-max mb-2">
                  <Sparkles className={`w-3 h-3 ${isNight ? 'glow-strong' : ''}`} />
                  <span>Featured Solution</span>
                </div>
                <h3 className="font-display font-extrabold text-2xl md:text-4xl text-glow tracking-tight">
                  {project.title}
                </h3>
              </div>
            </div>

            {/* Scrollable Modal Content */}
            <div className="p-6 md:p-8 overflow-y-auto no-scrollbar flex-1 space-y-6">
              
              {/* Description */}
              <div className="space-y-3">
                <h4 className="font-display font-semibold text-lg text-sunlight-soft flex items-center gap-2">
                  <Terminal className={`w-4 h-4 text-emerald-glowing ${isNight ? 'glow-strong' : ''}`} />
                  <span>Overview</span>
                </h4>
                <p className="text-sm md:text-base text-sage-soft font-normal leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-forest-darkest/40 border border-sage-soft/10 rounded-2xl p-5">
                <div>
                  <h5 className="text-xs uppercase font-bold tracking-widest text-emerald-glowing mb-2">Creative Focus</h5>
                  <p className="text-xs md:text-sm text-sage-soft">{project.specs.focus}</p>
                </div>
                <div>
                  <h5 className="text-xs uppercase font-bold tracking-widest text-emerald-glowing mb-2">Engine/Architecture</h5>
                  <p className="text-xs md:text-sm text-sage-soft">{project.specs.architecture}</p>
                </div>
              </div>

              {/* Technologies Tag Group */}
              <div className="space-y-2">
                <h5 className="text-xs uppercase font-bold tracking-widest text-cream-light/60">Built With</h5>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag, i) => (
                    <span 
                      key={i}
                      className="px-3 py-1 rounded-full bg-forest-dark/70 border border-sage-soft/10 text-xs text-sage-soft hover:border-sunlight/20 transition-colors"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom Actions Footer */}
            <div className="p-6 border-t border-sage-soft/10 bg-forest-darkest/30 flex flex-col sm:flex-row items-center gap-3">
              <a
                href={project.liveLink}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-sunlight to-emerald-glowing text-forest-darkest font-semibold text-sm tracking-wide flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition-all shadow-md"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Launch Live Demo</span>
              </a>
              
              <a
                href={project.githubLink}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-forest-mid/50 border border-sage-soft/20 text-cream-light font-semibold text-sm tracking-wide flex items-center justify-center gap-2 hover:bg-forest-mid transition-all active:scale-98"
              >
                <Github className="w-4 h-4" />
                <span>View Repository</span>
              </a>
              
              <button
                onClick={onClose}
                className="w-full sm:w-auto sm:ml-auto px-6 py-2.5 rounded-xl text-sage-soft hover:text-cream-light text-sm font-medium transition-colors cursor-pointer"
              >
                Close details
              </button>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
