"use strict";
function admin(history) {
  var s = db.state,
    locked = !!(s.deck || s.closed),
    disabled = locked ? " disabled" : "",
    fields = [];
  function input(key, label, lock) {
    fields.push(key);
    var type = typeof s[key],
      bool = type === "boolean";
    return (
      "<label>" +
      label +
      '<input id="f-' +
      key +
      '" type="' +
      (bool ? "checkbox" : type === "number" ? "number" : "text") +
      '" ' +
      (bool
        ? s[key]
          ? "checked"
          : ""
        : 'value="' +
          esc(key === "price" ? (s.price / 100).toFixed(2) : s[key]) +
          '"') +
      (key === "price" ? ' step="0.01"' : "") +
      (key === "requirePayment" && s.paid
        ? " disabled"
        : lock
          ? disabled
          : "") +
      "></label>"
    );
  }
  function options(items, current) {
    return items
      .map(function (v) {
        return (
          "<option" +
          (v === current ? " selected" : "") +
          ">" +
          esc(v) +
          "</option>"
        );
      })
      .join("");
  }
  function section(name, body, open) {
    return (
      "<details" +
      (open ? " open" : "") +
      "><summary>" +
      name +
      "</summary>" +
      body +
      "</details>"
    );
  }
  show(
    '<h2>Réglages</h2><button id="save">Enregistrer</button><button id="close">Fermer</button><button id="mode">' +
      (demo ? "Retour au réel" : "Mode démonstration") +
      '</button><div id="metrics">' +
      summary(s) +
      "</div>" +
      (s.paid
        ? "<p>Paiement validé. Terminez ce tour avant de clôturer ou remplacer la session.</p>"
        : s.closed
          ? "Session clôturée."
          : '<button id="stop">Clôturer la session</button>') +
      (demo && !s.closed && !s.paid && stats(s).gifts
        ? '<button id="simulate">Simuler jusqu’au dernier gain</button>'
        : "") +
      section(
        "Participations et cadeau",
        (locked
          ? "<p>La session a commencé. Prix et répartition verrouillés.</p>"
          : "") +
          input("price", "Prix (€)", true) +
          input("total", "Participations prévues", true) +
          input("prizes", "Gains", true) +
          input("gift", "Cadeau commun (facultatif)", true) +
          '<p id="estimate"></p>' +
          input("requirePayment", "Exiger « Paiement reçu » avant chaque tour")
      ) +
      section(
        "Affichage et son",
        input("school", "École") +
          input("title", "Titre") +
          '<label>Thème<select id="theme">' +
          options(["Noël", "Fête de fin d’année", "Neutre"], s.theme) +
          "</select></label>" +
          input("timeA", "Rotation (s)") +
          input("sound", "Son") +
          input("volume", "Volume (%)") +
          input("confetti", "Confettis") +
          input("counters", "Compteurs publics") +
          input("showOdds", "Probabilité publique")
      ) +
      section(
        "Historique · " + s.log.length,
        '<select id="filter" aria-label="Filtrer">' +
          options(filters, filters[0]) +
          '</select><button id="filtered">Exporter la sélection CSV</button><div id="list"></div>',
        history
      ) +
      section(
        "Sauvegardes et réinitialisation",
        '<button id="resultats">Résultats CSV</button><button id="session">Session JSON</button><button id="avant">Copie précédente</button><button id="archive">Archive ancienne version</button><fieldset' +
          (s.paid ? " disabled" : "") +
          '><label>Restaurer un fichier JSON<input id="file" type="file" accept=".json,application/json"></label><textarea id="json" aria-label="Coller une sauvegarde"></textarea><button id="import">Restaurer</button><button class="danger" id="reset">Réinitialiser ' +
          (demo ? "la démonstration" : "la session réelle") +
          "</button></fieldset>"
      )
  );
  function read() {
    var next = clone(s);
    fields.forEach(function (k) {
      var el = $("f-" + k);
      if (el.disabled) return;
      if (typeof s[k] === "number") check(el.value !== "", "Valeur manquante.");
      if (k === "price") {
        check(
          /^\d+(\.\d{1,2})?$/.test(el.value),
          "Prix attendu en euros avec deux décimales au maximum."
        );
        next.price = Math.round(Number(el.value) * 100);
      } else
        next[k] =
          typeof s[k] === "boolean"
            ? el.checked
            : typeof s[k] === "number"
              ? Number(el.value)
              : el.value.trim();
    });
    next.theme = $("theme").value;
    return validate(next);
  }
  function preview() {
    try {
      var next = read();
      $("estimate").textContent =
        "Chance initiale : " +
        percent(next.prizes / next.total) +
        " · Maximum théorique : " +
        money(next.total * next.price);
    } catch (e) {
      $("estimate").textContent = e.message;
    }
  }
  fields.forEach(function (k) {
    $("f-" + k).oninput = preview;
  });
  preview();
  function exit() {
    closePanel();
    render();
  }
  $("save").onclick = function () {
    attempt(function () {
      db.commit(read());
      exit();
    });
  };
  $("close").onclick = exit;
  $("mode").onclick = mode;
  if ($("stop")) $("stop").onclick = manualClose;
  if ($("simulate"))
    $("simulate").onclick = function () {
      if (
        !confirm(
          "Terminer la démonstration en simulant les tours jusqu’au dernier cadeau ?"
        )
      )
        return;
      attempt(function () {
        db.change(function (next) {
          check(next.demo);
          if (!next.deck) prepare(next);
          var end = next.deck.lastIndexOf(true);
          while (next.log.length <= end) {
            if (next.requirePayment) authorize(next);
            launch(next);
            finish(next);
          }
        });
        exit();
      });
    };
  function refresh() {
    $("list").innerHTML =
      records(s, $("filter").selectedIndex)
        .reverse()
        .map(function (r) {
          return (
            '<div class="row">N° ' +
            r.id +
            " · " +
            new Date(r.date).toLocaleString("fr-FR") +
            " · " +
            money(r.amount) +
            " · " +
            r.result +
            " · Cumul théorique : " +
            money(r.revenue) +
            "</div>"
          );
        })
        .join("") || "<p>Aucune participation.</p>";
  }
  $("filter").onchange = refresh;
  refresh();
  $("filtered").onclick = function () {
    output(
      "selection",
      function () {
        admin(true);
      },
      $("filter").selectedIndex
    );
  };
  $("archive").hidden = legacyData(db.key) === null;
  ["archive", "resultats", "session", "avant"].forEach(function (k) {
    $(k).onclick = function () {
      output(k, function () {
        admin(false);
      });
    };
  });
  $("file").onchange = function () {
    if (!this.files.length) return;
    var reader = new FileReader(),
      area = $("json");
    area.value = "";
    reader.onload = function () {
      area.value = reader.result;
    };
    reader.onerror = function () {
      alert("Lecture impossible.");
    };
    reader.readAsText(this.files[0]);
  };
  $("import").onclick = function () {
    attempt(function () {
      if (db.replace(decode($("json").value))) exit();
    });
  };
  $("reset").onclick = function () {
    attempt(function () {
      if (db.replace(initial(demo))) exit();
    });
  };
}
