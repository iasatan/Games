(function(){
const app = document.getElementById('app'), back = document.getElementById('back'),
  title = document.getElementById('title'), restart = document.getElementById('restart');
let cur = null;
function menu() {
  G.runExit(); cur = null;
  app.innerHTML = ''; back.hidden = restart.hidden = true; title.textContent = '✈️ Airplane Arcade';
  const m = G.h('div', {class: 'menu'});
  for (const [label, mp, d3] of [['Play vs Computer', true, false], ['Solo games', false, false], ['3D games (tilt your phone)', null, true]]) {
    m.append(G.h('h2', {}, label));
    G.games.filter(g => !!g.d3 === d3 && (d3 || !!g.mp === mp)).forEach(g => m.append(G.h('button', {class: 'tile', onclick: () => open(g)},
      G.h('span', {class: 'ic'}, g.icon), g.name, G.h('small', {}, g.desc))));
  }
  app.append(m, G.h('p', {class: 'info'}, 'Works offline • Add to Home Screen'));
}
function open(g) {
  G.runExit(); cur = g; app.innerHTML = '';
  back.hidden = restart.hidden = false; title.textContent = g.icon + ' ' + g.name;
  g.start(app);
}
back.onclick = menu;
restart.onclick = () => open(cur);
menu();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
