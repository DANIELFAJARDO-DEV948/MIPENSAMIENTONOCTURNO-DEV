document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTOS DEL DOM ---
    const skyCanvas = document.getElementById('sky-canvas');
    const skyCtx = skyCanvas.getContext('2d');
    const grassCanvas = document.getElementById('grass-canvas');
    const grassCtx = grassCanvas.getContext('2d');

    const introScreen = document.getElementById('intro-screen');
    const startBtn = document.getElementById('start-btn');
    const bgMusic = document.getElementById('bg-music');
    const controls = document.getElementById('controls');
    const musicToggle = document.getElementById('music-toggle');
    const restartBtn = document.getElementById('restart-btn');
    const creditsContainer = document.getElementById('credits-container');

    let width, height, dpr;
    let isStarted = false;
    let isMusicPlaying = false;

    // Variables de control de desplazamiento (créditos)
    let autoScrollActive = false;
    let userInteracting = false;
    let resumeScrollTimeout;
    let exactScrollTop = 0;
    const scrollSpeed = 1.5
 // Velocidad cómoda de lectura (px por frame)

    // --- CONFIGURACIÓN DE PANTALLA RETINA / ALTA CALIDAD ---
    function resizeCanvases() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;

        // Cielo
        skyCanvas.width = width * dpr;
        skyCanvas.height = height * dpr;
        skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Pasto
        const landscapeEl = document.querySelector('.landscape');
        const gWidth = landscapeEl.clientWidth;
        const gHeight = landscapeEl.clientHeight;
        grassCanvas.width = gWidth * dpr;
        grassCanvas.height = gHeight * dpr;
        grassCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        initStars();
        initGrass(gWidth, gHeight);
    }

    // --- 1. CIELO ESTRELLADO, CONSTELACIONES Y ESTRELLAS FUGACES ---
    let stars = [];
    let shootingStars = [];

    function initStars() {
        stars = [];
        const starCount = Math.floor((width * height) / 3800);
        for (let i = 0; i < starCount; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * (height * 0.85),
                radius: Math.random() * 1.3 + 0.3,
                alpha: Math.random() * 0.8 + 0.2,
                twinkleSpeed: Math.random() * 0.02 + 0.005,
                twinkleDir: Math.random() > 0.5 ? 1 : -1
            });
        }
    }

    // Coordenadas normalizadas (0 a 1) para constelaciones decorativas
    const decorativeConstellations = [
        // Constelación izquierda (forma de corona / estrella)
        [
            { x: 0.12, y: 0.18 }, { x: 0.16, y: 0.14 }, { x: 0.21, y: 0.17 },
            { x: 0.19, y: 0.23 }, { x: 0.13, y: 0.24 }, { x: 0.12, y: 0.18 }
        ],
        // Constelación centro-izquierda (tipo Casiopea)
        [
            { x: 0.30, y: 0.11 }, { x: 0.34, y: 0.15 }, { x: 0.38, y: 0.12 },
            { x: 0.42, y: 0.17 }, { x: 0.46, y: 0.14 }
        ],
        // Constelación corazón sutil a la izquierda media
        [
            { x: 0.15, y: 0.42 }, { x: 0.13, y: 0.39 }, { x: 0.10, y: 0.41 },
            { x: 0.15, y: 0.47 }, { x: 0.20, y: 0.41 }, { x: 0.17, y: 0.39 },
            { x: 0.15, y: 0.42 }
        ]
    ];

    // Letras en constelación para "kendra" en pequeño (parte superior derecha)
    const kendraLetters = {
        k: [
            [{ x: 0.0, y: 0.0 }, { x: 0.0, y: 1.0 }],
            [{ x: 0.65, y: 0.25 }, { x: 0.0, y: 0.6 }, { x: 0.7, y: 1.0 }]
        ],
        e: [
            [{ x: 0.05, y: 0.6 }, { x: 0.7, y: 0.6 }, { x: 0.65, y: 0.35 }, { x: 0.15, y: 0.35 }, { x: 0.0, y: 0.65 }, { x: 0.15, y: 0.98 }, { x: 0.68, y: 0.95 }]
        ],
        n: [
            [{ x: 0.0, y: 1.0 }, { x: 0.0, y: 0.38 }, { x: 0.35, y: 0.35 }, { x: 0.65, y: 0.45 }, { x: 0.65, y: 1.0 }]
        ],
        d: [
            [{ x: 0.65, y: 0.0 }, { x: 0.65, y: 1.0 }, { x: 0.15, y: 0.98 }, { x: 0.0, y: 0.68 }, { x: 0.15, y: 0.38 }, { x: 0.65, y: 0.42 }]
        ],
        r: [
            [{ x: 0.0, y: 1.0 }, { x: 0.0, y: 0.38 }, { x: 0.25, y: 0.48 }, { x: 0.55, y: 0.36 }]
        ],
        a: [
            [{ x: 0.62, y: 0.42 }, { x: 0.15, y: 0.38 }, { x: 0.0, y: 0.68 }, { x: 0.15, y: 0.98 }, { x: 0.62, y: 0.92 }, { x: 0.62, y: 0.42 }, { x: 0.66, y: 1.0 }]
        ]
    };

    function drawConstellations(time) {
        skyCtx.save();
        const pulse = 0.38 + Math.sin(time * 0.0015) * 0.12;

        // 1. Constelaciones decorativas
        decorativeConstellations.forEach(group => {
            skyCtx.beginPath();
            skyCtx.strokeStyle = `rgba(255, 255, 255, ${pulse * 0.65})`;
            skyCtx.lineWidth = 0.8;

            group.forEach((pt, idx) => {
                const px = pt.x * width;
                const py = pt.y * height;
                if (idx === 0) skyCtx.moveTo(px, py);
                else skyCtx.lineTo(px, py);
            });
            skyCtx.stroke();

            // Estrellas en los vértices
            group.forEach(pt => {
                drawStarNode(pt.x * width, pt.y * height, 1.8, 0.85);
            });
        });

        // 2. Constelación especial: "kendra" en pequeño
        const isMobile = width < 600;
        const letterW = isMobile ? 13 : 19;
        const letterH = isMobile ? 22 : 30;
        const spacing = isMobile ? 7 : 11;
        const word = ['k', 'e', 'n', 'd', 'r', 'a'];
        const totalWordWidth = word.length * letterW + (word.length - 1) * spacing;

        // Posición en el cielo despejado (arriba a la derecha)
        const startX = isMobile ? width - totalWordWidth - 26 : width * 0.68;
        const startY = isMobile ? height * 0.13 : height * 0.16;

        word.forEach((char, index) => {
            const strokes = kendraLetters[char];
            const offsetX = startX + index * (letterW + spacing);
            // Pequeña inclinación orgánica como constelación real
            const offsetY = startY + Math.sin(index * 0.9) * 4;

            strokes.forEach(stroke => {
                skyCtx.beginPath();
                skyCtx.strokeStyle = `rgba(255, 255, 255, ${pulse + 0.12})`;
                skyCtx.lineWidth = 0.85;

                stroke.forEach((pt, pIdx) => {
                    const sx = offsetX + pt.x * letterW;
                    const sy = offsetY + pt.y * letterH;
                    if (pIdx === 0) skyCtx.moveTo(sx, sy);
                    else skyCtx.lineTo(sx, sy);
                });
                skyCtx.stroke();

                // Estrellas brillantes en cada punto de la letra
                stroke.forEach(pt => {
                    const sx = offsetX + pt.x * letterW;
                    const sy = offsetY + pt.y * letterH;
                    drawStarNode(sx, sy, 1.55, 0.95);
                });
            });
        });

        skyCtx.restore();
    }

    function drawStarNode(x, y, radius, alpha) {
        skyCtx.beginPath();
        skyCtx.arc(x, y, radius, 0, Math.PI * 2);
        skyCtx.fillStyle = `rgba(255, 250, 240, ${alpha})`;
        skyCtx.shadowBlur = 8;
        skyCtx.shadowColor = '#ffffff';
        skyCtx.fill();
        skyCtx.shadowBlur = 0;
    }

    // Estrellas fugaces
    function spawnShootingStar() {
        const startX = Math.random() * width * 0.85 + width * 0.1;
        const startY = Math.random() * height * 0.35;
        const angle = (Math.PI / 5) + (Math.random() * 0.25); // Diagonal hacia abajo-izquierda o derecha
        const dir = Math.random() > 0.3 ? 1 : -1;

        shootingStars.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * (9 + Math.random() * 5) * dir,
            vy: Math.sin(angle) * (9 + Math.random() * 5),
            length: 75 + Math.random() * 65,
            alpha: 1,
            decay: 0.016 + Math.random() * 0.01
        });
    }

    function updateAndDrawSky(time) {
        skyCtx.clearRect(0, 0, width, height);

        // Estrellas de fondo
        stars.forEach(s => {
            s.alpha += s.twinkleSpeed * s.twinkleDir;
            if (s.alpha >= 1 || s.alpha <= 0.15) s.twinkleDir *= -1;

            skyCtx.beginPath();
            skyCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            skyCtx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
            skyCtx.fill();
        });

        // Constelaciones
        drawConstellations(time);

        // Estrellas fugaces
        if (Math.random() < 0.014 && shootingStars.length < 3) {
            spawnShootingStar();
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            st.x += st.vx;
            st.y += st.vy;
            st.alpha -= st.decay;

            if (st.alpha <= 0) {
                shootingStars.splice(i, 1);
                continue;
            }

            const tailX = st.x - st.vx * (st.length / 10);
            const tailY = st.y - st.vy * (st.length / 10);

            const grad = skyCtx.createLinearGradient(st.x, st.y, tailX, tailY);
            grad.addColorStop(0, `rgba(255, 255, 255, ${st.alpha})`);
            grad.addColorStop(0.3, `rgba(255, 230, 190, ${st.alpha * 0.6})`);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

            skyCtx.beginPath();
            skyCtx.strokeStyle = grad;
            skyCtx.lineWidth = 1.8;
            skyCtx.lineCap = 'round';
            skyCtx.moveTo(st.x, st.y);
            skyCtx.lineTo(tailX, tailY);
            skyCtx.stroke();

            // Cabeza brillante
            skyCtx.beginPath();
            skyCtx.arc(st.x, st.y, 1.8, 0, Math.PI * 2);
            skyCtx.fillStyle = `rgba(255, 255, 255, ${st.alpha})`;
            skyCtx.fill();
        }
    }

    // --- 2. PASTO REALISTA Y DETALLADO CON MOVIMIENTO DE VIENTO ---
    let grassBlades = [];

    function initGrass(gWidth, gHeight) {
        grassBlades = [];
        // Densidad adaptada para verse frondoso y nítido en cualquier pantalla
        const bladeCount = Math.floor(gWidth * 1.45);

        const colors = [
            '#040812', '#060c1a', '#081224', '#0b192e', '#0e2138', '#122942'
        ];

        for (let i = 0; i < bladeCount; i++) {
            const x = Math.random() * gWidth;
            // Curva suave de la colina coincidiendo con el SVG
            const normX = x / gWidth;
            const hillOffset = Math.sin(normX * Math.PI) * 18;
            const baseHeight = (gHeight * 0.24) + hillOffset + (Math.random() * (gHeight * 0.26));

            grassBlades.push({
                x: x,
                baseY: gHeight + 4,
                height: baseHeight,
                width: Math.random() * 2.1 + 0.8,
                lean: (Math.random() - 0.5) * 24,
                swaySpeed: 0.0012 + Math.random() * 0.0015,
                swayPhase: Math.random() * Math.PI * 2,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }

        // Ordenar por altura para dar profundidad (los más altos atrás)
        grassBlades.sort((a, b) => b.height - a.height);
    }

    function drawGrass(time) {
        const gWidth = grassCanvas.width / dpr;
        const gHeight = grassCanvas.height / dpr;
        grassCtx.clearRect(0, 0, gWidth, gHeight);

        grassBlades.forEach(blade => {
            const wind = Math.sin(time * blade.swaySpeed + blade.swayPhase) * 6;
            const tipX = blade.x + blade.lean + wind;
            const tipY = blade.baseY - blade.height;
            const cpX = blade.x + (blade.lean + wind) * 0.35;
            const cpY = blade.baseY - blade.height * 0.55;

            grassCtx.beginPath();
            grassCtx.moveTo(blade.x - blade.width / 2, blade.baseY);
            grassCtx.quadraticCurveTo(cpX, cpY, tipX, tipY);
            grassCtx.quadraticCurveTo(cpX + blade.width * 0.4, cpY, blade.x + blade.width / 2, blade.baseY);
            grassCtx.closePath();

            grassCtx.fillStyle = blade.color;
            grassCtx.fill();
        });
    }

    // --- 3. CONTROL DE CRÉDITOS (AUTOMÁTICO + DESLIZAR CON EL DEDO) ---
    function handleAutoScroll() {
        if (!autoScrollActive || userInteracting) return;

        exactScrollTop += scrollSpeed;
        creditsContainer.scrollTop = exactScrollTop;

        // Si llega al final, vuelve a empezar suavemente desde arriba
        const maxScroll = creditsContainer.scrollHeight - creditsContainer.clientHeight;
        if (exactScrollTop >= maxScroll - 2) {
            exactScrollTop = 0;
            creditsContainer.scrollTop = 0;
        }
    }

    // Detectar cuando ella toca la pantalla o usa la rueda para leer a su ritmo
    function pauseAutoScrollOnTouch() {
        userInteracting = true;
        clearTimeout(resumeScrollTimeout);
    }

    function resumeAutoScrollAfterTouch() {
        exactScrollTop = creditsContainer.scrollTop;
        clearTimeout(resumeScrollTimeout);
        // Reanuda el movimiento automático 2.2 segundos después de soltar el dedo
        resumeScrollTimeout = setTimeout(() => {
            exactScrollTop = creditsContainer.scrollTop;
            userInteracting = false;
        }, 2200);
    }

    creditsContainer.addEventListener('touchstart', pauseAutoScrollOnTouch, { passive: true });
    creditsContainer.addEventListener('touchmove', () => {
        exactScrollTop = creditsContainer.scrollTop;
    }, { passive: true });
    creditsContainer.addEventListener('touchend', resumeAutoScrollAfterTouch, { passive: true });

    // Soporte también para ratón / trackpad en computadora o iPad con teclado
    creditsContainer.addEventListener('wheel', () => {
        pauseAutoScrollOnTouch();
        resumeAutoScrollAfterTouch();
    }, { passive: true });

    // --- 4. EVENTOS DE BOTONES Y MÚSICA ---
    startBtn.addEventListener('click', () => {
        if (isStarted) return;
        isStarted = true;

        // Reproducir lady.mp3
        bgMusic.volume = 0.85;
        bgMusic.play().then(() => {
            isMusicPlaying = true;
            musicToggle.textContent = '🎵';
        }).catch(err => {
            console.warn('El navegador bloqueó el audio automático:', err);
            isMusicPlaying = false;
            musicToggle.textContent = '🔇';
        });

        // Ocultar pantalla inicial y mostrar escena + créditos
        introScreen.classList.add('fade-out');
        controls.classList.remove('hidden');
        creditsContainer.classList.remove('hidden');

        exactScrollTop = 0;
        creditsContainer.scrollTop = 0;
        autoScrollActive = true;
    });

    // Botón pausar/reanudar música
    musicToggle.addEventListener('click', () => {
        if (isMusicPlaying) {
            bgMusic.pause();
            isMusicPlaying = false;
            musicToggle.textContent = '🔇';
        } else {
            bgMusic.play();
            isMusicPlaying = true;
            musicToggle.textContent = '🎵';
        }
    });

    // Botón reiniciar lectura desde el inicio
    restartBtn.addEventListener('click', () => {
        exactScrollTop = 0;
        creditsContainer.scrollTo({ top: 0, behavior: 'smooth' });
        userInteracting = false;
    });

    // --- BUCLE PRINCIPAL DE ANIMACIÓN ---
    function animate(time) {
        updateAndDrawSky(time);
        drawGrass(time);
        handleAutoScroll();
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resizeCanvases);
    resizeCanvases();
    requestAnimationFrame(animate);
});