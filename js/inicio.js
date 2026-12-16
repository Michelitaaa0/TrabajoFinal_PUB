/* =========================================================
   inicio.js · 1 · LA CAJA  (rama seccion-inicio · Diego)
   - Pantalla de carga del modelo 3D
   - Intro con timeline al cargar
   - La campanilla: suena y baja hasta el primer pub
   - Scroll (scrub): la caja se abre, la tapa queda debajo
     y las cartas salen en abanico hasta el primer plano
   ========================================================= */

const visorCaja = document.querySelector("#visor-caja");

/* ---------- 1 · PANTALLA DE CARGA PROPIA ---------- */
const carga = visorCaja.querySelector(".carga");
const cargaBarra = visorCaja.querySelector(".carga-barra");

visorCaja.addEventListener("progress", function (e) {
    cargaBarra.style.width = e.detail.totalProgress * 100 + "%";
});
visorCaja.addEventListener("load", function () {
    carga.classList.add("oculta");
});

/* ---------- 2 · LA CAMPANILLA ---------- */
const campanilla = document.querySelector("#campanilla");

// Un "ding" de campana hecho con el navegador (Web Audio), sin archivos de sonido
function sonarCampanilla() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.35, 0.7].forEach(function (retraso) {
        [1320, 2640, 3960].forEach(function (frecuencia, i) {
            const osc = ctx.createOscillator();
            const vol = ctx.createGain();
            const t = ctx.currentTime + retraso;
            osc.frequency.value = frecuencia;
            vol.gain.setValueAtTime(0.12 / (i + 1), t);
            vol.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
            osc.connect(vol).connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 1.3);
        });
    });
}

// "if": si el botón no está en el HTML, el resto de la sección sigue funcionando
if (campanilla) {
    campanilla.addEventListener("click", function () {
        sonarCampanilla();
        campanilla.classList.remove("sonando");
        void campanilla.offsetWidth; // reinicia la animación CSS si se pulsa otra vez
        campanilla.classList.add("sonando");
        irA("#noche"); // función de main.js
    });
}

