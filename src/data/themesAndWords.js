export const TOTAL_LEVELS = 5000;

export const STARTER_TOPIC_IDS = [
  'animals', 'fruits', 'home', 'food',
  'nature', 'sports', 'ocean', 'games',
];

export const FIRST_FULL_WAVE_ORDER = [
  'cars', 'travel', 'geography', 'music', 'fashion', 'health',
  'business', 'tech', 'space', 'science', 'history', 'finance',
  'politics', 'animals', 'fruits', 'home', 'food', 'nature',
  'sports', 'ocean', 'games',
];

export const LIGHTING_MOODS = [
  { id: 'morning', label: 'Dawn', overlay: 'rgba(255, 224, 178, 0.14)', accentShift: 0 },
  { id: 'day', label: 'Daylight', overlay: 'rgba(255, 255, 255, 0.06)', accentShift: 1 },
  { id: 'sunset', label: 'Golden', overlay: 'rgba(255, 112, 67, 0.18)', accentShift: 2 },
  { id: 'night', label: 'Twilight', overlay: 'rgba(10, 14, 39, 0.34)', accentShift: 3 },
];

/* ------------------------------------------------------------------ *
 *  AUDIT RULES
 *   1. Every word belongs semantically to its subtopic. No rhyme-only
 *      fillers (SWOON in Kitchen, DREAM in Breakfast, PROUD in Weather).
 *   2. No duplicates inside a tier, and no word shared across sibling
 *      subtopics of the same theme.
 *   3. Tiers form real "families" of related words that share letters
 *      naturally (CAT/BAT/RAT, CAR/CAB/CAP, TONE/NOTE/TUNE).
 *   4. Word lengths: easy 3-5, medium 4-7, hard 5-14 (capped at 15 in
 *      the generator's sanitizeWord).
 * ------------------------------------------------------------------ */

