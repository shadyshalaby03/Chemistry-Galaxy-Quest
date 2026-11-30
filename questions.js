/*
 * CHEMISTRY GALAXY QUEST - Question pool (written from the Year 7 / Stage 7 chemistry notes)
 * Created by Shady Shalaby  |  © 2026 Shady Shalaby – All Rights Reserved.
 *
 * HOW IT WORKS
 *   This file holds a big POOL of questions (30 per world, 180 in total).
 *   Every new adventure the game draws 5 questions per world (30 in all) at random.
 *   Questions already used in earlier adventures are skipped, so nothing repeats until a world's
 *   pool is used up (30 questions = 6 adventures per world); then that world's pool starts again.
 *   Each adventure uses a mix of types: always multiple choice + true/false + story problem.
 *
 * TEACHERS: EDIT THIS FILE with any text editor. Each question is ONE line using one of three helpers:
 *
 *   M(world, "question", "CORRECT answer", ["wrong 1", "wrong 2", "wrong 3"], "explanation")   multiple choice
 *   S(world, "story question", "CORRECT answer", ["wrong 1", "wrong 2", "wrong 3"], "explanation")  story problem
 *   T(world, "statement", true or false, "explanation")                                      true / false
 *
 *   world        1-6 (see WORLD_TOPICS below)
 *   CORRECT      write the right answer FIRST - the game mixes the answer order for you
 *   You can add, delete or change any question. Keep at least 12 questions per world (5 are used each time)
 *   and keep at least 2 multiple choice, 1 true/false and 1 story question in every world.
 *   Questions are remembered by their wording, so rewording a question makes it "new" again.
 */
window.QUIZ_SETTINGS = {
  secondsPerQuestion: 45,   // every question has its own countdown timer
  shuffleOptions: true      // shuffle the answer order for mcq/story questions (true/false stays fixed)
};

window.WORLD_TOPICS = [
  "Atoms, the periodic table & symbols",
  "States of matter & changes",
  "Elements, compounds, mixtures & alloys",
  "Separation, solutions & lab equipment",
  "Reactions, energy & reactivity",
  "Acids, pH, lab safety & Earth"
];

