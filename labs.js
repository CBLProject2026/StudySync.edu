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

  /* ---- More compounds ---- */
  function SOLN(w) { return ['Dissolves', w || 'Water pulls the ions or molecules apart and they spread through the liquid. It is now a solution.']; }
  var DOES = ['Does not dissolve', 'The particles hold on to each other more strongly than they are attracted to water, so the solid settles at the bottom. You could separate it by filtering.'];
  ITEMS.push(
    C('Carbon dioxide', 'Compounds', '#e6eef0', null, { water: ['Dissolves a little; a weak acid forms', 'CO₂ + H₂O ⇌ H₂CO₃ (carbonic acid). This is why fizzy drinks are slightly acidic.'] }),
    C('Hydrogen peroxide', 'Compounds', '#e9f4ff', 7, { heat: ['Bubbles of oxygen', 'Decomposition: 2H₂O₂ → 2H₂O + O₂. A catalyst such as manganese dioxide makes it far faster.'] }),
    C('Magnesium oxide', 'Compounds', '#f6f6f2', 9, { heat: ['No change', 'It already contains oxygen and is extremely stable. It melts at about 2800 °C.'], water: DOES }),
    C('Copper oxide', 'Compounds', '#26262b', null, { heat: ['No change', 'Copper oxide is already fully oxidised, so heating in a Bunsen flame changes nothing.'], water: DOES }),
    C('Calcium oxide (quicklime)', 'Compounds', '#f3f3ee', 12, { water: ['Fizzes and gets very hot', 'CaO + H₂O → Ca(OH)₂. Exothermic: it releases heat and makes limewater. Never touch it.'] }),
    C('Silver nitrate', 'Compounds', '#f2f2f2', 6, { water: SOLN(), heat: ['Teacher demonstration only', 'It breaks down into silver and brown, toxic nitrogen dioxide gas. It also stains skin black.'] }),
    C('Barium chloride', 'Compounds', '#f4f4f4', 7, { water: SOLN(), heat: ['Apple-green flame', 'Barium electrons absorb energy, jump up and fall back, releasing green light. Barium compounds are poisonous: adults only.'] }),
    C('Potassium chloride', 'Compounds', '#f4f4f4', 7, { water: SOLN(), heat: ['Lilac flame', 'Excited potassium electrons release lilac light.'] }),
    C('Potassium bromide', 'Compounds', '#f4f4f4', 7, { water: SOLN(), heat: ['Lilac flame', 'The potassium gives the colour.'] }),
    C('Potassium iodide', 'Compounds', '#f4f4f4', 7, { water: SOLN(), heat: ['Lilac flame', 'The potassium gives the colour.'] }),
    C('Calcium chloride', 'Compounds', '#f1f1ee', 7, { water: SOLN('It dissolves and warms the water slightly.'), heat: ['Brick-red flame', 'Excited calcium electrons release red light.'] }),
    C('Iron sulfate', 'Compounds', '#b8dca0', 4, { water: SOLN('It dissolves to give a pale green solution.'), heat: ['Loses its water and turns pale', 'The water of crystallisation is driven off first. Stronger heating makes harmful sulfur gases, so stop there.'] }),
    C('Magnesium sulfate', 'Compounds', '#f5f5f5', 7, { water: SOLN(), heat: ['Loses its water', 'Epsom salt contains water of crystallisation that heat drives off.'] }),
    C('Sodium carbonate', 'Compounds', '#f8f8f8', 11, { water: SOLN('It dissolves and the solution is alkaline.'), acid: ['Fizzes', 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂'] }),
    C('Manganese dioxide', 'Compounds', '#25222a', null, { water: DOES }),
    C('Sand (silicon dioxide)', 'Compounds', '#d9bf86', null, { water: DOES, heat: ['No change', 'Silicon dioxide has a giant network of strong bonds and melts at about 1700 °C.'] }),
    C('Starch solution', 'Compounds', '#f6f4ea', 7, {}),
    C('Green ink', 'Mixtures', '#1f9a4a', null, { chroma: ['Separate colour bands', 'Chromatography: green ink is made of yellow and blue dyes, which travel up the paper at different speeds.'] }),
    C('Orange ink', 'Mixtures', '#ef8a1c', null, { chroma: ['Separate colour bands', 'Chromatography: orange ink is made of yellow and red dyes, which travel up the paper at different speeds.'] }),
    C('Dilute sulfuric acid', 'Acids and bases', '#eef6ee', 1),
    C('Dilute nitric acid', 'Acids and bases', '#eef6ee', 1),
    C('Lemon juice', 'Acids and bases', '#fbf3b8', 2),
    C('Limewater', 'Acids and bases', '#eef3f2', 12),
    C('Potassium hydroxide solution', 'Acids and bases', '#eef0fb', 14));
  ITEMS.forEach(function (i) { if (i.n === 'Silver nitrate') i.warn = true; });

  var ACT = { heat: '🔥 Bunsen burner', water: '🚰 Sink: add water', bath: '♨ Water bath', acid: 'Add dilute acid', cuso4: 'Add copper sulfate', ind: 'Universal indicator', scope: '🔬 Special microscope', filter: 'Filter', evap: 'Evaporate', distil: 'Distil', funnel: 'Separating funnel', magnet: 'Magnet', chroma: 'Chromatography' };
  var GEAR = { 'Beaker': 'Holds and mixes liquids.', 'Test tube': 'For small reactions.', 'Conical flask': 'Swirl without spilling.', 'Measuring cylinder': 'Measures liquid volume; read at eye level.', 'Bunsen burner': 'Open the air hole for a hot blue flame; close it for a visible yellow safety flame.', 'Tripod and gauze': 'Support a container and spread the heat.', 'Tongs': 'Hold hot things.', 'Safety goggles': 'Always protect your eyes.', 'Thermometer': 'Measures temperature.', 'Dropper': 'Adds liquid drop by drop.', 'Filter funnel': 'Used with filter paper.', 'Evaporating dish': 'Holds a solution while water evaporates.', 'Liebig condenser': 'Cools vapour during distillation.', 'Separating funnel': 'Separates liquids that do not mix.', 'Water bath': 'Gentle, even heating.', 'Sink': 'Rinsing and washing hands.', 'Microscope': 'Magnifies. Real atoms need special instruments such as a scanning tunnelling microscope.', 'Chromatography paper': 'Absorbent paper. Water climbs it and carries dyes at different speeds.', 'Magnet': 'Attracts iron, steel and nickel, so it can pull them out of a mixture.' };
  GEAR['Chromatography paper'] = 'Absorbent paper. Water creeps up it and carries the dyes of an ink at different speeds.';
  /* from grade|title|explanation|extra for grades 7-8 */
  var LEARN = [
    '5|Elements, compounds, mixtures|An element has one kind of atom. A compound has different atoms chemically joined. A mixture is substances together but not joined.|Compounds have fixed ratios; mixtures do not.',
    '5|Acids and bases|Acids taste sour, bases feel soapy (never taste or touch lab chemicals). Indicator turns red in acid, green if neutral, purple in strong base.|pH below 7 is acidic, 7 neutral, above 7 basic. Acid + base → salt + water.',
    '5|Separation techniques|Filtration, evaporation, distillation, magnets, separating funnel and chromatography each use a difference in properties.|Choose by solubility, boiling point, magnetism or density.',
    '6|Types of reactions|Combination: A + B → AB. Decomposition: AB → A + B. Displacement: a stronger metal takes a weaker one’s place.|Also double displacement (partners swap), neutralisation and combustion.',
    '7|Reactivity series|Most to least: K, Na, Li, Ba, Ca, Mg, Al, Mn, Cr, Fe, (H), Cu, Hg, Ag, Au.|A metal displaces those below it from their compounds. Only metals above H release hydrogen from dilute acid.',
    '7|Precipitation|When two clear solutions are mixed and an insoluble solid appears, that solid is a precipitate. The ions swap partners (double displacement). Silver nitrate + salt water gives a white precipitate of silver chloride.|Solubility rules: all nitrates dissolve; most chlorides do (not silver chloride); most carbonates and hydroxides do not.',
    '6|Redox: gaining and losing oxygen|When a substance gains oxygen it is oxidised. When it loses oxygen it is reduced. In CuO + H₂ → Cu + H₂O, copper oxide is reduced and hydrogen is oxidised.|Oxidation and reduction always happen together (redox). Reduction can also be gaining electrons.',
    '5|Atoms|Everything is made of atoms: protons and neutrons in the nucleus, electrons around it.|Atomic number = protons. Mass number = protons + neutrons. Outer electrons decide reactivity.'];
  /* from grade|item|action */
  var EXP = ['5|Sand and water|filter', '5|Salt water|evap', '5|Sand and iron filings|magnet', '5|Black ink|chroma', '5|Vinegar|ind', '5|Oil and water|funnel', '6|Magnesium (Mg)|heat', '6|Copper sulfate|heat', '6|Baking soda|acid', '6|Ethanol (alcohol)|bath', '7|Iron (Fe)|cuso4', '7|Sodium hydroxide solution|acid', '7|Magnesium (Mg)|acid', '7|Lithium (Li)|heat', '8|Calcium carbonate|heat', '8|Sodium hydroxide solution|cuso4', '8|Copper (Cu)|acid', '8|Potassium (K)|water', '5|Water|scope', '6|Carbon dioxide|scope', '7|Salt (NaCl)|scope', '8|Calcium carbonate|scope', '6|Lemon juice|ind', '7|Limewater|ind', '6|Potassium iodide|heat', '7|Calcium chloride|heat', '8|Barium chloride|heat', '8|Hydrogen peroxide|heat', '7|Sodium carbonate|acid', '6|Calcium oxide (quicklime)|water', '5|Sand (silicon dioxide)|water', '8|Copper sulfate|water'];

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
  var FLAME = { Li: '#e0223c', Na: '#ffb000', K: '#b57bee', Ca: '#d9582b', Ba: '#8fd14f', Cu: '#1fc7a5', B: '#3fd45a', Mg: '#fff', S: '#3b5bff', Fe: '#ff8c1a', C: '#ff7a1a', 'Salt (NaCl)': '#ffb000', 'Barium chloride': '#8fd14f', 'Potassium chloride': '#b57bee', 'Potassium bromide': '#b57bee', 'Potassium iodide': '#b57bee', 'Calcium chloride': '#d9582b', 'Copper sulfate': '#1fc7a5' };
  var USE = { 'Filter funnel': 'filter', 'Evaporating dish': 'evap', 'Liebig condenser': 'distil', 'Separating funnel': 'funnel', 'Water bath': 'bath', 'Sink': 'water', 'Microscope': 'scope' };
  function burner(cell) {
    cell.appendChild(h('span', 'held'));
    var on = b('Light', function () { var lit = cell.classList.toggle('on'); on.textContent = lit ? 'Turn off' : 'Light'; if (!lit) cell.querySelector('.held').textContent = ''; });
    cell.appendChild(on); cell.appendChild(b('Air hole', function () { cell.classList.toggle('yellow'); }));
    cell.hold = function (it) {
      var x = cell.querySelector('.held'), key = it.el ? it.el[0] : it.n; x.textContent = it.n; x.style.borderColor = it.c;
      var blocked = it.el && it.el[6][0] === '!' || it.n.indexOf('Ethanol') === 0 || it.warn;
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
    if (!x.q && !y.q && (!x.el || !y.el)) return cmpReact(x, y, T);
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

  /* ---- Compounds in the mixing beaker, and the microscope for compounds ---- */
  var BY = {}; ITEMS.forEach(function (i) { BY[i.n] = i; if (i.el) BY[i.el[0]] = i; });
  BY['Baking soda'].a.water = SOLN(); BY['Calcium carbonate'].a.water = DOES; BY['Sugar'].a.water = SOLN('Sugar is made of molecules. Water molecules fit between them and pull them apart. It is a solution.');
  var ELS = {}, ELN = {}; E.forEach(function (s) { var f = s.split('|'); ELS[f[0]] = 1; ELN[f[0]] = f[1].toLowerCase(); });
  var EXPAND = { 'Salt water': ['Water', 'Salt (NaCl)'], 'Sand and water': ['Sand (silicon dioxide)', 'Water'], 'Sand and iron filings': ['Sand (silicon dioxide)', 'Fe'] };
  function comps(i) { return i.el ? [i.el[0]] : (EXPAND[i.n] || [i.n]); }
  var ACID = ['Dilute hydrochloric acid', 'Dilute sulfuric acid', 'Dilute nitric acid', 'Vinegar', 'Lemon juice'], WEAK = ['Vinegar', 'Lemon juice'];
  var ANION = { 'Dilute hydrochloric acid': 'chloride', 'Dilute sulfuric acid': 'sulfate', 'Dilute nitric acid': 'nitrate', 'Vinegar': 'ethanoate', 'Lemon juice': 'citrate' };
  var CAT = { 'Sodium hydroxide solution': 'sodium', 'Potassium hydroxide solution': 'potassium', 'Limewater': 'calcium', 'Ammonia solution': 'ammonium' };
  var CARB = { 'Calcium carbonate': 'calcium', 'Baking soda': 'sodium', 'Sodium carbonate': 'sodium' };
  var OXID = { 'Magnesium oxide': 'magnesium', 'Copper oxide': 'copper', 'Calcium oxide (quicklime)': 'calcium' };
  var SOLU = ['Salt (NaCl)', 'Sugar', 'Baking soda', 'Copper sulfate', 'Silver nitrate', 'Barium chloride', 'Potassium chloride', 'Potassium bromide', 'Potassium iodide', 'Calcium chloride', 'Iron sulfate', 'Magnesium sulfate', 'Sodium carbonate'];
  var INSO = ['Calcium carbonate', 'Magnesium oxide', 'Copper oxide', 'Manganese dioxide', 'Sand (silicon dioxide)'];
  var SCOL = { 'Copper sulfate': '#3aa0e8', 'Iron sulfate': '#bfe3ae' };
  var SALTC = { Fe: '#bfe3ae', Mg: '#eef6ff', Al: '#eef6ff', Cu: '#3aa0e8', Ca: '#eef6ff', Mn: '#f6e4e8', Cr: '#7aa7e0' };
  var CATN = { 'Copper sulfate': 'Cu', 'Silver nitrate': 'Ag', 'Iron sulfate': 'Fe', 'Magnesium sulfate': 'Mg' };
  var R = {};
  function ad(a, b, t, w, c, m) { [].concat(a).forEach(function (x) { [].concat(b).forEach(function (y) { R[[x, y].sort().join('|')] = [t, w, c, m]; }); }); }
  ad('Silver nitrate', ['Salt (NaCl)', 'Potassium chloride', 'Barium chloride', 'Calcium chloride', 'Dilute hydrochloric acid'], 'White precipitate: silver chloride', 'Precipitation: the swapped partners form an insoluble solid. Ag⁺ + Cl⁻ → AgCl↓. This is the standard test for chlorides.', '#f7f7f7');
  ad('Silver nitrate', 'Potassium bromide', 'Cream precipitate: silver bromide', 'Ag⁺ + Br⁻ → AgBr↓. A cream solid shows bromide ions.', '#f3ecc4');
  ad('Silver nitrate', 'Potassium iodide', 'Yellow precipitate: silver iodide', 'Ag⁺ + I⁻ → AgI↓. A yellow solid shows iodide ions.', '#f2e052');
  ad('Silver nitrate', ['Sodium hydroxide solution', 'Potassium hydroxide solution'], 'Brown solid: silver oxide', 'Silver hydroxide is unstable and quickly becomes brown silver oxide, Ag₂O.', '#8a5a2b');
  ad('Barium chloride', ['Copper sulfate', 'Magnesium sulfate', 'Iron sulfate', 'Dilute sulfuric acid'], 'White precipitate: barium sulfate', 'Ba²⁺ + SO₄²⁻ → BaSO₄↓. This is the standard test for sulfates. Barium compounds are poisonous: adults only.', '#f1f4f5');
  ad('Barium chloride', 'Sodium carbonate', 'White precipitate: barium carbonate', 'Ba²⁺ + CO₃²⁻ → BaCO₃↓', '#f7f7f7');
  ad('Copper sulfate', ['Sodium hydroxide solution', 'Potassium hydroxide solution', 'Limewater'], 'Blue precipitate: copper hydroxide', 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓. A bright blue solid forms.', '#4a86e8');
  ad('Copper sulfate', 'Ammonia solution', 'Pale blue solid, then deep blue solution', 'Ammonia first makes Cu(OH)₂, then dissolves it into a deep blue complex ion. Colours help identify metal ions.', '#1c4fc4');
  ad('Copper sulfate', 'Sodium carbonate', 'Blue-green precipitate: copper carbonate', 'Cu²⁺ + CO₃²⁻ → CuCO₃↓', '#4fa77e');
  ad('Iron sulfate', ['Sodium hydroxide solution', 'Potassium hydroxide solution'], 'Green precipitate: iron(II) hydroxide', 'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓. It slowly turns orange-brown in air as iron(III) forms.', '#7aa86a');
  ad('Iron sulfate', 'Sodium carbonate', 'Grey-green precipitate: iron(II) carbonate', 'Fe²⁺ + CO₃²⁻ → FeCO₃↓', '#8aa07a');
  ad('Magnesium sulfate', ['Sodium hydroxide solution', 'Potassium hydroxide solution'], 'White precipitate: magnesium hydroxide', 'Mg²⁺ + 2OH⁻ → Mg(OH)₂↓', '#f7f7f7');
  ad('Magnesium sulfate', 'Sodium carbonate', 'White precipitate: magnesium carbonate', 'Mg²⁺ + CO₃²⁻ → MgCO₃↓', '#f7f7f7');
  ad('Calcium chloride', 'Sodium carbonate', 'White precipitate: calcium carbonate (chalk)', 'Ca²⁺ + CO₃²⁻ → CaCO₃↓. This is how limescale and chalk form.', '#f7f7f7');
  ad('Carbon dioxide', 'Limewater', 'Turns milky: calcium carbonate', 'Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O. Tiny solid particles make the clear liquid cloudy. This is the standard test for carbon dioxide.', '#f1f1ec');
  ad('Carbon dioxide', ['Sodium hydroxide solution', 'Potassium hydroxide solution'], 'Absorbed: a carbonate forms (no visible change)', 'CO₂ + 2NaOH → Na₂CO₃ + H₂O. An acidic gas reacts with an alkali.', '#eef0fb');
  ad('Carbon dioxide', 'Water', 'Dissolves a little; a weak acid forms', 'CO₂ + H₂O ⇌ H₂CO₃ (carbonic acid).', '#e6f1f8');
  ad('Hydrogen peroxide', 'Manganese dioxide', 'Rapid bubbles of oxygen', 'Manganese dioxide is a catalyst: it speeds the reaction up and is not used up. 2H₂O₂ → 2H₂O + O₂. Test the gas with a glowing splint.', '#e9f4ff');
  ad('Hydrogen peroxide', 'Potassium iodide', 'Brown colour and rapid bubbles', 'Iodide ions catalyse the breakdown of hydrogen peroxide into oxygen, and some iodine (brown) also forms.', '#b4621b');
  ad('Hydrogen peroxide', 'Water', 'Mixes completely', 'Hydrogen peroxide is a molecule much like water and the two mix freely.', '#e9f4ff');
  ad('Calcium oxide (quicklime)', 'Water', 'Fizzes and gets very hot', 'CaO + H₂O → Ca(OH)₂. An exothermic reaction that makes limewater. Never touch quicklime.', '#eef3f2');
  ad('Ethanol (alcohol)', 'Water', 'Mixes completely', 'Ethanol and water are miscible: their molecules attract each other, so they never separate into layers.', '#e8f0f6');
  ad('Ethanol (alcohol)', 'O', 'Burns: carbon dioxide and water', 'Combustion: C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O. Ethanol burns with a pale blue flame. Never heat ethanol directly over a flame.', '#eef3f6', 300);
  ad('H', 'Copper oxide', 'Black powder turns pink-brown: copper', 'Reduction: CuO + H₂ → Cu + H₂O. Hydrogen takes the oxygen from copper oxide (oxygen is removed = reduction).', '#c4713d', 300);
  ad('C', 'Copper oxide', 'Copper forms and carbon dioxide is released', 'Carbon is more reactive than copper, so it takes the oxygen: 2CuO + C → 2Cu + CO₂', '#c4713d', 500);
  ad('Mg', 'Copper oxide', 'Violent: copper and magnesium oxide form', 'Magnesium is more reactive than copper, so it takes the oxygen: Mg + CuO → MgO + Cu. The reaction gives out a lot of heat and light.', '#c4713d', 300);
  ad('Fe', 'Copper oxide', 'Copper forms; iron oxide forms', 'Iron is more reactive than copper, so it takes the oxygen from it. This is a displacement reaction.', '#c4713d', 400);
  ad('Mg', 'Carbon dioxide', 'Burns on in CO₂: white ash and black specks', '2Mg + CO₂ → 2MgO + C. Magnesium is so reactive that it takes oxygen even from carbon dioxide, which is why CO₂ cannot put out a magnesium fire.', '#f6f6f2', 500);
  ad('Cl', 'Potassium bromide', 'Orange-brown: bromine forms', 'Cl₂ + 2KBr → 2KCl + Br₂. Chlorine is more reactive than bromine, so it displaces it. (Chlorine is toxic: virtual only.)', '#e68a1f');
  ad(['Cl', 'Br'], 'Potassium iodide', 'Brown: iodine forms', 'Cl₂ + 2KI → 2KCl + I₂. A more reactive halogen displaces a less reactive one. (Halogens are toxic: virtual only.)', '#b4621b');
  ad('I', 'Starch solution', 'Blue-black colour', 'Iodine fits inside the coiled starch molecule and the complex is dark blue-black. This is the standard test for starch.', '#1b1f4a');
  ad('Al', ['Sodium hydroxide solution', 'Potassium hydroxide solution'], 'Bubbles of hydrogen: aluminium dissolves', 'Aluminium is amphoteric: both its oxide layer and the metal dissolve in alkali. 2Al + 2NaOH + 6H₂O → 2NaAl(OH)₄ + 3H₂', '#eef6ff', 50);
  function gate(r, T) { return r[3] && T < r[3] ? ['Nothing yet: add heat', 'The particles need more energy. Raise the heat to at least ' + r[3] + ' °C and try again.'] : r; }
  function elCmp(m, c, T) {
    var r = RANK.indexOf(m), H = RANK.indexOf('H'), mi = BY[m];
    if (c === 'Water') {
      if (m === 'Mg' && T >= 100) return ['Burns in steam: white light, hydrogen released', 'Hot magnesium takes oxygen from steam: Mg + H₂O → MgO + H₂. The hydrogen can burn.', '#eef6ff'];
      if (r > -1 && mi && mi.a.water) return mi.a.water.slice(0, 2).concat(['#cfe8ff']);
      if (/^(He|Ne|Ar|N|C|S|Si|B)$/.test(m)) return ['No reaction', 'This element does not react with water.', '#cfe8ff'];
      return null;
    }
    if (ACID.indexOf(c) > -1) {
      if (c === 'Dilute nitric acid') return ['Not modelled', 'Nitric acid does not give hydrogen with metals. It makes poisonous nitrogen oxides instead.'];
      if (r < 0) return null;
      if (r > H) return ['No reaction', m + ' is below hydrogen in the reactivity series, so it cannot push hydrogen out of the acid.'];
      if (r < 4) return ['Too violent to do', 'Very reactive metals react explosively with acid. Teacher demonstration only (and usually not at all).'];
      var wk = WEAK.indexOf(c) > -1;
      return [wk ? 'Slow stream of hydrogen bubbles' : 'Bubbles of hydrogen; metal dissolves', 'Metal + acid → salt + hydrogen. The salt is ' + ELN[m] + ' ' + ANION[c] + '. ' + m + ' is above hydrogen in the reactivity series. A lit splint gives a squeaky pop.' + (wk ? ' This acid is weak, so it is slower.' : ''), SALTC[m] || '#eef6ff'];
    }
    if (CATN[c]) {
      var cs = CATN[c], rc = RANK.indexOf(cs);
      if (r < 0) return null;
      if (m === cs) return ['No reaction', 'It is the same metal, so there is nothing to displace.'];
      if (r < 5) return ['Reacts with the water first', m + ' is so reactive that it makes hydrogen with the water before it can displace the metal.'];
      if (r < rc) return [cs + ' metal appears; ' + m + ' dissolves', 'Displacement: ' + m + ' is more reactive than ' + cs + ', so it takes its place in the compound and ' + cs + ' is pushed out as a metal.', SALTC[m] || '#eef6ff'];
      return ['No reaction', m + ' is less reactive than ' + cs + ', so it cannot displace it.'];
    }
    return null;
  }
  function cmCm(a, b, T) {
    var A = ACID.indexOf(a) > -1 ? a : ACID.indexOf(b) > -1 ? b : null, o = A === a ? b : a;
    if (A) {
      if (CAT[o]) return ['Neutralisation: ' + CAT[o] + ' ' + ANION[A] + ' and water', 'Acid + base → salt + water. ' + (WEAK.indexOf(A) > -1 ? 'This acid is weak, but it still neutralises the alkali. ' : '') + 'Heat is given out and the pH moves towards 7. Add universal indicator to watch it.', '#eaf4ff'];
      if (CARB[o]) return ['Fizzing: carbon dioxide gas', 'Acid + carbonate → salt + water + carbon dioxide. The salt is ' + CARB[o] + ' ' + ANION[A] + '. Bubble the gas through limewater to confirm CO₂.', '#eef6ff'];
      if (OXID[o]) {
        var cu = o === 'Copper oxide';
        if (cu && T < 60) return ['Nothing yet: warm it', 'Copper oxide reacts with acid only when warmed. Raise the heat to about 60 °C.'];
        return [cu ? 'Black powder dissolves: blue solution' : 'White solid dissolves', 'Metal oxide + acid → salt + water. The salt is ' + OXID[o] + ' ' + ANION[A] + '.', cu ? '#3aa0e8' : '#eef6ff'];
      }
      if (o === 'Water') return ['Dilutes the acid', 'Adding water spreads the H⁺ ions out, so the solution is less acidic and the pH moves up towards 7.', '#eef6ff'];
    }
    var B = Object.keys(CAT).indexOf(a) > -1 ? a : Object.keys(CAT).indexOf(b) > -1 ? b : null;
    if (B && (a === 'Water' || b === 'Water')) return ['Dilutes the alkali', 'Adding water spreads the OH⁻ ions out, so the solution is less alkaline and the pH moves down towards 7.', '#eef3f6'];
    if (a === 'Water' || b === 'Water') {
      var s = a === 'Water' ? b : a;
      if (SOLU.indexOf(s) > -1) return ['Dissolves', 'The particles spread out between the water molecules to make a solution. Stirring and warming make it faster.', SCOL[s] || '#d8ecff'];
      if (INSO.indexOf(s) > -1) return DOES.concat(['#cfe8ff']);
      if (s === 'Starch solution') return ['Mixes', 'Starch solution is already mostly water.', '#f6f4ea'];
    }
    if (SOLU.indexOf(a) > -1 && SOLU.indexOf(b) > -1) return ['No visible reaction', 'Both are soluble and no insoluble partner can form, so the ions simply mix together.', '#e6f1f8'];
    return null;
  }
  function pairRule(a, b, T) {
    var r = R[[a, b].sort().join('|')]; if (r) return gate(r, T);
    var ea = ELS[a], eb = ELS[b]; if (ea && eb) return null;
    if (ea || eb) return elCmp(ea ? a : b, ea ? b : a, T);
    return cmCm(a, b, T);
  }
  function cmpReact(x, y, T) {
    if (x === y) return ['Nothing happens', 'Two lots of the same chemical simply make more of it.'];
    var all = [];
    comps(x).forEach(function (a) { comps(y).forEach(function (b) { if (a !== b) { var r = pairRule(a, b, T); if (r) all.push(r); } }); });
    var main = all.filter(function (r) { return !/^(Dissolves|Mixes|No visible|Does not dissolve)/.test(r[0]); })[0];
    if (main || all.length) return main || all[0];
    var inert = SOLU.concat(INSO);
    if (comps(x).concat(comps(y)).every(function (k) { return inert.indexOf(k) > -1 || k === 'Water'; })) return ['No reaction', 'These two do not react. Mixing them just makes a mixture.', '#e6f1f8'];
    return ['Not in this lab yet', 'This pair is not modelled here. That does not mean nothing happens in real life.'];
  }

  /* ---- Special microscope for compounds ---- */
  var AC = { H: '#e6ecff', C: '#4a4f5a', N: '#3b6fe0', O: '#e8423d', S: '#e5cf2c', Cl: '#2fbf6a', Na: '#a56bf0', K: '#8f55d6', Ca: '#58b868', Mg: '#4ec26a', Cu: '#d2814a', Ag: '#d8dde5', Ba: '#3fa05a', Fe: '#c06a3a', I: '#6a2c8f', Br: '#9c3a2a', Si: '#c2a678', Mn: '#9a7bb0', B: '#e8b27a', Al: '#b9b9c9' };
  var AR = { H: 9, C: 15, N: 15, O: 15, S: 19, Cl: 18, B: 14, Si: 18 };
  function ink(c) { var n = parseInt(String(c).slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 < 140 ? '#fff' : '#111'; }
  function circ(x, y, r, fill, label) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + fill + '" stroke="#0007" stroke-width="1.2"/>' + (label ? '<text x="' + x.toFixed(1) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="middle" font-size="' + (r > 14 ? 12 : r > 10 ? 9 : 8) + '" font-weight="700" fill="' + ink(fill) + '">' + label + '</text>' : ''); }
  function molSVG(sp) {
    var mx = 0; sp.a.forEach(function (a) { mx = Math.max(mx, Math.abs(a[1]), Math.abs(a[2])); });
    var sc = Math.min(48, 80 / (mx || 1)), o = '<svg viewBox="-110 -110 220 220" role="img" aria-label="Molecule model">';
    (sp.b || []).forEach(function (b) {
      var p = sp.a[b[0]], q = sp.a[b[1]], n = b[2] || 1, dx = q[1] - p[1], dy = q[2] - p[2], L = Math.hypot(dx, dy) || 1, nx = -dy / L * 3.2, ny = dx / L * 3.2;
      for (var k = 0; k < n; k++) { var f = k - (n - 1) / 2; o += '<line x1="' + (p[1] * sc + nx * f).toFixed(1) + '" y1="' + (p[2] * sc + ny * f).toFixed(1) + '" x2="' + (q[1] * sc + nx * f).toFixed(1) + '" y2="' + (q[2] * sc + ny * f).toFixed(1) + '" stroke="currentColor" stroke-width="3" opacity=".7"/>'; }
    });
    sp.a.forEach(function (a) { o += circ(a[1] * sc, a[2] * sc, AR[a[0]] || 15, AC[a[0]] || '#999', a[0]); });
    return o + '</svg>';
  }
  function ionSVG(sp) {
    var o = '<svg viewBox="-110 -110 220 220" role="img" aria-label="Ionic lattice model">', n = 5, gap = 36, p = sp.p || 'ca';
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var k = p[(i + j) % p.length], d = k === 'c' ? sp.c : sp.a, lab = d[1], big = lab.length > 3 || k === 'a';
      o += circ((i - 2) * gap, (j - 2) * gap, k === 'c' ? 12 : 15, AC[d[0]] || (k === 'c' ? '#f4a9a0' : '#a9c6f4'), lab.length > 5 ? lab.slice(0, 5) : lab);
    }
    return o + '</svg>';
  }
  function bigSVG(sp) {
    var list = []; Object.keys(sp.atoms).forEach(function (s) { for (var i = 0; i < sp.atoms[s]; i++) list.push(s); });
    var o = '<svg viewBox="-110 -110 220 220" role="img" aria-label="Large molecule model">';
    list.forEach(function (s, i) { var a = i * 2.4, r = 10 + Math.sqrt(i) * 11.5; o += circ(Math.cos(a) * r, Math.sin(a) * r, AR[s] ? Math.round(AR[s] * .7) : 9, AC[s] || '#999', ''); });
    return o + '</svg>';
  }
  function mixSVG(sp) {
    var o = '<svg viewBox="-110 -110 220 220" role="img" aria-label="Mixture model"><rect x="-100" y="-100" width="200" height="200" rx="10" fill="none" stroke="currentColor" opacity=".3"/>', seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    sp.parts.forEach(function (pt, idx) {
      for (var i = 0; i < pt.n; i++) {
        var x = -88 + rnd() * 176, y = sp.layers ? (idx === 0 ? -88 + rnd() * 80 : 8 + rnd() * 80) : -88 + rnd() * 176;
        if (pt.mol) o += circ(x - 5, y, 6, '#e8423d', '') + circ(x + 4, y - 4, 3.6, '#e6ecff', '') + circ(x + 4, y + 4, 3.6, '#e6ecff', '');
        else o += circ(x, y, pt.r || 8, pt.col, pt.lab || '');
      }
    });
    return o + '</svg>';
  }
  var W = ['O', 0, -.3], MIC = {
    'Water': { t: 'mol', f: 'H₂O', a: [W, ['H', -1.1, .7], ['H', 1.1, .7]], b: [[0, 1], [0, 2]], note: 'The molecule is bent. Oxygen pulls the shared electrons a little closer, so oxygen is slightly negative and the hydrogens slightly positive. That is why water is so good at dissolving things.' },
    'Carbon dioxide': { t: 'mol', f: 'CO₂', a: [['O', -1.7, 0], ['C', 0, 0], ['O', 1.7, 0]], b: [[0, 1, 2], [1, 2, 2]], note: 'One carbon atom with a double bond to each oxygen. The molecule is straight.' },
    'Hydrogen peroxide': { t: 'mol', f: 'H₂O₂', a: [['H', -1.8, .8], ['O', -.7, 0], ['O', .7, 0], ['H', 1.8, -.8]], b: [[0, 1], [1, 2], [2, 3]], note: 'Like water with an extra oxygen atom. The weak O–O bond breaks easily, which is why it decomposes.' },
    'Ethanol (alcohol)': { t: 'mol', f: 'C₂H₅OH', a: [['C', -1.4, 0], ['C', .2, .2], ['O', 1.5, -.5], ['H', 2.3, -.2], ['H', -1.9, .9], ['H', -2, -.6], ['H', -1, -.9], ['H', .2, 1.3], ['H', .8, 1.1]], b: [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]], note: 'Two carbons, one oxygen and six hydrogens. The –OH end is what makes it an alcohol.' },
    'Vinegar': { t: 'mol', f: 'CH₃COOH', a: [['C', -1.3, 0], ['C', .2, 0], ['O', .9, -1.2], ['O', .9, 1.1], ['H', 1.9, 1.2], ['H', -1.8, .9], ['H', -1.9, -.6], ['H', -1.1, -1]], b: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [0, 5], [0, 6], [0, 7]], note: 'Ethanoic acid. Only a few molecules lose their H⁺ in water, so it is a weak acid.' },
    'Dilute hydrochloric acid': { t: 'mol', f: 'HCl', a: [['H', -1, 0], ['Cl', .6, 0]], b: [[0, 1]], note: 'In water almost every HCl molecule splits into H⁺ and Cl⁻ ions, so it is a strong acid.' },
    'Ammonia solution': { t: 'mol', f: 'NH₃', a: [['N', 0, -.2], ['H', -1.2, .8], ['H', 1.2, .8], ['H', 0, -1.4]], b: [[0, 1], [0, 2], [0, 3]], note: 'Nitrogen bonded to three hydrogens in a pyramid shape. In water it picks up H⁺ and leaves OH⁻, so it is a weak alkali.' },
    'Dilute sulfuric acid': { t: 'mol', f: 'H₂SO₄', a: [['S', 0, 0], ['O', -1.5, -.9], ['O', 1.5, -.9], ['O', -1.5, 1], ['O', 1.5, 1], ['H', -2.5, 1.4], ['H', 2.5, 1.4]], b: [[0, 1, 2], [0, 2, 2], [0, 3], [0, 4], [3, 5], [4, 6]], note: 'Both hydrogens can be given away as H⁺, so it is a strong acid that can neutralise twice as much alkali.' },
    'Dilute nitric acid': { t: 'mol', f: 'HNO₃', a: [['N', 0, 0], ['O', -1.4, -.8], ['O', 1.4, -.8], ['O', 0, 1.4], ['H', 1, 2]], b: [[0, 1, 2], [0, 2], [0, 3], [3, 4]], note: 'A strong acid. In water it splits into H⁺ and NO₃⁻ ions.' },
    'Sand (silicon dioxide)': { t: 'mol', f: 'SiO₂', a: [['Si', 0, 0], ['O', -1.5, -1.5], ['O', 1.5, -1.5], ['O', -1.5, 1.5], ['O', 1.5, 1.5]], b: [[0, 1], [0, 2], [0, 3], [0, 4]], note: 'Not a small molecule. Every silicon is bonded to four oxygens and every oxygen to two silicons, in a giant network. This is why sand is hard and has a very high melting point.' },
    'Sugar': { t: 'big', f: 'C₁₂H₂₂O₁₁', atoms: { C: 12, H: 22, O: 11 }, note: 'One sugar molecule has 45 atoms: 12 carbon, 22 hydrogen and 11 oxygen.' },
    'Lemon juice': { t: 'big', f: 'C₆H₈O₇', atoms: { C: 6, H: 8, O: 7 }, note: 'Citric acid, a weak acid found in lemons and limes.' },
    'Starch solution': { t: 'big', f: '(C₆H₁₀O₅)ₙ', atoms: { C: 6, H: 10, O: 5 }, note: 'Starch is a very long chain of thousands of glucose units. Only one unit is shown here.' },
    'Salt (NaCl)': { t: 'ion', f: 'NaCl', c: ['Na', 'Na⁺'], a: ['Cl', 'Cl⁻'], note: 'Sodium gives one electron to chlorine. The Na⁺ and Cl⁻ ions attract each other in a regular cube pattern (a lattice), so salt forms cube-shaped crystals.' },
    'Potassium chloride': { t: 'ion', f: 'KCl', c: ['K', 'K⁺'], a: ['Cl', 'Cl⁻'], note: 'K⁺ and Cl⁻ ions in a lattice, just like salt.' },
    'Potassium bromide': { t: 'ion', f: 'KBr', c: ['K', 'K⁺'], a: ['Br', 'Br⁻'], note: 'K⁺ and Br⁻ ions in a lattice.' },
    'Potassium iodide': { t: 'ion', f: 'KI', c: ['K', 'K⁺'], a: ['I', 'I⁻'], note: 'K⁺ and I⁻ ions in a lattice. Iodide ions are bigger than chloride ions.' },
    'Calcium chloride': { t: 'ion', f: 'CaCl₂', p: 'aca', c: ['Ca', 'Ca²⁺'], a: ['Cl', 'Cl⁻'], note: 'Calcium gives away two electrons, one to each of two chlorines, so there are two Cl⁻ for every Ca²⁺.' },
    'Barium chloride': { t: 'ion', f: 'BaCl₂', p: 'aca', c: ['Ba', 'Ba²⁺'], a: ['Cl', 'Cl⁻'], note: 'Two Cl⁻ for every Ba²⁺, so the charges cancel. Barium compounds are poisonous.' },
    'Magnesium oxide': { t: 'ion', f: 'MgO', c: ['Mg', 'Mg²⁺'], a: ['O', 'O²⁻'], note: 'Each magnesium gives two electrons to oxygen. The strong attraction between 2+ and 2− ions makes a very high melting point.' },
    'Copper oxide': { t: 'ion', f: 'CuO', c: ['Cu', 'Cu²⁺'], a: ['O', 'O²⁻'], note: 'Cu²⁺ and O²⁻ ions in a lattice.' },
    'Calcium oxide (quicklime)': { t: 'ion', f: 'CaO', c: ['Ca', 'Ca²⁺'], a: ['O', 'O²⁻'], note: 'Ca²⁺ and O²⁻ ions in a lattice.' },
    'Manganese dioxide': { t: 'ion', f: 'MnO₂', p: 'aca', c: ['Mn', 'Mn⁴⁺'], a: ['O', 'O²⁻'], note: 'Two O²⁻ for every Mn⁴⁺, so the charges cancel.' },
    'Calcium carbonate': { t: 'ion', f: 'CaCO₃', c: ['Ca', 'Ca²⁺'], a: ['C', 'CO₃²⁻'], note: 'Ca²⁺ ions and carbonate ions. The carbonate is a group of atoms (one carbon and three oxygens) that carries a 2− charge together.' },
    'Sodium carbonate': { t: 'ion', f: 'Na₂CO₃', p: 'cac', c: ['Na', 'Na⁺'], a: ['C', 'CO₃²⁻'], note: 'Two Na⁺ ions for every carbonate ion, so the charges cancel.' },
    'Baking soda': { t: 'ion', f: 'NaHCO₃', c: ['Na', 'Na⁺'], a: ['C', 'HCO₃⁻'], note: 'Na⁺ ions and hydrogencarbonate ions.' },
    'Copper sulfate': { t: 'ion', f: 'CuSO₄', c: ['Cu', 'Cu²⁺'], a: ['S', 'SO₄²⁻'], note: 'Cu²⁺ and sulfate ions. In blue crystals each Cu²⁺ also holds five water molecules (water of crystallisation), which gives them the blue colour.' },
    'Iron sulfate': { t: 'ion', f: 'FeSO₄', c: ['Fe', 'Fe²⁺'], a: ['S', 'SO₄²⁻'], note: 'Fe²⁺ and sulfate ions.' },
    'Magnesium sulfate': { t: 'ion', f: 'MgSO₄', c: ['Mg', 'Mg²⁺'], a: ['S', 'SO₄²⁻'], note: 'Mg²⁺ and sulfate ions.' },
    'Silver nitrate': { t: 'ion', f: 'AgNO₃', c: ['Ag', 'Ag⁺'], a: ['N', 'NO₃⁻'], note: 'Ag⁺ and nitrate ions. Nitrates are all soluble, so silver nitrate gives lots of Ag⁺ ions for testing.' },
    'Sodium hydroxide solution': { t: 'ion', f: 'NaOH', c: ['Na', 'Na⁺'], a: ['O', 'OH⁻'], note: 'In water the Na⁺ and OH⁻ ions separate. The OH⁻ ions make it alkaline.' },
    'Potassium hydroxide solution': { t: 'ion', f: 'KOH', c: ['K', 'K⁺'], a: ['O', 'OH⁻'], note: 'In water the K⁺ and OH⁻ ions separate. The OH⁻ ions make it alkaline.' },
    'Limewater': { t: 'ion', f: 'Ca(OH)₂', p: 'aca', c: ['Ca', 'Ca²⁺'], a: ['O', 'OH⁻'], note: 'Two OH⁻ ions for every Ca²⁺. It only dissolves a little in water.' },
    'Salt water': { t: 'mix', f: 'NaCl in H₂O', parts: [{ mol: 1, n: 11 }, { col: '#a56bf0', lab: 'Na⁺', n: 4, r: 8 }, { col: '#2fbf6a', lab: 'Cl⁻', n: 4, r: 9 }], note: 'Not bonded together: the salt breaks into Na⁺ and Cl⁻ ions that are surrounded by water molecules. This is a mixture (a solution), which is why you can get the salt back by evaporating.' },
    'Sand and water': { t: 'mix', f: 'SiO₂ + H₂O', parts: [{ mol: 1, n: 12 }, { col: '#d9bf86', n: 10, r: 8 }], note: 'The sand grains do not dissolve, so they sit among the water molecules. A filter can catch them.' },
    'Sand and iron filings': { t: 'mix', f: 'SiO₂ + Fe', parts: [{ col: '#d9bf86', n: 12, r: 8 }, { col: '#6e6a68', lab: 'Fe', n: 8, r: 8 }], note: 'Two solids mixed together. Each keeps its own properties, so a magnet can pull out the iron.' },
    'Oil and water': { t: 'mix', layers: 1, f: 'oil + H₂O', parts: [{ col: '#e8c94f', n: 14, r: 7 }, { mol: 1, n: 14 }], note: 'Oil molecules and water molecules do not mix, so they separate into layers. Oil is less dense, so it floats.' },
    'Green ink': { t: 'mix', f: 'dye mixture', parts: [{ col: '#1f58d6', n: 7, r: 7 }, { col: '#e0b21a', n: 7, r: 7 }], note: 'Green ink is a mixture of a blue dye and a yellow dye.' },
    'Orange ink': { t: 'mix', f: 'dye mixture', parts: [{ col: '#d6322c', n: 7, r: 7 }, { col: '#e0b21a', n: 7, r: 7 }], note: 'Orange ink is a mixture of a red dye and a yellow dye.' },
    'Black ink': { t: 'mix', f: 'dye mixture', parts: [{ col: '#1f58d6', n: 6, r: 7 }, { col: '#e0b21a', n: 6, r: 7 }, { col: '#d6322c', n: 6, r: 7 }], note: 'Black ink is a mixture of several coloured dyes. Chromatography separates them.' }
  };
  function scope(it) {
    var sp = MIC[it.n], svg, how, head, names = '';
    if (sp.t === 'mol') { svg = molSVG(sp); how = 'Covalent bonds: neighbouring atoms share pairs of electrons and form a molecule (or, for sand, a giant network).'; }
    else if (sp.t === 'ion') { svg = ionSVG(sp); how = 'Ionic bonding: atoms swap electrons to become charged ions, and opposite charges attract in a regular pattern called a lattice. Only a small piece of the lattice is shown.'; }
    else if (sp.t === 'big') { svg = bigSVG(sp); how = 'A large covalent molecule. Each ball is an atom (the colour tells you which element).'; }
    else { svg = mixSVG(sp); how = 'A mixture: the different particles are only mixed together, not chemically joined.'; }
    var seen = {}; (sp.a ? sp.a.map(function (a) { return a[0]; }) : sp.atoms ? Object.keys(sp.atoms) : []).forEach(function (s) { if (!seen[s]) { seen[s] = 1; names += (names ? ', ' : '') + s + ' = ' + ELN[s]; } });
    if (sp.t === 'ion') names = sp.c[1] + ' and ' + sp.a[1];
    return [svg, /\(/.test(it.n) ? it.n : it.n + ' (' + sp.f + ')', how + ' ' + sp.note + (names ? ' [' + names + ']' : '')];
  }

  function mixer(sample) {
    var box = h('section', 'lab-mixsec'), zone = h('div', 'lab-mix'), cap = h('div', 'lab-cap'), res = h('div', 'lab-out'), held = [], T = 25, cur = null, burn = false, lastSig = '', prods = [];
    var CW = 340, CH = 210;
    box.appendChild(h('h3', null, 'Mixing beaker')); zone.setAttribute('data-drop', 'mix'); zone.innerHTML = iconSVG(0).replace('class="eq-svg"', 'class="eq-svg big"'); zone.appendChild(cap); var zsvg = zone.firstChild; box.appendChild(zone);
    var burner = h('div', 'mx-burner'); burner.hidden = true; burner.className = 'mx-burner on'; burner.innerHTML = '<div class="flame">' + flameHTML() + '</div>' + iconSVG(4);
    box.appendChild(burner);
    var lab = h('label', 'lab-heat'), sl = h('input'), read = h('strong'), cv = h('canvas'), legend = h('div', 'mx-legend');
    sl.type = 'range'; sl.min = -273; sl.max = 4000; sl.value = 25; cv.width = CW; cv.height = CH; cv.className = 'mx-cv';
    lab.appendChild(h('span', null, 'Heat control ')); lab.appendChild(read); lab.appendChild(sl);
    var FREEM = /^(No |Not |Nothing|They repel|More complex|Too |Dissolves|Mixes|Does not)/;
    function results() {
      var out = [], seen = {};
      for (var i = 0; i < held.length; i++) for (var j = i + 1; j < held.length; j++) {
        var r = react(held[i], held[j], T); if (!r) continue;
        var k = r[0]; if (seen[k]) continue; seen[k] = 1; out.push({ r: r, a: held[i], b: held[j] });
      }
      return out;
    }
    function show() {
      cap.textContent = held.length ? held.map(function (i) { return i.n; }).join('  +  ') : 'Drag chemicals here (as many as you like): elements, compounds, acids or ions';
      var rs = results(), real = rs.filter(function (x) { return !FREEM.test(x.r[0]); });
      zone.className = 'lab-mix' + (real.length ? ' go' : '') + (burn ? ' hot' : '');
      var sig = held.map(function (i) { return i.n; }).join('|') + '#' + rs.map(function (x) { return x.r[0]; }).join('|');
      if (sig !== lastSig) {
        lastSig = sig; res.textContent = '';
        if (rs.length) {
          if (real.length) res.appendChild(h('h3', null, real.length > 1 ? 'New substances formed' : 'New substance formed'));
          (real.length ? real : rs.slice(0, 1)).forEach(function (x) {
            var d = h('div', 'mx-prod'); d.appendChild(h('strong', null, x.r[0])); if (held.length > 2) d.appendChild(h('small', null, ' (' + x.a.n + ' + ' + x.b.n + ')')); d.appendChild(why(x.r[1])); res.appendChild(d);
          });
          if (held.length > 2) res.appendChild(h('small', null, 'Each pair of chemicals is checked separately.'));
          res.appendChild(h('small', null, SAFE));
        } else if (held.length === 1) res.appendChild(h('small', null, 'Add a second chemical to see what happens. You can add more, then heat the beaker over the burner.'));
        build(real);
      }
      var withCol = real.filter(function (x) { return x.r[2]; });
      if (!held.length) setLiq(zsvg, null);
      else if (withCol.length) setLiq(zsvg, withCol[0].r[2], .6, 'liquid');
      else if (held.length === 1) fillFor(zsvg, held[0]);
      else {
        var sol = held.filter(function (i) { return kindOf(i) === 'solid'; }), liq = held.filter(function (i) { return kindOf(i) === 'liquid'; });
        var L = sol.slice(0, 1).map(function (i) { return { col: i.c, f: .1, kind: 'solid' }; }).concat(liq.slice(0, 2).map(function (i) { return { col: i.c, f: .26, kind: 'liquid' }; }));
        if (!L.length) { var g = held.filter(function (i) { return kindOf(i) === 'gas'; })[0]; if (g) fillFor(zsvg, g); else setLiq(zsvg, null); } else setLayers(zsvg, L);
      }
    }
    function temp() { T = +sl.value; read.textContent = T + ' °C' + (burn ? ' (heating over the burner)' : ''); }
    sl.oninput = function () { temp(); show(); };
    var bBurn = b('Place over burner', function () {
      burn = !burn; bBurn.textContent = burn ? 'Take off burner' : 'Place over burner'; burner.hidden = !burn; temp(); show();
      if (burn && !held.length) SS.toast('Add some chemicals first, then heat them.');
    });
    box.appendChild(h('div', 'mx-btns'));
    box.lastChild.appendChild(bBurn);
    box.lastChild.appendChild(b('Empty beaker', function () { held = []; burn = false; bBurn.textContent = 'Place over burner'; burner.hidden = true; sl.value = 25; temp(); lastSig = ''; show(); }));
    [res, lab, cv, legend, h('small', null, 'Particle model, not to scale. Each ball is an atom or ion (the letters tell you which). Hotter particles move faster. Very high temperatures go beyond a real Bunsen burner.')].forEach(function (n) { box.appendChild(n); });
    /* heating: warm up while on the burner, cool when taken off */
    var heater = setInterval(function () {
      if (!box.isConnected) { clearInterval(heater); return; }
      var t = +sl.value, nt = t;
      if (burn) nt = Math.min(900, t + 22); else if (t > 25 && t < 1000) nt = Math.max(25, t - 30);
      if (nt !== t) { sl.value = nt; temp(); show(); }
    }, 120);

    /* ---- particle diagram: atoms of every chemical in the beaker ---- */
    var groups = [], c = cv.getContext('2d'), DI = { H: 1, N: 1, O: 1, F: 1, Cl: 1, Br: 1, I: 1 };
    function ball(lab, col, r) { return { dx: 0, dy: 0, r: r, col: col, lab: lab }; }
    function specs(it) {          /* -> list of {atoms, bonds, w} (w = share of particles) */
      var sp = MIC[it.n], o = [];
      if (it.q) return [{ atoms: [ball(it.s, it.c || '#a9c6f4', 9)], w: 1 }];
      if (it.el) {
        var s = it.el[0], col = AC[s] || it.c || '#aab', a = [ball(s, col, 9)];
        if (DI[s]) { a = [ball(s, col, 8), ball(s, col, 8)]; a[0].dx = -8; a[1].dx = 8; return [{ atoms: a, bonds: [[0, 1]], w: 1 }]; }
        return [{ atoms: a, w: 1 }];
      }
      if (!sp) return [{ atoms: [ball(it.n.slice(0, 2), it.c || '#9fb', 10)], w: 1 }];
      if (sp.t === 'mol') return [{ atoms: sp.a.map(function (a) { var x = ball(a[0], AC[a[0]] || '#999', Math.max(4.5, (AR[a[0]] || 14) * .5)); x.dx = a[1] * 7; x.dy = a[2] * 7; return x; }), bonds: (sp.b || []).map(function (q) { return [q[0], q[1]]; }), w: 1 }];
      if (sp.t === 'ion') return [{ atoms: [ball(sp.c[1], AC[sp.c[0]] || '#f4a9a0', 8)], w: 1 }, { atoms: [ball(sp.a[1].length > 5 ? sp.a[1].slice(0, 5) : sp.a[1], AC[sp.a[0]] || '#a9c6f4', 9)], w: 1 }];
      if (sp.t === 'big') {
        var at = [], ks = Object.keys(sp.atoms), idx = 0; ks.forEach(function (k) { for (var q = 0; q < Math.min(3, Math.ceil(sp.atoms[k] / 4)); q++) at.push(ball(k, AC[k] || '#999', Math.max(4.5, (AR[k] || 14) * .5))); });
        at.forEach(function (x, i) { var an = i / at.length * 6.283; x.dx = Math.cos(an) * 11; x.dy = Math.sin(an) * 11; });
        var bd = []; for (var i = 0; i < at.length; i++) bd.push([i, (i + 1) % at.length]);
        return [{ atoms: at, bonds: bd, w: 1 }];
      }
      sp.parts.forEach(function (pt) {
        var w = Math.max(.4, pt.n / 8);
        if (pt.mol) { var m = MIC.Water; o.push({ atoms: m.a.map(function (a) { var x = ball(a[0], AC[a[0]] || '#999', Math.max(4.5, (AR[a[0]] || 14) * .5)); x.dx = a[1] * 7; x.dy = a[2] * 7; return x; }), bonds: [[0, 1], [0, 2]], w: w }); }
        else o.push({ atoms: [ball(pt.lab || '', pt.col, Math.min(9, (pt.r || 8) * .95))], w: w });
      });
      return o;
    }
    function stateOf(it) {
      var p = PT[it.el ? it.el[0] : it.n]; if (p) return T < p[0] ? 'solid' : T < p[1] ? 'liquid' : 'gas';
      var k = kindOf(it); return k === 'solid' && T > 600 ? 'liquid' : k;
    }
    function prodState(t) { return /gas|bubbles|fizz|hydrogen|carbon dioxide|chlorine|oxygen|vapour|steam/i.test(t) ? 'gas' : /precipitate|solid|crystal|powder/i.test(t) ? 'solid' : 'liquid'; }
    function build(real) {
      groups = []; legend.textContent = '';
      var per = held.length ? Math.max(2, Math.floor(16 / held.length)) : 0, keep = real.length ? Math.ceil(per * .6) : per, slot = 0;
      function push(sp, n, st, it, col) {
        for (var i = 0; i < n; i++) groups.push({ sp: sp, it: it, st: st, x: 30 + Math.random() * (CW - 60), y: 30 + Math.random() * (CH - 60), a: Math.random() * 6.28, hx: 24 + (slot % 9) * 36, hy: CH - 18 - Math.floor(slot / 9) * 32, prod: col });
      }
      held.forEach(function (it) {
        var ss = specs(it), tot = ss.reduce(function (a, x) { return a + x.w; }, 0);
        ss.forEach(function (sp) { push(sp, Math.max(1, Math.round(keep * sp.w / Math.max(1, tot / ss.length))), null, it); });
        var chip = h('span', 'mx-chip'); chip.innerHTML = '<i style="background:' + (it.c || '#9ab') + '"></i>'; chip.appendChild(document.createTextNode(it.n)); legend.appendChild(chip);
      });
      real.forEach(function (x) {
        var t = x.r[0], m = t.split(': '), lab = (m[1] || '').replace(/ gas$/, ''); if (/carbon dioxide/i.test(t)) lab = 'CO₂'; else if (/hydrogen/i.test(t) && !m[1]) lab = 'H₂'; if (lab.length > 5) lab = ''; var col = x.r[2] || '#b266ff';
        push({ atoms: [ball(lab, col, 11)], w: 1, newp: true }, Math.max(3, Math.ceil(per * held.length * .35)), prodState(t), null, col);
        var chip = h('span', 'mx-chip new'); chip.innerHTML = '<i style="background:' + col + '"></i>'; chip.appendChild(document.createTextNode('NEW: ' + (m[1] || t))); legend.appendChild(chip);
      });
      groups.forEach(function (g, i) { g.hx = 24 + (i % 9) * 36; g.hy = CH - 18 - Math.floor(i / 9) * 32; });
    }
    requestAnimationFrame(function tick() {
      if (!cv.isConnected) return;
      var v = Math.min(3.2, Math.sqrt(Math.max(0, T + 273) / 298) * 1.1);
      c.clearRect(0, 0, CW, CH); c.lineWidth = 1; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (!groups.length) { c.fillStyle = '#7a8da0'; c.font = '13px sans-serif'; c.fillText('Add chemicals to see their atoms move', CW / 2, CH / 2); }
      groups.forEach(function (g) {
        var s = g.st || stateOf(g.it);
        if (s === 'solid') { g.x = g.hx + (Math.random() - .5) * v * 2.5; g.y = g.hy + (Math.random() - .5) * v * 2.5; }
        else {
          g.a += (Math.random() - .5) * .45; g.x += Math.cos(g.a) * v * (s === 'gas' ? 1.3 : .8); g.y += Math.sin(g.a) * v * (s === 'gas' ? 1.3 : .8);
          var top = s === 'liquid' ? CH * .42 : 16, m = 20;
          if (g.x < m || g.x > CW - m) { g.a = 3.1416 - g.a; g.x = Math.max(m, Math.min(CW - m, g.x)); }
          if (g.y < top || g.y > CH - 16) { g.a = -g.a; g.y = Math.max(top, Math.min(CH - 16, g.y)); }
        }
        var A = g.sp.atoms;
        c.strokeStyle = '#4d5560'; c.lineWidth = 3;
        (g.sp.bonds || []).forEach(function (q) { c.beginPath(); c.moveTo(g.x + A[q[0]].dx, g.y + A[q[0]].dy); c.lineTo(g.x + A[q[1]].dx, g.y + A[q[1]].dy); c.stroke(); });
        A.forEach(function (a) {
          c.beginPath(); c.arc(g.x + a.dx, g.y + a.dy, a.r, 0, 6.3); c.fillStyle = a.col; c.fill();
          c.lineWidth = g.sp.newp ? 2.5 : 1; c.strokeStyle = g.sp.newp ? '#7a1fd1' : '#0006'; c.stroke();
          if (a.lab && a.r >= 6) { c.fillStyle = ink(/^#[0-9a-f]{6}$/i.test(a.col) ? a.col : '#888888'); c.fillText(a.lab, g.x + a.dx, g.y + a.dy + .5); }
        });
      });
      requestAnimationFrame(tick);
    });
    show(); temp();
    return { el: box, watch: function (it) { cur = it; temp(); }, add: function (it) {
      if (held.indexOf(it) > -1) { SS.toast(it.n + ' is already in the beaker.'); return; }
      if (held.length >= 6) { SS.toast('The beaker is full (6 chemicals). Empty it to start again.'); return; }
      held.push(it); if (!it.q) cur = it; lastSig = ''; temp(); show();
    } };
  }

  /* Line drawings, 60 x 80, in the same order as GEAR */
  /* Equipment pictures: 60 x 80 drawings. d = inside of the glass (liquid is clipped to it), o = outline, box = where liquid can sit. */
  var GS = '#4f7aa8', ARTN = 0;
  var ART = [
    { d: 'M10 12V68Q10 74 16 74H44Q50 74 50 68V12Z', o: 'M7 10L10 12V68Q10 74 16 74H44Q50 74 50 68V12L53 10', box: [10, 12, 40, 62], x: '<path d="M10 28H20M10 40H20M10 52H20M10 64H20" stroke="' + GS + '" stroke-width="1.6"/>' },
    { d: 'M21 8V60A9 9 0 0 0 39 60V8Z', o: 'M19 6L21 8V60A9 9 0 0 0 39 60V8L41 6', box: [21, 8, 18, 62], x: '' },
    { d: 'M24 8V28L7 66Q4 74 12 74H48Q56 74 53 66L36 28V8Z', o: 'M22 6L24 8V28L7 66Q4 74 12 74H48Q56 74 53 66L36 28V8L38 6', box: [4, 8, 52, 66], x: '<path d="M26 40H31M24 48H31" stroke="' + GS + '" stroke-width="1.6"/>' },
    { d: 'M20 8V68H40V8Z', o: 'M18 6L20 8V68H40V8L42 6', box: [20, 8, 20, 60], x: '<path d="M11 74Q11 68 20 68H40Q49 68 49 74Z" fill="#9dbbdb" stroke="' + GS + '" stroke-width="2"/><path d="M20 18H27M20 28H27M20 38H27M20 48H27M20 58H27" stroke="' + GS + '" stroke-width="1.6"/>' },
    { x: '<ellipse cx="30" cy="73" rx="19" ry="5" fill="#3a4550"/><rect x="25" y="22" width="10" height="50" rx="2" fill="#aab4be" stroke="#46525e" stroke-width="2"/><rect x="23" y="48" width="14" height="9" rx="1" fill="#e0533a" stroke="#8a2a1a" stroke-width="1.5"/><circle cx="30" cy="40" r="2.5" fill="#46525e"/><path d="M37 66Q50 66 54 52" stroke="#2f3a44" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="24" y="18" width="12" height="6" rx="2" fill="#7d8894"/>' },
    { x: '<path d="M10 76L22 38M50 76L38 38M30 76V38" stroke="#444c55" stroke-width="3.5" stroke-linecap="round"/><rect x="10" y="32" width="40" height="7" rx="2" fill="#c3cad1" stroke="#444c55" stroke-width="2"/><path d="M14 32V26H46V32" fill="none" stroke="#9aa3ac" stroke-width="1.4"/>' },
    { x: '<path d="M14 6L33 56L30 76M46 6L27 56L30 76" stroke="#566370" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="54" r="3.5" fill="#2f3a44"/>' },
    { x: '<path d="M2 38Q30 26 58 38" stroke="#2c6fd0" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="7" y="28" width="22" height="24" rx="10" fill="rgba(150,210,255,.55)" stroke="#2c6fd0" stroke-width="3.5"/><rect x="31" y="28" width="22" height="24" rx="10" fill="rgba(150,210,255,.55)" stroke="#2c6fd0" stroke-width="3.5"/><path d="M12 36Q15 32 20 33" stroke="#fff" stroke-width="2" fill="none"/>' },
    { x: '<rect x="25" y="5" width="10" height="54" rx="5" fill="#fff" stroke="' + GS + '" stroke-width="2.2"/><circle cx="30" cy="65" r="10" fill="#fff" stroke="' + GS + '" stroke-width="2.2"/><circle cx="30" cy="65" r="6.5" fill="#e53935"/><rect x="28.3" y="24" width="3.4" height="42" fill="#e53935"/><path d="M36 14H40M36 24H40M36 34H40M36 44H40" stroke="' + GS + '" stroke-width="1.4"/>' },
    { x: '<rect x="26" y="30" width="8" height="36" rx="3" fill="rgba(255,255,255,.7)" stroke="' + GS + '" stroke-width="2"/><path d="M27 66L30 77L33 66Z" fill="#dbe5ee" stroke="' + GS + '" stroke-width="1.6"/><path d="M21 32Q21 6 30 6Q39 6 39 32Z" fill="#e53935" stroke="#9d2020" stroke-width="2"/><rect x="24" y="30" width="12" height="4" rx="1" fill="#b3321f"/>' },
    { d: 'M8 14H52L35 46V68H25V46Z', o: 'M6 12H54L35 46V68H25V46Z', box: [8, 14, 44, 54], gf: 'rgba(255,255,255,.45)', x: '<path d="M11 16L30 44L49 16Z" fill="rgba(255,248,225,.8)" stroke="#d8c99a" stroke-width="1.5"/>' },
    { d: 'M5 34H55Q53 62 30 66Q7 62 5 34Z', o: 'M4 34H56Q54 62 30 66Q6 62 4 34', box: [5, 34, 50, 32], gf: '#f6f0e4', gs: '#b9a98a', x: '<path d="M21 67H39" stroke="#b9a98a" stroke-width="3" stroke-linecap="round"/>' },
    { x: '<g transform="rotate(-16 30 40)"><rect x="3" y="30" width="54" height="17" rx="3" fill="rgba(170,220,255,.65)" stroke="' + GS + '" stroke-width="2.5"/><rect x="8" y="35" width="44" height="7" rx="3.5" fill="rgba(255,255,255,.85)" stroke="' + GS + '" stroke-width="1.5"/><path d="M14 30V20M46 47V58" stroke="#2c6fd0" stroke-width="4" stroke-linecap="round"/></g>' },
    { d: 'M30 14C6 30 14 54 26 58V68H34V58C46 54 54 30 30 14Z', o: 'M30 14C6 30 14 54 26 58V68H34V58C46 54 54 30 30 14Z', box: [12, 14, 36, 54], x: '<rect x="25" y="4" width="10" height="10" rx="2" fill="#7d8894" stroke="#46525e" stroke-width="1.5"/><rect x="20" y="62" width="20" height="4" rx="2" fill="#e8a13a" stroke="#8a5a14" stroke-width="1.5"/>' },
    { d: 'M5 32H55V68Q55 74 49 74H11Q5 74 5 68Z', o: 'M5 32H55V68Q55 74 49 74H11Q5 74 5 68Z', box: [5, 32, 50, 42], gf: '#d3dae1', gs: '#7d8894', fixed: ['#7cc4f2', .72], x: '<circle cx="49" cy="66" r="3.5" fill="#e8a13a" stroke="#8a5a14"/>' },
    { d: 'M6 36H54V60Q54 70 44 70H16Q6 70 6 60Z', o: 'M6 36H54V60Q54 70 44 70H16Q6 70 6 60Z', box: [6, 36, 48, 34], gf: '#dde2e7', gs: '#8c969f', x: '<path d="M40 36V16Q40 8 30 8H20" stroke="#8c969f" stroke-width="5" fill="none" stroke-linecap="round"/>' },
    { x: '<path d="M18 72H48" stroke="#2b4a8c" stroke-width="6" stroke-linecap="round"/><rect x="38" y="20" width="7" height="52" rx="2" fill="#3b6fe0"/><path d="M41 22Q12 22 18 56" stroke="#3b6fe0" stroke-width="6" fill="none"/><rect x="9" y="6" width="11" height="26" rx="3" fill="#2b4a8c" transform="rotate(-18 14 19)"/><rect x="12" y="58" width="24" height="4" rx="1" fill="#6b7580"/>' }
    , { x: '<rect x="18" y="8" width="24" height="64" rx="2" fill="#f4efe2" stroke="#8c8574" stroke-width="2.5"/><path d="M18 56H42" stroke="#555" stroke-dasharray="3 2"/><circle cx="26" cy="56" r="3" fill="#222"/><circle cx="34" cy="56" r="3" fill="#2a9d4a"/>' },
    { x: '<path d="M12 70V34a18 18 0 0 1 36 0V70H38V34a8 8 0 0 0-16 0V70Z" fill="#d7263d" stroke="#46525e" stroke-width="2.5"/><rect x="12" y="56" width="10" height="14" fill="#dfe3e8"/><rect x="38" y="56" width="10" height="14" fill="#dfe3e8"/>' }
  ];
  ART.push({ x: '<rect x="18" y="4" width="24" height="72" rx="1.5" fill="#fffdf5" stroke="#c8bea0" stroke-width="2"/><path d="M18 60H42" stroke="#666" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="25" cy="60" r="2.4" fill="#222"/><circle cx="35" cy="60" r="2.4" fill="#1f9a4a"/>' });
  function fixCol(col, kind) { return /^#[0-9a-f]{6}$/i.test(col) && ink(col) === '#111' && parseInt(col.slice(1), 16) > 0xe6e6e6 ? (kind === 'solid' ? '#dde2e8' : '#cfe7f8') : col; }
  function setLayers(svg, L) {
    if (!svg || !svg.getAttribute('data-box')) return;
    var rs = svg.querySelectorAll('.liq'), cap = svg.querySelector('.cap'), bx = svg.getAttribute('data-box').split(' ').map(Number), y = bx[1] + bx[3];
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i], l = L[i];
      if (!l || l.f <= 0.001) { r.setAttribute('height', 0); r.setAttribute('width', 0); continue; }
      var hh = bx[3] * l.f; y -= hh;
      r.setAttribute('x', bx[0] - 3); r.setAttribute('width', bx[2] + 6); r.setAttribute('y', y); r.setAttribute('height', hh + (i === 0 ? 3 : 0.6));
      r.setAttribute('fill', fixCol(l.col, l.kind)); r.setAttribute('fill-opacity', l.kind === 'gas' ? 0.28 : 0.94);
    }
    if (L[0] && L[0].kind === 'solid' && L[0].f > 0.001) { var t0 = bx[1] + bx[3] - bx[3] * L[0].f; cap.setAttribute('cx', bx[0] + bx[2] / 2); cap.setAttribute('cy', t0); cap.setAttribute('rx', bx[2] * 0.42); cap.setAttribute('ry', 5); cap.setAttribute('fill', fixCol(L[0].col, 'solid')); } else cap.setAttribute('rx', 0);
  }
  function iconSVG(i, pre) {
    var a = ART[i], id = 'cp' + (++ARTN), o = '<svg class="eq-svg" viewBox="-2 0 64 80" aria-hidden="true"' + (a.box ? ' data-box="' + a.box.join(' ') + '"' : '') + '>';
    if (a.d) {
      o += '<defs><clipPath id="' + id + '"><path d="' + a.d + '"/></clipPath></defs>';
      o += '<path d="' + a.d + '" fill="' + (a.gf || 'rgba(235,246,255,.55)') + '"/>';
      o += '<g clip-path="url(#' + id + ')"><rect class="liq" x="0" y="80" width="0" height="0" fill="none"/><rect class="liq" x="0" y="80" width="0" height="0" fill="none"/><rect class="liq" x="0" y="80" width="0" height="0" fill="none"/><ellipse class="cap" cx="0" cy="0" rx="0" ry="0"/></g>';
      o += '<path d="' + a.o + '" fill="none" stroke="' + (a.gs || GS) + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
      o += '<path d="M' + (a.box[0] + 4) + ' ' + (a.box[1] + 6) + 'V' + (a.box[1] + a.box[3] * .6) + '" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7" fill="none"/>';
    }
    o += a.x || '';
    return o + '</svg>';
  }
  function setLiq(svg, col, frac, kind) {
    if (!svg || !svg.getAttribute('data-box')) return;
    var liq = svg.querySelector('.liq'), cap = svg.querySelector('.cap'); if (!liq) return;
    [].forEach.call(svg.querySelectorAll('.liq'), function (r, k) { if (k) { r.setAttribute('height', 0); r.setAttribute('width', 0); } });
    if (!col) { liq.setAttribute('height', 0); liq.setAttribute('width', 0); cap.setAttribute('rx', 0); return; }
    if (/^#[0-9a-f]{6}$/i.test(col) && ink(col) === '#111' && parseInt(col.slice(1), 16) > 0xe6e6e6) col = kind === 'solid' ? '#dde2e8' : '#cfe7f8';
    var bx = svg.getAttribute('data-box').split(' ').map(Number), hh = bx[3] * frac, top = bx[1] + bx[3] - hh;
    liq.setAttribute('x', bx[0] - 3); liq.setAttribute('width', bx[2] + 6); liq.setAttribute('y', top); liq.setAttribute('height', hh + 3);
    liq.setAttribute('fill', col); liq.setAttribute('fill-opacity', kind === 'gas' ? 0.28 : 0.92);
    if (kind === 'solid') { cap.setAttribute('cx', bx[0] + bx[2] / 2); cap.setAttribute('cy', top); cap.setAttribute('rx', bx[2] * 0.42); cap.setAttribute('ry', 5); cap.setAttribute('fill', col); } else cap.setAttribute('rx', 0);
  }
  function kindOf(it) {
    if (it.q) return 'liquid';
    if ((it.el && /^(H|He|N|O|F|Ne|Cl|Ar)$/.test(it.el[0])) || it.n === 'Carbon dioxide') return 'gas';
    if ((it.el && /^(Hg|Br)$/.test(it.el[0])) || it.g === 'Acids and bases' || (it.g === 'Mixtures' && it.n !== 'Sand and iron filings') || /^(Water|Ethanol \(alcohol\)|Hydrogen peroxide|Starch solution)$/.test(it.n)) return 'liquid';
    return 'solid';
  }
  function fillFor(svg, it, col) { if (it.n === 'Oil and water') return setLayers(svg, [{ col: '#6fbdf0', f: 0.3, kind: 'liquid' }, { col: '#f5c518', f: 0.24, kind: 'liquid' }]); var k = kindOf(it); setLiq(svg, col || it.c || '#9fd0f5', k === 'solid' ? 0.2 : k === 'gas' ? 1 : 0.55, k); }
  function flameHTML() { return '<svg viewBox="0 0 28 60" aria-hidden="true"><path class="fo" d="M14 1C24 22 27 38 14 58C1 38 4 22 14 1Z"/><path class="fi" d="M14 26C19 36 20 46 14 56C8 46 9 36 14 26Z"/></svg>'; }

  /* ---- The Study Hall (theory) ---- */
  function cv(fn) {
    var k = h('canvas', 'lab-cv'), c = k.getContext('2d'), t0 = performance.now(); k.width = 360; k.height = 210; k.setAttribute('role', 'img');
    requestAnimationFrame(function f(n) { if (!k.isConnected) return; c.clearRect(0, 0, 360, 210); c.font = '13px sans-serif'; fn(c, (n - t0) / 1000, getComputedStyle(k).color); requestAnimationFrame(f); });
    return k;
  }
  function dot(c, x, y, col, r) { c.beginPath(); c.arc(x, y, r || 8, 0, 6.3); c.fillStyle = col; c.fill(); c.strokeStyle = '#0006'; c.stroke(); }
  function seg(c, a, z, col, w) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(z[0], z[1]); c.strokeStyle = col; c.lineWidth = w || 2; c.stroke(); }
  function slider(min, max, val, cb, unit) { var l = h('label', 'lab-heat'), r = h('strong', null, val + (unit || '')), i = h('input'); i.type = 'range'; i.min = min; i.max = max; i.value = val; i.oninput = function () { r.textContent = i.value + (unit || ''); cb(+i.value); }; l.appendChild(r); l.appendChild(i); return l; }
  function lerp(a, z, u) { return a + (z - a) * u; }
  function along(P, f) { var L = [], T = 0, i; for (i = 1; i < P.length; i++) { L.push(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); T += L[i - 1]; } f *= T; for (i = 0; i < L.length; i++) { if (f <= L[i]) return [lerp(P[i][0], P[i + 1][0], f / L[i]), lerp(P[i][1], P[i + 1][1], f / L[i])]; f -= L[i]; } return P[P.length - 1]; }
  function gz(parts) { var w = h('div', 'lab-gz'); parts.forEach(function (p) { w.appendChild(p); }); return w; }
  function rects(c, fg, pts) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = fg; c.lineWidth = 2; c.stroke(); }

  function gzStates() {
    var T = 25, ps = [], out = h('div'), i;
    for (i = 0; i < 30; i++) ps.push({ hx: 90 + (i % 6) * 30, hy: 70 + Math.floor(i / 6) * 26, x: 90 + (i % 6) * 30, y: 70 + Math.floor(i / 6) * 26, a: i });
    function txt() {
      var s = T < 0 ? 0 : T < 100 ? 1 : 2; out.textContent = '';
      out.appendChild(h('h4', null, ['Ice (solid)', 'Water (liquid)', 'Steam (gas)'][s] + ' at ' + T + ' °C'));
      out.appendChild(why([ 'Particles are locked in fixed places and only vibrate. Below 0 °C water freezes.', 'Particles slide past each other but still touch. Between 0 °C and 100 °C water is liquid.', 'Particles have enough energy to escape each other and fly in all directions. Above 100 °C water is a gas.'][s] + ' More heat means faster particles.'));
    }
    var k = cv(function (c, t, fg) {
      var s = T < 0 ? 0 : T < 100 ? 1 : 2, v = .5 + (T + 50) / 45;
      ps.forEach(function (p) {
        if (!s) { p.x = p.hx + Math.sin(t * 9 + p.a) * v; p.y = p.hy + Math.cos(t * 8 + p.a * 2) * v; }
        else {
          p.a += (Math.random() - .5) * .5; p.x += Math.cos(p.a) * v * (s + 1) * .6; p.y += Math.sin(p.a) * v * (s + 1) * .6;
          var top = s === 1 ? 115 : 10; if (p.x < 10 || p.x > 350) { p.a = 3.14 - p.a; p.x = Math.max(10, Math.min(350, p.x)); } if (p.y < top || p.y > 200) { p.a = -p.a; p.y = Math.max(top, Math.min(200, p.y)); }
        }
        dot(c, p.x, p.y, s === 0 ? '#9fd8ff' : s === 1 ? '#4aa8ee' : '#c9d6e8', 7);
      });
      c.fillStyle = fg; c.fillText('Speed of particles: ' + '▮'.repeat(Math.round(v)), 10, 18);
    });
    txt(); return gz([k, slider(-50, 150, 25, function (v) { T = v; txt(); }, ' °C'), out]);
  }
  function gzAtom() {
    var s = { p: 6, n: 6, e: 6 }, NM = {}, out = h('div'), ctl = h('div');
    E.forEach(function (x) { var f = x.split('|'); NM[f[2]] = f[1] + ' (' + f[0] + ')'; });
    function upd() {
      s.p = Math.max(1, Math.min(20, s.p)); s.n = Math.max(0, Math.min(25, s.n)); s.e = Math.max(0, Math.min(24, s.e)); out.textContent = '';
      var q = s.p - s.e; out.appendChild(h('h4', null, NM[s.p] + ', mass number ' + (s.p + s.n) + ', ' + (q === 0 ? 'neutral atom' : q > 0 ? 'positive ion (' + q + '+)' : 'negative ion (' + -q + '−)')));
      out.appendChild(why('The number of protons decides which element it is. Mass number = protons + neutrons. Electrons carry negative charge: if electrons ≠ protons the atom becomes an ion. Changing neutrons makes an isotope of the same element.'));
    }
    [['p', 'Protons (red)'], ['n', 'Neutrons (grey)'], ['e', 'Electrons (blue)']].forEach(function (r) { var d = h('div'); d.appendChild(h('b', null, r[1] + ' ')); d.appendChild(b('−', function () { s[r[0]]--; upd(); })); d.appendChild(b('+', function () { s[r[0]]++; upd(); })); ctl.appendChild(d); });
    var k = cv(function (c, t, fg) {
      var i, n = s.p + s.n; for (i = 0; i < n; i++) { var a = i * 2.4, r = 3.2 * Math.sqrt(i); dot(c, 180 + r * Math.cos(a), 105 + r * Math.sin(a), i < s.p ? '#e4572e' : '#8a8f98', 3.6); }
      var left = s.e, sh = [2, 8, 8, 6]; sh.forEach(function (cap, j) {
        var m = Math.min(cap, left); left -= m; var R = 34 + j * 20; c.beginPath(); c.arc(180, 105, R, 0, 6.3); c.strokeStyle = fg; c.globalAlpha = .25; c.stroke(); c.globalAlpha = 1;
        for (var e = 0; e < m; e++) { var an = e / m * 6.283 + t * (1.4 - j * .25); dot(c, 180 + R * Math.cos(an), 105 + R * Math.sin(an), '#2f6fd6', 5); }
      });
    });
    upd(); return gz([k, ctl, out]);
  }
  function gzSort() {
    var Q = [['Gold', 0], ['Iron', 0], ['Helium', 0], ['Water', 1], ['Carbon dioxide', 1], ['Sugar', 1], ['Air', 2], ['Salt water', 2], ['Soil', 2]], i = 0, out = h('div'), bt = h('div'), cs = ['#e3b43c', '#2f6fd6', '#d7263d'];
    var k = cv(function (c, t, fg) {
      var ty = Q[i][1], j, x, y, w = Math.sin(t * 5) * 1.5; c.fillStyle = fg; c.fillText('Particle picture of the substance:', 10, 18);
      for (j = 0; j < 12; j++) {
        x = 60 + (j % 4) * 80 + w * (j % 3); y = 55 + Math.floor(j / 4) * 55 + w * (j % 2);
        if (ty === 0) dot(c, x, y, cs[0], 10);
        else if (ty === 1) { seg(c, [x - 12, y], [x + 12, y], fg, 3); dot(c, x - 12, y, cs[1], 9); dot(c, x + 12, y, cs[2], 7); }
        else if (j % 3 === 0) { seg(c, [x - 10, y], [x + 10, y], fg, 3); dot(c, x - 10, y, cs[1], 8); dot(c, x + 10, y, cs[1], 8); } else dot(c, x, y, j % 3 === 1 ? cs[0] : cs[2], 9);
      }
    });
    ['Element', 'Compound', 'Mixture'].forEach(function (n, v) {
      bt.appendChild(b(n, function () {
        var ok = Q[i][1] === v; out.textContent = ''; out.appendChild(h('h4', null, (ok ? 'Correct! ' : 'Not quite. ') + Q[i][0] + ' is a ' + ['element', 'compound', 'mixture'][Q[i][1]] + '.'));
        out.appendChild(why(['One kind of atom only.', 'Different atoms chemically joined in a fixed ratio; the bonds are shown as lines.', 'Different substances together but not joined; they can be separated by physical methods.'][Q[i][1]])); i = (i + 1) % Q.length;
      }));
    });
    return gz([h('p', null, 'What is it? Look at the particles, then choose. Next up is shown after each answer.'), h('strong', null, 'Substance: ' + Q[0][0]), k, bt, out]);
  }
  function gzRx() {
    var RX = [
      ['Combination', 'A + B → AB', [[60, 100, 0], [120, 100, 1], [60, 160, 0], [120, 160, 1]], [[150, 100], [180, 100], [150, 160], [180, 160]], [], [[0, 1], [2, 3]], 'Two or more substances join to make one product, like Mg + O₂ → MgO.'],
      ['Decomposition', 'AB → A + B', [[150, 100, 0], [180, 100, 1], [150, 160, 0], [180, 160, 1]], [[40, 100], [320, 100], [40, 160], [320, 160]], [[0, 1], [2, 3]], [], 'One compound splits into simpler substances, usually when heated, like CaCO₃ → CaO + CO₂.'],
      ['Displacement', 'A + BC → AC + B', [[50, 130, 0], [150, 130, 1], [190, 130, 2]], [[150, 130], [300, 130], [190, 130]], [[1, 2]], [[0, 2]], 'A more reactive element pushes a less reactive one out, like Fe + CuSO₄ → FeSO₄ + Cu.'],
      ['Double displacement', 'AB + CD → AD + CB', [[60, 100, 0], [100, 100, 1], [240, 160, 2], [280, 160, 3]], [[60, 130], [270, 130], [230, 130], [100, 130]], [[0, 1], [2, 3]], [[0, 3], [2, 1]], 'Two compounds swap partners, like HCl + NaOH → NaCl + H₂O.']], cs = ['#d7263d', '#2f6fd6', '#2a9d4a', '#f2a22c'], cur = 0, out = h('div'), bt = h('div');
    var k = cv(function (c, t, fg) {
      var R = RX[cur], u = (t % 5) / 5, e = Math.max(0, Math.min(1, (u - .2) / .4)), P = R[2].map(function (p, i) { return [lerp(p[0], R[3][i][0], e), lerp(p[1], R[3][i][1], e), p[2], i]; });
      (e < .5 ? R[4] : R[5]).forEach(function (bd) { seg(c, P[bd[0]], P[bd[1]], fg, 4); });
      P.forEach(function (p) { dot(c, p[0], p[1], cs[p[2]], 14); c.fillStyle = '#fff'; c.fillText('ABCD'[p[2]], p[0] - 4, p[1] + 5); });
      c.fillStyle = fg; c.fillText(R[1], 10, 20);
    });
    function sel(n) { cur = n; out.textContent = ''; out.appendChild(h('h4', null, RX[n][0] + ': ' + RX[n][1])); out.appendChild(why(RX[n][6])); }
    RX.forEach(function (r, n) { bt.appendChild(b(r[0], function () { sel(n); })); }); sel(0); return gz([bt, k, out]);
  }
  function gzReact() {
    var M = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Fe', 'Cu', 'Ag', 'Au'], W = { K: 6, Na: 5, Ca: 3, Mg: .6 }, A = { K: 7, Na: 7, Ca: 6, Mg: 5, Al: 3, Fe: 1.5 }, m = 'Mg', test = A, tn = 'dilute acid', ps = [], out = h('div'), mb = h('div'), tb = h('div'), lad = h('div', 'lab-ladder');
    function upd() {
      var v = test[m] || 0; out.textContent = ''; out.appendChild(h('h4', null, m + ' in ' + tn + ': ' + (v === 0 ? 'no reaction' : v < 2 ? 'slow bubbles' : v < 5 ? 'steady bubbles' : 'very fast (a teacher demonstration in real life)')));
      out.appendChild(why(v === 0 ? m + ' sits below hydrogen in the series (or is protected by an oxide layer), so it cannot push hydrogen out.' : 'The higher a metal is in the reactivity series, the more easily it gives up electrons and pushes hydrogen out. The bubbles are hydrogen gas.'));
      lad.textContent = ''; ['K', 'Na', 'Ca', 'Mg', 'Al', 'Fe', 'H', 'Cu', 'Ag', 'Au'].forEach(function (x) { lad.appendChild(h('span', x === m ? 'on' : '', x)); }); lad.appendChild(h('small', null, ' ← most reactive … least reactive'));
    }
    M.forEach(function (x) { mb.appendChild(b(x, function () { m = x; upd(); })); }); [['Dilute acid', A], ['Water', W]].forEach(function (x) { tb.appendChild(b(x[0], function () { test = x[1]; tn = x[0].toLowerCase(); upd(); })); });
    var k = cv(function (c, t, fg) {
      var v = test[m] || 0; rects(c, fg, [[110, 60], [110, 190], [250, 190], [250, 60]]); c.fillStyle = '#9fd0f588'; c.fillRect(111, 90, 138, 99);
      c.fillStyle = '#9aa3ad'; c.fillRect(165, 160, 30, 20); c.fillStyle = fg; c.fillText(m, 172, 175);
      if (Math.random() < v * .06) ps.push({ x: 160 + Math.random() * 40, y: 158 });
      ps = ps.filter(function (p) { p.y -= 1.6; p.x += Math.sin(p.y / 9) * .5; dot(c, p.x, p.y, '#eaf6ff', 4); return p.y > 90; }); if (ps.length > 150) ps.length = 0;
    });
    upd(); return gz([h('p', null, 'Pick a metal, then a liquid:'), mb, tb, k, lad, out]);
  }
  function gzPH() {
    var pH = 7, S = [[0, 'battery acid'], [2, 'lemon juice'], [3, 'vinegar'], [5, 'black coffee'], [7, 'pure water'], [8.5, 'baking soda'], [10, 'soap'], [11, 'ammonia cleaner'], [13, 'drain cleaner']], out = h('div'), ps = [], i, bar = h('div', 'lab-phbar');
    for (i = 0; i < 40; i++) ps.push({ x: Math.random() * 360, y: Math.random() * 210, a: Math.random() * 6.3, h: i < 20 });
    function col(p) { return p < 3 ? '#d7263d' : p < 6 ? '#f2a22c' : p < 8 ? '#3a9d4a' : p < 11 ? '#2f6fd6' : '#6b3fa0'; }
    function txt() {
      var near = S.reduce(function (a, z) { return Math.abs(z[0] - pH) < Math.abs(a[0] - pH) ? z : a; }); bar.style.background = col(pH); out.textContent = '';
      out.appendChild(h('h4', null, 'pH ' + pH + ': ' + (pH < 7 ? 'acid' : pH === 7 ? 'neutral' : 'base (alkali)') + ', like ' + near[1]));
      out.appendChild(why('Acids release H⁺ ions; bases release OH⁻ ions. At pH 7 there are equal numbers, so they cancel: that is neutralisation, H⁺ + OH⁻ → H₂O. Universal indicator shows the colour above (red, orange, green, blue, purple).'));
    }
    var k = cv(function (c) { ps.forEach(function (p, j) { var share = j / 40 < (14 - pH) / 14; p.h = share; p.a += (Math.random() - .5) * .4; p.x = (p.x + Math.cos(p.a) * 1.4 + 360) % 360; p.y = (p.y + Math.sin(p.a) * 1.4 + 210) % 210; dot(c, p.x, p.y, p.h ? '#d7263d' : '#2f6fd6', 6); c.fillStyle = '#fff'; c.fillText(p.h ? '+' : '−', p.x - 3, p.y + 4); }); });
    txt(); return gz([h('p', null, 'Drag the slider: red dots are H⁺ (acid), blue dots are OH⁻ (base).'), bar, slider(0, 14, 7, function (v) { pH = v; txt(); }), k, out]);
  }
  function distilScene(c, t, fg) {
    var u = (t % 6) / 6, i, S = [110, 52], E = [285, 121], nx = -.367, ny = .93, J = 10, P = [[60, 108], [60, 52], [110, 52], E], boil = u > .05;
    c.save(); c.beginPath(); c.arc(60, 145, 36, 0, 6.3); c.clip(); c.fillStyle = '#7fb8e8'; c.fillRect(20, 128 + u * 22, 80, 70);
    if (boil) for (i = 0; i < 6; i++) dot(c, 40 + i * 8 + Math.sin(t * 6 + i) * 2, 175 - ((t * 30 + i * 13) % 40), '#e8f4ff', 2.5);
    c.fillStyle = '#fff'; for (i = 0; i < u * 24; i++) c.fillRect(32 + (i * 7 % 56), 178 - (i % 3) * 4, 4, 4); c.restore();
    c.beginPath(); c.arc(60, 145, 36, -1.25, 4.4); c.strokeStyle = fg; c.lineWidth = 3; c.stroke(); rects(c, fg, [[52, 112], [52, 52], [68, 52], [68, 112]]);
    if (boil) { dot(c, 52 + 8, 190, '#ff8c1a', 7 + Math.sin(t * 18) * 1.5); dot(c, 60, 186, '#ffd23f', 4); }
    seg(c, [60, 66], [60, 100], '#c0392b', 2); c.fillStyle = fg; c.fillText(boil ? '100 °C' : '25 °C', 74, 86);
    c.beginPath(); c.moveTo(S[0] + J * nx, S[1] + J * ny); c.lineTo(E[0] + J * nx, E[1] + J * ny); c.lineTo(E[0] - J * nx, E[1] - J * ny); c.lineTo(S[0] - J * nx, S[1] - J * ny); c.closePath(); c.fillStyle = '#8ec9f5'; c.fill(); c.strokeStyle = fg; c.lineWidth = 2; c.stroke();
    seg(c, [68, 52], [E[0], E[1]], fg, 7); seg(c, [60, 52], [E[0], E[1]], '#f2f8ff', 3.5);
    for (i = 0; i < 7; i++) { var w = (t * .3 + i / 7) % 1; dot(c, lerp(E[0] + 6 * nx, S[0] + 6 * nx, w), lerp(E[1] + 6 * ny, S[1] + 6 * ny, w), '#2f6fd6', 2.5); }
    if (boil) for (i = 0; i < 14; i++) { var f = (t * .25 + i / 14) % 1, p = along(P, f), pre = f < .5; dot(c, p[0], p[1], pre ? '#e8eef5' : '#2f8fe8', pre ? 3.6 : 2.6); }
    if (u > .2) for (i = 0; i < 2; i++) dot(c, E[0], E[1] + 4 + ((t * 70 + i * 24) % 42), '#2f8fe8', 3);
    rects(c, fg, [[255, 158], [255, 202], [325, 202], [325, 158]]); c.fillStyle = '#2f8fe8'; c.fillRect(256, 201 - u * 30, 68, u * 30);
    c.fillStyle = fg; c.fillText('Flask: salt water', 8, 18); c.fillText('Liebig condenser', 200, 22); c.fillText('Cold water out', 100, 38); c.fillText('Cold water in', 196, 142); c.fillText('Pure water', 292, 153); c.fillText('Salt stays', 14, 207);
  }
  var SEP = [
    ['Filtration', 'Separates an insoluble solid from a liquid (sand and water).', 'The paper has holes big enough for water particles but too small for sand grains. The filtrate is the liquid that passes through; the residue stays behind.', function (c, t, fg) {
      var u = (t % 6) / 6, i; rects(c, fg, [[110, 20], [250, 20], [190, 100], [170, 100], [110, 20]]); seg(c, [135, 56], [225, 56], '#b08d57', 3); rects(c, fg, [[150, 150], [150, 200], [210, 200], [210, 150]]); c.fillStyle = '#4aa8ee'; c.fillRect(151, 199 - u * 38, 58, u * 38);
      for (i = 0; i < 20; i++) { var ph = (u * 3 + i / 20) % 1, x0 = 135 + (i * 29 % 90); if (i % 3 === 0) dot(c, lerp(x0, 180, .3), 25 + Math.min(ph * 1.4, 1) * 28 + (i % 4), '#b08d57', 4); else dot(c, lerp(x0, 180, Math.min(ph * 2, 1)), 25 + ph * 160 * (u > .9 ? .8 : 1), '#4aa8ee', 3); }
      c.fillStyle = fg; c.fillText('Residue: sand', 255, 52); c.fillText('Filtrate: water', 215, 180);
    }],
    ['Evaporation', 'Gets a dissolved solid back from a solution (salt from salt water).', 'Heat gives water particles enough energy to escape as vapour. Salt does not evaporate, so it stays as crystals. Use it when you want the solid, not the liquid.', function (c, t, fg) {
      var u = (t % 6) / 6, i, top = 150 - (1 - u) * 34; c.save(); c.beginPath(); c.arc(180, 110, 72, 0, 3.15); c.clip(); c.fillStyle = '#4aa8ee99'; c.fillRect(100, top, 160, 90); c.fillStyle = '#fff'; for (i = 0; i < u * 40; i++) c.fillRect(120 + (i * 37 % 120), 172 - (i % 3) * 5, 6, 5); c.restore();
      c.beginPath(); c.arc(180, 110, 72, 0, 3.15); c.strokeStyle = fg; c.lineWidth = 3; c.stroke();
      for (i = 0; i < 12; i++) { var ph = (t * .5 + i / 12) % 1; c.globalAlpha = 1 - ph; dot(c, 130 + (i * 23 % 100) + Math.sin(ph * 9) * 6, top - ph * 100, '#cfe8ff', 4); c.globalAlpha = 1; }
      dot(c, 160 + Math.sin(t * 15) * 2, 196, '#ff8c1a', 6); dot(c, 200 + Math.cos(t * 13) * 2, 196, '#ffb000', 6); c.fillStyle = fg; c.fillText('Water vapour escapes; salt stays', 10, 20);
    }],
    ['Distillation', 'Collects the liquid from a solution (pure water from salt water) or splits liquids with different boiling points.', 'The mixture is boiled. The vapour travels into the condenser, where cold water around the tube cools it back to a liquid (the distillate). The salt stays in the flask.', distilScene],
    ['Magnetic separation', 'Pulls out magnetic materials (iron filings from sand).', 'Iron is attracted to a magnet and sand is not, so the magnet lifts out only the iron.', function (c, t, fg) {
      var u = (t % 6) / 6, f = u < .6 ? u / .6 : 1 - (u - .6) / .4, my = 20 + (1 - f) * 70, i; c.fillStyle = '#d7263d'; c.fillRect(150, my, 30, 24); c.fillStyle = '#2f6fd6'; c.fillRect(180, my, 30, 24); c.fillStyle = fg; c.fillText('Magnet', 158, my - 4);
      for (i = 0; i < 24; i++) { var x = 90 + (i * 41 % 180), iron = i % 3 === 0; if (iron) dot(c, lerp(x, 180 + (i % 5) * 6 - 12, f), f > .25 ? lerp(185 - (i % 3) * 5, my + 30 + (i % 4) * 5, f) : 185, '#6e6a68', 5); else dot(c, x, 188 - (i % 3) * 5, '#d2b277', 5); }
    }],
    ['Separating funnel', 'Separates two liquids that do not mix (oil and water).', 'The liquids form layers because they differ in density: oil floats on water. Opening the tap lets the lower layer (water) drain out; close it before the oil follows.', function (c, t, fg) {
      var u = (t % 6) / 6, d = u < .2 ? 0 : u < .75 ? (u - .2) / .55 : 1, i, wt = 110 - 56 * (1 - d); rects(c, fg, [[130, 20], [230, 20], [200, 110], [160, 110], [130, 20]]); c.save(); c.beginPath(); c.moveTo(130, 20); c.lineTo(230, 20); c.lineTo(200, 110); c.lineTo(160, 110); c.clip();
      c.fillStyle = '#4aa8ee'; c.fillRect(120, wt, 120, 120 - wt); c.fillStyle = '#e8c94f'; c.fillRect(120, wt - 30, 120, 30); c.restore(); seg(c, [180, 110], [180, 135], fg, 3); seg(c, [170, 125], [190, 125], u > .2 && u < .75 ? '#2a9d4a' : '#d7263d', 4);
      rects(c, fg, [[150, 160], [150, 200], [210, 200], [210, 160]]); c.fillStyle = '#4aa8ee'; c.fillRect(151, 199 - d * 32, 58, d * 32); if (d > 0 && d < 1) for (i = 0; i < 3; i++) dot(c, 180, 135 + ((t * 80 + i * 20) % 60), '#4aa8ee', 3); c.fillStyle = fg; c.fillText('Oil (top)', 235, 40); c.fillText('Water (bottom)', 235, 100);
    }],
    ['Chromatography', 'Separates dissolved coloured substances (the dyes in black ink).', 'The solvent climbs the paper and carries the dyes. Dyes that dissolve better and stick less travel further, so they end up at different heights.', function (c, t, fg) {
      var u = (t % 8) / 8, front = 170 - Math.min(u * 1.3, 1) * 130, i; c.fillStyle = '#f4efe2'; c.fillRect(150, 20, 60, 170); c.strokeStyle = fg; c.strokeRect(150, 20, 60, 170); c.fillStyle = '#9fd0f5aa'; c.fillRect(110, 176, 140, 24); c.fillStyle = '#9fd0f555'; c.fillRect(150, front, 60, 176 - front);
      c.setLineDash([4, 3]); seg(c, [150, 168], [210, 168], fg, 1); c.setLineDash([]); [['#d7263d', .95], ['#f2c12c', .65], ['#2f6fd6', .35]].forEach(function (d) { var y = 168 - (168 - front) * d[1] * (front < 168 ? 1 : 0); for (i = 0; i < 6; i++) dot(c, 170 + i * 4, y + Math.sin(i) * 2, d[0], 4); });
      c.fillStyle = fg; c.fillText('Solvent front', 215, front + 4); c.fillText('Start line', 215, 172);
    }]];
  function gzSep() {
    var n = 0, out = h('div'), bt = h('div'), box = h('div');
    function show(i) { n = i; box.textContent = ''; box.appendChild(h('h4', null, SEP[i][0])); box.appendChild(h('p', null, 'Use: ' + SEP[i][1])); box.appendChild(cv(SEP[i][3])); box.appendChild(why(SEP[i][2])); [].forEach.call(bt.children, function (x, j) { x.setAttribute('aria-pressed', j === i); }); }
    SEP.forEach(function (s, i) { bt.appendChild(b(s[0], function () { show(i); })); }); show(0); return gz([bt, box]);
  }
  var SH = 'Theory and virtual practice only. Never try experiments at home; always have an adult supervise.';
  var TOP = [
    { n: 'Lesson 1: Matter', t: [
      { t: 'States of matter', p: ['Everything around you is matter, and matter is made of tiny particles. In a solid the particles are packed tightly in a fixed pattern and can only vibrate. In a liquid they are still close but can slide past each other, so a liquid takes the shape of its container. In a gas they are far apart and move quickly in all directions.', 'When you heat a substance the particles gain energy and move faster. Melting turns a solid into a liquid, boiling turns a liquid into a gas, and cooling reverses these changes. These are physical changes: no new substance is made.'], e: 'Between particles there are forces of attraction. Melting and boiling points tell you how strong those forces are: salt melts at 801 °C because its ions attract strongly, while water melts at 0 °C.', x: gzStates },
      { t: 'Inside the atom', p: ['Atoms are the tiny building blocks of all matter. At the centre is the nucleus, which holds positively charged protons and neutral neutrons. Negatively charged electrons whizz around the nucleus in layers called shells.', 'The number of protons is the atomic number, and it decides which element an atom is: 1 proton is hydrogen, 6 is carbon, 8 is oxygen. A normal atom has equal protons and electrons, so it is neutral. Add or remove electrons and it becomes a charged ion.'], e: 'Shells fill from the inside: 2, then 8, then 8. Atoms with a full outer shell (like neon) are unreactive. Others react by gaining, losing or sharing electrons to get a full shell.', x: gzAtom }] },
    { n: 'Lesson 2: Substances', t: [
      { t: 'Elements, compounds and mixtures', p: ['An element contains only one kind of atom, like gold or helium. A compound is two or more kinds of atom chemically joined in a fixed ratio, like water (H₂O). A mixture is substances simply put together, like salt water or air, with nothing joined.', 'The big difference: a compound can only be split by a chemical reaction and its properties are new (sodium and chlorine are dangerous, but sodium chloride is table salt). A mixture can be separated by physical methods and keeps the properties of its parts.'], e: 'Compounds have a fixed formula, but mixtures can be in any proportion. Alloys such as brass are mixtures of metals.', x: gzSort }] },
    { n: 'Lesson 3: Chemical reactions', t: [
      { t: 'Types of reactions', p: ['In a chemical reaction atoms are rearranged to make new substances. Signs include a colour change, bubbles, heat or light, or a solid forming.', 'There are four main types. Combination: substances join to form one product. Decomposition: one compound breaks apart. Displacement: a more reactive element takes the place of a less reactive one. Double displacement: two compounds swap partners. Watch the particles rearrange below.'], e: 'Atoms are never created or destroyed, so every equation must balance: the same atoms appear on both sides.', x: gzRx }] },
    { n: 'Lesson 4: Metals', t: [
      { t: 'The reactivity series', p: ['Some metals react violently and others do nothing at all. Chemists put metals in order of reactivity: potassium, sodium, lithium, barium, calcium, magnesium, aluminium, manganese, chromium, iron, (hydrogen), copper, mercury, silver, gold.', 'The higher the metal, the faster it reacts with water, acid and oxygen. Metals above hydrogen can push it out of an acid, making bubbles. Metals below it, such as copper and gold, do not react with dilute acid. A metal can also displace a less reactive metal from its compound.'], e: 'Aluminium looks unreactive because a thin oxide layer protects it. Reactivity depends on how easily a metal gives away its outer electrons.', x: gzReact }] },
    { n: 'Lesson 5: Acids and bases', t: [
      { t: 'The pH scale and neutralisation', p: ['Acids (like vinegar and lemon juice) taste sour and have a pH below 7. Bases that dissolve in water are called alkalis (like soap), and they have a pH above 7. Pure water is neutral, with a pH of 7. Never taste or touch chemicals in a lab.', 'Universal indicator changes colour with pH. When an acid and a base are mixed they cancel each other out in a reaction called neutralisation, which makes a salt and water.'], e: 'Each pH step is ten times stronger or weaker. Acid + base → salt + water. Acid + metal → salt + hydrogen. Acid + carbonate → salt + water + carbon dioxide.', x: gzPH }] },
    { n: 'Lesson 6: Separating mixtures', t: [
      { t: 'Separation techniques', p: ['Because the parts of a mixture are not joined, we can separate them using differences in their physical properties: size, solubility, boiling point, magnetism, density and how well they stick to paper.', 'Choose a technique to watch it work. Each animation shows what the particles are doing and why that method works.'], e: 'Fractional distillation separates liquids with close boiling points, such as the parts of crude oil.', x: gzSep }] }];
  /* ---- Workdesk rigs and extra lessons ---- */
  var OIL = '#f2c12c', WAT = '#2f8fe8';
  function tapXY(k, ev) { var r = k.getBoundingClientRect(); return [(ev.clientX - r.left) * 360 / r.width, (ev.clientY - r.top) * 210 / r.height]; }
  function rigBox(title, kids) { var s = h('section', 'lab-rig'); s.appendChild(h('h3', null, '🧰 ' + title)); kids.forEach(function (x) { s.appendChild(x); }); s.appendChild(h('small', null, SAFE)); return s; }
  function rigScene(i, go, say) {
    var p = 0, on = false, T0 = 0, msg = h('div'), btn = b(go, function () { on = true; T0 = performance.now() - p * 8000; msg.textContent = ''; msg.appendChild(h('p', null, say)); msg.appendChild(why(SEP[i][2])); });
    var k = cv(function (c, t, fg) { if (on) { p = Math.min(1, (performance.now() - T0) / 8000); if (p >= 1) on = false; } SEP[i][3](c, p * 5.99, fg); });
    return rigBox(SEP[i][0], [h('p', null, SEP[i][1]), k, btn, b('Reset', function () { p = 0; on = false; msg.textContent = ''; }), msg]);
  }
  function rigFunnel() {
    var d = 0, e = 0, open = false, last = performance.now(), msg = h('div');
    function say(t, w) { msg.textContent = ''; msg.appendChild(h('h4', null, t)); msg.appendChild(why(w)); }
    var k = cv(function (c, t, fg) {
      var n = performance.now(), dt = (n - last) / 1000, wt, i; last = n;
      if (open) { if (d < 1) d = Math.min(1, d + dt * .2); else e = Math.min(1, e + dt * .25); }
      wt = 110 - 56 * (1 - d); rects(c, fg, [[130, 20], [230, 20], [200, 110], [160, 110], [130, 20]]);
      c.save(); c.beginPath(); c.moveTo(130, 20); c.lineTo(230, 20); c.lineTo(200, 110); c.lineTo(160, 110); c.clip();
      c.fillStyle = WAT; c.fillRect(120, wt, 120, 120 - wt); c.fillStyle = OIL; c.fillRect(120, wt - 30 * (1 - e), 120, 30 * (1 - e)); c.restore();
      seg(c, [180, 110], [180, 135], fg, 3); seg(c, open ? [180, 118] : [165, 125], open ? [180, 134] : [195, 125], open ? '#2a9d4a' : '#d7263d', 5);
      if (!d && !open) { c.globalAlpha = .5 + Math.sin(t * 6) * .4; c.beginPath(); c.arc(180, 124, 16, 0, 6.3); c.strokeStyle = '#ffb000'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; }
      rects(c, fg, [[145, 160], [145, 200], [215, 200], [215, 160]]); c.fillStyle = WAT; c.fillRect(146, 199 - d * 36, 68, d * 36); c.fillStyle = OIL; c.fillRect(146, 199 - d * 36 - e * 14, 68, e * 14);
      if (open && e < 1) for (i = 0; i < 3; i++) dot(c, 180, 137 + ((t * 90 + i * 20) % 55), d < 1 ? WAT : OIL, 3);
      c.fillStyle = fg; c.fillText('Oil (yellow, top)', 238, 44); c.fillText('Water (blue, bottom)', 238, 104); c.fillText('Beaker', 220, 190); c.fillText(open ? 'Tap OPEN' : 'Tap CLOSED', 238, 128);
    });
    k.onclick = function (ev) {
      var q = tapXY(k, ev); if (Math.abs(q[0] - 180) > 26 || q[1] < 100 || q[1] > 150) return; open = !open;
      if (open) say('Tap opened: the water drains first', 'Water is denser than oil, so it sits at the bottom, next to the tap. Gravity pulls the lower layer out first.');
      else if (d >= 1 && e === 0) say('Perfect: closed just in time', 'All the water is in the beaker and the oil is still in the funnel, so the two liquids are separated.');
      else if (e > 0) say('Some oil ran into the beaker', 'Close the tap just as the boundary between the layers reaches it. Waiting too long lets the oil follow the water.');
      else say('Tap closed with water still left', 'The funnel keeps whatever has not drained. Open the tap again to continue.');
    };
    return rigBox('Separating funnel', [h('p', null, 'The funnel holds oil and water. Tap the funnel’s tap (the highlighted notch) to open it, and tap again to close it.'), k, b('Reset', function () { d = e = 0; open = false; msg.textContent = ''; }), msg]);
  }
  function rigChroma() {
    var dots = [], ph = 0, T0 = 0, msg = h('div'), ins = h('ol'), dip = b('Dip the paper in water', function () { if (dots.length < 2) return say('Place 2 spots first', 'You need two samples to compare. Tap the pencil line twice.'); if (!ph) { ph = 1; T0 = performance.now(); say('Lowering the paper', 'Keep the spots above the water. If they sit in the water the dyes wash away into the beaker instead of climbing the paper.'); } });
    var COMP = [[['#d7263d', .9], ['#f2c12c', .6], ['#2f6fd6', .3]], [['#f2c12c', .75], ['#2f6fd6', .45]]];
    ['Draw a pencil line near the bottom of the paper (ink would dissolve).', 'Tap the line twice to place two spots: black ink, then a green marker.', 'Press “Dip the paper in water”: only the bottom edge should touch the water.', 'Wait. The water climbs the paper and carries the dyes with it.', 'Take the paper out when the water nears the top and compare the bands.'].forEach(function (x) { ins.appendChild(h('li', null, x)); }); ins.hidden = true;
    function say(t, w) { msg.textContent = ''; msg.appendChild(h('h4', null, t)); msg.appendChild(why(w)); }
    var k = cv(function (c, t, fg) {
      var n = performance.now(), dp = ph ? Math.min(1, (n - T0) / 1500) : 0, off = dp * 16, front = ph ? Math.max(40 + off, 175 - Math.max(0, n - T0 - 1500) / 1000 * 5) : 999, i;
      if (ph && dp >= 1 && ph === 1) { ph = 2; say('Water is climbing by capillary action', 'Tiny gaps between the paper fibres pull the water upward. The dyes dissolve and travel with it.'); }
      if (ph === 2 && front <= 40 + off) { ph = 3; say('Finished: the dyes have separated', 'Black ink is a mixture of red, yellow and blue dyes. The green marker is yellow + blue and contains no red. Dyes that dissolve well and cling less travel further. Rf = distance moved by dye ÷ distance moved by solvent.'); }
      rects(c, fg, [[110, 170], [110, 205], [250, 205], [250, 170]]); c.fillStyle = WAT + 'aa'; c.fillRect(111, 176, 138, 28);
      c.save(); c.translate(0, off); c.fillStyle = '#f4efe2'; c.fillRect(140, 20, 80, 150); c.strokeStyle = fg; c.strokeRect(140, 20, 80, 150); c.fillStyle = WAT + '44'; if (front < 999) c.fillRect(141, front, 78, 169 - front);
      c.setLineDash([4, 3]); seg(c, [140, 150], [220, 150], '#555', 1); c.setLineDash([]);
      dots.forEach(function (x, j) { if (ph < 2 || front >= 150) dot(c, x, 150, j ? '#2a9d4a' : '#222', 5); if (ph >= 2) COMP[j].forEach(function (d) { var y = 150 - (150 - front) * d[1]; if (front < 150) for (i = 0; i < 4; i++) dot(c, x + Math.sin(i) * 3, y + i, d[0], 3.4); }); });
      c.restore(); c.fillStyle = fg; c.fillText(ph === 0 ? 'Tap the pencil line (' + dots.length + '/2)' : ph === 3 ? 'Done' : 'Rising…', 10, 18);
    });
    k.onclick = function (ev) { var q = tapXY(k, ev); if (ph || dots.length > 1 || q[0] < 140 || q[0] > 220 || q[1] < 110 || q[1] > 185) return; dots.push(Math.max(150, Math.min(210, q[0]))); say(dots.length + ' of 2 spots placed', dots.length < 2 ? 'The first spot is black ink. Now place a second spot to compare.' : 'The second spot is green marker. Both start on the same line so the distances can be compared.'); };
    return rigBox('Chromatography', [b('Chromatography instructions', function () { ins.hidden = !ins.hidden; }), ins, k, dip, b('Reset', function () { dots = []; ph = 0; msg.textContent = ''; }), msg]);
  }
  var RIGS = [
    ['evap', ['Evaporating dish', 'Bunsen burner'], function () { return rigScene(1, 'Heat the dish', 'Water escapes as vapour and white salt crystals are left behind.'); }],
    ['distil', ['Liebig condenser', 'Bunsen burner', 'Beaker'], function () { return rigScene(2, 'Heat the flask', 'The vapour cools in the condenser and drips into the beaker as pure water.'); }],
    ['magnet', ['Magnet'], function () { return rigScene(3, 'Lower the magnet', 'The magnet lifts the iron and leaves the sand.'); }]];
  function syncRigs(host, names, cache) {
    host.textContent = ''; var n = 0;
    RIGS.forEach(function (r) { if (r[1].every(function (x) { return names.indexOf(x) > -1; })) { cache[r[0]] = cache[r[0]] || r[2](); host.appendChild(cache[r[0]]); n++; } else delete cache[r[0]]; });
    if (!n) host.appendChild(h('p', 'lab-hint', 'More setups to try from the desk: Evaporating dish + Bunsen burner · Liebig condenser + Bunsen burner + Beaker · Magnet.'));
  }
  function quiz(Q, opts, intro) {
    var i = 0, out = h('div'), bt = h('div'), lab = h('strong');
    opts.forEach(function (n, v) { bt.appendChild(b(n, function () { var ok = Q[i][1] === v; out.textContent = ''; out.appendChild(h('h4', null, (ok ? 'Correct! ' : 'Not quite. ') + Q[i][0] + ' → ' + opts[Q[i][1]])); out.appendChild(why(Q[i][2])); i = (i + 1) % Q.length; lab.textContent = Q[i][0]; })); });
    lab.textContent = Q[0][0]; return gz([h('p', null, intro), lab, bt, out]);
  }
  function gzChange() { return quiz([['Ice melting', 0, 'Only the state changes; it is still H₂O.'], ['Paper burning', 1, 'New substances (ash, carbon dioxide, water vapour) form. It cannot be reversed.'], ['Iron rusting', 1, 'Iron reacts with oxygen and water to make iron oxide.'], ['Sugar dissolving in water', 0, 'Sugar is still there and could be recovered by evaporating the water.'], ['Boiling water', 0, 'Liquid water becomes water vapour: same substance, new state.'], ['Baking a cake', 1, 'Heat causes new substances to form; you cannot un-bake it.'], ['Magnesium burning', 1, 'Magnesium + oxygen → magnesium oxide, with light and heat.'], ['Crushing a can', 0, 'The shape changes but the metal stays the same.']], ['Physical change', 'Chemical change'], 'Decide: is it a physical or a chemical change?'); }
  function gzSol() { return quiz([['In salt water, the salt is the…', 0, 'The solute is what dissolves.'], ['In salt water, the water is the…', 1, 'The solvent does the dissolving.'], ['Salt water as a whole is the…', 2, 'Solute + solvent mixed evenly make the solution.'], ['In sugary tea, the sugar is the…', 0, 'Sugar dissolves, so it is the solute.'], ['In sugary tea, the water is the…', 1, 'Water is the liquid that dissolves the sugar: the solvent.'], ['A solution of copper sulfate in water is the…', 2, 'The blue liquid is the solution.']], ['Solute', 'Solvent', 'Solution'], 'Name the part:'); }
  function gzIon() {
    return gz([cv(function (c, t, fg) {
      var u = (t % 7) / 7, m = Math.max(0, Math.min(1, (u - .25) / .3)), j = u > .6 ? Math.min(1, (u - .6) / .15) : 0, nx = lerp(100, 140, j), cx = lerp(260, 220, j), i;
      dot(c, nx, 105, m ? '#f4a9a0' : '#c9ccd1', 34); dot(c, cx, 105, m ? '#a9c6f4' : '#c6df7a', 42); c.fillStyle = '#000'; c.fillText(m ? 'Na⁺' : 'Na', nx - 10, 110); c.fillText(m ? 'Cl⁻' : 'Cl', cx - 10, 110);
      for (i = 0; i < 6; i++) dot(c, cx + 30 * Math.cos(i * 1.05), 105 + 30 * Math.sin(i * 1.05), '#2f6fd6', 4); dot(c, lerp(nx + 36, cx - 32, m), 105 - Math.sin(m * 3.14) * 40, '#2f6fd6', 4);
      c.fillStyle = fg; c.fillText(!u || u < .25 ? 'Sodium has 1 outer electron; chlorine needs 1 more.' : m < 1 ? 'The electron jumps from sodium to chlorine…' : 'Opposite charges attract: an ionic bond.', 10, 20); if (j) seg(c, [nx + 34, 105], [cx - 42, 105], fg, 3);
    }), why('Atoms want a full outer shell. Sodium gives away one electron and becomes Na⁺; chlorine gains it and becomes Cl⁻. The attraction between the ions is an ionic bond, giving sodium chloride, NaCl. Metals tend to lose electrons; non-metals tend to gain them.')]);
  }
  function gzBal() {
    var R = [['Hydrogen + oxygen → water', [['H₂', { H: 2 }], ['O₂', { O: 2 }]], [['H₂O', { H: 2, O: 1 }]]], ['Magnesium + oxygen → magnesium oxide', [['Mg', { Mg: 1 }], ['O₂', { O: 2 }]], [['MgO', { Mg: 1, O: 1 }]]], ['Methane + oxygen → carbon dioxide + water', [['CH₄', { C: 1, H: 4 }], ['O₂', { O: 2 }]], [['CO₂', { C: 1, O: 2 }], ['H₂O', { H: 2, O: 1 }]]]], r = 0, co = [1, 1, 1, 1], eq = h('h4'), cnt = h('div'), bt = h('div'), sel = h('div');
    function tot(side, o) { var s = {}; side.forEach(function (x, i) { for (var e in x[1]) s[e] = (s[e] || 0) + x[1][e] * co[o + i]; }); return s; }
    function upd() {
      var L = R[r][1], P = R[r][2], a = tot(L, 0), z = tot(P, L.length), ok = true, t = [];
      eq.textContent = L.map(function (x, i) { return co[i] + ' ' + x[0]; }).join(' + ') + '  →  ' + P.map(function (x, i) { return co[L.length + i] + ' ' + x[0]; }).join(' + ');
      Object.keys(a).forEach(function (e) { t.push(e + ': ' + a[e] + ' on the left, ' + (z[e] || 0) + ' on the right ' + (a[e] === (z[e] || 0) ? '✓' : '✗')); if (a[e] !== (z[e] || 0)) ok = false; });
      cnt.textContent = ''; cnt.appendChild(h('p', null, t.join('   '))); cnt.appendChild(h('strong', null, ok ? 'Balanced! Atoms are not created or destroyed.' : 'Not balanced yet: change the numbers in front.')); cnt.appendChild(why('A balanced equation has the same number of each atom on both sides, because atoms are only rearranged in a reaction. Change the big numbers (coefficients), never the small ones inside the formulas.'));
      bt.textContent = ''; L.concat(P).forEach(function (x, i) { var d = h('span'); d.appendChild(h('b', null, x[0] + ' ')); d.appendChild(b('−', function () { co[i] = Math.max(1, co[i] - 1); upd(); })); d.appendChild(b('+', function () { co[i] = Math.min(9, co[i] + 1); upd(); })); bt.appendChild(d); });
    }
    R.forEach(function (x, i) { sel.appendChild(b(x[0].split(' →')[0], function () { r = i; co = [1, 1, 1, 1]; upd(); })); }); upd(); return gz([sel, eq, bt, cnt]);
  }
  function gzPT() {
    var out = h('div'), g = h('div', 'lab-pt'); out.textContent = 'Tap an element.';
    E.forEach(function (s) {
      var f = s.split('|'), Z = +f[2], sh = f[4].split(','), o = +sh[sh.length - 1], grp = Z === 1 ? 1 : Z === 2 ? 18 : o <= 2 && (Z < 5 || Z > 10 && Z < 13 || Z > 18) ? o : 10 + o, B = b(f[0], function () {
        out.textContent = ''; out.appendChild(h('h4', null, f[1] + ': period ' + sh.length + ', group ' + grp)); out.appendChild(why(sh.length + ' electron shells → period ' + sh.length + '. ' + o + ' outer electrons' + (grp === 18 ? ' (a full shell, so it is a noble gas and unreactive).' : '. Elements in the same group have the same number of outer electrons, so they react in similar ways.')));
      }); if (Z > 20) return; B.style.gridColumn = grp; B.style.gridRow = sh.length; g.appendChild(B);
    });
    return gz([g, out]);
  }
  TOP[0].t.push({ t: 'The periodic table', p: ['The periodic table arranges elements by atomic number. Rows are called periods, and the period number tells you how many electron shells an atom has. Columns are called groups, and elements in the same group behave in similar ways.', 'Group 1 metals (lithium, sodium, potassium) are soft and very reactive. Group 17 (fluorine, chlorine, bromine, iodine) are reactive non-metals called halogens. Group 18 (helium, neon, argon) are noble gases with full outer shells.'], e: 'The table shows the first four rows of the first 20 elements.', x: gzPT });
  TOP[1].t.push({ t: 'Solutions: solute and solvent', p: ['A solution forms when a solute dissolves in a solvent. In salt water the salt is the solute and the water is the solvent. The particles of the solute spread evenly between the solvent particles, so you cannot see them any more, but they are still there.', 'Solubility tells you how much solute dissolves in a certain amount of solvent. Heating usually helps solids dissolve faster and in larger amounts. When no more will dissolve, the solution is saturated.'], e: 'Dissolving is a physical change, so evaporation can bring the solute back.', x: gzSol });
  TOP[2].t.unshift({ t: 'Physical and chemical changes', p: ['In a physical change the substance stays the same and only its appearance or state changes, like ice melting or sugar dissolving. It is usually easy to reverse.', 'In a chemical change a new substance forms, like burning, rusting or cooking. Clues are bubbles, a colour change, heat or light, a smell or a solid forming. Chemical changes are usually hard to reverse.'], e: 'Energy is taken in or given out in every chemical change.', x: gzChange });
  TOP[2].t.push({ t: 'Balancing equations', p: ['A chemical equation is a short way to write a reaction. The substances on the left are the reactants, and the ones on the right are the products.', 'Atoms cannot disappear, so both sides need the same number of each atom. We balance an equation by putting numbers (coefficients) in front of formulas. Try it below.'], e: 'Never change the small subscripts: that would turn the substance into a different compound.', x: gzBal });
  TOP.push({ n: 'Lesson 7: Bonding', t: [{ t: 'Ions and ionic bonding', p: ['When atoms gain or lose electrons they become ions. Losing electrons makes a positive ion; gaining electrons makes a negative ion.', 'Opposite charges attract strongly. That attraction is called an ionic bond, and it holds compounds like sodium chloride together in a regular lattice. Ionic compounds have high melting points and conduct electricity when dissolved or melted.'], e: 'Covalent bonds are different: atoms share electrons instead of transferring them, like in water.', x: gzIon }] });

  function theory(grade) {
    var box = h('div', 'lab-theory'), nav = h('nav'), body = h('article'), first;
    function show(t, btn) { body.textContent = ''; body.appendChild(h('h3', null, t.t)); body.appendChild(h('p', 'lab-warn', SH)); t.p.forEach(function (p) { body.appendChild(h('p', null, p)); }); if (grade >= 7 && t.e) body.appendChild(h('p', 'lab-extra', 'Go deeper: ' + t.e)); body.appendChild(t.x()); [].forEach.call(nav.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === btn); }); }
    TOP.forEach(function (L) { nav.appendChild(h('h4', null, L.n)); L.t.forEach(function (t) { var x = b(t.t, function () { show(t, x); }); first = first || [t, x]; nav.appendChild(x); }); });
    box.appendChild(nav); box.appendChild(body); show(first[0], first[1]); return box;
  }

  /* ================= Workdesk: interactive equipment ================= */
  var CAP = { 'Beaker': 250, 'Test tube': 20, 'Conical flask': 250, 'Measuring cylinder': 100, 'Filter funnel': 100, 'Evaporating dish': 60, 'Separating funnel': 150 };
  var WATER = '#6fbdf0', OIL = '#f5c518';
  var INKS = {
    'Black ink': { col: '#222', dyes: [['yellow', '#f2c230', 0.78], ['red', '#d6322c', 0.56], ['blue', '#1f58d6', 0.33]] },
    'Green ink': { col: '#1f9a4a', dyes: [['yellow', '#f2c230', 0.78], ['blue', '#1f58d6', 0.33]] },
    'Orange ink': { col: '#ef8a1c', dyes: [['yellow', '#f2c230', 0.78], ['red', '#d6322c', 0.56]] }
  };
  function total(c) { return c.L.reduce(function (a, l) { return a + l.amt; }, 0); }
  function addLayer(c, l) {
    var ex = c.L.filter(function (x) { return x.name === l.name; })[0];
    if (ex) { ex.amt += l.amt; if (l.solute) { ex.solute = ex.solute || { name: l.solute.name, amt: 0 }; ex.solute.amt += l.solute.amt; } return; }
    if (l.kind === 'solid') c.L.unshift(l);
    else if (l.name === 'Oil') c.L.push(l);
    else { var oi = -1; c.L.forEach(function (x, i) { if (x.name === 'Oil' && oi < 0) oi = i; }); if (oi < 0) c.L.push(l); else c.L.splice(oi, 0, l); }
  }
  function layersOf(it, cap) {
    if (it.n === 'Oil and water') return [{ name: 'Water', col: WATER, amt: cap * 0.24, kind: 'liquid' }, { name: 'Oil', col: OIL, amt: cap * 0.18, kind: 'liquid' }];
    if (it.n === 'Sand and water') return [{ name: 'Sand', col: '#c9a36a', amt: cap * 0.06, kind: 'solid' }, { name: 'Water', col: WATER, amt: cap * 0.24, kind: 'liquid' }];
    if (it.n === 'Salt water') return [{ name: 'Salt water', col: '#8fd0f5', amt: cap * 0.24, kind: 'liquid', solute: { name: 'Salt', amt: cap * 0.03 } }];
    var k = kindOf(it);
    if (k === 'gas') return [];
    if (it.n === 'Water') return [{ name: 'Water', col: WATER, amt: cap * 0.24, kind: 'liquid' }];
    if (k === 'liquid') return [{ name: it.n, col: it.c, amt: cap * 0.22, kind: 'liquid' }];
    return [{ name: it.n, col: it.c, amt: cap * 0.06, kind: 'solid' }];
  }
  function paintC(c, svg) { if (svg) setLayers(svg, c.L.map(function (l) { return { col: l.col, f: Math.min(1, Math.max(l.kind === 'solid' ? 0.07 : 0.02, l.amt / c.cap)), kind: l.kind }; })); }
  var SLOTS = {
    top: { t: 'Clamp (upper)', allow: ['Separating funnel', 'Filter funnel'] },
    bottom: { t: 'Underneath', allow: ['Beaker', 'Conical flask', 'Evaporating dish', 'Test tube', 'Measuring cylinder'] },
    heat: { t: 'Over the burner', allow: ['Beaker', 'Conical flask', 'Evaporating dish', 'Test tube'] },
    chroma: { t: 'Chromatography', allow: ['Chromatography paper'] }
  };
  var INTRO = {
    'Separating funnel': 'A separating funnel separates two liquids that do not mix. Add "Oil and water", put a beaker underneath, then tap the orange tap.',
    'Filter funnel': 'A filter funnel holds filter paper. Add "Sand and water" and put a beaker underneath to catch the filtrate.',
    'Chromatography paper': 'Press "Chromatography Instructions" to see the steps, then tap the paper to put two ink dots on the pencil line.'
  };

  function workdesk(env) {
    var el = h('section', 'wd'), say = h('div', 'wd-say'), st = { top: null, bottom: null, heat: null, chroma: null }, cells = {}, lit = false, last = performance.now();
    el.appendChild(h('h3', null, 'Workdesk'));
    el.appendChild(h('p', 'hint', 'Tap an empty slot to choose equipment, or drag it from the shelf. Try: separating funnel in the upper clamp, a beaker underneath, then tap the funnel’s orange tap.'));
    var row = h('div', 'wd-row');
    function say_(t) { say.textContent = t; }
    function gearByName(n) { var ks = Object.keys(GEAR); return { n: n, i: ks.indexOf(n), gear: true }; }
    function cell(n) { var c = h('div', 'wd-slot'); c.setAttribute('data-drop', 'slot'); c.setAttribute('data-slot', n); cells[n] = c; renderSlot(n); return c; }
    var stand = h('div', 'wd-card wd-stand'); stand.appendChild(h('h4', null, 'Retort stand')); stand.appendChild(cell('top')); stand.appendChild(cell('bottom'));
    var heat = h('div', 'wd-card wd-heat'); heat.appendChild(h('h4', null, 'Heating'));
    heat.appendChild(cell('heat'));
    var fl = h('i', 'flame'); fl.innerHTML = flameHTML(); heat.appendChild(fl);
    var bu = h('i', 'burner'); bu.innerHTML = iconSVG(4); heat.appendChild(bu);
    var lightB = b('Light burner', function () { toggleLit(); }), tempEl = h('small', 'wd-temp', '');
    heat.appendChild(lightB); heat.appendChild(tempEl);
    var chroma = h('div', 'wd-card wd-chroma'); chroma.appendChild(h('h4', null, 'Chromatography')); chroma.appendChild(cell('chroma'));
    row.appendChild(stand); row.appendChild(heat); row.appendChild(chroma);
    el.appendChild(row); el.appendChild(say);
    say.setAttribute('aria-live', 'polite');

    function toggleLit() {
      var s = st.heat;
      if (!lit && s && s.L.some(function (l) { return /Ethanol/.test(l.name); })) { say_('Ethanol vapour is flammable and would catch fire! Never heat ethanol over a flame. Use the water bath instead.'); return; }
      lit = !lit; heat.classList.toggle('on', lit); lightB.textContent = lit ? 'Turn off burner' : 'Light burner';
      if (lit) say_(s ? 'The burner is lit. Watch the temperature: water boils at 100 °C.' : 'The burner is lit. Put a beaker, flask or evaporating dish over it (the “Over the burner” slot).');
    }
    function renderSlot(n) {
      var c = cells[n], s = st[n]; c.textContent = ''; c.className = 'wd-slot' + (s ? '' : ' empty');
      if (!s) {
        var addB = b('＋ ' + SLOTS[n].t, function () { menu.hidden = !menu.hidden; }, 'ghost'), menu = h('div', 'wd-menu'); menu.hidden = true;
        SLOTS[n].allow.forEach(function (name) { menu.appendChild(b(name, function () { place(gearByName(name), n); }, 'ghost')); });
        c.appendChild(addB); c.appendChild(menu); c.appendChild(h('small', null, 'Empty slot'));
        return;
      }
      if (s.chroma) return chromaView(n);
      var head = h('div', 'wd-head'); head.appendChild(h('strong', null, s.g.n));
      var rm = b('✕', function () { remove(n); }, 'ghost'); rm.setAttribute('aria-label', 'Remove ' + s.g.n); head.appendChild(rm);
      var wrap = h('div', 'wd-eq'); wrap.innerHTML = iconSVG(s.g.i); s.svg = wrap.firstChild; s.wrap = wrap;
      if (n === 'top') { s.stream = h('u', 'wd-stream'); wrap.appendChild(s.stream); }
      if (s.g.n === 'Separating funnel') {
        var tap = h('button', 'wd-tap'); tap.type = 'button'; tap.title = 'Tap (notch): open or close'; tap.setAttribute('aria-label', 'Tap: open or close');
        tap.addEventListener('click', function (e) { e.stopPropagation(); toggleTap(n); }); wrap.appendChild(tap); s.tapBtn = tap;
      }
      if (n === 'heat') { wrap.appendChild(h('u', 'wd-bub')); }
      c.appendChild(head); c.appendChild(wrap);
      var r = h('div', 'wd-btns'); r.appendChild(b('Add selected chemical', function () { add(n); })); r.appendChild(b('Empty it', function () { s.L = []; s.items = []; s.temp = 25; paintC(s, s.svg); }));
      c.appendChild(r); s.note = h('small'); c.appendChild(s.note); paintC(s, s.svg);
    }
    function remove(n) { st[n] = null; renderSlot(n); if (n === 'heat' && lit) { toggleLit(); } }
    function place(g, n) {
      if (SLOTS[n].allow.indexOf(g.n) < 0) { say_('That does not go there. “' + SLOTS[n].t + '” takes: ' + SLOTS[n].allow.join(', ') + '.'); return false; }
      if (st[n]) { say_('That slot is in use. Remove the equipment first with the ✕ button.'); return false; }
      st[n] = n === 'chroma' ? { g: g, chroma: newChroma() } : { g: g, cap: CAP[g.n] || 100, L: [], items: [], tap: false, temp: 25 };
      renderSlot(n); say_(INTRO[g.n] || (g.n + ' is on the workdesk. Tap it, or use “Add selected chemical”.')); return true;
    }
    function autoPlace(g) {
      if (g.n === 'Chromatography paper') return place(g, 'chroma');
      if (g.n === 'Separating funnel' || g.n === 'Filter funnel') { if (!st.top) return place(g, 'top'); say_('The upper clamp is full. Remove what is there first.'); return true; }
      if (st.top && !st.bottom && SLOTS.bottom.allow.indexOf(g.n) > -1) return place(g, 'bottom');
      return false;
    }
    var FREE = /^(No |Not |Nothing|They repel|More complex|Too |Dissolves|Mixes|Does not)/;
    function add(n, it) {
      var s = st[n]; it = it || env.cur();
      if (!s || s.chroma) return;
      if (!it) { say_('Tap a chemical on the shelf first.'); return; }
      if (it.q) { say_('Ions only work in the mixing beaker.'); return; }
      var ls = layersOf(it, s.cap);
      if (!ls.length) { say_('A gas would just escape from an open container.'); return; }
      var add_ = ls.reduce(function (a, l) { return a + l.amt; }, 0);
      if (total(s) + add_ > s.cap * 1.001) { say_('It is full.'); return; }
      var prev = s.items[s.items.length - 1]; s.items.push(it);
      var plain = s.g.n !== 'Separating funnel' && s.g.n !== 'Filter funnel', done = false;
      if (plain && prev) {
        var rr = react(prev, it, s.temp || 25);
        if (rr && rr[2] && !FREE.test(rr[0])) {
          var liq = 0; s.L = s.L.filter(function (l) { if (l.kind === 'liquid') { liq += l.amt; return false; } return true; });
          liq += ls.filter(function (l) { return l.kind === 'liquid'; }).reduce(function (a, l) { return a + l.amt; }, 0);
          addLayer(s, { name: rr[0], col: rr[2], amt: Math.max(liq, s.cap * 0.1), kind: 'liquid' });
          say_(rr[0] + '. ' + rr[1]); done = true;
        } else if (rr && rr[0] !== 'Not in this lab yet') say_(rr[0] + '. ' + rr[1]);
      }
      if (!done) ls.forEach(function (l) { addLayer(s, JSON.parse(JSON.stringify(l))); });
      paintC(s, s.svg);
      if (s.g.n === 'Separating funnel' && it.n === 'Oil and water') say_('Oil and water do not mix. Oil is less dense than water, so it floats as a yellow layer on top of the blue water. Put a beaker underneath and open the tap to run the water off.');
      if (s.g.n === 'Filter funnel') { s.filtering = true; say_('The liquid soaks through the filter paper. The solid is too big to pass through and stays behind.'); }
    }
    /* separating funnel */
    function toggleTap(n) {
      var s = st[n]; if (!s) return;
      if (s.tap) return closeTap(n);
      if (!st.bottom) { say_('Put a beaker under the funnel first, otherwise the liquid would spill on the desk.'); return; }
      if (!s.L.length) { say_('The funnel is empty. Add “Oil and water” first.'); return; }
      s.tap = true; s.warned = false; s.nearSaid = false; s.lastWater = false; s.tapBtn.classList.add('open'); say_('Tap open. The denser liquid sits at the bottom, so it leaves first. Close the tap when the boundary reaches the tap.');
    }
    function closeTap(n) {
      var s = st[n]; if (!s) return; s.tap = false; s.tapBtn.classList.remove('open'); if (s.stream) s.stream.style.opacity = 0;
      var v = st.bottom; if (!v) return;
      var vO = v.L.some(function (x) { return x.name === 'Oil'; }), vW = v.L.some(function (x) { return x.name === 'Water'; }), fO = s.L.some(function (x) { return x.name === 'Oil'; }), fW = s.L.some(function (x) { return x.name === 'Water'; });
      var oilIn = 0; v.L.forEach(function (x) { if (x.name === 'Oil') oilIn += x.amt; });
      if (vW && fO && !fW && oilIn < s.cap * 0.012) say_('Well done! The water is in the beaker and the oil is still in the funnel. This works because oil and water are immiscible (they do not mix) and water is denser, so it settles at the bottom and can be run off first.');
      else if (vO && vW && oilIn >= s.cap * 0.012) say_('The oil and water have mixed again in the beaker. Next time close the tap as soon as the blue layer is gone.');
      else if (vW && !vO && fW) say_('Some water is still in the funnel. Open the tap again to run the rest off.');
    }
    function drainStep(n) {
      var s = st[n]; if (!s || !s.tap) return;
      var v = st.bottom; if (!v) { closeTap(n); return; }
      var l = s.L[0]; if (!l) { closeTap(n); say_('The funnel is empty.'); return; }
      var rate = s.cap * 0.005, nxt = s.L[1], zone = s.cap * 0.05;
      /* slow right at the boundary so it is easy to close in time */
      if (nxt && l.amt < zone) { rate *= Math.max(0.07, l.amt / zone); if (!s.nearSaid) { s.nearSaid = true; say_('Almost there! The flow is slowing down. Close the tap when the blue water is gone.'); } }
      else if (l.name === 'Oil' && s.lastWater && l.amt > s.lastOil - s.cap * 0.03) rate *= 0.07;
      if (!nxt && l.name === 'Water') s.lastWater = false;
      var amt = Math.min(l.amt, rate);
      if (total(v) + amt > v.cap) { closeTap(n); say_('The beaker is full.'); return; }
      if (nxt && l.name === 'Water' && l.amt - amt <= 0.0001) { s.lastWater = true; s.lastOil = nxt.amt; }
      var outL = { name: l.name, col: l.col, amt: amt, kind: l.kind };
      if (l.solute) { var sv = l.solute.amt * (amt / l.amt); l.solute.amt -= sv; outL.solute = { name: l.solute.name, amt: sv }; }
      l.amt -= amt; addLayer(v, outL); s.stream.style.background = l.col; s.stream.style.opacity = 1;
      if (l.amt <= 0.0001) s.L.shift();
      if (l.name === 'Oil' && !s.warned) { s.warned = true; say_('Oil is now running into the beaker too! Close the tap as soon as the blue layer is gone.'); }
      paintC(s, s.svg); paintC(v, v.svg);
    }
    /* filter funnel */
    function filterStep(n) {
      var s = st[n]; if (!s || s.g.n !== 'Filter funnel' || !s.filtering) return;
      var l = s.L.filter(function (x) { return x.kind === 'liquid'; })[0];
      if (!l) {
        s.filtering = false; s.stream.style.opacity = 0;
        var sand = s.L.some(function (x) { return x.name === 'Sand'; }), salt = s.items.some(function (i) { return i.n === 'Salt water'; });
        if (sand) say_('Filtration finished. The sand (the residue) is left in the filter paper and clear water (the filtrate) is in the beaker. The sand particles are too big to pass through the tiny holes in the paper.');
        else if (salt) say_('The salt water passed straight through! Dissolved salt particles are tiny, so a filter cannot separate them. To get the salt back you need evaporation (use the burner and an evaporating dish).');
        return;
      }
      var v = st.bottom; if (!v) { s.stream.style.opacity = 0; if (!s.nov) { s.nov = true; say_('Put a beaker under the funnel to catch the filtrate.'); } return; }
      s.nov = false;
      var amt = Math.min(l.amt, s.cap * 0.0022);
      if (total(v) + amt > v.cap) { s.filtering = false; say_('The beaker is full.'); return; }
      var o = { name: l.name, col: l.col, amt: amt, kind: 'liquid' };
      if (l.solute) { var sv = l.solute.amt * (amt / l.amt); l.solute.amt -= sv; o.solute = { name: l.solute.name, amt: sv }; }
      l.amt -= amt; addLayer(v, o); if (l.amt <= 0.0001) s.L.splice(s.L.indexOf(l), 1);
      s.stream.style.background = l.col; s.stream.style.opacity = 0.85; paintC(s, s.svg); paintC(v, v.svg);
    }
    /* heating */
    function heatStep() {
      var s = st.heat; if (!s || s.chroma) { tempEl.textContent = ''; return; }
      var liq = s.L.filter(function (x) { return x.kind === 'liquid'; });
      if (lit) s.temp = Math.min(liq.length ? 100 : 300, s.temp + 1.4); else s.temp = Math.max(25, s.temp - 0.8);
      tempEl.textContent = Math.round(s.temp) + ' °C';
      var boil = lit && liq.length && s.temp >= 99; s.wrap.classList.toggle('boil', !!boil);
      if (!boil) return;
      var rate = s.cap * 0.0028 / liq.length;
      liq.forEach(function (l) {
        var amt = Math.min(l.amt, rate);
        if (l.solute) { var sv = l.solute.amt * (amt / l.amt); l.solute.amt -= sv; addLayer(s, { name: l.solute.name + ' crystals', col: '#f4f4f4', amt: sv, kind: 'solid' }); }
        l.amt -= amt;
      });
      s.L = s.L.filter(function (l) { return !(l.kind === 'liquid' && l.amt <= 0.0001); });
      paintC(s, s.svg);
      if (!s.L.some(function (l) { return l.kind === 'liquid'; }) && !s.done) {
        s.done = true;
        say_(s.L.some(function (l) { return /crystals/.test(l.name); }) ? 'All the water has evaporated and the salt crystals are left behind. Evaporation separates a dissolved solid from its solvent: the water turned to steam, but the salt cannot evaporate.' : 'The liquid has boiled away.');
      } else if (!s.said) { s.said = true; say_('The water is boiling at 100 °C. Bubbles of water vapour rise from the liquid and escape as steam.'); }
    }
    /* chromatography */
    var PW = 80, PX = 60, PH = 230, PL = 176, WS = 204, CW = 200, CH = 316;
    function newChroma() { return { dots: [], water: false, lift: -70, p: 0, run: false, done: false, speed: 1, inks: ['Black ink', 'Green ink'] }; }
    function instr() {
      var m = SS.modal ? SS.modal('Chromatography instructions') : null; if (!m) return;
      var ol = h('ol');
      ['Draw a pencil line about 2 cm from the bottom of the paper. Use pencil, because pencil does not dissolve (pen ink would run).',
        'Tap the paper twice on the line to place two ink dots. Choose which ink each dot is.',
        'Pour a little water into the beaker. The water level must stay BELOW the pencil line, or the ink would dissolve into the beaker.',
        'Lower the paper into the beaker (drag it down or press “Lower the paper”) so only the bottom edge touches the water.',
        'Watch. Water climbs the paper (capillary action), dissolves the dyes and carries them up. Dyes that dissolve well and cling less to the paper travel further.',
        'Before the water reaches the top, mark the solvent front. Measure how far each dye moved and work out Rf = distance moved by dye ÷ distance moved by water.'
      ].forEach(function (t) { ol.appendChild(h('li', null, t)); });
      m.body.appendChild(ol); m.body.appendChild(h('p', 'lab-warn', SAFE)); m.body.appendChild(b('Got it', m.close, ''));
    }
    function chromaView(n) {
      var s = st[n], ch = s.chroma, c = cells[n];
      var head = h('div', 'wd-head'); head.appendChild(h('strong', null, 'Chromatography paper')); var rm = b('✕', function () { remove(n); }, 'ghost'); rm.setAttribute('aria-label', 'Remove paper'); head.appendChild(rm); c.appendChild(head);
      c.appendChild(b('Chromatography Instructions', instr, ''));
      var cv = h('canvas', 'wd-paper'); cv.width = CW; cv.height = CH; cv.setAttribute('aria-label', 'Chromatography paper and beaker. Tap the pencil line to place ink dots.'); c.appendChild(cv);
      var inkRow = h('div', 'wd-inks'); c.appendChild(inkRow);
      var btns = h('div', 'wd-btns'); c.appendChild(btns);
      var info = h('div', 'wd-chinfo'); c.appendChild(info);
      var ctx = cv.getContext('2d');
      function py() { return 70 + ch.lift; }
      function front() { return WS - ch.p * (WS - 12); }
      function draw() {
        ctx.clearRect(0, 0, CW, CH);
        ctx.strokeStyle = '#4f7aa8'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(235,246,255,.6)';
        ctx.beginPath(); ctx.moveTo(22, 150); ctx.lineTo(22, 296); ctx.quadraticCurveTo(22, 308, 34, 308); ctx.lineTo(166, 308); ctx.quadraticCurveTo(178, 308, 178, 296); ctx.lineTo(178, 150); ctx.fill();
        if (ch.water) { ctx.fillStyle = 'rgba(111,189,240,.85)'; ctx.beginPath(); ctx.moveTo(23, 274); ctx.lineTo(177, 274); ctx.lineTo(177, 296); ctx.quadraticCurveTo(177, 307, 166, 307); ctx.lineTo(34, 307); ctx.quadraticCurveTo(23, 307, 23, 296); ctx.fill(); }
        var T = py();
        ctx.fillStyle = '#fffdf2'; ctx.strokeStyle = '#c9bf9c'; ctx.lineWidth = 2; ctx.fillRect(PX, T, PW, PH); ctx.strokeRect(PX, T, PW, PH);
        if (ch.p > 0) { var fy = T + front(); var g = ctx.createLinearGradient(0, fy, 0, T + PH); g.addColorStop(0, 'rgba(120,190,240,.15)'); g.addColorStop(1, 'rgba(120,190,240,.45)'); ctx.fillStyle = g; ctx.fillRect(PX + 1, fy, PW - 2, T + PH - fy - 1); ctx.strokeStyle = '#3a8fd0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PX, fy); ctx.lineTo(PX + PW, fy); ctx.stroke(); ctx.fillStyle = '#2b6aa5'; ctx.font = '10px sans-serif'; ctx.fillText('solvent front', PX + PW + 4, fy + 3); }
        ctx.strokeStyle = '#666'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(PX, T + PL); ctx.lineTo(PX + PW, T + PL); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#666'; ctx.font = '10px sans-serif'; ctx.fillText('pencil line', 2, T + PL + 3);
        var dist = ch.p > 0 ? Math.max(0, PL - front()) : 0;
        ch.dots.forEach(function (d, i) {
          var ink = INKS[ch.inks[i]];
          if (dist <= 0) { ctx.fillStyle = ink.col; ctx.beginPath(); ctx.arc(d, T + PL, 6, 0, 6.3); ctx.fill(); return; }
          ink.dyes.slice().sort(function (a, z) { return z[2] - a[2]; }).forEach(function (dy) {
            var y = T + PL - dy[2] * dist, grad = ctx.createLinearGradient(0, T + PL, 0, y);
            ctx.globalAlpha = 0.38; ctx.strokeStyle = dy[1]; ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(d, T + PL); ctx.lineTo(d, y); ctx.stroke(); ctx.globalAlpha = 0.75; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(d, T + PL); ctx.lineTo(d, y); ctx.stroke(); ctx.lineCap = 'butt';
            ctx.globalAlpha = 0.95; ctx.fillStyle = dy[1]; ctx.beginPath(); ctx.ellipse(d, y, 6.5, 6.5 + Math.min(4, dist / 40), 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
          });
        });
        ctx.strokeStyle = '#4f7aa8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(22, 150); ctx.lineTo(22, 296); ctx.moveTo(178, 150); ctx.lineTo(178, 296); ctx.stroke();
      }
      ch.draw = draw;
      function inks() {
        inkRow.textContent = '';
        ch.dots.forEach(function (d, i) {
          var sel = h('select'); sel.setAttribute('aria-label', 'Ink for dot ' + (i + 1));
          Object.keys(INKS).forEach(function (k) { var o = h('option', null, k); o.value = k; if (ch.inks[i] === k) o.selected = true; sel.appendChild(o); });
          sel.disabled = ch.run || ch.done; sel.onchange = function () { ch.inks[i] = sel.value; draw(); };
          var lb = h('label', null, 'Dot ' + (i + 1) + ': '); lb.appendChild(sel); inkRow.appendChild(lb);
        });
      }
      function res() {
        info.textContent = '';
        if (!ch.done) return;
        var t = h('table', 'wd-rf'); t.innerHTML = '<tr><th>Dot</th><th>Dye</th><th>Rf</th></tr>';
        ch.dots.forEach(function (d, i) { INKS[ch.inks[i]].dyes.forEach(function (dy) { var r = t.insertRow(); r.innerHTML = '<td>' + (i + 1) + ': ' + ch.inks[i] + '</td><td><span class="swatch" style="background:' + dy[1] + '"></span> ' + dy[0] + '</td><td>' + dy[2].toFixed(2) + '</td>'; }); });
        info.appendChild(t);
      }
      function btnsRender() {
        btns.textContent = '';
        btns.appendChild(b('Pour water into the beaker', function () { if (ch.run) return; ch.water = true; draw(); say_('Water poured. The level is below the pencil line, so the ink will not dissolve into the beaker. Now lower the paper.'); btnsRender(); }, ch.water ? 'ghost' : ''));
        btns.appendChild(b('Lower the paper', function () { lower(); }, 'ghost'));
        btns.appendChild(b('Speed ×' + (ch.speed === 1 ? '4' : '1'), function () { ch.speed = ch.speed === 1 ? 4 : 1; btnsRender(); }, 'ghost'));
        btns.appendChild(b('Start again', function () { ch.dots = []; ch.water = false; ch.lift = -70; ch.p = 0; ch.run = false; ch.done = false; inks(); res(); draw(); btnsRender(); say_('Ready again. Tap the paper twice on the pencil line.'); }, 'ghost danger'));
      }
      function ready() {
        if (ch.dots.length < 2) { say_('First tap the paper twice on the pencil line to place two ink dots.'); return false; }
        if (!ch.water) { say_('Pour some water into the beaker first.'); return false; }
        return true;
      }
      function lower() {
        if (ch.run || ch.done || !ready()) return;
        (function anim() { ch.lift = Math.min(0, ch.lift + 3); draw(); if (ch.lift < 0) requestAnimationFrame(anim); else go(); })();
      }
      function go() { ch.run = true; ch.t0 = performance.now(); ch.last = ch.t0; inks(); say_('The paper is in the water. Water climbs the paper by capillary action. The pencil line is above the water so the ink stays put.'); }
      s.chromaStep = function (now) {
        if (!ch.run) return; var dt = now - ch.last; ch.last = now;
        ch.p = Math.min(1, ch.p + dt * ch.speed / 26000); draw();
        var fr = PL - front();
        if (fr > 0 && !ch.said1) { ch.said1 = true; say_('The water reaches the ink dots and dissolves the dyes. Each dot is a mixture of dyes.'); }
        if (fr > 40 && !ch.said2) { ch.said2 = true; say_('The dyes are separating! Dyes that dissolve better in water and stick less to the paper travel further, so each dye moves at its own speed.'); }
        if (ch.p >= 1) { ch.run = false; ch.done = true; inks(); res(); say_('The water reached the top. In a real experiment you would take the paper out before this and mark the solvent front. Rf = distance moved by the dye ÷ distance moved by the solvent. Notice the yellow dye is at the same height for both inks, so both inks contain the same yellow dye. Black ink is a mixture of three dyes.'); }
      };
      cv.addEventListener('pointerdown', function (e) {
        var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * CW / r.width, y = (e.clientY - r.top) * CH / r.height;
        if (ch.run || ch.done) return;
        if (x > PX && x < PX + PW && y > py() && y < py() + PH) {
          if (ch.dots.length < 2 && Math.abs(y - (py() + PL)) < 34) {
            if (ch.dots.some(function (d) { return Math.abs(d - x) < 22; })) { say_('Place the dots further apart so they do not touch.'); return; }
            ch.dots.push(Math.max(PX + 10, Math.min(PX + PW - 10, x))); inks(); draw();
            say_(ch.dots.length === 1 ? 'Dot 1 placed on the pencil line. Tap again for dot 2.' : 'Two dots placed. You can change which ink each dot is, then pour water and lower the paper.');
            return;
          }
          if (ch.dots.length >= 2) { var sy = e.clientY, sl = ch.lift; cv.setPointerCapture(e.pointerId); cv.onpointermove = function (m) { ch.lift = Math.max(-70, Math.min(0, sl + (m.clientY - sy) * CH / r.height)); draw(); }; cv.onpointerup = function () { cv.onpointermove = null; cv.onpointerup = null; if (ch.lift > -4 && !ch.run) { if (ready()) { ch.lift = 0; draw(); go(); } else { ch.lift = -70; draw(); } } }; return; }
          say_('Tap on the dashed pencil line to place an ink dot.');
        }
      });
      inks(); res(); btnsRender(); draw();
    }
    var master = setInterval(function () {
      if (!el.isConnected) { clearInterval(master); return; }
      var now = performance.now(); last = now;
      drainStep('top'); filterStep('top'); heatStep();
      Object.keys(st).forEach(function (k) { if (st[k] && st[k].chromaStep) st[k].chromaStep(now); });
    }, 50);
    return { el: el, place: place, autoPlace: autoPlace, addTo: function (n, it) { if (st[n] && !st[n].chroma) add(n, it); else if (!st[n]) say_('That slot is empty. Tap it to choose equipment.'); } };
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
      var BUR = '<i class="burner">' + iconSVG(4) + '</i>';
      bench.innerHTML = '<div><i class="flame">' + flameHTML() + '</i>' + BUR + 'Bunsen burner</div><div><i class="sample">' + iconSVG(0) + '</i><span>Empty desk</span></div><div><i class="flame">' + flameHTML() + '</i>' + BUR + 'Bunsen burner</div><div><i class="sink">' + iconSVG(15) + '<u class="stream"></u></i>Sink</div><div><i class="bath">' + iconSVG(14) + '<u class="steam"></u></i>Water bath</div>';
      var sampleSvg = bench.querySelector('.sample svg'); setLiq(bench.querySelector('.bath svg'), '#7cc4f2', .72, 'liquid'); setLiq(bench.querySelector('.sink svg'), '#7cc4f2', .35, 'liquid');
      function setSample(it, col) { if (!it) setLiq(sampleSvg, null); else fillFor(sampleSvg, it, col); }
      var sample = bench.querySelector('.sample'), label = sample.nextSibling;
      var mix = mixer(sample);
      var wd = workdesk({ cur: function () { return cur; } });
      bench.children[1].appendChild(b('Empty beaker', function () {
        cur = null; setSample(null); label.textContent = 'Empty desk'; bench.className = 'lab-bench'; out.textContent = ''; acts.textContent = '';
        [].forEach.call(bench.querySelectorAll('.held'), function (x) { x.textContent = ''; });
        [].forEach.call(bench.children, function (c) { c.style.removeProperty('--fl'); });
      }));
      ['heat', 'desk', 'heat', 'water', 'bath'].forEach(function (z, i) { bench.children[i].setAttribute('data-drop', z); });
      var rigHost = h('div', 'lab-rigs'), rc = {}; function sync() { syncRigs(rigHost, [].map.call(tray.querySelectorAll('.lab-gear strong'), function (x) { return x.textContent; }), rc); }
      var tray = h('div', 'lab-tray'); tray.setAttribute('data-drop', 'desk');
      var hint = h('span', null, 'Your desk: drag equipment here, or tap it in the Equipment tab.'); tray.appendChild(hint);
      function icon(i) { var x = h('span'); x.innerHTML = iconSVG(i); var sv = x.firstChild; if (ART[i].fixed) setLiq(sv, ART[i].fixed[0], ART[i].fixed[1], 'liquid'); return sv; }
      function takeOut(g) {
        if (!rigHost.firstChild) sync();
        var card = h('div', 'lab-gear'); hint.hidden = true; card.appendChild(icon(g.i)); card.appendChild(h('strong', null, g.n)); card.appendChild(why(GEAR[g.n])); card.setAttribute('data-drop', 'gear');
        var note = h('small', null, 'Drop a chemical here');
        if (g.n === 'Bunsen burner') { var fl = h('i', 'flame'); fl.innerHTML = flameHTML(); card.insertBefore(fl, card.firstChild); burner(card); }
        if (g.n === 'Safety goggles') note.textContent = 'Goggles on. Good habit!';
        card.use = function (it) {
          if (it.gear) return;
          if (g.n === 'Bunsen burner') return heatOn(card, it);
          if (/^(Beaker|Conical flask|Test tube|Measuring cylinder)$/.test(g.n)) {
            var cs = card.contents = card.contents || [], prev = cs[cs.length - 1];
            cs.push(it); if (!it.q) pick(it);
            var svg = card.querySelector('.eq-svg'), msg = 'Contains: ' + cs.map(function (c) { return c.n; }).join(', ') + '.';
            if (prev) { var rr = react(prev, it, 25); msg = prev.n + ' + ' + it.n + ': ' + rr[0] + '. ' + rr[1] + ' ' + msg; setLiq(svg, rr[2] || it.c || '#9fd0f5', .55, 'liquid'); }
            else fillFor(svg, it);
            note.textContent = msg; card.held = it; return;
          }
          if (it.q) return mix.add(it);
          if (/Beaker|flask|Test tube/.test(g.n) && card.held && card.held !== it && it.el && card.held.el) { var r = react(card.held, it, 25); note.textContent = card.held.n + ' + ' + it.n + ': ' + r[0] + '. ' + r[1]; card.held = it; return; }
          card.held = it;
          var k = USE[g.n]; if (!ART[g.i].fixed) fillFor(card.querySelector('.eq-svg'), it);
          if (g.n === 'Thermometer') { note.textContent = it.n + ' at room temperature: 25 °C'; return; }
          note.textContent = 'Holding ' + it.n;
          if (!k) return pick(it);
          if ((k === 'evap' || k === 'distil') && !document.querySelector('.lab .on')) { note.textContent = 'Light a Bunsen burner first.'; return; }
          pick(it); if (it.a[k] || k === 'scope' && (it.el || MIC[it.n])) run(k); else note.textContent = 'This equipment does nothing to ' + it.n + ' in this lab.';
        };
        if (/^(Beaker|Conical flask|Test tube|Measuring cylinder)$/.test(g.n)) { note.textContent = 'Empty. Add chemicals one after another; they mix as you go.'; card.appendChild(b('Empty it', function () { card.contents = []; card.held = null; setLiq(card.querySelector('.eq-svg'), null); note.textContent = 'Empty. Add chemicals one after another; they mix as you go.'; })); }
        card.appendChild(note); card.appendChild(b('Use selected chemical', function () { if (cur) card.use(cur); else note.textContent = 'Tap a chemical first.'; }));
        card.appendChild(b('Put away', function () { card.remove(); sync(); hint.hidden = tray.children.length > 1; })); tray.appendChild(card); sync(); card.scrollIntoView({ block: 'nearest' });
      }
      burner(bench.children[0]); burner(bench.children[2]);
      function heatOn(cell, it) {
        if (!cell.classList.contains('on')) { out.textContent = 'Light this burner first.'; return; }
        pick(it); if (it.a.heat) { cell.hold(it); run('heat'); } else out.textContent = 'There is no heating result for ' + it.n + ' yet.';
      }
      function drop(it, z, t) {
        if (it.gear) { if (z === 'slot') { wd.place(it, t.getAttribute('data-slot')); return; } if (wd.autoPlace(it)) return; return takeOut(it); }
        if (z === 'slot') { wd.addTo(t.getAttribute('data-slot'), it); return; }
        if (z === 'heat' && !it.q) return heatOn(t, it);
        if (z === 'gear') return t.use(it);
        if (z === 'mix' || it.q) return mix.add(it);
        pick(it); if (z !== 'desk') { if (it.a[z]) run(z); else out.textContent = 'There is no test for ' + it.n + ' at that station yet.'; }
      }
      var active = {}, TOG = /^(heat|water|bath|acid|cuso4)$/;
      function buildActs(it) {
        var old = acts.querySelector('.abtns'); if (old) old.remove(); var ab = h('span', 'abtns'); acts.appendChild(ab);
        Object.keys(ACT).forEach(function (k) {
          var ok = it.a[k] || (k === 'ind' && it.p != null) || (k === 'scope' && (it.el || MIC[it.n])), on = active[it.n + '|' + k];
          if (ok) ab.appendChild(b(on ? (k === 'bath' ? 'Remove from water bath' : 'Undo: ' + ACT[k]) : ACT[k], function () { run(k); }));
        });
      }
      function pick(it) {
        active = {};
        cur = it; mix.watch(it); setSample(it); label.textContent = it.n; bench.className = 'lab-bench'; out.textContent = ''; acts.textContent = '';
        if (!it.q) acts.appendChild(b('Add to mixing beaker', function () { mix.add(it); }, ''));
        buildActs(it);
      }
      function run(k) {
        var it = cur, r = it.a[k], f = it.el; out.textContent = '';
        var aid = it.n + '|' + k;
        if (active[aid]) {
          delete active[aid]; bench.className = 'lab-bench'; var hl = root.querySelector('.on .held'); if (k === 'heat' && hl) hl.textContent = ''; setSample(it);
          out.appendChild(h('h3', null, k === 'bath' ? 'Removed: ' + it.n + ' taken out of the water bath' : 'Undone: back to room conditions'));
          out.appendChild(why('The change you saw was caused by the heat, water or acid. Take it away and the substance can cool down or stop reacting.')); buildActs(it); return;
        }
        if (k === 'heat') { var lit = root.querySelector('.on'); if (!lit) { out.textContent = 'Light a Bunsen burner first.'; return; } lit.hold(it); } bench.className = 'lab-bench';
        if (k === 'scope') {
          var box = h('div', 'lab-atom');
          if (f) {
            box.innerHTML = atom(f); r = [f[1] + ': ' + f[2] + ' protons, ' + (f[3] - f[2]) + ' neutrons, ' + f[2] + ' electrons', 'This is a simplified shell model (' + f[4] + '). Real electrons form fuzzy clouds, and no ordinary microscope can see inside an atom. Neutron number is for a common isotope.'];
          } else { var sc = scope(it); box.innerHTML = sc[0]; r = [sc[1], sc[2] + ' This is a model: real particles are far too small to see with any ordinary microscope.']; }
          out.appendChild(box);
        } else if (k === 'ind') {
          var p = it.p; r = [p < 3 ? 'Red: strong acid' : p < 7 ? 'Orange-yellow: weak acid' : p === 7 ? 'Green: neutral' : p < 11 ? 'Blue: weak base' : 'Purple: strong base', 'Universal indicator changes colour with pH (here about ' + p + ').'];
          setSample({ q: 1 }, p < 3 ? '#d7263d' : p < 7 ? '#f2a22c' : p === 7 ? '#3a9d4a' : p < 11 ? '#2f6fd6' : '#6b3fa0');
        } else {
          var blocked = f && k === 'heat' && f[6][0] === '!' || r[0] === 'Stopped: use the water bath' || it.warn && k === 'heat';
          if (!blocked) bench.className = 'lab-bench ' + k + (f && f[0] === 'Mg' && k === 'heat' ? ' white' : '');
        }
        out.appendChild(h('h3', null, r[0].replace('!', ''))); out.appendChild(why(r[1])); out.appendChild(h('small', null, SAFE));
        if (/ (heat|water|bath|acid|cuso4)\b/.test(bench.className)) active[aid] = 1; buildActs(it);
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
        group(g, ITEMS.filter(function (i) { return i.g === g; }).map(function (i) { var x = b(i.n, function () { pick(i); }), sw = h('span', 'swatch'); sw.style.background = kindOf(i) === 'gas' ? 'transparent' : i.c; sw.style.borderColor = i.c; x.insertBefore(sw, x.firstChild); return drag(x, i, drop); }));
      });
      group('Ions', IONS.map(function (i) { return drag(b(i.n, function () { mix.add(i); }), i, drop); }));
      group('Equipment', Object.keys(GEAR).map(function (n, i) { var g = { n: n, i: i, gear: true }, x = b(n, function () { if (!wd.autoPlace(g)) takeOut(g); }); x.insertBefore(icon(i), x.firstChild); return drag(x, g, drop); }));
      nav.firstChild.click();
      var work = h('div', 'lab-work'), stage = h('div');
      [bench, wd.el, tray, rigHost, acts, out, mix.el].forEach(function (n) { stage.appendChild(n); }); work.appendChild(stage); work.appendChild(shelf);
      stage.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-drop]'); if (!t || !cur || ev.target.closest('button, details, input')) return;
        var z = t.getAttribute('data-drop'); if (z !== 'desk') drop(cur, z, t);
      });
      [h('p', null, 'Tap a chemical, then tap a burner, sink, water bath, mixing beaker or desk equipment. Or drag it there.'), work].forEach(function (n) { main.appendChild(n); });
      grid.appendChild(side); grid.appendChild(main);
      var th = theory(grade), nv = h('div', 'lab-modes'), mb = [['🧪 The Workbench (practical)', grid, th], ['📖 The Study Hall (theory)', th, grid]].map(function (m) {
        return b(m[0], function () { m[1].hidden = false; m[2].hidden = true; mb.forEach(function (x) { x.setAttribute('aria-pressed', x === this); }, this); }, 'ghost');
      });
      mb.forEach(function (x) { nv.appendChild(x); }); mb[0].setAttribute('aria-pressed', true); th.hidden = true; root.appendChild(nv); root.appendChild(grid); root.appendChild(th); tasks();
    }
    start();
  } };
})();

/* Home page button: opens Courses, then the Labs tab. */
(function () {
  var b = document.getElementById('labsCta'); if (!b) return;
  b.addEventListener('click', function () {
    window.SS.showView('courses'); var n = 0, iv = setInterval(function () { var t = document.querySelector('[data-t="labs"]'); if (t) { t.click(); clearInterval(iv); } else if (++n > 40) clearInterval(iv); }, 100);
  });
})();
