// GUDEX · lista de jogos puxada automaticamente das releases (via função "catalogo" no Supabase)
(function () {
  "use strict";

  var API = "https://misuctiafrovjtnznaej.supabase.co/functions/v1/catalogo";
  var IMG_OK = /^https:\/\/misuctiafrovjtnznaej\.supabase\.co\//;
  var lista = document.getElementById("lista-jogos");
  var status = document.getElementById("status-jogos");
  var discordHref = document.querySelector("[data-discord]").getAttribute("href");

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function preco(v) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function card(g) {
    var c = el("article", "card game");

    var imgs = (g.images || []).filter(function (u) { return IMG_OK.test(u); });
    var media = el("div", "game-media");
    var main = el("img");
    main.alt = g.title;
    main.loading = "lazy";
    main.decoding = "async";
    if (imgs.length) main.src = imgs[0];
    else media.classList.add("sem-foto");
    media.appendChild(main);
    if (g.version) media.appendChild(el("span", "game-ver", "v" + g.version));
    c.appendChild(media);

    if (imgs.length > 1) {
      var thumbs = el("div", "game-thumbs");
      imgs.slice(0, 6).forEach(function (u, i) {
        var b = el("button", i === 0 ? "ativo" : "");
        b.type = "button";
        b.setAttribute("aria-label", "Foto " + (i + 1) + " de " + g.title);
        var t = el("img");
        t.src = u; t.alt = ""; t.loading = "lazy";
        b.appendChild(t);
        b.addEventListener("click", function () {
          main.src = u;
          thumbs.querySelectorAll("button").forEach(function (x) { x.classList.remove("ativo"); });
          b.classList.add("ativo");
        });
        thumbs.appendChild(b);
      });
      c.appendChild(thumbs);
    }

    var body = el("div", "game-body");
    body.appendChild(el("h3", null, g.title));
    if (g.description) body.appendChild(el("p", "game-desc", g.description));
    body.appendChild(el("div", "game-price", g.price ? preco(g.price) : "Em breve"));

    var acts = el("div", "game-actions");
    var comprar = el("a", "btn", g.price ? "Comprar no Discord" : "Avise-me no Discord");
    comprar.href = discordHref;
    comprar.target = "_blank";
    comprar.rel = "noopener noreferrer";
    acts.appendChild(comprar);
    body.appendChild(acts);

    c.appendChild(body);
    return c;
  }

  fetch(API, { headers: { Accept: "application/json" } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      var games = (d && d.games) || [];
      lista.textContent = "";
      if (!games.length) { status.textContent = "Novos jogos chegando em breve."; return; }
      status.hidden = true;
      games.forEach(function (g) { lista.appendChild(card(g)); });
    })
    .catch(function () {
      status.textContent = "Não foi possível carregar os jogos agora. Tente de novo em instantes.";
    });
})();
