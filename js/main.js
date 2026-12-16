

gsap.registerPlugin(ScrollTrigger);


const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


if (!movimientoReducido) {
    document.documentElement.classList.add("anim");
}


let lenis = null;

if (!movimientoReducido) {
    lenis = new Lenis({
        anchors: { offset: -64 }
    });
    lenis.on("scroll", ScrollTrigger.update); 

    
    gsap.ticker.add(function (tiempo) {
        lenis.raf(tiempo * 1000);
    });
    gsap.ticker.lagSmoothing(0);
}


function irA(destino) {
    if (lenis) {
        lenis.scrollTo(destino, { offset: typeof destino === "number" ? 0 : -64, duration: 2.2 });
    } else if (typeof destino === "number") {
        window.scrollTo(0, destino);
    } else {
        document.querySelector(destino).scrollIntoView();
    }
}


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


menu.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", cerrarMenu);
});
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") cerrarMenu();
});


window.addEventListener("load", function () {
    ScrollTrigger.refresh();
});
