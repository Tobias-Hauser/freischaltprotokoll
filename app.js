// Freischaltprotokoll: 5 Sicherheitsregeln nach DIN VDE 0105-100 Schritt für Schritt dokumentieren
'use strict';
const { $, $$, esc, jetzt, vor, zeit, toast, navAktiv, anlagenListe } = WZ;

const REGELN = [
  { nr: 1, titel: 'Freischalten', text: 'Alle Pole der Anlage von der Versorgung trennen, auch Hilfs- und Fremdeinspeisungen (USV, Rückspeisung, Steuerspannung).',
    felder: [['trennstelle', 'Trennstelle', 'z. B. Hauptschalter -Q0 und Sicherungen -F3', true]],
    haken: [['allpolig', 'Allpolig getrennt, Fremdeinspeisungen geprüft']] },
  { nr: 2, titel: 'Gegen Wiedereinschalten sichern', text: 'Trennstelle mit persönlichem Schloss sichern und Verbotsschild „Nicht schalten, es wird gearbeitet“ anbringen.',
    felder: [['schloss', 'Schloss oder Sicherungsmittel', 'z. B. Schloss Nr. 7, Sicherungseinsätze entnommen', true]],
    haken: [['schild', 'Verbotsschild mit Name und Erreichbarkeit angebracht']] },
  { nr: 3, titel: 'Spannungsfreiheit feststellen', text: 'Mit zweipoligem Spannungsprüfer allpolig an der Arbeitsstelle messen. Prüfer vorher und nachher an einer bekannten Spannungsquelle testen.',
    felder: [['messgeraet', 'Spannungsprüfer', 'z. B. Duspol digital, Nr. 2', true], ['gemessen', 'Gemessen zwischen', 'z. B. L1-L2, L2-L3, L1-L3, L-N, L-PE', false]],
    haken: [['vorher_nachher', 'Prüfer vorher und nachher an bekannter Quelle getestet'], ['spannungsfrei', 'An der Arbeitsstelle allpolig spannungsfrei']] },
  { nr: 4, titel: 'Erden und kurzschließen', text: 'Pflicht über 1 kV. Unter 1 kV nur nötig, wenn die Anlage wieder unter Spannung kommen kann, z. B. Freileitung oder Rückspeisung.',
    wahl: ['erforderlich', [['ja', 'Erforderlich und durchgeführt'], ['nein', 'Nicht erforderlich']]],
    felder: [['begruendung', 'Ausführung oder Begründung', 'z. B. Anlage unter 1 kV, keine Rückspeisung möglich', true]] },
  { nr: 5, titel: 'Benachbarte, unter Spannung stehende Teile abdecken', text: 'Was in der Nähe weiter unter Spannung steht, abdecken oder abschranken, damit es nicht berührt werden kann.',
    wahl: ['erforderlich', [['ja', 'Abgedeckt oder abgeschrankt'], ['nein', 'Keine Teile in der Nähe unter Spannung']]],
    felder: [['massnahme', 'Maßnahme oder Begründung', 'z. B. Isoliermatte über Klemmleiste -X1 (Steuerspannung)', true]] }
];
const ENERGIEN = [['pneumatik', 'Druckluft'], ['hydraulik', 'Hydraulik'], ['mechanisch', 'Mechanisch (Federn, Schwerkraft, Schwungmasse)'], ['thermisch', 'Thermisch (heiße Teile)']];
const WIEDER = [
  ['arbeit_beendet', 'Arbeiten beendet, Arbeitsstelle aufgeräumt, kein Werkzeug in der Anlage'],
  ['personen_informiert', 'Alle Beteiligten haben die Arbeitsstelle verlassen und sind informiert'],
  ['erdung_entfernt', 'Erdung, Kurzschließvorrichtung und Abdeckungen entfernt (oder nicht verwendet)'],
  ['schutz_montiert', 'Schutzabdeckungen und Schutzeinrichtungen wieder montiert'],
  ['schloss_entfernt', 'Schloss und Schild vom Anbringenden selbst entfernt']
];

