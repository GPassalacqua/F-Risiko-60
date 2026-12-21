/* server.js - Server F-Risiko-60 e Chat Multilingua */
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const AVATAR_DEFAULT = String.fromCodePoint(0x1F91D);

app.use(express.static(__dirname));

const utentiConnessi = new Map();
const stanzeAttive = new Map();
stanzeAttive.set("Generale", { password: null, ordine: null });

function inviaListaStanze(target = io) {
  const elenco = Array.from(stanzeAttive.entries()).map(([nome, info]) => ({
    nome,
    protetta: Boolean(info.password)
  }));
  target.emit("lista_stanze", elenco);
}

function aggiornaUtentiStanza(stanza) {
  if (!stanza) return;
  const presenti = [];
  for (const u of utentiConnessi.values()) {
    if (u.stanza === stanza) {
      presenti.push({ id: u.id, nome: u.nome, lingua: u.lingua, avatar: u.avatar || AVATAR_DEFAULT });
    }
  }
  io.to(stanza).emit("utenti_stanza", presenti);

  if (presenti.length === 0 && stanza !== "Generale") {
    stanzeAttive.delete(stanza);
    inviaListaStanze();
  }
}

io.on("connection", (socket) => {
  let ultimoInvio = 0;
  inviaListaStanze(socket);

  socket.on("registra_e_entra", ({ nome, userPass, lingua, avatar, stanza, password, creaNuova }) => {
    const nomeOk = (nome || "Ospite").trim().slice(0, 15);
    const linguaOk = lingua || "it";
    const avatarOk = (avatar || AVATAR_DEFAULT).slice(0, 4);
    const stanzaOk = (stanza || "Generale").trim().slice(0, 25) || "Generale";
    const passStanzaOk = (password || "").trim();

    if (!stanzeAttive.has(stanzaOk)) {
      stanzeAttive.set(stanzaOk, { password: passStanzaOk || null, ordine: null });
      inviaListaStanze();
    } else if (!creaNuova) {
      const info = stanzeAttive.get(stanzaOk);
      if (info && info.password && info.password !== passStanzaOk) {
        socket.emit("errore_stanza", "Password errata per questa stanza.");
        return;
      }
    }

    for (const [oldId, u] of utentiConnessi.entries()) {
      if (oldId !== socket.id && u.nome.toLowerCase() === nomeOk.toLowerCase()) {
        const oldSocket = io.sockets.sockets.get(oldId);
        if (oldSocket) oldSocket.disconnect(true);
        utentiConnessi.delete(oldId);
      }
    }

    const vecchia = utentiConnessi.get(socket.id)?.stanza;
    socket.rooms.forEach((r) => { if (r !== socket.id) socket.leave(r); });

    utentiConnessi.set(socket.id, {
      id: socket.id,
      nome: nomeOk,
      lingua: linguaOk,
      avatar: avatarOk,
      stanza: stanzaOk
    });

    socket.join(stanzaOk);
    socket.emit("ingresso_confermato", {
      nome: nomeOk,
      userPass: userPass || "",
      lingua: linguaOk,
      avatar: avatarOk,
      stanza: stanzaOk
    });

    const infoStanza = stanzeAttive.get(stanzaOk);
    socket.emit("aggiorna_ordine", infoStanza ? infoStanza.ordine : null);

    if (vecchia && vecchia !== stanzaOk) {
      aggiornaUtentiStanza(vecchia);
      socket.to(vecchia).emit("avviso_stanza", `${avatarOk} ${nomeOk} ha lasciato la stanza.`);
    }
    aggiornaUtentiStanza(stanzaOk);
    socket.to(stanzaOk).emit("avviso_stanza", `${avatarOk} ${nomeOk} (${linguaOk.toUpperCase()}) è entrato nella stanza.`);
  });

  socket.on("cambia_lingua", (nuovaLingua) => {
    const u = utentiConnessi.get(socket.id);
    if (!u) return;
    u.lingua = nuovaLingua;
    aggiornaUtentiStanza(u.stanza);
  });

  socket.on("messaggio_universale", (pacchetto) => {
    const u = utentiConnessi.get(socket.id);
    if (!u) return;
    const adesso = Date.now();
    if (adesso - ultimoInvio < 800) return;
    if (!pacchetto.testoUniversale || pacchetto.testoUniversale.length > 250) return;
    ultimoInvio = adesso;
    pacchetto.mittente = `${u.avatar} ${u.nome}`;
    pacchetto.linguaOrigine = u.lingua;
    pacchetto.stanza = u.stanza;
    socket.to(u.stanza).emit("nuovo_messaggio", pacchetto);
  });

  socket.on("messaggio_privato", (pacchetto) => {
    const mittente = utentiConnessi.get(socket.id);
    const destinatario = utentiConnessi.get(pacchetto.destinatarioId);
    if (!mittente || !destinatario) return;
    const adesso = Date.now();
    if (adesso - ultimoInvio < 800) return;
    if (!pacchetto.testoUniversale || pacchetto.testoUniversale.length > 250) return;
    ultimoInvio = adesso;
    pacchetto.mittenteId = mittente.id;
    pacchetto.mittente = `${mittente.avatar} ${mittente.nome}`;
    pacchetto.linguaOrigine = mittente.lingua;
    io.to(destinatario.id).emit("nuovo_sussurro", pacchetto);
  });

  socket.on("imposta_ordine", (pacchetto) => {
    const u = utentiConnessi.get(socket.id);
    if (!u) return;
    const info = stanzeAttive.get(u.stanza);
    if (!info) return;
    if (!pacchetto || !pacchetto.testoUniversale) {
      info.ordine = null;
      io.to(u.stanza).emit("aggiorna_ordine", null);
      return;
    }
    info.ordine = {
      autore: u.nome,
      testoUniversale: pacchetto.testoUniversale.slice(0, 200),
      terminiProtetti: pacchetto.terminiProtetti || []
    };
    io.to(u.stanza).emit("aggiorna_ordine", info.ordine);
  });

  socket.on("controlla_amici", (listaNomi) => {
    if (!Array.isArray(listaNomi)) return;
    const risultato = listaNomi.map((nomeAmico) => {
      const trovato = Array.from(utentiConnessi.values()).find(
        (u) => u.nome.toLowerCase() === String(nomeAmico).toLowerCase()
      );
      return trovato
        ? { id: trovato.id, nome: trovato.nome, online: true, stanza: trovato.stanza }
        : { id: null, nome: nomeAmico, online: false, stanza: "" };
    });
    socket.emit("stato_amici", risultato);
  });

  socket.on("disconnect", () => {
    const u = utentiConnessi.get(socket.id);
    if (u) {
      const stanza = u.stanza;
      const nome = `${u.avatar || AVATAR_DEFAULT} ${u.nome}`;
      utentiConnessi.delete(socket.id);
      aggiornaUtentiStanza(stanza);
      socket.to(stanza).emit("avviso_stanza", `${nome} è uscito dalla chat.`);
    }
  });
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => console.log("Server F-Risiko-60 attivo porta " + PORT));