export const THEMES = [
  /* ================================ ANIMALS ================================ */
  {
    id: 'animals',
    name: 'Animals',
    icon: 'paw',
    palette: ['#2D1E0F', '#6C4A2B', '#A98467'],
    altPalettes: [
      ['#132A13', '#31572C', '#4F772D'],
      ['#3E1F0D', '#9C4A1A', '#D97706'],
      ['#1B2A22', '#2D5A43', '#74C69D'],
    ],
    accent: '#FBBF24',
    anchors: ['PANTHER', 'TIGERS', 'ZEBRAS', 'EAGLES', 'BADGER', 'CAMELS', 'SHARKS', 'HORSES'],
    subtopics: [
      {
        name: 'Familiar Animals',
        easy: ['CAT', 'RAT', 'BAT', 'DOG', 'HOG', 'PIG', 'COW', 'HEN', 'RAM', 'LAMB', 'CALF', 'FOAL', 'MULE', 'GOAT'],
        medium: ['HORSE', 'MOUSE', 'SHEEP', 'TIGER', 'ZEBRA', 'CAMEL', 'PANDA', 'KOALA', 'OTTER', 'LLAMA'],
        hard: ['ELEPHANT', 'GIRAFFE', 'CHEETAH', 'BUFFALO', 'LEOPARD', 'MONKEY', 'KANGAROO', 'RACCOON'],
      },
      {
        name: 'Forest & Wild',
        easy: ['FOX', 'OWL', 'CUB', 'DEN', 'ELK', 'DOE', 'BUCK', 'WOLF', 'BEAR', 'DEER', 'HARE', 'MOLE', 'LYNX', 'MINK'],
        medium: ['BISON', 'MOOSE', 'SKUNK', 'BADGER', 'BEAVER', 'BOBCAT', 'COYOTE', 'WEASEL', 'FERRET', 'MARMOT'],
        hard: ['PANTHER', 'PORCUPINE', 'WOLVERINE', 'ANTELOPE', 'ARMADILLO', 'HEDGEHOG', 'SQUIRREL', 'CHIPMUNK'],
      },
      {
        name: 'Birds & Sky',
        easy: ['JAY', 'EMU', 'OWL', 'HEN', 'CROW', 'DOVE', 'WREN', 'GULL', 'LARK', 'KITE', 'TERN', 'IBIS', 'MYNA', 'LOON'],
        medium: ['EAGLE', 'ROBIN', 'RAVEN', 'CRANE', 'FINCH', 'STORK', 'HERON', 'SWAN', 'GOOSE', 'QUAIL'],
        hard: ['FALCON', 'PARROT', 'PIGEON', 'PELICAN', 'SPARROW', 'CONDOR', 'OSPREY', 'THRUSH'],
      },
      {
        name: 'Jungle & Desert',
        easy: ['APE', 'YAK', 'BOA', 'GNU', 'EMU', 'PUMA', 'LION', 'HYENA', 'SLOTH', 'LEMUR', 'CAMEL', 'GECKO'],
        medium: ['PANDA', 'KOALA', 'LLAMA', 'MEERKAT', 'JAGUAR', 'JACKAL', 'BABOON', 'IMPALA'],
        hard: ['GORILLA', 'PYTHON', 'COUGAR', 'CHIMPANZEE', 'RHINOCEROS', 'HIPPOPOTAMUS', 'WILDEBEEST', 'AARDVARK'],
      },
      {
        name: 'Water Creatures',
        easy: ['COD', 'EEL', 'KOI', 'CRAB', 'FROG', 'CLAM', 'CARP', 'SEAL', 'TUNA', 'PIKE', 'BASS', 'RAY', 'NEWT', 'ORCA'],
        medium: ['SHARK', 'WHALE', 'SQUID', 'OTTER', 'TROUT', 'SNAIL', 'CORAL', 'URCHIN', 'CONCH', 'PRAWN'],
        hard: ['DOLPHIN', 'OCTOPUS', 'WALRUS', 'TURTLE', 'LOBSTER', 'MANATEE', 'NARWHAL', 'STARFISH'],
      },
    ],
  },

  /* ================================ FRUITS ================================ */
  {
    id: 'fruits',
    name: 'Fruits',
    icon: 'nutrition',
    palette: ['#1B4332', '#2D6A4F', '#D8F3DC'],
    altPalettes: [
      ['#3D2200', '#9A5B13', '#F4A261'],
      ['#2E1038', '#7B2CBF', '#FF9F1C'],
      ['#153B2E', '#40916C', '#E9C46A'],
    ],
    accent: '#FFB703',
    anchors: ['ORANGES', 'APPLES', 'MELONS', 'GRAPES', 'PEACHES', 'LEMONS', 'MANGOES', 'APRICOT'],
    subtopics: [
      {
        name: 'Everyday Fruits',
        easy: ['FIG', 'LIME', 'PEAR', 'PLUM', 'KIWI', 'DATE', 'APPLE', 'MANGO', 'MELON', 'LEMON', 'PEACH', 'GRAPE', 'GUAVA', 'OLIVE'],
        medium: ['BANANA', 'CHERRY', 'PAPAYA', 'ORANGE', 'APRICOT', 'AVOCADO', 'COCONUT', 'PINEAPPLE', 'NECTARINE'],
        hard: ['TANGERINE', 'PERSIMMON', 'POMEGRANATE', 'BLACKBERRY', 'RASPBERRY', 'BLUEBERRY', 'CRANBERRY', 'STRAWBERRY'],
      },
      {
        name: 'Berry Patch',
        easy: ['SLOE', 'GOJI', 'ACAI', 'CURRANT', 'LINGON', 'ROWAN', 'HACKLE', 'DAMSON', 'RAISIN', 'ELDER'],
        medium: ['LYCHEE', 'MULBERRY', 'DURIAN', 'LONGAN', 'BILBERRY', 'DEWBERRY', 'BOYSENBERRY', 'HUCKLEBERRY'],
        hard: ['LOGANBERRY', 'GOOSEBERRY', 'ELDERBERRY', 'BLACKCURRANT', 'SERVICEBERRY', 'CHOKECHERRY', 'WINEBERRY', 'SOURCHERRY'],
      },
      {
        name: 'Tropical Basket',
        easy: ['KIWI', 'LIME', 'DATE', 'MANGO', 'GUAVA', 'FIG', 'MELON', 'LEMON', 'PAPAYA', 'BANANA', 'LYCHEE', 'DURIAN'],
        medium: ['POMELO', 'LONGAN', 'RAMBUTAN', 'PLANTAIN', 'COCONUT', 'JACKFRUIT', 'TAMARIND', 'PINEAPPLE'],
        hard: ['STARFRUIT', 'DRAGONFRUIT', 'PASSIONFRUIT', 'BREADFRUIT', 'SOURSOP', 'CHERIMOYA', 'JABUTICABA', 'MANGOSTEEN'],
      },
      {
        name: 'Citrus Grove',
        easy: ['LIME', 'ZEST', 'PEEL', 'RIND', 'PITH', 'PULP', 'SEED', 'STEM', 'LEAF', 'YUZU', 'LEMON', 'ORANGE'],
        medium: ['CITRON', 'CITRUS', 'POMELO', 'KUMQUAT', 'SATSUMA', 'TANGELO', 'MANDARIN', 'TANGERINE'],
        hard: ['BERGAMOT', 'CLEMENTINE', 'GRAPEFRUIT', 'CALAMANSI', 'POMELO', 'KUMQUAT', 'TANGELO', 'MANDARIN'],
      },
      {
        name: 'Orchard Harvest',
        easy: ['PEAR', 'PLUM', 'CORE', 'STEM', 'RIPE', 'CROP', 'TREE', 'LEAF', 'SEED', 'ROOT', 'BARK', 'APPLE', 'PEACH', 'PRUNE'],
        medium: ['OLIVE', 'QUINCE', 'MEDLAR', 'APRICOT', 'NECTAR', 'ORCHARD', 'CRABAPPLE', 'PERSIMMON'],
        hard: ['TANGERINE', 'NECTARINE', 'ELDERBERRY', 'SOURCHERRY', 'WINEBERRY', 'SERVICEBERRY', 'CHOKECHERRY', 'BLACKBERRY'],
      },
    ],
  },

  /* ================================ HOME ================================ */
  {
    id: 'home',
    name: 'Home',
    icon: 'home',
    palette: ['#2C241E', '#5A4A42', '#8D7364'],
    altPalettes: [
      ['#1E293B', '#475569', '#A8A29E'],
      ['#1B4332', '#3A5A40', '#A3B18A'],
      ['#3E2723', '#6D4C41', '#BCAAA4'],
    ],
    accent: '#FDBA74',
    anchors: ['GARDENS', 'KITCHEN', 'SHELVES', 'CARPETS', 'WINDOWS', 'FLOORS', 'TABLES', 'CHAIRS'],
    subtopics: [
      {
        name: 'Living Room',
        easy: ['RUG', 'MUG', 'LAMP', 'SOFA', 'DOOR', 'WALL', 'MAT', 'ROOM', 'CHAIR', 'TABLE', 'CLOCK', 'STOOL', 'BENCH', 'DESK'],
        medium: ['CABLE', 'BLOCK', 'SPOOL', 'FRAME', 'SCREEN', 'CURTAIN', 'CUSHION', 'DRAPES', 'OTTOMAN', 'CARPET'],
        hard: ['FIREPLACE', 'BOOKCASE', 'MANTLE', 'SIDEBOARD', 'FOOTSTOOL', 'CABINETRY', 'ARMCHAIR', 'LOVESEAT'],
      },
      {
        name: 'Kitchen Nook',
        easy: ['CUP', 'POT', 'PAN', 'MUG', 'SINK', 'OVEN', 'LID', 'JAR', 'BOWL', 'DISH', 'FORK', 'SPOON', 'PLATE', 'KNIFE'],
        medium: ['STOVE', 'GLOVE', 'KETTLE', 'LADLE', 'GRATER', 'MIXER', 'TIMER', 'MORTAR', 'PEELER', 'SLICER'],
        hard: ['CABINET', 'COUNTER', 'BLENDER', 'TOASTER', 'FREEZER', 'STEAMER', 'SKILLET', 'SAUCEPAN'],
      },
      {
        name: 'Bedroom & Bath',
        easy: ['TUB', 'SOAP', 'TILE', 'SINK', 'COMB', 'BED', 'COT', 'RUG', 'TAP', 'ROBE', 'TOWEL', 'SHEET', 'QUILT', 'BLIND'],
        medium: ['SHOWER', 'MIRROR', 'PILLOW', 'BLANKET', 'DRESSER', 'WARDROBE', 'VANITY', 'DUVET', 'BEDSIDE', 'CHEST'],
        hard: ['MATTRESS', 'NIGHTSTAND', 'BATHROOM', 'WASHBASIN', 'SHOWERHEAD', 'BATHROBE', 'CABINETRY', 'CURTAINS'],
      },
      {
        name: 'Porch & Yard',
        easy: ['KEY', 'LOCK', 'GATE', 'ROOF', 'DECK', 'YARD', 'DOOR', 'WALL', 'PATH', 'STEP', 'LAWN', 'SHED', 'FENCE', 'PORCH'],
        medium: ['PATIO', 'HEDGE', 'LEDGE', 'GRILL', 'TORCH', 'TRELLIS', 'PLANTER', 'BENCH', 'SWING', 'HAMMOCK'],
        hard: ['GARDEN', 'BALCONY', 'TERRACE', 'DRIVEWAY', 'MAILBOX', 'VERANDA', 'SUNROOM', 'COURTYARD'],
      },
      {
        name: 'Rooms & Parts',
        easy: ['HALL', 'ROOM', 'STEP', 'DEN', 'LOFT', 'WALL', 'DOOR', 'ROOF', 'FLOOR', 'STAIR', 'ARCH', 'BEAM', 'TILE', 'ATTIC'],
        medium: ['GLASS', 'PAINT', 'BRICK', 'TORCH', 'CELLAR', 'PANTRY', 'STUDY', 'FOYER', 'GARRET', 'ALCOVE'],
        hard: ['WINDOW', 'CEILING', 'HALLWAY', 'BASEMENT', 'CORRIDOR', 'CHIMNEY', 'SKYLIGHT', 'MEZZANINE'],
      },
    ],
  },

  /* ================================ FOOD ================================ */
  {
    id: 'food',
    name: 'Food',
    icon: 'restaurant',
    palette: ['#450A0A', '#7F1D1D', '#B45309'],
    altPalettes: [
      ['#422006', '#713F12', '#A16207'],
      ['#1C1917', '#57534E', '#C2410C'],
      ['#14532D', '#166534', '#CA8A04'],
    ],
    accent: '#FB923C',
    anchors: ['ROASTED', 'PASTAS', 'PLATED', 'TOASTER', 'GARLIC', 'SPICES', 'BUTTER', 'SALADS'],
    subtopics: [
      {
        name: 'Breakfast Table',
        easy: ['EGG', 'JAM', 'HAM', 'OAT', 'BUN', 'TEA', 'PEA', 'MEAT', 'SALT', 'ROLL', 'TOAST', 'BAGEL', 'BACON', 'MILK'],
        medium: ['CREAM', 'SYRUP', 'HONEY', 'MUFFIN', 'CEREAL', 'OMELET', 'WAFFLE', 'PANCAKE', 'YOGURT', 'BUTTER'],
        hard: ['PORRIDGE', 'CROISSANT', 'SCRAMBLE', 'BUTTERMILK', 'BREAKFAST', 'OATMEAL', 'GRANOLA', 'BRANFLAKES'],
      },
      {
        name: 'Bakery & Bread',
        easy: ['PIE', 'ROLL', 'CAKE', 'BAKE', 'TART', 'LOAF', 'BUN', 'PITA', 'NAAN', 'CRUST', 'TOAST', 'BREAD', 'DOUGH', 'SCONE'],
        medium: ['DONUT', 'CRISP', 'FLOUR', 'SUGAR', 'MUFFIN', 'BAGEL', 'PRETZEL', 'CUPCAKE', 'BROWNIE', 'BISCUIT'],
        hard: ['PASTRY', 'BAGUETTE', 'SOURDOUGH', 'CROISSANT', 'CIABATTA', 'FOCACCIA', 'BRIOCHE', 'CHALLAH'],
      },
      {
        name: 'Main Dishes',
        easy: ['SOUP', 'STEW', 'RICE', 'TACO', 'BEAN', 'FISH', 'MEAT', 'PORK', 'BEEF', 'LAMB', 'PASTA', 'PIZZA', 'SALAD', 'CURRY'],
        medium: ['ROAST', 'TOAST', 'STEAK', 'BURGER', 'NOODLE', 'RISOTTO', 'BURRITO', 'LASAGNA', 'OMELETTE', 'PLATTER'],
        hard: ['CASSEROLE', 'STROGANOFF', 'MEATBALL', 'DUMPLING', 'STUFFING', 'HOTDISH', 'STIRFRY', 'ENCHILADA'],
      },
      {
        name: 'Herbs & Spices',
        easy: ['SALT', 'DILL', 'SAGE', 'MINT', 'HERB', 'LIME', 'BAY', 'CLOVE', 'ANISE', 'CHILI', 'BASIL', 'THYME', 'CUMIN', 'PEPPER'],
        medium: ['SPICE', 'CURRY', 'OLIVE', 'GARLIC', 'GINGER', 'ONION', 'PAPRIKA', 'OREGANO', 'TURMERIC', 'VANILLA'],
        hard: ['ROSEMARY', 'CINNAMON', 'CARDAMOM', 'CORIANDER', 'NUTMEG', 'SAFFRON', 'TARRAGON', 'MARJORAM'],
      },
      {
        name: 'Cooking Basics',
        easy: ['FRY', 'MIX', 'STIR', 'BOIL', 'CHOP', 'DICE', 'HEAT', 'GRILL', 'SAUCE', 'GRAVY', 'BROTH', 'CHEF', 'BAKE', 'CAKE'],
        medium: ['SIMMER', 'SKILLET', 'RECIPE', 'MARINADE', 'SEASONED', 'ROASTER', 'GARNISH', 'SKIMMER', 'WHISK', 'SPATULA'],
        hard: ['BLANCHING', 'SIMMERING', 'BRAISING', 'SAUTEING', 'SEARING', 'POACHING', 'STEAMING', 'ROASTING'],
      },
    ],
  },

  /* ================================ GEOGRAPHY ================================ */
  {
    id: 'geography',
    name: 'Geography',
    icon: 'globe',
    palette: ['#0B2545', '#134074', '#1D6B87'],
    altPalettes: [
      ['#1B2A41', '#324A5F', '#4F7CAC'],
      ['#1E3A34', '#2D6A62', '#81B29A'],
      ['#2E1F1A', '#5C4033', '#C9A227'],
    ],
    accent: '#FCD34D',
    anchors: ['COMPASS', 'EQUATOR', 'BORDERS', 'ISLANDS', 'CAPITALS', 'MAPS', 'ATLAS', 'REGIONS'],
    subtopics: [
      {
        name: 'World Maps',
        easy: ['MAP', 'KEY', 'BAY', 'PIN', 'WEST', 'EAST', 'SEA', 'LAND', 'LINE', 'ZONE', 'POLE', 'GRID', 'CITY', 'PORT'],
        medium: ['ATLAS', 'GLOBE', 'SCALE', 'CHART', 'NORTH', 'SOUTH', 'MOUTH', 'COMPASS', 'BYPASS', 'LEGEND'],
        hard: ['EQUATOR', 'LATITUDE', 'MERIDIAN', 'GRIDLINE', 'CARTOGRAM', 'TOPOGRAPH', 'PROJECTION', 'LONGITUDE'],
      },
      {
        name: 'Continents',
        easy: ['ASIA', 'LAND', 'AREA', 'ZONE', 'POLE', 'BELT', 'SEA', 'ISLE', 'CAPE', 'TUNDRA', 'STEPPE', 'SAVANNA', 'PAMPAS', 'ARCTIC'],
        medium: ['AFRICA', 'EUROPE', 'ISLAND', 'INLAND', 'DESERT', 'FOREST', 'REGION', 'NATION', 'COUNTRY', 'PLATEAU'],
        hard: ['AMERICA', 'EURASIA', 'AUSTRALIA', 'ANTARCTICA', 'PENINSULA', 'MAINLAND', 'GREENLAND', 'SUBCONTINENT'],
      },
      {
        name: 'Oceans & Seas',
        easy: ['SEA', 'BAY', 'GULF', 'CAPE', 'COVE', 'REEF', 'ISLE', 'TIDE', 'WAVE', 'SAND', 'SALT', 'ATOLL', 'SHOAL', 'FJORD'],
        medium: ['OCEAN', 'STRAIT', 'BASIN', 'DELTA', 'LAGOON', 'CHANNEL', 'CURRENT', 'HARBOR', 'MARINA', 'ANCHORAGE'],
        hard: ['PACIFIC', 'ATLANTIC', 'INDIAN', 'ADRIATIC', 'BALTIC', 'AEGEAN', 'CARIBBEAN', 'MEDITERRANEAN'],
      },
      {
        name: 'Landforms',
        easy: ['HILL', 'PEAK', 'VALE', 'CAVE', 'DUNE', 'MESA', 'LAND', 'ROCK', 'BANK', 'RIDGE', 'CLIFF', 'PLAIN', 'GORGE', 'OASIS'],
        medium: ['CANYON', 'VALLEY', 'GLACIER', 'PLATEAU', 'BOULDER', 'SUMMIT', 'CRATER', 'RAVINE', 'GULLY', 'BUTTE'],
        hard: ['MOUNTAIN', 'VOLCANO', 'WATERFALL', 'PENINSULA', 'HIGHLAND', 'LOWLAND', 'WATERSHED', 'FOOTHILL'],
      },
      {
        name: 'Capitals & Flags',
        easy: ['FLAG', 'CITY', 'PORT', 'TOWN', 'FORT', 'ROME', 'OSLO', 'LIMA', 'BERN', 'DOHA', 'BAKU', 'KIEV', 'TOKYO', 'PARIS'],
        medium: ['CAIRO', 'LAGOS', 'ACCRA', 'DELHI', 'SEOUL', 'QUITO', 'MADRID', 'LISBON', 'OTTAWA', 'ATHENS'],
        hard: ['NAIROBI', 'LONDON', 'KAMPALA', 'CANBERRA', 'HELSINKI', 'BRUSSELS', 'STOCKHOLM', 'WELLINGTON'],
      },
    ],
  },

  /* ================================ NATURE ================================ */
  {
    id: 'nature',
    name: 'Nature',
    icon: 'leaf',
    palette: ['#14532D', '#15803D', '#3F6212'],
    altPalettes: [
      ['#064E3B', '#047857', '#6EE7B7'],
      ['#365314', '#4D7C0F', '#CA8A04'],
      ['#0F3D3E', '#1D5B5F', '#7BC9A6'],
    ],
    accent: '#A3E635',
    anchors: ['FORESTS', 'STREAMS', 'GARDENS', 'PETALS', 'CLOUDS', 'LEAVES', 'RIVERS', 'STONES'],
    subtopics: [
      {
        name: 'Trees & Woods',
        easy: ['OAK', 'ELM', 'LOG', 'TREE', 'BARK', 'PINE', 'FIR', 'PALM', 'LEAF', 'ROOT', 'MOSS', 'FERN', 'TWIG', 'CONE'],
        medium: ['MAPLE', 'CEDAR', 'BIRCH', 'WILLOW', 'BRANCH', 'REDWOOD', 'SEQUOIA', 'CYPRESS', 'HEMLOCK', 'SAPLING'],
        hard: ['FOREST', 'WOODLAND', 'MAHOGANY', 'SYCAMORE', 'CHESTNUT', 'EUCALYPTUS', 'MANGROVE', 'JUNIPER'],
      },
      {
        name: 'Sky & Weather',
        easy: ['SUN', 'DEW', 'FOG', 'RAIN', 'WIND', 'SNOW', 'AIR', 'SKY', 'RAY', 'ICE', 'HAIL', 'MIST', 'GALE', 'FROST'],
        medium: ['CLOUD', 'STORM', 'BREEZE', 'THUNDER', 'DRIZZLE', 'SHOWER', 'SLEET', 'SQUALL', 'MONSOON', 'CYCLONE'],
        hard: ['RAINBOW', 'DROUGHT', 'BLIZZARD', 'TYPHOON', 'HURRICANE', 'TORNADO', 'LIGHTNING', 'DOWNPOUR'],
      },
      {
        name: 'Hills & Trails',
        easy: ['ROCK', 'SAND', 'SOIL', 'HILL', 'PEAK', 'DIRT', 'PATH', 'ROAD', 'CLAY', 'MUD', 'VALE', 'CAVE', 'STONE', 'RIDGE'],
        medium: ['BRIDGE', 'CLIFF', 'GRAVEL', 'PEBBLE', 'BOULDER', 'SUMMIT', 'SLOPE', 'LEDGE', 'TRAIL', 'GRASS'],
        hard: ['CANYON', 'VALLEY', 'GLACIER', 'PLATEAU', 'MOUNTAIN', 'TRAILHEAD', 'FOOTHILL', 'SWITCHBACK'],
      },
      {
        name: 'Rivers & Lakes',
        easy: ['BOG', 'LOG', 'POND', 'LAKE', 'BANK', 'TANK', 'POOL', 'DAM', 'REED', 'SEED', 'BAY', 'TIDE', 'RIVER', 'CREEK'],
        medium: ['BROOK', 'FALLS', 'DELTA', 'STREAM', 'RILL', 'SPRING', 'RAPIDS', 'SHOAL', 'WETLAND', 'TRIBUTARY'],
        hard: ['MARSH', 'ESTUARY', 'CASCADE', 'LAGOON', 'WATERSHED', 'FLOODPLAIN', 'WATERFALL', 'RIVERBED'],
      },
      {
        name: 'Flowers & Fields',
        easy: ['BUD', 'ROSE', 'SEED', 'WEED', 'LILY', 'IRIS', 'STEM', 'LEAF', 'HERB', 'MOSS', 'MINT', 'SAGE', 'PETAL', 'BLOOM'],
        medium: ['GLADE', 'DAISY', 'TULIP', 'LILAC', 'POPPY', 'ORCHID', 'VIOLET', 'PEONY', 'JASMINE', 'LAVENDER'],
        hard: ['MEADOW', 'BLOSSOM', 'NECTAR', 'PASTURE', 'PRAIRIE', 'SUNFLOWER', 'DANDELION', 'BUTTERCUP'],
      },
    ],
  },

  /* ================================ SPORTS ================================ */
  {
    id: 'sports',
    name: 'Sports',
    icon: 'football',
    palette: ['#064E3B', '#065F46', '#10B981'],
    altPalettes: [
      ['#1E293B', '#0F172A', '#EA580C'],
      ['#1D4ED8', '#1E3A8A', '#0F172A'],
      ['#365314', '#4D7C0F', '#14532D'],
    ],
    accent: '#FDE047',
    anchors: ['PLAYERS', 'STRIKER', 'PENALTY', 'SPRINTS', 'TRAINER', 'SCORERS', 'CORNERS', 'CAPTAIN'],
    subtopics: [
      {
        name: 'Ball Games',
        easy: ['BALL', 'GOAL', 'PASS', 'KICK', 'SHOT', 'NET', 'BAT', 'SET', 'ACE', 'TEAM', 'FOUL', 'CARD', 'CLUB', 'PITCH'],
        medium: ['DUNK', 'CORNER', 'DEFENSE', 'SOCCER', 'DRIBBLE', 'GOALIE', 'TACKLE', 'PENALTY', 'STRIKER', 'VOLLEY'],
        hard: ['GOALKEEPER', 'MIDFIELDER', 'DEFENDER', 'HANDBALL', 'FREEKICK', 'OFFSIDE', 'VOLLEYBALL', 'BASKETBALL'],
      },
      {
        name: 'Track & Field',
        easy: ['RUN', 'LAP', 'RACE', 'JUMP', 'PACE', 'DASH', 'WIN', 'TIE', 'TAG', 'TIME', 'HEAT', 'LANE', 'LINE', 'MEET'],
        medium: ['RELAY', 'TRACK', 'FIELD', 'MEDAL', 'PEDAL', 'HURDLE', 'JAVELIN', 'SPRINT', 'SHOTPUT', 'STADIUM'],
        hard: ['MARATHON', 'POLEVAULT', 'DECATHLON', 'TRIATHLON', 'STEEPLECHASE', 'HEPTATHLON', 'CROSSCOUNTRY', 'HALFMARATHON'],
      },
      {
        name: 'Water & Ice',
        easy: ['SWIM', 'DIVE', 'POOL', 'SURF', 'SKI', 'ICE', 'ROW', 'OAR', 'SAIL', 'BOAT', 'CURL', 'SKATE', 'KAYAK', 'RINK'],
        medium: ['ROWING', 'BOWLING', 'PADDLE', 'SADDLE', 'SLALOM', 'REGATTA', 'DIVING', 'HOCKEY', 'SNORKEL', 'FREESTYLE'],
        hard: ['BACKSTROKE', 'WATERPOLO', 'BOBSLED', 'WINDSURF', 'BODYBOARD', 'SKATEBOARD', 'SNOWBOARD', 'ICEDANCING'],
      },
      {
        name: 'Court & Ring',
        easy: ['BAT', 'CUP', 'HIT', 'BOX', 'SET', 'ACE', 'NET', 'MAT', 'LOB', 'PAR', 'TEE', 'RING', 'COURT', 'RALLY'],
        medium: ['SERVE', 'MATCH', 'CATCH', 'GOLF', 'TENNIS', 'BOXING', 'SQUASH', 'VOLLEY', 'RACKET', 'UMPIRE'],
        hard: ['BADMINTON', 'WRESTLE', 'FENCING', 'TAEKWONDO', 'JUDO', 'KARATE', 'ARCHERY', 'EQUITATION'],
      },
      {
        name: 'Match Day',
        easy: ['WIN', 'PIN', 'TIE', 'FAN', 'REF', 'FLAG', 'CAP', 'MAP', 'KIT', 'GOAL', 'PASS', 'PLAY', 'TEAM', 'SCORE'],
        medium: ['COACH', 'ARENA', 'BENCH', 'POINT', 'DERBY', 'WHISTLE', 'CAPTAIN', 'LEAGUE', 'TRAINER', 'TROPHY'],
        hard: ['CHAMPION', 'PLAYOFF', 'TOURNAMENT', 'OLYMPICS', 'QUALIFIER', 'FINALS', 'SEMIFINAL', 'MEDALIST'],
      },
    ],
  },

  /* ================================ OCEAN ================================ */
  {
    id: 'ocean',
    name: 'Ocean',
    icon: 'water',
    palette: ['#083344', '#0E7490', '#0369A1'],
    altPalettes: [
      ['#042F2E', '#115E59', '#0891B2'],
      ['#0B192C', '#164E63', '#22D3EE'],
      ['#172554', '#1D4ED8', '#0EA5E9'],
    ],
    accent: '#67E8F9',
    anchors: ['SAILORS', 'ANCHOR', 'ISLANDS', 'OCEANS', 'SHELLS', 'CORALS', 'DRIFTS', 'HARBOR'],
    subtopics: [
      {
        name: 'Waves & Shore',
        easy: ['SEA', 'BAY', 'FOAM', 'WAVE', 'TIDE', 'SAND', 'SAIL', 'SALT', 'ISLE', 'COVE', 'REEF', 'PIER', 'SHIP'],
        medium: ['SHORE', 'BEACH', 'DRIFT', 'SPRAY', 'CLIFF', 'COAST', 'SURF', 'TIDAL', 'SHOAL', 'LAGOON'],
        hard: ['CURRENT', 'RIPTIDE', 'SURFLINE', 'ESTUARY', 'SANDBAR', 'SHORELINE', 'BREAKERS', 'WATERLINE'],
      },
      {
        name: 'Sea Life',
        easy: ['COD', 'EEL', 'FISH', 'CRAB', 'CLAM', 'SEAL', 'RAY', 'SOLE', 'TUNA', 'SHAD', 'BASS', 'CARP', 'PIKE', 'SQUID'],
        medium: ['SHARK', 'WHALE', 'SCALE', 'GULL', 'SHELL', 'PEARL', 'PRAWN', 'SNAIL', 'OTTER', 'URCHIN'],
        hard: ['DOLPHIN', 'OCTOPUS', 'LOBSTER', 'STARFISH', 'SEAHORSE', 'JELLYFISH', 'BARNACLE', 'ANEMONE'],
      },
      {
        name: 'Coral Reef',
        easy: ['KELP', 'REEF', 'FIN', 'GILL', 'TANG', 'CLAM', 'SEA', 'SALT', 'SAND', 'CRAB', 'EEL', 'FISH', 'TIDE', 'COVE'],
        medium: ['CORAL', 'ALGAE', 'BRINE', 'ATOLL', 'CONCH', 'SPONGE', 'STING', 'POLYPS', 'PLANKTON', 'MORAY'],
        hard: ['ANEMONE', 'URCHIN', 'BARNACLE', 'STARFISH', 'SEAWEED', 'SEAFAN', 'SEAURCHIN', 'CORALREEF'],
      },
      {
        name: 'Boats & Sailing',
        easy: ['OAR', 'BOW', 'SHIP', 'BOAT', 'SAIL', 'MAST', 'PORT', 'PIER', 'DECK', 'HULL', 'HELM', 'CREW', 'RAFT', 'KEEL'],
        medium: ['BUOY', 'BARGE', 'FERRY', 'YACHT', 'SLOOP', 'KETCH', 'GALLEON', 'CLIPPER', 'TENDER', 'CUTTER'],
        hard: ['ANCHOR', 'HARBOR', 'SAILOR', 'COMPASS', 'GALLEY', 'CABIN', 'LIFEBOAT', 'SCHOONER'],
      },
      {
        name: 'Deep Sea',
        easy: ['FOG', 'MIST', 'SALT', 'DEEP', 'DARK', 'GULF', 'TIDE', 'REEF', 'COLD', 'BLUE', 'DROP', 'DEPTH', 'ABYSS', 'TRENCH'],
        medium: ['TROUGH', 'BASIN', 'SONAR', 'THERMAL', 'CURRENT', 'SEABED', 'SUNKEN', 'VOYAGE', 'ISLAND', 'DEPTHS'],
        hard: ['SUBMARINE', 'BATHYSCAPHE', 'ABYSSAL', 'THERMOCLINE', 'HADAL', 'BENTHIC', 'PELAGIC', 'SONARBUOY'],
      },
    ],
  },

  /* ================================ GAMES ================================ */
  {
    id: 'games',
    name: 'Games',
    icon: 'game-controller',
    palette: ['#1E1B4B', '#312E81', '#4C1D95'],
    altPalettes: [
      ['#0D1B2A', '#1B263B', '#00B4D8'],
      ['#240046', '#5A189A', '#E0AAFF'],
      ['#0B2027', '#134E4A', '#14B8A6'],
    ],
    accent: '#A78BFA',
    anchors: ['PLAYERS', 'ARCADES', 'STARTER', 'MATCHES', 'REWARDS', 'TARGETS', 'SCORES', 'STAGES'],
    subtopics: [
      {
        name: 'Classic Board',
        easy: ['DIE', 'DICE', 'PAWN', 'KING', 'ROOK', 'WIN', 'PIN', 'SPIN', 'DECK', 'CARD', 'TURN', 'MOVE', 'CHECK', 'BOARD'],
        medium: ['CHESS', 'CARDS', 'TOKEN', 'GUILD', 'BISHOP', 'KNIGHT', 'CASTLE', 'QUEEN', 'CHECKERS', 'DOMINO'],
        hard: ['STRATEGY', 'BACKGAMMON', 'SHUFFLE', 'SCRIBBLE', 'MAHJONG', 'POKER', 'BRIDGE', 'SOLITAIRE'],
      },
      {
        name: 'Arcade Fun',
        easy: ['WIN', 'RUN', 'FUN', 'PLAY', 'JUMP', 'TAG', 'HIT', 'TAP', 'TOP', 'STAR', 'COIN', 'PASS', 'LEVEL', 'SCORE'],
        medium: ['ARCADE', 'BONUS', 'COMBO', 'TIMER', 'PIXEL', 'SPRITE', 'JOYSTICK', 'FLIPPER', 'CONSOLE', 'CABINET'],
        hard: ['PINBALL', 'CONTROL', 'HIGHSCORE', 'SCOREBOARD', 'GAMEPAD', 'PLATFORM', 'POWERUP', 'CHECKPOINT'],
      },
      {
        name: 'Quests & RPG',
        easy: ['KEY', 'LOOT', 'HERO', 'ITEM', 'TRAP', 'ORB', 'MAP', 'GOLD', 'FOE', 'AXE', 'RING', 'COIN', 'GEM', 'QUEST'],
        medium: ['ARENA', 'BOSS', 'RIVAL', 'STAGE', 'SWORD', 'WORLD', 'SHIELD', 'POTION', 'DUNGEON', 'ARMORY'],
        hard: ['PLAYER', 'TREASURE', 'CHAMPION', 'SORCERER', 'ENCHANT', 'WARLOCK', 'PALADIN', 'QUESTGIVER'],
      },
      {
        name: 'Puzzle Play',
        easy: ['ROW', 'BOX', 'DOT', 'MOVE', 'HINT', 'GRID', 'MAP', 'KEY', 'SWAP', 'TURN', 'SPIN', 'LINE', 'PAIR', 'SLOT'],
        medium: ['PUZZLE', 'LOGIC', 'BLOCK', 'SOLVE', 'MATCH', 'SLIDE', 'RIDDLE', 'PATTERN', 'SUDOKU', 'MAZE'],
        hard: ['CIPHER', 'SCRAMBLE', 'CROSSWORD', 'TANGRAM', 'REBUS', 'ANAGRAM', 'JIGSAW', 'KENKEN'],
      },
      {
        name: 'Trophies & Rank',
        easy: ['TOP', 'ACE', 'CUP', 'RANK', 'GOLD', 'STAR', 'WIN', 'TIE', 'BEST', 'HIGH', 'LEAD', 'MARK', 'TEAM', 'SCORE'],
        medium: ['PRIZE', 'BADGE', 'MEDAL', 'ROUND', 'CROWN', 'TITLE', 'LEVEL', 'AWARD', 'TROPHY', 'REWARD'],
        hard: ['VICTORY', 'STREAK', 'TOURNEY', 'UNLOCK', 'LEADERBOARD', 'MASTER', 'CHAMPION', 'PLATINUM'],
      },
    ],
  },

  /* ================================ CARS ================================ */
  {
    id: 'cars',
    name: 'Cars',
    icon: 'car-sport',
    palette: ['#0F172A', '#1E293B', '#334155'],
    altPalettes: [
      ['#1A0B0E', '#6B1220', '#C1121F'],
      ['#0B192C', '#1E3E62', '#3B82F6'],
      ['#1F1B18', '#4A3B32', '#E07A5F'],
    ],
    accent: '#38BDF8',
    anchors: ['ROADSTER', 'STEERING', 'ENGINES', 'BRAKES', 'MOTORS', 'PEDALS', 'DRIVES', 'GEARS'],
    subtopics: [
      {
        name: 'Car Parts',
        easy: ['RIM', 'DOOR', 'HOOD', 'TIRE', 'SEAT', 'LOCK', 'DASH', 'GEAR', 'BELT', 'COIL', 'HOSE', 'FAN', 'GAS', 'AXLE'],
        medium: ['WHEEL', 'TRUNK', 'PEDAL', 'WIPER', 'FRAME', 'FENDER', 'MIRROR', 'BUMPER', 'CHASSIS', 'EXHAUST'],
        hard: ['MUFFLER', 'SPOILER', 'ENGINE', 'RADIATOR', 'GASKET', 'INJECTOR', 'CARBURETOR', 'ALTERNATOR'],
      },
      {
        name: 'Engine Bay',
        easy: ['GAS', 'OIL', 'FAN', 'BELT', 'COIL', 'HOSE', 'CAM', 'ROD', 'PLUG', 'PIPE', 'GEAR', 'PUMP', 'VALVE', 'SPARK'],
        medium: ['MOTOR', 'ROTOR', 'TURBO', 'ALLOY', 'PISTON', 'GASKET', 'CLUTCH', 'COOLANT', 'BATTERY', 'CAMSHAFT'],
        hard: ['CARBURETOR', 'ALTERNATOR', 'RADIATOR', 'INJECTOR', 'CRANKSHAFT', 'TRANSMISSION', 'DIFFERENTIAL', 'TURBOCHARGER'],
      },
      {
        name: 'Body Styles',
        easy: ['VAN', 'CAB', 'SUV', 'BUS', 'AUTO', 'JEEP', 'CAR', 'RIG', 'TAXI', 'CART', 'LIMO', 'MINI', 'SEDAN', 'COUPE'],
        medium: ['TRUCK', 'WAGON', 'BUGGY', 'SALOON', 'TOURER', 'CRUISER', 'PICKUP', 'ROADSTER', 'HATCHBACK', 'CONVERTIBLE'],
        hard: ['MINIVAN', 'CROSSOVER', 'STATIONWAGON', 'LIMOUSINE', 'OFFROADER', 'STREETCAR', 'COUPE', 'ROADSTER'],
      },
      {
        name: 'Track & Speed',
        easy: ['LAP', 'PIT', 'FAST', 'RACE', 'RPM', 'GEAR', 'CAR', 'RUN', 'STOP', 'PASS', 'TURN', 'SPIN', 'TIME', 'FLAG'],
        medium: ['TRACK', 'DRIFT', 'SPEED', 'DRIVE', 'STEER', 'BRAKE', 'APEX', 'CHICANE', 'PADDOCK', 'COCKPIT'],
        hard: ['CIRCUIT', 'QUALIFY', 'BURNOUT', 'DRAGSTER', 'TRACKDAY', 'RACEWAY', 'GRIDSTART', 'PITSTOP'],
      },
      {
        name: 'Road Trip',
        easy: ['MAP', 'FUEL', 'LANE', 'TOLL', 'SIGN', 'TANK', 'ROAD', 'TRIP', 'TURN', 'EXIT', 'STOP', 'RIDE', 'PARK', 'GAS'],
        medium: ['METER', 'CABIN', 'ROUTE', 'SHIFT', 'HORN', 'MOTEL', 'HIGHWAY', 'PARKING', 'MILEAGE', 'DASHBOARD'],
        hard: ['FREEWAY', 'CRUISING', 'ROADTRIP', 'CROSSING', 'OVERLOOK', 'ROADSIDE', 'TURNPIKE', 'INTERSTATE'],
      },
    ],
  },

  /* ================================ TRAVEL ================================ */
  {
    id: 'travel',
    name: 'Travel',
    icon: 'airplane',
    palette: ['#0C4A6E', '#0284C7', '#38BDF8'],
    altPalettes: [
      ['#134E4A', '#0F766E', '#F59E0B'],
      ['#7C2D12', '#C2410C', '#0284C7'],
      ['#1E3A8A', '#2563EB', '#14B8A6'],
    ],
    accent: '#FACC15',
    anchors: ['FLIGHTS', 'RESORTS', 'TICKETS', 'ISLANDS', 'ROUTES', 'HOSTEL', 'BORDERS', 'TRAINS'],
    subtopics: [
      {
        name: 'Short Trips',
        easy: ['BAG', 'MAP', 'TRIP', 'TOUR', 'PACK', 'WALK', 'CAMP', 'CAR', 'CAB', 'VAN', 'BUS', 'ROAD', 'RIDE', 'LAKE'],
        medium: ['BEACH', 'COAST', 'HIKE', 'LAKE', 'CAKE', 'SAFARI', 'PICNIC', 'HOSTEL', 'TRAIL', 'COVE'],
        hard: ['VOYAGE', 'OUTING', 'WEEKEND', 'BACKPACK', 'ADVENTURE', 'EXCURSION', 'DAYTRIP', 'SIGHTSEE'],
      },
      {
        name: 'Airport & Flight',
        easy: ['FLY', 'SKY', 'JET', 'GATE', 'SEAT', 'CREW', 'WING', 'BAG', 'PASS', 'TRIP', 'LINE', 'TIME', 'STOP', 'TARMAC'],
        medium: ['PLANE', 'PILOT', 'CABIN', 'DELAY', 'BOARD', 'FLIGHT', 'TICKET', 'RUNWAY', 'TERMINAL', 'FLYER'],
        hard: ['LUGGAGE', 'LAYOVER', 'DEPARTURE', 'ARRIVAL', 'BAGGAGE', 'SECURITY', 'CHECKIN', 'AIRPORT'],
      },
      {
        name: 'Hotel & Stay',
        easy: ['KEY', 'BED', 'INN', 'ROOM', 'STAY', 'SOAP', 'REST', 'DOOR', 'WALL', 'LAMP', 'CARD', 'DESK', 'SUITE', 'LOBBY'],
        medium: ['HOTEL', 'MOTEL', 'LODGE', 'VILLA', 'RESORT', 'HOSTEL', 'BOOKING', 'BALCONY', 'SERVICE', 'VALET'],
        hard: ['CONCIERGE', 'RECEPTION', 'BLANKET', 'VACANCY', 'CHECKOUT', 'AMENITY', 'MINIBAR', 'HOUSEKEEP'],
      },
      {
        name: 'Trains & Roads',
        easy: ['BUS', 'CAB', 'CAR', 'RAIL', 'EXIT', 'STOP', 'MAP', 'ROAD', 'LANE', 'LINE', 'PASS', 'FARE', 'RIDE', 'TRIP'],
        medium: ['TRAIN', 'METRO', 'ROUTE', 'TRACK', 'FERRY', 'TRAM', 'BRIDGE', 'STATION', 'EXPRESS', 'TROLLEY'],
        hard: ['SUBWAY', 'TUNNEL', 'CARRIAGE', 'PLATFORM', 'JUNCTION', 'OVERHEAD', 'INTERCHANGE', 'PASSENGER'],
      },
      {
        name: 'Maps & Borders',
        easy: ['PORT', 'VISA', 'FLAG', 'EAST', 'WEST', 'BEST', 'PASS', 'MAP', 'LINE', 'GATE', 'PATH', 'AREA', 'CITY', 'TOWN'],
        medium: ['ATLAS', 'PLAZA', 'NORTH', 'SOUTH', 'GLOBE', 'STAMP', 'BORDER', 'HARBOR', 'ISLAND', 'CUSTOMS'],
        hard: ['COMPASS', 'PASSPORT', 'FRONTIER', 'EMBASSY', 'CURRENCY', 'TRANSIT', 'SCHENGEN', 'BOUNDARY'],
      },
    ],
  },

  /* ================================ MUSIC ================================ */
  {
    id: 'music',
    name: 'Music',
    icon: 'musical-notes',
    palette: ['#3B0764', '#6B21A8', '#BE185D'],
    altPalettes: [
      ['#1E1B4B', '#4338CA', '#EC4899'],
      ['#451A03', '#92400E', '#B91C1C'],
      ['#0F172A', '#334155', '#9333EA'],
    ],
    accent: '#F472B6',
    anchors: ['GUITARS', 'SINGERS', 'MASTER', 'RECORD', 'CHORDS', 'TUNERS', 'TEMPOS', 'CONCERT'],
    subtopics: [
      {
        name: 'Simple Sounds',
        easy: ['HUM', 'POP', 'SONG', 'BEAT', 'NOTE', 'TONE', 'TUNE', 'BASS', 'RING', 'SING', 'LOUD', 'PITCH', 'ECHO', 'LOOP'],
        medium: ['PULSE', 'CHIME', 'RHYTHM', 'CHORUS', 'MELODY', 'HARMONY', 'CADENCE', 'VIBRATO', 'TEMPO', 'OCTAVE'],
        hard: ['REFRAIN', 'OVERTURE', 'SYMPHONY', 'SONATA', 'PRELUDE', 'FUGUE', 'BALLAD', 'ANTHEM'],
      },
      {
        name: 'Strings & Keys',
        easy: ['KEY', 'BOW', 'PEG', 'HARP', 'LUTE', 'FRET', 'NOTE', 'TONE', 'TUNE', 'STRUM', 'WIRE', 'PIANO', 'ORGAN', 'VIOLA'],
        medium: ['CELLO', 'BANJO', 'GUITAR', 'VIOLIN', 'UKULELE', 'STRINGS', 'KEYBOARD', 'MANDOLIN', 'DULCIMER', 'BOUZOUKI'],
        hard: ['HARPSICHORD', 'VIOLONCELLO', 'CONTRABASS', 'ACCORDION', 'CLAVICHORD', 'BALALAIKA', 'DOUBLEBASS', 'PIANOFORTE'],
      },
      {
        name: 'Wind & Drums',
        easy: ['DRUM', 'HORN', 'GONG', 'BELL', 'PIPE', 'REED', 'RIM', 'TAP', 'BLOW', 'BANG', 'ROLL', 'FLUTE', 'SNARE', 'TUBA'],
        medium: ['BUGLE', 'OBOE', 'TRUMPET', 'CYMBAL', 'TIMPANI', 'CLARINET', 'BASSOON', 'TROMBONE', 'PICCOLO', 'SAXOPHONE'],
        hard: ['CONGAS', 'BONGO', 'MARIMBA', 'XYLOPHONE', 'HARMONICA', 'PANPIPE', 'BAGPIPE', 'SOUSAPHONE'],
      },
      {
        name: 'Music Styles',
        easy: ['POP', 'RAP', 'JAZZ', 'ROCK', 'FOLK', 'SOUL', 'DUB', 'SKA', 'BOP', 'EMO', 'INDIE', 'TRAP', 'BEAT', 'FUNK'],
        medium: ['BLUES', 'OPERA', 'SWING', 'DISCO', 'PUNK', 'REGGAE', 'COUNTRY', 'GOSPEL', 'TECHNO', 'CLASSIC'],
        hard: ['ORCHESTRA', 'BAROQUE', 'CLASSICAL', 'ROMANTIC', 'MINIMALISM', 'ELECTRONICA', 'AMBIENT', 'INSTRUMENTAL'],
      },
      {
        name: 'Stage & Studio',
        easy: ['MIC', 'AMP', 'GIG', 'BAND', 'PLAY', 'TAPE', 'SONG', 'BEAT', 'SHOW', 'SING', 'TUNE', 'LIVE', 'DISK', 'REEL'],
        medium: ['STAGE', 'AUDIO', 'VOCAL', 'VERSE', 'TRACK', 'MIXER', 'SINGER', 'ALBUM', 'CHOIR', 'CONCERT'],
        hard: ['RECORD', 'ACOUSTIC', 'STUDIO', 'REHEARSAL', 'PRODUCER', 'ENGINEER', 'MIXDOWN', 'MASTERING'],
      },
    ],
  },

  /* ================================ FASHION ================================ */
  {
    id: 'fashion',
    name: 'Fashion',
    icon: 'shirt',
    palette: ['#4A044E', '#701A75', '#831843'],
    altPalettes: [
      ['#1C1917', '#44403C', '#BE123C'],
      ['#312E81', '#5B21B6', '#DB2777'],
      ['#3F2305', '#78350F', '#E11D48'],
    ],
    accent: '#F9A8D4',
    anchors: ['THREADS', 'STYLES', 'TAILORS', 'DRESSES', 'JACKETS', 'COTTON', 'GLOVES', 'FABRICS'],
    subtopics: [
      {
        name: 'Tops & Coats',
        easy: ['TOP', 'TEE', 'VEST', 'COAT', 'CAPE', 'POLO', 'SUIT', 'ROBE', 'SHIRT', 'TUNIC', 'PARKA', 'SHAWL', 'JACKET', 'BLAZER'],
        medium: ['SWEATER', 'HOODIE', 'TRENCH', 'CARDIGAN', 'OVERCOAT', 'PULLOVER', 'WINDBREAK', 'RAINCOAT', 'PEACOAT', 'DUFFLE'],
        hard: ['BOLERO', 'KIMONO', 'ANORAK', 'CAGOULE', 'PONCHO', 'TUXEDO', 'BLAZER', 'OVERCOAT'],
      },
      {
        name: 'Footwear & Hats',
        easy: ['HAT', 'CAP', 'SHOE', 'BOOT', 'SOCK', 'HEEL', 'LACE', 'CLOG', 'BERET', 'GLOVE', 'VISOR', 'SNEAKER', 'SANDAL', 'LOAFER'],
        medium: ['MULE', 'FEDORA', 'SLIPPER', 'MOCCASIN', 'STILETTO', 'BONNET', 'BROGUE', 'OXFORD', 'DERBY', 'PLIMSOLL'],
        hard: ['ESPADRILLE', 'HIKINGBOOT', 'BALLETFLAT', 'COWBOYHAT', 'MOCCASINS', 'SLIPPERS', 'SANDALS', 'SNEAKERS'],
      },
      {
        name: 'Fabrics & Trim',
        easy: ['HEM', 'SEAM', 'SILK', 'WOOL', 'LACE', 'KNIT', 'TRIM', 'FELT', 'CUFF', 'LINEN', 'DENIM', 'SATIN', 'SUEDE', 'VELVET'],
        medium: ['COTTON', 'THREAD', 'FABRIC', 'CHIFFON', 'FLANNEL', 'CASHMERE', 'BROCADE', 'TAFFETA', 'ORGANZA', 'GINGHAM'],
        hard: ['HERRINGBONE', 'JACQUARD', 'TWEED', 'SEERSUCKER', 'CHEVIOT', 'CALICO', 'MUSLIN', 'POPLIN'],
      },
      {
        name: 'Pants & Skirts',
        easy: ['GOWN', 'SLIP', 'SASH', 'BELT', 'ZIP', 'DRESS', 'SKIRT', 'JEANS', 'SHORTS', 'PLEAT', 'CAPRI', 'TROUSER', 'OVERALL', 'SLACKS'],
        medium: ['LEGGING', 'JUMPSUIT', 'PANTSUIT', 'DUNGAREE', 'CULOTTES', 'BLOOMERS', 'PETTICOAT', 'SARONG', 'DUNGAREES', 'BRITCHES'],
        hard: ['CORDUROY', 'CHINOS', 'KHAKIS', 'JODHPURS', 'GAUCHOS', 'PALAZZOS', 'SKORT', 'BERMUDAS'],
      },
      {
        name: 'Style & Fit',
        easy: ['FIT', 'CUT', 'TAG', 'SIZE', 'PIN', 'SEW', 'HEM', 'DYE', 'STYLE', 'TREND', 'SCARF', 'CLASP', 'WATCH', 'STITCH'],
        medium: ['TAILOR', 'RUNWAY', 'COLLAR', 'BUTTON', 'PATTERN', 'BOUTIQUE', 'MANNEQUIN', 'ACCESSORY', 'WARDROBE', 'COUTURE'],
        hard: ['PRETAPORTER', 'CATWALK', 'LOOKBOOK', 'SILHOUETTE', 'EMBROIDERY', 'APPLIQUE', 'PLEATING', 'GATHERING'],
      },
    ],
  },

  /* ================================ HEALTH ================================ */
  {
    id: 'health',
    name: 'Health',
    icon: 'heart',
    palette: ['#881337', '#BE123C', '#9F1239'],
    altPalettes: [
      ['#134E4A', '#0D9488', '#2DD4BF'],
      ['#4C0519', '#831843', '#DB2777'],
      ['#0F172A', '#065F46', '#10B981'],
    ],
    accent: '#FDA4AF',
    anchors: ['HEARTS', 'PULSES', 'BREATH', 'WATER', 'STRIDE', 'TRAINED', 'MUSCLE', 'CLINIC'],
    subtopics: [
      {
        name: 'Daily Habits',
        easy: ['REST', 'WALK', 'DIET', 'NAP', 'CALM', 'WASH', 'FAST', 'FIT', 'GYM', 'JOG', 'SUN', 'TEA', 'MILK'],
        medium: ['WATER', 'SLEEP', 'FIBER', 'CLEAN', 'FRESH', 'FRUIT', 'HYDRATE', 'STRETCH', 'POSTURE', 'BALANCE'],
        hard: ['ROUTINE', 'MORNING', 'WELLNESS', 'EXERCISE', 'HYDRATION', 'NUTRITION', 'SCHEDULE', 'HEALTHY'],
      },
      {
        name: 'Body Basics',
        easy: ['ARM', 'LEG', 'EYE', 'BONE', 'SKIN', 'EAR', 'LIP', 'HIP', 'RIB', 'TOE', 'JAW', 'BACK', 'FACE', 'HEAD'],
        medium: ['HEART', 'LUNG', 'PULSE', 'BLOOD', 'VEIN', 'BRAIN', 'TENDON', 'ARTERY', 'SPINE', 'KIDNEY'],
        hard: ['MUSCLE', 'MARROW', 'SHOULDER', 'STOMACH', 'ELBOW', 'KNEE', 'ANKLE', 'WRIST'],
      },
      {
        name: 'Gym & Fitness',
        easy: ['RUN', 'FIT', 'GYM', 'JOG', 'YOGA', 'JUMP', 'REP', 'SET', 'ABS', 'MAT', 'LIFT', 'STEP', 'WALK', 'SWIM'],
        medium: ['CORE', 'SQUAT', 'SWEAT', 'TRAIN', 'ACTIVE', 'LUNGE', 'CARDIO', 'PLANK', 'STRIDE', 'STAMINA'],
        hard: ['AGILITY', 'AEROBIC', 'FLEXIBLE', 'ENDURANCE', 'STRENGTH', 'BALANCE', 'MOBILITY', 'WARMUP'],
      },
      {
        name: 'Clinic Care',
        easy: ['AID', 'DOC', 'CARE', 'CURE', 'DOSE', 'CAST', 'LAB', 'BED', 'REST', 'TEST', 'SCAN', 'PAIN', 'WELL', 'HEAL'],
        medium: ['NURSE', 'PILL', 'CHECK', 'REHAB', 'CHART', 'XRAY', 'DOCTOR', 'THERAPY', 'SURGEON', 'CHECKUP'],
        hard: ['CLINIC', 'VITAMIN', 'PATIENT', 'RECOVERY', 'HOSPITAL', 'PHARMACY', 'DIAGNOSIS', 'TREATMENT'],
      },
      {
        name: 'Sleep & Calm',
        easy: ['ZEN', 'EASE', 'WARM', 'MIND', 'GLOW', 'BED', 'NAP', 'REST', 'CALM', 'SOFT', 'SLOW', 'DEEP', 'SAFE', 'WELL'],
        medium: ['VITAL', 'BREATH', 'RELAX', 'SOUND', 'PEACE', 'QUIET', 'SLEEPY', 'MINDFUL', 'STRESS', 'ENERGY'],
        hard: ['RECOVERY', 'RELAXING', 'BREATHING', 'MEDITATE', 'JOURNAL', 'GRATITUDE', 'DOWNTIME', 'SERENITY'],
      },
    ],
  },

  /* ================================ BUSINESS ================================ */
  {
    id: 'business',
    name: 'Business',
    icon: 'briefcase',
    palette: ['#0A2540', '#1E3A5F', '#0F766E'],
    altPalettes: [
      ['#111827', '#1F2937', '#059669'],
      ['#1E293B', '#334155', '#CA8A04'],
      ['#0C4A6E', '#0369A1', '#0D9488'],
    ],
    accent: '#2DD4BF',
    anchors: ['MARKETS', 'TRADERS', 'RETAIL', 'DEALERS', 'PROFITS', 'CLIENTS', 'ASSETS', 'BRANDS'],
    subtopics: [
      {
        name: 'Shop & Retail',
        easy: ['BUY', 'SELL', 'SHOP', 'SALE', 'CART', 'ITEM', 'PAY', 'FEE', 'TAX', 'COST', 'RATE', 'CASH', 'CARD', 'DEAL'],
        medium: ['STORE', 'BRAND', 'ORDER', 'PRICE', 'VALUE', 'RETAIL', 'VENDOR', 'MARKET', 'CATALOG', 'DISPLAY'],
        hard: ['CHECKOUT', 'CASHIER', 'PURCHASE', 'RECEIPT', 'INVOICE', 'DISCOUNT', 'WARRANTY', 'SHIPMENT'],
      },
      {
        name: 'Team & Office',
        easy: ['JOB', 'PAY', 'BOSS', 'TEAM', 'DESK', 'FILE', 'TASK', 'ROLE', 'PLAN', 'CALL', 'MEET', 'WORK', 'TIME', 'MAIL'],
        medium: ['STAFF', 'FIRM', 'CLERK', 'SHIFT', 'MEMO', 'CHAIR', 'OFFICE', 'CLIENT', 'MANAGER', 'MEETING'],
        hard: ['PAYROLL', 'PARTNER', 'TEAMWORK', 'WORKSHOP', 'CONTRACT', 'AGENDA', 'MINUTES', 'PROJECT'],
      },
      {
        name: 'Sales & Growth',
        easy: ['DEAL', 'GOAL', 'LEAD', 'PLAN', 'CALL', 'WIN', 'SELL', 'SALE', 'BUY', 'GAIN', 'RATE', 'GROW', 'ITEM', 'LIST'],
        medium: ['PITCH', 'QUOTA', 'SALES', 'SHARE', 'TREND', 'OFFER', 'PROFIT', 'GROWTH', 'REVENUE', 'TARGET'],
        hard: ['PIPELINE', 'CLOSING', 'STRATEGY', 'FORECAST', 'CAMPAIGN', 'PROMOTION', 'UPSELL', 'REFERRAL'],
      },
      {
        name: 'Trade & Goods',
        easy: ['LOT', 'BOX', 'SHIP', 'PORT', 'COST', 'VAN', 'PACK', 'LOAD', 'RATE', 'SALE', 'SELL', 'BUY', 'ITEM', 'DEAL'],
        medium: ['TRADE', 'CHAIN', 'CARGO', 'STOCK', 'BULK', 'DOCK', 'SUPPLY', 'EXPORT', 'IMPORT', 'FREIGHT'],
        hard: ['CUSTOMS', 'LOGISTICS', 'SHIPMENT', 'WAREHOUSE', 'INVENTORY', 'CONTAINER', 'DELIVERY', 'TRACKING'],
      },
      {
        name: 'Boardroom',
        easy: ['CEO', 'BID', 'FEE', 'VOTE', 'RULE', 'LAW', 'PLAN', 'LEAD', 'ROLE', 'TERM', 'GOAL', 'TEAM', 'MEET', 'CHAIR'],
        medium: ['AUDIT', 'ASSET', 'BOARD', 'MERIT', 'EQUITY', 'STAKE', 'MERGER', 'BUDGET', 'MARGIN', 'CHARTER'],
        hard: ['STRATEGY', 'DIVIDEND', 'SHAREHOLDER', 'ANNUAL', 'QUARTER', 'REPORT', 'MEETING', 'MINUTES'],
      },
    ],
  },

  /* ================================ TECH ================================ */
  {
    id: 'tech',
    name: 'Tech',
    icon: 'hardware-chip',
    palette: ['#030712', '#0F172A', '#1E3A8A'],
    altPalettes: [
      ['#022C22', '#064E3B', '#047857'],
      ['#171717', '#262626', '#4F46E5'],
      ['#082F49', '#0C4A6E', '#0284C7'],
    ],
    accent: '#22D3EE',
    anchors: ['ROUTERS', 'SERVERS', 'NETWORK', 'STREAMS', 'FILTERS', 'SYSTEMS', 'DIGITAL', 'SIGNALS'],
    subtopics: [
      {
        name: 'Web & Apps',
        easy: ['APP', 'WEB', 'URL', 'TAB', 'LINK', 'SITE', 'LOG', 'PIN', 'API', 'NET', 'LAN', 'TAG', 'CODE', 'DATA'],
        medium: ['LOGIN', 'CACHE', 'CLICK', 'INDEX', 'INPUT', 'CLOUD', 'BROWSER', 'COOKIES', 'WEBSITE', 'SESSION'],
        hard: ['PLUGINS', 'HOSTING', 'BOOKMARK', 'INTERFACE', 'FRONTEND', 'BACKEND', 'DATABASE', 'ENDPOINT'],
      },
      {
        name: 'Hardware Parts',
        easy: ['RAM', 'CPU', 'GPU', 'KEY', 'CHIP', 'FAN', 'BUS', 'HUB', 'PIN', 'PORT', 'CARD', 'DISK', 'CORD', 'WIRE'],
        medium: ['DRIVE', 'MOUSE', 'LASER', 'DRONE', 'ROBOT', 'CABLE', 'SCREEN', 'SENSOR', 'BATTERY', 'CIRCUIT'],
        hard: ['SPEAKER', 'MONITOR', 'KEYBOARD', 'MOTHERBOARD', 'PROCESSOR', 'GRAPHICS', 'MEMORY', 'STORAGE'],
      },
      {
        name: 'Networking',
        easy: ['LAN', 'PIN', 'HUB', 'PORT', 'NODE', 'MAC', 'NET', 'LINK', 'LINE', 'DATA', 'HOST', 'PING', 'WIFI', 'ROUTER'],
        medium: ['MODEM', 'PROXY', 'ROUTE', 'FIBER', 'SERVER', 'SIGNAL', 'GATEWAY', 'SWITCH', 'FIREWALL', 'PROTOCOL'],
        hard: ['BANDWIDTH', 'ETHERNET', 'PACKET', 'SUBNET', 'DNSLOOKUP', 'THROUGHPUT', 'LATENCY', 'BACKBONE'],
      },
      {
        name: 'Coding Lab',
        easy: ['BUG', 'DEV', 'GIT', 'CODE', 'LOOP', 'API', 'APP', 'RUN', 'VAR', 'LOG', 'DEBUG', 'PATCH', 'QUERY', 'LOGIC'],
        medium: ['ARRAY', 'CLASS', 'SCRIPT', 'OBJECT', 'MODULE', 'COMPILE', 'RUNTIME', 'BOOLEAN', 'FUNCTION', 'VARIABLE'],
        hard: ['ITERATOR', 'RECURSION', 'STATEMENT', 'NAMESPACE', 'INHERITANCE', 'POLYMORPHISM', 'ENCAPSULATION', 'ABSTRACTION'],
      },
      {
        name: 'Cyber & Cloud',
        easy: ['LOG', 'BIT', 'BYTE', 'KEYS', 'HASH', 'LOCK', 'SAFE', 'SCAN', 'HOST', 'USER', 'TOKEN', 'LINUX', 'SHELL', 'TRACE'],
        medium: ['VIRUS', 'ALERT', 'CIPHER', 'BACKUP', 'DOCKER', 'ENCRYPT', 'MALWARE', 'CLUSTER', 'FIREWALL', 'PASSWORD'],
        hard: ['SECURITY', 'VIRTUAL', 'CONTAINER', 'BLOCKCHAIN', 'PHISHING', 'SPYWARE', 'KEYSTORE', 'SANDBOX'],
      },
    ],
  },

  /* ================================ SPACE ================================ */
  {
    id: 'space',
    name: 'Space',
    icon: 'planet',
    palette: ['#03001C', '#18122B', '#393053'],
    altPalettes: [
      ['#0B1026', '#1B2A4A', '#4338CA'],
      ['#13072E', '#3F2182', '#9D4EDD'],
      ['#020617', '#0F172A', '#312E81'],
    ],
    accent: '#C4B5FD',
    anchors: ['PLANETS', 'CRATERS', 'STARLIT', 'ORBITS', 'METEOR', 'ROCKETS', 'GALAXY', 'COSMOS'],
    subtopics: [
      {
        name: 'Night Sky',
        easy: ['SUN', 'SKY', 'RAY', 'STAR', 'MOON', 'ORB', 'ARC', 'ION', 'MARS', 'HALO', 'NOVA', 'DUST', 'GLOW', 'DOME'],
        medium: ['VOID', 'PHASE', 'DARK', 'DAWN', 'ECLIPSE', 'HORIZON', 'ZENITH', 'STARLIT', 'TWILIGHT', 'MOONBEAM'],
        hard: ['MIDNIGHT', 'STARFIELD', 'CONSTELLATION', 'MILKYWAY', 'NEBULA', 'AURORA', 'STARLIGHT', 'NIGHTSKY'],
      },
      {
        name: 'Solar System',
        easy: ['MARS', 'RING', 'DUST', 'ROCK', 'HEAT', 'ICE', 'SUN', 'MOON', 'CORE', 'EARTH', 'VENUS', 'PLUTO', 'SOLAR', 'LUNAR'],
        medium: ['SATURN', 'JUPITER', 'MERCURY', 'NEPTUNE', 'URANUS', 'ASTEROID', 'COMETARY', 'PLANETARY', 'TERRESTRIAL', 'ORBITAL'],
        hard: ['CELESTIAL', 'ECLIPTIC', 'HELIOCENTRIC', 'GEOCENTRIC', 'INTERSTELLAR', 'SUPERNOVA', 'PLANETESIMAL', 'KUIPERBELT'],
      },
      {
        name: 'Spaceflight',
        easy: ['POD', 'JET', 'PAD', 'CREW', 'BURN', 'FUEL', 'DOCK', 'SHIP', 'DATA', 'TEST', 'PROBE', 'CRAFT', 'ASTRO', 'SUIT'],
        medium: ['TITAN', 'ATLAS', 'ROCKET', 'LAUNCH', 'CAPSULE', 'SHUTTLE', 'BOOSTER', 'PAYLOAD', 'MISSION', 'LIFTOFF'],
        hard: ['ASTRONAUT', 'SPACESUIT', 'TRAJECTORY', 'SPACECRAFT', 'SPACEWALK', 'COUNTDOWN', 'SPACEPORT', 'ORBITER'],
      },
      {
        name: 'Deep Cosmos',
        easy: ['ARC', 'ION', 'HALO', 'NOVA', 'ORB', 'RAY', 'STAR', 'DUST', 'VOID', 'DARK', 'GLOW', 'COMET', 'FLARE', 'SPACE'],
        medium: ['ORBIT', 'DRIFT', 'PULSAR', 'GALAXY', 'NEBULA', 'COSMOS', 'QUASAR', 'METEOR', 'CLUSTER', 'UNIVERSE'],
        hard: ['SUPERNOVA', 'BLACKHOLE', 'MAGNETAR', 'DARKMATTER', 'DARKENERGY', 'MULTIVERSE', 'WORMHOLE', 'SINGULARITY'],
      },
      {
        name: 'Orbital Tech',
        easy: ['SAT', 'MAP', 'DISH', 'LINK', 'BEAM', 'DATA', 'LAB', 'POD', 'PIN', 'RAY', 'NODE', 'SCAN', 'PING', 'STAR'],
        medium: ['CRATER', 'ROVER', 'SIGNAL', 'ARRAY', 'RADAR', 'LENS', 'STATION', 'THRUST', 'GRAVITY', 'TELEMETRY'],
        hard: ['ANTENNA', 'TELESCOPE', 'SATELLITE', 'SPACEPROBE', 'LANDER', 'HABITAT', 'SOLARSAIL', 'IONDRIVE'],
      },
    ],
  },

  /* ================================ SCIENCE ================================ */
  {
    id: 'science',
    name: 'Science',
    icon: 'flask',
    palette: ['#064E3B', '#115E59', '#0E7490'],
    altPalettes: [
      ['#1E293B', '#0F766E', '#38BDF8'],
      ['#1E1B4B', '#1D4ED8', '#06B6D4'],
      ['#14532D', '#047857', '#65A30D'],
    ],
    accent: '#34D399',
    anchors: ['LASERS', 'PROTON', 'NEUTRON', 'ENERGY', 'MATTER', 'METALS', 'CARBON', 'FLUIDS'],
    subtopics: [
      {
        name: 'Lab Basics',
        easy: ['LAB', 'JAR', 'MIX', 'TEST', 'DATA', 'SINK', 'ION', 'GAS', 'LOG', 'SET', 'ACID', 'BASE', 'FLASK', 'SCALE'],
        medium: ['GLASS', 'TUBE', 'PROBE', 'TIMER', 'BEAKER', 'PIPETTE', 'BURNER', 'SAMPLE', 'CONTROL', 'MEASURE'],
        hard: ['EXPERIMENT', 'LABORATORY', 'MICROSCOPE', 'CENTRIFUGE', 'SPECTRUM', 'CATALYST', 'SOLUTION', 'PRECIPITATE'],
      },
      {
        name: 'Chemistry Set',
        easy: ['ION', 'GAS', 'ACID', 'BASE', 'SALT', 'LAB', 'MIX', 'HEAT', 'TEST', 'ATOM', 'GOLD', 'LEAD', 'IRON', 'ZINC'],
        medium: ['NEON', 'CARBON', 'OXYGEN', 'SODIUM', 'PROTON', 'HELIUM', 'SULFUR', 'NEUTRON', 'MOLECULE', 'ISOTOPE'],
        hard: ['HYDROGEN', 'NITROGEN', 'CALCIUM', 'POTASSIUM', 'MAGNESIUM', 'CHLORIDE', 'COMPOUND', 'ELEMENT'],
      },
      {
        name: 'Physics Force',
        easy: ['RAY', 'HEAT', 'MASS', 'WAVE', 'SPIN', 'PULL', 'PUSH', 'WORK', 'RATE', 'AREA', 'TIME', 'LOAD', 'TEST', 'DATA'],
        medium: ['FORCE', 'LIGHT', 'SOUND', 'FIELD', 'SLOPE', 'TORQUE', 'ENERGY', 'MOTION', 'PRISM', 'LASER'],
        hard: ['OPTICS', 'QUANTUM', 'MAGNETIC', 'FRICTION', 'MOMENTUM', 'VELOCITY', 'PRESSURE', 'SPECTRUM'],
      },
      {
        name: 'Biology Cell',
        easy: ['DNA', 'EGG', 'CELL', 'GENE', 'SEED', 'LEAF', 'RNA', 'STEM', 'ROOT', 'BARK', 'SKIN', 'SPIN', 'BONE', 'VEIN'],
        medium: ['ORGAN', 'NERVE', 'PLANT', 'BLOOD', 'TISSUE', 'ENZYME', 'PROTEIN', 'MITOSIS', 'SPORE', 'NERVE'],
        hard: ['PLASMA', 'NUCLEUS', 'ORGANISM', 'CHROMOSOME', 'RIBOSOME', 'MEMBRANE', 'CYTOPLASM', 'PHOTOSYNTHESIS'],
      },
      {
        name: 'Earth & Matter',
        easy: ['ICE', 'MUD', 'CORE', 'ROCK', 'SAND', 'GAS', 'SOIL', 'SILT', 'CLAY', 'HEAT', 'MASS', 'FLUID', 'SOLID', 'PHASE'],
        medium: ['METAL', 'VAPOR', 'CRUST', 'MATTER', 'THEORY', 'MINERAL', 'THERMAL', 'FOSSIL', 'EROSION', 'GEOLOGY'],
        hard: ['SEDIMENT', 'TECTONIC', 'WEATHERING', 'ATMOSPHERE', 'LITHOSPHERE', 'HYDROSPHERE', 'BIOSPHERE', 'MAGMA'],
      },
    ],
  },

  /* ================================ HISTORY ================================ */
  {
    id: 'history',
    name: 'History',
    icon: 'hourglass',
    palette: ['#292524', '#57534E', '#78350F'],
    altPalettes: [
      ['#3B2F2F', '#6B4E3D', '#A47551'],
      ['#1F2937', '#4B5563', '#B45309'],
      ['#2E1A1A', '#5C2E2E', '#D97706'],
    ],
    accent: '#FCD34D',
    anchors: ['CASTLES', 'EMPIRE', 'SCROLLS', 'TEMPLE', 'CROWNED', 'ARMORS', 'ANCIENT', 'SHIELD'],
    subtopics: [
      {
        name: 'Old Kingdoms',
        easy: ['WAR', 'KING', 'RULE', 'CLAN', 'COIN', 'GOLD', 'ERA', 'AGE', 'OLD', 'TAX', 'LAW', 'ALLY', 'FORT', 'LORD'],
        medium: ['CROWN', 'REALM', 'REIGN', 'TRIBE', 'THRONE', 'EMPIRE', 'DYNASTY', 'MONARCH', 'NOBLES', 'SENATE'],
        hard: ['SCEPTER', 'KINGDOM', 'CONQUEST', 'MONARCHY', 'FEUDAL', 'ROYALTY', 'SOVEREIGN', 'DYNASTY'],
      },
      {
        name: 'Castles & Forts',
        easy: ['FORT', 'WALL', 'ARCH', 'GATE', 'MOAT', 'KEEP', 'HALL', 'TOWER', 'STONE', 'SIEGE', 'BRIDGE', 'RAMPART', 'CASTLE', 'TEMPLE'],
        medium: ['CITADEL', 'FORTRESS', 'PALACE', 'DUNGEON', 'PORTAL', 'PARAPET', 'GATEHOUSE', 'BATTLEMENT', 'BASTION', 'TURRET'],
        hard: ['DRAWBRIDGE', 'BARRACKS', 'ARROWSLIT', 'BARTIZAN', 'KEEP', 'MOAT', 'TURRET', 'GATEHOUSE'],
      },
      {
        name: 'Weapons & Armor',
        easy: ['BOW', 'AXE', 'HELM', 'PIKE', 'CLUB', 'IRON', 'MAIL', 'LANCE', 'BLADE', 'SPEAR', 'SWORD', 'ARMOR', 'SHIELD', 'CHARIOT'],
        medium: ['FLEET', 'CANNON', 'MUSKET', 'LONGBOW', 'CATAPULT', 'CROSSBOW', 'BALLISTA', 'HALBERD', 'GAUNTLET', 'CUIRASS'],
        hard: ['GREAVES', 'DAGGER', 'MACE', 'FLAMBERGE', 'TRIDENT', 'MORNINGSTAR', 'BATTLEAXE', 'WARHAMMER'],
      },
      {
        name: 'Ancient Finds',
        easy: ['MAP', 'URN', 'TOMB', 'GOLD', 'COIN', 'CLAY', 'SEAL', 'TOME', 'LORE', 'ART', 'DIG', 'RELIC', 'RUINS', 'STATUE'],
        medium: ['SCROLL', 'TABLET', 'PAPYRUS', 'OBELISK', 'AMPHORA', 'ARTIFACT', 'MUSEUM', 'EXCAVATE', 'MONUMENT', 'PYRAMID'],
        hard: ['SPHINX', 'SARCOPHAGUS', 'CATACOMB', 'MOSAIC', 'FRESCO', 'MUMMY', 'HIEROGLYPH', 'CUNEIFORM'],
      },
      {
        name: 'Eras & Myths',
        easy: ['ERA', 'AGE', 'PAST', 'MYTH', 'LORE', 'EPIC', 'OLD', 'HERO', 'SAGE', 'BARD', 'SAGA', 'GODS', 'TALE', 'KING'],
        medium: ['RUNES', 'ANCIENT', 'LEGEND', 'MEDIEVAL', 'CLASSIC', 'BRONZE', 'MYTHOLOGY', 'FOLKLORE', 'CHRONICLE', 'HERITAGE'],
        hard: ['RENAISSANCE', 'ENLIGHTEN', 'INDUSTRIAL', 'PREHISTORIC', 'CLASSICAL', 'ANTIQUITY', 'BYZANTINE', 'FEUDALISM'],
      },
    ],
  },

  /* ================================ FINANCE ================================ */
  {
    id: 'finance',
    name: 'Finance',
    icon: 'cash',
    palette: ['#052E16', '#14532D', '#065F46'],
    altPalettes: [
      ['#0F172A', '#1E3A8A', '#059669'],
      ['#1A2E05', '#365314', '#CA8A04'],
      ['#172554', '#1E293B', '#15803D'],
    ],
    accent: '#4ADE80',
    anchors: ['TRADERS', 'SAVINGS', 'RETURNS', 'INTEREST', 'CREDITS', 'CASHIER', 'LEDGER', 'BANKER'],
    subtopics: [
      {
        name: 'Coins & Cash',
        easy: ['PAY', 'FEE', 'CASH', 'COIN', 'NOTE', 'CENT', 'TAX', 'SUM', 'NET', 'DUE', 'ASK', 'BID', 'ATM', 'PIN'],
        medium: ['GOLD', 'MINT', 'DIME', 'BILL', 'WALLET', 'CHANGE', 'CURRENCY', 'RESERVE', 'BULLION', 'TENDER'],
        hard: ['COINAGE', 'BANKNOTE', 'PENNY', 'NICKEL', 'QUARTER', 'DOLLAR', 'EURO', 'STERLING'],
      },
      {
        name: 'Banking Desk',
        easy: ['ATM', 'PIN', 'BANK', 'LOAN', 'SAVE', 'CARD', 'PAY', 'FEE', 'COIN', 'NOTE', 'CASH', 'DEBT', 'CHECK', 'DRAFT'],
        medium: ['TRUST', 'VAULT', 'TELLER', 'BANKER', 'CREDIT', 'DEPOSIT', 'SAVINGS', 'BALANCE', 'ACCOUNT', 'OVERDRAFT'],
        hard: ['TRANSFER', 'STATEMENT', 'MORTGAGE', 'INTEREST', 'PRINCIPAL', 'COLLATERAL', 'UNDERWRITE', 'AMORTIZE'],
      },
      {
        name: 'Bills & Costs',
        easy: ['TAX', 'DUE', 'BILL', 'COST', 'RATE', 'RENT', 'PAY', 'FEE', 'CASH', 'OWED', 'SUM', 'NET', 'SPEND', 'PRICE'],
        medium: ['WAGE', 'FINE', 'INVOICE', 'BUDGET', 'TARIFF', 'EXPENSE', 'RECEIPT', 'SUBSIDY', 'STATEMENT', 'PAYMENT'],
        hard: ['OVERDUE', 'BILLING', 'QUOTE', 'ESTIMATE', 'LEDGER', 'TRANSACTION', 'REFUND', 'CREDITNOTE'],
      },
      {
        name: 'Investing',
        easy: ['BID', 'ASK', 'FUND', 'BOND', 'GAIN', 'LOSS', 'PAY', 'FEE', 'RATE', 'COST', 'BULL', 'BEAR', 'HOLD', 'SELL'],
        medium: ['STOCK', 'SHARE', 'TRADE', 'YIELD', 'RISK', 'EQUITY', 'RETURN', 'PROFIT', 'DIVIDEND', 'BROKER'],
        hard: ['CAPITAL', 'PORTFOLIO', 'INVESTMENT', 'DIVERSIFY', 'VOLATILITY', 'LIQUIDITY', 'LEVERAGE', 'ARBITRAGE'],
      },
      {
        name: 'Accounting',
        easy: ['SUM', 'NET', 'BOOK', 'ITEM', 'PAID', 'CASH', 'COST', 'RATE', 'TAX', 'DUE', 'FEE', 'PAY', 'DEBT', 'LOSS'],
        medium: ['AUDIT', 'ASSET', 'VALUE', 'LEDGER', 'TOTAL', 'DEBIT', 'MARGIN', 'ACCRUAL', 'FISCAL', 'PAYABLE'],
        hard: ['SURPLUS', 'BALANCE', 'RECEIVABLE', 'ACCOUNTING', 'DEPRECIATE', 'RECONCILE', 'FORECAST', 'BALANCESHEET'],
      },
    ],
  },

  /* ================================ POLITICS ================================ */
  {
    id: 'politics',
    name: 'Politics',
    icon: 'business',
    palette: ['#1C1917', '#44403C', '#78350F'],
    altPalettes: [
      ['#102A43', '#243B53', '#486581'],
      ['#2C1810', '#5C2C1D', '#B45309'],
      ['#1F2937', '#374151', '#991B1B'],
    ],
    accent: '#F59E0B',
    anchors: ['SENATES', 'DEBATES', 'LEADERS', 'REFORMS', 'PARTIES', 'VOTERS', 'TREATY', 'CABINET'],
    subtopics: [
      {
        name: 'Voting & Polls',
        easy: ['WIN', 'POLL', 'VOTE', 'SEAT', 'TERM', 'RUN', 'AYE', 'NAY', 'AID', 'BILL', 'VETO', 'BALLOT', 'VOTER', 'PARTY'],
        medium: ['COUNT', 'RALLY', 'CAUSE', 'WARD', 'PRIMARY', 'MANDATE', 'TURNOUT', 'ELECTOR', 'CAMPAIGN', 'COALITION'],
        hard: ['LEGISLATE', 'REFERENDUM', 'CONSTITUENCY', 'FRANCHISE', 'PLEBISCITE', 'GERRYMANDER', 'BALLOTBOX', 'VOTECOUNT'],
      },
      {
        name: 'City & Courts',
        easy: ['LAW', 'FLAG', 'OATH', 'RULE', 'CITY', 'HALL', 'WARD', 'CASE', 'FINE', 'TOWN', 'MAYOR', 'COURT', 'CIVIC', 'CLERK'],
        medium: ['HOUSE', 'JUDGE', 'COUNCIL', 'JUSTICE', 'VERDICT', 'TRIBUNAL', 'CHARTER', 'CITIZEN', 'ASSEMBLY', 'MUNICIPAL'],
        hard: ['MAGISTRATE', 'JURISDICTION', 'ORDINANCE', 'STATUTE', 'COURTROOM', 'JUDICIARY', 'LEGISLATURE', 'COMMISSIONER'],
      },
      {
        name: 'Law & Senate',
        easy: ['ACT', 'BILL', 'VETO', 'LAW', 'RULE', 'TERM', 'OATH', 'SENATE', 'DEBATE', 'MOTION', 'DECREE', 'STATE', 'POWER', 'ETHICS'],
        medium: ['RIGHT', 'ORDER', 'QUORUM', 'AMENDMENT', 'STATUTE', 'CONGRESS', 'PARLIAMENT', 'REFORM', 'SPEECH', 'BUDGET'],
        hard: ['LEADER', 'SECTOR', 'POLICY', 'CABINET', 'WELFARE', 'REVENUE', 'MINISTER', 'INITIATIVE'],
      },
      {
        name: 'Global Pacts',
        easy: ['PACT', 'ALLY', 'PORT', 'LAND', 'DEAL', 'UNION', 'FORUM', 'ENVOY', 'TRUCE', 'PEACE', 'TREATY', 'SUMMIT', 'CONSUL', 'DIPLOMAT'],
        medium: ['EMBASSY', 'ALLIANCE', 'FEDERATION', 'SOVEREIGN', 'AMBASSADOR', 'CONVENTION', 'PROTOCOL', 'ARBITRATION', 'DIPLOMACY', 'AGREEMENT'],
        hard: ['COMMITTEE', 'REGULATION', 'SUBSIDIZE', 'ADMINISTER', 'DEPARTMENT', 'AUTHORITY', 'OVERSIGHT', 'GOVERNANCE'],
      },
      {
        name: 'Public Policy',
        easy: ['TAX', 'PLAN', 'FUND', 'CODE', 'RULE', 'ACT', 'LAW', 'AID', 'BILL', 'VOTE', 'CITY', 'GOAL', 'WORK', 'REFORM'],
        medium: ['SPEECH', 'BUDGET', 'LEADER', 'SECTOR', 'POLICY', 'CABINET', 'WELFARE', 'REVENUE', 'MINISTER', 'INITIATIVE'],
        hard: ['COMMITTEE', 'REGULATION', 'SUBSIDIZE', 'ADMINISTER', 'DEPARTMENT', 'AUTHORITY', 'OVERSIGHT', 'GOVERNANCE'],
      },
    ],
  },
];

