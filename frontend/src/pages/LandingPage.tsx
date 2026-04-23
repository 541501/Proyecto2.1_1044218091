import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const LandingPage: React.FC = () => {
  const stagger = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[rgba(10,10,10,0.8)] backdrop-blur-md border-b border-[#2a2a2a] flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <LucideIcon name="settings" className="text-[#00d4ff] w-6 h-6" />
          <span className="text-white font-bold text-lg">NEXUS</span>
        </div>
        <Button variant="primary" size="md" onClick={() => (window.location.href = '/login')}>
          Ingresar →
        </Button>
      </nav>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center gap-6"
        >
          {/* Badge */}
          <motion.div
            variants={fadeInUp}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.25)] rounded-full text-sm text-[#22c55e]"
          >
            <span className="w-2 h-2 bg-[#22c55e] rounded-full animate-pulse"></span>
            Semestre 2026-1 · En curso
          </motion.div>

          {/* Title */}
          <motion.h1
            variants={fadeInUp}
            className="font-playfair text-white text-[clamp(5rem,15vw,11rem)] leading-[0.9]"
          >
            NEXUS
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeInUp}
            className="text-[#888] tracking-[0.3em] text-[0.85rem] uppercase"
          >
            PLATAFORMA ACADÉMICA · SERGIO ARBOLEDA RNL
          </motion.p>

          {/* Buttons */}
          <motion.div variants={fadeInUp} className="flex gap-4">
            <Button
              variant="primary"
              size="md"
              onClick={() => (window.location.href = '/login')}
            >
              Comenzar ahora →
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={() => (window.location.href = '/login')}
            >
              Ver escuelas &gt;
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;