function demoDaten() {
  const regelnOk = (extra = {}) => ({
    r1: { ok: true, trennstelle: 'Hauptschalter -Q0', allpolig: true },
    r2: { ok: true, schloss: 'Schloss Nr. 3 (T. Hauser)', schild: true },
    r3: { ok: true, messgeraet: 'Duspol digital Nr. 2', gemessen: 'L1-L2, L2-L3, L1-L3, L-PE', vorher_nachher: true, spannungsfrei: true },
    r4: { ok: true, erforderlich: 'nein', begruendung: 'Anlage 400 V, keine Rückspeisung möglich' },
    r5: { ok: true, erforderlich: 'nein', massnahme: 'Keine Teile in der Nähe unter Spannung' }, ...extra });
  const wieder = von => ({ arbeit_beendet: true, personen_informiert: true, erdung_entfernt: true, schutz_montiert: true, schloss_entfernt: true, von, zeit: '' });
  const e = [
    { id: 3, von: 'T. Hauser', erstellt: vor(0, 7, 40), daten: { anlage: 'Förderband 1', ort: 'Halle 2', auftrag: 'Antriebsmotor tauschen, Lager defekt', spannung: '400 V AC',
      anlagenverantwortlicher: 'K. Schmidt (Meister)', arbeitsverantwortlicher: 'T. Hauser', beteiligte: 'M. Becker',
      energien: { mechanisch: true }, restenergie: 'Band gegen Weiterlaufen gesichert, Spannrolle entlastet',
      regeln: regelnOk({ r1: { ok: true, trennstelle: 'Reparaturschalter -Q12 am Motor', allpolig: true } }), status: 'freigeschaltet', freigeschaltet_am: vor(0, 7, 52) } },
    { id: 2, von: 'M. Becker', erstellt: vor(6, 9, 10), daten: { anlage: 'Kompressor 1', ort: 'Technikraum', auftrag: 'Klemme L2 am Motorschutz erneuern', spannung: '400 V AC',
      anlagenverantwortlicher: 'K. Schmidt (Meister)', arbeitsverantwortlicher: 'M. Becker', beteiligte: '',
      energien: { pneumatik: true }, restenergie: 'Kessel über Ablassventil drucklos gemacht, Manometer 0 bar',
      regeln: regelnOk({ r2: { ok: true, schloss: 'Schloss Nr. 5 (M. Becker)', schild: true } }), status: 'abgeschlossen', freigeschaltet_am: vor(6, 9, 18),
      wieder: { ...wieder('M. Becker'), zeit: vor(6, 10, 35), probelauf: 'Probelauf ok, Druck 8 bar nach 4 min' } } },
    { id: 1, von: 'T. Hauser', erstellt: vor(15, 13, 0), daten: { anlage: 'Frequenzumrichter 2', ort: 'Schaltschrank 2', auftrag: 'Lüfter und Kühlkörper reinigen', spannung: '400 V AC',
      anlagenverantwortlicher: 'K. Schmidt (Meister)', arbeitsverantwortlicher: 'T. Hauser', beteiligte: '',
      energien: {}, restenergie: 'Zwischenkreis: 5 min Entladezeit abgewartet, 0 V gemessen',
      regeln: regelnOk({ r5: { ok: true, erforderlich: 'ja', massnahme: 'Isoliermatte über Klemmleiste -X1 (24 V und Fremdspannung)' } }), status: 'abgeschlossen', freigeschaltet_am: vor(15, 13, 9),
      wieder: { ...wieder('T. Hauser'), zeit: vor(15, 14, 2), probelauf: 'Antrieb läuft, keine Fehlermeldung' } } }
  ].map(x => ({ geaendert: x.erstellt, geaendert_von: x.von, ...x }));
  return { eintraege: e, anlagen: [] };
}

const W = WZ.erstelle({
  modul: 'freischalt', recht: 'wartung', demo: demoDaten, route,
  untertitel: 'Arbeiten an elektrischen Anlagen sicher freischalten und dokumentieren',
  demoPruefen: (neu, alt) => { if (alt.status === 'abgeschlossen') throw new Error('Das Protokoll ist abgeschlossen und kann nicht mehr geändert werden'); }
});

const regelnErledigt = d => REGELN.filter(r => d.regeln && d.regeln['r' + r.nr] && d.regeln['r' + r.nr].ok).length;

