import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowRight, Camera, Check, ChevronDown,
  Download, Heart, Menu, Play, RotateCcw, Sparkles, X,
} from 'lucide-react'

const faqs = [
  { q: 'Apa itu KLIKORA?', a: 'KLIKORA adalah photobooth digital yang bisa kamu gunakan langsung dari browser. Pilih frame, ambil foto, lalu simpan hasilnya.' },
  { q: 'Apakah harus mengunduh aplikasi?', a: 'Tidak perlu. KLIKORA dirancang sebagai website yang bisa dibuka melalui browser di HP maupun laptop.' },
  { q: 'Apakah kamera saya aman?', a: 'Kamera hanya dapat digunakan setelah kamu memberikan izin melalui browser. Kami merancang pengalaman agar foto tetap berada di perangkat selama sesi demo ini.' },
  { q: 'Bisa digunakan dari HP?', a: 'Bisa! Tampilan KLIKORA dibuat mobile-first agar nyaman digunakan di layar ponsel.' },
]

const frames = [
  { name: 'Seoul Mood', tag: 'SOFT & PLAYFUL', tone: 'afterglow', count: '03 CUTS' },
  { name: 'Retro Pop', tag: 'BOLD & COLORFUL', tone: 'color', count: '03 CUTS' },
  { name: 'Fashion Editorial', tag: 'CLEAN & STYLISH', tone: 'studio', count: '03 CUTS' },
]

