import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Code2, Zap, Brain, Play, MessageSquare, Link2, Shield, ArrowRight, Github, Twitter } from 'lucide-react'
import CodeSyncLogo from '../components/ui/CodeSyncLogo'
import GlowButton from '../components/ui/GlowButton'
import GlassCard from '../components/ui/GlassCard'

// Matrix Rain Effect Component
function MatrixRain() {
  const canvasRef = useRef(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?'
    const fontSize = 14
    const columns = canvas.width / fontSize
    const drops = Array(Math.floor(columns)).fill(1)
    
    function draw() {
      ctx.fillStyle = 'rgba(10, 10, 15, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      ctx.fillStyle = '#00FF94'
      ctx.font = fontSize + 'px monospace'
      
      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)]
        ctx.fillText(char, i * fontSize, drops[i] * fontSize)
        
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i]++
      }
    }
    
    const interval = setInterval(draw, 33)
    
    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    
    window.addEventListener('resize', handleResize)
    
    return () => {
      clearInterval(interval)
      window.removeEventListener('resize', handleResize)
    }
  }, [])
  
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0.15,
        pointerEvents: 'none'
      }}
    />
  )
}

// Animated Code Editor Mockup
function CodeEditorMockup() {
  const codeLines = [
    { color: '#6B6B8A', text: '// Collaborative coding in real-time' },
    { color: '#FF4466', text: 'function' },
    { color: '#E8E8F0', text: ' greet(name) {' },
    { color: '#00FF94', text: '  return ' },
    { color: '#F7DF1E', text: '`Hello, ${name}!`' },
    { color: '#E8E8F0', text: '}' },
    { color: '#6B6B8A', text: '' },
    { color: '#00D4FF', text: '// User A is typing...' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.8 }}
      style={{
        width: '100%',
        maxWidth: '800px',
        background: '#0d0d12',
        borderRadius: '12px',
        border: '1px solid #1E1E2E',
        overflow: 'hidden',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)'
      }}
    >
      {/* Window Controls */}
      <div style={{
        display: 'flex',
        gap: '8px',
        padding: '12px 16px',
        background: '#111118',
        borderBottom: '1px solid #1E1E2E'
      }}>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#FF4466' }} />
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#FFB800' }} />
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00FF94' }} />
        <div style={{ marginLeft: 'auto', color: '#6B6B8A', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
          room.js — CodeSync
        </div>
      </div>
      
      {/* Code Content */}
      <div style={{ padding: '20px', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', lineHeight: 1.6 }}>
        {codeLines.map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 + i * 0.1 }}
            style={{ color: line.color }}
          >
            <span style={{ opacity: 0.3, marginRight: '20px' }}>{i + 1}</span>
            {line.text}
          </motion.div>
        ))}
        
        {/* Animated Cursors */}
        <motion.div
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          style={{ 
            position: 'absolute', 
            right: '40%',
            color: '#00FF94',
            fontWeight: 'bold'
          }}
        >
          |
        </motion.div>
        <motion.div
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
          style={{ 
            position: 'absolute', 
            right: '30%',
            color: '#00D4FF',
            fontWeight: 'bold'
          }}
        >
          |
        </motion.div>
      </div>
    </motion.div>
  )
}

// Feature Card
function FeatureCard({ icon: Icon, title, description, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
    >
      <GlassCard hover glowColor="green" style={{ height: '100%' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: 'rgba(0, 255, 148, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
          color: 'var(--accent-green)'
        }}>
          <Icon size={24} />
        </div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>
          {title}
        </h3>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{description}</p>
      </GlassCard>
    </motion.div>
  )
}

// Step Component
function Step({ number, title, description, code, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      style={{ textAlign: 'center', flex: 1 }}
    >
      <div style={{
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--accent-green), var(--accent-cyan))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 16px',
        fontSize: '1.5rem',
        fontWeight: 700,
        color: 'var(--bg-deep)'
      }}>
        {number}
      </div>
      <h4 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '8px' }}>{title}</h4>
      <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>{description}</p>
      <div style={{
        background: '#0d0d12',
        borderRadius: '8px',
        padding: '12px',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.75rem',
        color: 'var(--accent-green)',
        border: '1px solid var(--border)'
      }}>
        {code}
      </div>
    </motion.div>
  )
}

