/* =========================================================
   fuentes.js · PROBADOR DE TIPOGRAFÍAS (TEMPORAL)
   Abre la web con ?fuentes al final de la URL (index.html?fuentes)
   y aparece un panel para cambiar las tres tipografías en directo.
   Cuando elijáis, cambiad el @theme del index.html y BORRAD este
   archivo y su <script>.
   ========================================================= */

if (new URLSearchParams(location.search).has("fuentes")) {
    const opciones = {
        "--font-display": {
            nombre: "Títulos",
            lista: ["IM Fell English", "IM Fell English SC", "Cormorant Garamond", "IM Fell DW Pica", "Sorts Mill Goudy",
                    "Old Standard TT", "Playfair Display", "Bodoni Moda", "Libre Caslon Display", "Cinzel", "Fraunces", "Limelight"]
        },
        "--font-body": {
            nombre: "Texto",
            lista: ["Work Sans", "DM Sans", "Karla", "Libre Franklin", "Lora", "Source Serif 4", "EB Garamond", "Crimson Pro"]
        },
        "--font-caligrafia": {
            nombre: "Caligrafía",
            lista: ["Locked Whisper Script", "Locked Whisper Serif", "Pinyon Script", "Italianno", "Great Vibes", "Petit Formal Script", "Mrs Saint Delafield",
                    "Monsieur La Doulaise", "Herr Von Muellerhoff", "Tangerine", "UnifrakturMaguntia"]
        },
        "--font-mano": {
            nombre: "Notas a mano",
            lista: ["Caveat", "Locked Whisper Serif", "Locked Whisper Script", "Kalam", "Gochi Hand", "Reenie Beanie", "Homemade Apple", "Nanum Pen Script", "Shadows Into Light"]
        }
    };

    // Estas ya están en la carpeta fonts/ (no se piden a Google)
    const locales = ["IM Fell English", "IM Fell English SC", "Locked Whisper Script", "Locked Whisper Serif"];

    // 1. Cargar todas las fuentes de Google de golpe (solo en modo prueba)
    const familias = [...new Set(Object.values(opciones).flatMap(function (o) { return o.lista; }))]
        .filter(function (f) { return !locales.includes(f); })
        .map(function (f) { return "family=" + f.replace(/ /g, "+"); })
        .join("&");
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?" + familias + "&display=swap";
    document.head.append(link);

    // 2. El panel
    const panel = document.createElement("form");
    panel.className = "probador-fuentes";
    panel.setAttribute("aria-label", "Probador de tipografías");

    Object.entries(opciones).forEach(function ([variable, o]) {
        const etiqueta = document.createElement("label");
        etiqueta.textContent = o.nombre;
        const select = document.createElement("select");
        o.lista.forEach(function (f) {
            const opcion = new Option(f, f);
            opcion.style.fontFamily = '"' + f + '"';
            select.append(opcion);
        });
        select.addEventListener("change", function () {
            const reserva = { "--font-display": "serif", "--font-body": "sans-serif", "--font-caligrafia": "cursive", "--font-mano": "cursive" }[variable];
            document.documentElement.style.setProperty(variable, '"' + select.value + '", ' + reserva);
            actualizarCodigo();
            ScrollTrigger.refresh(); // las alturas cambian con la fuente
        });
        etiqueta.append(select);
        panel.append(etiqueta);
    });

    // 3. Lo que hay que copiar al @theme
    const codigo = document.createElement("output");
    panel.append(codigo);
    function actualizarCodigo() {
        codigo.textContent = [...panel.querySelectorAll("select")].map(function (s, i) {
            return Object.keys(opciones)[i] + ': "' + s.value + '";';
        }).join("\n");
    }
    actualizarCodigo();

    // Estilos del panel (inline a propósito: es temporal y se borra entero)
    const estilo = document.createElement("style");
    estilo.textContent = `
        .probador-fuentes { position: fixed; left: 1rem; bottom: 1rem; z-index: 999; display: grid; gap: .5rem;
            padding: 1rem; border-radius: .75rem; background: #fff; color: #2A1A14; font: 13px/1.3 system-ui, sans-serif;
            box-shadow: 0 1rem 2.5rem rgb(0 0 0 / .35); width: 15rem; }
        .probador-fuentes label { display: grid; gap: .2rem; font-weight: 600; }
        .probador-fuentes select { font: inherit; font-weight: 400; padding: .3rem; border: 1px solid #ccc; border-radius: .4rem; }
        .probador-fuentes output { white-space: pre; font: 11px/1.4 ui-monospace, monospace; background: #f4ecdc; padding: .5rem; border-radius: .4rem; }
    `;
    document.head.append(estilo);
    document.body.append(panel);
}
