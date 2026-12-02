/* Chat_msf.js */

(function () {
  const URL_CHAT = "https://ml-chat-it.onrender.com";
  const URL_MSF = "https://www.medicisenzafrontiere.it";

  function trovaNickUmano() {
    if (typeof proprietari !== "undefined" && Array.isArray(proprietari)) {
      for (let i = 1; i <= 6; i++) {
        const p = proprietari.at(i);
        if (p && p.nick) {
          const n = p.nick.trim();
          const low = n.toLowerCase();
          if (n && !low.startsWith("robbi") && !low.startsWith("robby")) {
            return n;
          }
        }
      }
    }
    for (let i = 1; i <= 6; i++) {
      const box = document.getElementById("box" + i);
      if (box && box.value && box.value.trim()) {
        const n = box.value.trim();
        const low = n.toLowerCase();
        if (!low.startsWith("robbi") && !low.startsWith("robby")) return n;
      }
    }
    return "";
  }

  function apriFinestraChat() {
    const nick = trovaNickUmano();
    const parametri = new URLSearchParams({ stanza: "F-Risiko-60" });
    if (nick) parametri.set("nick", nick);

    const destinazione = URL_CHAT + "/?" + parametri.toString();
    window.open(destinazione, "ChatFRisiko60", "width=420,height=640,resizable=yes,scrollbars=yes");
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
    btnChat.onclick = apriFinestraChat;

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

  window.addEventListener("load", creaWidgetChatEMSF);
})();
