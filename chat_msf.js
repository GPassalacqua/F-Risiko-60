/* Chat_msf.js */

(function () {
  const URL_CHAT = "https://onrender.com";
  const URL_MSF = "https://medicisenzafrontiere.it";
  let nickCorrente = "";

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

  function costruisciUrlChat() {
    const nick = trovaNickUmano();
    const parametri = new URLSearchParams({ stanza: "F-Risiko-60" });
    if (nick) parametri.set("nick", nick);
    return URL_CHAT + "/?" + parametri.toString();
  }
  
  // --- INIZIO PARTE 2 ---
  function creaWidgetChatEMSF() {
    if (!document.getElementById("btn-msf-fisso")) {
      const linkMSF = document.createElement("a");
      linkMSF.id = "btn-msf-fisso";
      linkMSF.href = URL_MSF;
      linkMSF.target = "_blank";
      linkMSF.rel = "noopener";
      linkMSF.innerHTML = "?? Sostieni MSF";
      linkMSF.title = "Gioco 100% gratuito e senza pubblicità: sostieni Medici Senza Frontiere";
      linkMSF.style.cssText = "position:fixed; bottom:10px; left:10px; z-index:9990; background:#cc0000; color:#ffffff; border:2px solid #ffffff; border-radius:8px; padding:7px 12px; font-weight:bold; font-size:12px; text-decoration:none; box-shadow:0 4px 12px rgba(0,0,0,0.4);";
      document.body.appendChild(linkMSF);
    }

    const sidePanel = document.getElementById("side-panel");
    if (!sidePanel || document.getElementById("box-chat-integrata")) return;

    sidePanel.style.display = "flex";
    sidePanel.style.flexDirection = "column";
    sidePanel.style.overflowY = "auto";

    const box = document.createElement("div");
    box.id = "box-chat-integrata";
    box.style.cssText = "margin-top:auto; padding-top:8px; width:100%; display:flex; flex-direction:column; flex-shrink:0;";

    const header = document.createElement("div");
    header.style.cssText = "background:#0f172a; color:#38bdf8; padding:6px 10px; border-radius:8px 8px 0 0; border:1px solid #38bdf8; display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:bold;";
    header.innerHTML = '<span>?? Chat F-Risiko-60</span>';

    const btnToggle = document.createElement("button");
    btnToggle.type = "button";
    btnToggle.textContent = "-";
    btnToggle.title = "Riduci o espandi chat";
    btnToggle.style.cssText = "background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; padding:0 7px; cursor:pointer; font-weight:bold;";

    const iframe = document.createElement("iframe");
    iframe.id = "iframe-chat-risiko";
    nickCorrente = trovaNickUmano();
    iframe.src = costruisciUrlChat();
    iframe.allow = "clipboard-write";
    iframe.style.cssText = "width:100%; height:270px; border:1px solid #38bdf8; border-top:none; border-radius:0 0 8px 8px; background:#0f172a;";

    btnToggle.onclick = function () {
      const nascosto = iframe.style.display === "none";
      iframe.style.display = nascosto ? "block" : "none";
      btnToggle.textContent = nascosto ? "-" : "+";
    };

    header.appendChild(btnToggle);
    box.appendChild(header);
    box.appendChild(iframe);
    sidePanel.appendChild(box);

    const btnGioca = document.getElementById("btn-conferma-nick");
    if (btnGioca) {
      btnGioca.addEventListener("click", function () {
        setTimeout(function () {
          const nuovoNick = trovaNickUmano();
          if (nuovoNick && nuovoNick !== nickCorrente) {
            nickCorrente = nuovoNick;
            iframe.src = costruisciUrlChat();
          }
        }, 300);
      });
    }
  }

  window.addEventListener("load", creaWidgetChatEMSF);
})();
