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

  /* ---- Drag and drop, ions, mixing and heat ---- */
  var IONS = 'H|1|H,Li|1|Li,Na|1|Na,K|1|K,Mg|2|Mg,Ca|2|Ca,Ba|2|Ba,Al|3|Al,Fe|2|Fe,Fe|3|Fe,Cu|2|Cu,Ag|1|Ag,Cl|-1|chloride,Br|-1|bromide,I|-1|iodide,F|-1|fluoride,O|-2|oxide,S|-2|sulfide,OH|-1|hydroxide,SO₄|-2|sulfate,CO₃|-2|carbonate,NO₃|-1|nitrate'.split(',').map(function (s) {
    var f = s.split('|'), q = +f[1], m = Math.abs(q);
    return { s: f[0], q: q, name: f[2], n: f[0] + (m > 1 ? '⁰¹²³'[m] : '') + (q > 0 ? '⁺' : '⁻') + ' ion', c: q > 0 ? '#f4a9a0' : '#a9c6f4' };
  });
  var RANK = 'K Na Li Ba Ca Mg Al Mn Cr Fe H Cu Hg Ag Au'.split(' ');
  var CH = { K: 1, Na: 1, Li: 1, Ba: 2, Ca: 2, Mg: 2, Al: 3, Mn: 2, Cr: 3, Fe: 2, Cu: 2 };
  /* pair: product, minimum °C, type */
  var PAIR = { 'H O': ['Water, H₂O (needs a flame or spark)', 500], 'Cl Na': ['Sodium chloride, NaCl', 100], 'Cl K': ['Potassium chloride, KCl', 25], 'Mg O': ['Magnesium oxide, MgO, with white light', 500], 'C O': ['Carbon dioxide, CO₂', 700], 'O S': ['Sulfur dioxide, SO₂', 250], 'Fe S': ['Iron sulfide, FeS', 500], 'Ca O': ['Calcium oxide, CaO', 400], 'Li O': ['Lithium oxide, Li₂O', 200], 'Na O': ['Sodium oxides, mainly Na₂O₂', 100], 'Al O': ['Aluminium oxide, Al₂O₃', 700], 'Cu O': ['Black copper oxide, CuO', 400], 'Fe O': ['Iron oxide, Fe₃O₄', 700], 'H N': ['Ammonia, NH₃ (also needs pressure and an iron catalyst)', 400], 'Cl H': ['Hydrogen chloride, HCl (needs light or a flame)', 250], 'Cl Mg': ['Magnesium chloride, MgCl₂', 400], 'Ca Cl': ['Calcium chloride, CaCl₂', 300], 'Cl Fe': ['Iron(III) chloride, FeCl₃', 300], 'Cu S': ['Copper sulfide', 400], 'Mg N': ['Magnesium nitride, Mg₃N₂', 600] };
  ('K O|Potassium superoxide, KO₂|100,Ba O|Barium oxide, BaO|500,Mn O|Manganese oxide, Mn₃O₄|700,Cr O|Chromium oxide, Cr₂O₃|800,Si O|Silicon dioxide, SiO₂|900,P O|Phosphorus oxide, P₄O₁₀|50,B O|Boron oxide, B₂O₃|700,Be O|Beryllium oxide, BeO|900,' +
  'Ag S|Silver sulfide, Ag₂S|25,Na S|Sodium sulfide, Na₂S|130,K S|Potassium sulfide, K₂S|100,Mg S|Magnesium sulfide, MgS|600,Ca S|Calcium sulfide, CaS|500,Al S|Aluminium sulfide, Al₂S₃|700,Hg S|Mercury sulfide, HgS|25,H S|Hydrogen sulfide, H₂S|300,' +
  'Li Cl|Lithium chloride, LiCl|200,Al Cl|Aluminium chloride, AlCl₃|200,Ba Cl|Barium chloride, BaCl₂|300,Mn Cl|Manganese chloride, MnCl₂|400,Cr Cl|Chromium chloride, CrCl₃|600,P Cl|Phosphorus chloride, PCl₃|25,Cu Cl|Copper chloride, CuCl₂|300,Ag Cl|Silver chloride, AgCl|150,Au Cl|Gold chloride, AuCl₃|200,' +
  'Br Na|Sodium bromide, NaBr|100,Br K|Potassium bromide, KBr|25,Br Mg|Magnesium bromide, MgBr₂|300,Br Ca|Calcium bromide, CaBr₂|300,Br Al|Aluminium bromide, AlBr₃|25,Br Fe|Iron(III) bromide, FeBr₃|200,Br H|Hydrogen bromide, HBr|300,' +
  'I Na|Sodium iodide, NaI|100,I K|Potassium iodide, KI|100,I Mg|Magnesium iodide, MgI₂|300,I Al|Aluminium iodide, AlI₃|25,I Fe|Iron(II) iodide, FeI₂|400,I H|Hydrogen iodide, HI (reversible)|400,' +
  'F H|Hydrogen fluoride, HF|25,F Na|Sodium fluoride, NaF|25,F Ca|Calcium fluoride, CaF₂|25,C H|Methane, CH₄ (needs a nickel catalyst)|500,Li N|Lithium nitride, Li₃N|25,Ca N|Calcium nitride, Ca₃N₂|400,C Si|Silicon carbide, SiC|1600,C Fe|Iron carbide, Fe₃C|1000').split(/,(?=[A-Z][a-z]? [A-Z])/).forEach(function (r) {
    var f = r.split('|'); PAIR[f[0].split(' ').sort().join(' ')] = [f[1], +f[2]];
  });
  var FLAME = { Li: '#e0223c', Na: '#ffb000', K: '#b57bee', Ca: '#d9582b', Ba: '#8fd14f', Cu: '#1fc7a5', B: '#3fd45a', Mg: '#fff', S: '#3b5bff', Fe: '#ff8c1a', C: '#ff7a1a', 'Salt (NaCl)': '#ffb000' };
  var USE = { 'Filter funnel': 'filter', 'Evaporating dish': 'evap', 'Liebig condenser': 'distil', 'Separating funnel': 'funnel', 'Water bath': 'bath', 'Sink': 'water', 'Microscope': 'scope' };
  function burner(cell) {
    cell.appendChild(h('span', 'held'));
    var on = b('Light', function () { var lit = cell.classList.toggle('on'); on.textContent = lit ? 'Turn off' : 'Light'; if (!lit) cell.querySelector('.held').textContent = ''; });
    cell.appendChild(on); cell.appendChild(b('Air hole', function () { cell.classList.toggle('yellow'); }));
    cell.hold = function (it) {
      var x = cell.querySelector('.held'), key = it.el ? it.el[0] : it.n; x.textContent = it.n; x.style.borderColor = it.c;
      var blocked = it.el && it.el[6][0] === '!' || it.n.indexOf('Ethanol') === 0;
      if (!blocked && FLAME[key]) cell.style.setProperty('--fl', FLAME[key]); else cell.style.removeProperty('--fl');
    };
  }
  var INSOL = ['Ag Cl', 'Ag Br', 'Ag I', 'Ag CO₃', 'Ba SO₄', 'Ba CO₃', 'Ca CO₃', 'Ca F', 'Mg CO₃', 'Mg OH', 'Mg F', 'Cu CO₃', 'Cu OH', 'Cu S', 'Fe CO₃', 'Fe OH', 'Fe S', 'Ag S', 'Al OH'];
  var PT = { H: [-259, -253], He: [-272, -269], Li: [181, 1342], Be: [1287, 2470], B: [2076, 3927], C: [3640, 3642], N: [-210, -196], O: [-219, -183], F: [-220, -188], Ne: [-249, -246], Na: [98, 883], Mg: [650, 1090], Al: [660, 2470], Si: [1414, 3265], P: [44, 281], S: [115, 445], Cl: [-102, -34], Ar: [-189, -186], K: [63, 759], Ca: [842, 1484], Br: [-7, 59], I: [114, 184], Au: [1064, 2856], Ba: [727, 1845], Ag: [962, 2162], Hg: [-39, 357], Mn: [1246, 2061], Cr: [1907, 2671], Fe: [1538, 2862], Cu: [1085, 2562], 'Water': [0, 100], 'Ethanol (alcohol)': [-114, 78], 'Salt (NaCl)': [801, 1465] };
  function formula(c, a) {
    var x = Math.abs(a.q), y = c.q; if (x === y) x = y = 1;
    function part(s, n) { return n > 1 ? (s.length > 1 && /[A-Z₀-₉].*[A-Z₀-₉]/.test(s) ? '(' + s + ')' : s) + '₀₁₂₃'[n] : s; }
    return part(c.s, x) + part(a.s, y);
  }
  function react(x, y, T) {
    var i = x.q ? x : y.q ? y : null, e = x.el ? x : y.el ? y : null;
    if (x.q && y.q) {
      if (x.q * y.q > 0) return ['They repel', 'Ions with the same charge push each other away. You need one positive and one negative ion.'];
      var c = x.q > 0 ? x : y, a = x.q > 0 ? y : x, k = c.s + ' ' + a.s;
      if (k === 'H OH') return ['Water forms', 'Neutralisation: H⁺ + OH⁻ → H₂O'];
      if (k === 'H CO₃') return ['Fizzing: carbon dioxide', '2H⁺ + CO₃²⁻ → H₂O + CO₂'];
      if (k === 'Ag OH') return ['Brown solid: silver oxide', 'Silver hydroxide is unstable and becomes Ag₂O.'];
      if ((c.q === 3 && (a.s === 'CO₃' || a.s === 'S' || a.s === 'I')) || k === 'Cu I' || a.s === 'O') return ['More complex than a simple swap', 'These ions react with water or swap electrons, so you do not get the simple compound.'];
      return INSOL.indexOf(k) > -1 ? ['Solid precipitate: ' + formula(c, a), 'The ions attract so strongly that the compound does not dissolve. Total charge is zero.'] : [formula(c, a) + ' (ions stay dissolved)', 'Opposite charges balance in this formula. In water the ions move about freely; a solid forms if the water evaporates.'];
    }
    if (i && e) {
      var m = e.el[0], r = RANK.indexOf(m);
      if (i.q < 0) {
        var hal = ['F', 'Cl', 'Br', 'I'], h1 = hal.indexOf(m), h2 = hal.indexOf(i.s);
        if (h1 > 0 && h2 > -1) return h1 < h2 ? ['Displacement: ' + i.s + '₂ is set free', 'A more reactive halogen takes electrons from a less reactive halide ion.'] : ['No reaction', 'The halogen is not more reactive than the ion.'];
      } else if (r > -1 && m !== 'H') {
        if (r < 5) return ['Reacts with the water first', m + ' is so reactive that it makes hydrogen and a hydroxide before it can displace the metal.'];
        return r < RANK.indexOf(i.s) ? [i.s === 'H' ? 'Hydrogen bubbles; ' + m + ' dissolves' : i.s + ' metal appears; ' + m + ' dissolves', 'Displacement: ' + m + ' is higher in the reactivity series, so it gives electrons to the ' + i.n + ' and becomes an ion with charge ' + (CH[m] || 1) + '+.'] : ['No reaction', m + ' is not higher than ' + i.s + ' in the reactivity series.'];
      }
    } else if (e && x.el && y.el) {
      var s = [x.el[0], y.el[0]].sort(), p = PAIR[s.join(' ')];
      if (/He|Ne|Ar/.test(s.join(' '))) return ['No reaction', 'Noble gases have full outer shells.'];
      if (p) return T < p[1] ? ['Nothing yet: add heat', 'The particles need more energy to react. Raise the heat to at least ' + p[1] + ' °C.'] : ['Forms ' + p[0], 'Combination reaction: two elements join into a compound. Outer electrons are shared or transferred.'];
      if (RANK.indexOf(s[0]) > -1 && RANK.indexOf(s[1]) > -1 && s.indexOf('H') < 0) return ['No new compound', 'Two metals do not normally make a compound. Melted together they can form a mixture called an alloy.'];
    }
    return ['Not in this lab yet', 'This pair is not modelled here. That does not mean nothing happens in real life.'];
  }
  function drag(node, it, drop) {
    var sx, sy, g, moved;
    node.classList.add('chip');
    node.onpointerdown = function (ev) {
      sx = ev.clientX; sy = ev.clientY; moved = false; node.setPointerCapture(ev.pointerId);
      node.onpointermove = function (m) {
        if (!g && Math.abs(m.clientX - sx) + Math.abs(m.clientY - sy) > 8) { g = h('div', 'lab-ghost', it.n); document.body.appendChild(g); moved = true; }
        if (g) { var dy = m.clientY < 60 ? -18 : m.clientY > innerHeight - 60 ? 18 : 0; if (dy) window.scrollBy({ top: dy, behavior: 'instant' }); g.style.left = m.clientX + 'px'; g.style.top = m.clientY + 'px'; }
      };
      node.onpointerup = node.onpointercancel = function (u) {
        node.onpointermove = null; if (!g) return; g.remove(); g = null;
        var t = document.elementFromPoint(u.clientX, u.clientY); t = t && t.closest('[data-drop]');
        if (t && u.type === 'pointerup') drop(it, t.getAttribute('data-drop'), t);
      };
    };
    var tap = node.onclick; node.onclick = function () { if (!moved) tap(); moved = false; };
    return node;
  }
  function mixer(sample) {
    var box = h('section'), zone = h('div', 'lab-mix'), res = h('div', 'lab-out'), held = [], T = 25, cur = null;
    box.appendChild(h('h3', null, 'Mixing beaker')); zone.setAttribute('data-drop', 'mix'); box.appendChild(zone);
    var lab = h('label', 'lab-heat'), sl = h('input'), read = h('strong'), cv = h('canvas');
    sl.type = 'range'; sl.min = -273; sl.max = 4000; sl.value = 25; cv.width = 320; cv.height = 170;
    lab.appendChild(h('span', null, 'Heat control ')); lab.appendChild(read); lab.appendChild(sl);
    function show() {
      zone.textContent = held.length ? held.map(function (i) { return i.n; }).join('  +  ') : 'Drag two elements or ions here';
      res.textContent = '';
      if (held.length === 2) { var r = react(held[0], held[1], T); res.appendChild(h('h3', null, r[0])); res.appendChild(why(r[1])); res.appendChild(h('small', null, SAFE)); }
      zone.className = 'lab-mix' + (held.length === 2 && /Forms|Solid|Fizz|bubbles|appears|Water|Displace|solid/.test(res.firstChild.textContent) ? ' go' : '');
    }
    function state() {
      var p = cur && PT[cur.el ? cur.el[0] : cur.n];
      return !p ? null : T < p[0] ? 'solid' : T < p[1] ? 'liquid' : 'gas';
    }
    function temp() { T = +sl.value; var s = state(); read.textContent = T + ' °C' + (cur ? ', ' + cur.n + (s ? ' is a ' + s : ' (particle motion only)') : ''); }
    sl.oninput = function () { temp(); show(); };
    box.appendChild(b('Empty beaker', function () { held = []; show(); }));
    [res, lab, cv, h('small', null, 'Particle model, not to scale. Hotter particles move faster. Very high temperatures go beyond a real Bunsen burner.')].forEach(function (n) { box.appendChild(n); });
    var ps = [], c = cv.getContext('2d');
    for (var k = 0; k < 40; k++) ps.push({ x: 90 + (k % 8) * 20, y: 90 + Math.floor(k / 8) * 18, hx: 90 + (k % 8) * 20, hy: 90 + Math.floor(k / 8) * 18, a: k * 2.4 });
    requestAnimationFrame(function tick() {
      if (!cv.isConnected) return;
      var s = state() || 'gas', v = Math.sqrt((T + 273) / 298), col = cur && cur.c || '#4a8cff';
      c.clearRect(0, 0, 320, 170);
      ps.forEach(function (p) {
        if (s === 'solid') { p.x = p.hx + (Math.random() - .5) * v * 3; p.y = p.hy + (Math.random() - .5) * v * 3; }
        else {
          p.a += (Math.random() - .5) * .4; p.x += Math.cos(p.a) * v; p.y += Math.sin(p.a) * v;
          var top = s === 'liquid' ? 95 : 7;
          if (p.x < 7 || p.x > 313) { p.a = 3.1416 - p.a; p.x = Math.max(7, Math.min(313, p.x)); }
          if (p.y < top || p.y > 163) { p.a = -p.a; p.y = Math.max(top, Math.min(163, p.y)); }
        }
        c.beginPath(); c.arc(p.x, p.y, 7, 0, 6.3); c.fillStyle = col; c.fill(); c.strokeStyle = '#555'; c.stroke();
      });
      requestAnimationFrame(tick);
    });
    show(); temp();
    return { el: box, watch: function (it) { cur = it; temp(); }, add: function (it) { if (!it.el && !it.q) { res.textContent = 'The mixing beaker takes elements and ions only.'; return; } if (held.length > 1) held = []; held.push(it); if (it.el) cur = it; temp(); show(); } };
  }

  /* Line drawings, 60 x 80, in the same order as GEAR */
  var ART = ['M10 15h40v55q0 5-5 5H15q-5 0-5-5zM10 30h10M10 45h10M10 60h10', 'M22 8h16M24 8v55a6 8 0 0 0 12 0V8', 'M23 8h14M25 8v22L8 72q-2 4 3 4h38q5 0 3-4L35 30V8', 'M22 8h16v64H22zM14 76h32M22 22h7M22 34h7M22 46h7M22 58h7', 'M26 30h8v40h-8zM14 76h32v-6H14zM30 28q-10-10 0-24q10 14 0 24M26 58H8', 'M8 30h44M14 30L8 76M46 30l6 46M12 24h36', 'M20 6q18 30 0 68M40 6q-18 30 0 68', 'M4 32h52v16q-10 6-18 0h-16q-8 6-18 0zM4 36L0 28M56 36l4-8', 'M26 6h8v52a9 9 0 1 1-8 0zM30 30v36', 'M24 6h12v14H24zM26 20v38l4 18l4-18V20', 'M6 14h48L34 44v30h-8V44z', 'M6 40h48q-4 26-24 26T6 40M2 40h6', 'M6 20l48 30M12 14l48 30M20 24l-6 10M42 38l-6 10M6 20l6-6M54 50l6-6', 'M24 6h12v8H24zM30 14C4 26 16 48 28 56v20h4V56c12-8 24-30-2-42M22 62h16', 'M6 34h48v38H6zM6 46q12 6 24 0t24 0', 'M6 40h48q-2 30-24 30T6 40M36 40V20q0-10-12-6', 'M10 76h40M42 76Q52 40 30 22M16 8l16 18M24 54h24M22 36l12 12'];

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
      var mix = mixer(sample);
      ['heat', 'desk', 'heat', 'water', 'bath'].forEach(function (z, i) { bench.children[i].setAttribute('data-drop', z); });
      var tray = h('div', 'lab-tray'); tray.setAttribute('data-drop', 'desk');
      var hint = h('span', null, 'Your desk: drag equipment here, or tap it in the Equipment tab.'); tray.appendChild(hint);
      function icon(i) { var x = h('span'); x.innerHTML = '<svg viewBox="-4 0 68 80" aria-hidden="true"><path d="' + ART[i] + '"/></svg>'; return x.firstChild; }
      function takeOut(g) {
        var card = h('div', 'lab-gear'); hint.hidden = true; card.appendChild(icon(g.i)); card.appendChild(h('strong', null, g.n)); card.appendChild(why(GEAR[g.n])); card.setAttribute('data-drop', 'gear');
        var note = h('small', null, 'Drop a chemical here');
        if (g.n === 'Bunsen burner') { card.insertBefore(h('i', 'flame'), card.firstChild); burner(card); }
        if (g.n === 'Safety goggles') note.textContent = 'Goggles on. Good habit!';
        card.use = function (it) {
          if (it.gear) return;
          if (g.n === 'Bunsen burner') return heatOn(card, it);
          if (it.q) return mix.add(it);
          if (/Beaker|flask|Test tube/.test(g.n) && card.held && card.held !== it && it.el && card.held.el) { var r = react(card.held, it, 25); note.textContent = card.held.n + ' + ' + it.n + ': ' + r[0] + '. ' + r[1]; card.held = it; return; }
          card.held = it;
          var k = USE[g.n]; card.querySelector('svg').style.background = 'linear-gradient(transparent 55%,' + it.c + ' 55%)';
          if (g.n === 'Thermometer') { note.textContent = it.n + ' at room temperature: 25 °C'; return; }
          note.textContent = 'Holding ' + it.n;
          if (!k) return pick(it);
          if ((k === 'evap' || k === 'distil') && !document.querySelector('.lab .on')) { note.textContent = 'Light a Bunsen burner first.'; return; }
          pick(it); if (it.a[k] || k === 'scope' && it.el) run(k); else note.textContent = 'This equipment does nothing to ' + it.n + ' in this lab.';
        };
        card.appendChild(note); card.appendChild(b('Use selected chemical', function () { if (cur) card.use(cur); else note.textContent = 'Tap a chemical first.'; }));
        card.appendChild(b('Put away', function () { card.remove(); hint.hidden = tray.children.length > 1; })); tray.appendChild(card); card.scrollIntoView({ block: 'nearest' });
      }
      burner(bench.children[0]); burner(bench.children[2]);
      function heatOn(cell, it) {
        if (!cell.classList.contains('on')) { out.textContent = 'Light this burner first.'; return; }
        pick(it); if (it.a.heat) { cell.hold(it); run('heat'); } else out.textContent = 'There is no heating result for ' + it.n + ' yet.';
      }
      function drop(it, z, t) {
        if (it.gear) return takeOut(it);
        if (z === 'heat' && !it.q) return heatOn(t, it);
        if (z === 'gear') return t.use(it);
        if (z === 'mix' || it.q) return mix.add(it);
        pick(it); if (z !== 'desk') { if (it.a[z]) run(z); else out.textContent = 'There is no test for ' + it.n + ' at that station yet.'; }
      }
      function pick(it) {
        cur = it; mix.watch(it); sample.style.background = it.c; label.textContent = it.n; bench.className = 'lab-bench'; out.textContent = ''; acts.textContent = '';
        if (it.el) acts.appendChild(b('Add to mixing beaker', function () { mix.add(it); }, ''));
        Object.keys(ACT).forEach(function (k) {
          var ok = it.a[k] || (k === 'ind' && it.p != null) || (k === 'scope' && it.el);
          if (ok) acts.appendChild(b(ACT[k], function () { run(k); }));
        });
      }
      function run(k) {
        var it = cur, r = it.a[k], f = it.el; out.textContent = '';
        if (k === 'heat') { var lit = root.querySelector('.on'); if (!lit) { out.textContent = 'Light a Bunsen burner first.'; return; } lit.hold(it); } bench.className = 'lab-bench';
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
      shelf.className = 'lab-shelf'; var nav = h('div', 'lab-tabs'), panes = h('div', 'lab-pane'); shelf.appendChild(nav); shelf.appendChild(panes);
      function group(title, kids) {
        var d = h('div'), t = b(title, function () {
          [].forEach.call(panes.children, function (p) { p.hidden = p !== d; });
          [].forEach.call(nav.children, function (n) { n.setAttribute('aria-pressed', n === t); });
        });
        kids.forEach(function (k) { d.appendChild(k); }); nav.appendChild(t); panes.appendChild(d);
      }
      ['Elements', 'Compounds', 'Mixtures', 'Acids and bases'].forEach(function (g) {
        group(g, ITEMS.filter(function (i) { return i.g === g; }).map(function (i) { return drag(b(i.n, function () { pick(i); }), i, drop); }));
      });
      group('Ions', IONS.map(function (i) { return drag(b(i.n, function () { mix.add(i); }), i, drop); }));
      group('Equipment', Object.keys(GEAR).map(function (n, i) { var g = { n: n, i: i, gear: true }, x = b(n, function () { takeOut(g); }); x.insertBefore(icon(i), x.firstChild); return drag(x, g, drop); }));
      nav.firstChild.click();
      var learn = h('div'); learn.appendChild(h('h3', null, 'Learn the concepts'));
      LEARN.forEach(function (s) { var f = s.split('|'); if (+f[0] <= grade) { var d = h('details'); d.appendChild(h('summary', null, 'ⓘ ' + f[1])); d.appendChild(h('p', null, f[2] + (grade >= 7 ? ' ' + f[3] : ''))); learn.appendChild(d); } });
      var work = h('div', 'lab-work'), stage = h('div');
      [bench, tray, acts, out, mix.el].forEach(function (n) { stage.appendChild(n); }); work.appendChild(stage); work.appendChild(shelf);
      stage.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-drop]'); if (!t || !cur || ev.target.closest('button, details, input')) return;
        var z = t.getAttribute('data-drop'); if (z !== 'desk') drop(cur, z, t);
      });
      [h('p', null, 'Tap a chemical, then tap a burner, sink, water bath, mixing beaker or desk equipment. Or drag it there.'), work, learn].forEach(function (n) { main.appendChild(n); });
      grid.appendChild(side); grid.appendChild(main); root.appendChild(grid); tasks();
    }
    start();
  } };
})();
