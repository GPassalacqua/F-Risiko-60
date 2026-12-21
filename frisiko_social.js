/* Percorso: G:\MieiGiochi\F-Risiko-60\frisiko_social.js */
(function () {
  function tornaAllaSalaGiochi() {
    const params = new URLSearchParams(window.location.search);
    const nome = (typeof mioProfilo !== "undefined" && mioProfilo.nome)
      ? mioProfilo.nome
      : (params.get("nick") || "");
    const lingua = (typeof mioProfilo !== "undefined" && mioProfilo.lingua)
      ? mioProfilo.lingua
      : (params.get("lang") || "it");

    const q = new URLSearchParams();
    if (nome) q.set("nick", nome);
    if (lingua) q.set("lang", lingua);

    const baseHub = "https://" + "gpass.altervista" + ".org/Giochi/";
    window.location.href = q.toString() ? (baseHub + "?" + q.toString()) : baseHub;
  }

  function creaStanzaAlleanza() {
    if (!window.socket) return;
    const nomeAlleanza = prompt("Nome stanza alleanza o tavolo (es. Patto Nord):");
    if (!nomeAlleanza || !nomeAlleanza.trim()) return;
    const pass = prompt("Password della stanza alleanza (lascia vuoto se aperta):") || "";
    const nomeCompleto = ("Risiko - " + nomeAlleanza.trim()).slice(0, 25);

    const params = new URLSearchParams(window.location.search);
    const nome = (typeof mioProfilo !== "undefined" && mioProfilo.nome)
      ? mioProfilo.nome
      : (params.get("nick") || "Giocatore");
    const lingua = (typeof mioProfilo !== "undefined" && mioProfilo.lingua)
      ? mioProfilo.lingua
      : (params.get("lang") || "it");

    window.socket.emit("registra_e_entra", {
      nome: nome,
      userPass: "",
      browserId: typeof ottieniBrowserId === "function" ? ottieniBrowserId() : "",
      lingua: lingua,
      avatar: (typeof mioProfilo !== "undefined" && mioProfilo.avatar) ? mioProfilo.avatar : "",
      cambiaAvatar: false,
      stanza: nomeCompleto,
      password: pass.trim(),
      creaNuova: true
    });
  }

  function inizializzaAmiciRisiko() {
    const pannello = document.getElementById("pannello-amici-flottante");
    const btnApri = document.getElementById("btn-apri-amici-gioco");
    const btnChiudi = document.getElementById("btn-chiudi-amici-gioco");
    const btnAdd1 = document.getElementById("btn-aggiungi-amico-manuale");
    const btnAdd2 = document.getElementById("btn-aggiungi-amico-pannello");

    function chiediEAggiungiAmico() {
      const nick = prompt("Inserisci il Nickname dell'amico da aggiungere:");
      if (!nick || !nick.trim()) return;
      if (typeof aggiungiAmico === "function") {
        aggiungiAmico(nick.trim());
      } else {
        const raw = localStorage.getItem("chatAlleanzaAmici");
        const arr = raw ? JSON.parse(raw) : new Array();
        if (!arr.some((a) => a.toLowerCase() === nick.trim().toLowerCase())) {
          arr.push(nick.trim().slice(0, 15));
          localStorage.setItem("chatAlleanzaAmici", JSON.stringify(arr));
        }
      }
      if (typeof aggiornaBarraAmiciUI === "function") aggiornaBarraAmiciUI();
      if (pannello) pannello.style.display = "flex";
    }

    if (btnApri && pannello) {
      btnApri.addEventListener("click", () => {
        const aperto = pannello.style.display === "flex";
        pannello.style.display = aperto ? "none" : "flex";
        if (!aperto && typeof aggiornaBarraAmiciUI === "function") {
          aggiornaBarraAmiciUI();
          if (typeof richiediStatoAmici === "function") richiediStatoAmici();
        }
      });
    }
    if (btnChiudi && pannello) btnChiudi.addEventListener("click", () => { pannello.style.display = "none"; });
    if (btnAdd1) btnAdd1.addEventListener("click", chiediEAggiungiAmico);
    if (btnAdd2) btnAdd2.addEventListener("click", chiediEAggiungiAmico);
  }
  window.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const nickUrl = (params.get("nick") || "").trim();
    const box1 = document.getElementById("box1");
    if (nickUrl && box1 && !box1.value) {
      box1.value = nickUrl;
    }

    const btnHub = document.getElementById("btn-torna-hub");
    if (btnHub) btnHub.addEventListener("click", tornaAllaSalaGiochi);

    const btnAlleanza = document.getElementById("btn-nuova-stanza-frisiko");
    if (btnAlleanza) btnAlleanza.addEventListener("click", creaStanzaAlleanza);

    inizializzaAmiciRisiko();

    setTimeout(() => {
      if (typeof aggiornaBarraAmiciUI === "function") aggiornaBarraAmiciUI();
      const barreDona = document.querySelectorAll("a[href*='medicisenzafrontiere']");
      if (barreDona.length > 0) {
        const cont = barreDona.item(0).parentElement;
        const slot = document.getElementById("slot-donazioni-frisiko");
        if (cont && slot) {
          cont.style.position = "static";
          cont.style.bottom = "auto";
          cont.style.left = "auto";
          cont.style.right = "auto";
          cont.style.margin = "0";
          cont.style.zIndex = "1";
          slot.appendChild(cont);
        }
      }
    }, 800);
  });
})();
