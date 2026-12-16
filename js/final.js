
if (!movimientoReducido) {
    ScrollTrigger.create({
        trigger: "#last-orders",
        start: "top 60%",
        end: "bottom top",
        toggleClass: { targets: "#last-orders", className: "sonando" }
       
    });

    
    const cartas = gsap.utils.toArray(".baraja-abanico .carta-volteable");
    const giros = gsap.utils.toArray(".baraja-abanico .carta-giro");
    const centro = (cartas.length - 1) / 2;

    
    const separacion = function () {
        return Math.min(window.innerWidth * 0.11, 95);
    };

    
    gsap.set(giros, { rotationY: 0 });

    const baraja = gsap.timeline({
        scrollTrigger: {
            id: "baraja",
            trigger: ".baraja-escena",
            start: "top top",
            end: "+=220%", 
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true 
        }
    });

    baraja
        .from(cartas, { y: 120, autoAlpha: 0, stagger: 0.04, duration: 0.5, ease: "power2.out" })
        .from(".baraja-texto > :not(.baraja-precio)", { y: 30, autoAlpha: 0, stagger: 0.05, duration: 0.4 }, "<")
        .to(cartas, {
            x: function (i) { return (i - centro) * separacion(); },
            y: function (i) { return Math.abs(i - centro) * 14; },
            rotation: function (i) { return (i - centro) * 9; },
            duration: 1,
            ease: "power2.inOut"
        })
        .to(giros, { rotationY: 180, stagger: 0.15, duration: 0.6, ease: "power1.inOut" }, "-=0.2")
        .from(".baraja-precio", { scale: 0.6, autoAlpha: 0, duration: 0.4, ease: "back.out(2)" })
        .to({}, { duration: 0.3 }); 
    document.querySelectorAll('a[href="#encargar"]').forEach(function (enlace) {
        enlace.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation(); // que Lenis no haga su salto normal
            irA(ScrollTrigger.getById("baraja").end);
        });
    });
}