window.QUESTION_POOL = [];
(function () {
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  function add(world, type, q, options, answer, explanation) {
    window.QUESTION_POOL.push({ world: world, type: type, q: q, options: options, answer: answer, explanation: explanation, key: world + '-' + hash(q) });
  }
  function choice(type) {
    return function (world, q, correct, wrong, explanation) {
      const opts = wrong.slice(), pos = parseInt(hash(q + correct), 36) % (wrong.length + 1);   // put the right answer at a varied place
      opts.splice(pos, 0, correct); add(world, type, q, opts, pos, explanation);
    };
  }
  const M = choice('mcq'), S = choice('story');
  const T = (world, q, isTrue, explanation) => add(world, 'tf', q, ['True', 'False'], isTrue ? 0 : 1, explanation);

  /* ===================== WORLD 1 - ATOM GALAXY: atoms, the periodic table, symbols ===================== */
  M(1, "Which particle has a positive charge and is found in the nucleus of an atom?", "Proton", ["Electron", "Neutron", "Photon"], "Protons are positively charged and sit in the nucleus. Electrons are negative and neutrons have no charge.");
  M(1, "Which scientist proved that neutrons are present in the nucleus?", "James Chadwick", ["J. J. Thomson", "Ernest Rutherford", "Alfred Wegener"], "James Chadwick proved the presence of neutrons. The atom as we know it today is built on his model.");
  M(1, "Which scientist suggested the 'plum pudding' model of the atom?", "J. J. Thomson", ["Ernest Rutherford", "James Chadwick", "Alfred Wegener"], "Thomson's model was a positively charged sphere with electrons scattered inside it, like plums in a pudding.");
  M(1, "In Rutherford's experiment, alpha particles were fired at a thin sheet of which metal?", "Gold foil", ["Iron foil", "Copper foil", "Silver foil"], "Rutherford fired positively charged alpha particles at gold foil and studied where they went.");
  M(1, "The atomic (proton) number of an atom tells you the number of:", "Protons in the nucleus", ["Neutrons in the nucleus", "Protons plus neutrons", "Atoms in a molecule"], "The atomic number is the number of protons. It is the smaller number in the periodic table box.");
  M(1, "An atom has 11 protons and 12 neutrons. What is its mass number?", "23", ["11", "12", "1"], "Mass number = protons + neutrons = 11 + 12 = 23.");
  M(1, "What is the chemical symbol for sodium?", "Na", ["S", "So", "N"], "Sodium has the symbol Na, from its Latin name. S is sulfur and N is nitrogen.");
  M(1, "What is the chemical symbol for potassium?", "K", ["P", "Po", "Pt"], "Potassium is K. P is phosphorus.");
  M(1, "The elements in Group 1 of the periodic table are called the:", "Alkali metals", ["Halogens", "Noble gases", "Alkaline earth metals"], "Group 1 = alkali metals, Group 2 = alkaline earth metals, Group 7 = halogens, Group 0 (or 8) = noble gases.");
  M(1, "The elements in Group 0 (Group 8) of the periodic table are called the:", "Noble gases", ["Alkali metals", "Halogens", "Alkaline earth metals"], "Group 0 elements are the noble gases. They are inert, which means very unreactive.");
  M(1, "Which element has the chemical symbol Fe?", "Iron", ["Fluorine", "Silver", "Mercury"], "Fe comes from the Latin name for iron. Fluorine is F.");
  M(1, "Which element has the chemical symbol Hg?", "Mercury", ["Magnesium", "Helium", "Hydrogen"], "Hg is mercury. Magnesium is Mg, helium is He and hydrogen is H.");
  T(1, "In Thomson's plum pudding model, the electrons are scattered inside a positively charged sphere.", true, "True. Thomson discovered charged particles in the atom and pictured electrons scattered in a positive sphere.");
  T(1, "The mass number of an atom is the number of protons plus the number of neutrons.", true, "True. Mass (nucleon) number = protons + neutrons. It is the greater number in the periodic table box.");
  T(1, "The atomic number is the larger of the two numbers in an element's box in the periodic table.", false, "False. The atomic (proton) number is the smaller number. The mass number is the larger one.");
  T(1, "The chemical symbol for gold is Go.", false, "False. Gold is Au, from its Latin name 'aurum'.");
  T(1, "Scientists' models of the atom stay exactly the same and never change.", false, "False. Models keep changing as better equipment and methods allow scientists to study the atom more closely.");
  T(1, "In Rutherford's experiment some alpha particles bounced back because they hit the positive nucleus.", true, "True. The few particles that bounced back hit the dense, positive nucleus at the centre of the atom.");
  T(1, "Alpha particles carry a negative charge.", false, "False. Alpha particles are positively charged.");
  T(1, "Silver has the chemical symbol Ag.", true, "True. Ag comes from the Latin name for silver.");
  T(1, "Helium is a noble gas found in Group 0 of the periodic table.", true, "True. Helium is an inert noble gas, which is why it is safe to use in balloons.");
  S(1, "Captain Nova's scanner reads an atom with 6 protons, 6 neutrons and 6 electrons. What is its mass number?", "12", ["6", "18", "0"], "Mass number = protons + neutrons = 6 + 6 = 12.");
  S(1, "Dr Lumi fires positive alpha particles at gold foil and most of them go straight through. What does this show?", "The atom is mostly empty space", ["Atoms are solid balls", "Alpha particles have no charge", "Gold foil is full of holes"], "Most particles passed through the empty space between the nucleus and the electrons.");
  S(1, "Zara finds a shiny bar stamped 'Au'. Which element is it?", "Gold", ["Silver", "Aluminium", "Argon"], "Au is the symbol for gold. Silver is Ag, aluminium is Al and argon is Ar.");
  S(1, "Rex looks at the periodic table box for chlorine. It shows the numbers 17 and 35. How many protons does a chlorine atom have?", "17", ["18", "35", "52"], "The smaller number is the atomic (proton) number, so chlorine has 17 protons. 35 is the mass number.");
  S(1, "In Rutherford's experiment a few alpha particles bounced straight back. Mia asks why. What is the best explanation?", "They hit the dense positive nucleus", ["They hit the electrons", "They were absorbed by the foil", "They were too heavy to pass"], "Like charges repel. The positive alpha particles were repelled by the positive nucleus.");
  S(1, "Captain Nova says an oxygen atom with 8 protons and 8 neutrons has an atomic number of 16. What is her mistake?", "The atomic number is the number of protons, 8. The number 16 is the mass number", ["There is no mistake", "The atomic number is the number of neutrons", "The atomic number is the number of electron shells"], "Atomic number = protons = 8. Mass number = protons + neutrons = 16.");
  S(1, "Pix puts three discoveries in order, earliest first. Which order is correct?", "Electrons (Thomson), nucleus (Rutherford), neutrons (Chadwick)", ["Neutrons (Chadwick), nucleus (Rutherford), electrons (Thomson)", "Nucleus (Rutherford), electrons (Thomson), neutrons (Chadwick)", "Neutrons (Chadwick), electrons (Thomson), nucleus (Rutherford)"], "Thomson came first with his plum pudding model, then Rutherford found the nucleus, then Chadwick proved neutrons exist.");
  S(1, "Dr Lumi's robot scans an atom with 3 protons and 4 neutrons. What are its atomic number and mass number?", "Atomic number 3 and mass number 7", ["Atomic number 7 and mass number 3", "Atomic number 4 and mass number 7", "Atomic number 3 and mass number 4"], "Atomic number = protons = 3. Mass number = protons + neutrons = 3 + 4 = 7.");
  S(1, "Pix is learning the first 20 elements. Which name and symbol pair is correct?", "Magnesium - Mg", ["Sodium - S", "Potassium - P", "Calcium - C"], "Magnesium is Mg. Sodium is Na, potassium is K and calcium is Ca.");

  /* ===================== WORLD 2 - MATTER PLANET: states of matter and changes ===================== */
  M(2, "In which state of matter do the particles vibrate in fixed positions and stay tightly packed?", "Solid", ["Liquid", "Gas", "All three states"], "Solid particles are close together in a fixed pattern and can only vibrate.");
  M(2, "In which state of matter are the particles far apart with negligible forces of attraction?", "Gas", ["Solid", "Liquid", "None of them"], "Gas particles are far apart and move randomly and continuously, so gases can be compressed.");
  M(2, "Which state of matter takes the shape of its container but has a fixed volume?", "Liquid", ["Solid", "Gas", "None of them"], "A liquid flows to take the shape of its container, but its volume stays the same. A gas fills the whole container.");
  M(2, "What is the change of state from liquid to gas at the boiling point called?", "Boiling", ["Melting", "Freezing", "Condensation"], "Heating a liquid to its boiling point makes particles escape as a gas. This is boiling.");
  M(2, "What is the change of state from gas to liquid called?", "Condensation", ["Melting", "Boiling", "Freezing"], "When a gas cools, its particles move less and get closer together to form a liquid. This is condensation.");
  M(2, "Which of these is a physical property of a substance?", "Melting point", ["Flammability", "Reacting with acid", "Rusting"], "Physical properties, such as colour, state, melting and boiling points and density, can be observed or measured without changing the substance.");
  M(2, "Which of these is a chemical property of a substance?", "Flammability", ["Colour", "Density", "State at room temperature"], "Chemical properties describe how a substance reacts or changes into new substances, for example whether it burns.");
  M(2, "Which of these shows that a chemical change has taken place?", "A precipitate (tiny solid particles) forms when two clear solutions are mixed", ["A solid melts", "Sugar dissolves in water", "Water boils"], "Signs of a chemical change include colour change, a precipitate, gas or odour produced, and heat released or absorbed.");
  M(2, "What happens to the particles in a solid when it is heated?", "They vibrate more", ["They stop moving", "They get smaller", "They disappear"], "Heat energy is transferred to the particles, so they vibrate more and take up more space.");
  M(2, "Which of these is a chemical change?", "Iron rusting", ["Ice melting", "Salt dissolving in water", "Paper being cut"], "Rusting forms a new substance (rust), so it is a chemical change. The others are physical changes.");
  M(2, "Which of these is NOT part of the particle theory of matter?", "Particles can be seen with the naked eye", ["Particles are always moving", "There are spaces between the particles", "The particles of a pure substance are identical"], "Particles are far too tiny to be seen. All the other statements are part of particle theory.");
  M(2, "Density is a physical property that depends on a substance's:", "Mass and volume", ["Colour and shape", "Flammability and pH", "Melting and boiling points only"], "Density describes how much mass there is in a given volume.");
  T(2, "When ice melts, no new substance is formed.", true, "True. Melting is a physical change. It is still water, only the arrangement of the particles has changed.");
  T(2, "Burning wood is a physical change.", false, "False. Burning is a chemical change because new substances are formed.");
  T(2, "The particles in a liquid can slide past each other.", true, "True. Liquid particles are close together but free to slip and slide past one another.");
  T(2, "A gas has a fixed volume.", false, "False. A gas takes the volume of its container. Solids and liquids have a fixed volume.");
  T(2, "Changes of state are physical changes that can be reversed.", true, "True. The nature of the particles does not change, so the change can be reversed by heating or cooling.");
  T(2, "Cooling a gas makes its particles move more and spread further apart.", false, "False. Cooling makes gas particles move less and get closer together until they condense.");
  T(2, "Solids can flow easily because their particles move freely.", false, "False. Solid particles are held in fixed positions and vibrate, so solids cannot flow.");
  T(2, "When a liquid freezes, its particles become arranged in a fixed pattern.", true, "True. The cooler the liquid, the less energy the particles have, until they can only vibrate in fixed positions.");
  T(2, "Cooking an egg is a chemical change.", true, "True. Cooking forms new substances and cannot be reversed.");
  S(2, "Marcus heats water in a beaker. Bubbles of gas form all through the liquid at 100 °C. Which change of state is happening?", "Boiling", ["Freezing", "Melting", "Condensation"], "At the boiling point particles gain enough energy to escape from the liquid as a gas.");
  S(2, "Zara notices drops of water on the outside of a cold glass. Where did the water come from?", "Water vapour in the air condensed on the cold glass", ["It leaked through the glass", "The glass produced water", "The water in the glass evaporated"], "Gas (water vapour) in the air loses energy on the cold surface and condenses into liquid.");
  S(2, "Captain Nova heats a solid until its particles vibrate so much that the attractive forces can no longer hold them in a fixed pattern. What change is this?", "Melting", ["Boiling", "Condensation", "Freezing"], "When the forces cannot hold the particles in fixed positions, the particles slide past each other and the solid melts.");
  S(2, "Sofia watches a candle burn. Which part of what she sees is a chemical change?", "The candle burning", ["The wax melting", "The melted wax freezing again", "A knife cutting the wax"], "Burning forms new substances and gives out heat and light, so it is a chemical change. Melting, freezing and cutting are physical.");
  S(2, "Leo leaves an iron nail outside. After some days it is reddish-brown and flaky. What has happened?", "A chemical change has formed a new substance, rust", ["A physical change only", "The iron has melted", "The nail has changed state"], "Iron reacts with oxygen and water to form rust, a new substance.");
  S(2, "A chef freezes fruit juice into ice lollies. What happens to the particles as the juice freezes?", "They lose energy and can only vibrate in a fixed pattern", ["They gain energy and speed up", "They stop existing", "They change into different particles"], "Freezing is a physical change: the particles lose energy and settle into fixed positions.");
  S(2, "Mia presses the plunger of a syringe full of air and it moves in easily. With a syringe full of water it hardly moves. Why?", "Gas particles are far apart so they can be pushed closer, but liquid particles are already close together", ["Water particles are bigger than air particles", "Air particles are stuck in fixed positions", "Water has no particles"], "Gases are easily compressed because of the large spaces between particles. Liquids can only be compressed very slightly.");
  S(2, "Nova's scanner shows Substance X is colourless and boils at -252 °C. What kind of properties are these?", "Physical properties", ["Chemical properties", "Chemical changes", "Reactions"], "Colour and boiling point can be observed or measured without changing the substance, so they are physical properties.");
  S(2, "Zed pours a liquid from a tall glass into a wide bowl. Its shape changes but its volume stays the same. What does this show about liquids?", "A liquid takes the shape of its container but has a fixed volume", ["A liquid has a fixed shape", "A liquid can be compressed easily", "A liquid has no volume"], "Liquid particles slip past each other, so the liquid takes the shape of the container, but the amount of liquid stays the same.");

  /* ===================== WORLD 3 - CHEMICAL NEBULA: elements, compounds, mixtures, naming, alloys ===================== */
  M(3, "An element is a substance that is made up of:", "Only one type of atom", ["Two or more types of atom chemically bonded", "Different substances mixed together", "Only molecules"], "An element contains only one type of atom, for example helium or oxygen.");
  M(3, "A compound is a substance that is made up of:", "Two or more different types of atom bonded together chemically", ["Only one type of atom", "Substances that are only mixed together", "Particles that cannot be split"], "In a compound the atoms of different elements are chemically bonded.");
  M(3, "Which of these is a mixture?", "Air", ["Water", "Oxygen", "Sodium chloride"], "Air is a mixture of elements and compounds, such as oxygen, nitrogen, carbon dioxide and water vapour, that are not bonded together.");
  M(3, "Which of these is a compound?", "Water", ["Helium", "Oxygen", "Gold"], "Water is made of hydrogen and oxygen atoms bonded together. Helium, oxygen and gold are elements.");
  M(3, "What is the name of the compound NaCl, made from sodium and chlorine?", "Sodium chloride", ["Sodium chlorate", "Sodium chlorine", "Chlorine sodide"], "For a metal and a non-metal, write the metal first and change the end of the non-metal's name to -ide: sodium chloride.");
  M(3, "A compound contains calcium, carbon and oxygen. What is its name?", "Calcium carbonate", ["Calcium carbide", "Calcium oxide", "Calcium carbon oxide"], "A metal, a non-metal and oxygen gives a name ending in -ate: calcium carbonate (found in eggshells).");
  M(3, "What is the name of the compound made from 1 carbon atom and 2 oxygen atoms?", "Carbon dioxide", ["Carbon monoxide", "Carbon oxide", "Dicarbon oxide"], "'Di-' means two, so two oxygen atoms gives carbon dioxide. Carbon monoxide has only one oxygen.");
  M(3, "What is the name of the compound made from magnesium and sulfur?", "Magnesium sulfide", ["Magnesium sulfate", "Magnesium sulfur", "Sulfur magnesium"], "A metal and a non-metal gives an -ide ending: magnesium sulfide.");
  M(3, "What is an alloy?", "A mixture made up mainly of metals", ["A compound of metals", "A pure metal", "A non-metal gas"], "An alloy is a mixture of two or more elements, mainly metals. The metals are mixed, not bonded.");
  M(3, "Which of these is a property of non-metals?", "They are brittle and break easily", ["They are malleable", "They are ductile", "They are always shiny solids"], "Non-metals have weak forces between particles, so they are brittle. Metals are malleable and ductile.");
  M(3, "Why is an alloy harder than the pure metals in it?", "The different-sized atoms make it difficult for layers of atoms to slide past each other", ["The atoms are bonded to make a compound", "All the atoms are the same size", "Alloys contain no metal atoms"], "The atoms of different elements have different sizes, which disrupts the regular pattern and stops the layers sliding.");
  M(3, "Which of these is an alloy?", "Stainless steel", ["Sodium chloride", "Water", "Carbon dioxide"], "Stainless steel is a mixture of iron, chromium, nickel and carbon, which are not chemically bonded.");
  T(3, "Oxygen gas exists as single separate atoms.", false, "False. Oxygen exists as molecules made of two oxygen atoms bonded together.");
  T(3, "Helium exists as single atoms.", true, "True. Helium is a noble gas that exists as separate atoms.");
  T(3, "A water molecule contains two hydrogen atoms and one oxygen atom.", true, "True. This is why the formula for water is H₂O.");
  T(3, "In a mixture the substances are joined together by chemical bonds.", false, "False. In a mixture the substances are only mixed together and are not chemically bonded.");
  T(3, "Air is a mixture of elements and compounds.", true, "True. Air contains elements such as oxygen and nitrogen and compounds such as carbon dioxide and water vapour.");
  T(3, "Metals are malleable and ductile.", true, "True. The layers of atoms in a pure metal can slide over each other, so metals can be hammered or drawn into wires.");
  T(3, "The compound made from magnesium and sulfur is called magnesium sulfate.", false, "False. A metal with just a non-metal ends in -ide, so it is magnesium sulfide. Sulfate also contains oxygen.");
  T(3, "The prefix 'di-' in a chemical name means two atoms.", true, "True. For example, carbon dioxide has two oxygen atoms.");
  T(3, "In an alloy the different metals are chemically bonded together.", false, "False. An alloy is a mixture, so the metals are only mixed, not bonded.");
  S(3, "Zara's scanner finds a sample that contains only gold atoms. How is it classified?", "An element", ["A compound", "A mixture", "An alloy of two metals"], "A substance made of only one type of atom is an element.");
  S(3, "Rex studies a sample made of molecules, each with 2 hydrogen atoms and 1 oxygen atom bonded together. What is it?", "A compound called water", ["A mixture of hydrogen and oxygen", "The element hydrogen", "An alloy"], "Different atoms bonded chemically make a compound. Water has its own properties, different from hydrogen and oxygen.");
  S(3, "A hot chocolate contains water, sugar and theobromine mixed together but not bonded. How is it classified?", "A mixture", ["An element", "A compound", "A single molecule"], "Substances that are mixed but not chemically joined form a mixture.");
  S(3, "A scientist names a compound made from 2 nitrogen atoms and 4 oxygen atoms. What is its name?", "Dinitrogen tetraoxide", ["Nitrogen oxide", "Dinitrogen oxide", "Nitrogen tetroxate"], "Use prefixes for non-metals only: di- for two nitrogen, tetra- for four oxygen.");
  S(3, "Pix writes the formula for the compound with 1 sodium atom and 1 chlorine atom. Which formula is correct?", "NaCl", ["ClNa", "Na₂Cl", "SCl"], "Write the metal's symbol first, then the non-metal. When there is only one atom, no number is written.");
  S(3, "A cooking pot is made of stainless steel. Which statement is correct?", "It is a mixture of iron, chromium, nickel and carbon that are not chemically bonded", ["It is a compound of iron and carbon", "It is a pure element", "It is a gas"], "Stainless steel is an alloy, and alloys are mixtures, not compounds.");
  S(3, "Jay reads a label for aluminium nitrate. Which elements does this compound contain?", "Aluminium, nitrogen and oxygen", ["Aluminium and nitrogen only", "Aluminium, nickel and oxygen", "Aluminium, neon and oxygen"], "A name ending in -ate shows the compound contains oxygen as well as the metal and the non-metal.");
  S(3, "Lila says: 'Salt is made of dangerous sodium metal and chlorine gas, so salt must be dangerous.' Why is she wrong?", "A compound has different properties from the elements it is made from", ["Salt contains no sodium", "Salt is a mixture of sodium and chlorine", "Chlorine gas is safe to eat"], "When elements react they form a compound with new properties. Salt is edible even though sodium and chlorine are dangerous.");
  S(3, "A diver breathes from an oxygen cylinder. What does the oxygen in the cylinder consist of?", "Molecules of two oxygen atoms", ["Single oxygen atoms", "A compound of oxygen and hydrogen", "A mixture of oxygen and water"], "Oxygen is an element that does not exist as single atoms but as molecules.");

  /* ===================== WORLD 4 - SEPARATION STATION: separating mixtures, solutions, lab equipment ===================== */
  M(4, "Which method separates an insoluble solid from a liquid using a funnel and filter paper?", "Filtration", ["Crystallisation", "Chromatography", "Sieving"], "In filtration the filter paper holds back the solid and lets the liquid pass through.");
  M(4, "In filtration, what is the solid left on the filter paper called?", "Residue", ["Filtrate", "Sediment", "Solvent"], "The solid left in the filter paper is the residue. The liquid that passes through is the filtrate.");
  M(4, "In filtration, what is the liquid that passes through the filter paper called?", "Filtrate", ["Residue", "Solute", "Sediment"], "The filtrate is the liquid collected below the funnel.");
  M(4, "Which method is used to get crystals of salt from salt solution?", "Crystallisation", ["Filtration", "Decanting", "Sieving"], "The solution is heated until crystals start to form, then left to cool and evaporate slowly. This is crystallisation.");
  M(4, "Which method is used to get pure water from salty water?", "Distillation", ["Filtration", "Sieving", "Using a magnet"], "In distillation the water evaporates and is condensed again, leaving the salt behind.");
  M(4, "Which method separates iron filings from sand?", "Using a magnet", ["Filtration", "Distillation", "Crystallisation"], "Iron is magnetic and sand is not, so a magnet picks out the iron.");
  M(4, "In paper chromatography, where is the spot of ink placed?", "On the start line, above the level of the solvent", ["Below the level of the solvent", "At the top of the paper", "Straight into the solvent"], "The ink spot goes on the origin line near the bottom. If it were under the solvent it would dissolve away.");
  M(4, "In a sugar solution, which substance is the solvent?", "Water", ["Sugar", "The sugar solution", "The beaker"], "The solvent is the liquid that dissolves the solute. Sugar is the solute and the mixture is the solution.");
  M(4, "Sieving is used to separate:", "Solids of different sizes", ["A solid from a liquid it has dissolved in", "Two liquids", "Different coloured inks"], "Small particles pass through the holes of the sieve and larger ones stay behind.");
  M(4, "Which piece of equipment is used to measure the volume of a liquid?", "Measuring cylinder", ["Thermometer", "Balance", "Tripod"], "A measuring cylinder measures volume. A thermometer measures temperature and a balance measures mass.");
  M(4, "Which piece of equipment is placed on a tripod to spread out the heat?", "Gauze", ["Funnel", "Condenser", "Pipette"], "The gauze sits on the tripod and distributes the heat from the Bunsen burner.");
  M(4, "When reading the volume of a liquid in a measuring cylinder, where do you take the reading?", "At the bottom of the meniscus, with your eye level with it", ["At the top of the meniscus from above", "At the top of the cylinder", "At the base of the cylinder"], "Keep your eye at the same level as the meniscus and read from its bottom.");
  T(4, "Methods of separating mixtures make new substances.", false, "False. Separation methods are physical processes that do not make new substances.");
  T(4, "In decanting, the solid left behind is called sediment.", true, "True. When a solid sinks, the liquid can be poured off, leaving the sediment.");
  T(4, "A solution is transparent, even if it is coloured.", true, "True. Solutions can have a colour but you can always see through them.");
  T(4, "As the temperature increases, the solubility of most solids increases.", true, "True. More solute can dissolve in a warmer solvent.");
  T(4, "The mass of a solution equals the mass of the solute plus the mass of the solvent.", true, "True. Even though you cannot see the dissolved solute, its mass is still part of the solution.");
  T(4, "A saturated solution can still dissolve more solute at the same temperature.", false, "False. A saturated solution has reached the point where no more solute will dissolve.");
  T(4, "In chromatography, the more soluble colours travel further from the start line.", true, "True. The colours that dissolve best in the solvent move furthest up the paper.");
  T(4, "A condenser is used to heat a liquid.", false, "False. A condenser cools gases so that they condense back into a liquid.");
  T(4, "A pure substance contains only one type of substance.", true, "True. A pure material has no other substances or contaminants in it.");
  S(4, "Sofia dissolves 20 g of sugar in 100 g of water. What is the mass of the sugar solution?", "120 g", ["80 g", "100 g", "20 g"], "Mass of solution = mass of solute + mass of solvent = 20 g + 100 g = 120 g.");
  S(4, "Marcus stirs sand and salt into water, then filters the mixture. What ends up in the filter paper and in the filtrate?", "Sand stays in the filter paper and salt solution is the filtrate", ["Salt stays in the filter paper and sand is in the filtrate", "Both stay in the filter paper", "Both pass through into the filtrate"], "Sand is insoluble and is held back as the residue. Salt dissolves and passes through in the filtrate.");
  S(4, "Leo makes a chromatogram of black ink. The blue spot travels furthest. What does this tell him?", "Blue is the most soluble colour in the solvent", ["Blue is the least soluble colour", "Blue is not in the ink", "The ink is a pure substance"], "More soluble colours travel further from the origin. Black ink is a mixture of colours.");
  S(4, "Zed wants to measure the temperature of a hot liquid accurately. How should he place the thermometer?", "With the bulb in the liquid but not touching the container", ["With the bulb touching the bottom of the beaker", "Held above the liquid", "Placed on the outside of the beaker"], "Measure the liquid, not the container, and read with your eye level with the liquid in the thermometer.");
  S(4, "Nova has a mixture of two liquids that have different boiling points. Which method can separate them?", "Distillation", ["Filtration", "Sieving", "Using a magnet"], "Different liquids can be separated by distillation because they boil at different temperatures.");
  S(4, "Lila stirs spoon after spoon of salt into water until some stays at the bottom. What do we call the solution at this point?", "Saturated", ["Dilute", "Insoluble", "Pure"], "The solution has reached the saturation point, so no more salt can dissolve.");
  S(4, "Mia has a mixture of iron nails, sand and salt. Which plan separates all three?", "Use a magnet for the iron, add water and filter out the sand, then evaporate the salt solution", ["Filter first and then use a magnet", "Evaporate first, then use a magnet", "Distil first, then sieve"], "The magnet removes iron. Water dissolves the salt. Filtering removes the sand. Evaporating the filtrate leaves the salt.");
  S(4, "Pix heats salt solution in an evaporating dish and stops heating when crystals first form on the glass rod. She leaves the rest to cool. Which process is this?", "Crystallisation", ["Filtration", "Distillation", "Chromatography"], "Crystallisation gives crystals by heating until crystals start to form, then cooling and evaporating slowly.");
  S(4, "Jay wants to separate sand from a mixture of sand and water. Which equipment should he use?", "A funnel with filter paper", ["A condenser and a thermometer", "A tripod and gauze", "A burette and a pipette"], "A funnel and filter paper are used to filter solids from mixtures of solids and liquids.");

  /* ===================== WORLD 5 - REACTION RIFT: reactions, equations, energy, reactivity ===================== */
  M(5, "In a chemical reaction, the substances that react are called:", "Reactants", ["Products", "Solvents", "Residues"], "Reactants are the substances that are changed. The new substances formed are the products.");
  M(5, "In a chemical reaction, the new substances that form are called:", "Products", ["Reactants", "Solutes", "Filtrates"], "The new substances formed in a reaction are the products.");
  M(5, "Hydrogen reacts with oxygen. What is the product?", "Water", ["Hydrogen peroxide", "Carbon dioxide", "Salt"], "hydrogen + oxygen → water. The product has different properties from both reactants.");
  M(5, "When a metal reacts with oxygen, the product is a:", "Metal oxide", ["Metal hydroxide", "Metal chloride", "Metal carbonate"], "metal + oxygen → metal oxide. For example, magnesium + oxygen → magnesium oxide.");
  M(5, "Sodium reacts with water. Which substances are produced?", "Sodium hydroxide and hydrogen", ["Sodium oxide and oxygen", "Sodium chloride and hydrogen", "Sodium carbonate and water"], "metal + water → metal hydroxide + hydrogen. The hydroxide has a pH greater than 7.");
  M(5, "Magnesium reacts with hydrochloric acid. Which substances are produced?", "Magnesium chloride and hydrogen", ["Magnesium oxide and water", "Magnesium hydroxide and hydrogen", "Magnesium carbonate and carbon dioxide"], "metal + acid → salt + hydrogen. Hydrochloric acid makes chloride salts.");
  M(5, "Calcium carbonate reacts with nitric acid to form calcium nitrate, water and which gas?", "Carbon dioxide", ["Hydrogen", "Oxygen", "Nitrogen"], "metal carbonate + acid → salt + water + carbon dioxide.");
  M(5, "Which gas gives a squeaky pop when a lit splint is held in it?", "Hydrogen", ["Oxygen", "Carbon dioxide", "Nitrogen"], "The squeaky pop test identifies hydrogen.");
  M(5, "How do you test for oxygen?", "A glowing splint relights", ["A lit splint gives a squeaky pop", "Limewater turns cloudy", "Litmus paper turns red"], "Oxygen relights a glowing splint.");
  M(5, "Which test shows that a gas is carbon dioxide?", "It turns limewater cloudy", ["It gives a squeaky pop", "It relights a glowing splint", "It turns litmus blue"], "Carbon dioxide turns limewater milky or cloudy.");
  M(5, "In an exothermic reaction, thermal energy is:", "Given out to the surroundings", ["Taken in from the surroundings", "Destroyed", "Not involved"], "Exothermic processes give out heat, for example burning wood or fuel.");
  M(5, "Which of these processes is endothermic?", "Cooking", ["Burning wood", "Freezing water", "Condensation of steam"], "Cooking needs thermal energy to be taken in. Burning, freezing and condensation all give out energy.");
  T(5, "Rusting happens only when both air and water are present.", true, "True. Iron needs both oxygen from the air and water to rust.");
  T(5, "Gold is very reactive and must be stored in oil.", false, "False. Gold is inert (very unreactive). Reactive metals such as sodium are stored in oil.");
  T(5, "Sodium, potassium and calcium react very quickly with the oxygen in the air.", true, "True. Very reactive metals quickly turn dull in air.");
  T(5, "In a word equation the reactants are written on the right-hand side of the arrow.", false, "False. Reactants are on the left of the arrow and products are on the right.");
  T(5, "Burning is an exothermic process.", true, "True. Burning gives out thermal energy to the surroundings.");
  T(5, "Freezing is an endothermic process.", false, "False. When a liquid freezes it loses thermal energy to its surroundings, so freezing is exothermic.");
  T(5, "A more reactive metal can take the place of a less reactive metal in a metal oxide.", true, "True. The more reactive metal takes the oxygen, and the less reactive metal is left on its own.");
  T(5, "When a metal reacts with water, the compound formed has a pH of less than 7.", false, "False. Metal hydroxides are alkaline and have a pH greater than 7.");
  T(5, "Dissolving a solid in water is generally an endothermic process.", true, "True. Dissolving usually absorbs heat from the surroundings, so the beaker can feel cooler.");
  S(5, "Captain Nova writes: magnesium + oxygen → ? What is the product?", "Magnesium oxide", ["Magnesium hydroxide", "Magnesium carbonate", "Magnesium chloride"], "metal + oxygen → metal oxide, so the product is magnesium oxide.");
  S(5, "Rex puts a glowing splint into a gas jar and it relights. Which gas is in the jar?", "Oxygen", ["Hydrogen", "Carbon dioxide", "Nitrogen"], "Only oxygen relights a glowing splint.");
  S(5, "Zara pours hydrochloric acid on marble chips (calcium carbonate). It fizzes and the gas turns limewater cloudy. Which gas is made?", "Carbon dioxide", ["Hydrogen", "Oxygen", "Chlorine"], "Limewater turning cloudy is the test for carbon dioxide. Metal carbonate + acid → salt + water + carbon dioxide.");
  S(5, "Jay stirs a solid into water while holding the beaker and the beaker feels cold. What does this show?", "Dissolving is endothermic: it takes in heat from the surroundings", ["Dissolving is exothermic", "A chemical reaction made new substances", "The water is freezing"], "Endothermic processes take in thermal energy, so the beaker feels cooler.");
  S(5, "People sit around a campfire to stay warm. Why does the fire warm them?", "Burning wood is exothermic and gives out heat", ["Burning wood is endothermic and takes in heat", "Wood produces cold", "Burning is a physical change"], "In an exothermic reaction thermal energy is given out and heats the air around you.");
  S(5, "Lila stores sodium under oil. Why?", "It is very reactive and would quickly react with air and water", ["It is inert", "It is magnetic", "It dissolves in oil"], "Very reactive metals react with oxygen in the air, so they are stored in oil to stop them reacting.");
  S(5, "Leo puts one iron nail in a sealed tube with dry air and another in a tube with air and water. Only the second one rusts. What does this show?", "Rusting needs both air and water", ["Rusting needs only air", "Rusting needs only water", "Iron never rusts"], "Rusting is the reaction of iron with oxygen, and it only happens when moisture is also present.");
  S(5, "Magnesium is more reactive than copper. What happens when magnesium is heated with copper oxide?", "The magnesium takes the oxygen, forming magnesium oxide and copper", ["Nothing happens", "Copper takes the oxygen from magnesium", "A mixture of gases is made"], "A more reactive metal takes the place of a less reactive metal in a metal oxide.");
  S(5, "Pix collects the gas from magnesium reacting with acid and holds a lit splint at the tube. There is a squeaky pop. Which gas was it?", "Hydrogen", ["Oxygen", "Carbon dioxide", "Chlorine"], "Metals react with acids to give a salt and hydrogen, which gives the squeaky pop.");

  /* ===================== WORLD 6 - COSMIC LAB FINALE: acids, pH, lab safety, Earth ===================== */
  M(6, "What is the pH of a neutral solution?", "7", ["0", "10", "14"], "The pH scale runs from 0 to 14. Below 7 is acidic, 7 is neutral and above 7 is alkaline.");
  M(6, "What colour does litmus paper turn in an acid?", "Red", ["Blue", "Green", "Yellow"], "Litmus turns red in acids and blue in alkalis.");
  M(6, "What colour does litmus paper turn in an alkali?", "Blue", ["Red", "Green", "Orange"], "Litmus turns blue in an alkaline solution.");
  M(6, "Which acid makes up the vinegar we use in the kitchen?", "Acetic acid", ["Citric acid", "Lactic acid", "Sulfuric acid"], "Vinegar contains acetic acid. Citric acid is found in citrus fruits.");
  M(6, "Which of these is an alkali?", "Sodium hydroxide", ["Hydrochloric acid", "Citric acid", "Lactic acid"], "Sodium hydroxide, found in drain cleaners, is an alkali.");
  M(6, "What is the reaction between an acid and an alkali called?", "Neutralisation", ["Distillation", "Condensation", "Crystallisation"], "In neutralisation the pH of the product moves closer to 7.");
  M(6, "Rain is normally slightly acidic because of which gas dissolved in it?", "Carbon dioxide", ["Oxygen", "Nitrogen", "Hydrogen"], "Carbon dioxide + water → carbonic acid, which makes normal rain slightly acidic.");
  M(6, "What does the 'corrosive' hazard symbol warn about?", "The substance attacks and destroys living tissue such as skin and eyes", ["The substance catches fire easily", "The substance is harmful to the environment", "The substance is harmless"], "Corrosive substances destroy living tissue. Wear goggles and gloves.");
  M(6, "Which item of safety equipment protects your eyes?", "Goggles", ["Gloves", "Lab coat", "Tongs"], "Goggles protect your eyes, gloves protect your hands and a lab coat protects your skin.");
  M(6, "What is the outer layer of the Earth made up of?", "Tectonic plates", ["Liquid magma", "Lava", "Water"], "The outer layer is broken into large pieces called tectonic plates.");
  M(6, "What causes an earthquake?", "Plates that were stuck suddenly slip and move", ["A volcano erupting", "Rain falling on the plates", "Plates moving smoothly past each other"], "Plates get stuck by friction, the pushing force builds up, and then they suddenly move.");
  M(6, "What is magma called once it is above the ground?", "Lava", ["Mantle", "Crust", "Sediment"], "When magma escapes through a volcano onto the surface it is called lava.");
  T(6, "Acids tend to have a sour taste.", true, "True. Sour is typical of acids such as the citric acid in lemons (but never taste lab chemicals).");
  T(6, "Alkalis usually feel soapy.", true, "True. Alkalis have a soapy feel and a bitter taste.");
  T(6, "A solution with a pH of 3 is alkaline.", false, "False. A pH below 7 is acidic, so pH 3 is acidic.");
  T(6, "Universal indicator shows the pH more precisely than litmus paper because it shows a wide range of colours.", true, "True. Litmus only tells you acid or alkali, but universal indicator changes through the colours of the rainbow.");
  T(6, "Neutralisation moves the pH of a solution closer to 7.", true, "True. Mixing an acid with an alkali makes the pH of the product closer to neutral.");
  T(6, "It is safe to taste chemicals in the lab if the teacher is not looking.", false, "False. Never taste or sniff chemicals in the laboratory.");
  T(6, "A hazard is the chance that harm will happen, and a risk is something that can cause harm.", false, "False. It is the other way round: a hazard is something that can cause harm and a risk is the chance that it will.");
  T(6, "Tectonic plates move at about 4 cm each year.", true, "True. This is far too slow for us to feel.");
  T(6, "Fold mountains form when two plates move away from each other.", false, "False. Fold mountains form when two plates move towards each other and the rocks fold and build up.");
  S(6, "Zara drops lemon juice onto blue litmus paper and it turns red. What does this show?", "The lemon juice is acidic", ["The lemon juice is alkaline", "The lemon juice is neutral", "The lemon juice is a pure element"], "Litmus turns red in acids. Lemon juice contains citric acid.");
  S(6, "A factory chimney releases acidic gases and the rain that falls has a low pH. What problems can this acid rain cause?", "It deforms buildings and statues and harms plants and water animals", ["It makes the soil less acidic", "It neutralises lakes", "It has no effect"], "Acid rain reacts with stone, burns plants, changes the pH of soil and water and can kill aquatic animals.");
  S(6, "A lake has become too acidic. Workers add an alkali to bring the pH close to 7. What process is this?", "Neutralisation", ["Distillation", "Evaporation", "Filtration"], "An alkali reacts with the acid in neutralisation, bringing the pH closer to 7.");
  S(6, "Rex has indigestion caused by too much hydrochloric acid in his stomach. Which would help most?", "An antacid tablet, which contains a substance that neutralises acid", ["Lemon juice", "Vinegar", "More acid"], "Antacids are alkaline and neutralise some of the extra stomach acid.");
  S(6, "Before a practical, Jay has loose hair, no goggles and a bag in the walkway. What is the best advice?", "Tie hair back, wear goggles and put the bag away", ["Everything is fine as long as he works quickly", "Take the goggles off to see better", "Leave the bag where it is"], "Dress for practical work, wear safety equipment and keep walkways clear.");
  S(6, "Mia sees a bottle with a flame symbol. What does it mean and what precaution should she take?", "Highly flammable: keep away from flames and sparks", ["Corrosive: eat only a little", "Toxic: heat it gently", "Harmless: no precautions needed"], "Highly flammable substances catch fire easily, so keep them away from flames and sparks and wear eye protection.");
  S(6, "Nova's two tectonic plates under the ocean push towards each other and the rocks fold upwards. What forms?", "Fold mountains", ["A volcano only", "A new ocean", "An earthquake only"], "When two plates move towards each other the rocks fold and build up into fold mountains.");
  S(6, "Alfred Wegener noticed that the continents fit together like pieces of a jigsaw. What did he suggest?", "All the land was once joined together and has since drifted apart", ["The continents have never moved", "The oceans were once dry", "The Earth was flat"], "This idea is called continental drift.");
  S(6, "Zed finds a bottle with a toxic hazard sign. Which precaution is correct?", "Wear goggles and gloves and use it in a fume cupboard", ["Sniff it to check what it is", "Pour it down the sink", "Taste a tiny amount"], "Toxic substances can cause harm if swallowed or breathed in, so use goggles, gloves and a fume cupboard or mask.");
})();
