(function () {
  const URL_CHAT = "https://onrender.com";
  const URL_MSF = "https://medicisenzafrontiere.it";

  function trovaNickUmano() {
    if (typeof proprietari !== "undefined") {
      for (let i = 1; i <= 6; i++) {
        if (proprietari[i] && proprietari[i].nick) {
          const n = proprietari[i].nick.trim();
          const low = n.toLowerCase();
          if (n && !low.startsWith("robbi") && !low.startsWith("robby")) {
            return n;
          }
        }
      }
    }
    for (let i = 1; i <= 6; i++) {
      const box = document.getElementById("box" + i);
      if (box && box.value.trim()) {
        const n = box.value.trim();
        const low = n.toLowerCase();
        if (!low.startsWith("robbi") && !low.startsWith("robby")) return n;
      }
    }
    return "";
  }

  function creaWidgetChatEMSF() {
    if (document.getElementById("barra-social-msf")) return;

    const barra = document.createElement("div");
    barra.id = "barra-social-msf";
    barra.style.cssText = "position:fixed; bottom:10px; left:10px; z-index:9990; display:flex; gap:8px; align-items:center;";

    const btnChat = document.createElement("button");
    btnChat.type = "button";
    btnChat.innerHTML = "&#128172; Chat F-Risiko-60";
    btnChat.style.cssText = "background:#0f172a; color:#38bdf8; border:2px solid #38bdf8; border-radius:8px; padding:7px 12px; font-weight:bold; font-size:12px; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.4);";
    btnChat.onclick = toggleFinestraChat;

    const linkMSF = document.createElement("a");
    linkMSF.href = URL_MSF;
    linkMSF.target = "_blank";
    linkMSF.rel = "noopener";
    linkMSF.innerHTML = "&#10084;&#65039; Sostieni MSF";
    linkMSF.title = "Gioco 100% gratuito e senza pubblicità: sostieni Medici Senza Frontiere";
    linkMSF.style.cssText = "background:#cc0000; color:#ffffff; border:2px solid #ffffff; border-radius:8px; padding:7px 12px; font-weight:bold; font-size:12px; text-decoration:none; box-shadow:0 4px 12px rgba(0,0,0,0.4);";

    barra.appendChild(btnChat);
    barra.appendChild(linkMSF);
    document.body.appendChild(barra);
  }

  function toggleFinestraChat() {
    let box = document.getElementById("finestra-chat-risiko");
    if (box) {
      box.style.display = box.style.display === "none" ? "flex" : "none";
      return;
    }

    const nick = trovaNickUmano();
    const parametri = new URLSearchParams({ stanza: "F-Risiko-60" });
    if (nick) parametri.set("nick", nick);

    box = document.createElement("div");
    box.id = "finestra-chat-risiko";
    box.style.cssText = "position:fixed; bottom:52px; left:10px; width:360px; max-width:92vw; height:470px; max-height:78vh; background:#0f172a; border:2px solid #38bdf8; border-radius:12px; z-index:9995; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.7);";

    box.innerHTML = `
      <div style="background:#1e293b; color:#fff; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; font-size:13px;">
        <span>&#127760; <b>Chat Multilingue &bull; Stanza F-Risiko-60</b></span>
        <button type="button" onclick="document.getElementById('finestra-chat-risiko').style.display='none'" style="background:transparent; border:none; color:#94a3b8; font-size:18px; cursor:pointer; font-weight:bold;">&times;</button>
      </div>
      <iframe src="${URL_CHAT}?${parametri.toString()}" style="flex:1; border:none; width:100%; height:100%;" allow="clipboard-write"></iframe>
    `;
    document.body.appendChild(box);
  }

  window.addEventListener("load", creaWidgetChatEMSF);
})();