/* ---------- 3 · LA CAJA SE GIRA ARRASTRANDO ---------- */
if (!movimientoReducido) {
    /* ---------- 4 · INTRO (timeline al cargar) ---------- */
    const intro = gsap.timeline({ defaults: { duration: 0.9, ease: "power3.out" } });

    intro
        .from(".cabecera", { yPercent: -100 })
        .from(".inicio-antetitulo", { autoAlpha: 0, y: 20 }, "-=0.5")
        .from(".linea-texto", { yPercent: 110, stagger: 0.15 }, "<0.1")
        .from(".inicio-subtitulo", { autoAlpha: 0, y: 20 }, "-=0.5")
        .from("#campanilla, #campanilla + p", { autoAlpha: 0, y: 20, stagger: 0.1 }, "-=0.5")
        // opacity y no autoAlpha: con visibility: hidden, model-viewer deja de pintar el modelo
        .from(".inicio-modelo", { opacity: 0, scale: 0.85, duration: 1.2 }, 0.3)
        .from(".decoracion > *", { autoAlpha: 0, scale: 0.6, stagger: 0.08, ease: "back.out(1.7)" }, 0.6);

    /* ---------- 5 · LA CAJA SE ABRE (sticky + scrub) ----------
       GSAP anima estos números y moverCaja() se los pasa a model-viewer */
    const caja = { abrir: 0, giro: -20, altura: 60, distancia: 136, centro: 0 }; // igual que camera-orbit en el HTML

    function moverCaja() {
        if (!visorCaja.loaded) return;
        visorCaja.cameraOrbit = caja.giro + "deg " + caja.altura + "deg " + caja.distancia + "%";
        visorCaja.cameraTarget = caja.centro + "m auto auto";
        // animación "abrir" del .glb: 0 = cerrada, 1 = abierta
        visorCaja.currentTime = gsap.utils.clamp(0.001, 0.999, caja.abrir) * (visorCaja.duration || 1);
    }

    // al cargar, se prepara la animación para moverla con el scroll
    visorCaja.addEventListener("load", function () {
        setTimeout(function () {
            visorCaja.play();
            setTimeout(function () {
                visorCaja.pause();
                moverCaja();
            }, 120);
        }, 0);
    });

    // las cartas siguen al centro de la caja
    const puntoCaja = visorCaja.querySelector(".punto-caja");
    const modelo = document.querySelector(".inicio-modelo");
    visorCaja.addEventListener("camera-change", function () {
        const p = puntoCaja.getBoundingClientRect();
        const m = modelo.getBoundingClientRect();
        const carta = document.querySelector(".carta-sale");
        const limite = Math.max(0, m.width / 2 - 2 * hueco() - carta.offsetWidth * 0.7);
        const x = p.left - (m.left + m.width / 2);
        gsap.set(".cartas-salen", { x: gsap.utils.clamp(-limite, limite, x) });
    });

    // sin pin: la escena se queda fija con sticky (inicio.css)
    const abrirCaja = gsap.timeline({
        scrollTrigger: {
            trigger: "#inicio",
            start: "top top",
            end: "bottom bottom", // el #inicio mide 3 pantallas: 2 de recorrido
            scrub: 1,
            invalidateOnRefresh: true // recalcula las posiciones de las cartas si cambia la ventana
        }
    });

    // Las cartas que salen: cuánto suben y cuánto se separan, según la pantalla
    const cartasSalen = gsap.utils.toArray(".carta-sale");
    gsap.set(cartasSalen, { autoAlpha: 0 }); // escondidas hasta que se abre la caja
    const medio = (cartasSalen.length - 1) / 2;
    const subida = function () {
        return -document.querySelector(".inicio-modelo").offsetHeight * 0.3;
    };
    const hueco = function () {
        return Math.min(window.innerWidth * 0.11, 95);
    };

    // la caja baja al centro de la pantalla cuando se va el texto
    const centrarModelo = function () {
        const escena = document.querySelector(".inicio-escena");
        return escena.clientHeight / 2 - (modelo.offsetTop + modelo.offsetHeight / 2);
    };
    // tamaño de las cartas en primer plano (menos en móvil)
    const grande = function () {
        return window.innerWidth < 768 ? 1.35 : 1.9;
    };
    const huecoGrande = function () {
        return Math.min(window.innerWidth * 0.15, 190);
    };

    const alejarCamara = function () {
        return window.innerWidth < 768 ? 200 : 125;
    };

    abrirCaja
        // 1. Se va el título y la tapa se abre (la cámara mira un poco más desde arriba)
        .to(".inicio-texto", { autoAlpha: 0, y: 30, duration: 0.2 }, 0)
        .to(".decoracion", { autoAlpha: 0.3, duration: 0.3 }, 0)
        .to(caja, { abrir: 1, giro: 0, altura: 42, distancia: alejarCamara, ease: "none", duration: 0.5, onUpdate: moverCaja }, 0)
        .to(".inicio-modelo", { y: centrarModelo, duration: 0.5, ease: "power1.inOut" }, 0)
        // 2. Las cartas salen de dentro, una detrás de otra...
        .fromTo(cartasSalen,
            { y: 30, scale: 0.4, autoAlpha: 0 },
            { y: subida, scale: 1, autoAlpha: 1, stagger: 0.05, duration: 0.3, ease: "power2.out" },
            0.45)
        // 3. ...y se abren en abanico
        .to(cartasSalen, {
            x: function (i) { return (i - medio) * hueco(); },
            y: function (i) { return subida() + Math.abs(i - medio) * 12; },
            rotation: function (i) { return (i - medio) * 10; },
            duration: 0.35,
            ease: "power2.inOut"
        })
        // 4. Las cartas vienen a primer plano, delante de la caja
        .to(cartasSalen, {
            x: function (i) { return (i - medio) * huecoGrande(); },
            y: function (i) { return Math.abs(i - medio) * 22; },
            rotation: function (i) { return (i - medio) * 7; },
            scale: grande,
            duration: 0.4,
            ease: "power2.inOut"
        })
        // 5. Y debajo, el texto del mazo
        .to(".inicio-mazo", { autoAlpha: 1, duration: 0.25 }, "-=0.2");
}