// ---------- Liste ----------
function ansichtListe() {
  navAktiv('liste');
  const liste = W.daten.eintraege.slice().sort((a, b) => (a.daten.status === 'freigeschaltet' ? 0 : 1) - (b.daten.status === 'freigeschaltet' ? 0 : 1) || b.erstellt.localeCompare(a.erstellt));
  const aktiv = liste.filter(e => e.daten.status === 'freigeschaltet');
  $('#inhalt').innerHTML = `
    <div class="kpis">
      <div class="kpi ${aktiv.length ? 'faellig' : 'ok'}"><b>${aktiv.length}</b><span>Gerade freigeschaltet</span><small>Anlagen, an denen gearbeitet wird</small></div>
      <div class="kpi"><b>${liste.length - aktiv.length}</b><span>Abgeschlossen</span><small>wieder in Betrieb genommen</small></div>
    </div>
    <div class="leiste-aktionen"><span class="meta">Protokolle sind Nachweise und werden nicht gelöscht. Abgeschlossene Protokolle lassen sich nicht mehr ändern.</span>
      ${W.darf() ? '<a class="btn btn-primaer" href="#neu">+ Anlage freischalten</a>' : ''}</div>
    <div class="liste">${liste.map(e => `
      <a class="geraet ${e.daten.status === 'freigeschaltet' ? 'faellig' : 'ok'}" href="#protokoll=${e.id}">
        <span class="gid">FS-${String(e.id).padStart(3, '0')}</span>
        <h3>${esc(e.daten.anlage)}</h3>
        <span class="status ${e.daten.status === 'freigeschaltet' ? 'faellig' : 'ok'}">${e.daten.status === 'freigeschaltet' ? 'Freigeschaltet' : 'Wieder in Betrieb'}</span>
        <span class="meta">${esc(e.daten.auftrag)} · ${esc(e.daten.arbeitsverantwortlicher || e.von)} · ${zeit(e.daten.freigeschaltet_am || e.erstellt)}</span>
      </a>`).join('') || '<div class="karte leer">Noch keine Freischaltungen dokumentiert.</div>'}</div>`;
}

