/* =========================================================
   noche.js · 2 · LA NOCHE  (rama seccion-noche · Michela)
   - Pin + scrub: el cielo se queda fijo y pasa del atardecer a la medianoche
   - toggleActions: cada carta entra girando al llegar a su pub
   - La hora, el contador de pintas (de 1 a 13) y la ruta con la parada actual
   - "Su historia": cada pub abre una ventana (<dialog>) con su historia
   ========================================================= */

const paradas = gsap.utils.toArray(".parada");
const pintas = gsap.utils.toArray(".pinta");
const marcadorHora = document.querySelector(".marcador-hora");

/* ---------- 1 · LA HORA Y LAS PINTAS ----------
   Va también sin animaciones: es información, no decoración. */
const rutaParadas = document.querySelectorAll(".ruta-parada");

function marcarParada(numero) {
    pintas.forEach(function (pinta, i) {
        pinta.classList.toggle("llena", i < numero);
    });
    // La ruta: las de antes, hechas; la de ahora, marcada
    rutaParadas.forEach(function (item, i) {
        item.classList.toggle("hecha", i < numero - 1);
        item.classList.toggle("actual", i === numero - 1);
        const enlace = item.querySelector("a");
        if (i === numero - 1) enlace.setAttribute("aria-current", "step");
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

/* ---------- 2 · LA HISTORIA DE CADA PUB (JS nativo + <dialog>) ----------
   Cada parada guarda su historia en un <template>. Al pulsar "Su historia",
   la copiamos dentro del <dialog> y lo abrimos. Escape lo cierra solo. */
const historia = document.querySelector("#historia");
const historiaCuerpo = historia.querySelector(".historia-cuerpo");
let botonQueAbrio = null;

document.querySelectorAll(".abrir-historia").forEach(function (boton) {
    boton.addEventListener("click", function () {
        const plantilla = boton.parentElement.querySelector(".historia-contenido");
        historiaCuerpo.replaceChildren(plantilla.content.cloneNode(true));

        // El título de la ventana, para los lectores de pantalla
        historiaCuerpo.querySelector(".historia-titulo").id = "historia-titulo";
        historia.setAttribute("aria-labelledby", "historia-titulo");

        botonQueAbrio = boton;
        historia.showModal();
        if (lenis) lenis.stop(); // la página de detrás no se mueve
    });
});

historia.querySelector(".historia-cerrar").addEventListener("click", function () {
    historia.close();
});
// Clic fuera de la ventana (en el fondo oscuro): también cierra
historia.addEventListener("click", function (e) {
    if (e.target === historia) historia.close();
});
historia.addEventListener("close", function () {
    if (lenis) lenis.start();
    if (botonQueAbrio) botonQueAbrio.focus(); // volvemos al botón que la abrió
});

if (!movimientoReducido) {
    /* ---------- 3 · EL CIELO (pin + scrub) ---------- */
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
        .fromTo(".cielo-luna", { opacity: 0, yPercent: 60 }, { opacity: 1, yPercent: 0, duration: 0.4 }, 0.55)
        .to({}, { duration: 0.05 }); // un respiro al final

    // El reloj: el punto va de 18:00 a 00:00 mientras dura la noche
    gsap.to(".reloj-punto", {
        left: "100%",
        ease: "none",
        scrollTrigger: { trigger: "#noche", start: "top top", end: "bottom bottom", scrub: true }
    });

    /* ---------- 4 · CADA CARTA ENTRA AL LLEGAR A SU PUB (toggleActions) ---------- */
    paradas.forEach(function (parada, i) {
        const carta = parada.querySelector(".carta-volteable");
        const giro = parada.querySelector(".carta-giro");
        const texto = parada.querySelector(".parada-texto");
        const lado = i % 2 ? 1 : -1; // una entra por la izquierda, la siguiente por la derecha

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
