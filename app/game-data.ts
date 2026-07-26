export type Audience = "children" | "adults" | "family";
export type Level = "odkrywcy" | "poszukiwacze" | "tropiciele" | "eksperci";

export type Category = {
  id: string;
  name: string;
  icon: string;
  pack: string;
  audiences: Audience[];
  levels: Level[];
  fun?: boolean;
  answers: Record<string, string[]>;
};

export const LEVELS: Record<
  Level,
  { name: string; age: string; time: number; letters: string; description: string }
> = {
  odkrywcy: {
    name: "Odkrywcy",
    age: "5–7 lat",
    time: 120,
    letters: "Łatwe litery",
    description: "Codzienne, konkretne słowa",
  },
  poszukiwacze: {
    name: "Poszukiwacze",
    age: "8–10 lat",
    time: 90,
    letters: "Łatwe i średnie",
    description: "Szkoła, przyroda i kreatywność",
  },
  tropiciele: {
    name: "Tropiciele",
    age: "11–13 lat",
    time: 60,
    letters: "Pełniejsza pula",
    description: "Wiedza, kultura, sport i język",
  },
  eksperci: {
    name: "Eksperci",
    age: "14+ i dorośli",
    time: 60,
    letters: "Także trudniejsze",
    description: "Precyzyjne i abstrakcyjne kategorie",
  },
};

const allLevels: Level[] = [
  "odkrywcy",
  "poszukiwacze",
  "tropiciele",
  "eksperci",
];
const olderLevels: Level[] = ["poszukiwacze", "tropiciele", "eksperci"];
const advancedLevels: Level[] = ["tropiciele", "eksperci"];
const allAudiences: Audience[] = ["children", "adults", "family"];

