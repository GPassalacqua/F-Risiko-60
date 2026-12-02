/* setup_partita.js (Inizializzazione, distribuzione territori e riconoscimento Bot) */

var giocatoreDiTurno = 1;
var faseGioco = 'setup_armate';
var riservaArmateBonus = [0, 12, 12, 12, 12, 12, 12];

window.isGiocatoreBot = function(idGiocatore) {
    if (!proprietari[idGiocatore]) return false;
    const nick = proprietari[idGiocatore].nick.toLowerCase();
    return nick.startsWith("robbi") || nick.startsWith("robby");
};

window.inizializzaPartita = function() {
    riservaArmateBonus = [0, 12, 12, 12, 12, 12, 12];
    faseGioco = 'setup_armate';
    giocatoreDiTurno = 1;

    distribuisciTerritoriCasuali();

    if (typeof inizializzaMappaVisiva === "function") inizializzaMappaVisiva();
    if (typeof aggiornaInterfacciaFaseBonus === "function") aggiornaInterfacciaFaseBonus();

    if (window.isGiocatoreBot(giocatoreDiTurno)) {
        setTimeout(() => {
            if (typeof eseguiPiazzamentoAutomaticoBot === "function") {
                eseguiPiazzamentoAutomaticoBot(giocatoreDiTurno);
            }
        }, 500);
    }
};

function distribuisciTerritoriCasuali() {
    for (const codice in territori) {
        if (territori[codice]) {
            territori[codice].proprietario = 0;
            territori[codice].armate = 2;
        }
    }

    const listaCodici = Object.keys(territori);
    for (let i = listaCodici.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [listaCodici[i], listaCodici[j]] = [listaCodici[j], listaCodici[i]];
    }

    let indiceLista = 0;
    for (let idGiocatore = 1; idGiocatore <= 6; idGiocatore++) {
        for (let t = 0; t < 3; t++) {
            const codiceAssegnato = listaCodici[indiceLista++];
            if (territori[codiceAssegnato]) {
                territori[codiceAssegnato].proprietario = idGiocatore;
                territori[codiceAssegnato].armate = 2;
            }
        }
    }
}

