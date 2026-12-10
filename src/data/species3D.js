// 3D model configuration for the species detail viewer.
// Coral entries use museum/scan GLBs. The 12 hero species below use the
// CC0 low-poly ocean packs from 3dassets.dev.

const LOWPOLY_CAMERA = {
  position: [2.8, 1.0, 2.0],
  target: [0, 0.65, 0],
};

const lowpoly = (id, model, modelName, source, type = 'fish') => ({
  id,
  type,
  model,
  modelName,
  credit: '3D Assets',
  license: 'CC0 1.0',
  source,
  scale: 1,
  rotation: [0, 0, 0],
  position: [0, 0, 0],
  camera: LOWPOLY_CAMERA,
  placeholder: false,
});

const POLY_CAMERA = {
  position: [6.5, 1.1, 0.3],
  target: [0, 0.65, 0],
};

const polyFish = (id, model, modelName, source) => ({
  id,
  type: 'fish',
  model,
  modelName,
  credit: 'Quaternius / Poly Pizza',
  license: 'CC0 1.0',
  source,
  scale: 1,
  rotation: [0, 0, 0],
  position: [0, 0, 0],
  camera: POLY_CAMERA,
  placeholder: false,
});

export const species3DData = {
  whale: lowpoly(
    'whale',
    '/models/whale.glb',
    'Blue Whale',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-blue-whale-fe73dc4a',
    'whale',
  ),
  'sperm-whale': lowpoly(
    'sperm-whale',
    '/models/sperm-whale.glb',
    'Sperm Whale',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-sperm-whale-ba965812',
    'whale',
  ),
  orca: lowpoly(
    'orca',
    '/models/orca.glb',
    'Orca',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-orca-983c3514',
    'whale',
  ),
  shark: lowpoly(
    'shark',
    '/models/shark.glb',
    'Great White Shark',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-great-white-shark-3cb0a8f2',
    'shark',
  ),
  'whale-shark': lowpoly(
    'whale-shark',
    '/models/whale-shark.glb',
    'Whale Shark',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-whale-shark-4fb7587f',
    'shark',
  ),
  'manta-ray': lowpoly(
    'manta-ray',
    '/models/manta-ray.glb',
    'Manta Ray',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-manta-ray-fab4463c',
  ),
  turtle: lowpoly(
    'turtle',
    '/models/turtle.glb',
    'Green Sea Turtle',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-green-sea-turtle-6b07ba8e',
    'turtle',
  ),
  jellyfish: lowpoly(
    'jellyfish',
    '/models/jellyfish.glb',
    'Moon Jellyfish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-moon-jellyfish-cdc08d19',
    'jellyfish',
  ),
  anglerfish: lowpoly(
    'anglerfish',
    '/models/anglerfish.glb',
    'Anglerfish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-anglerfish-b6ecb869',
    'anglerfish',
  ),
  'colossal-squid': lowpoly(
    'colossal-squid',
    '/models/colossal-squid.glb',
    'Giant Squid',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-giant-squid-54115d2b',
  ),
  'common-octopus': lowpoly(
    'common-octopus',
    '/models/common-octopus.glb',
    'Common Octopus',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-common-octopus-eb5e58ed',
  ),
  seahorse: lowpoly(
    'seahorse',
    '/models/seahorse.glb',
    'Big-belly Seahorse',
    'https://3dassets.dev/assets/ocean-giants-kit-big-belly-seahorse-684786b9',
  ),

  'humpback-whale': lowpoly(
    'humpback-whale',
    '/models/humpback-whale.glb',
    'Humpback Whale',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-humpback-whale-16525751',
    'whale',
  ),
  'beluga-whale': lowpoly(
    'beluga-whale',
    '/models/beluga-whale.glb',
    'Beluga Whale',
    'https://3dassets.dev/assets/ocean-giants-kit-beluga-whale-5e58750f',
    'whale',
  ),
  narwhal: lowpoly(
    'narwhal',
    '/models/narwhal.glb',
    'Narwhal',
    'https://3dassets.dev/assets/ocean-giants-kit-narwhal-c38c4037',
    'whale',
  ),
  'bottlenose-dolphin': lowpoly(
    'bottlenose-dolphin',
    '/models/bottlenose-dolphin.glb',
    'Bottlenose Dolphin',
    'https://3dassets.dev/assets/ocean-giants-kit-bottlenose-dolphin-7c58b8e8',
    'whale',
  ),
  'california-sea-lion': lowpoly(
    'california-sea-lion',
    '/models/california-sea-lion.glb',
    'California Sea Lion',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-california-sea-lion-58ed43ba',
  ),
  'harbor-seal': lowpoly(
    'harbor-seal',
    '/models/harbor-seal.glb',
    'Harbour Seal',
    'https://3dassets.dev/assets/ocean-giants-kit-harbour-seal-7ee4abc0',
  ),
  'sea-otter': lowpoly(
    'sea-otter',
    '/models/sea-otter.glb',
    'Sea Otter',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-sea-otter-floating-27352205',
  ),
  dugong: lowpoly(
    'dugong',
    '/models/dugong.glb',
    'Dugong',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-dugong-1866fb5e',
  ),
  'emperor-penguin': lowpoly(
    'emperor-penguin',
    '/models/emperor-penguin.glb',
    'Emperor Penguin',
    'https://3dassets.dev/assets/ocean-giants-kit-emperor-penguin-9aef6ed3',
  ),
  'grey-reef-shark': lowpoly(
    'grey-reef-shark',
    '/models/grey-reef-shark.glb',
    'Grey Reef Shark',
    'https://3dassets.dev/assets/ocean-giants-kit-grey-reef-shark-852affb2',
    'shark',
  ),
  'blacktip-reef-shark': lowpoly(
    'blacktip-reef-shark',
    '/models/blacktip-reef-shark.glb',
    'Blacktip Reef Shark',
    'https://3dassets.dev/assets/ocean-giants-kit-blacktip-reef-shark-8d095121',
    'shark',
  ),
  'loggerhead-turtle': lowpoly(
    'loggerhead-turtle',
    '/models/loggerhead-turtle.glb',
    'Loggerhead Turtle',
    'https://3dassets.dev/assets/ocean-giants-kit-loggerhead-turtle-3bc323f1',
    'turtle',
  ),

  'staghorn-coral': lowpoly(
    'staghorn-coral',
    '/models/staghorn-coral.glb',
    'Staghorn Coral',
    'https://3dassets.dev/assets/underwater-reef-worlds-staghorn-coral-e5544335',
    'coral',
  ),
  'brain-coral': lowpoly(
    'brain-coral',
    '/models/brain-coral.glb',
    'Brain Coral',
    'https://3dassets.dev/assets/underwater-reef-worlds-brain-coral-97992b75',
    'coral',
  ),
  'table-coral': lowpoly(
    'table-coral',
    '/models/table-coral.glb',
    'Table Coral',
    'https://3dassets.dev/assets/underwater-reef-worlds-table-coral-3098a08a',
    'coral',
  ),
  'sea-fan-coral': lowpoly(
    'sea-fan-coral',
    '/models/sea-fan-coral.glb',
    'Sea Fan Coral',
    'https://3dassets.dev/assets/underwater-reef-worlds-sea-fan-b04ba116',
    'coral',
  ),
  'mushroom-coral': lowpoly(
    'mushroom-coral',
    '/models/mushroom-coral.glb',
    'Mushroom Coral',
    'https://3dassets.dev/assets/underwater-reef-worlds-mushroom-coral-b0a689fd',
    'coral',
  ),
  'bubble-coral': lowpoly(
    'bubble-coral',
    '/models/bubble-coral.glb',
    'Bubble Coral',
    'https://3dassets.dev/assets/underwater-reef-worlds-bubble-coral-decc40e3',
    'coral',
  ),
  'giant-clam': lowpoly(
    'giant-clam',
    '/models/giant-clam.glb',
    'Giant Clam',
    'https://3dassets.dev/assets/underwater-reef-worlds-giant-clam-5797f506',
  ),
  'sea-urchin': lowpoly(
    'sea-urchin',
    '/models/sea-urchin.glb',
    'Sea Urchin',
    'https://3dassets.dev/assets/underwater-reef-worlds-sea-urchin-44b44c12',
  ),
  nudibranch: lowpoly(
    'nudibranch',
    '/models/nudibranch.glb',
    'Nudibranch',
    'https://3dassets.dev/assets/underwater-reef-worlds-nudibranch-e11ba8aa',
  ),
  'sea-cucumber': lowpoly(
    'sea-cucumber',
    '/models/sea-cucumber.glb',
    'Sea Cucumber',
    'https://3dassets.dev/assets/underwater-reef-worlds-sea-cucumber-8921002a',
  ),
  'spiny-lobster': lowpoly(
    'spiny-lobster',
    '/models/spiny-lobster.glb',
    'Spiny Lobster',
    'https://3dassets.dev/assets/underwater-reef-worlds-spiny-lobster-d5baa94c',
  ),
  grouper: lowpoly(
    'grouper',
    '/models/grouper.glb',
    'Grouper',
    'https://3dassets.dev/assets/underwater-reef-worlds-grouper-a2217959',
  ),

  'bluefin-tuna': lowpoly(
    'bluefin-tuna',
    '/models/bluefin-tuna.glb',
    'Bluefin Tuna',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-bluefin-tuna-bccc7e93',
  ),
  'swordfish': lowpoly(
    'swordfish',
    '/models/swordfish.glb',
    'Swordfish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-swordfish-99498cb7',
  ),
  'barracuda': lowpoly(
    'barracuda',
    '/models/barracuda.glb',
    'Barracuda',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-barracuda-6583ed54',
  ),
  'flying-fish': lowpoly(
    'flying-fish',
    '/models/flying-fish.glb',
    'Flying Fish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-flying-fish-ddebc6f7',
  ),
  'ocean-sunfish': lowpoly(
    'ocean-sunfish',
    '/models/ocean-sunfish.glb',
    'Ocean Sunfish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-ocean-sunfish-ad65cc8b',
  ),
  'basking-shark': lowpoly(
    'basking-shark',
    '/models/basking-shark.glb',
    'Basking Shark',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-basking-shark-89a00fe1',
    'shark',
  ),
  'tiger-shark': lowpoly(
    'tiger-shark',
    '/models/tiger-shark.glb',
    'Tiger Shark',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-tiger-shark-0de97360',
    'shark',
  ),
  'hammerhead-shark': lowpoly(
    'hammerhead-shark',
    '/models/hammerhead-shark.glb',
    'Scalloped Hammerhead',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-scalloped-hammerhead-5ec42bda',
    'shark',
  ),
  'eagle-ray': lowpoly(
    'eagle-ray',
    '/models/eagle-ray.glb',
    'Eagle Ray',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-eagle-ray-c5cabcdb',
  ),
  'stingray': lowpoly(
    'stingray',
    '/models/stingray.glb',
    'Southern Stingray',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-southern-stingray-a3bd4c7a',
  ),
  'nurse-shark': lowpoly(
    'nurse-shark',
    '/models/nurse-shark.glb',
    'Nurse Shark',
    'https://3dassets.dev/assets/ocean-giants-kit-nurse-shark-4b188028',
    'shark',
  ),
  'lemon-shark': lowpoly(
    'lemon-shark',
    '/models/lemon-shark.glb',
    'Lemon Shark',
    'https://3dassets.dev/assets/ocean-giants-kit-lemon-shark-d16e8edd',
    'shark',
  ),
  'pilot-whale': lowpoly(
    'pilot-whale',
    '/models/pilot-whale.glb',
    'Pilot Whale',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-pilot-whale-d80d7425',
    'whale',
  ),
  'marlin': lowpoly(
    'marlin',
    '/models/marlin.glb',
    'Blue Marlin',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-blue-marlin-89ff265c',
  ),
  'dolphinfish': lowpoly(
    'dolphinfish',
    '/models/dolphinfish.glb',
    'Mahi-mahi',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-mahi-mahi-65ecf8f3',
  ),
  'king-penguin': lowpoly(
    'king-penguin',
    '/models/king-penguin.glb',
    'King Penguin',
    'https://3dassets.dev/assets/ocean-giants-kit-king-penguin-72eebae3',
  ),
  'penguin': lowpoly(
    'penguin',
    '/models/penguin.glb',
    'Gentoo Penguin',
    'https://3dassets.dev/assets/ocean-giants-kit-gentoo-penguin-ae489c9e',
  ),
  'grey-seal': lowpoly(
    'grey-seal',
    '/models/grey-seal.glb',
    'Grey Seal',
    'https://3dassets.dev/assets/ocean-giants-kit-grey-seal-c5e1176b',
  ),
  'elephant-seal': lowpoly(
    'elephant-seal',
    '/models/elephant-seal.glb',
    'Elephant Seal',
    'https://3dassets.dev/assets/ocean-giants-kit-elephant-seal-2563d33a',
  ),
  'hawksbill-turtle': lowpoly(
    'hawksbill-turtle',
    '/models/hawksbill-turtle.glb',
    'Hawksbill Sea Turtle',
    'https://3dassets.dev/assets/ocean-giants-kit-hawksbill-turtle-f09f91bd',
    'turtle',
  ),
  'leatherback-turtle': lowpoly(
    'leatherback-turtle',
    '/models/leatherback-turtle.glb',
    'Leatherback Turtle',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-leatherback-turtle-5a06e8a2',
    'turtle',
  ),
  'spinner-dolphin': lowpoly(
    'spinner-dolphin',
    '/models/spinner-dolphin.glb',
    'Spinner Dolphin',
    'https://3dassets.dev/assets/ocean-giants-kit-spinner-dolphin-c9600d6b',
    'whale',
  ),
  'rissos-dolphin': lowpoly(
    'rissos-dolphin',
    '/models/rissos-dolphin.glb',
    'Risso’s Dolphin',
    'https://3dassets.dev/assets/ocean-giants-kit-risso-dolphin-45072853',
    'whale',
  ),
  'green-sea-turtle': lowpoly(
    'green-sea-turtle',
    '/models/green-sea-turtle.glb',
    'Green Sea Turtle',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-green-sea-turtle-6b07ba8e',
    'turtle',
  ),
  'starfish': lowpoly(
    'starfish',
    '/models/starfish.glb',
    'Five-arm Starfish',
    'https://3dassets.dev/assets/underwater-reef-worlds-five-arm-star-c2c49894',
  ),
  'sea-anemone': lowpoly(
    'sea-anemone',
    '/models/sea-anemone.glb',
    'Giant Anemone',
    'https://3dassets.dev/assets/underwater-reef-worlds-giant-anemone-0b05ecbd',
  ),
  'brittle-star': lowpoly(
    'brittle-star',
    '/models/brittle-star.glb',
    'Brittle Star',
    'https://3dassets.dev/assets/underwater-reef-worlds-brittle-star-00cf07c3',
  ),
  'sea-squirt': lowpoly(
    'sea-squirt',
    '/models/sea-squirt.glb',
    'Sea Squirt',
    'https://3dassets.dev/assets/underwater-reef-worlds-sea-squirts-4a41bb5e',
  ),
  'hermit-crab': lowpoly(
    'hermit-crab',
    '/models/hermit-crab.glb',
    'Hermit Crab',
    'https://3dassets.dev/assets/underwater-reef-worlds-hermit-crab-176540c1',
  ),
  'sponge': lowpoly(
    'sponge',
    '/models/sponge.glb',
    'Barrel Sponge',
    'https://3dassets.dev/assets/underwater-reef-worlds-barrel-sponge-c7fea4e1',
  ),
  'giant-tube-worm': lowpoly(
    'giant-tube-worm',
    '/models/giant-tube-worm.glb',
    'Giant Tube Worm',
    'https://3dassets.dev/assets/underwater-reef-worlds-tube-worms-096f75c2',
  ),
  'feather-duster-worm': lowpoly(
    'feather-duster-worm',
    '/models/feather-duster-worm.glb',
    'Feather Duster Worm',
    'https://3dassets.dev/assets/underwater-reef-worlds-feather-duster-worms-5c81acb7',
  ),
  'sea-pen': lowpoly(
    'sea-pen',
    '/models/sea-pen.glb',
    'Sea Pen',
    'https://3dassets.dev/assets/underwater-reef-worlds-sea-pen-6b51a06f',
  ),
  'sea-lettuce': lowpoly(
    'sea-lettuce',
    '/models/sea-lettuce.glb',
    'Sea Lettuce',
    'https://3dassets.dev/assets/underwater-reef-worlds-sea-lettuce-9e95e4af',
  ),
  'coralline-algae': lowpoly(
    'coralline-algae',
    '/models/coralline-algae.glb',
    'Coralline Algae',
    'https://3dassets.dev/assets/underwater-reef-worlds-coralline-crust-0fad2e51',
  ),
  'kelp': lowpoly(
    'kelp',
    '/models/kelp.glb',
    'Giant Kelp',
    'https://3dassets.dev/assets/underwater-reef-worlds-giant-kelp-b66c1422',
  ),
  'vampire-squid': lowpoly(
    'vampire-squid',
    '/models/vampire-squid.glb',
    'Vampire Squid',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-vampire-squid-b6524bb7',
  ),
  'portuguese-man-of-war': lowpoly(
    'portuguese-man-of-war',
    '/models/portuguese-man-of-war.glb',
    'Portuguese Man-of-War',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-portuguese-man-o-war-6b94147a',
  ),
  'viperfish': lowpoly(
    'viperfish',
    '/models/viperfish.glb',
    'Viperfish',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-viperfish-5d0b8a68',
  ),
  'gulper-eel': lowpoly(
    'gulper-eel',
    '/models/gulper-eel.glb',
    'Gulper Eel',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-gulper-eel-6f1ab7d8',
  ),
  'giant-isopod': lowpoly(
    'giant-isopod',
    '/models/giant-isopod.glb',
    'Giant Isopod',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-giant-isopod-024a92ce',
  ),
  'fin-whale': lowpoly(
    'fin-whale',
    '/models/fin-whale.glb',
    'Fin Whale',
    'https://3dassets.dev/assets/ocean-giants-kit-fin-whale-80318f37',
    'whale',
  ),
  'gray-whale': lowpoly(
    'gray-whale',
    '/models/gray-whale.glb',
    'Gray Whale',
    'https://3dassets.dev/assets/ocean-giants-kit-grey-whale-ef7c1f90',
    'whale',
  ),
  'leafy-seadragon': lowpoly(
    'leafy-seadragon',
    '/models/leafy-seadragon.glb',
    'Leafy Seadragon',
    'https://3dassets.dev/assets/ocean-giants-kit-leafy-seadragon-cfed69e6',
  ),
  'lions-mane-jellyfish': lowpoly(
    'lions-mane-jellyfish',
    '/models/lions-mane-jellyfish.glb',
    "Lion's Mane Jellyfish",
    'https://3dassets.dev/assets/ocean-giants-kit-lions-mane-jellyfish-71cdb2df',
    'jellyfish',
  ),
  'walrus': lowpoly(
    'walrus',
    '/models/walrus.glb',
    'Walrus',
    'https://3dassets.dev/assets/polar-tundra-and-alpine-fauna-walrus-aa4c47bd',
  ),
  'leopard-seal': lowpoly(
    'leopard-seal',
    '/models/leopard-seal.glb',
    'Leopard Seal',
    'https://3dassets.dev/assets/polar-tundra-and-alpine-fauna-leopard-seal-1ee2d907',
  ),
  'bowhead-whale': lowpoly(
    'bowhead-whale',
    '/models/bowhead-whale.glb',
    'Bowhead Whale',
    'https://3dassets.dev/assets/polar-tundra-and-alpine-fauna-bowhead-whale-372a29cb',
    'whale',
  ),
  'giant-kelp': lowpoly(
    'giant-kelp',
    '/models/kelp.glb',
    'Giant Kelp',
    'https://3dassets.dev/assets/underwater-reef-worlds-giant-kelp-b66c1422',
  ),
  'tube-sponge': lowpoly(
    'tube-sponge',
    '/models/tube-sponge.glb',
    'Tube Sponge',
    'https://3dassets.dev/assets/underwater-reef-worlds-tube-sponges-1e428d22',
  ),
  'seagrass': lowpoly(
    'seagrass',
    '/models/seagrass.glb',
    'Seagrass',
    'https://3dassets.dev/assets/underwater-reef-worlds-seagrass-patch-751962dd',
  ),
  'sargassum': lowpoly(
    'sargassum',
    '/models/sargassum.glb',
    'Sargassum',
    'https://3dassets.dev/assets/underwater-reef-worlds-sargassum-107ab5cd',
  ),
  'polar-bear': lowpoly(
    'polar-bear',
    '/models/polar-bear.glb',
    'Polar Bear',
    'https://3dassets.dev/assets/polar-tundra-and-alpine-fauna-polar-bear-5e6deeb2',
  ),
  'weddell-seal': lowpoly(
    'weddell-seal',
    '/models/weddell-seal.glb',
    'Weddell Seal',
    'https://3dassets.dev/assets/polar-tundra-and-alpine-fauna-weddell-seal-b3b439e6',
  ),
  'minke-whale': lowpoly(
    'minke-whale',
    '/models/fin-whale.glb',
    'Minke Whale (Fin Whale model)',
    'https://3dassets.dev/assets/ocean-giants-kit-fin-whale-80318f37',
    'whale',
  ),
  'weedy-seadragon': lowpoly(
    'weedy-seadragon',
    '/models/leafy-seadragon.glb',
    'Weedy Seadragon (Leafy Seadragon model)',
    'https://3dassets.dev/assets/ocean-giants-kit-leafy-seadragon-cfed69e6',
  ),
  'pygmy-seahorse': lowpoly(
    'pygmy-seahorse',
    '/models/seahorse.glb',
    'Pygmy Seahorse (Big-belly Seahorse model)',
    'https://3dassets.dev/assets/ocean-giants-kit-big-belly-seahorse-684786b9',
  ),
  'flatback-turtle': lowpoly(
    'flatback-turtle',
    '/models/green-sea-turtle.glb',
    'Flatback Turtle (Green Sea Turtle model)',
    'https://3dassets.dev/assets/open-ocean-and-deep-sea-life-green-sea-turtle-6b07ba8e',
    'turtle',
  ),
  'olive-ridley': lowpoly(
    'olive-ridley',
    '/models/loggerhead-turtle.glb',
    'Olive Ridley (Loggerhead model)',
    'https://3dassets.dev/assets/ocean-giants-kit-loggerhead-turtle-3bc323f1',
    'turtle',
  ),
  'kemps-ridley': lowpoly(
    'kemps-ridley',
    '/models/loggerhead-turtle.glb',
    'Kemp’s Ridley (Loggerhead model)',
    'https://3dassets.dev/assets/ocean-giants-kit-loggerhead-turtle-3bc323f1',
    'turtle',
  ),
  'clownfish': polyFish(
    'clownfish',
    '/models/clownfish.glb',
    'Clownfish',
    'https://poly.pizza/m/769fHo3eEB',
  ),
  'lionfish': polyFish(
    'lionfish',
    '/models/lionfish.glb',
    'Lionfish',
    'https://poly.pizza/m/czsz9Baw86',
  ),
  'butterflyfish': polyFish(
    'butterflyfish',
    '/models/butterflyfish.glb',
    'Butterfly Fish',
    'https://poly.pizza/m/s2MkBeSzGy',
  ),
  'copperband-butterflyfish': polyFish(
    'copperband-butterflyfish',
    '/models/butterflyfish.glb',
    'Butterfly Fish (representative)',
    'https://poly.pizza/m/s2MkBeSzGy',
  ),
  'yellow-tang': polyFish(
    'yellow-tang',
    '/models/yellow-tang.glb',
    'Yellow Tang',
    'https://poly.pizza/m/CrDlkPLon0',
  ),
  'blue-tang': polyFish(
    'blue-tang',
    '/models/blue-tang.glb',
    'Blue Tang',
    'https://poly.pizza/m/TQaMo8GTJl',
  ),
  'pufferfish': polyFish(
    'pufferfish',
    '/models/pufferfish.glb',
    'Puffer',
    'https://poly.pizza/m/UKHtgpxTOk',
  ),
  'boxfish': polyFish(
    'boxfish',
    '/models/boxfish.glb',
    'Cowfish (Boxfish representative)',
    'https://poly.pizza/m/VMJluStc59',
  ),
  'blobfish': polyFish(
    'blobfish',
    '/models/blobfish.glb',
    'Blobfish',
    'https://poly.pizza/m/7Jh8vsARfN',
  ),
  'parrotfish': polyFish(
    'parrotfish',
    '/models/parrotfish.glb',
    'Parrot Fish',
    'https://poly.pizza/m/lj0WFfJkbb',
  ),
  'moorish-idol': polyFish(
    'moorish-idol',
    '/models/moorish-idol.glb',
    'Moorish Idol',
    'https://poly.pizza/m/M0UX3rVvNX',
  ),
  'humphead-wrasse': polyFish(
    'humphead-wrasse',
    '/models/humphead-wrasse.glb',
    'Humphead',
    'https://poly.pizza/m/iawvpwugzX',
  ),
  'cardinalfish': polyFish(
    'cardinalfish',
    '/models/cardinalfish.glb',
    'Cardinal Fish',
    'https://poly.pizza/m/YyZyVhg2Jq',
  ),
  'red-snapper': polyFish(
    'red-snapper',
    '/models/red-snapper.glb',
    'Red Snapper',
    'https://poly.pizza/m/BRKfDKwPTv',
  ),
  'snapper': polyFish(
    'snapper',
    '/models/red-snapper.glb',
    'Red Snapper (representative)',
    'https://poly.pizza/m/BRKfDKwPTv',
  ),
  'mackerel': polyFish(
    'mackerel',
    '/models/mackerel.glb',
    'Fish Mackerel',
    'https://poly.pizza/m/uassUTYYae',
  ),
  'atlantic-mackerel': polyFish(
    'atlantic-mackerel',
    '/models/mackerel.glb',
    'Fish Mackerel (representative)',
    'https://poly.pizza/m/uassUTYYae',
  ),
  'halibut': polyFish(
    'halibut',
    '/models/flatfish.glb',
    'Flatfish (representative)',
    'https://poly.pizza/m/X5EjEA6fMF',
  ),
  'giant-grouper': polyFish(
    'giant-grouper',
    '/models/coral-grouper.glb',
    'Coral Grouper (representative)',
    'https://poly.pizza/m/Q2GNw9TRzF',
  ),
  'green-humphead-parrotfish': polyFish(
    'green-humphead-parrotfish',
    '/models/parrotfish.glb',
    'Parrot Fish (representative)',
    'https://poly.pizza/m/lj0WFfJkbb',
  ),
  'sailfin-tang': polyFish(
    'sailfin-tang',
    '/models/tang.glb',
    'Tang (representative)',
    'https://poly.pizza/m/D36zsP5ESu',
  ),
  'powder-blue-tang': polyFish(
    'powder-blue-tang',
    '/models/tang.glb',
    'Tang (representative)',
    'https://poly.pizza/m/D36zsP5ESu',
  ),
  'bicolor-dottyback': polyFish(
    'bicolor-dottyback',
    '/models/royal-gramma.glb',
    'Royal Gramma (representative)',
    'https://poly.pizza/m/e8u2OQ9Quz',
  ),
  'angelfish': polyFish(
    'angelfish',
    '/models/butterflyfish.glb',
    'Butterfly Fish (representative)',
    'https://poly.pizza/m/s2MkBeSzGy',
  ),
  coral: {
    id: 'coral',
    type: 'coral',
    model: '/models/coral.glb',
    modelName: 'Acropora cytherea',
    credit: 'Komang / Dina3D · Dinacon 2025',
    license: 'MIT',
    source: 'https://scan3d.dinacon.org/',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 0.9, 3.0], target: [0, 0.45, 0] },
    placeholder: false,
  },
  'red-coral': {
    id: 'red-coral',
    type: 'coral',
    model: '/models/red-coral.glb',
    modelName: 'Pleurocorallium niveum',
    credit: 'Smithsonian NMNH, USNM 56807',
    license: 'CC0',
    source:
      'https://www.si.edu/object/3d/corallium-sp%3A7fd1cb15-599b-44e5-8a14-579dfb749434',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 1.3, 3.4], target: [0, 0.9, 0] },
    placeholder: false,
  },
  'cold-water-coral': {
    id: 'cold-water-coral',
    type: 'coral',
    model: '/models/cold-water-coral.glb',
    modelName: 'Desmophyllum pertusum',
    credit: 'Smithsonian NMNH, USNM 1071877',
    license: 'CC0',
    source:
      'https://3d.si.edu/object/3d/lophelia-pertusa%3A212a8c08-42e9-4895-803b-2bfc54e82c22',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 1.4, 3.5], target: [0, 1.0, 0] },
    placeholder: false,
  },
  'indian-ocean-coral': {
    id: 'indian-ocean-coral',
    type: 'coral',
    model: '/models/indian-ocean-coral.glb',
    modelName: 'Porites lutea',
    credit: 'Anten / Dina3D · Dinacon 2025',
    license: 'MIT',
    source: 'https://scan3d.dinacon.org/',
    scale: 1,
    rotation: [0, 0, 0],
    position: [0, 0, 0],
    camera: { position: [0, 1.0, 3.1], target: [0, 0.5, 0] },
    placeholder: false,
  },
};

// Return a real GLB configuration only when the species has a dedicated asset.
export const getSpecies3DModel = (speciesId) => {
  const data = species3DData[speciesId];
  return data && !data.placeholder && data.model ? data : null;
};

// Helper function to get creature type from species ID
export const getCreatureType = (speciesId) => {
  const data = species3DData[speciesId];
  return data ? data.type : 'fish';
};

// Helper function to check if model is placeholder
export const isPlaceholderModel = (speciesId) => {
  const data = species3DData[speciesId];
  return data ? data.placeholder : true;
};

// Pick a sensible placeholder shape for every species, even when a dedicated
// model does not exist yet.
export const getCreatureTypeForSpecies = (species) => {
  if (!species) return 'fish';

  const data = species3DData[species.id];
  if (data) return data.type;

  if (species.category === '爬行動物') return 'turtle';
  if (species.category === '哺乳動物') return 'whale';
  if (species.category === '珊瑚礁' && species.name.includes('珊瑚')) return 'coral';

  return 'fish';
};
