/* =========================================================
   noche.js · 2 · LA NOCHE  (rama Michela · Michela)
   - Pin + scrub: el cielo se queda fijo y pasa del atardecer a la medianoche
   - toggleActions: cada carta entra girando al llegar a su pub
   - La hora, el contador de pintas (de 1 a 13) y la ruta con la parada actual
   ========================================================= */

const paradas = gsap.utils.toArray(".parada");
const pintas = gsap.utils.toArray(".pinta");
const marcadorHora = document.querySelector(".marcador-hora");

/* ---------- 1 · LA HORA Y LAS PINTAS ----------
   Va también sin animaciones: es información, no decoración. */
const rutaParadas = document.querySelectorAll(".ruta-parada");
const rutaActual = document.querySelector(".ruta-actual");

/* La ruta se abre y se cierra con su botón */
const rutaBoton = document.querySelector(".ruta-boton");
const rutaLista = document.querySelector("#ruta-lista");

rutaBoton.addEventListener("click", function () {
    const abierta = rutaBoton.getAttribute("aria-expanded") === "true";
    rutaBoton.setAttribute("aria-expanded", abierta ? "false" : "true");
    rutaLista.hidden = abierta;
});
// Al pulsar una parada de la lista, la ruta se cierra
rutaLista.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", function () {
        rutaBoton.setAttribute("aria-expanded", "false");
        rutaLista.hidden = true;
    });
});

function marcarParada(numero) {
    pintas.forEach(function (pinta, i) {
        pinta.classList.toggle("llena", i < numero);
    });
    // La ruta: las de antes, hechas; la de ahora, marcada
    rutaParadas.forEach(function (item, i) {
        item.classList.toggle("hecha", i < numero - 1);
        item.classList.toggle("actual", i === numero - 1);
        const enlace = item.querySelector("a");
        if (i === numero - 1) {
            enlace.setAttribute("aria-current", "step");
            rutaActual.textContent = item.querySelector(".ruta-nombre").textContent; // cerrada, enseña dónde estás
        }
        else enlace.removeAttribute("aria-current");
    });
    marcadorHora.textContent = numero > 0 ? paradas[numero - 1].dataset.hora : "18:30";
}

paradas.forEach(function (parada, i) {
    ScrollTrigger.create({
        trigger: parada,
        start: "top 55%",
        onEnter: function () { marcarParada(i + 1); },      // bajando: llenamos una pinta más
        onLeaveBack: function () { marcarParada(i); }        // subiendo: la vaciamos
    });
});

if (!movimientoReducido) {
    /* ---------- 2 · EL CIELO (pin + scrub) ---------- */
    const cielo = gsap.timeline({
        scrollTrigger: {
            trigger: "#noche",
            start: "top top",
            end: "bottom bottom",
            pin: ".cielo",      // fijamos el cielo, no la sección entera
            pinSpacing: false,  // las paradas pasan por encima, no hace falta hueco
            scrub: 1
        },
        defaults: { ease: "none" }
    });

    cielo
        .to(".cielo-anochecer", { opacity: 1, duration: 0.4 }, 0.1)
        .to(".cielo-medianoche", { opacity: 1, duration: 0.45 }, 0.5)
        .to(".cielo-estrellas", { opacity: 1, duration: 0.3 }, 0.55)
        // Londres pasa de tinta a tiza para que se vea sobre el cielo oscuro
        .to(".ciudad-noche", { opacity: 1, duration: 0.35 }, 0.45)
        .to(".ciudad-tinta", { opacity: 0, duration: 0.35 }, 0.45)
        .fromTo(".cielo-luna", { opacity: 0, yPercent: 60 }, { opacity: 1, yPercent: 0, duration: 0.4 }, 0.55)
        .to({}, { duration: 0.05 }); // un respiro al final

    // El reloj: el punto va de 18:00 a 00:00 mientras dura la noche
    gsap.to(".reloj-punto", {
        left: "100%",
        ease: "none",
        scrollTrigger: { trigger: "#noche", start: "top top", end: "bottom bottom", scrub: true }
    });

    /* ---------- 3 · CADA CARTA ENTRA AL LLEGAR A SU PUB (toggleActions) ---------- */
    paradas.forEach(function (parada, i) {
        const carta = parada.querySelector(".carta-volteable");
        const giro = parada.querySelector(".carta-giro");
        const texto = parada.querySelector(".parada-texto");
        const lado = i % 2 ? 1 : -1; // una carta a la izquierda y la siguiente a la derecha: entra por su lado

        gsap.timeline({
            scrollTrigger: {
                trigger: parada,
                start: "top 70%",
                toggleActions: "play none none reverse"
            }
        })
            // llega boca abajo...
            .from(carta, { x: 120 * lado, y: 80, rotation: 25 * lado, autoAlpha: 0, duration: 0.8, ease: "power3.out" })
            // ...y se da la vuelta para enseñar su pub
            .fromTo(giro, { rotationY: 0 }, { rotationY: 180, duration: 0.7, ease: "back.out(1.4)" }, "-=0.2")
            // ...y le cae el matasellos encima
            .from(parada.querySelector(".sello"), { scale: 1.8, autoAlpha: 0, duration: 0.35, ease: "back.out(2)" }, "-=0.1")
            .from(texto, { y: 40, autoAlpha: 0, duration: 0.7, ease: "power3.out" }, "-=0.5");
    });
}

/* ---------- LAS POSTALES: TODAS DEL MISMO TAMAÑO ----------
   En CSS miden lo mismo que la carta. Si en una pantalla pequeña el texto de alguna
   no cabe, medimos la más alta y las demás crecen hasta ella. */
const paradasLista = document.querySelector(".paradas");
const dorsos = document.querySelectorAll(".postal-dorso");

function igualarPostales() {
    paradasLista.style.removeProperty("--alto-postal");
    let alta = 0;
    dorsos.forEach(function (dorso) {
        alta = Math.max(alta, dorso.offsetHeight);
    });
    paradasLista.style.setProperty("--alto-postal", alta + "px");
    ScrollTrigger.refresh(); // las paradas cambian de alto: recalculamos dónde empieza cada animación
}

document.fonts.ready.then(igualarPostales); // cuando ya está la letra de la postal
window.addEventListener("resize", function () {
    clearTimeout(igualarPostales.espera);
    igualarPostales.espera = setTimeout(igualarPostales, 200);
});
