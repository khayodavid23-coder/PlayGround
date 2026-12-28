export const RARITIES = [
  { name: 'Lixo', color: '#f16b63', weight: 28, base: 2, resilience: 80 },
  { name: 'Comum', color: '#e9eee9', weight: 39, base: 8, resilience: 50 },
  { name: 'Incomum', color: '#72d59b', weight: 18, base: 22, resilience: 25 },
  { name: 'Raro', color: '#71b9ff', weight: 9, base: 70, resilience: 0 },
  { name: 'Lendário', color: '#c18bff', weight: 4, base: 240, resilience: -30 },
  { name: 'Mítico', color: '#ffd36e', weight: 1.5, base: 900, resilience: -60 },
  { name: 'Exótico', color: '#ff9d67', weight: .42, base: 3600, resilience: -85 },
  { name: 'Secreto', color: '#ff74d5', weight: .08, base: 15000, resilience: -120 },
];

export const RODS = [
  ['Graveto',5,0,0,40,0,'Uma vara honesta para começar.'], ['Bambu',16,4,.02,55,180,'Leve e confiável.'], ['Fibra',28,8,.04,65,620,'Mais controle na briga.'],
  ['Carbono X',45,18,.06,72,1800,'Núcleo de neon, resposta instantânea.'], ['Magnética',24,2,.02,42,3200,'Puxa objetos perdidos do fundo.'], ['Coral',38,22,.08,70,5400,'Criada nos jardins da baía.'],
  ['Pântano',43,15,.07,78,8200,'Resistente à água escura.'], ['Gelo Eterno',57,25,.1,78,14000,'Às vezes congela o peixe por um instante.'], ['Lava Viva',63,17,.03,54,22000,'Forjada para pescar em lava.'],
  ['Fundo do Mar',72,30,.12,80,36000,'Pressão abissal em cada fibra.'], ['Tempestade',76,40,.08,67,52000,'Uma trovoada pode despertar seu poder.'], ['Celestial',82,55,.1,75,78000,'Luck dobrada sob o céu noturno.'],
  ['Deserto',68,35,.07,72,105000,'Sintonizada com as lagoas de argila.'], ['Aurora',88,65,.14,82,150000,'Brilha quando o céu se abre.'], ['Kraken',96,45,.12,80,220000,'Um tentáculo vivo acompanha a linha.'],
  ['Dragão Marinho',104,58,.16,85,320000,'Escamas antigas revestem o cabo.'], ['Vazio',112,72,.17,88,460000,'O espaço entre as ondas.'], ['Sol',118,80,.12,72,640000,'Radiante e impetuosa.'],
  ['Lua',108,92,.2,92,850000,'As marés noturnas respondem a ela.'], ['Canção da Maré',92,70,.22,95,1100000,'Q alterna entre ritmo e potência.'], ['Foice do Abismo',135,110,.25,-999,1800000,'Resiliência impossível. Uma relíquia secreta.'],
];
const EPIC_NAMES = ['Abissal','Vórtice','Estelar','Fulgor','Náufrago','Colosso','Sereia','Maré Alta','Tempestade','Ancestral','Prisma','Fóssil','Ciclone','Safira'];
for (let i=0;i<14;i++) RODS.push([EPIC_NAMES[i], 145+i*9, 118+i*11, .26+i*.012, 95+i, 2400000+i*425000, 'Liga lendária — bônus de pesca aprimorado.']);

export const BAITS = [
  {name:'Minhoca',luck:5,res:0,weight:1,price:2,preferred:'Comum'}, {name:'Inseto',luck:10,res:2,weight:1,price:4,preferred:'Incomum'},
  {name:'Camarão',luck:18,res:0,weight:1.2,price:8,preferred:'Raro'}, {name:'Alga',luck:0,res:30,weight:1,price:5,preferred:'Comum'},
  {name:'Isca de Lixo',luck:-30,res:0,weight:1,price:12,preferred:'Lixo'}, {name:'Ímã',luck:-5,res:-5,weight:1,price:18,preferred:'Lixo'},
  {name:'Trufa',luck:50,res:0,weight:1.1,price:60,preferred:'Lendário'}, {name:'Congelada',luck:24,res:10,weight:1,price:28,preferred:'Raro'},
  {name:'Lava',luck:35,res:-4,weight:1.2,price:48,preferred:'Mítico'}, {name:'Bioluminescente',luck:42,res:8,weight:1,price:75,preferred:'Exótico'},
  {name:'Dourada',luck:75,res:18,weight:1.3,price:0,preferred:'Mítico'}, {name:'Vazio',luck:88,res:-10,weight:1.4,price:150,preferred:'Secreto'},
  {name:'Celestial',luck:100,res:25,weight:1.3,price:240,preferred:'Exótico'}, {name:'Isca de Chefe',luck:120,res:20,weight:1.5,price:0,preferred:'Secreto'},
];