// ---------- Neues Protokoll (Assistent) ----------
function feldHtml(r, f, wert) {
  return `<label>${f[1]}<input name="r${r.nr}_${f[0]}" maxlength="200" ${f[3] ? 'required' : ''} placeholder="${esc(f[2])}" value="${esc(wert || '')}"></label>`;
}
function ansichtNeu() {
  navAktiv('neu');
  if (!W.darf()) { $('#inhalt').innerHTML = '<p class="meta">Zum Freischalten fehlt dir das Recht „Wartungen durchführen“.</p>'; return; }
  $('#inhalt').innerHTML = `
    <form class="formular" id="fF" autocomplete="off">
      <div class="karte"><div class="karte-kopf"><h2>1. Arbeitsauftrag</h2></div><div class="karte-inhalt formular">
        <div class="zwei">
          <label>Anlage<input name="anlage" list="anlagenListe" required maxlength="120" placeholder="z. B. Förderband 1"></label>
          <label>Ort<input name="ort" maxlength="120" placeholder="z. B. Halle 2"></label>
        </div>
        ${anlagenListe('anlagenListe', W.daten.anlagen)}
        <label>Was wird gemacht?<input name="auftrag" required maxlength="300" placeholder="z. B. Antriebsmotor tauschen"></label>
        <div class="drei">
          <label>Spannung<input name="spannung" maxlength="40" value="400 V AC"></label>
          <label>Anlagenverantwortlicher<input name="anlagenverantwortlicher" maxlength="80" placeholder="z. B. Meister, Schichtleitung"></label>
          <label>Arbeitsverantwortlicher<input name="arbeitsverantwortlicher" maxlength="80" required value="${esc(W.modus === 'server' ? W.ich.name : '')}"></label>
        </div>
        <label>Weitere Beteiligte<input name="beteiligte" maxlength="200" placeholder="optional"></label>
      </div></div>

      <div class="karte abschnitt"><div class="karte-kopf"><h2>2. Die 5 Sicherheitsregeln</h2><span class="meta" id="fortschritt">0 von 5</span></div><div class="karte-inhalt">
        <p class="meta" style="margin-top:0">Der Reihe nach abarbeiten. Eine Regel gilt erst als erledigt, wenn alle Pflichtangaben ausgefüllt und alle Haken gesetzt sind.</p>
        ${REGELN.map(r => `<div class="regel" id="regel${r.nr}">
          <div class="regel-nr">${r.nr}</div>
          <div><h4>${r.titel}</h4><p>${r.text}</p><div class="formular">
            ${r.wahl ? `<div class="wahl">${r.wahl[1].map(o => `<label><input type="radio" name="r${r.nr}_${r.wahl[0]}" value="${o[0]}" required> ${o[1]}</label>`).join('')}</div>` : ''}
            ${(r.felder || []).map(f => feldHtml(r, f)).join('')}
            ${(r.haken || []).map(h => `<label class="haken"><input type="checkbox" name="r${r.nr}_${h[0]}"> ${h[1]}</label>`).join('')}
          </div></div></div>`).join('')}
      </div></div>

      <div class="karte abschnitt"><div class="karte-kopf"><h2>3. Weitere Energien</h2><span class="meta">falls vorhanden</span></div><div class="karte-inhalt formular">
        <div class="chips">${ENERGIEN.map(en => `<label class="haken" style="margin-right:14px"><input type="checkbox" name="en_${en[0]}"> ${en[1]}</label>`).join('')}</div>
        <label>Wie wurde die Restenergie abgebaut?<input name="restenergie" maxlength="300" placeholder="z. B. Druckluft abgesperrt und entlüftet, Zylinder in Endlage gesichert"></label>
      </div></div>

      <div class="hinweis-box warn abschnitt" id="sperre">Erst wenn alle fünf Regeln erledigt sind, darf gearbeitet werden.</div>
      <div class="zeile abschnitt"><button class="btn btn-primaer" type="submit" id="btnFrei" disabled>Freischaltung bestätigen und Arbeit freigeben</button><a class="btn btn-linie" href="#">Abbrechen</a></div>
    </form>`;
  const form = $('#fF');
  const lesen = () => {
    const fd = new FormData(form), regeln = {};
    for (const r of REGELN) {
      const x = {};
      if (r.wahl) x[r.wahl[0]] = fd.get(`r${r.nr}_${r.wahl[0]}`) || '';
      for (const f of r.felder || []) x[f[0]] = String(fd.get(`r${r.nr}_${f[0]}`) || '').trim();
      for (const h of r.haken || []) x[h[0]] = fd.get(`r${r.nr}_${h[0]}`) === 'on';
      x.ok = (!r.wahl || !!x[r.wahl[0]]) && (r.felder || []).every(f => !f[3] || x[f[0]]) && (r.haken || []).every(h => x[h[0]]);
      regeln['r' + r.nr] = x;
    }
    return regeln;
  };
  const pruefen = () => {
    const regeln = lesen();
    let bisher = true;
    for (const r of REGELN) {
      const ok = regeln['r' + r.nr].ok;
      $('#regel' + r.nr).classList.toggle('erledigt', ok && bisher);
      bisher = bisher && ok;
    }
    const n = REGELN.filter(r => regeln['r' + r.nr].ok).length;
    $('#fortschritt').textContent = `${n} von 5`;
    $('#btnFrei').disabled = n < 5;
    $('#sperre').className = 'hinweis-box abschnitt ' + (n < 5 ? 'warn' : 'gut');
    $('#sperre').textContent = n < 5 ? `Noch ${5 - n} Regel${5 - n > 1 ? 'n' : ''} offen. Erst wenn alle fünf erledigt sind, darf gearbeitet werden.` : 'Alle fünf Regeln erledigt. Die Arbeitsstelle ist freigeschaltet.';
  };
  form.addEventListener('input', pruefen); form.addEventListener('change', pruefen);
  form.onsubmit = ev => {
    ev.preventDefault();
    const fd = Object.fromEntries(new FormData(form));
    const regeln = lesen();
    if (REGELN.some(r => !regeln['r' + r.nr].ok)) { toast('Bitte alle fünf Regeln vollständig erledigen', true); return; }
    const daten = {
      anlage: fd.anlage.trim(), ort: (fd.ort || '').trim(), auftrag: fd.auftrag.trim(), spannung: (fd.spannung || '').trim(),
      anlagenverantwortlicher: (fd.anlagenverantwortlicher || '').trim(), arbeitsverantwortlicher: (fd.arbeitsverantwortlicher || '').trim(), beteiligte: (fd.beteiligte || '').trim(),
      energien: Object.fromEntries(ENERGIEN.filter(en => fd['en_' + en[0]] === 'on').map(en => [en[0], true])), restenergie: (fd.restenergie || '').trim(),
      regeln, status: 'freigeschaltet', freigeschaltet_am: jetzt()
    };
    W.ausfuehren(() => W.neu(daten), 'Freischaltung dokumentiert', id => '#protokoll=' + id);
  };
  pruefen();
}