export const RANDOM_WHEEL_COMMON_WORDS = [];

export const WORD_COUNT_RANGES = {
  beginner: { min: 2, max: 5 },
  easy:     { min: 4, max: 7 },
  medium:   { min: 5, max: 8 },
  hard:     { min: 6, max: 9 },
  expert:   { min: 5, max: 10 },
  master:   { min: 6, max: 11 },
};

export const WHEEL_LETTER_CAPS = {
  beginner: 7,
  easy:     8,
  medium:   9,
  hard:     10,
  expert:   11,
  master:   14,
};

export const MAX_WORD_LENGTH = 15;

export function spellingSimilarity(a, b) {
  if (!a || !b) return 0;
  const A = a.toUpperCase();
  const B = b.toUpperCase();
  if (A === B) return 1;

  let prefix = 0;
  while (prefix < A.length && prefix < B.length && A[prefix] === B[prefix]) prefix++;

  let suffix = 0;
  while (
    suffix < A.length - prefix &&
    suffix < B.length - prefix &&
    A[A.length - 1 - suffix] === B[B.length - 1 - suffix]
  ) {
    suffix++;
  }

  const bigrams = (s) => {
    const out = new Set();
    for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
    return out;
  };
  const aB = bigrams(A);
  const bB = bigrams(B);
  let shared = 0;
  for (const g of aB) if (bB.has(g)) shared++;

  const denom = Math.max(A.length, B.length, 1);
  return Math.min(1, (prefix * 1.5 + suffix * 1.5 + shared) / denom);
}

