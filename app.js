(function(){
const app = document.getElementById('app'), back = document.getElementById('back'),
  title = document.getElementById('title'), restart = document.getElementById('restart'),
  help = document.getElementById('game-help'), guide = document.getElementById('guide'),
  guideTitle = document.getElementById('guide-title'), guideText = document.getElementById('guide-text'),
  guidePicker = document.getElementById('guide-picker'), guideClose = document.getElementById('guide-close');
let cur = null, launch = 0;
G.tr({'Airplane Arcade': 'Repülős Játéktár', 'Games': 'Játékok', 'Play vs Computer': 'Játék a gép ellen', 'Solo games': 'Egyszemélyes játékok', '3D games': '3D játékok', 'Works offline • Add to Home Screen': 'Offline is működik • Add hozzá a kezdőképernyőhöz', 'Language': 'Nyelv', 'Resume': 'Folytatás', 'New Game': 'Új játék', 'Resume Game': 'Játék folytatása', 'Saved progress found!': 'Mentett haladás található!'});
const guideIntro = 'Pick a game from the list. While playing, select the ? button to see its rules and controls. Select Games to return to the list.';
G.tr({'Player guide': 'Játékos útmutató', 'How to play': 'Hogyan kell játszani?', 'Close': 'Bezár',
  'Choose a game': 'Válassz egy játékot',
  'Could not start the game.': 'Nem sikerült elindítani a játékot.',
  'Resume game or start fresh?': 'Folytatod a mentett játékot, vagy újat kezdesz?',
  [guideIntro]: 'Válassz egy játékot a listáról. Játék közben a ? gombbal olvashatod el a szabályokat és az irányítást. A Játékok gombbal visszatérhetsz a listához.'});
const head = () => {
  back.textContent = '‹ ' + G.t('Games'); document.title = G.t('Airplane Arcade');
  help.title = G.t('How to play');
  help.setAttribute('aria-label', help.title);
};
function showGuide() {
  guideTitle.textContent = cur ? G.t('How to play') + ': ' + G.t(cur.name) : G.t('Player guide');
  const text = id => id ? G.guides[id][G.lang === 'hu' ? 1 : 0] : G.t(guideIntro);
  guideText.textContent = text(cur?.id);
  guidePicker.hidden = !!cur;
  if (!cur) {
    const select = G.h('select', {id: 'guide-game', onchange: e => { guideText.textContent = text(e.target.value); }},
      G.h('option', {value: ''}, G.t('Choose a game')),
      ...G.games.map(g => G.h('option', {value: g.id}, G.t(g.name))));
    guidePicker.replaceChildren(G.h('label', {for: 'guide-game'}, G.t('Choose a game')), select);
  }
  guideClose.textContent = G.t('Close');
  guide.showModal();
}
help.onclick = showGuide;
for (const event of ['keydown', 'keyup']) guide.addEventListener(event, e => e.stopPropagation());
function menu() {
  ++launch; G.runExit(); cur = null;
  app.innerHTML = ''; back.hidden = restart.hidden = help.hidden = true; title.textContent = '✈️ ' + G.t('Airplane Arcade'); head();
  const m = G.h('div', {class: 'menu'});
  m.append(G.h('div', {class: 'row', style: 'grid-column:1/-1'}, ...[['en', '🇬🇧 English'], ['hu', '🇭🇺 Magyar']].map(([l, t]) => G.h('button', {class: 'btn' + (G.lang === l ? '' : ' alt'), onclick: () => { G.setLang(l); menu(); }}, t))));
  m.append(G.h('div', {class: 'row', style: 'grid-column:1/-1'},
    G.h('button', {class: 'btn alt', onclick: showGuide}, G.t('Player guide'))));
  for (const [label, mp, d3] of [['Play vs Computer', true, false], ['Solo games', false, false], ['3D games', null, true]]) {
    m.append(G.h('h2', {}, G.t(label)));
    G.games.filter(g => !!g.d3 === d3 && (d3 || !!g.mp === mp)).forEach(g => m.append(G.h('button', {class: 'tile', onclick: () => open(g)},
      G.h('span', {class: 'ic'}, g.icon), G.t(g.name), G.h('small', {}, G.t(g.desc)))));
  }
  app.append(m, G.h('p', {class: 'info'}, G.t('Works offline • Add to Home Screen')));

  // Restore scroll position
  const scrollPos = localStorage.getItem('menuScroll');
  if (scrollPos) app.scrollTop = parseInt(scrollPos, 10);

  // Save scroll position on scroll
  const saveScroll = () => localStorage.setItem('menuScroll', app.scrollTop);
  app.addEventListener('scroll', saveScroll, {passive: true});
  G.onExit(() => app.removeEventListener('scroll', saveScroll));
}

function open(g) {
  const id = ++launch;
  if (!cur) localStorage.setItem('menuScroll', app.scrollTop);
  G.runExit();

  cur = g; app.innerHTML = '';
  app.scrollTop = 0;
  help.hidden = false;
  back.hidden = restart.hidden = false; title.textContent = g.icon + ' ' + G.t(g.name); head();

  const start = async state => {
    if (launch !== id) return;
    try { await g.start(app, state); }
    catch (error) {
      console.error(`Failed to start ${g.id}:`, error);
      if (launch !== id) return;
      G.runExit();
      app.replaceChildren();
      G.status(app)(G.t('Could not start the game.'));
    }
  };
  G.loadGameState(g.id).then(savedState => {
    if (launch !== id) return;
    if (savedState) {
      G.overlay(
        G.t(g.name),
        G.t('Resume game or start fresh?'),
        [
          [G.t('Resume'), () => start(savedState)],
          [G.t('New Game'), () => start()]
        ]
      );
    } else {
      start();
    }
  }, error => {
    console.error(`Failed to load ${g.id}:`, error);
    start();
  });
}
back.onclick = menu;
restart.onclick = () => open(cur);
menu();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
