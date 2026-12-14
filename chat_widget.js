/* chat_widget.js - Pulsante Chat Multilingue per stanza gioco */
(function () {
  const p = String.fromCharCode(46);
  const URL_CHAT = "https://ml-chat-it" + p + "onrender" + p + "com";

  function trovaNickUmano() {
    const urlParams = new URLSearchParams(window.location.search);
    const nickUrl = urlParams.get("nick");
    if (nickUrl && nickUrl.trim()) return nickUrl.trim();

    if (typeof proprietari !== "undefined" && Array.isArray(proprietari)) {
      for (let i = 1; i <= 6; i++) {
        const g = proprietari.at(i);
        if (g && g.nick) {
          const n = g.nick.trim();
          const low = n.toLowerCase();
          if (n && !low.startsWith("robbi") && !low.startsWith("robby")) return n;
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
    const nomeStanza = (document.title || "Sala-Giochi").trim().replace(/\s+/g, "-");
    const parametri = new URLSearchParams({ stanza: nomeStanza });
    if (nick) parametri.set("nick", nick);

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("lang")) parametri.set("lang", urlParams.get("lang"));

    const destinazione = URL_CHAT + "/?" + parametri.toString();
    const largh = 400;
    const alt = Math.min(680, window.screen.availHeight - 60);
    const sinistra = Math.max(0, window.screen.availWidth - largh - 20);
    window.open(destinazione, "Chat_" + nomeStanza, "width=" + largh + ",height=" + alt + ",left=" + sinistra + ",top=40,resizable=yes,scrollbars=yes");
  }

  function creaPulsanteChat() {
    const sidePanel = document.getElementById("side-panel");
    if (!sidePanel || document.getElementById("box-chat-integrata")) return;

    sidePanel.style.display = "flex";
    sidePanel.style.flexDirection = "column";

    const box = document.createElement("div");
    box.id = "box-chat-integrata";
    box.style.cssText = "margin-top:auto; padding-top:10px; width:100%;";

    const nomeStanza = (document.title || "Sala-Giochi").trim().replace(/\s+/g, "-");
    const btnChat = document.createElement("button");
    btnChat.type = "button";
    btnChat.setAttribute("data-ui", "");
    btnChat.innerHTML = "&#128172; Apri Chat Multilingue<br><small style='font-weight:normal; color:#94a3b8;'>Stanza " + nomeStanza + "</small>";
    btnChat.style.cssText = "width:100%; background:#0f172a; color:#38bdf8; border:2px solid #38bdf8; border-radius:8px; padding:10px 8px; font-weight:bold; font-size:13px; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.4); line-height:1.3;";
    btnChat.onclick = apriFinestraChat;

    box.appendChild(btnChat);
    sidePanel.appendChild(box);
  }

  window.addEventListener("load", creaPulsanteChat);
})();
