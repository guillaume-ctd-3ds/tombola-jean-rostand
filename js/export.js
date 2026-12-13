"use strict";
var filters = ["Toutes les participations", "Gagnants", "Perdants"];
function records(s, filter) {
  return s.log.filter(function (r) {
    return !filter || r.result === (filter === 1 ? won : lost);
  });
}
function csv(s, filter) {
  function field(value) {
    var t = String(value);
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(t)) t = "'" + t;
    return '"' + t.replace(/"/g, '""') + '"';
  }
  var lines = [
    "Participation;Date UTC;Montant EUR;Résultat;Recettes théoriques cumulées EUR;Mode"
  ];
  records(s, filter).forEach(function (row) {
    lines.push(
      [
        row.id,
        new Date(row.date).toISOString(),
        (row.amount / 100).toFixed(2).replace(".", ","),
        row.result,
        (row.revenue / 100).toFixed(2).replace(".", ","),
        s.demo ? "Démonstration" : "Réel"
      ]
        .map(field)
        .join(";")
    );
  });
  return "\ufeff" + lines.join("\r\n") + "\r\n";
}
function output(type, back, filter) {
  attempt(function () {
    var json = type === "session" || type === "avant",
      data =
        type === "avant"
          ? localStorage.getItem(db.key + ".avant")
          : json
            ? JSON.stringify(db.state)
            : csv(db.state, filter);
    check(data, "Aucune copie avant restauration disponible.");
    if (json) data = backupText(data);
    if (type === "archive") {
      data = legacyExport(db.key);
      json = true;
    }
    show(
      "<h2>Export " +
        (json ? "JSON" : "CSV") +
        '</h2><p>Si le téléchargement est indisponible, sélectionnez et copiez le texte.</p><textarea readonly id="copy"></textarea><p><a id="download">Télécharger</a> <button id="select">Sélectionner</button><button id="return">Retour</button></p>'
    );
    $("copy").value = data;
    $("select").onclick = function () {
      $("copy").focus();
      $("copy").select();
      $("copy").setSelectionRange(0, data.length);
    };
    var url;
    $("return").onclick = function () {
      if (url) URL.revokeObjectURL(url);
      back();
    };
    url = URL.createObjectURL(
      new Blob([data], {
        type: json ? "application/json" : "text/csv;charset=utf-8"
      })
    );
    $("download").href = url;
    $("download").download =
      (demo ? "demo-" : "tombola-") + type + (json ? ".json" : ".csv");
  });
}
