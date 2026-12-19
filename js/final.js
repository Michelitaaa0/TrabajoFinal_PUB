/* =========================================================
   final.js · 3 · LAST ORDERS + 4 · LA BARAJA  (rama Pillar · Pilar)
   - Last orders: ScrollTrigger pone la clase .sonando y el CSS
     hace el resto (@keyframes: la campana se balancea y caen las letras)
   - La baraja: pin + scrub. Las cartas salen boca abajo, se abren
     en abanico y se dan la vuelta. Al final, el precio y el botón.
   ========================================================= */

/* ---------- LA CAMPANA SE PUEDE TOCAR: se balancea otra vez (sin sonido) ---------- */
const campanaBoton = document.querySelector(".campana-boton");
if (campanaBoton) {
    campanaBoton.addEventListener("click", function () {
        const campana = campanaBoton.querySelector(".campana-ilustracion");
        campana.style.animation = "none";
        void campana.offsetWidth; // reinicia la animación
        campana.style.animation = "balancear 0.9s ease-in-out 3";
    });
}

/* ---------- PANTALLA DE CARGA DE LA CAJA FINAL ----------
   Fuera del "if": con movimiento reducido también tiene que desaparecer */
const visorFinal = document.querySelector("#visor-caja-final");
if (visorFinal) {
    const cargaFinal = visorFinal.querySelector(".carga");
    const cargaFinalBarra = visorFinal.querySelector(".carga-barra");

    visorFinal.addEventListener("progress", function (e) {
        cargaFinalBarra.style.width = e.detail.totalProgress * 100 + "%";
    });
    visorFinal.addEventListener("load", function () {
        cargaFinal.classList.add("oculta");
    });
    visorFinal.addEventListener("error", function () {
        cargaFinal.querySelector("p").textContent = "No se ha podido cargar la caja.";
    });
}

if (!movimientoReducido) {
    /* ---------- 1 · LAST ORDERS: ding, ding, ding ---------- */
    ScrollTrigger.create({
        trigger: "#last-orders",
        start: "top 60%",
        end: "bottom top",
        toggleClass: { targets: "#last-orders", className: "sonando" }
        // al volver a entrar, la clase se pone otra vez y la campana vuelve a balancearse
        // (sin sonido)
    });

    /* ---------- 2 · LA BARAJA: del dorso a la fachada (pin + scrub) ---------- */
    const cartas = gsap.utils.toArray(".baraja-abanico .carta-volteable");
    const giros = gsap.utils.toArray(".baraja-abanico .carta-giro");
    const centro = (cartas.length - 1) / 2; // la carta del medio (2 con cinco cartas)

    // Separación del abanico según el ancho de la pantalla
    const separacion = function () {
        return Math.min(window.innerWidth * 0.11, 95);
    };

    // Estado de partida: apiladas y boca abajo
    gsap.set(giros, { rotationY: 0 });

    const baraja = gsap.timeline({
        scrollTrigger: {
            id: "baraja",
            trigger: ".baraja-escena",
            start: "top top",
            end: "+=220%", // 2,2 pantallas de scroll
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true // recalcula el abanico si cambia el tamaño de la ventana
        }
    });

    baraja
        // 1. El mazo sube
        .from(cartas, { y: 120, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" })
        .from(".baraja-texto > :not(.baraja-precio)", { y: 30, autoAlpha: 0, stagger: 0.05, duration: 0.4 }, "<")
        // 2. Se abre en abanico
        .to(cartas, {
            x: function (i) { return (i - centro) * separacion(); },
            y: function (i) { return Math.abs(i - centro) * 14; },
            rotation: function (i) { return (i - centro) * 9; },
            duration: 1,
            ease: "power2.inOut"
        })
        // 3. Se dan la vuelta, una detrás de otra
        .to(giros, { rotationY: 180, stagger: 0.15, duration: 0.6, ease: "power1.inOut" }, "-=0.2")
        // 4. El precio y el botón se destacan
        .from(".baraja-precio", { scale: 0.6, autoAlpha: 0, duration: 0.4, ease: "back.out(2)" })
        .to({}, { duration: 0.3 }); // un respiro antes de soltar el pin

    /* ---------- 3 · LA CAJA SE CIERRA (scrub) ---------- */
    if (visorFinal) {
        const cierre = { t: 0 };

        // En móvil (pantalla estrecha y alta) la caja abierta no cabe con la cámara tan cerca:
        // la tapa se sale por un lado y el modelo se corta. Alejamos la cámara.
        const pantallaEstrecha = window.matchMedia("(max-width: 47.99rem)");
        function encuadrarCajaFinal() {
            visorFinal.cameraOrbit = pantallaEstrecha.matches ? "0deg 42deg 160%" : "0deg 42deg 82%";
        }
        encuadrarCajaFinal();
        pantallaEstrecha.addEventListener("change", encuadrarCajaFinal);

        function moverCajaFinal() {
            if (!visorFinal.loaded) return;
            visorFinal.currentTime = gsap.utils.clamp(0.001, 0.999, cierre.t) * (visorFinal.duration || 1);
        }

        visorFinal.addEventListener("load", function () {
            setTimeout(function () {
                visorFinal.play();
                setTimeout(function () {
                    visorFinal.pause();
                    moverCajaFinal();
                }, 120);
            }, 0);
        });

        gsap.to(cierre, {
            t: 1,
            ease: "none",
            onUpdate: moverCajaFinal,
            scrollTrigger: { trigger: "#final", start: "top 70%", end: "center center", scrub: 1 }
        });
        gsap.from(".final-texto > *", {
            y: 30, autoAlpha: 0, stagger: 0.1, duration: 0.6,
            scrollTrigger: { trigger: ".final-textos", start: "top 85%", toggleActions: "play none none reverse" }
        });
    }

    /* ---------- 4 · LOS ENLACES "ENCARGAR" ----------
       #encargar está dentro de la sección fijada: con un salto normal caeríamos
       a mitad de la animación (cartas a medio girar). Vamos al FINAL del pin. */
    document.querySelectorAll('a[href="#encargar"]').forEach(function (enlace) {
        enlace.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation(); // que Lenis no haga su salto normal
            irA(ScrollTrigger.getById("baraja").end);
        });
    });
}
