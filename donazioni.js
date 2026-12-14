/* donazioni.js - Pulsanti donazioni Sanita, Conoscenza e Pace */
(function () {
  const p = String.fromCharCode(46);
  const URL_SANITA = "https://www" + p + "medicisenzafrontiere" + p + "it";
  const URL_CONOSCENZA = "https://donate" + p + "wikimedia" + p + "org";
  const URL_PACE = "https://www" + p + "emergency" + p + "it";

  function creaPulsante(testoHtml, url, colore, titolo) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("data-ui", "");
    link.innerHTML = testoHtml;
    link.title = titolo;
    link.style.cssText = "background:" + colore + "; color:#ffffff; border:2px solid #ffffff; border-radius:8px; padding:6px 10px; font-weight:bold; font-size:12px; text-decoration:none; box-shadow:0 4px 10px rgba(0,0,0,0.4); display:inline-block;";
    return link;
  }

  function mostraDonazioni() {
    if (document.getElementById("box-donazioni-fisso")) return;
    const box = document.createElement("div");
    box.id = "box-donazioni-fisso";
    box.style.cssText = "position:fixed; bottom:10px; left:10px; z-index:9990; display:flex; gap:8px; flex-wrap:wrap;";

    box.appendChild(creaPulsante("&#10084; Sanit&agrave; (MSF)", URL_SANITA, "#15803d", "Sostieni Medici Senza Frontiere"));
    box.appendChild(creaPulsante("&#128218; Conoscenza (Wikipedia)", URL_CONOSCENZA, "#b91c1c", "Sostieni Wikipedia"));
    box.appendChild(creaPulsante("&#128330; Pace (Emergency)", URL_PACE, "#1d4ed8", "Sostieni Emergency"));

    document.body.appendChild(box);
  }

  window.addEventListener("load", mostraDonazioni);
})();
