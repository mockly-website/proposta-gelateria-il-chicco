(function () {
  'use strict';
  var ridotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Aperto ora (orari Google Maps 11/12/2026: 9–24 tutti i giorni; DA CONFERMARE) ---- */
  var APRE = 9, CHIUDE = 24;
  function oraRoma() {
    var o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false })
      .formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
    var m = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { g: m[o.weekday], h: (+o.hour % 24) + (+o.minute) / 60 };
  }
  function aggiornaStato(forza) {
    var t = forza || oraRoma();
    var aperto = t.h >= APRE && t.h < CHIUDE;
    var msg = aperto ? 'Aperto ora · chiude a mezzanotte' : (t.h < APRE ? 'Chiuso ora · apre alle 9:00' : 'Chiuso ora · riapre domani alle 9:00');
    document.querySelectorAll('[data-stato]').forEach(function (el) {
      el.classList.toggle('aperto', aperto);
      el.classList.toggle('chiuso', !aperto);
      el.querySelector('[data-stato-testo]').textContent = el.hasAttribute('data-corto') ? (aperto ? 'Aperto ora' : 'Chiuso ora') : msg;
    });
    document.querySelectorAll('[data-giorni] li').forEach(function (li) {
      var oggi = +li.getAttribute('data-g') === t.g;
      li.classList.toggle('oggi', oggi);
      if (oggi) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  window.__chiccoStato = aggiornaStato; // utile per provare gli orari
  aggiornaStato();
  setInterval(function () { aggiornaStato(); }, 60000);

  /* ---- La coppetta ---- */
  var NS = 'http://www.w3.org/2000/svg';
  var NOMI = { cioccolato: 'Cioccolato', crema: 'Crema', amarena: 'Amarena', cremino: 'Cremino', giorno: 'Gusto del giorno (da confermare)' };
  var COL = { cioccolato: '#4a2616', crema: '#FFE7B0', amarena: '#8c1030', cremino: '#d8a468', giorno: 'none' };
  var MAX = 3, Y = [262, 180, 98];
  var scelti = [];
  var gScoops = document.querySelector('[data-scoops]');
  var esito = document.querySelector('[data-esito]');
  var svuota = document.querySelector('[data-svuota]');
  var bottoni = [].slice.call(document.querySelectorAll('.gusto'));
  var SKIRT = 'M-74 10C-74-40-40-70 0-70C40-70 74-40 74 10Q74 22 62 22Q52 34 40 22Q28 32 16 22Q4 34-8 22Q-20 32-32 22Q-44 34-56 22Q-74 22-74 10Z';

  function crea(id) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'pallina');
    g.dataset.g = id;
    var d = document.createElementNS(NS, 'g');
    d.setAttribute('class', 'dentro');
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', SKIRT);
    p.setAttribute('fill', COL[id]);
    p.setAttribute('stroke', '#170808');
    p.setAttribute('stroke-width', '5');
    p.setAttribute('stroke-linejoin', 'round');
    if (id === 'giorno') { p.setAttribute('stroke-dasharray', '9 8'); p.setAttribute('fill', '#F40808'); p.setAttribute('fill-opacity', '.35'); }
    d.appendChild(p);
    if (id === 'giorno') {
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('y', '8');
      t.setAttribute('font-family', 'Unbounded,sans-serif'); t.setAttribute('font-weight', '800');
      t.setAttribute('font-size', '34'); t.setAttribute('fill', '#170808'); t.textContent = '?';
      d.appendChild(t);
    } else {
      var h = document.createElementNS(NS, 'path'); // riflesso a pennellata
      h.setAttribute('d', 'M-42-34Q-30-52-8-56'); h.setAttribute('fill', 'none');
      h.setAttribute('stroke', id === 'crema' || id === 'cremino' ? '#fff' : '#FFF4EA'); h.setAttribute('stroke-opacity', '.55');
      h.setAttribute('stroke-width', '6'); h.setAttribute('stroke-linecap', 'round');
      d.appendChild(h);
    }
    g.appendChild(d);
    return g;
  }
  function posiziona() {
    [].slice.call(gScoops.children).forEach(function (g) {
      var i = scelti.indexOf(g.dataset.g);
      if (i < 0) return;
      g.style.transform = 'translate(150px,' + Y[i] + 'px)';
    });
  }
  function testo() {
    if (!scelti.length) return 'Tocca un gusto: la coppetta si riempie (fino a 3 palline).';
    var lista = scelti.map(function (s) { return NOMI[s]; }).join(' + ');
    return scelti.length === MAX ? 'Coppetta piena: ' + lista + '. Ora passa a trovarci.' : 'La tua coppetta: ' + lista + '.';
  }
  function aggiorna() {
    bottoni.forEach(function (b) {
      var on = scelti.indexOf(b.dataset.gusto) > -1;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.disabled = !on && scelti.length >= MAX;
    });
    esito.textContent = testo();
    svuota.hidden = !scelti.length;
    posiziona();
  }
  function toggle(id) {
    var i = scelti.indexOf(id);
    if (i > -1) {
      scelti.splice(i, 1);
      var g = gScoops.querySelector('[data-g="' + id + '"]');
      if (g) {
        if (ridotto) g.remove(); else { g.classList.add('esce'); setTimeout(function () { g.remove(); }, 230); }
      }
    } else if (scelti.length < MAX) {
      scelti.push(id);
      gScoops.appendChild(crea(id));
    }
    aggiorna();
  }
  bottoni.forEach(function (b) { b.addEventListener('click', function () { toggle(b.dataset.gusto); }); });
  svuota.addEventListener('click', function () {
    scelti.slice().forEach(toggle);
    bottoni[0].focus();
  });

  /* ---- Scroll: variabile --p per elemento, cuore del cono, barra fissa, foto a colori ---- */
  var sc = [].slice.call(document.querySelectorAll('[data-sc]'));
  var cono = document.querySelector('[data-cono]');
  var tS = [].slice.call(document.querySelectorAll('.tratto-s'));
  var barra = document.querySelector('[data-barra]');
  var gioco = document.getElementById('top');
  var foto = [].slice.call(document.querySelectorAll('.ph'));
  var vh = window.innerHeight, tick = false;

  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function frame() {
    tick = false;
    vh = window.innerHeight;
    if (!ridotto) {
      sc.forEach(function (el) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--p', clamp((vh - r.top) / (vh * 0.75)).toFixed(3));
      });
    }
    var rc = cono.getBoundingClientRect();
    var pc = ridotto ? 1 : clamp((vh * 0.95 - rc.top) / (rc.height * 0.8));
    tS.forEach(function (t) {
      var a = t.dataset.s === 'a';
      var q = a ? clamp(pc * 2) : clamp(pc * 2 - 1);
      t.style.strokeDashoffset = (1 - q).toFixed(3);
    });
    barra.classList.toggle('su', gioco.getBoundingClientRect().bottom < vh * 0.2);
    foto.forEach(function (f) {
      var r = f.getBoundingClientRect(), c = r.top + r.height / 2;
      f.classList.toggle('colore', ridotto || (c > vh * 0.2 && c < vh * 0.8));
    });
  }
  function chiedi() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', chiedi, { passive: true });
  window.addEventListener('resize', chiedi);
  window.addEventListener('orientationchange', chiedi);
  frame();
})();
