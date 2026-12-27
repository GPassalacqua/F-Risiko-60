// =========================================================================
// FORTEZZE STRATEGICHE E PORTI NAVALI (fortezze_porti.js)
// =========================================================================

const ELENCO_FORTEZZE = ["OC3", "SA4", "EU5", "AF5", "NA7", "AS11"];

const ROTTE_PORTI = {
    "NA9":  ["EU7", "SA2"],
    "EU7":  ["NA9", "AF1"],
    "AF1":  ["EU7", "SA2"],
    "SA2":  ["NA9", "AF1"],
    "AS14": ["OC1"],
    "OC1":  ["AS14"]
};

// 1. Inizializza Fortezze, Porti e aggiunge le rotte navali ai confini dei territori
window.inizializzaFortezzeEPorti = function() {
    if (typeof territori === "undefined") return;

    ELENCO_FORTEZZE.forEach(function(cod) {
        if (territori[cod]) {
            territori[cod].isFortezza = true;
        }
    });

    Object.keys(ROTTE_PORTI).forEach(function(porto) {
        if (territori[porto]) {
            territori[porto].isPorto = true;
            ROTTE_PORTI[porto].forEach(function(destinazione) {
                if (territori[destinazione] && !territori[porto].confini.includes(destinazione)) {
                    territori[porto].confini.push(destinazione);
                }
            });
        }
    });
};

// 2. Aggiorna l'aspetto grafico dei cerchietti di Fortezze e Porti
window.aggiornaGraficaFortezzeEPorti = function() {
    if (typeof territori === "undefined") return;
    var ns = "http://" + "www.w3.org" + "/2000/svg";
    var iconaCastello = String.fromCodePoint(0x1F3F0);
    var iconaBarca = String.fromCodePoint(0x26F5);

    Object.keys(territori).forEach(function(cod) {
        var t = territori[cod];
        if (!t.isFortezza && !t.isPorto) return;

        var gInfo = document.querySelector('[data-target="' + cod + '"]');
        if (!gInfo) return;

        var idIcona = "icona-fp-" + cod;
        if (!document.getElementById(idIcona)) {
            var txt = document.createElementNS(ns, "text");
            txt.id = idIcona;
            txt.setAttribute("x", "0");
            txt.setAttribute("y", "-290");
            txt.setAttribute("text-anchor", "middle");
            txt.setAttribute("font-size", "380");
            txt.setAttribute("pointer-events", "none");
            txt.textContent = t.isFortezza ? iconaCastello : iconaBarca;
            gInfo.appendChild(txt);
        }
    });
};

// 2b. Disegna le doppie frecce transoceaniche tra i Porti sulla mappa SVG
window.disegnaRotteTransoceaniche = function() {
    if (document.getElementById("gruppo-rotte-porti")) return;

    var svg = document.querySelector(".map-panel svg");
    if (!svg) return;
    var gruppoPrincipale = svg.querySelector("g");
    if (!gruppoPrincipale) return;

    var ns = "http://" + "www.w3.org" + "/2000/svg";
    var gruppoRotte = document.createElementNS(ns, "g");
    gruppoRotte.id = "gruppo-rotte-porti";
    gruppoRotte.setAttribute("pointer-events", "none");

    var coppieDisegnate = new Set();

    function leggiCentro(cod) {
        var gInfo = document.querySelector('[data-target="' + cod + '"]');
        if (!gInfo) return null;
        var tr = gInfo.getAttribute("transform") || "";
        var match = tr.match(/translate\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/);
        if (!match) return null;
        return { x: parseFloat(match.at(1)), y: parseFloat(match.at(2)) };
    }

    function aggiungiPuntaFreccia(px, py, angolo) {
        var len = 460;
        var spread = 0.45;
        var x1 = px - len * Math.cos(angolo - spread);
        var y1 = py - len * Math.sin(angolo - spread);
        var x2 = px - len * Math.cos(angolo + spread);
        var y2 = py - len * Math.sin(angolo + spread);

        var punta = document.createElementNS(ns, "polygon");
        punta.setAttribute("points", px + "," + py + " " + x1 + "," + y1 + " " + x2 + "," + y2);
        punta.setAttribute("fill", "#006655");
        punta.setAttribute("stroke", "#FFFFFF");
        punta.setAttribute("stroke-width", "35");
        gruppoRotte.appendChild(punta);
    }

    var almenoUna = false;

    Object.keys(ROTTE_PORTI).forEach(function(origine) {
        var p1 = leggiCentro(origine);
        if (!p1) return;

        ROTTE_PORTI[origine].forEach(function(dest) {
            var chiave = [origine, dest].sort().join("-");
            if (coppieDisegnate.has(chiave)) return;
            coppieDisegnate.add(chiave);

            var p2 = leggiCentro(dest);
            if (!p2) return;

            var dx = p2.x - p1.x;
            var dy = p2.y - p1.y;
            var dist = Math.hypot(dx, dy);
            if (dist < 700) return;

            var ang = Math.atan2(dy, dx);
            var margine = 360;
            var sx = p1.x + Math.cos(ang) * margine;
            var sy = p1.y + Math.sin(ang) * margine;
            var ex = p2.x - Math.cos(ang) * margine;
            var ey = p2.y - Math.sin(ang) * margine;

            var linea = document.createElementNS(ns, "line");
            linea.setAttribute("x1", sx);
            linea.setAttribute("y1", sy);
            linea.setAttribute("x2", ex);
            linea.setAttribute("y2", ey);
            linea.setAttribute("stroke", "#006655");
            linea.setAttribute("stroke-width", "75");
            linea.setAttribute("stroke-dasharray", "280,180");
            linea.setAttribute("opacity", "0.9");
            gruppoRotte.appendChild(linea);

            aggiungiPuntaFreccia(ex, ey, ang);
            aggiungiPuntaFreccia(sx, sy, ang + Math.PI);
            almenoUna = true;
        });
    });

    if (almenoUna) {
        gruppoPrincipale.appendChild(gruppoRotte);
    }
};

