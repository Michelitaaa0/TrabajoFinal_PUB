/* =========================================================
   main.js · lo común (rama main · las tres)
   Lenis + ScrollTrigger con un solo reloj, menú móvil y
   movimiento reducido. Cada sección tiene su propio archivo:
   inicio.js (Diego), noche.js (Michela) y final.js (Pilar).
   ========================================================= */

gsap.registerPlugin(ScrollTrigger);

// ¿El sistema pide menos movimiento? Lo usan también los otros archivos.
const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Con animaciones, <html class="anim">: el CSS esconde lo que va a entrar
// (así, sin JS o con movimiento reducido, todo se ve en su sitio).
if (!movimientoReducido) {
    document.documentElement.classList.add("anim");
}

/* ---------- 1 · LENIS sincronizado con ScrollTrigger ---------- */
let lenis = null;

if (!movimientoReducido) {
    lenis = new Lenis({
        anchors: { offset: -64 }, // enlaces #seccion suaves, con hueco para la cabecera
        gestureOrientation: "both" // deslizar de lado en el trackpad también avanza (el álbum)
    });
    lenis.on("scroll", ScrollTrigger.update); // Lenis avisa a ScrollTrigger

    // Un solo reloj: el de GSAP mueve Lenis (sin autoRaf)
    gsap.ticker.add(function (tiempo) {
        lenis.raf(tiempo * 1000);
    });
    gsap.ticker.lagSmoothing(0);
}

// Ir a una sección (selector, "#noche") o a una posición en px desde JS,
// con Lenis si está; si no, con el scroll normal
function irA(destino) {
    if (lenis) {
        lenis.scrollTo(destino, { offset: typeof destino === "number" ? 0 : -64, duration: 2.2 });
    } else if (typeof destino === "number") {
        window.scrollTo(0, destino);
    } else {
        document.querySelector(destino).scrollIntoView();
    }
}

/* ---------- 2 · MENÚ MÓVIL ---------- */
const botonMenu = document.querySelector("#boton-menu");
const menu = document.querySelector("#menu");

function cerrarMenu() {
    menu.classList.remove("abierto");
    botonMenu.setAttribute("aria-expanded", "false");
    botonMenu.querySelector(".sr-only").textContent = "Abrir el menú";
}

botonMenu.addEventListener("click", function () {
    const abierto = menu.classList.toggle("abierto");
    botonMenu.setAttribute("aria-expanded", abierto ? "true" : "false");
    botonMenu.querySelector(".sr-only").textContent = abierto ? "Cerrar el menú" : "Abrir el menú";
});

// Al pulsar un enlace o la tecla Escape, el menú se cierra
menu.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", cerrarMenu);
});
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") cerrarMenu();
});

/* ---------- 3 · AL TERMINAR DE CARGAR ----------
   Las tipografías y el modelo cambian alturas: recalculamos los ScrollTrigger. */
window.addEventListener("load", function () {
    ScrollTrigger.refresh();
});
