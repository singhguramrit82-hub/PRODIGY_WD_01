// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initNavbar();
    initScrollAnimations();
    initPianoKeys();
    initDrumKit();
    initGuitar();
    initHarmonium();
    initTablaAndPlayer();
    initTrendingCards();
    initPlaylistCards();
    initArtistCards();
    initPremiumAnimations();
});

// Custom Cursor
function initCursor() {
    const cursorDot = document.getElementById('cursorDot');
    const cursorOutline = document.getElementById('cursorOutline');
    
    if (window.innerWidth <= 768) {
        cursorDot.style.display = 'none';
        cursorOutline.style.display = 'none';
        return;
    }

    let mouseX = 0;
    let mouseY = 0;
    let outlineX = 0;
    let outlineY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    // Smooth outline follow
    function animateOutline() {
        outlineX += (mouseX - outlineX) * 0.15;
        outlineY += (mouseY - outlineY) * 0.15;

        cursorOutline.style.left = `${outlineX - 20}px`;
        cursorOutline.style.top = `${outlineY - 20}px`;

        requestAnimationFrame(animateOutline);
    }
    animateOutline();

    // Cursor interactions
    const interactiveElements = document.querySelectorAll('button, a, .nav-item, .trending-card, .playlist-card, .artist-card, .key, .drum-piece, .cymbal, .harm-key');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.style.transform = 'translate(-50%, -50%) scale(2)';
            cursorOutline.style.width = '60px';
            cursorOutline.style.height = '60px';
            cursorOutline.style.borderColor = 'rgba(236, 72, 153, 0.8)';
        });

        el.addEventListener('mouseleave', () => {
            cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorOutline.style.width = '40px';
            cursorOutline.style.height = '40px';
            cursorOutline.style.borderColor = 'rgba(139, 92, 246, 0.5)';
        });
    });
}

// Navbar Functionality
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    
    let lastScrollTop = 0;
    let ticking = false;

    // Scroll handler
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                handleScroll();
                ticking = false;
            });
            ticking = true;
        }
    });

    function handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add scrolled class
        if (scrollTop > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Pulse effect on significant scroll
        if (Math.abs(scrollTop - lastScrollTop) > 100) {
            navbar.classList.add('pulse');
            setTimeout(() => {
                navbar.classList.remove('pulse');
            }, 600);
        }
        
        lastScrollTop = scrollTop;

        // Change navbar style based on current section
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (scrollTop >= sectionTop - 150 && scrollTop < sectionTop + sectionHeight - 150) {
                currentSection = section.getAttribute('id');
            }
        });

        // Remove all section classes
        navbar.classList.remove(
            'discover-section',
            'trending-section',
            'playlists-section',
            'artists-section',
            'premium-section'
        );
        
        // Add current section class
        if (currentSection) {
            navbar.classList.add(`${currentSection}-section`);
        }
    }

    // Smooth scroll navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = item.getAttribute('data-section');
            const section = document.getElementById(sectionId);
            
            if (section) {
                const offsetTop = section.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    // Observe all animated elements
    const animatedElements = document.querySelectorAll(
        '.trending-card, .playlist-card, .artist-card, .premium-feature, .price-card'
    );

    animatedElements.forEach((el, index) => {
        el.classList.add('reveal');
        el.style.transitionDelay = `${index * 0.1}s`;
        observer.observe(el);
    });
}