export function getWallpaperLabel(topicId, subtopicName = '') {
  const s = subtopicName.toLowerCase();
  if (topicId === 'geography' || (topicId === 'travel' && s.includes('map'))) {
    return 'World Map & Compass';
  }
  if (topicId === 'nature') {
    if (s.includes('river') || s.includes('lake')) return 'Winding River';
    if (s.includes('sky') || s.includes('weather')) return 'Clouds & Rain';
    if (s.includes('hill') || s.includes('trail')) return 'Mountain Trail';
    if (s.includes('flower') || s.includes('field')) return 'Flower Meadow';
    return 'Pine Forest';
  }
  if (topicId === 'ocean' && (s.includes('boat') || s.includes('sail'))) {
    return 'Sailboat Horizon';
  }
  const map = {
    animals: 'Savanna & Acacia',
    fruits: 'Orchard Canopy',
    home: 'Cozy Cottage',
    food: 'Warm Bistro',
    sports: 'Stadium Floodlights',
    ocean: 'Ocean Waves & Coral',
    games: 'Neon Arcade Grid',
    cars: 'Highway Night',
    travel: 'Flight Path & Peaks',
    music: 'Soundwaves & Equalizer',
    fashion: 'Runway Spotlights',
    health: 'Calm Pulse Horizon',
    business: 'City Skyline',
    tech: 'Circuit Board Grid',
    space: 'Ringed Planet & Stars',
    science: 'Molecular Lattice',
    history: 'Ancient Temple',
    finance: 'Growth Chart Skyline',
    politics: 'Capitol Dome',
  };
  return map[topicId] || 'Themed Backdrop';
}