export const ISLANDS = [
  {name:'Enseada Inicial',x:0,z:0,color:'#4b9c84',fish:['Anchova','Sardinha','Caranguejo-da-pedra']},
  {name:'Baía das Conchas',x:-62,z:-42,color:'#72b69a',fish:['Pargo-azul','Cavalo-marinho','Polvo-de-vidro']},
  {name:'Pântano Murmurante',x:68,z:-52,color:'#62896e',fish:['Enguia-folha','Peixe-lua','Bagre-fantasma']},
  {name:'Pico Nevado',x:-74,z:58,color:'#b7d7d1',fish:['Truta-de-gelo','Bacalhau-polar','Foca-das-nuvens']},
  {name:'Caldeira Rubra',x:74,z:57,color:'#ab765d',fish:['Peixe-brasa','Salamandra-de-lava','Garça-de-cinza']},
  {name:'Ruínas Antigas',x:0,z:93,color:'#b49a68',fish:['Koi-ancestral','Tartaruga-rúnica','Peixe-oráculo']},
  {name:'Nuvens Celestes',x:0,z:-105,color:'#aaa0c8',fish:['Raia-celeste','Cometa-vivo','Baleia-estelar']},
];

const roots = ['Anchova','Sardinha','Pargo','Cavala','Atum','Dourado','Garoupa','Robalo','Linguado','Peixe-lua','Enguia','Truta','Bacalhau','Salmão','Carpa','Koi','Tubarão','Raia','Polvo','Lula','Lagosta','Caranguejo','Camarão','Cavalo-marinho','Medusa','Esturjão','Piranha','Bagre','Peixe-espada','Marlim','Aruanã','Pirarucu','Tainha','Bonito','Corvina','Cherne','Peixe-pedra','Moreia','Nautilus','Quimera','Leviatã-jovem','Serpente-marinha','Peixe-fantasma','Baleia-anã','Dragão-de-água','Fênix-marinha','Tartaruga','Foca','Pinguim','Garça'];
const variants = ['-azul','-dourado','-de-vidro','-listrado','-luminoso','-das-nuvens','-abissal','-coralino','-de-prata','-rúnico','-de-ébano','-cristalino','-vulcânico','-estelar','-fantasma','-ancestral'];
export const FISH = [];
const trash = [['Bota Velha','Lixo',.8,2],['Pedra Lisa','Lixo',1.8,1],['Alga-Marinha','Lixo',.5,1],['Pneu Perdido','Lixo',7,3],['Tronco à Deriva','Lixo',18,2]];
trash.forEach(([name,rarity,kg,value],i)=>FISH.push({id:`trash-${i}`,name,rarity,kg,value,bait:'Isca de Lixo',island:'qualquer',resilience:80,trash:true}));
let id=0;
for (let r=1;r<RARITIES.length;r++) {
  const tier=RARITIES[r];
  for(let n=0;n<27;n++) {
    const root=roots[(id*7+n*3)%roots.length];
    const suffix=variants[(id+n*5)%variants.length];
    const island=ISLANDS[(id+n*2)%ISLANDS.length];
    const kg=+(0.4+((id*17+n*13)%900)/13).toFixed(1);
    FISH.push({id:`fish-${id++}`,name:`${root}${(n%3===0)?suffix:''}`,rarity:tier.name,kg,value:Math.max(3,Math.round(tier.base*(.55+((n*19)%120)/100))),bait:BAITS[(id+n)%BAITS.length].name,island:island.name,resilience:tier.resilience+((n%7)-3)*2,preferredWeather:['Qualquer','Chuva','Nevoeiro','Noite'][n%4]});
  }
}