// Piano Keys Interaction
function initPianoKeys() {
    const keys = document.querySelectorAll('.white-key, .black-key');
    
    // Audio context for piano sounds (simplified version)
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Piano note frequencies (simplified scale)
    const noteFrequencies = {
        'C': 261.63,
        'D': 293.66,
        'E': 329.63,
        'F': 349.23,
        'G': 392.00,
        'A': 440.00,
        'B': 493.88
    };
    
    const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    
    keys.forEach((key, index) => {
        const note = notes[index % notes.length];
        
        key.addEventListener('mouseenter', () => {
            playNote(noteFrequencies[note]);
            animateKey(key);
        });
        
        key.addEventListener('click', () => {
            playNote(noteFrequencies[note]);
            animateKey(key);
        });
    });
    
    function playNote(frequency) {
        try {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio playback blocked');
        }
    }
    
    function animateKey(key) {
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.width = '100%';
        ripple.style.height = '100%';
        ripple.style.top = '0';
        ripple.style.left = '0';
        ripple.style.background = 'radial-gradient(circle, rgba(139, 92, 246, 0.5), transparent)';
        ripple.style.pointerEvents = 'none';
        ripple.style.animation = 'ripple 0.6s ease-out';
        
        key.style.position = 'relative';
        key.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
    
    if (!document.getElementById('ripple-animation')) {
        const style = document.createElement('style');
        style.id = 'ripple-animation';
        style.textContent = `
            @keyframes ripple {
                from {
                    opacity: 1;
                    transform: scale(0);
                }
                to {
                    opacity: 0;
                    transform: scale(2);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Drum Kit Interaction
function initDrumKit() {
    const drums = document.querySelectorAll('.drum-piece');
    const cymbals = document.querySelectorAll('.cymbal');
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    drums.forEach((drum, index) => {
        drum.addEventListener('click', () => {
            playDrumSound(100 + (index * 50));
            animateDrum(drum);
        });
    });
    
    cymbals.forEach((cymbal, index) => {
        cymbal.addEventListener('click', () => {
            playCymbalSound();
            animateCymbal(cymbal);
        });
    });
    
    function playDrumSound(frequency) {
        try {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'triangle';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.log('Audio blocked');
        }
    }
    
    function playCymbalSound() {
        try {
            const bufferSize = audioContext.sampleRate * 0.5;
            const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
            }
            
            const source = audioContext.createBufferSource();
            const gainNode = audioContext.createGain();
            
            source.buffer = buffer;
            source.connect(gainNode);
            gainNode.connect(audioContext.destination);
            gainNode.gain.value = 0.1;
            
            source.start();
        } catch (error) {
            console.log('Audio blocked');
        }
    }
    
    function animateDrum(drum) {
        drum.style.transform = 'scale(1.1)';
        setTimeout(() => {
            drum.style.transform = 'scale(1)';
        }, 150);
    }
    
    function animateCymbal(cymbal) {
        const disk = cymbal.querySelector('.cymbal-disk, .cymbal-top');
        if (disk) {
            disk.style.animation = 'none';
            setTimeout(() => {
                disk.style.animation = 'cymbalRing 1s ease-out';
            }, 10);
        }
    }
    
    if (!document.getElementById('cymbal-animation')) {
        const style = document.createElement('style');
        style.id = 'cymbal-animation';
        style.textContent = `
            @keyframes cymbalRing {
                0% { transform: rotate(0deg); }
                25% { transform: rotate(5deg); }
                50% { transform: rotate(-5deg); }
                75% { transform: rotate(3deg); }
                100% { transform: rotate(0deg); }
            }
        `;
        document.head.appendChild(style);
    }
}

// Guitar Interaction
function initGuitar() {
    const guitarStrings = document.querySelectorAll('.guitar-string');
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    const stringFrequencies = [82.41, 110, 146.83, 196, 246.94, 329.63]; // E A D G B E
    
    guitarStrings.forEach((string, index) => {
        string.addEventListener('click', () => {
            playGuitarString(stringFrequencies[index]);
            strumString(string);
        });
    });
    
    function playGuitarString(frequency) {
        try {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sawtooth';
            
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 1.5);
        } catch (error) {
            console.log('Audio blocked');
        }
    }
    
    function strumString(string) {
        string.style.animation = 'none';
        setTimeout(() => {
            string.style.animation = 'stringStrum 0.8s ease-out';
        }, 10);
    }
    
    if (!document.getElementById('string-animation')) {
        const style = document.createElement('style');
        style.id = 'string-animation';
        style.textContent = `
            @keyframes stringStrum {
                0%, 100% { transform: translateY(0); }
                10% { transform: translateY(-8px); }
                20% { transform: translateY(8px); }
                30% { transform: translateY(-6px); }
                40% { transform: translateY(6px); }
                50% { transform: translateY(-4px); }
                60% { transform: translateY(4px); }
                70% { transform: translateY(-2px); }
                80% { transform: translateY(2px); }
            }
        `;
        document.head.appendChild(style);
    }
}

// Harmonium Interaction
function initHarmonium() {
    const harmKeys = document.querySelectorAll('.harm-key');
    const bellows = document.querySelectorAll('.harmonium-bellows');
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    const noteFrequencies = [261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392.00, 415.30, 440, 466.16, 493.88];
    
    harmKeys.forEach((key, index) => {
        key.addEventListener('click', () => {
            playHarmoniumNote(noteFrequencies[index % noteFrequencies.length]);
            animateHarmKey(key);
            pumpBellows();
        });
    });
    
    function playHarmoniumNote(frequency) {
        try {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'square';
            
            gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.8);
        } catch (error) {
            console.log('Audio blocked');
        }
    }
    
    function animateHarmKey(key) {
        key.style.transform = 'translateY(3px)';
        setTimeout(() => {
            key.style.transform = 'translateY(0)';
        }, 150);
    }
    
    function pumpBellows() {
        bellows.forEach((bellow, index) => {
            setTimeout(() => {
                bellow.style.animation = 'none';
                setTimeout(() => {
                    bellow.style.animation = 'bellowsExpand 3s ease-in-out infinite';
                }, 10);
            }, index * 100);
        });
    }
}

// Tabla and Music Player Interaction
function initTablaAndPlayer() {
    const tablas = document.querySelectorAll('.tabla');
    const playButton = document.querySelector('.control-btn.play');
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    tablas.forEach((tabla, index) => {
        tabla.addEventListener('click', () => {
            playTablaSound(index === 0 ? 150 : 120);
            animateTabla(tabla);
        });
    });
    
    if (playButton) {
        playButton.addEventListener('click', () => {
            toggleMusicPlayer();
        });
    }
    
    function playTablaSound(frequency) {
        try {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.4);
        } catch (error) {
            console.log('Audio blocked');
        }
    }
    
    function animateTabla(tabla) {
        tabla.style.transform = 'translateY(-10px) scale(1.05)';
        setTimeout(() => {
            tabla.style.transform = 'translateY(0) scale(1)';
        }, 200);
    }
    
    function toggleMusicPlayer() {
        const waveBars = document.querySelectorAll('.wave-bar');
        const cdDisk = document.querySelector('.cd-disk');
        
        waveBars.forEach(bar => {
            bar.style.animationPlayState = bar.style.animationPlayState === 'paused' ? 'running' : 'paused';
        });
        
        if (cdDisk) {
            cdDisk.style.animationPlayState = cdDisk.style.animationPlayState === 'paused' ? 'running' : 'paused';
        }
    }
}

// Custom Cursor
function initCursor() {
    const cursorDot = document.getElementById('cursorDot');
    const cursorOutline = document.getElementById('cursorOutline');
    
    if (window.innerWidth <= 768) {
        cursorDot.style.display = 'none';
        cursorOutline.style.display = 'none';
        return;
    }

    let mouseX = 0;
    let mouseY = 0;
    let outlineX = 0;
    let outlineY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    });

    // Smooth outline follow
    function animateOutline() {
        outlineX += (mouseX - outlineX) * 0.15;
        outlineY += (mouseY - outlineY) * 0.15;

        cursorOutline.style.left = `${outlineX - 20}px`;
        cursorOutline.style.top = `${outlineY - 20}px`;

        requestAnimationFrame(animateOutline);
    }
    animateOutline();

    // Cursor interactions
    const interactiveElements = document.querySelectorAll('button, a, .nav-item, .trending-card, .playlist-card, .artist-card, .key');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.style.transform = 'translate(-50%, -50%) scale(2)';
            cursorOutline.style.width = '60px';
            cursorOutline.style.height = '60px';
            cursorOutline.style.borderColor = 'rgba(236, 72, 153, 0.8)';
        });

        el.addEventListener('mouseleave', () => {
            cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorOutline.style.width = '40px';
            cursorOutline.style.height = '40px';
            cursorOutline.style.borderColor = 'rgba(139, 92, 246, 0.5)';
        });
    });
}

// Navbar Functionality
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    
    let lastScrollTop = 0;
    let ticking = false;

    // Scroll handler
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                handleScroll();
                ticking = false;
            });
            ticking = true;
        }
    });

    function handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add scrolled class
        if (scrollTop > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Pulse effect on significant scroll
        if (Math.abs(scrollTop - lastScrollTop) > 100) {
            navbar.classList.add('pulse');
            setTimeout(() => {
                navbar.classList.remove('pulse');
            }, 600);
        }
        
        lastScrollTop = scrollTop;

        // Change navbar style based on current section
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (scrollTop >= sectionTop - 150 && scrollTop < sectionTop + sectionHeight - 150) {
                currentSection = section.getAttribute('id');
            }
        });

        // Remove all section classes
        navbar.classList.remove(
            'discover-section',
            'trending-section',
            'playlists-section',
            'artists-section',
            'premium-section'
        );
        
        // Add current section class
        if (currentSection) {
            navbar.classList.add(`${currentSection}-section`);
        }
    }

    // Smooth scroll navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = item.getAttribute('data-section');
            const section = document.getElementById(sectionId);
            
            if (section) {
                const offsetTop = section.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    // Observe all animated elements
    const animatedElements = document.querySelectorAll(
        '.trending-card, .playlist-card, .artist-card, .premium-feature, .price-card'
    );

    animatedElements.forEach((el, index) => {
        el.classList.add('reveal');
        el.style.transitionDelay = `${index * 0.1}s`;
        observer.observe(el);
    });
}

// Piano Keys Interaction
function initPianoKeys() {
    const keys = document.querySelectorAll('.white-key, .black-key');
    
    // Audio context for piano sounds (simplified version)
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Piano note frequencies (simplified scale)
    const noteFrequencies = {
        'C': 261.63,
        'D': 293.66,
        'E': 329.63,
        'F': 349.23,
        'G': 392.00,
        'A': 440.00,
        'B': 493.88
    };
    
    const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    
    keys.forEach((key, index) => {
        const note = notes[index % notes.length];
        
        key.addEventListener('mouseenter', () => {
            playNote(noteFrequencies[note]);
            animateKey(key);
        });
        
        key.addEventListener('click', () => {
            playNote(noteFrequencies[note]);
            animateKey(key);
        });
    });
    
    function playNote(frequency) {
        try {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            // Silently fail if audio context is blocked
            console.log('Audio playback blocked');
        }
    }
    
    function animateKey(key) {
        // Create ripple effect
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.width = '100%';
        ripple.style.height = '100%';
        ripple.style.top = '0';
        ripple.style.left = '0';
        ripple.style.background = 'radial-gradient(circle, rgba(139, 92, 246, 0.5), transparent)';
        ripple.style.pointerEvents = 'none';
        ripple.style.animation = 'ripple 0.6s ease-out';
        
        key.style.position = 'relative';
        key.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
    
    // Add ripple animation
    if (!document.getElementById('ripple-animation')) {
        const style = document.createElement('style');
        style.id = 'ripple-animation';
        style.textContent = `
            @keyframes ripple {
                from {
                    opacity: 1;
                    transform: scale(0);
                }
                to {
                    opacity: 0;
                    transform: scale(2);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Trending Cards Interaction
function initTrendingCards() {
    const cards = document.querySelectorAll('.trending-card');
    
    cards.forEach(card => {
        const playBtn = card.querySelector('.play-btn');
        
        card.addEventListener('mouseenter', () => {
            // Add particle effect
            createParticles(card);
        });
        
        if (playBtn) {
            playBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                animatePlayButton(playBtn);
            });
        }
    });
}

function createParticles(element) {
    const particleCount = 5;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = '4px';
        particle.style.height = '4px';
        particle.style.background = 'rgba(251, 146, 60, 0.6)';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        
        particle.style.left = `${x}%`;
        particle.style.top = `${y}%`;
        particle.style.animation = `particleFloat 2s ease-out forwards`;
        
        element.appendChild(particle);
        
        setTimeout(() => particle.remove(), 2000);
    }
    
    // Add particle animation
    if (!document.getElementById('particle-animation')) {
        const style = document.createElement('style');
        style.id = 'particle-animation';
        style.textContent = `
            @keyframes particleFloat {
                from {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
                to {
                    opacity: 0;
                    transform: translateY(-100px) scale(0);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function animatePlayButton(button) {
    button.style.transform = 'scale(0.9)';
    setTimeout(() => {
        button.style.transform = 'scale(1)';
    }, 150);
    
    // Create sound wave effect
    const wave = document.createElement('div');
    wave.style.position = 'absolute';
    wave.style.width = '100%';
    wave.style.height = '100%';
    wave.style.border = '2px solid rgba(251, 146, 60, 0.6)';
    wave.style.borderRadius = '50%';
    wave.style.pointerEvents = 'none';
    wave.style.animation = 'soundWave 0.8s ease-out';
    
    button.style.position = 'relative';
    button.appendChild(wave);
    
    setTimeout(() => wave.remove(), 800);
    
    // Add sound wave animation
    if (!document.getElementById('sound-wave-animation')) {
        const style = document.createElement('style');
        style.id = 'sound-wave-animation';
        style.textContent = `
            @keyframes soundWave {
                from {
                    opacity: 1;
                    transform: scale(1);
                }
                to {
                    opacity: 0;
                    transform: scale(2.5);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Playlist Cards Interaction
function initPlaylistCards() {
    const cards = document.querySelectorAll('.playlist-card');
    
    cards.forEach(card => {
        const playBtn = card.querySelector('.playlist-play');
        
        card.addEventListener('mouseenter', () => {
            // Animate icon
            const icon = card.querySelector('.playlist-icon');
            if (icon) {
                icon.style.transform = 'scale(1.1) rotate(5deg)';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            const icon = card.querySelector('.playlist-icon');
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }
        });
        
        if (playBtn) {
            playBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                playBtn.textContent = '⏸ Pause';
                
                setTimeout(() => {
                    playBtn.textContent = '▶ Play';
                }, 2000);
            });
        }
    });
}

// Artist Cards Interaction
function initArtistCards() {
    const cards = document.querySelectorAll('.artist-card');
    
    cards.forEach(card => {
        const followBtn = card.querySelector('.artist-follow');
        
        card.addEventListener('mouseenter', () => {
            // Add glow effect
            card.style.boxShadow = '0 30px 80px rgba(236, 72, 153, 0.5)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.boxShadow = '';
        });
        
        if (followBtn) {
            followBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                
                if (followBtn.textContent.includes('Follow')) {
                    followBtn.textContent = '✓ Following';
                    followBtn.style.background = 'linear-gradient(135deg, #8b5cf6, #ec4899)';
                    followBtn.style.color = 'white';
                    
                    // Create heart particles
                    createHeartParticles(card);
                } else {
                    followBtn.textContent = '+ Follow';
                    followBtn.style.background = 'white';
                    followBtn.style.color = 'black';
                }
            });
        }
    });
}

function createHeartParticles(element) {
    const hearts = ['❤️', '💜', '💖'];
    const particleCount = 8;
    
    for (let i = 0; i < particleCount; i++) {
        const heart = document.createElement('div');
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.position = 'absolute';
        heart.style.fontSize = '20px';
        heart.style.pointerEvents = 'none';
        heart.style.zIndex = '1000';
        
        const angle = (Math.PI * 2 * i) / particleCount;
        const distance = 100;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        
        heart.style.left = '50%';
        heart.style.top = '50%';
        heart.style.transform = 'translate(-50%, -50%)';
        heart.style.animation = `heartFloat 1.5s ease-out forwards`;
        heart.style.setProperty('--x', `${x}px`);
        heart.style.setProperty('--y', `${y}px`);
        
        element.appendChild(heart);
        
        setTimeout(() => heart.remove(), 1500);
    }
    
    // Add heart float animation
    if (!document.getElementById('heart-animation')) {
        const style = document.createElement('style');
        style.id = 'heart-animation';
        style.textContent = `
            @keyframes heartFloat {
                from {
                    opacity: 1;
                    transform: translate(-50%, -50%) scale(0);
                }
                to {
                    opacity: 0;
                    transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) scale(1.5);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Premium Section Animations
function initPremiumAnimations() {
    const featureCards = document.querySelectorAll('.premium-feature');
    const priceCards = document.querySelectorAll('.price-card');
    
    featureCards.forEach((card, index) => {
        card.addEventListener('mouseenter', () => {
            // Stagger animation for nearby cards
            featureCards.forEach((otherCard, otherIndex) => {
                if (Math.abs(index - otherIndex) <= 1 && otherCard !== card) {
                    otherCard.style.transform = 'translateY(-4px) scale(0.98)';
                    setTimeout(() => {
                        otherCard.style.transform = '';
                    }, 300);
                }
            });
        });
    });
    
    priceCards.forEach(card => {
        const ctaButton = card.querySelector('.cta-button');
        
        if (ctaButton) {
            ctaButton.addEventListener('click', () => {
                // Create confetti effect
                createConfetti(card);
                
                // Button animation
                ctaButton.textContent = '✓ Selected!';
                ctaButton.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
                
                setTimeout(() => {
                    ctaButton.textContent = 'Get Started';
                    ctaButton.style.background = '';
                }, 2000);
            });
        }
    });
}

function createConfetti(element) {
    const colors = ['#8b5cf6', '#ec4899', '#eab308', '#22c55e', '#06b6d4'];
    const confettiCount = 30;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'absolute';
        confetti.style.width = '8px';
        confetti.style.height = '8px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.pointerEvents = 'none';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        
        confetti.style.left = `${x}%`;
        confetti.style.top = `${y}%`;
        confetti.style.animation = `confettiFall ${1 + Math.random()}s ease-out forwards`;
        
        element.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 2000);
    }
    
    // Add confetti animation
    if (!document.getElementById('confetti-animation')) {
        const style = document.createElement('style');
        style.id = 'confetti-animation';
        style.textContent = `
            @keyframes confettiFall {
                from {
                    opacity: 1;
                    transform: translateY(0) rotate(0deg);
                }
                to {
                    opacity: 0;
                    transform: translateY(200px) rotate(720deg);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Parallax Effect for Background Elements
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    
    // Parallax for music notes
    const musicNotes = document.querySelectorAll('.music-note');
    musicNotes.forEach((note, index) => {
        const speed = 0.05 + (index * 0.02);
        note.style.transform = `translateY(${scrolled * speed}px) rotate(${scrolled * 0.05}deg)`;
    });
    
    // Parallax for vinyl
    const vinyl = document.querySelector('.vinyl');
    if (vinyl) {
        vinyl.style.transform = `rotate(${scrolled * 0.1}deg)`;
    }
    
    // Parallax for equalizer
    const eqBars = document.querySelectorAll('.eq-bar');
    eqBars.forEach((bar, index) => {
        const speed = 0.02 + (index * 0.01);
        bar.style.transform = `scaleY(${0.5 + Math.abs(Math.sin(scrolled * speed))})`;
    });
});

// Add smooth scroll for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});