import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import Lenis from 'lenis';
import './App.css';
import logo from './Logo/ABKSPV_LOGO-removebg-preview.png';
import photo from './Photo/0 - Edited.png';
import wmmImg from './wet-mix-macadam.webp';
import dbmImg from './Dense bituminous.jpg';
import bcImg from './bituminous-concrete-bc.jpg';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const cursorRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleContact = () => {
    setIsContactOpen(!isContactOpen);
    setIsMobileMenuOpen(false); // Close mobile menu if open
  };
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  useEffect(() => {
    // --- 1. SMOOTH SCROLL (Lenis) ---
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);


    // --- 2. CUSTOM CURSOR LOGIC ---
    const cursor = cursorRef.current;

    const moveCursor = (e) => {
      if (cursor) {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
      }
    };
    document.addEventListener('mousemove', moveCursor);

    const handleMouseOver = (e) => {
      if (e.target instanceof Element && (e.target.classList.contains('hover-trigger') || e.target.closest('.hover-trigger'))) {
        cursor?.classList.add('hovered');
      }
    };
    const handleMouseOut = (e) => {
      if (e.target instanceof Element && (e.target.classList.contains('hover-trigger') || e.target.closest('.hover-trigger'))) {
        cursor?.classList.remove('hovered');
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    // --- 3. GSAP ANIMATIONS ---
    const ctx = gsap.context(() => {
      // 3a. Navbar Entrance
      gsap.from("nav", {
        y: -100,
        opacity: 0,
        duration: 1.5,
        ease: "power4.out",
        delay: 0.2
      });

      // 3b. Hero Reveal
      const tl = gsap.timeline();

      tl.to('.hero-logo', {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        delay: 0.2
      })
        .to('.hero-title', {
          opacity: 1,
          duration: 1.5,
          ease: 'power2.out'
        }, "-=0.2") // Adjusted offset slightly since hero-role is gone
        .to('.hero-sub', {
          y: 0,
          duration: 1,
          ease: 'power3.out'
        }, "-=1");

      // 3c. Scroll Triggers for Sections (Text)
      gsap.utils.toArray('.reveal-text-block').forEach(section => {
        if (section && section.children) {
          gsap.from(section.children, {
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
            },
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out"
          });
        }
      });

      gsap.utils.toArray('.reveal-scroll').forEach(el => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
          },
          y: 30,
          opacity: 0,
          duration: 1,
          ease: "power3.out"
        });
      });

      // 3d. Company Cards Stagger
      gsap.from(".company-card", {
        scrollTrigger: {
          trigger: "#company",
          start: "top 75%",
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out"
      });

      // 3e. Contact Card Scale In
      gsap.from("#contact-card", {
        scrollTrigger: {
          trigger: "#contact-card",
          start: "top 85%",
        },
        scale: 0.95,
        opacity: 0,
        duration: 1.2,
        ease: "power2.out"
      });

      // 3f. Footer Reveal
      gsap.to(".footer-anim", {
        scrollTrigger: {
          trigger: "footer",
          start: "bottom bottom",
        },
        opacity: 1,
        y: 0,
        duration: 1
      });

      // Count Up Animation
      gsap.utils.toArray('.count-up').forEach(counter => {
        gsap.to(counter, {
          innerHTML: counter.getAttribute('data-target'),
          duration: 2,
          snap: { innerHTML: 1 },
          scrollTrigger: {
            trigger: counter,
            start: "top 90%",
          }
        });
      });

      // Infinite Text Marquee
      gsap.to(".animate-marquee", {
        xPercent: -50,
        repeat: -1,
        duration: 20,
        ease: "linear",
      });
    });

    // Card Tilt Effect
    const cards = document.querySelectorAll('.card-3d');
    const cardCleanups = [];
    cards.forEach(card => {
      const handleCardMove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;

        gsap.to(card, {
          rotationX: rotateX,
          rotationY: rotateY,
          duration: 0.5,
          ease: "power1.out"
        });
      };
      const handleCardLeave = () => {
        gsap.to(card, {
          rotationX: 0,
          rotationY: 0,
          duration: 0.5,
          ease: "power1.out"
        });
      };
      card.addEventListener('mousemove', handleCardMove);
      card.addEventListener('mouseleave', handleCardLeave);
      cardCleanups.push(() => {
        card.removeEventListener('mousemove', handleCardMove);
        card.removeEventListener('mouseleave', handleCardLeave);
      });
    });


    // --- 4. THREE.JS HERO BACKGROUND ---
    const container = canvasContainerRef.current;
    let scene, camera, renderer, particlesMesh, frameId;
    let handleResize, handleMouseMoveThree;

    if (container) {
      scene = new THREE.Scene();

      // Camera
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 30;

      // Renderer
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
      container.appendChild(renderer.domElement);

      // Particles Geometry
      const geometry = new THREE.BufferGeometry();
      const count = 1500;
      const positions = new Float32Array(count * 3);

      for (let i = 0; i < count * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 100;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      // Material
      const material = new THREE.PointsMaterial({
        size: 0.15,
        color: 0x6366f1, // Neon Indigo
        transparent: true,
        opacity: 0.8,
      });

      // Mesh
      particlesMesh = new THREE.Points(geometry, material);
      scene.add(particlesMesh);

      // Resize Handler
      handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', handleResize);

      // Mouse Interxn
      let mouseX = 0;
      let mouseY = 0;
      handleMouseMoveThree = (event) => {
        mouseX = event.clientX / window.innerWidth - 0.5;
        mouseY = event.clientY / window.innerHeight - 0.5;
      };
      document.addEventListener('mousemove', handleMouseMoveThree);


      // Animation Loop
      const animate = () => {
        frameId = requestAnimationFrame(animate);

        // Rotate entire system slowly
        particlesMesh.rotation.y += 0.001;
        particlesMesh.rotation.x += 0.0005;

        // Mouse reaction
        particlesMesh.rotation.y += mouseX * 0.01;
        particlesMesh.rotation.x += mouseY * 0.01;

        // Wave effect on particles
        const positions = particlesMesh.geometry.attributes.position.array;
        const time = Date.now() * 0.0005;

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          // Simple gentle wave movement
          positions[i3 + 1] += Math.sin(time + positions[i3]) * 0.01;
        }
        particlesMesh.geometry.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
      };

      animate();
    }

    return () => {
      ctx.revert();
      lenis.destroy();
      document.removeEventListener('mousemove', moveCursor);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);

      cardCleanups.forEach(cleanup => cleanup());

      if (handleResize) window.removeEventListener('resize', handleResize);
      if (handleMouseMoveThree) document.removeEventListener('mousemove', handleMouseMoveThree);
      if (frameId) cancelAnimationFrame(frameId);
      if (container && renderer && renderer.domElement) {
        container.removeChild(renderer.domElement);
        renderer.dispose();
      }
    };

  }, []);

  return (
    <>
      {/* Custom Cursor */}
      <div id="cursor" ref={cursorRef}></div>

      {/* Noise Grain */}
      <div className="noise"></div>

      {/* Navigation (Minimal) */}
      <nav className="fixed top-0 left-0 w-full z-50 px-8 py-6 flex justify-between items-center mix-blend-difference text-white">
        <div className="text-xs font-mono tracking-[0.2em] uppercase opacity-70 hover-trigger">
          <img src={logo} alt="ABKSPV" className="h-8 md:h-10 w-auto" />
        </div>
        <div className="hidden md:flex gap-8 text-xs font-mono tracking-widest uppercase opacity-70">
          <a href="#about" className="hover:text-white transition-colors hover-trigger">Legacy</a>
          <a href="#company" className="hover:text-white transition-colors hover-trigger">Enterprise</a>
          <a href="#vision" className="hover:text-white transition-colors hover-trigger">Vision</a>
        </div>
        <div className="flex items-center gap-4">
          {/* Desktop Contact Link */}
          <div className="hidden md:block text-xs font-mono tracking-[0.2em] uppercase opacity-70 hover-trigger cursor-pointer" onClick={toggleContact}>Contact</div>

          {/* Mobile Hamburger */}
          <button className="md:hidden text-white opacity-70 hover:opacity-100 z-50 relative" onClick={toggleMobileMenu}>
            {isMobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            )}
          </button>
        </div>
      </nav>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center space-y-8 animate-in slide-in-from-top-10 duration-300">
          <a href="#about" onClick={toggleMobileMenu} className="text-2xl font-mono uppercase tracking-widest text-white hover:text-neon transition-colors">Legacy</a>
          <a href="#company" onClick={toggleMobileMenu} className="text-2xl font-mono uppercase tracking-widest text-white hover:text-neon transition-colors">Enterprise</a>
          <a href="#vision" onClick={toggleMobileMenu} className="text-2xl font-mono uppercase tracking-widest text-white hover:text-neon transition-colors">Vision</a>
          <button onClick={toggleContact} className="text-2xl font-mono uppercase tracking-widest text-neon hover:text-white transition-colors">Contact</button>
        </div>
      )}

      {/* 1. CINEMATIC HERO */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        {/* Three.js Canvas Container */}
        <div id="canvas-container" ref={canvasContainerRef} className="absolute inset-0 z-0"></div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4">
          <div className="mb-8 hero-logo opacity-0 translate-y-8 relative z-20">
            <img src={logo} alt="ABKSPV Logo" className="h-48 md:h-80 w-auto mx-auto grayscale invert brightness-110" />
          </div>


          <h1 className="hero-title text-5xl md:text-7xl lg:text-8xl font-sans font-bold tracking-tighter text-white opacity-0 flex flex-col md:flex-row justify-center gap-x-4 uppercase">
            <span>ABKSPV</span>
            <span>ENTERPRISE</span>
          </h1>

          <div className="mt-8 overflow-hidden">
            <p className="hero-sub text-sm md:text-base text-gray-400 max-w-lg mx-auto leading-relaxed translate-y-full">
              Laying the foundations of the future. From dense bitumen highways to financial security.
              Building the roads you drive on, securing the life you live.
            </p>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent"></div>
        </div>
      </section>

      {/* 2. ABOUT & IDENTITY (Horizontal/Fluid Layout) */}
      <section id="about" className="relative py-32 px-6 md:px-20 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

          {/* Dynamic Portrait Container */}
          <div className="relative group perspective-container">
            <div className="absolute -inset-4 bg-gradient-to-r from-neon to-purple-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative aspect-[3/4] bg-neutral-900 rounded-lg overflow-hidden border border-glass-stroke card-3d">
              {/* Image */}
              <img src={photo} alt="Executive Portrait" className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-luminosity hover:mix-blend-normal transition-all duration-700" />

              {/* Glitch Overlay */}

            </div>
          </div>


          {/* Bio Content */}
          <div className="space-y-12">
            <div className="reveal-text-block">
              <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                We don't just build roads. <br />
                <span className="text-gray-500 italic font-display">We connect civilizations.</span>
              </h2>
              <p className="text-lg text-gray-400 leading-relaxed">
                I operate at the intersection of heavy infrastructure and financial security.
                With a strategic MBA background, I manage complex supply chains for
                Wet Mix Macadam, Dense Bitumen, and Concrete while safeguarding lives through premium insurance solutions.
              </p>
            </div>

            {/* Stats / Attributes */}
            <div className="grid grid-cols-2 gap-8 border-t border-glass-stroke pt-8">
              <div>
                <div className="text-3xl font-bold mb-1 count-up" data-target="500">0</div>
                <div className="text-xs font-mono uppercase text-gray-500">KM Roads Built</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-1 count-up" data-target="1000">0</div>
                <div className="text-xs font-mono uppercase text-gray-500">Tons Bitumen</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-1"><span className="count-up" data-target="50">0</span>k+</div>
                <div className="text-xs font-mono uppercase text-gray-500">Lives Insured</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-1">100%</div>
                <div className="text-xs font-mono uppercase text-gray-500">Reliability</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMPANY DEEP DIVE */}
      <section id="company" className="relative py-32 bg-neutral-950">
        {/* Background Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

        <div className="relative max-w-7xl mx-auto px-6">
          <div className="mb-24 text-center reveal-scroll">
            <span className="text-neon text-xs font-mono uppercase tracking-widest mb-4 block">The Holdings</span>
            <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6">ABKSPV</h2>
            <p className="max-w-2xl mx-auto text-gray-400">
              A conglomerate delivering the physical foundations of transport and the financial foundations of life.
            </p>
          </div>

          {/* Cards Grid */}
          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: WMM */}
            <div className="glass-panel company-card p-0 rounded-xl hover:-translate-y-2 transition-transform duration-500 group cursor-none hover-trigger overflow-hidden relative min-h-[400px]">
              <img src={wmmImg} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-700" alt="WMM" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black"></div>

              <div className="relative z-10 p-6 h-full flex flex-col justify-end">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-4 backdrop-blur-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                </div>
                <h3 className="text-lg font-bold mb-2">Wet Mix Macadam</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  High-quality granular base course consisting of graded aggregate and water for superior load distribution.
                </p>
              </div>
            </div>

            {/* Card 2: DBM */}
            <div className="glass-panel company-card p-0 rounded-xl hover:-translate-y-2 transition-transform duration-500 group cursor-none hover-trigger overflow-hidden relative min-h-[400px]">
              <img src={dbmImg} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-700" alt="DBM" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black"></div>

              <div className="relative z-10 p-6 h-full flex flex-col justify-end">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-4 backdrop-blur-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
                </div>
                <h3 className="text-lg font-bold mb-2">Dense Bituminous Macadam</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Premium premix binder course ensuring structural integrity and durability for heavy-duty highways.
                </p>
              </div>
            </div>

            {/* Card 3: Bituminous Concrete */}
            <div className="glass-panel company-card p-0 rounded-xl hover:-translate-y-2 transition-transform duration-500 group cursor-none hover-trigger overflow-hidden relative min-h-[400px]">
              <img src={bcImg} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-700" alt="Bituminous Concrete" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black"></div>

              <div className="relative z-10 p-6 h-full flex flex-col justify-end">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-4 backdrop-blur-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 7m0 13V7"></path></svg>
                </div>
                <h3 className="text-lg font-bold mb-2">Bituminous Concrete</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Top-layer asphalt surface delivering smooth, weather-resistant, and durable roadways.
                </p>
              </div>
            </div>

            {/* Card 4: Insurance (Existing) */}
            <div className="glass-panel company-card p-0 rounded-xl hover:-translate-y-2 transition-transform duration-500 group cursor-none hover-trigger overflow-hidden relative min-h-[400px]">
              <img src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=800&auto=format&fit=crop" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-700" alt="Insurance" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black"></div>

              <div className="relative z-10 p-6 h-full flex flex-col justify-end">
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-4 backdrop-blur-md">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                </div>
                <h3 className="text-lg font-bold mb-2">Insurance Solutions</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Comprehensive coverage for Life, Health, and Motor. Protecting assets and families with custom-tailored policies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TECH STACK (Horizontal Scroll) */}
      <section className="py-20 overflow-hidden border-y border-white/5 bg-void">
        <div className="flex whitespace-nowrap" id="tech-ticker">
          <div className="flex gap-16 items-center px-8 animate-marquee">
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">WET MIX MACADAM</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">DENSE BITUMEN</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">CONCRETE</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">HEALTH INSURANCE</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">LIFE INSURANCE</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">MOTOR INSURANCE</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">LOGISTICS</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">INFRASTRUCTURE</span>
            {/* Duplicate for loop */}
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">WET MIX MACADAM</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">DENSE BITUMEN</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">CONCRETE</span>
            <span className="text-4xl font-bold text-transparent stroke-text opacity-30">HEALTH INSURANCE</span>
          </div>
        </div>
      </section>

      {/* 5. FUTURE VISION */}
      <section id="vision" className="min-h-screen flex items-center justify-center relative px-6 bg-black">
        {/* Abstract gradient blob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-900 rounded-full blur-[120px] opacity-20 animate-pulse"></div>

        <div className="max-w-4xl text-center relative z-10">
          <p className="text-neon font-mono mb-8 reveal-scroll">THE VISION</p>
          <h2 className="text-4xl md:text-7xl font-bold leading-tight mb-8 reveal-scroll">
            We are building the arteries of the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">nation.</span>
          </h2>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed reveal-scroll">
            Infrastructure is the backbone of economy. Insurance is the backbone of peace. ABKSPV Enterprise delivers both with unyielding quality.
          </p>
        </div>
      </section>

      {/* 6. CONTACT */}
      <section className="py-32 px-6 flex justify-center items-center relative">
        <div id="contact-card" className="glass-panel max-w-2xl w-full p-12 rounded-2xl text-center relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

          <h2 className="text-3xl font-bold mb-2">Initiate Contract</h2>
          <p className="text-gray-400 mb-8">Ready to pave the future?</p>

          <a href="mailto:abkspv@gmail.com" className="hover-trigger inline-flex items-center gap-3 bg-white text-black px-8 py-4 rounded-full font-bold hover:scale-105 transition-transform duration-300">
            <span>Request Proposal</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
          </a>

          <div className="mt-8 flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-neon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
              <span>abkspv@gmail.com</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-neon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
              <span>7799774238</span>
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-xs font-mono text-gray-700 uppercase tracking-widest opacity-0 footer-anim">
        &copy; 2024 ABKSPV Enterprise. Excellence in Motion.
      </footer>

      {/* CONTACT MODAL */}
      {isContactOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={toggleContact}
          ></div>

          {/* Modal Content */}
          <div className="relative glass-panel w-full max-w-md p-8 rounded-2xl border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
            {/* Close Button */}
            <button
              onClick={toggleContact}
              className="absolute top-4 right-4 text-gray-400 hover:text-white hover-trigger"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>

            <div className="text-center">
              <h3 className="text-2xl font-bold mb-2">Get in Touch</h3>
              <p className="text-gray-400 text-sm mb-8">Direct line to ABKSPV Enterprise</p>

              <div className="space-y-6">
                {/* Email */}
                <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 border border-white/5 hover:border-neon/30 transition-colors">
                  <svg className="w-6 h-6 text-neon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                  <span className="font-mono text-sm select-all">abkspv@gmail.com</span>
                </div>

                {/* Phone */}
                <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 border border-white/5 hover:border-neon/30 transition-colors">
                  <svg className="w-6 h-6 text-neon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                  <span className="font-mono text-sm select-all">7799774238</span>
                </div>

                <div className="pt-4">
                  <a
                    href="mailto:abkspv@gmail.com"
                    className="block w-full py-3 bg-neon text-black font-bold uppercase tracking-widest text-xs rounded hover:bg-white transition-colors duration-300"
                  >
                    Request Proposal
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