// Testimonial Card
function TestimonialCard({ name, role, quote, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '24px',
        minWidth: '300px',
        flexShrink: 0
      }}
    >
      <p style={{ color: 'var(--text-primary)', fontStyle: 'italic', marginBottom: '16px', lineHeight: 1.6 }}>
        "{quote}"
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-cyan))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 600,
          color: 'white'
        }}>
          {name.charAt(0)}
        </div>
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{name}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{role}</div>
        </div>
      </div>
    </motion.div>
  )
}

// Stats Counter
function AnimatedCounter({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    let startTime
    let animationFrame
    
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate)
      }
    }
    
    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [end, duration])
  
  return <span>{count.toLocaleString()}{suffix}</span>
}

export default function LandingPage() {
  const features = [
    {
      icon: Zap,
      title: 'Real-Time Sync',
      description: 'See every keystroke. Zero lag. WebSocket-powered collaboration that feels instant.'
    },
    {
      icon: Brain,
      title: 'Monaco Editor',
      description: 'VS Code in your browser. Syntax highlighting for 50+ languages with IntelliSense.'
    },
    {
      icon: Play,
      title: 'Live Code Execution',
      description: 'Run C++, Java, Python, JS instantly via Judge0. No setup required.'
    },
    {
      icon: MessageSquare,
      title: 'In-Room Chat',
      description: 'Discuss, hint, and collaborate without leaving the editor.'
    },
    {
      icon: Link2,
      title: 'Instant Rooms',
      description: 'Create a room, share a link. Your team joins in seconds.'
    },
    {
      icon: Shield,
      title: 'Secure Auth',
      description: 'JWT-protected sessions. Your code stays yours.'
    }
  ]

  const testimonials = [
    { name: 'Sarah Chen', role: 'Senior Developer', quote: 'CodeSync saved our hackathon. We coded together seamlessly and won 1st place!' },
    { name: 'Marcus Johnson', role: 'Tech Lead', quote: 'The best pair programming tool I have ever used. It feels like VS Code in the browser.' },
    { name: 'Emily Rodriguez', role: 'Engineering Manager', quote: 'We use CodeSync for all our technical interviews. The real-time collaboration is flawless.' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-deep)', overflow: 'hidden' }}>
      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '16px 0',
        background: 'rgba(10, 10, 15, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <CodeSyncLogo animate={false} size="md" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
            <Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 500 }}>Features</Link>
            <Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 500 }}>How It Works</Link>
            <Link to="/login">
              <GlowButton variant="secondary" size="sm">Sign In</GlowButton>
            </Link>
            <Link to="/register">
              <GlowButton variant="primary" size="sm">Get Started</GlowButton>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 24px 80px',
        background: 'radial-gradient(ellipse at top, rgba(124, 58, 237, 0.15) 0%, transparent 50%), radial-gradient(ellipse at bottom right, rgba(0, 255, 148, 0.1) 0%, transparent 50%)'
      }}>
        <MatrixRain />
        
        <div style={{ textAlign: 'center', maxWidth: '900px', position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span style={{
              display: 'inline-block',
              padding: '8px 16px',
              background: 'rgba(0, 255, 148, 0.1)',
              border: '1px solid rgba(0, 255, 148, 0.3)',
              borderRadius: '20px',
              color: 'var(--accent-green)',
              fontSize: '0.875rem',
              fontWeight: 500,
              marginBottom: '24px'
            }}>
              ⚡ Now with live code execution
            </span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            style={{
              fontSize: 'clamp(2.5rem, 8vw, 5rem)',
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: '24px',
              fontFamily: 'var(--font-heading)'
            }}
          >
            Code Together.{' '}
            <span style={{
              background: 'linear-gradient(135deg, var(--accent-green), var(--accent-cyan))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Ship Faster.
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            style={{
              fontSize: '1.25rem',
              color: 'var(--text-muted)',
              maxWidth: '600px',
              margin: '0 auto 40px',
              lineHeight: 1.6
            }}
          >
            Real-time collaborative coding. Built for interview rooms, hackathons, and elite engineering teams.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link to="/register">
              <GlowButton variant="primary" size="lg">
                Start Coding Free <ArrowRight size={20} />
              </GlowButton>
            </Link>
            <GlowButton variant="ghost" size="lg">
              <Play size={18} /> Watch Demo
            </GlowButton>
          </motion.div>
        </div>
        
        {/* Code Editor Mockup */}
        <div style={{ marginTop: '60px', width: '100%', display: 'flex', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
          <CodeEditorMockup />
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '100px 24px', background: 'var(--bg-surface)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '60px' }}
          >
            <h2 style={{
              fontSize: '2.5rem',
              fontWeight: 700,
              marginBottom: '16px',
              fontFamily: 'var(--font-heading)'
            }}>
              Everything You Need
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>
              Powerful features designed for modern development teams
            </p>
          </motion.div>
          
          <div className="bento-grid">
            {features.map((feature, i) => (
              <FeatureCard key={i} {...feature} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '100px 24px', background: 'var(--bg-deep)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '60px' }}
          >
            <h2 style={{
              fontSize: '2.5rem',
              fontWeight: 700,
              marginBottom: '16px',
              fontFamily: 'var(--font-heading)'
            }}>
              How It Works
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>
              Get started in three simple steps
            </p>
          </motion.div>
          
          <div style={{ display: 'flex', gap: '40px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Step
              number={1}
              title="Create a Room"
              description="Instant room with unique link"
              code="$ codesync create"
              delay={0}
            />
            <Step
              number={2}
              title="Invite Teammates"
              description="Share the link and they join"
              code="$ codesync invite"
              delay={0.2}
            />
            <Step
              number={3}
              title="Code & Run Together"
              description="Real-time collaboration + execution"
              code="$ codesync run"
              delay={0.4}
            />
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section style={{
        padding: '60px 24px',
        background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(0, 255, 148, 0.1) 100%)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'center',
          gap: '80px',
          flexWrap: 'wrap'
        }}>
          {[
            { label: 'Rooms Created', value: 10000, suffix: '+' },
            { label: 'Code Runs', value: 500000, suffix: '+' },
            { label: 'Uptime', value: 99.9, suffix: '%' }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              style={{ textAlign: 'center' }}
            >
              <div style={{
                fontSize: '2.5rem',
                fontWeight: 700,
                color: 'var(--accent-green)',
                fontFamily: 'var(--font-heading)'
              }}>
                <AnimatedCounter end={stat.value} />{stat.suffix}
              </div>
              <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: '100px 0', background: 'var(--bg-surface)', overflow: 'hidden' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '60px', padding: '0 24px' }}
        >
          <h2 style={{
            fontSize: '2.5rem',
            fontWeight: 700,
            marginBottom: '16px',
            fontFamily: 'var(--font-heading)'
          }}>
            Loved by Developers
          </h2>
        </motion.div>
        
        <div style={{
          display: 'flex',
          gap: '24px',
          overflowX: 'auto',
          padding: '20px 24px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}>
          <style>{`.testimonials::-webkit-scrollbar { display: none; }`}</style>
          <div className="testimonials" style={{ display: 'flex', gap: '24px', margin: '0 auto' }}>
            {testimonials.map((t, i) => (
              <TestimonialCard key={i} {...t} delay={i * 0.2} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section style={{
        padding: '80px 24px',
        background: 'linear-gradient(135deg, rgba(0, 255, 148, 0.1) 0%, rgba(0, 212, 255, 0.1) 50%, rgba(124, 58, 237, 0.1) 100%)',
        textAlign: 'center'
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 style={{
            fontSize: '2.5rem',
            fontWeight: 700,
            marginBottom: '16px',
            fontFamily: 'var(--font-heading)'
          }}>
            Ready to code with your team?
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', marginBottom: '32px' }}>
            Join thousands of developers who ship faster with CodeSync
          </p>
          <Link to="/register">
            <GlowButton variant="primary" size="lg" style={{ boxShadow: '0 0 40px rgba(0, 255, 148, 0.4)' }}>
              Create Your Room
            </GlowButton>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '60px 24px 40px',
        background: 'var(--bg-deep)',
        borderTop: '1px solid var(--border)'
      }}>
        <div style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '24px'
        }}>
          <div>
            <CodeSyncLogo size="md" />
            <p style={{ color: 'var(--text-muted)', marginTop: '12px', fontSize: '0.875rem' }}>
              Built with ❤️ by developers, for developers
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '32px' }}>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy</a>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms</a>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Docs</a>
          </div>
          
          <div style={{ display: 'flex', gap: '16px' }}>
            <a href="#" style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)'
            }}>
              <Github size={20} />
            </a>
            <a href="#" style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)'
            }}>
              <Twitter size={20} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

