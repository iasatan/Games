(function(){
const app = document.getElementById('app'), back = document.getElementById('back'),
  title = document.getElementById('title'), restart = document.getElementById('restart');
let cur = null;
G.tr({'Airplane Arcade': 'Repülős Játéktár', 'Games': 'Játékok', 'Play vs Computer': 'Játék a gép ellen', 'Solo games': 'Egyszemélyes játékok', '3D games (tilt your phone)': '3D játékok (döntsd a telefont)', 'Works offline • Add to Home Screen': 'Offline is működik • Add hozzá a kezdőképernyőhöz', 'Language': 'Nyelv'});
const head = () => { back.textContent = '‹ ' + G.t('Games'); document.title = G.t('Airplane Arcade'); };
function menu() {
  G.runExit(); cur = null;
  app.innerHTML = ''; back.hidden = restart.hidden = true; title.textContent = '✈️ ' + G.t('Airplane Arcade'); head();
  const m = G.h('div', {class: 'menu'});
  m.append(G.h('div', {class: 'row', style: 'grid-column:1/-1'}, ...[['en', '🇬🇧 English'], ['hu', '🇭🇺 Magyar']].map(([l, t]) => G.h('button', {class: 'btn' + (G.lang === l ? '' : ' alt'), onclick: () => { G.setLang(l); menu(); }}, t))));
  for (const [label, mp, d3] of [['Play vs Computer', true, false], ['Solo games', false, false], ['3D games (tilt your phone)', null, true]]) {
    m.append(G.h('h2', {}, G.t(label)));
    G.games.filter(g => !!g.d3 === d3 && (d3 || !!g.mp === mp)).forEach(g => m.append(G.h('button', {class: 'tile', onclick: () => open(g)},
      G.h('span', {class: 'ic'}, g.icon), G.t(g.name), G.h('small', {}, G.t(g.desc)))));
  }
  app.append(m, G.h('p', {class: 'info'}, G.t('Works offline • Add to Home Screen')));
}
function open(g) {
  G.runExit(); cur = g; app.innerHTML = '';
  back.hidden = restart.hidden = false; title.textContent = g.icon + ' ' + G.t(g.name); head();
  g.start(app);
}
back.onclick = menu;
restart.onclick = () => open(cur);
menu();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