// ---------- Protokoll ----------
function ansichtProtokoll(id) {
  navAktiv('liste');
  const e = W.eintrag(id);
  if (!e) { $('#inhalt').innerHTML = '<p>Protokoll nicht gefunden.</p><a class="link" href="#">← Zur Liste</a>'; return; }
  const d = e.daten, fertig = d.status === 'abgeschlossen';
  const energien = ENERGIEN.filter(en => d.energien && d.energien[en[0]]).map(en => en[1]);
  const regelText = r => {
    const x = (d.regeln || {})['r' + r.nr] || {};
    const teile = [];
    if (r.wahl) teile.push((r.wahl[1].find(o => o[0] === x[r.wahl[0]]) || ['', ''])[1]);
    for (const f of r.felder || []) if (x[f[0]]) teile.push(`${f[1]}: ${x[f[0]]}`);
    for (const h of r.haken || []) if (x[h[0]]) teile.push(h[1]);
    return teile.map(esc).join('<br>');
  };
  $('#inhalt').innerHTML = `
    <div class="zeile nicht-drucken" style="justify-content:space-between;margin-bottom:14px"><a class="link" href="#">← Zur Liste</a>
      <div class="zeile"><button class="btn btn-linie" id="drucken">Drucken oder als PDF speichern</button>
      ${!fertig && W.darf() ? '<button class="btn btn-primaer" id="wieder">Wiedereinschalten</button>' : ''}</div></div>
    ${!fertig ? `<div class="hinweis-box rot nicht-drucken" style="margin-bottom:14px"><b>Anlage freigeschaltet.</b> Nicht einschalten. Wiedereinschalten nur über dieses Protokoll durch ${esc(d.arbeitsverantwortlicher || e.von)}.</div>` : ''}
    <div id="formBereich" class="nicht-drucken"></div>
    <article class="protokoll">
      <div class="p-kopf"><div><h2>Freischaltprotokoll</h2><p class="p-norm">5 Sicherheitsregeln nach DIN VDE 0105-100</p></div>
        <div class="p-nr">FS-${String(e.id).padStart(3, '0')}<br>${esc(W.modus === 'server' ? (W.ich.firma || '') : 'Demo-Betrieb')}</div></div>
      <div class="p-raster">
        <dl class="daten">
          <div><dt>Anlage</dt><dd>${esc(d.anlage)}</dd></div><div><dt>Ort</dt><dd>${esc(d.ort || '–')}</dd></div>
          <div><dt>Arbeitsauftrag</dt><dd>${esc(d.auftrag)}</dd></div><div><dt>Spannung</dt><dd>${esc(d.spannung || '–')}</dd></div>
        </dl>
        <dl class="daten">
          <div><dt>Anlagenverantw.</dt><dd>${esc(d.anlagenverantwortlicher || '–')}</dd></div>
          <div><dt>Arbeitsverantw.</dt><dd>${esc(d.arbeitsverantwortlicher || e.von)}</dd></div>
          <div><dt>Beteiligte</dt><dd>${esc(d.beteiligte || '–')}</dd></div>
          <div><dt>Freigeschaltet</dt><dd>${zeit(d.freigeschaltet_am || e.erstellt)}</dd></div>
        </dl>
      </div>
      <h3>Sicherheitsregeln</h3>
      <table class="tabelle"><thead><tr><th>Nr.</th><th>Regel</th><th>Durchführung</th><th>Erledigt</th></tr></thead><tbody>
        ${REGELN.map(r => `<tr><td class="zahl">${r.nr}</td><td><b>${r.titel}</b></td><td>${regelText(r)}</td><td class="bewertung ${(d.regeln['r' + r.nr] || {}).ok ? 'gut' : 'schlecht'}">${(d.regeln['r' + r.nr] || {}).ok ? 'Ja' : 'Nein'}</td></tr>`).join('')}
      </tbody></table>
      ${energien.length || d.restenergie ? `<h3>Weitere Energien</h3><p>${esc(energien.join(', ') || 'Keine')}${d.restenergie ? '. ' + esc(d.restenergie) : ''}</p>` : ''}
      <h3>Wiedereinschalten</h3>
      ${fertig ? `<table class="tabelle"><tbody>${WIEDER.map(w => `<tr><td>${w[1]}</td><td class="bewertung ${d.wieder[w[0]] ? 'gut' : 'schlecht'}">${d.wieder[w[0]] ? 'Ja' : 'Nein'}</td></tr>`).join('')}</tbody></table>
        <p>${d.wieder.probelauf ? 'Probelauf: ' + esc(d.wieder.probelauf) + '. ' : ''}Wieder eingeschaltet am ${zeit(d.wieder.zeit)} durch ${esc(d.wieder.von)}.</p>`
        : '<p>Noch nicht wieder eingeschaltet.</p>'}
      <div class="p-ergebnis">
        <div class="p-box ${fertig ? 'gut' : 'schlecht'}"><span>Status</span><b>${fertig ? 'Wieder in Betrieb' : 'Freigeschaltet'}</b></div>
        <div class="p-box"><span>Dokumentiert von</span><b style="font-size:1.2rem">${esc(e.von)}</b></div>
      </div>
      <div class="p-unterschrift"><div>Datum, Unterschrift Arbeitsverantwortlicher</div><div>Datum, Unterschrift Anlagenverantwortlicher</div></div>
    </article>`;
  $('#drucken').onclick = () => window.print();
  if ($('#wieder')) $('#wieder').onclick = () => {
    $('#formBereich').innerHTML = `<div class="karte" style="margin-bottom:14px"><div class="karte-kopf"><h3>Wiedereinschalten</h3></div>
      <form class="karte-inhalt formular" id="fW">
        ${WIEDER.map(w => `<label class="haken"><input type="checkbox" name="${w[0]}"> ${w[1]}</label>`).join('')}
        <label>Probelauf und Bemerkung<input name="probelauf" maxlength="300" placeholder="z. B. Probelauf ok, Drehrichtung geprüft"></label>
        <div class="zeile"><button class="btn btn-primaer" id="btnW" disabled>Anlage wieder einschalten</button><button type="button" class="btn btn-linie" id="abbr">Abbrechen</button></div>
      </form></div>`;
    const f = $('#fW');
    f.onchange = () => { $('#btnW').disabled = !WIEDER.every(w => f[w[0]].checked); };
    $('#abbr').onclick = () => { $('#formBereich').innerHTML = ''; };
    f.onsubmit = ev => {
      ev.preventDefault();
      if (!WIEDER.every(w => f[w[0]].checked)) { toast('Bitte alle Punkte bestätigen', true); return; }
      const wieder = { ...Object.fromEntries(WIEDER.map(w => [w[0], true])), probelauf: f.probelauf.value.trim(), zeit: jetzt(), von: W.name() };
      W.ausfuehren(() => W.aendern(e.id, { ...d, status: 'abgeschlossen', wieder }), 'Anlage wieder in Betrieb, Protokoll abgeschlossen');
    };
  };
}

function route() {
  if (!W.modus) {
    navAktiv('');
    W.startseite(`<p class="kennung">Modul WZ-07</p><h2>Sicher freischalten, sauber dokumentiert</h2>
      <p>Bevor an einer elektrischen Anlage gearbeitet wird, führt das Protokoll durch die fünf Sicherheitsregeln. Gearbeitet werden darf erst, wenn alle fünf erledigt sind. Am Ende wird das Wiedereinschalten genauso abgehakt.</p>
      <ul><li>Die 5 Regeln in fester Reihenfolge mit Pflichtangaben</li><li>Schloss-Nummer, Spannungsprüfer und Messpunkte im Nachweis</li><li>Weitere Energien wie Druckluft oder Federn</li><li>Wiedereinschalten mit Checkliste</li><li>Druckfertiges Protokoll, nachträglich nicht änderbar</li></ul>`);
    return;
  }
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'neu') ansichtNeu();
  else if (h.startsWith('protokoll=')) ansichtProtokoll(h.slice(10));
  else ansichtListe();
  window.scrollTo(0, 0);
}
W.start();