// =========================================================================
// AGGANCIO AUTOMATICO A DADI, LOGISTICA E INTERFACCIA
// =========================================================================
window.addEventListener("load", function() {
    setTimeout(function() {
        window.inizializzaFortezzeEPorti();
        window.aggiornaGraficaFortezzeEPorti();
        window.disegnaRotteTransoceaniche();
    }, 650);

    setInterval(function() {
        window.aggiornaGraficaFortezzeEPorti();
        window.disegnaRotteTransoceaniche();
    }, 800);

    // Bonus Difensivo +1 al dado più alto quando si difende una Fortezza!
    if (typeof window.calcolaEsitoConfrontoDadi === "function") {
        var origDadi = window.calcolaEsitoConfrontoDadi;
        window.calcolaEsitoConfrontoDadi = function(dadoAtt, dadoDif, att, dif) {
            var dadoDifModificato = dadoDif;
            if (territori[dif] && territori[dif].isFortezza) {
                dadoDifModificato = Math.min(6, dadoDif + 1);
            }
            return origDadi(dadoAtt, dadoDifModificato, att, dif);
        };
    }

    // Potenzia la rete di rifornimento cibo della Capitale includendo le rotte navali
    if (typeof window.isCollegatoAllaCapitale === "function") {
        window.isCollegatoAllaCapitale = function(codiceTerritorio, giocatore) {
            var capitale = window.ottieniCapitaleGiocatore(giocatore);
            if (!capitale) return false;
            if (codiceTerritorio === capitale) return true;

            var visitati = new Set([capitale]);
            var coda = [capitale];

            while (coda.length > 0) {
                var attuale = coda.shift();
                var confini = territori[attuale].confini || [];

                for (var i = 0; i < confini.length; i++) {
                    var vicino = confini[i];
                    if (territori[vicino] && territori[vicino].proprietario === giocatore && !visitati.has(vicino)) {
                        if (vicino === codiceTerritorio) return true;
                        visitati.add(vicino);
                        coda.push(vicino);
                    }
                }
            }
            return false;
        };
    }
});

// 3. Bonus Bot per Fortezze e Porti
window.bonusFortezzePortiBot = function(cod) {
    if (!territori[cod]) return 0;
    let b = 0;
    if (territori[cod].isFortezza) b += 25;
    if (territori[cod].isPorto) b += 20;
    return b;
};

// =========================================================================
// AGGANCIO AUTOMATICO A DADI, LOGISTICA E INTERFACCIA
// =========================================================================
window.addEventListener("load", function() {
    setTimeout(function() {
        window.inizializzaFortezzeEPorti();
        window.aggiornaGraficaFortezzeEPorti();
        window.disegnaRotteTransoceaniche();
    }, 650);

    setInterval(window.aggiornaGraficaFortezzeEPorti, 800);

    // Bonus Difensivo +1 al dado più alto quando si difende una Fortezza!
    if (typeof window.calcolaEsitoConfrontoDadi === "function") {
        var origDadi = window.calcolaEsitoConfrontoDadi;
        window.calcolaEsitoConfrontoDadi = function(dadoAtt, dadoDif, att, dif) {
            var dadoDifModificato = dadoDif;
            if (territori[dif] && territori[dif].isFortezza) {
                dadoDifModificato = Math.min(6, dadoDif + 1);
            }
            return origDadi(dadoAtt, dadoDifModificato, att, dif);
        };
    }

    // Potenzia la rete di rifornimento cibo della Capitale includendo le rotte navali
    if (typeof window.isCollegatoAllaCapitale === "function") {
        window.isCollegatoAllaCapitale = function(codiceTerritorio, giocatore) {
            var capitale = window.ottieniCapitaleGiocatore(giocatore);
            if (!capitale) return false;
            if (codiceTerritorio === capitale) return true;

            var visitati = new Set([capitale]);
            var coda = [capitale];

            while (coda.length > 0) {
                var attuale = coda.shift();
                var confini = territori[attuale].confini || [];

                for (var i = 0; i < confini.length; i++) {
                    var vicino = confini[i];
                    if (territori[vicino] && territori[vicino].proprietario === giocatore && !visitati.has(vicino)) {
                        if (vicino === codiceTerritorio) return true;
                        visitati.add(vicino);
                        coda.push(vicino);
                    }
                }
            }
            return false;
        };
    }
});