export const CATEGORIES: Category[] = [
  {
    id: "animal",
    name: "Zwierzę",
    icon: "🐾",
    pack: "Zwierzęta i przyroda",
    audiences: allAudiences,
    levels: allLevels,
    answers: {
      K: ["kot", "kura", "kangur", "koala", "kret"],
      M: ["małpa", "mysz", "mucha", "motyl", "mors"],
      P: ["pies", "papuga", "panda", "pingwin", "pająk"],
      S: ["słoń", "sarna", "sowa", "szop", "szympans"],
      T: ["tygrys", "tukan", "tchórz", "terier", "tapir"],
    },
  },
  {
    id: "food",
    name: "Jedzenie",
    icon: "🍎",
    pack: "Jedzenie",
    audiences: allAudiences,
    levels: allLevels,
    answers: {
      K: ["kotlet", "kebab", "kluski", "kalafior", "kiwi"],
      M: ["makaron", "marchew", "miód", "muffinka", "mandarynka"],
      P: ["pizza", "pomidor", "pierogi", "papryka", "pączek"],
      S: ["ser", "sałata", "spaghetti", "szarlotka", "sushi"],
      T: ["tost", "truskawka", "twaróg", "tort", "tuńczyk"],
    },
  },
  {
    id: "home",
    name: "Przedmiot w domu",
    icon: "🏠",
    pack: "Dom i codzienność",
    audiences: allAudiences,
    levels: allLevels,
    answers: {
      K: ["krzesło", "kubek", "koc", "kanapa", "klucz"],
      M: ["miska", "miotła", "mikser", "materac", "mydelniczka"],
      P: ["poduszka", "pralka", "półka", "patelnia", "pilot"],
      S: ["stół", "szafa", "sofa", "suszarka", "szklanka"],
      T: ["talerz", "telewizor", "taboret", "termos", "tarka"],
    },
  },
  {
    id: "job",
    name: "Zawód",
    icon: "🧑‍🔧",
    pack: "Człowiek i emocje",
    audiences: allAudiences,
    levels: allLevels,
    answers: {
      K: ["kucharz", "kierowca", "krawiec", "kasjer", "kominiarz"],
      M: ["malarz", "mechanik", "muzyk", "marynarz", "montażysta"],
      P: ["policjant", "piekarz", "prawnik", "pielęgniarz", "programista"],
      S: ["strażak", "sprzedawca", "stolarz", "sędzia", "sekretarz"],
      T: ["trener", "tłumacz", "tancerz", "technik", "taksówkarz"],
    },
  },
  {
    id: "school",
    name: "Rzecz w szkole",
    icon: "🎒",
    pack: "Szkoła",
    audiences: allAudiences,
    levels: allLevels,
    answers: {
      K: ["kredka", "książka", "kartka", "komputer", "klej"],
      M: ["mazak", "mapa", "monitor", "marker", "mikroskop"],
      P: ["piórnik", "plecak", "podręcznik", "papier", "piłka"],
      S: ["stół", "spinacz", "segregator", "słownik", "skakanka"],
      T: ["tablica", "temperówka", "teczka", "tablet", "trójkąt"],
    },
  },
  {
    id: "activity",
    name: "Czynność",
    icon: "🏃",
    pack: "Czynności i czas wolny",
    audiences: allAudiences,
    levels: allLevels,
    answers: {
      K: ["kopać", "kleić", "kroić", "kąpać", "klaskać"],
      M: ["malować", "myć", "mówić", "maszerować", "mieszać"],
      P: ["pisać", "pływać", "podskakiwać", "prasować", "pakować"],
      S: ["skakać", "spać", "sprzątać", "śpiewać", "szyć"],
      T: ["tańczyć", "trenować", "tupać", "turlać", "telefonować"],
    },
  },
  {
    id: "nature",
    name: "Coś w przyrodzie",
    icon: "🌿",
    pack: "Zwierzęta i przyroda",
    audiences: allAudiences,
    levels: allLevels,
    answers: {
      K: ["kwiat", "kamień", "krzak", "korzeń", "kora"],
      M: ["mech", "morze", "mgła", "mak", "mrowisko"],
      P: ["paproć", "piasek", "polana", "potok", "płatek"],
      S: ["sosna", "skała", "strumień", "słońce", "szyszka"],
      T: ["trawa", "tulipan", "tęcza", "torf", "topola"],
    },
  },
  {
    id: "emotion",
    name: "Emocja lub cecha",
    icon: "💛",
    pack: "Człowiek i emocje",
    audiences: allAudiences,
    levels: olderLevels,
    answers: {
      K: ["kochający", "koleżeński", "kreatywny", "kulturalny", "konsekwentny"],
      M: ["miły", "mądry", "marzycielski", "małomówny", "melancholijny"],
      P: ["pogodny", "pomocny", "pracowity", "pewny", "podekscytowany"],
      S: ["smutny", "spokojny", "szczery", "serdeczny", "śmiały"],
      T: ["troskliwy", "towarzyski", "tolerancyjny", "twórczy", "tęskniący"],
    },
  },
  {
    id: "sport",
    name: "Sport lub aktywność",
    icon: "🏀",
    pack: "Sport",
    audiences: allAudiences,
    levels: olderLevels,
    answers: {
      K: ["kajakarstwo", "karate", "kolarstwo", "koszykówka", "krykiet"],
      M: ["maraton", "marsz", "motocross", "muay thai", "minigolf"],
      P: ["piłka nożna", "pływanie", "ping-pong", "parkour", "piłka ręczna"],
      S: ["siatkówka", "skoki", "surfing", "snowboard", "szermierka"],
      T: ["tenis", "triathlon", "taniec", "trekking", "trampolina"],
    },
  },
  {
    id: "culture",
    name: "Film, książka lub bohater",
    icon: "🎬",
    pack: "Kultura",
    audiences: ["adults", "family"],
    levels: advancedLevels,
    answers: {
      K: ["Król Lew", "Kubuś Puchatek", "Kopciuszek", "Kraina Lodu", "Kajko i Kokosz"],
      M: ["Mulan", "Mały Książę", "Merida", "Muminki", "Matylda"],
      P: ["Pinokio", "Piotruś Pan", "Paddington", "Pocahontas", "Pan Kleks"],
      S: ["Shrek", "Syrenka", "Smerfy", "Scooby-Doo", "Superman"],
      T: ["Tarzan", "Toy Story", "Thor", "Tytus", "Tomek Sawyer"],
    },
  },
  {
    id: "science",
    name: "Pojęcie z nauki",
    icon: "🔬",
    pack: "Nauka",
    audiences: ["adults", "family"],
    levels: advancedLevels,
    answers: {
      K: ["komórka", "kosmos", "kwas", "klimat", "kąt"],
      M: ["masa", "magnes", "metan", "mikroskop", "molekuła"],
      P: ["planeta", "pierwiastek", "prędkość", "proton", "pole"],
      S: ["siła", "światło", "satelita", "stężenie", "skala"],
      T: ["temperatura", "tlen", "tarcie", "tkanka", "teleskop"],
    },
  },
  {
    id: "poland",
    name: "Coś związanego z Polską",
    icon: "🇵🇱",
    pack: "Polska",
    audiences: ["adults", "family"],
    levels: advancedLevels,
    answers: {
      K: ["Kraków", "Kaszuby", "Kopernik", "Kielce", "Karkonosze"],
      M: ["Mazury", "Malbork", "Mickiewicz", "Mieszko", "Małopolska"],
      P: ["Poznań", "Podhale", "Pierogi", "Pieniny", "Piastowie"],
      S: ["Sopot", "Szczecin", "Sudety", "Sienkiewicz", "Solidarność"],
      T: ["Tatry", "Toruń", "Tuwim", "Tatra", "Tykocin"],
    },
  },
  {
    id: "fun-bed",
    name: "Coś, czego nie chcesz znaleźć pod łóżkiem",
    icon: "☺",
    pack: "Kategorie zabawne",
    audiences: allAudiences,
    levels: allLevels,
    fun: true,
    answers: {
      K: ["karaluch", "koza", "kaloryfer", "krokodyl", "kaktus"],
      M: ["mysz", "mumia", "meduza", "mop", "motocykl"],
      P: ["potwór", "pająk", "pingwin", "pralka", "pirat"],
      S: ["smok", "skunks", "słoń", "szkielet", "samochód"],
      T: ["tygrys", "teściowa", "taran", "tort", "telewizor"],
    },
  },
  {
    id: "fun-school",
    name: "Zabawna wymówka za brak zadania",
    icon: "☺",
    pack: "Kategorie zabawne",
    audiences: allAudiences,
    levels: allLevels,
    fun: true,
    answers: {
      K: ["kot je zjadł", "krasnoludki schowały", "kartka uciekła", "komputer zasnął", "kreda protestowała"],
      M: ["mysz je porwała", "magnes przyciągnął", "meteor spadł", "młodszy brat zjadł", "mucha zabrała"],
      P: ["pies je zjadł", "plecak odmówił", "papier wyparował", "pirat ukradł", "papuga podarła"],
      S: ["smok spalił", "skrzat schował", "sowa zabrała", "serwer zasnął", "samolot porwał"],
      T: ["tornado porwało", "tusz zniknął", "tata pomylił", "telefon schował", "tukan zjadł"],
    },
  },
  {
    id: "fun-space",
    name: "Prezent, który kosmita przyniósłby do szkoły",
    icon: "☺",
    pack: "Wyobraźnia i kreatywność",
    audiences: allAudiences,
    levels: allLevels,
    fun: true,
    answers: {
      K: ["kamień z Marsa", "kosmiczny kubek", "kapsuła", "kryształ", "kometę"],
      M: ["meteoryt", "mapę kosmosu", "małego robota", "magiczny medal", "marsjański miód"],
      P: ["promień", "planetę", "plecak rakietowy", "próbkę pyłu", "przycisk teleportu"],
      S: ["skafander", "satelitę", "słoik gwiazd", "superkomputer", "ser księżycowy"],
      T: ["teleporter", "teleskop", "talerz latający", "tajemniczy pył", "tłumacz kosmitów"],
    },
  },
  {
    id: "fun-invention",
    name: "Nazwa bezużytecznego wynalazku",
    icon: "☺",
    pack: "Wyobraźnia i kreatywność",
    audiences: ["adults", "family"],
    levels: olderLevels,
    fun: true,
    answers: {
      K: ["koparka do kanapek", "kieszonkowy kaloryfer", "koc do krzesła", "kalkulator kichnięć", "kubek bez dna"],
      M: ["maszyna do milczenia", "młynek do mgły", "miernik marzeń", "magnes na makaron", "miotła stojąca"],
      P: ["parasol podwodny", "podgrzewacz piasku", "pralka do papieru", "pilot do poduszki", "pompka do pierogów"],
      S: ["suszarka do śniegu", "skarpetkomat", "spieniacz do soli", "sito do sera", "syrena do snu"],
      T: ["toster do lodu", "tłumik ciszy", "termometr do tostów", "tarka do trawy", "teleskop kieszonkowy"],
    },
  },
];