function Brand() {
  return <a className="brand" href="#" aria-label="KLIKORA beranda"><span className="brand-mark"><span style={{ fontFamily: "Plus Jakarta Sans, sans-serif", fontWeight: 800, fontSize: 19, lineHeight: 1 }}>K</span></span><span>klikora<span className="brand-dot">.</span></span></a>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [studioOpen, setStudioOpen] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [countdown, setCountdown] = useState(0)
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null)
  const [stripLayout, setStripLayout] = useState<'classic' | 'grid'>('classic')
  const [selectedFrame, setSelectedFrame] = useState('color')
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const cameraRequestRef = useRef(0)
  const shotsNeeded = 3
  const [cameraLoading, setCameraLoading] = useState(false)

  const stopCamera = () => {
    cameraRequestRef.current += 1
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraActive(false)
    setCameraLoading(false)
    setCountdown(0)
    setRetakeIndex(null)
  }

  const closeStudio = () => {
    stopCamera()
    setCountdown(0)
    setStudioOpen(false)
  }

  const startDemo = () => {
    setCameraError('')
    setStudioOpen(true)
  }

  const startCamera = async () => {
    if (cameraLoading || cameraActive) return
    setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Browser ini belum mendukung akses kamera. Coba gunakan Chrome terbaru melalui HTTPS.')
      return
    }
    const requestId = ++cameraRequestRef.current
    setCameraLoading(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      // The user may close the studio while the browser permission prompt is open.
      if (requestId !== cameraRequestRef.current || !videoRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      streamRef.current = stream
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      if (requestId === cameraRequestRef.current) setCameraActive(true)
      else stream.getTracks().forEach(track => track.stop())
    } catch (error) {
      if (requestId !== cameraRequestRef.current) return
      streamRef.current?.getTracks().forEach(track => track.stop())
      streamRef.current = null
      setCameraActive(false)
      const name = error instanceof Error ? error.name : ''
      setCameraError(name === 'NotAllowedError'
        ? 'Izin kamera belum diberikan. Izinkan akses kamera melalui pengaturan situs di browser.'
        : name === 'NotFoundError'
          ? 'Kamera tidak ditemukan pada perangkat ini.'
          : 'Kamera belum dapat dibuka. Pastikan kamera tidak sedang digunakan aplikasi lain.')
    } finally {
      if (requestId === cameraRequestRef.current) setCameraLoading(false)
    }
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video || video.videoWidth === 0) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) return
    context.translate(canvas.width, 0)
    context.scale(-1, 1)
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    const captured = canvas.toDataURL('image/jpeg', 0.94)
    if (retakeIndex !== null) {
      setPhotos(current => current.map((photo, index) => index === retakeIndex ? captured : photo))
      setRetakeIndex(null)
    } else {
      setPhotos(current => [...current, captured].slice(0, shotsNeeded))
    }
  }

  useEffect(() => {
    if (countdown <= 0) return
    const timer = window.setTimeout(() => {
      if (countdown === 1) {
        setCountdown(0)
        capturePhoto()
      } else {
        setCountdown(value => value - 1)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [countdown, retakeIndex])

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
  }, [])

  const downloadStrip = async () => {
    if (!photos.length) return
    const canvas = document.createElement('canvas')
    const width = 1200
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const theme = selectedFrame === 'afterglow'
      ? { bg: '#F6C8C4', paper: '#FFF9F1', ink: '#4C3040', accent: '#F28C82', pop: '#B9DCCB', title: 'little moments', sub: 'SEOUL MOOD PHOTO CLUB', display: 'Gochi Hand', support: 'Nunito', style: 'seoul' }
      : selectedFrame === 'studio'
        ? { bg: '#F3EBDD', paper: '#FFFDF7', ink: '#202020', accent: '#E94D3D', pop: '#202020', title: 'THE PORTRAIT ISSUE', sub: 'FASHION EDITION · KLIKORA', display: 'Bodoni Moda', support: 'Oswald', style: 'editorial' }
        : { bg: '#F6A34A', paper: '#FFF1D8', ink: '#263B87', accent: '#F05C86', pop: '#B7E45C', title: 'GOOD VIBES ONLY!', sub: 'RETRO POP PHOTO CLUB', display: 'Bungee', support: 'DM Sans', style: 'retro' }

    await Promise.all([
      document.fonts.load('400 80px "Gochi Hand"'),
      document.fonts.load('700 80px "Bungee"'),
      document.fonts.load('600 80px "Bodoni Moda"'),
      document.fonts.load('800 28px "Nunito"'),
      document.fonts.load('700 28px "Oswald"'),
      document.fonts.load('800 28px "DM Sans"'),
    ])
    await document.fonts.ready

    const images = await Promise.all(photos.map(src => new Promise<HTMLImageElement | null>(resolve => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => resolve(null)
      image.src = src
    })))
    const first = images.find((image): image is HTMLImageElement => image !== null)
    const aspect = first ? first.width / first.height : 9 / 16
    const margin = 34
    const photoWidth = width - margin * 2 - 76
    const photoHeight = Math.round(photoWidth / aspect)
    const panelGap = 34
    const header = 230
    const footer = 180
    const displayFont = (size: number) => '400 ' + size + 'px "' + theme.display + '"'
    const supportFont = (size: number) => '700 ' + size + 'px "' + theme.support + '"'

    const drawImage = (image: HTMLImageElement | null, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = theme.paper
      ctx.fillRect(x, y, w, h)
      if (!image) return
      const scale = Math.min(w / image.width, h / image.height)
      const dw = image.width * scale
      const dh = image.height * scale
      ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
    }

    const drawPanel = (image: HTMLImageElement | null, index: number, y: number) => {
      const x = margin + 38
      const w = photoWidth
      const h = photoHeight
      if (theme.style === 'seoul') {
        ctx.fillStyle = theme.paper
        ctx.fillRect(margin, y, width - margin * 2, h + 76)
        ctx.fillStyle = theme.pop
        ctx.fillRect(margin, y, 18, h + 76)
        ctx.fillStyle = theme.accent
        ctx.beginPath()
        ctx.arc(width - margin - 50, y + 42, 24, 0, Math.PI * 2)
        ctx.fill()
        drawImage(image, x, y + 24, w, h)
        ctx.fillStyle = theme.ink
        ctx.textAlign = 'left'
        ctx.font = displayFont(38)
        ctx.fillText(index === 0 ? '♡ hello, you!' : index === 1 ? '✳ good energy' : '☆ stay lovely', x + 8, y + h + 62)
        ctx.textAlign = 'right'
        ctx.font = supportFont(20)
        ctx.fillText('KLIKORA  /  0' + (index + 1), width - margin - 26, y + h + 60)
      } else if (theme.style === 'retro') {
        ctx.fillStyle = theme.ink
        ctx.fillRect(margin, y, width - margin * 2, h + 62)
        ctx.fillStyle = theme.pop
        ctx.fillRect(margin, y, width - margin * 2, 14)
        drawImage(image, x, y + 24, w, h)
        ctx.fillStyle = theme.accent
        ctx.fillRect(margin + 8, y + h + 24, 126, 38)
        ctx.fillStyle = theme.ink
        ctx.textAlign = 'center'
        ctx.font = supportFont(22)
        ctx.fillText('SNAP ' + (index + 1), margin + 71, y + h + 51)
        ctx.textAlign = 'right'
        ctx.fillStyle = theme.paper
        ctx.font = supportFont(22)
        ctx.fillText('GOOD TIMES CLUB  •  2026', width - margin - 20, y + h + 51)
      } else {
        ctx.fillStyle = theme.paper
        ctx.fillRect(margin, y, width - margin * 2, h + 74)
        ctx.fillStyle = theme.accent
        ctx.fillRect(margin, y, 14, h + 74)
        drawImage(image, x, y + 22, w, h)
        ctx.fillStyle = theme.ink
        ctx.textAlign = 'left'
        ctx.font = displayFont(30)
        ctx.fillText('PORTRAIT Nº 0' + (index + 1), x + 4, y + h + 62)
        ctx.textAlign = 'right'
        ctx.font = supportFont(20)
        ctx.fillText('KLIKORA STUDIO', width - margin - 24, y + h + 60)
      }
    }

    const drawHeader = () => {
      ctx.fillStyle = theme.bg
      ctx.fillRect(0, 0, width, header)
      ctx.fillStyle = theme.ink
      ctx.textAlign = 'left'
      ctx.font = supportFont(25)
      ctx.fillText('KLIKORA  /  PHOTO BOOTH', margin + 12, 48)
      ctx.fillStyle = theme.ink
      ctx.font = displayFont(theme.style === 'editorial' ? 74 : 88)
      ctx.fillText(theme.title, margin + 8, 142)
      ctx.fillStyle = theme.accent
      ctx.fillRect(margin + 10, 166, 220, 12)
      ctx.fillStyle = theme.pop
      ctx.fillRect(margin + 242, 166, 92, 12)
      ctx.fillStyle = theme.ink
      ctx.font = supportFont(22)
      ctx.fillText(theme.sub, margin + 12, 207)
      if (theme.style === 'seoul') {
        ctx.fillStyle = theme.accent
        ctx.beginPath()
        ctx.arc(width - 104, 88, 54, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = theme.paper
        ctx.font = displayFont(54)
        ctx.textAlign = 'center'
        ctx.fillText('♡', width - 104, 106)
      } else if (theme.style === 'retro') {
        ctx.fillStyle = theme.accent
        ctx.beginPath()
        ctx.arc(width - 112, 86, 58, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = theme.ink
        ctx.font = supportFont(26)
        ctx.textAlign = 'center'
        ctx.fillText('POP!', width - 112, 96)
      } else {
        ctx.fillStyle = theme.accent
        ctx.fillRect(width - 174, 54, 110, 110)
        ctx.fillStyle = theme.paper
        ctx.font = displayFont(54)
        ctx.textAlign = 'center'
        ctx.fillText('K', width - 119, 130)
      }
    }

    const drawFooter = (y: number) => {
      ctx.fillStyle = theme.ink
      ctx.fillRect(0, y, width, footer)
      ctx.fillStyle = theme.accent
      ctx.fillRect(0, y, width, 14)
      ctx.textAlign = 'left'
      ctx.fillStyle = theme.paper
      ctx.font = displayFont(54)
      ctx.fillText(theme.style === 'seoul' ? 'made of memories.' : theme.style === 'retro' ? 'SAVE THE GOOD TIMES!' : 'A STUDY IN YOU.', margin + 10, y + 88)
      ctx.fillStyle = theme.pop
      ctx.font = supportFont(22)
      ctx.fillText('YOUR MOMENT. YOUR FRAME. KLIKORA.', margin + 12, y + 132)
      ctx.textAlign = 'right'
      ctx.fillStyle = theme.paper
      ctx.font = supportFont(22)
      ctx.fillText('KLIKORA  ©  2026', width - margin - 10, y + 132)
    }

    if (stripLayout === 'classic') {
      const panelHeight = photoHeight + 76
      canvas.width = width
      canvas.height = header + photos.length * panelHeight + (photos.length - 1) * panelGap + footer
      ctx.fillStyle = theme.bg
      ctx.fillRect(0, 0, width, canvas.height)
      drawHeader()
      photos.forEach((_, index) => drawPanel(images[index], index, header + index * (panelHeight + panelGap)))
      drawFooter(canvas.height - footer)
    } else {
      const cellW = Math.floor((width - margin * 2 - 42) / 2)
      const cellH = Math.round(cellW / aspect)
      const gridHeader = 220
      const gridFooter = 170
      const gap = 28
      const cardH = cellH + 62
      canvas.width = width
      canvas.height = gridHeader + cardH * 2 + gap + gridFooter
      ctx.fillStyle = theme.bg
      ctx.fillRect(0, 0, width, canvas.height)
      ctx.fillStyle = theme.ink
      ctx.font = supportFont(25)
      ctx.fillText('KLIKORA  /  ' + theme.sub, margin, 58)
      ctx.font = displayFont(76)
      ctx.fillText(theme.title, margin, 150)
      for (let index = 0; index < 4; index++) {
        const x = margin + (index % 2) * (cellW + 42)
        const y = gridHeader + Math.floor(index / 2) * (cardH + gap)
        ctx.fillStyle = theme.paper
        ctx.fillRect(x, y, cellW, cardH)
        if (index < images.length) {
          drawImage(images[index], x + 12, y + 12, cellW - 24, cellH)
          ctx.fillStyle = theme.ink
          ctx.font = supportFont(20)
          ctx.fillText('0' + (index + 1) + ' / KLIKORA', x + 16, y + cardH - 12)
        } else {
          ctx.fillStyle = theme.accent
          ctx.font = displayFont(42)
          ctx.fillText('ONE MORE', x + 24, y + 110)
          ctx.fillText('MEMORY', x + 24, y + 164)
          ctx.fillStyle = theme.ink
          ctx.font = supportFont(18)
          ctx.fillText('KLIKORA PHOTO CLUB', x + 24, y + cardH - 22)
        }
      }
      drawFooter(canvas.height - gridFooter)
    }

    const link = document.createElement('a')
    link.download = 'klikora-photostrip.jpg'
    link.href = canvas.toDataURL('image/jpeg', 0.96)
    link.click()
  }

  const resetPhotos = () => {
    setPhotos([])
    setCountdown(0)
    setRetakeIndex(null)
  }

  const beginCapture = (index: number | null = null) => {
    if (!cameraActive || countdown > 0) return
    setRetakeIndex(index)
    setCountdown(3)
  }

  return (
    <main>
      <nav className="nav-wrap">
        <div className="nav container">
          <Brand />
          <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
            <a href="#fitur" onClick={() => setMenuOpen(false)}>Fitur</a>
            <a href="#cara-kerja" onClick={() => setMenuOpen(false)}>Cara kerja</a>
            <a href="#template" onClick={() => setMenuOpen(false)}>Template</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            <button className="nav-cta mobile-cta" onClick={startDemo}>Coba sekarang <ArrowRight size={16} /></button>
          </div>
          <button className="nav-cta desktop-cta" onClick={startDemo}>Coba sekarang <ArrowRight size={16} /></button>
          <button className="menu-toggle" aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-shape shape-one" /><div className="hero-shape shape-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-star">✳</span> YOUR MOMENT, YOUR STYLE</div>
            <h1>Make your<br /><em>moments</em> pop<span className="coral-dot">.</span></h1>
            <p className="hero-lead">Bukan sekadar foto. Bikin momen kecil jadi cerita yang seru untuk disimpan dan dibagikan.</p>
            <div className="hero-actions"><button className="button button-primary" onClick={startDemo}>Mulai photobooth <ArrowRight size={18} /></button><a className="text-link" href="#cara-kerja"><span className="play-icon"><Play size={12} fill="currentColor" /></span> Kenali KLIKORA</a></div>
            <div className="hero-proof"><div className="avatar-stack"><span>✿</span><span>☺</span><span>♥</span></div><p><strong>Simple, seru, dan praktis.</strong><br />Langsung dari browser kamu.</p></div>
          </div>
          <div className="hero-art" aria-label="Ilustrasi hasil photobooth KLIKORA">
            <div className="sticker sticker-top">SMILE! <Sparkles size={14} /></div>
            <div className="photo-card photo-back"><div className="photo-placeholder back-photo"><span>GOOD<br />VIBES</span></div><small>THE LITTLE THINGS</small></div>
            <div className="photo-card photo-front"><div className="photo-placeholder front-photo"><div className="sun-shape" /><div className="person person-one"><i /><b /><span /></div><div className="person person-two"><i /><b /><span /></div><div className="photo-caption">best day ever ✳</div></div><div className="photo-meta"><span>KLIKORA STUDIO</span><span>01 / 04</span></div></div>
            <div className="sticker sticker-bottom">✳ KEEP THIS MOMENT</div>
            <div className="doodle-heart">♡</div>
          </div>
        </div>
        <a className="scroll-cue" href="#fitur"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
      </section>

      <section className="ticker" aria-label="KLIKORA tagline"><div className="ticker-track"><span>POSE YOUR WAY</span><b>✳</b><span>KEEP THE MOMENT</span><b>✳</b><span>SHARE THE JOY</span><b>✳</b><span>POSE YOUR WAY</span><b>✳</b><span>KEEP THE MOMENT</span><b>✳</b><span>SHARE THE JOY</span><b>✳</b></div></section>

      <section className="section features-section" id="fitur">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">WHY YOU'LL LOVE IT</div><h2>Small clicks,<br /><em>big memories.</em></h2></div><p>Semua yang kamu butuhkan untuk bikin sesi foto terasa lebih personal, tanpa proses yang ribet.</p></div>
          <div className="feature-grid">
            <article className="feature-card feature-coral"><div className="feature-icon"><Camera size={23} /></div><span className="feature-number">01 / CAPTURE</span><h3>Just snap it.</h3><p>Ambil foto langsung dari kamera perangkatmu. Nggak perlu pindah aplikasi.</p><div className="feature-decoration">◉</div></article>
            <article className="feature-card feature-lilac"><div className="feature-icon"><Sparkles size={23} /></div><span className="feature-number">02 / CUSTOMIZE</span><h3>Make it yours.</h3><p>Pilih tampilan dan frame yang paling cocok dengan mood kamu.</p><div className="feature-decoration">✳</div></article>
            <article className="feature-card feature-mint"><div className="feature-icon"><Heart size={23} /></div><span className="feature-number">03 / KEEP</span><h3>Save the joy.</h3><p>Simpan hasil foto dan bagikan momen favoritmu ke teman-teman.</p><div className="feature-decoration">♡</div></article>
          </div>
        </div>
      </section>

      <section className="how-section" id="cara-kerja">
        <div className="container how-grid">
          <div className="how-visual"><div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="camera-illustration"><div className="camera-top" /><div className="camera-body"><div className="camera-lens"><div /></div><span className="camera-flash" /></div><div className="camera-spark spark-a">✦</div><div className="camera-spark spark-b">✳</div></div><div className="how-note">NO APP NEEDED<br /><strong>JUST GOOD VIBES.</strong></div></div>
          <div className="how-copy"><div className="eyebrow">EASY AS 1, 2, 3</div><h2>Three steps<br />to <em>the good stuff.</em></h2><div className="steps"><div className="step"><span>01</span><div><h3>Open & allow</h3><p>Buka KLIKORA dari browser dan izinkan akses kamera.</p></div><Check size={18} /></div><div className="step"><span>02</span><div><h3>Pose & capture</h3><p>Pilih frame, atur pose terbaik, lalu jepret!</p></div><Check size={18} /></div><div className="step"><span>03</span><div><h3>Save & share</h3><p>Simpan hasilnya dan bagikan keseruannya.</p></div><Check size={18} /></div></div><button className="button button-dark" onClick={startDemo}>Siap bikin momen? <ArrowRight size={18} /></button></div>
        </div>
      </section>

      <section className="section templates-section" id="template">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">FIND YOUR FRAME</div><h2>A little frame<br />for <em>every feeling.</em></h2></div><p>Setiap momen punya warna sendiri. Temukan gaya yang paling kamu banget.</p></div>
          <div className="template-grid">{frames.map((frame, i) => <article className={`template-card template-${frame.tone}`} key={frame.name}><div className="template-art"><div className="mini-strip"><div className="mini-shot shot-a" /><div className="mini-shot shot-b" /><div className="mini-shot shot-c" /></div><span className="template-stamp">{i === 0 ? '✳' : i === 1 ? '★' : '♡'}</span></div><div className="template-info"><div><span>{frame.tag}</span><h3>{frame.name}</h3></div><small>{frame.count}</small></div></article>)}</div>
          <p className="template-footnote">Tiga mood, satu ruang ekspresi. Pilih frame langsung di studio photobooth.</p>
        </div>
      </section>

      <section className="cta-section"><div className="cta-spark spark-left">✳</div><div className="cta-spark spark-right">✦</div><div className="container cta-content"><div className="eyebrow">READY WHEN YOU ARE</div><h2>Your camera roll<br />called. It wants <em>more fun.</em></h2><button className="button button-light" onClick={startDemo}>Let's make memories <ArrowRight size={18} /></button><p>Free to explore · No app to install</p></div></section>

      <section className="section faq-section" id="faq"><div className="container faq-grid"><div><div className="eyebrow">GOOD TO KNOW</div><h2>Curious?<br /><em>We got you.</em></h2><p className="faq-intro">Ada yang ingin kamu tahu sebelum mulai? Cek beberapa pertanyaan berikut.</p><a className="text-link faq-contact" href="mailto:hello@klikora.id">Masih ada pertanyaan? <ArrowRight size={16} /></a></div><div className="faq-list">{faqs.map((faq, i) => <div className={`faq-item ${openFaq === i ? 'active' : ''}`} key={faq.q}><button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}><span>{faq.q}</span><ChevronDown size={18} /></button>{openFaq === i && <p>{faq.a}</p>}</div>)}</div></div></section>

      <footer className="footer"><div className="container"><div className="footer-main"><div><Brand /><p>Make moments pop.<br />Simpan cerita, satu jepretan setiap kali.</p></div><div className="footer-links"><a href="#fitur">Fitur</a><a href="#cara-kerja">Cara kerja</a><a href="#template">Template</a><a href="#faq">FAQ</a></div><a className="back-top" href="#">Back to top ↑</a></div><div className="footer-bottom"><span>© 2026 KLIKORA STUDIO</span><span>MADE FOR YOUR MOMENTS <span className="coral-dot">✳</span></span></div></div></footer>

      {studioOpen && <div className="studio-overlay" role="dialog" aria-modal="true" aria-labelledby="studio-title">
        <section className="studio-panel">
          <header className="studio-header"><div><span className="eyebrow">KLIKORA PHOTO STUDIO</span><h2 id="studio-title">Let's make a <em>memory.</em></h2></div><button className="studio-close" onClick={closeStudio} aria-label="Tutup studio"><X /></button></header>
          <div className="studio-layout">
            <div className="studio-camera-column">
              <div className={`camera-stage frame-${selectedFrame}`}>
                <video ref={videoRef} autoPlay playsInline muted style={{ display: cameraActive ? 'block' : 'none' }} />{!cameraActive && <div className="camera-placeholder"><Camera size={42}/><strong>Your camera goes here</strong><span>Aktifkan kamera untuk mulai sesi foto</span></div>}
                {cameraActive && <div className="camera-live-label"><span/> LIVE PREVIEW</div>}
                {countdown > 0 && <div className="countdown-overlay">{countdown}</div>}
                {cameraActive && <div className="camera-frame-label">KLIKORA ✳</div>}
              </div>
              {cameraError && <p className="camera-error" role="alert">{cameraError}</p>}
              <div className="studio-controls">
                {!cameraActive ? <button className="button button-primary" disabled={cameraLoading} onClick={startCamera}><Camera size={17}/> {cameraLoading ? 'Menghubungkan kamera...' : 'Aktifkan kamera'}</button> : <button className="button button-dark" disabled={photos.length >= shotsNeeded || countdown > 0} onClick={() => beginCapture()}><Camera size={17}/> {countdown > 0 ? 'Bersiap...' : 'Ambil foto'}</button>}
                {cameraActive && <button className="studio-text-button" onClick={stopCamera}>Matikan kamera</button>}
              </div>
              <p className="studio-privacy"><Check size={14}/> Foto diproses di browser perangkat ini. Tidak dikirim ke server.</p>
            </div>
            <aside className="studio-side">
              <div className="studio-side-title"><strong>Pilih mood frame</strong><span>01 / STYLE</span></div>
              <div className="frame-options">
                <button className={selectedFrame === 'color' ? 'selected' : ''} onClick={() => setSelectedFrame('color')}><i className="frame-swatch swatch-color"/>Retro Pop</button>
                <button className={selectedFrame === 'afterglow' ? 'selected' : ''} onClick={() => setSelectedFrame('afterglow')}><i className="frame-swatch swatch-afterglow"/>Seoul Mood</button>
                <button className={selectedFrame === 'studio' ? 'selected' : ''} onClick={() => setSelectedFrame('studio')}><i className="frame-swatch swatch-studio"/>Fashion Editorial</button>
              </div>
              <div className="studio-side-title shot-heading"><strong>Your photo strip</strong><span>{String(photos.length).padStart(2,'0')} / 03</span></div>
              <div className="layout-options" aria-label="Pilih layout hasil foto">
                <button className={stripLayout === 'classic' ? 'selected' : ''} onClick={() => setStripLayout('classic')}>Classic strip</button>
                <button className={stripLayout === 'grid' ? 'selected' : ''} onClick={() => setStripLayout('grid')}>2 × 2 grid</button>
              </div>
              <div className="shot-list">{[0,1,2].map(index => <div className="shot-slot" key={index}>{photos[index] ? <><img src={photos[index]} alt={`Hasil jepretan ${index+1}`}/><button className="retake-shot" disabled={!cameraActive || countdown > 0} onClick={() => beginCapture(index)} aria-label={`Ambil ulang foto ${index+1}`}>↻</button></> : <span>{String(index+1).padStart(2,'0')}</span>}</div>)}</div>
              <div className="studio-result-actions"><button className="button button-dark" disabled={photos.length === 0} onClick={downloadStrip}><Download size={16}/> Unduh photostrip</button><button className="studio-reset" disabled={photos.length === 0} onClick={resetPhotos}><RotateCcw size={15}/> Ulangi sesi</button></div>
              <p className="studio-hint">Ambil 3 foto. Tekan ikon ↻ pada foto untuk mengambil ulang tanpa mengulang seluruh sesi.</p>
            </aside>
          </div>
        </section>
      </div>}
    </main>
  )
}

export default App