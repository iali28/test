const INITIAL_WORD_GROUPS = [
  ["7.10 - Social Studies (Conflict/Change)", `
government|Canada's government is democratic.
province|I live in the province of Ontario.
territory|Yukon is a territory in Canada.
epidemic|The epidemic made many people sick.
famine|There was a famine because of the lack of food.
missionary|The missionary was on a religious mission.
colony|A colony is land that is owned or managed by another country.
resolution|There is a resolution to the conflict.
rebellion|The protestors started a rebellion.
treaty|The parties agreed and wrote a treaty.
Indigenous|Indigenous people are the original or earliest known inhabitants of an area.
nationalism|Nationalism is advocacy and support of one's own country.
abolitionists|Abolitionists were people who were against slavery.
migration|Migration is the movement of people from one place to another.
democracy|The democracy allows all people of age to vote.
`],
  ["7.6 - Science: Heat pt. 2", `
melting|The ice cube is melting in the glass.
particle|Particle theory explains why matter behaves the way it does.
radiant|Radiant energy is the energy created through electromagnetic waves.
kinetic|Kinetic energy is measured in joules.
joules|Joules are a measurement of energy.
potential|Potential energy is stored energy.
mechanical|Cars are an example of mechanical energy.
electronics|Electronics rely on electrical energy.
non-renewable|Coal is a non-renewable resource.
temperature|The temperature is really hot.
reflection|White colours cause light reflection.
absorption|Dark colours cause heat absorption.
environment|Heat is present throughout our environment.
equilibrium|Equilibrium occurs when there is no exchange in heat energy.
electromagnetic|Radiation is the transfer of heat by electromagnetic waves.
`],
  ["7.8 - Science: Substances pt. 2", `
saline|A saline mixture contains salt.
separated|The components of the mixture are separated.
purify|We will need to purify the water.
components|The mixture contains many components.
sewage|Sewage is wastewater.
contaminant|A contaminant is a polluting substance.
uranium|Uranium is a radioactive substance.
leakage|Chemical leakage can harm the earth.
radioactive|Radioactive materials are dangerous.
universal|Water is a universal solvent.
boiling|The water is boiling in the pot.
extraction|Salt extraction can improve soil quality.
impurities|The pollution led to water impurities.
pesticide|The farmer applied a pesticide to the crop.
heterogeneous|Soup is a heterogeneous mixture.
`],
  ["7.7 - Science: Substances", `
mixture|This mixture contains different materials.
solution|You will need a salt water solution for this experiment.
matter|All things are made of matter.
chemistry|The student is taking chemistry in high school.
solute|A solute is dissolved in another substance.
solvent|The material dissolved in the solvent.
saturated|This mixture is saturated with oil.
universal|Water is a universal solvent.
evaporation|Evaporation caused the puddle to disappear.
sifting|Sifting involves separating with a sieve.
filtration|I can drink our water because of the filtration system.
distillation|Distillation is used to separate liquid mixtures.
magnetism|Magnetism separated magnetic metals.
dissolve|You can dissolve the drink mix in water.
homogenous|Water and sugar is a homogenous mixture.
`],
  ["7.9 - Social Studies (Resources)", `
resource|Coal is a resource that is burned for energy.
technology|Technology has allowed for renewable resources.
natural|The sun is a natural source of light.
ecological|I completed an ecological footprint test.
diamond|The diamond is very rare.
clear-cutting|Clear-cutting is not a sustainable practice.
boycott|I want to boycott purchasing unethical products.
stewardship|Environmental stewardship can protect the future of the planet.
bitumen|Bitumen is used for building roads.
potash|Potash is used for fertilizers.
synthetic|Synthetic oil is produced from bitumen.
destructive|Pollution is very destructive.
consumption|We should be mindful of our water consumption.
gasoline|Gasoline is a fossil fuel.
deforestation|Deforestation causes biodiversity loss.
`],
  ["7.5 - Science: Heat", `
solar|There is a solar panel on that house.
thermal|Thermal energy is heat energy.
energy|Humans need calories as a source of energy.
conduction|Conduction is the movement of heat by direct contact.
convection|Convection is the movement of heat by the circulation of a liquid or gas.
thermometer|The temperature is on the thermometer.
greenhouse|The greenhouse effect is the result of carbon emissions.
absorption|Absorption means that the waves are incorporated into the surface.
renewable|The sun is a source of renewable energy.
electricity|Many homes are heated with electricity.
nuclear|Nuclear energy is the energy stored in the nucleus of an atom.
chemical|Chemical energy is the energy released through a chemical reaction.
generator|The generator is supplying the house with electrical.
radiation|Radiation is the movement of heat energy through electromagnetic waves.
transpiration|Transpiration is the process of water movement through a plant.
`],
  ["7.11 - Math Words", `
division|Division is sometimes difficult.
fraction|What fraction of the pizza can I eat?
addition|This equation involves addition of decimals.
rectangle|What is the area of the rectangle?
accuracy|Check your work for accuracy.
calculation|I finished my calculation.
arithmetic|Her arithmetic is very strong.
computation|The computation with the calculator is challenging.
subtraction|I first learned subtraction in Grade 1.
exponent|The x has an exponent of two.
calculator|You may use your calculator.
divisible|Four is divisible by two.
trigonometry|Trigonometry involves shapes.
multiplication|We are having a test on multiplication.
mathematician|The mathematician is a calculus expert.
`],
  ["7.12 - Financial Words", `
business|The business is making a lot of money.
profitable|The business closed because it's not profitable.
cashier|The cashier is very friendly.
mortgage|A mortgage is a loan for a house.
statement|The bank provided me with a statement.
accountant|The accountant made a report for this business.
withdraw|She went to the bank to withdraw money.
deposit|She made a deposit of twenty dollars.
transaction|The bank processed the transaction.
currency|The toonie is a Canadian currency.
economics|Economics is the study of the transfer of wealth.
retirement|She is saving money for retirement.
investment|The investment was not profitable.
financial|The company produced financial reports.
institution|The bank is a financial institution.
`]
];

window.INITIAL_WORDS = INITIAL_WORD_GROUPS.flatMap(([list, source]) =>
  source.trim().split("\n").map((line) => {
    const separator = line.indexOf("|");
    return {
      word: line.slice(0, separator),
      meaning: line.slice(separator + 1),
      list
    };
  })
);
window.INITIAL_WORDS_VERSION = 5;
