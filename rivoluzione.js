/**
 * RIVOLUZIONE.JS - BILANCIATO
 * Eventi del Giro: Rivolta Interna, Appello di Euno (bilanciato), Tesoro di Enna, Carestia.
 */
window.controllaEScattaRivoluzione = function(callbackFineEvento) {
    let tiro = Math.random();
    if (tiro > 0.45) {
        callbackFineEvento();
        return;
    }

    const areaLog = document.getElementById("log-messages");

    // EVENTO 1 (0.00 - 0.15): RIVOLTA INTERNA (2 armate di Euno)
    if (tiro <= 0.15) {
        const conteggio = {};
        for (const cod in territori) {
            const prop = territori[cod] ? territori[cod].proprietario : 0;
            if (prop >= 1 && prop <= 6) conteggio[prop] = (conteggio[prop] || 0) + 1;
        }

        const eleggibili = [];
        const affamatiEleggibili = [];

        for (const codice in territori) {
            const prop = territori[codice] ? territori[codice].proprietario : 0;
            if (prop >= 1 && prop <= 6 && conteggio[prop] > 1 && !territori[codice].isCapitale) {
                eleggibili.push(codice);
                if (territori[codice].isSazio === false) affamatiEleggibili.push(codice);
            }
        }

        const listaScelta = (affamatiEleggibili.length > 0 && Math.random() < 0.85) ? affamatiEleggibili : eleggibili;
        if (listaScelta.length === 0) { callbackFineEvento(); return; }

        const focolaio = listaScelta[Math.floor(Math.random() * listaScelta.length)];
        const vecchioId = territori[focolaio].proprietario;
        const nomeVecchio = proprietari[vecchioId].nick;

        territori[focolaio].proprietario = 0;
        territori[focolaio].armate = 2;

        const grafFoc = document.getElementById("armate-num-" + focolaio);
        if (grafFoc) grafFoc.textContent = 2;

        const elPath = document.getElementById(focolaio);
        if (elPath) {
            elPath.setAttribute("fill", proprietari[0].colore);
            elPath.style.fill = proprietari[0].colore;
            if (typeof window.lanciaFuochiTerritorio === "function") {
                window.lanciaFuochiTerritorio(focolaio, ["#FF3333", "#FFFF33", "#FFA500", "#FFFFFF"]);
            }
        }

        if (areaLog) {
            areaLog.innerHTML = `<b style="color:#FF3333; font-size:15px;">&#9876; RIVOLTA INTERNA! &#9876;</b><br><br>` +
                                `La popolazione di <b>${focolaio}</b> &egrave; insorta strappando il controllo a <b>${nomeVecchio}</b>!<br><br>` +
                                `I ribelli di Euno presidiano il territorio con <b>2 armate</b>.`;
        }
        setTimeout(callbackFineEvento, 3000);
        return;
    }

    // EVENTO 2 (0.15 - 0.25): L'APPELLO DI EUNO (max 3 territori casuali, +1 armata, tetto max 5)
    if (tiro <= 0.25) {
        const neutrali = Object.keys(territori).filter(c => territori[c] && territori[c].proprietario === 0 && territori[c].armate < 5);

        if (neutrali.length > 0) {
            neutrali.sort(() => Math.random() - 0.5);
            const scelti = neutrali.slice(0, 3);

            scelti.forEach(c => {
                territori[c].armate += 1;
                const g = document.getElementById("armate-num-" + c);
                if (g) g.textContent = territori[c].armate;
                if (typeof window.lanciaFuochiTerritorio === "function") {
                    window.lanciaFuochiTerritorio(c, ["#FFA500", "#FFFF33", "#FF4500"]);
                }
            });

            if (areaLog) {
                areaLog.innerHTML = `<b style="color:#FFA500; font-size:15px;">&#9733; L'APPELLO DI EUNO! &#9733;</b><br><br>` +
                                    `Euno invia rinforzi ribelli in <b>${scelti.join(", ")}</b> (+1 armata ciascuno)!`;
            }
            setTimeout(callbackFineEvento, 3000);
            return;
        }
    }

    // EVENTO 3 (0.25 - 0.35): IL TESORO DI ENNA (+3 armate bonus su un territorio di un giocatore)
    if (tiro <= 0.35) {
        const occupati = Object.keys(territori).filter(c => territori[c] && territori[c].proprietario >= 1 && territori[c].proprietario <= 6);

        if (occupati.length > 0) {
            const scelto = occupati[Math.floor(Math.random() * occupati.length)];
            const idProp = territori[scelto].proprietario;
            const nomeProp = proprietari[idProp].nick;

            territori[scelto].armate += 3;
            const g = document.getElementById("armate-num-" + scelto);
            if (g) g.textContent = territori[scelto].armate;
            if (typeof window.lanciaFuochiTerritorio === "function") {
                window.lanciaFuochiTerritorio(scelto, ["#33FF33", "#FFFF33", "#00FFFF"]);
            }
            if (areaLog) {
                areaLog.innerHTML = `<b style="color:#33FF33; font-size:15px;">&#9813; IL TESORO DI ENNA! &#9813;</b><br><br>` +
                                    `Il territorio <b>${scelto}</b> (${nomeProp}) ottiene <b>+3 armate</b> gratuite!`;
            }
            setTimeout(callbackFineEvento, 3000);
            return;
        }
    }

    // EVENTO 4 (0.35 - 0.45): CARESTIA NEGLI IMPERI (> 12 territori)
    const conteggioImp = {};
    for (const c in territori) {
        const p = territori[c] ? territori[c].proprietario : 0;
        if (p >= 1 && p <= 6) conteggioImp[p] = (conteggioImp[p] || 0) + 1;
    }

    const grandiImperi = Object.keys(conteggioImp).filter(id => conteggioImp[id] > 12);
    if (grandiImperi.length > 0) {
        const idColpito = parseInt(grandiImperi[Math.floor(Math.random() * grandiImperi.length)], 10);
        const nomeColpito = proprietari[idColpito].nick;

        const candidati = Object.keys(territori).filter(c => territori[c].proprietario === idColpito && territori[c].armate >= 3);
        if (candidati.length > 0) {
            candidati.sort((a, b) => territori[b].armate - territori[a].armate);
            const bersaglio = candidati;

            territori[bersaglio].armate -= 2;
            territori[bersaglio].isSazio = false;
            if (window.scorteCapitale && typeof window.scorteCapitale[idColpito] === "number") {
                window.scorteCapitale[idColpito] = Math.max(0, window.scorteCapitale[idColpito] - 5);
            }
            const g = document.getElementById("armate-num-" + bersaglio);
            if (g) g.textContent = territori[bersaglio].armate;

            if (areaLog) {
                areaLog.innerHTML = `<b style="color:#FFFF33; font-size:15px;">&#9888; CARESTIA NELL'IMPERO! &#9888;</b><br><br>` +
                                    `<b>${bersaglio}</b> (${nomeColpito}) perde <b>2 armate</b> per carenza di rifornimenti.`;
            }
            setTimeout(callbackFineEvento, 3000);
            return;
        }
    }

    callbackFineEvento();
};
