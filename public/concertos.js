/* Modelo do HTML de cada concerto. Usado pelo app.js no browser e pelo
   scripts/concertos.js, que escreve os concertos diretamente no index.html. */
(function (root) {
  'use strict';
  /* Descrição da fotografia (alt) para leitores de ecrã e motores de pesquisa */
  function descricao(c, n) {
    return 'Camerata Virtuosa em concerto: ' + c.titulo + ', ' + c.dataTexto + ' (fotografia ' + n + ' de ' + c.fotos.length + ')';
  }
  function htmlConcerto(c) {
    var fotos = c.destaque.map(function (i) {
      var f = c.fotos[i];
      return '<button type="button" data-c="' + c.id + '" data-i="' + i + '" aria-label="Ampliar fotografia de ' + c.titulo + '">' +
        '<img src="fotos/' + c.id + '/' + f[0] + '-p.jpg" alt="' + descricao(c, i + 1) + '" loading="lazy" width="' + f[1] + '" height="' + f[2] + '"></button>';
    }).join('');
    return '<li class="concerto" data-id="' + c.id + '">' +
      '<div class="concerto__data"><span class="concerto__dia">' + c.dia + '</span><span class="concerto__mes">' + c.mes + '</span></div>' +
      '<div class="concerto__info">' +
        '<h3>' + c.titulo + '</h3><p>' + c.texto + '</p>' +
        '<button type="button" class="concerto__ver" data-filtro="' + c.id + '">Ver as ' + c.fotos.length + ' fotografias</button>' +
      '</div>' +
      '<div class="concerto__fotos' + (c.destaque.length === 2 ? ' concerto__fotos--2' : '') + '">' + fotos + '</div>' +
    '</li>';
  }
  root.CVmodelo = { descricao: descricao, htmlConcerto: htmlConcerto };
})(typeof window !== 'undefined' ? window : globalThis);
