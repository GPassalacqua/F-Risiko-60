/*  fase_rinforzi.js (Calcolo armate turno e piazzamento sulla mappa)  */

window.sottoFaseAttuale = 'fase_rinforzi';
var rinforziDisponibiliTurno = 0;

var configurazioneContinenti = {
    "Oceania":     { totale: 7,  bonus: 2 },
    "SudAmerica":  { totale: 8,  bonus: 3 },
    "Europa":      { totale: 9,  bonus: 4 },
    "Africa":      { totale: 10, bonus: 5 },
    "NordAmerica": { totale: 12, bonus: 6 },
    "Asia":        { totale: 14, bonus: 7 }
};

window.calcolaDettaglioRinforzi = function(idGiocatore) {
    let totTerritori = 0;
    const conteggio = { "Oceania": 0, "SudAmerica": 0, "Europa": 0, "Africa": 0, "NordAmerica": 0, "Asia": 0 };

    for (const tId in territori) {
        if (territori[tId].proprietario === idGiocatore) {
            totTerritori++;
            const cont = territori[tId].continente;
            if (conteggio[cont] !== undefined) conteggio[cont]++;
        }
    }

    const rinforzoBase = Math.max(3, 3 + Math.floor((totTerritori - 3) / 2));
    const continentiOccupati = [];
    let totaleBonusCont = 0;

    for (const nomeCont in configurazioneContinenti) {
        if (conteggio[nomeCont] === configurazioneContinenti[nomeCont].totale) {
            continentiOccupati.push(nomeCont);
            totaleBonusCont += configurazioneContinenti[nomeCont].bonus;
        }
    }

    return { totTerritori, rinforzoBase, continentiOccupati, totaleBonusCont, totale: rinforzoBase + totaleBonusCont };
};

window.avviaTurnoRegolamentare = function() {
    faseGioco = 'gioco';
    window.sottoFaseAttuale = 'fase_rinforzi';

    const setupArea = document.getElementById("setup-area");
    const gameArea = document.getElementById("game-area");
    const areaBottoni = document.getElementById("dynamic-buttons");

    if (setupArea) setupArea.style.display = "none";
    if (gameArea) {
        gameArea.classList.remove("hidden");
        gameArea.style.display = "block";
    }

    const datiRinf = window.calcolaDettaglioRinforzi(giocatoreDiTurno);
    if (datiRinf.totTerritori === 0) {
        window.passaProssimoGiocatoreRegolamentare();
        return;
    }

    if (!window.isGiocatoreBot(giocatoreDiTurno)) {
        rinforziDisponibiliTurno = datiRinf.totale;
        if (typeof aggiornaInterfacciaPartitaReale === "function") aggiornaInterfacciaPartitaReale();
        window.aggiornaLogRinforziTurno(datiRinf);
        window.aggiornaPulsantiAreaComandi();
    } else {
        if (areaBottoni) areaBottoni.innerHTML = "";
        if (typeof aggiornaInterfacciaPartitaReale === "function") aggiornaInterfacciaPartitaReale();
        setTimeout(() => {
            if (typeof eseguiRinforziBot === "function") eseguiRinforziBot(giocatoreDiTurno);
        }, 800);
    }
};

window.aggiornaLogRinforziTurno = function(datiRinf) {
    const areaLog = document.getElementById("log-messages");
    if (!areaLog) return;

    const testoContinenti = datiRinf.continentiOccupati.length > 0
        ? datiRinf.continentiOccupati.join(", ") + ` (+${datiRinf.totaleBonusCont} armate)`
        : "Nessuno";

    areaLog.innerHTML = `<b>&Egrave; il tuo Turno! (${proprietari[giocatoreDiTurno].nick})</b><br><br>` +
                        `Territori posseduti: <b>${datiRinf.totTerritori}</b> (Rinforzo base: +${datiRinf.rinforzoBase})<br>` +
                        `Continenti occupati: <span style="color:#FFFF33;"><b>${testoContinenti}</b></span><br><br>` +
                        `Hai ancora <b>${rinforziDisponibiliTurno}</b> armate da piazzare.<br><br>` +
                        `<i>Clicca sui tuoi territori colorati sulla mappa per distribuirle.</i>`;
};

window.piazzaRinforzoRegolamentareSuTerritorio = function(codice, giaPiazzato) {
    if (!giaPiazzato) {
        const dati = territori[codice];
        if (dati && dati.proprietario === giocatoreDiTurno && rinforziDisponibiliTurno > 0) {
            dati.armate += 1;
            rinforziDisponibiliTurno -= 1;
            const elementoArmate = document.getElementById("armate-num-" + codice);
            if (elementoArmate) elementoArmate.textContent = dati.armate;
        }
    }

    window.aggiornaPulsantiAreaComandi();

    if (rinforziDisponibiliTurno > 0) {
        window.aggiornaLogRinforziTurno(window.calcolaDettaglioRinforzi(giocatoreDiTurno));
    } else {
        const areaLog = document.getElementById("log-messages");
        if (areaLog) {
            areaLog.innerHTML = `<b>Rinforzi esauriti!</b><br><br>` +
                                `Il pulsante nell'area comandi &egrave; diventato verde.<br><br>` +
                                `Clicca su <b style="color:#33FF33;">"VAI AD ATTACCO &raquo;"</b> per sferrare i tuoi attacchi sulla mappa!`;
        }
    }
};
