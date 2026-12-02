/*  gestione_turni.js (Pulsanti comandi, cambio turno con salto eliminati e controllo rivoluzione)  */

window.aggiornaPulsantiAreaComandi = function() {
    const areaBottoni = document.getElementById("dynamic-buttons");
    if (!areaBottoni) return;
    areaBottoni.innerHTML = "";

    if (window.sottoFaseAttuale === 'fase_rinforzi') {
        const btnRinforzi = document.createElement("button");
        btnRinforzi.className = "btn-azione btn-attacco";
        if (rinforziDisponibiliTurno > 0) {
            btnRinforzi.textContent = `Piazza Rinforzi (${rinforziDisponibiliTurno})`;
            btnRinforzi.style.opacity = "0.5";
            btnRinforzi.disabled = true;
        } else {
            btnRinforzi.innerHTML = "VAI AD ATTACCO &raquo;";
            btnRinforzi.style.opacity = "1";
            btnRinforzi.style.backgroundColor = "#33FF33";
            btnRinforzi.style.color = "#000000";
            btnRinforzi.disabled = false;
            btnRinforzi.onclick = () => window.avviaFaseAttaccoUfficiale();
        }
        areaBottoni.appendChild(btnRinforzi);
    }
    else if (window.sottoFaseAttuale === 'fase_attacco') {
        const infoFase = document.createElement("div");
        infoFase.innerHTML = "<span style='color:#FFFF33; font-weight:bold; display:block; text-align:center; margin-bottom:5px;'>Scegli sulla Mappa:</span>";
        areaBottoni.appendChild(infoFase);

        const btnManovra = document.createElement("button");
        btnManovra.textContent = "VAI A MANOVRA / SPOSTAMENTO";
        btnManovra.className = "btn-azione btn-passa";
        btnManovra.style.backgroundColor = "#FFA500";
        btnManovra.onclick = () => window.avviaFaseManovraUfficiale();
        areaBottoni.appendChild(btnManovra);
    }
    else if (window.sottoFaseAttuale === 'fase_manovra') {
        const btnFineTurno = document.createElement("button");
        btnFineTurno.textContent = "PASSA IL TURNO DEFINITIVO";
        btnFineTurno.className = "btn-azione btn-passa";
        btnFineTurno.style.backgroundColor = "#333333";
        btnFineTurno.onclick = () => window.passaProssimoGiocatoreRegolamentare();
        areaBottoni.appendChild(btnFineTurno);
    }
};

window.passaProssimoGiocatoreRegolamentare = function() {
    territorioAttaccanteSelezionato = null;
    territorioDifensoreSelezionato = null;

    let nuovoGiro = false;
    let tentativi = 0;

    do {
        giocatoreDiTurno++;
        if (giocatoreDiTurno > 6) {
            giocatoreDiTurno = 1;
            nuovoGiro = true;
        }
        tentativi++;
        const haTerritori = Object.values(territori).some(t => t && t.proprietario === giocatoreDiTurno);
        if (haTerritori || tentativi >= 6) break;
    } while (true);

    const proseguiConTurno = function() {
        const pannelloLaterale = document.getElementById("side-panel");
        if (pannelloLaterale && proprietari[giocatoreDiTurno]) {
            pannelloLaterale.style.backgroundColor = proprietari[giocatoreDiTurno].colore;
        }
        window.avviaTurnoRegolamentare();
    };

    if (nuovoGiro && typeof window.controllaEScattaRivoluzione === "function") {
        window.controllaEScattaRivoluzione(proseguiConTurno);
    } else {
        proseguiConTurno();
    }
};
