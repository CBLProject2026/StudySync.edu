/* The Labs (Experimental): a virtual chemistry lab inside Courses. */
(function () {
  var SAFE = '⚠ Virtual experiments only. Do not try these at home. Real ones must be done under the supervision of an adult.';
  var N = 'No visible change';
  /* symbol|name|protons|mass no.|shells|colour|heat result|heat why|water|dilute acid */
  var E = [
  'H|Hydrogen|1|1|1|#dbe7ff|Squeaky pop|Hydrogen burns in oxygen to make water. 2H₂ + O₂ → 2H₂O',
  'He|Helium|2|4|2|#dbe7ff|No reaction|Noble gas: its outer shell is full.',
  'Li|Lithium|3|7|2,1|#b9bec7|Crimson red flame|Heated electrons jump up, then fall back and release red light. 4Li + O₂ → 2Li₂O|Floats and fizzes|Too violent to do',
  'Be|Beryllium|4|9|2,2|#8d949c|!Not heated|Beryllium dust is toxic, so schools do not use it.',
  'B|Boron|5|11|2,3|#6b5a4e|Green flame|Boron compounds formed in the flame give out green light.',
  'C|Carbon|6|12|2,4|#333|Glows orange|Carbon combines with oxygen. C + O₂ → CO₂',
  'N|Nitrogen|7|14|2,5|#dbe7ff|No reaction|The two atoms in N₂ share a very strong triple bond.',
  'O|Oxygen|8|16|2,6|#dbe7ff|A glowing splint relights|Oxygen does not burn, but it helps other things burn.',
  'F|Fluorine|9|19|2,7|#e8edb0|!Not handled|Fluorine is extremely reactive and dangerous.',
  'Ne|Neon|10|20|2,8|#dbe7ff|No reaction|Noble gas with a full outer shell. It glows only with electricity.',
  'Na|Sodium|11|23|2,8,1|#c9ccd1|Bright yellow-orange flame|Excited sodium electrons release yellow light. 4Na + O₂ → 2Na₂O|Melts into a ball and whizzes; hydrogen forms|Too violent to do',
  'Mg|Magnesium|12|24|2,8,2|#aeb4bb|Dazzling white light, white ash|Magnesium joins with oxygen and releases lots of energy as heat and intense light. Never look straight at it. 2Mg + O₂ → 2MgO|Only very slow bubbles|Fast bubbles of hydrogen',
  'Al|Aluminium|13|27|2,8,3|#c8cdd3|Powder gives white sparks|Foil is protected by a thin oxide layer; powder has more surface to react. 4Al + 3O₂ → 2Al₂O₃|'+N+' (oxide layer)|Bubbles once the oxide layer dissolves',
  'Si|Silicon|14|28|2,8,4|#5d6673|Little change|A skin of silicon dioxide protects it.',
  'P|Phosphorus|15|31|2,8,5|#a8322a|!Teacher demonstration only|It burns to a choking white smoke, so it needs a fume cupboard.',
  'S|Sulfur|16|32|2,8,6|#e5cf2c|Melts, burns with a blue flame|Makes sulfur dioxide, a harmful gas (fume cupboard). S + O₂ → SO₂',
  'Cl|Chlorine|17|35|2,8,7|#c6df7a|!Not heated|Chlorine is a poisonous gas.',
  'Ar|Argon|18|40|2,8,8|#dbe7ff|No reaction|Noble gas with a full outer shell.',
  'K|Potassium|19|39|2,8,8,1|#b4b8c2|Lilac flame|Excited potassium electrons release lilac light.|Darts about with a lilac flame|Too violent to do',
  'Ca|Calcium|20|40|2,8,8,2|#b8bcb4|Brick-red flame|Calcium burns to calcium oxide. 2Ca + O₂ → 2CaO|Steady hydrogen bubbles, water turns cloudy|Very vigorous bubbles',
  'Br|Bromine|35|79|2,8,18,7|#8a2b12|!Not heated|Bromine gives off a toxic brown vapour.',
  'I|Iodine|53|127|2,8,18,18,7|#3b2a4f|Purple vapour|Sublimation: solid turns straight to gas. A physical change, and the vapour is harmful.',
  'Au|Gold|79|197|2,8,18,32,18,1|#e3b43c|No reaction|Gold is very unreactive, so it stays shiny.|'+N+'|'+N,
  'Ba|Barium|56|138|2,8,18,18,8,2|#aab0a8|Apple-green flame|Excited barium releases green light. Barium compounds can be toxic.|Fizzes strongly|Too vigorous to do',
  'Ag|Silver|47|107|2,8,18,18,1|#dfe3e8|No reaction|Silver is very unreactive.|'+N+'|'+N,
  'Hg|Mercury|80|202|2,8,18,32,18,2|#9aa3ad|!Never heated|Mercury vapour is poisonous.|'+N+'|'+N,
  'Mn|Manganese|25|55|2,8,13,2|#8f8a93|Powder sparks|It forms manganese oxide.|Very slow reaction|Bubbles of hydrogen',
  'Cr|Chromium|24|52|2,8,13,1|#c3ccd2|Little change|A tough oxide layer protects it (that is why chrome stays shiny).|'+N+'|Slow bubbles',
  'Fe|Iron|26|56|2,8,14,2|#6e6a68|Filings give orange sparks|Iron reacts with oxygen to form iron oxide. 3Fe + 2O₂ → Fe₃O₄|'+N+' quickly (rusts over days)|Slow bubbles',
  'Cu|Copper|29|63|2,8,18,1|#c4713d|Blue-green flame, black coating|Black copper oxide forms. 2Cu + O₂ → 2CuO|'+N+'|'+N];
  /* name|group|colour|pH|{action:[result, why]} */
  function C(n, g, c, p, a) { return { n: n, g: g, c: c, p: p, a: a || {} }; }
  var ITEMS = E.map(function (s) {
    var f = s.split('|'), it = C(f[1] + ' (' + f[0] + ')', 'Elements', f[5]);
    it.el = f; it.a.heat = [f[6].replace('!', ''), f[7]];
    var metal = f[9] !== undefined;
    it.a.water = [f[8] || 'Nothing special to see', metal ? 'More reactive metals push hydrogen out of water: metal + water → metal hydroxide (or oxide) + hydrogen.' : 'This lab does not show a water reaction for this non-metal.'];
    it.a.acid = [f[9] || 'No test', metal ? 'Metals above hydrogen in the reactivity series give: metal + acid → salt + hydrogen. Those below do not.' : 'The acid test here is for metals.'];
    if (f[0] === 'Fe') it.a.cuso4 = ['Brown copper coats the iron; blue fades', 'Displacement: iron is more reactive than copper. Fe + CuSO₄ → FeSO₄ + Cu'];
    return it;
  });
  ITEMS.push(
    C('Water', 'Compounds', '#9fd0f5', 7, { heat: ['Boils at 100 °C', 'A physical change: liquid to gas.'] }),
    C('Ethanol (alcohol)', 'Compounds', '#dff1f5', 7, { heat: ['!Stopped: use the water bath', 'Ethanol vapour catches fire easily. Never heat it over a flame.'], bath: ['Boils gently at about 78 °C', 'The water bath heats evenly with no flame near the alcohol.'], water: ['Mixes completely', 'Ethanol and water are miscible.'] }),
    C('Salt (NaCl)', 'Compounds', '#f4f4f4', 7, { water: ['Dissolves', 'Water pulls the sodium and chloride ions apart. It is a solution.'], heat: ['Yellow flame', 'The sodium in salt gives the colour.'] }),
    C('Sugar', 'Compounds', '#fbf6ea', 7, { water: ['Dissolves', 'Sugar molecules spread between water molecules.'], heat: ['Melts, browns, turns black', 'Heat breaks sugar down into carbon and water. A chemical change.'] }),
    C('Baking soda', 'Compounds', '#f2f2ee', 8.5, { heat: ['Gives off gas', 'Decomposition: 2NaHCO₃ → Na₂CO₃ + H₂O + CO₂'], acid: ['Fizzes', 'Acid + carbonate makes a salt, water and carbon dioxide.'] }),
    C('Calcium carbonate', 'Compounds', '#e8e4da', null, { heat: ['Slowly becomes quicklime', 'Decomposition: CaCO₃ → CaO + CO₂. It needs a very strong flame.'], acid: ['Fizzes', 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂'] }),
    C('Copper sulfate', 'Compounds', '#2b8fd6', 4, { heat: ['Blue crystals turn white', 'The water locked in the crystals is driven off. Adding water turns it blue again.'], water: ['Blue solution', 'It dissolves.'] }),
    C('Vinegar', 'Acids and bases', '#f3e7b3', 3),
    C('Dilute hydrochloric acid', 'Acids and bases', '#eef6ee', 1),
    C('Sodium hydroxide solution', 'Acids and bases', '#eef0fb', 13, { acid: ['Warms up; turns neutral', 'Neutralisation: HCl + NaOH → NaCl + H₂O'], cuso4: ['Blue solid appears', 'Precipitation (double displacement): CuSO₄ + 2NaOH → Cu(OH)₂ + Na₂SO₄'] }),
    C('Ammonia solution', 'Acids and bases', '#eef0fb', 11),
    C('Salt water', 'Mixtures', '#bfe0f5', 7, { evap: ['White salt is left', 'Evaporation: water leaves, dissolved salt stays.'], distil: ['Pure water collects', 'Distillation: boil, then cool the vapour.'] }),
    C('Sand and water', 'Mixtures', '#c9ad7f', 7, { filter: ['Sand stays in the paper', 'Filtration separates an insoluble solid from a liquid.'] }),
    C('Sand and iron filings', 'Mixtures', '#9b8a70', null, { magnet: ['Iron jumps to the magnet', 'Iron is magnetic; sand is not.'] }),
    C('Oil and water', 'Mixtures', '#e8c94f', null, { funnel: ['Two layers run off separately', 'They do not mix, and oil is less dense so it floats.'] }),
    C('Black ink', 'Mixtures', '#22222a', null, { chroma: ['Separate colour bands', 'Chromatography: dyes travel up the paper at different speeds.'] }));
  var ACT = { heat: '🔥 Bunsen burner', water: '🚰 Sink: add water', bath: '♨ Water bath', acid: 'Add dilute acid', cuso4: 'Add copper sulfate', ind: 'Universal indicator', scope: '🔬 Special microscope', filter: 'Filter', evap: 'Evaporate', distil: 'Distil', funnel: 'Separating funnel', magnet: 'Magnet', chroma: 'Chromatography' };
  var GEAR = { 'Beaker': 'Holds and mixes liquids.', 'Test tube': 'For small reactions.', 'Conical flask': 'Swirl without spilling.', 'Measuring cylinder': 'Measures liquid volume; read at eye level.', 'Bunsen burner': 'Open the air hole for a hot blue flame; close it for a visible yellow safety flame.', 'Tripod and gauze': 'Support a container and spread the heat.', 'Tongs': 'Hold hot things.', 'Safety goggles': 'Always protect your eyes.', 'Thermometer': 'Measures temperature.', 'Dropper': 'Adds liquid drop by drop.', 'Filter funnel': 'Used with filter paper.', 'Evaporating dish': 'Holds a solution while water evaporates.', 'Liebig condenser': 'Cools vapour during distillation.', 'Separating funnel': 'Separates liquids that do not mix.', 'Water bath': 'Gentle, even heating.', 'Sink': 'Rinsing and washing hands.', 'Microscope': 'Magnifies. Real atoms need special instruments such as a scanning tunnelling microscope.' };
  /* from grade|title|explanation|extra for grades 7-8 */
  var LEARN = [
    '5|Elements, compounds, mixtures|An element has one kind of atom. A compound has different atoms chemically joined. A mixture is substances together but not joined.|Compounds have fixed ratios; mixtures do not.',
    '5|Acids and bases|Acids taste sour, bases feel soapy (never taste or touch lab chemicals). Indicator turns red in acid, green if neutral, purple in strong base.|pH below 7 is acidic, 7 neutral, above 7 basic. Acid + base → salt + water.',
    '5|Separation techniques|Filtration, evaporation, distillation, magnets, separating funnel and chromatography each use a difference in properties.|Choose by solubility, boiling point, magnetism or density.',
    '6|Types of reactions|Combination: A + B → AB. Decomposition: AB → A + B. Displacement: a stronger metal takes a weaker one’s place.|Also double displacement (partners swap), neutralisation and combustion.',
    '7|Reactivity series|Most to least: K, Na, Li, Ba, Ca, Mg, Al, Mn, Cr, Fe, (H), Cu, Hg, Ag, Au.|A metal displaces those below it from their compounds. Only metals above H release hydrogen from dilute acid.',
    '5|Atoms|Everything is made of atoms: protons and neutrons in the nucleus, electrons around it.|Atomic number = protons. Mass number = protons + neutrons. Outer electrons decide reactivity.'];
  /* from grade|item|action */
  var EXP = ['5|Sand and water|filter', '5|Salt water|evap', '5|Sand and iron filings|magnet', '5|Black ink|chroma', '5|Vinegar|ind', '5|Oil and water|funnel', '6|Magnesium (Mg)|heat', '6|Copper sulfate|heat', '6|Baking soda|acid', '6|Ethanol (alcohol)|bath', '7|Iron (Fe)|cuso4', '7|Sodium hydroxide solution|acid', '7|Magnesium (Mg)|acid', '7|Lithium (Li)|heat', '8|Calcium carbonate|heat', '8|Sodium hydroxide solution|cuso4', '8|Copper (Cu)|acid', '8|Potassium (K)|water'];

  function h(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function b(txt, fn, cls) { var n = h('button', 'btn sm ' + (cls || 'ghost'), txt); n.type = 'button'; n.onclick = fn; return n; }
  function why(text) { var d = h('details'); d.appendChild(h('summary', null, 'ⓘ Why?')); d.appendChild(h('p', null, text)); return d; }
  function atom(f) {
    var s = f[4].split(','), o = '<svg viewBox="-110 -110 220 220" role="img" aria-label="Atom model"><circle r="16" fill="#e4572e"/><text y="5" text-anchor="middle" fill="#fff">' + f[0] + '</text>';
    s.forEach(function (n, i) { var r = 26 + i * 15; o += '<circle r="' + r + '" fill="none" stroke="currentColor" opacity=".3"/>'; for (var k = 0; k < n; k++) { var a = k / n * 6.283; o += '<circle cx="' + (r * Math.cos(a)).toFixed(1) + '" cy="' + (r * Math.sin(a)).toFixed(1) + '" r="2.6" fill="currentColor"/>'; } });
    return o + '</svg>';
  }

  window.SSLabs = { mount: function (root) {
    var grade = 0, cur = null, done = {}, day, key;
    root.lang = 'en'; root.dir = 'ltr'; root.className += ' lab';
    function today() {
      var d = new Date(); day = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
      key = 'ss_labs_' + day; try { done = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { done = {}; }
    }
    function start() {
      root.textContent = ''; root.appendChild(h('h2', null, 'The Labs (Experimental)')); root.appendChild(h('p', 'lab-warn', SAFE));
      root.appendChild(h('p', null, 'Which grade are you in?'));
      [5, 6, 7, 8].forEach(function (g) { root.appendChild(b('Grade ' + g, function () { grade = g; draw(); })); });
    }
    function draw() {
      today(); cur = null; root.textContent = '';
      root.appendChild(h('h2', null, 'Chemistry lab, grade ' + grade)); root.appendChild(b('Change grade', start));
      root.appendChild(h('p', 'lab-warn', SAFE));
      var grid = h('div', 'lab-grid'), side = h('aside'), main = h('div'), bench = h('div', 'lab-bench'), out = h('div', 'lab-out'), acts = h('div'), shelf = h('div');
      out.setAttribute('aria-live', 'polite');
      bench.innerHTML = '<div><i class="flame"></i><i class="burner"></i>Bunsen burner</div><div><i class="sample"></i><span>Empty desk</span></div><div><i class="flame"></i><i class="burner"></i>Bunsen burner</div><div><i class="sink"></i>Sink</div><div><i class="bath"></i>Water bath</div>';
      var sample = bench.querySelector('.sample'), label = sample.nextSibling;
      function pick(it) {
        cur = it; sample.style.background = it.c; label.textContent = it.n; bench.className = 'lab-bench'; out.textContent = ''; acts.textContent = '';
        Object.keys(ACT).forEach(function (k) {
          var ok = it.a[k] || (k === 'ind' && it.p != null) || (k === 'scope' && it.el);
          if (ok) acts.appendChild(b(ACT[k], function () { run(k); }));
        });
      }
      function run(k) {
        var it = cur, r = it.a[k], f = it.el; out.textContent = ''; bench.className = 'lab-bench';
        if (k === 'scope') {
          var box = h('div', 'lab-atom'); box.innerHTML = atom(f); out.appendChild(box);
          r = [f[1] + ': ' + f[2] + ' protons, ' + (f[3] - f[2]) + ' neutrons, ' + f[2] + ' electrons', 'This is a simplified shell model (' + f[4] + '). Real electrons form fuzzy clouds, and no ordinary microscope can see inside an atom. Neutron number is for a common isotope.'];
        } else if (k === 'ind') {
          var p = it.p; r = [p < 3 ? 'Red: strong acid' : p < 7 ? 'Orange-yellow: weak acid' : p === 7 ? 'Green: neutral' : p < 11 ? 'Blue: weak base' : 'Purple: strong base', 'Universal indicator changes colour with pH (here about ' + p + ').'];
          sample.style.background = p < 3 ? '#d7263d' : p < 7 ? '#f2a22c' : p === 7 ? '#3a9d4a' : p < 11 ? '#2f6fd6' : '#6b3fa0';
        } else {
          var blocked = f && k === 'heat' && f[6][0] === '!' || r[0] === 'Stopped: use the water bath';
          if (!blocked) bench.className = 'lab-bench ' + k + (f && f[0] === 'Mg' && k === 'heat' ? ' white' : '');
        }
        out.appendChild(h('h3', null, r[0].replace('!', ''))); out.appendChild(why(r[1])); out.appendChild(h('small', null, SAFE));
        var id = it.n + '|' + k; done[id] = 1; try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) {}
        tasks();
      }
      function tasks() {
        side.textContent = ''; side.appendChild(h('h3', null, 'Today’s 3 experiments'));
        var pool = EXP.filter(function (x) { return +x[0] <= grade; });
        for (var i = 0; i < 3; i++) (function (x) {
          var f = x.split('|');
          side.appendChild(b((done[f[1] + '|' + f[2]] ? '✓ ' : '') + f[1] + ': ' + ACT[f[2]], function () { pick(ITEMS.filter(function (t) { return t.n === f[1]; })[0]); }));
        })(pool[(day * 3 + i) % pool.length]);
        side.appendChild(h('small', null, 'New set every day. ' + SAFE));
      }
      function group(title, kids) { var d = h('details'); d.appendChild(h('summary', null, title)); kids.forEach(function (k) { d.appendChild(k); }); shelf.appendChild(d); }
      shelf.appendChild(h('h3', null, 'Chemicals'));
      ['Elements', 'Compounds', 'Mixtures', 'Acids and bases'].forEach(function (g) {
        group(g, ITEMS.filter(function (i) { return i.g === g; }).map(function (i) { return b(i.n, function () { pick(i); }); }));
      });
      shelf.appendChild(h('h3', null, 'Equipment'));
      group('Scientific equipment', Object.keys(GEAR).map(function (n) { var w = h('div'); w.appendChild(h('strong', null, n)); w.appendChild(why(GEAR[n])); return w; }));
      var learn = h('div'); learn.appendChild(h('h3', null, 'Learn the concepts'));
      LEARN.forEach(function (s) { var f = s.split('|'); if (+f[0] <= grade) { var d = h('details'); d.appendChild(h('summary', null, 'ⓘ ' + f[1])); d.appendChild(h('p', null, f[2] + (grade >= 7 ? ' ' + f[3] : ''))); learn.appendChild(d); } });
      [bench, h('p', null, 'Choose a chemical from the shelf, then an action.'), acts, out, shelf, learn].forEach(function (n) { main.appendChild(n); });
      grid.appendChild(side); grid.appendChild(main); root.appendChild(grid); tasks();
    }
    start();
  } };
})();
