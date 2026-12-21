(function () {
  'use strict';
  var CV = window.CV || { concertos: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* Header: solid after the hero */
  var topo = $('#topo');
  var hero = $('.hero');
  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver(function (e) {
      topo.classList.toggle('solido', !e[0].isIntersecting);
    }, { rootMargin: '-68px 0px 0px 0px' }).observe(hero);
  } else { topo.classList.add('solido'); }

  /* Hero: crossfade between group photos */
  (function () {
    var fotos = [].slice.call(document.querySelectorAll('#hero-fotos img'));
    var leg = $('#hero-legenda'), pausa = $('#hero-pausa');
    if (fotos.length < 2) return;
    var i = 0, timer = null, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function mostra(n) {
      fotos[i].classList.remove('ativa');
      i = (n + fotos.length) % fotos.length;
      fotos[i].classList.add('ativa');
      leg.textContent = fotos[i].dataset.legenda;
    }
    function inicia() { parar(); timer = setInterval(function () { mostra(i + 1); }, 6500); }
    function parar() { if (timer) clearInterval(timer); timer = null; }
    function setPausa(p) {
      pausa.setAttribute('aria-pressed', p ? 'true' : 'false');
      pausa.setAttribute('aria-label', p ? 'Retomar a passagem de fotografias' : 'Pausar a passagem de fotografias');
      p ? parar() : inicia();
    }
    pausa.addEventListener('click', function () { setPausa(pausa.getAttribute('aria-pressed') !== 'true'); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) parar(); else if (pausa.getAttribute('aria-pressed') !== 'true') inicia();
    });
    setPausa(reduz);
  })();

  /* YouTube: load the player only when asked (youtube-nocookie) */
  var yt = $('#video-yt .video__capa');
  if (yt) yt.addEventListener('click', function () {
    /* O YouTube exige a origem do site (erro 153 sem ela): aberto como ficheiro local,
       o vídeo abre no YouTube; num servidor (http/https) toca aqui. */
    if (!/^https?:$/.test(location.protocol) || window.self !== window.top) {
      window.open('https://youtu.be/' + yt.dataset.yt, '_blank', 'noopener');
      return;
    }
    var f = document.createElement('iframe');
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = 'https://www.youtube-nocookie.com/embed/' + yt.dataset.yt + '?autoplay=1&rel=0&origin=' + encodeURIComponent(location.origin);
    f.title = 'Besame Mucho, Camerata Virtuosa';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    yt.replaceWith(f);
    f.focus();
  });

  /* Mobile menu */
  var btn = $('#menu-btn'), menu = $('#menu');
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.classList.toggle('aberto', open);
    topo.classList.toggle('menu-aberto', open);
  }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) { setMenu(false); btn.focus(); } });

  /* Photo list */
  var todas = [], porConcerto = CV.concertos.map(function (c) {
    return c.fotos.map(function (f, n) {
      return { c: c, src: 'fotos/' + c.id + '/' + f[0] + '-g.jpg', mini: 'fotos/' + c.id + '/' + f[0] + '-p.jpg', w: f[1], h: f[2], n: n + 1 };
    });
  });
  /* "Todas" alterna entre concertos para mostrar a variedade de palcos */
  for (var r = 0, resta = true; resta; r++) {
    resta = false;
    porConcerto.forEach(function (l) { if (l[r]) { todas.push(l[r]); resta = true; } });
  }

  function legenda(c) { return c.titulo + ', ' + c.dataTexto; }
  /* Descrição da fotografia (alt) para leitores de ecrã e motores de pesquisa */
  function descricao(c, n) { return 'Camerata Virtuosa em concerto: ' + c.titulo + ', ' + c.dataTexto + ' (fotografia ' + n + ' de ' + c.fotos.length + ')'; }

  /* Concert timeline */
  var percurso = $('#percurso');
  CV.concertos.forEach(function (c) {
    var li = document.createElement('li');
    li.className = 'concerto';
    var fotos = c.destaque.map(function (i) {
      var f = c.fotos[i];
      return '<button type="button" data-c="' + c.id + '" data-i="' + i + '" aria-label="Ampliar fotografia de ' + c.titulo + '">' +
        '<img src="fotos/' + c.id + '/' + f[0] + '-p.jpg" alt="' + descricao(c, i + 1) + '" loading="lazy" width="' + f[1] + '" height="' + f[2] + '"></button>';
    }).join('');
    li.innerHTML =
      '<div class="concerto__data"><span class="concerto__dia">' + c.dia + '</span><span class="concerto__mes">' + c.mes + '</span></div>' +
      '<div class="concerto__info">' +
        '<h3>' + c.titulo + '</h3><p>' + c.texto + '</p>' +
        '<button type="button" class="concerto__ver" data-filtro="' + c.id + '">Ver as ' + c.fotos.length + ' fotografias</button>' +
      '</div>' +
      '<div class="concerto__fotos' + (c.destaque.length === 2 ? ' concerto__fotos--2' : '') + '">' + fotos + '</div>';
    percurso.appendChild(li);
  });
  percurso.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.filtro) {
      filtrar(b.dataset.filtro);
      $('#galeria').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    var c = CV.concertos.filter(function (x) { return x.id === b.dataset.c; })[0];
    var lista = todas.filter(function (x) { return x.c === c; });
    abrir(lista, +b.dataset.i, b);
  });

  /* Gallery */
  var filtros = $('#filtros'), mosaico = $('#mosaico'), mais = $('#mais');
  var POR_PAGINA = matchMedia('(max-width: 640px)').matches ? 12 : 24, filtroAtual = 'todas', visiveis = POR_PAGINA, listaAtual = todas;
  var opcoes = [{ id: 'todas', nome: 'Todas', n: todas.length }].concat(CV.concertos.map(function (c) {
    return { id: c.id, nome: c.curto, n: c.fotos.length };
  }));
  filtros.innerHTML = opcoes.map(function (o) {
    return '<button type="button" class="filtro" data-f="' + o.id + '" aria-pressed="' + (o.id === 'todas') + '">' + o.nome + '<small>' + o.n + '</small></button>';
  }).join('');
  filtros.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) filtrar(b.dataset.f); });

  function filtrar(id) {
    filtroAtual = id; visiveis = POR_PAGINA;
    filtros.querySelectorAll('.filtro').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === id ? 'true' : 'false'); });
    desenhar();
  }
  function desenhar() {
    listaAtual = filtroAtual === 'todas' ? todas : todas.filter(function (f) { return f.c.id === filtroAtual; });
    mosaico.innerHTML = listaAtual.slice(0, visiveis).map(function (f, i) {
      return '<li><button type="button" data-i="' + i + '" aria-label="Ampliar fotografia: ' + legenda(f.c) + '">' +
        '<img src="' + f.mini + '" alt="' + descricao(f.c, f.n) + '" loading="lazy" width="' + f.w + '" height="' + f.h + '"></button></li>';
    }).join('');
    mais.hidden = visiveis >= listaAtual.length;
  }
  mais.addEventListener('click', function () { visiveis += POR_PAGINA; desenhar(); });
  mosaico.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) abrir(listaAtual, +b.dataset.i, b); });
  desenhar();

  /* Lightbox */
  var caixa = $('#caixa'), fig = $('#caixa-fig'), leg = $('#caixa-leg');
  var img = document.createElement('img');
  img.alt = '';
  fig.insertBefore(img, leg);
  var lista = [], idx = 0, origem = null;
  function mostrar() {
    var f = lista[idx];
    img.src = f.src; img.width = f.w; img.height = f.h;
    img.alt = descricao(f.c, f.n);
    leg.textContent = legenda(f.c) + '  ·  ' + (idx + 1) + ' de ' + lista.length;
    [lista[idx + 1], lista[idx - 1]].forEach(function (p) { if (p) { var pre = new Image(); pre.src = p.src; } });
  }
  function abrir(l, i, el) {
    lista = l; idx = i; origem = el; mostrar();
    if (caixa.showModal) caixa.showModal(); else caixa.setAttribute('open', '');
  }
  function mover(d) { idx = (idx + d + lista.length) % lista.length; mostrar(); }
  $('#caixa-fechar').addEventListener('click', function () { caixa.close(); });
  $('#caixa-ant').addEventListener('click', function () { mover(-1); });
  $('#caixa-seg').addEventListener('click', function () { mover(1); });
  caixa.addEventListener('close', function () { if (origem) origem.focus(); });
  caixa.addEventListener('click', function (e) { if (e.target === caixa) caixa.close(); });
  caixa.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') mover(1);
    if (e.key === 'ArrowLeft') mover(-1);
  });
  var x0 = null;
  caixa.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  caixa.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1);
  });

  var ano = $('#ano'); if (ano) ano.textContent = new Date().getFullYear();
})();