export function categoriesFor(audience: Audience, level: Level) {
  return CATEGORIES.filter(
    (category) =>
      category.audiences.includes(audience) && category.levels.includes(level),
  );
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

export function createRound(
  audience: Audience,
  level: Level,
  forbiddenCount: number,
  usedLetters: string[],
  usedCategoryIds: string[],
) {
  const pool = categoriesFor(audience, level);
  const normal = pool.filter((category) => !category.fun);
  const fun = pool.filter((category) => category.fun);
  const neededAnswers = Math.max(1, forbiddenCount);

  for (let attempt = 0; attempt < 80; attempt += 1) {
    const freshNormal = shuffle(normal).sort(
      (a, b) =>
        Number(usedCategoryIds.includes(a.id)) -
        Number(usedCategoryIds.includes(b.id)),
    );
    const selected: Category[] = [];
    const usedPacks = new Set<string>();

    for (const category of freshNormal) {
      if (!usedPacks.has(category.pack) || selected.length >= 3) {
        selected.push(category);
        usedPacks.add(category.pack);
      }
      if (selected.length === 4) break;
    }

    const selectedFun = shuffle(fun).sort(
      (a, b) =>
        Number(usedCategoryIds.includes(a.id)) -
        Number(usedCategoryIds.includes(b.id)),
    )[0];
    if (!selectedFun || selected.length < 4) continue;
    selected.push(selectedFun);

    const letters = Object.keys(selected[0].answers).filter((letter) =>
      selected.every(
        (category) => (category.answers[letter]?.length ?? 0) >= neededAnswers,
      ),
    );
    if (!letters.length) continue;

    const freshLetters = letters.filter((letter) => !usedLetters.includes(letter));
    const candidates = freshLetters.length ? freshLetters : letters;
    const letter = shuffle(candidates)[0];
    return { letter, categories: selected };
  }

  const fallback = [...normal.slice(0, 4), fun[0]];
  return { letter: "K", categories: fallback };
}
