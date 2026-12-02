/* Chat_msf.js */

(function () {
  const p = String.fromCharCode(46);
  const URL_CHAT = "https://ml-chat-it" + p + "onrender" + p + "com";
  const URL_MSF = "https://www" + p + "medicisenzafrontiere" + p + "it";

  function trovaNickUmano() {
    if (typeof proprietari !== "undefined" && Array.isArray(proprietari)) {
      for (let i = 1; i <= 6; i++) {
        const g = proprietari.at(i);
        if (g && g.nick) {
          const n = g.nick.trim();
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
    const largh = 400;
    const alt = Math.min(680, window.screen.availHeight - 60);
    const sinistra = Math.max(0, window.screen.availWidth - largh - 20);
    window.open(
      destinazione,
      "ChatFRisiko60",
      "width=" + largh + ",height=" + alt + ",left=" + sinistra + ",top=40,resizable=yes,scrollbars=yes"
    );
  }
// --- FINE PARTE 1 ---

// --- INIZIO PARTE 2 ---
  function creaWidgetChatEMSF() {
    if (!document.getElementById("btn-msf-fisso")) {
      const linkMSF = document.createElement("a");
      linkMSF.id = "btn-msf-fisso";
      linkMSF.href = URL_MSF;
      linkMSF.target = "_blank";
      linkMSF.rel = "noopener";
      linkMSF.innerHTML = "&#10084;&#65039; Sostieni MSF";
      linkMSF.title = "Gioco 100% gratuito e senza pubblicita: sostieni Medici Senza Frontiere";
      linkMSF.style.cssText = "position:fixed; bottom:10px; left:10px; z-index:9990; background:#cc0000; color:#ffffff; border:2px solid #ffffff; border-radius:8px; padding:7px 12px; font-weight:bold; font-size:12px; text-decoration:none; box-shadow:0 4px 12px rgba(0,0,0,0.4);";
      document.body.appendChild(linkMSF);
    }

    const sidePanel = document.getElementById("side-panel");
    if (!sidePanel || document.getElementById("box-chat-integrata")) return;

    sidePanel.style.display = "flex";
    sidePanel.style.flexDirection = "column";

    const box = document.createElement("div");
    box.id = "box-chat-integrata";
    box.style.cssText = "margin-top:auto; padding-top:10px; width:100%;";

    const btnChat = document.createElement("button");
    btnChat.type = "button";
    btnChat.innerHTML = "&#128172; Apri Chat Multilingue<br><small style='font-weight:normal; color:#94a3b8;'>Stanza F-Risiko-60</small>";
    btnChat.style.cssText = "width:100%; background:#0f172a; color:#38bdf8; border:2px solid #38bdf8; border-radius:8px; padding:10px 8px; font-weight:bold; font-size:13px; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.4); line-height:1.3;";
    btnChat.onclick = apriFinestraChat;

    box.appendChild(btnChat);
    sidePanel.appendChild(box);
  }

  window.addEventListener("load", creaWidgetChatEMSF);
})();
