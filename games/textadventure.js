G.register({id:'textadv',name:'Flight MX-1313',icon:'📜',mp:false,desc:'Branching airplane mystery',start(root){
  const KEY='textadv:save',EKEY='textadv:end';
  // choice: [label, target, {if:{has,not,f,nf}, give, take, set, msg}]
  const c=(l,to,o)=>[l,to,o||{}];
  const SC={
    seat:{e:'💺',n:'Seat 14C',t:s=>`You wake with a jolt. Seat 14C, Flight MX-1313, somewhere over the ocean. The cabin is dim and hushed, and the engines hum a note that is very slightly wrong. Your phone says 02:37 and refuses to change.${s.fl.pass?'':'\n\nSomething crinkles in your jacket pocket.'}`,
      c:[c('Check your jacket pocket','seat',{if:{nf:['pass']},give:'boarding pass',set:'pass',msg:'A boarding pass: MX-1313, seat 14C. Under NAME, someone has written CAPTAIN in pen. It is not your handwriting.'}),
        c('Look out the window','window'),c('Speak to the passenger in 14B','neighbor'),c('Stand up and step into the aisle','aisle'),c('Close your eyes and go back to sleep','e_dream')]},
    window:{e:'🌌',n:'The Window',t:()=>'Below: a silver sea of cloud. Above: an aurora, green and violet, rippling in slow curtains. The wing light blinks a steady pattern. No other aircraft. No stars you recognize. No dawn coming.',
      c:[c('Press your forehead to the glass','window',{msg:'The glass is warm. Somewhere deep in the engines, something hums back.'}),c('Turn back to your seat','seat')]},
    neighbor:{e:'😴',n:'Passenger 14B',t:s=>`A man in a grey cardigan sleeps with perfect stillness. His chest rises once... then a long, long while later, again. ${s.inv.includes('napkin')?'His hand is empty now.':'A crumpled napkin is clutched in his fingers.'}`,
      c:[c('Gently take the napkin','neighbor',{if:{nf:['napkin']},give:'napkin',msg:'It reads, in shaky ink: "THE DOOR WANTS YOUR ROW, THEN THE MINUTES WHERE TIME STOPPED. TRUST NO CLOCK BUT THAT ONE."'}),
        c('Shake his shoulder','neighbor',{msg:'He does not wake. His skin is cool, but he is breathing. Slowly. Patiently.'}),c('Back to your seat','seat')]},
    aisle:{e:'🛫',n:'Main Aisle',t:()=>'The aisle stretches in both directions under strips of blue light. Every passenger sleeps, motionless. Row numbers glow above the seats like tiny moons. The air smells of coffee that went cold years ago.',
      c:[c('Walk forward','fwd'),c('Walk aft','aft'),c('Search the overhead bins','bins'),c('Go to the emergency exit row','exitrow'),c('Return to seat 14C','seat')]},
    bins:{e:'🧳',n:'Overhead Bins',t:s=>`Bags of every era: a leather trunk, a 1980s duffel, a neon backpack. ${s.fl.hollow?'':'A monogrammed suitcase catches your eye.'}`,
      c:[c('Take the flashlight from a pilot bag','bins',{if:{nf:['flashlight']},give:'flashlight',msg:'A heavy steel flashlight. Still works.'}),
        c('Take the wrench from a toolkit','bins',{if:{nf:['wrench']},give:'wrench',msg:'A solid adjustable wrench.'}),
        c('Read the monogrammed suitcase','bins',{if:{nf:['hollow']},set:'hollow',msg:'The monogram reads "CAPT. R. HOLLOW". A shiver climbs your spine.'}),c('Back to the aisle','aisle')]},
    fwd:{e:'🚪',n:'Forward Cabin',t:()=>'Rows 1 to 8. A curtain hides first class. To the left, a galley glows faintly. A door marked CREW ONLY sits on the right. Straight ahead: the cockpit door, a keypad blinking red.',
      c:[c('Part the first-class curtain','first'),c('Enter the galley','galley'),c('Try the CREW ONLY door','crewrest'),c('Approach the cockpit door','cockpit_door'),c('Go back down the aisle','aisle')]},
    first:{e:'🥂',n:'First Class',t:s=>`Wide seats, folded blankets, sleepers dreaming of nothing. On the wall, an elegant clock is frozen at 2:37. A headset dangles from a seatback. ${s.fl.manifest?'':'A passenger manifest lies open on a tray table.'}`,
      c:[c('Study the stopped clock','first',{set:'clock',msg:'The second hand quivers but never moves. 2:37. The minutes are 37.'}),
        c('Take the headset','first',{if:{nf:['headset']},give:'headset',msg:'A pilot-grade headset, still warm.'}),c('Read the manifest','manifest'),c('Return to forward cabin','fwd')]},
    manifest:{e:'📋',n:'The Manifest',t:()=>'187 names, all with a faded line through them... except one. "R. HOLLOW - Captain (ret.) - Seat 14C". At the bottom, under ARRIVAL, a blank. Dated: MARCH 1994. Your phone says it is still 02:37.',
      c:[c('Fold it away and step back','first',{set:'manifest'})]},
    galley:{e:'☕',n:'Forward Galley',t:()=>'Steel carts, a coffee maker that is still, impossibly, warm, and a trolley stacked with snack boxes.',
      c:[c('Pour a coffee','galley',{set:'coffee',msg:'Hot, bitter, perfect. You feel more awake than you have in years.'}),
        c('Take a tuna snack from the trolley','galley',{if:{nf:['tuna snack','catfriend']},give:'tuna snack',msg:'"Tuna & crackers." Smells powerful.'}),c('Back to forward cabin','fwd')]},
    crewrest:{e:'🔒',n:'Crew Rest Door',t:s=>s.fl.crew_open?'The door hangs open on a dark bunk room.':'A narrow door marked CREW ONLY. The frame is warped and the handle will not turn.',
      c:[c('Pry it open with the wrench','crewrest',{if:{has:['wrench'],nf:['crew_open']},set:'crew_open',msg:'CRACK! The door pops free.'}),
        c('Force it by hand','crewrest',{if:{nf:['crew_open']},msg:'It will not budge. You need leverage.'}),c('Step inside','bunks',{if:{f:['crew_open']}}),c('Back to forward cabin','fwd')]},
    bunks:{e:'🛏️',n:'Crew Bunks',t:s=>`Two narrow bunks, blankets still creased. A uniform jacket hangs on a hook. ${s.inv.includes('crew badge')?'':'A badge is pinned to the lapel. '}A leather logbook peeks from under a pillow.`,
      c:[c('Take the crew badge','bunks',{if:{nf:['crew badge']},give:'crew badge',msg:'"R. HOLLOW - CAPTAIN - ALL ACCESS".'}),c('Read the logbook','logbook'),c('Leave the bunks','crewrest')]},
    logbook:{e:'📖',n:'Captain\'s Logbook',t:()=>'The last entry: "Aurora ahead. Nav core flickered and the fuse blew. We never landed. The plane will come down only when the Captain commands it AND the core is restored. A spare fuse is in the avionics crates in cargo. Tell the tower the code. Do not go to sleep. - R.H."',
      c:[c('Close the book','bunks',{set:'logbook'})]},
    aft:{e:'🪑',n:'Aft Cabin',t:()=>'Rows 20 to 35. A lavatory door, an aft galley, a red emergency locker bolted to the bulkhead. The engines are louder here.',
      c:[c('Open the lavatory','lav'),c('Go to the aft galley','aftgalley'),c('Inspect the emergency locker','locker'),c('Walk forward','aisle')]},
    lav:{e:'🚽',n:'Lavatory',t:()=>'A tiny room, a spotless mirror. You lean over the sink. The mirror holds the room perfectly. It does not hold you. Letters fog across the glass: "LOOK AT THE CLOCK, CAPTAIN."',
      c:[c('Wipe the fog away','lav',{set:'mirror',msg:'The words fade. Your hands leave no marks.'}),c('Leave','aft')]},
    aftgalley:{e:'🥫',n:'Aft Galley',t:()=>'Empty carts, a pull-out sink, and a square steel hatch in the floor marked CARGO - AUTHORIZED PERSONNEL. A cold draft rises from the seams.',
      c:[c('Descend into the cargo hold','cargo',{if:{has:['flashlight']}}),c('Peer into the dark hatch','aftgalley',{if:{nf:['flashlight']},msg:'Pitch black below. You would need a light.'}),c('Back to the aft cabin','aft')]},
    locker:{e:'🧯',n:'Emergency Locker',t:s=>s.inv.includes('parachute')?'The locker stands open and empty.':'A red locker with a badge reader. A small plate: "PARACHUTE - CREW USE".',
      c:[c('Swipe the crew badge','locker',{if:{has:['crew badge'],nf:['parachute']},give:'parachute',msg:'Beep. The door pops and you take a packed parachute.'}),
        c('Rattle the handle','locker',{if:{nf:['parachute','crew badge']},msg:'Locked tight. It wants a crew badge.'}),c('Step back','aft')]},
    cargo:{e:'📦',n:'Cargo Hold',t:()=>'Cold air, rows of crates strapped under netting, your flashlight beam trembling over them. Two green eyes reflect from the shadows.',
      c:[c('Search the avionics crates','crates'),c('Approach the glowing eyes','cat'),c('Climb back up','aftgalley')]},
    crates:{e:'🛠️',n:'Avionics Crates',t:()=>'Stenciled "SPARES - NAV CORE". Inside, wrapped in foam and faded paper, sit rows of ceramic fuses. One is stamped MX.',
      c:[c('Take the fuse','crates',{if:{nf:['fuse','fixed']},give:'fuse',msg:'A heavy ceramic fuse, humming faintly.'}),c('Back to the hold','cargo')]},
    cat:{e:'🐈‍⬛',n:'Captain Biscuit',t:s=>s.fl.catfriend?'Captain Biscuit winds around your ankles, purring like a tiny engine. The tag reads: "CAPTAIN BISCUIT - Chief Morale Officer".':'A grey cat with one white ear and a luggage tag that reads "CAPTAIN BISCUIT". He arches his back and hisses, then eyes your pocket.',
      c:[c('Offer the tuna snack','cat',{if:{has:['tuna snack'],nf:['catfriend']},take:'tuna snack',set:'catfriend',msg:'He devours it, then climbs onto your shoulder. He is now your co-pilot.'}),
        c('Reach out slowly','cat',{if:{nf:['catfriend']},msg:'Hiss! A swipe just misses your hand. He wants something fishy.'}),c('Scratch his chin','cat',{if:{f:['catfriend']},msg:'He purrs. For a moment the hum of the engines sounds normal.'}),c('Back to the hold','cargo')]},
    cockpit_door:{e:'🔐',n:'Cockpit Door',t:s=>s.fl.door_open?'The cockpit door stands open. Warm light and the soft chirp of instruments drift out.':'A reinforced door with a glowing keypad: ENTER 4-DIGIT PIN. A badge reader beside it flashes ACCESS DENIED - CAPTAIN OVERRIDE REQUIRED.',
      c:[c('Use the keypad','keypad',{if:{nf:['door_open']}}),c('Swipe the crew badge','cockpit_door',{if:{has:['crew badge'],nf:['door_open']},msg:'DENIED. "Captain override requires PIN."'}),c('Enter the cockpit','cockpit',{if:{f:['door_open']}}),c('Back to forward cabin','fwd')]},
    keypad:{e:'🔢',n:'The Keypad',t:s=>`Four digits. ${s.inv.includes('napkin')?'The napkin said: your ROW, then the MINUTES where time stopped.':'You have no idea what the code might be.'}`,
      c:[c('Enter 1313','wrong_code'),c('Enter 1402','wrong_code'),c('Enter 0237','wrong_code'),c('Enter 1437','cockpit_door',{set:'door_open',msg:'A green light. CLICK. The door unlocks.'}),c('Enter 3714','wrong_code'),c('Step away','cockpit_door')]},
    wrong_code:{e:'🚨',n:'Wrong Code',t:()=>'BZZZT. Every reading light in the cabin flickers on. A hundred sleepers turn their heads toward you in unison, eyes closed. Then the lights die and they settle again. Whatever just watched you, it is patient.',
      c:[c('Try again','keypad'),c('Step back','cockpit_door')]},
    cockpit:{e:'🧑‍✈️',n:'Cockpit',t:s=>`Two empty seats. The yoke shifts by itself. A screen reads DESTINATION: ---  ALT: INFINITY. The aurora floods the windshield with green fire. ${s.fl.fixed?'The nav core glows steadily.':'A panel labeled NAV CORE has a black scorch mark.'}`,
      c:[c('Examine the nav core panel','navcore'),c('Use the radio','radio'),c('Sit in the captain\'s seat','captainseat'),c('Leave the cockpit','cockpit_door')]},
    navcore:{e:'🔌',n:'Nav Core',t:s=>s.fl.fixed?'The core pulses a calm blue. Altitude and heading tick sensibly again.':'The core housing is held by a stiff bolt. The fuse slot is scorched black and empty.',
      c:[c('Replace the fuse with the wrench','navcore',{if:{has:['fuse','wrench'],nf:['fixed']},take:'fuse',set:'fixed',msg:'You crank the bolt and seat the fuse. The core inhales... the display flickers: DESTINATION: REYKJAVIK.'}),
        c('Try to open the housing','navcore',{if:{nf:['fixed']},msg:'You need a spare fuse and a wrench to turn that bolt.'}),c('Back','cockpit')]},
    radio:{e:'📻',n:'Radio',t:s=>s.fl.contact?'The tower voice crackles with relief: "Cleared for approach, runway 01."':'The radio hisses with static, a faint voice buried beneath.',
      c:[c('Put on the headset and call the tower','radio',{if:{has:['headset'],f:['fixed'],nf:['contact']},set:'contact',msg:'"MX-1313?! We have been waiting thirty years. Squawk 1437, runway 01, winds calm. Bring her home, Captain."'}),
        c('Put on the headset and call the tower','radio',{if:{has:['headset'],nf:['fixed','contact']},msg:'Only static. The radio needs working navigation to find a signal.'}),
        c('Try the radio without a headset','radio',{if:{nf:['headset']},msg:'The speaker only whispers. You need a headset.'}),c('Back','cockpit')]},
    captainseat:{e:'🪑',n:'Captain\'s Seat',t:s=>`The brass plate reads R. HOLLOW. The seat fits you perfectly, which is frightening. ${s.fl.fixed?'Everything is green.':'The core is dark; the plane is only half alive.'}`,
      c:[c('Let Biscuit hit the cabin chime','captainseat',{if:{f:['catfriend'],nf:['wake']},set:'wake',msg:'Biscuit leaps to the console and paws the PA chime. DING! Behind you, murmurs. Sleepers are stirring...'}),
        c('Begin the descent (radio guided)','e_land',{if:{f:['fixed','contact'],nf:['wake']}}),c('Begin the descent (radio guided)','e_hero',{if:{f:['fixed','contact','wake']}}),
        c('Descend through the cloud blind','e_fog',{if:{f:['fixed'],nf:['contact']}}),
        c('Pull the big red lever','e_crash'),c('Take command... permanently','e_loop',{if:{f:['logbook']}}),c('Stand up','cockpit')]},
    exitrow:{e:'🚨',n:'Emergency Exit Row',t:()=>'A heavy door with a red handle. Through the small window, the wing glints green in the aurora. A placard: "IN CASE OF EMERGENCY. THIS IS ALWAYS AN EMERGENCY."',
      c:[c('Open the exit door','exitdoor',{if:{has:['parachute']}}),c('Try the handle','exitrow',{if:{nf:['parachute']},msg:'It would be suicide without a parachute.'}),c('Back to the aisle','aisle')]},
    exitdoor:{e:'🪂',n:'The Open Door',t:()=>'The wind howls. Below is cloud, then maybe sea, then maybe the rest of your life. The parachute straps feel tight and real.',
      c:[c('Jump','e_jump'),c('Close the door','exitrow')]},
    e_dream:{end:1,e:'😴',n:'Ending: Just a Dream',t:()=>'You close your eyes. The hum fades into the roar of a real engine, loud and ordinary. A flight attendant touches your shoulder: "Sir, we have landed." The window shows rain on a gray tarmac. The clock says 6:12 a.m. In your pocket, a boarding pass with someone else\'s handwriting: CAPTAIN. You are not sure you want to know.'},
    e_land:{end:1,e:'🛬',n:'Ending: Touchdown',t:()=>'Under your hands, the plane finally obeys. Clouds part, runway lights bloom, and MX-1313 lands as softly as a sigh. The cabin stays silent and cold... and the sleepers fade like frost in sunlight. In the tower, a retired controller weeps. You have brought the flight home, Captain.'},
    e_hero:{end:1,e:'🎉',n:'Ending: Everyone Home',t:()=>'Biscuit\'s chime echoes through the cabin and 187 sleepers stir as one. By the time the wheels kiss the runway, they are yawning, laughing, asking why the coffee is so cold. Families run to meet them. Thirty years after departing, Flight MX-1313 has arrived with everyone aboard. A cat sleeps in your lap in the captain\'s seat.'},
    e_jump:{end:1,e:'🌠',n:'Ending: Into the Aurora',t:()=>'You step into the green light. For a heartbeat you fall; then the aurora catches you like a hand. The plane drifts away, its windows glowing, still bound to its endless night. You land softly on a snow-covered field at dawn, with nothing but a parachute and a boarding pass, no memory of ever having been a captain.'},
    e_loop:{end:1,e:'♾️',n:'Ending: The Eternal Captain',t:()=>'You sink into the seat, and the engines sing in harmony. The logbook writes its next line in your handwriting. 02:37. Somewhere ahead, a new passenger will board and wake in seat 14C, confused and afraid. You will welcome them aboard. The flight will go on. It is, you realize, rather cozy.'},
    e_crash:{end:1,e:'💥',n:'Ending: Bad Lever',t:()=>'The red lever slams forward. The cabin shrieks. The aurora flares white and the nose drops through the cloud sea. You have time for one clear thought: the label on the lever said EMERGENCY JETTISON, and you should have read it. Then everything is light.'},
    e_fog:{end:1,e:'🌫️',n:'Ending: Lost in the Fog',t:()=>'You take the plane down through the clouds without a voice to guide you. The altimeter spins. The fog never ends. By the time your wheels touch anything it is the sea, and the sea does not care how much you wanted to arrive. If only you had called the tower first.'}
  };
  const ENDS=Object.keys(SC).filter(k=>SC[k].end);
  const init=()=>({s:'seat',inv:[],fl:{}});
  let st,note='',endsSeen=[];
  try{st=JSON.parse(localStorage.getItem(KEY));if(!st||!SC[st.s])st=init()}catch(e){st=init()}
  try{endsSeen=JSON.parse(localStorage.getItem(EKEY))||[]}catch(e){}
  const ok=(ch,s)=>{const f=ch[2].if;if(!f)return true;
    return (f.has||[]).every(i=>s.inv.includes(i))&&(f.nf||[]).every(i=>!s.inv.includes(i)&&!s.fl[i])&&(f.f||[]).every(i=>s.fl[i])};
  // 'not' list entries are items or flags: absent from both
  const apply=(s,ch)=>{const o=ch[2],n={s:ch[1],inv:s.inv.slice(),fl:Object.assign({},s.fl)};
    if(o.give&&!n.inv.includes(o.give))n.inv.push(o.give);if(o.take)n.inv=n.inv.filter(i=>i!==o.take);if(o.set)n.fl[o.set]=1;return n};
  const say=G.status(root),card=G.h('div',{style:'background:#fff;border-radius:16px;padding:16px;width:100%;max-width:420px;box-shadow:0 1px 4px #0002;text-align:left'}),
    inv=G.h('div',{class:'info',style:'max-width:420px;margin-top:8px'}),bar=G.h('div',{class:'row',style:'margin-top:8px'});
  const rs=G.h('button',{class:'btn alt',onclick:()=>G.overlay('Restart the story?','Your progress will be erased (discovered endings are kept).',[['Restart',()=>{st=init();note='';save();render()}],['Cancel',()=>{}]])},'↺ Restart story');
  bar.append(rs);root.append(card,inv,bar);
  const save=()=>localStorage.setItem(KEY,JSON.stringify(st));
  const render=()=>{const sc=SC[st.s];card.innerHTML='';
    card.append(G.h('div',{style:'font-size:2.6rem;text-align:center'},sc.e),G.h('h3',{style:'margin:4px 0 8px;text-align:center'},sc.n));
    if(note)card.append(G.h('p',{style:'background:#fef9c3;border-radius:10px;padding:8px 10px;margin:0 0 10px;font-style:italic;font-size:.95rem'},note));
    card.append(...sc.t(st).split('\n\n').map(p=>G.h('p',{style:'margin:0 0 12px;line-height:1.45'},p)));
    if(sc.end){if(!endsSeen.includes(st.s)){endsSeen.push(st.s);localStorage.setItem(EKEY,JSON.stringify(endsSeen))}
      card.append(G.h('p',{style:'text-align:center;color:#64748b;font-size:.85rem'},`★ Endings discovered: ${endsSeen.length}/${ENDS.length}`),
        G.h('button',{class:'btn',style:'width:100%;margin:4px 0',onclick:()=>{st=init();note='';save();render()}},'Play again'))}
    else sc.c.filter(ch=>ok(ch,st)).forEach(ch=>card.append(G.h('button',{class:'btn alt',style:'display:block;width:100%;margin:6px 0;text-align:left;border:1px solid #e2e8f0',onclick:()=>go(ch)},ch[0])));
    inv.textContent=st.inv.length?'🎒 '+st.inv.join(' · '):'🎒 Inventory empty';
    G.best('textadv',endsSeen.length);
    say(`📍 ${sc.n}  ★ ${endsSeen.length}/${ENDS.length}`);root.scrollTop=0};
  const go=ch=>{const o=ch[2];st=apply(st,ch);note=o.msg||'';save();render()};
  render();
  if(window.__DBG)__DBG.adv={SC,init,ok,apply,ENDS};
}});
