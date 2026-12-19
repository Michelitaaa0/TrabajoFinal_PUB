/* =========================================================
   album.js · 5 · EL ÁLBUM: los pubs de antes (Diego)
   Scroll horizontal, con el mismo esquema que el ejemplo de clase:
   - Ordenador: la sección se queda fija (pin) y, al bajar, la fila de
     fotos avanza hacia la izquierda (scrub) y se para en cada foto (snap).
     Cada foto entra con containerAnimation.
   - Móvil: carrusel que se desliza con el dedo (scroll-snap en album.css).
   - Movimiento reducido: nada de GSAP; la fila se desliza a mano.
   ========================================================= */

const albumSeccion = document.querySelector("#album");
const albumEscena = document.querySelector(".album-escena");
const albumCarril = document.querySelector(".album-carril");
const albumPista = document.querySelector(".album-pista");
const albumFotos = gsap.utils.toArray(".album-foto");
const albumTotal = albumFotos.length;
const albumContador = document.querySelector("#album-contador");
const albumRayas = document.querySelector(".album-rayas");

// Una rayita por foto (así, si se añade una foto, el contador se ajusta solo)
document.querySelector("#album-total").textContent = String(albumTotal).padStart(2, "0");
albumFotos.forEach(function () {
    albumRayas.appendChild(document.createElement("li"));
});
const rayas = gsap.utils.toArray(".album-rayas li");

let fotoActual = -1;
function marcarFoto(i) {
    if (i === fotoActual) return;
    fotoActual = i;
    albumContador.textContent = String(i + 1).padStart(2, "0");
    rayas.forEach(function (raya, k) {
        raya.classList.toggle("hecha", k <= i);
    });
}
marcarFoto(0);

// Entrada de una foto: baja girada y se "pega" en el álbum
function posarFoto(foto) {
    return gsap.timeline().fromTo(foto.querySelector("figure"),
        { y: 60, rotation: 8, autoAlpha: 0 },
        { y: 0, rotation: 0, autoAlpha: 1, duration: 0.8, ease: "back.out(1.4)" });
}

const albumMM = gsap.matchMedia();

/* ---------- ORDENADOR: pin + scrub + snap ---------- */
albumMM.add("(prefers-reduced-motion: no-preference) and (min-width: 48rem)", function () {
    // Cuánto se mueve la fila para dejar cada foto en el centro de la pantalla
    const centrar = function (foto) {
        const caja = foto.getBoundingClientRect();
        const inicio = albumPista.getBoundingClientRect().left;
        return caja.left - inicio + caja.width / 2 - window.innerWidth / 2;
    };
    // Recorrido total: hasta que el último panel (el cierre) queda a la vista
    const recorrido = function () {
        return albumPista.scrollWidth - window.innerWidth;
    };

    // Un tween lineal (ease "none"): así puede hacer de "scroll" para las fotos
    const horizontal = gsap.to(albumPista, {
        x: function () { return -recorrido(); },
        ease: "none",
        scrollTrigger: {
            id: "album",
            trigger: albumEscena,
            start: "top top",
            end: function () { return "+=" + recorrido(); }, // tanto scroll como camino en horizontal
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true, // recalcula si cambia el tamaño de la ventana
            anticipatePin: 1,
            snap: {
                // se para con cada foto en el centro (y al principio y al final)
                snapTo: function (valor) {
                    const total = recorrido();
                    const paradas = [0].concat(albumFotos.map(function (foto) {
                        return gsap.utils.clamp(0, 1, centrar(foto) / total);
                    }), [1]);
                    return gsap.utils.snap(paradas, valor);
                },
                duration: { min: 0.2, max: 0.6 },
                delay: 0.05,
                ease: "power1.inOut"
            },
            onUpdate: function (self) {
                // ¿qué foto está más cerca del centro?
                const x = self.progress * recorrido();
                let cerca = 0;
                albumFotos.forEach(function (foto, i) {
                    if (Math.abs(centrar(foto) - x) < Math.abs(centrar(albumFotos[cerca]) - x)) cerca = i;
                });
                marcarFoto(cerca);
            }
        }
    });

    // Cada foto entra al llegar (containerAnimation: el movimiento horizontal hace de scroll)
    albumFotos.forEach(function (foto) {
        ScrollTrigger.create({
            trigger: foto,
            containerAnimation: horizontal,
            start: "left 90%",
            animation: posarFoto(foto).pause(),
            toggleActions: "play none none reverse"
        });
    });

    // El título entra al llegar a la sección (toggleActions)
    gsap.from(".album-intro > *", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: albumSeccion, start: "top 70%", toggleActions: "play none none reverse" }
    });
});

/* ---------- MÓVIL: carrusel con el dedo, sin pin ---------- */
albumMM.add("(prefers-reduced-motion: no-preference) and (max-width: 47.99rem)", function () {
    albumCarril.setAttribute("data-lenis-prevent", ""); // que Lenis no se coma el gesto horizontal
    const entradas = albumFotos.map(function (foto) { return posarFoto(foto).pause(); });

    function alDeslizar() {
        const centro = albumCarril.scrollLeft + albumCarril.clientWidth / 2;
        albumFotos.forEach(function (foto, i) {
            // la foto se posa la primera vez que asoma
            if (foto.offsetLeft < albumCarril.scrollLeft + albumCarril.clientWidth * 0.9) entradas[i].play();
            if (foto.offsetLeft <= centro && centro < foto.offsetLeft + foto.offsetWidth + 40) marcarFoto(i);
        });
    }
    albumCarril.addEventListener("scroll", alDeslizar, { passive: true });
    ScrollTrigger.create({ trigger: albumSeccion, start: "top 65%", once: true, onEnter: alDeslizar });

    return function () {
        albumCarril.removeEventListener("scroll", alDeslizar);
        albumCarril.removeAttribute("data-lenis-prevent");
        albumCarril.scrollLeft = 0;
        entradas.forEach(function (tl) { tl.revert(); });
    };
});

// El álbum está ENTRE la baraja y el final, pero su JS va después de final.js:
// ordenamos los ScrollTrigger por su sitio en la página para que el final
// cuente con el hueco que deja el pin del álbum.
ScrollTrigger.sort();
ScrollTrigger.refresh();
