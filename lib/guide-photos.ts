// Photos on the guide pages' cards (Sharon, Dec 14 2026). Museum cards show the
// place itself; birthday cards show stock food and gift photos, never the brand.
// Files are our own resized copies. Every entry is either an Unsplash photo (free
// licence), CC BY 4.0 / CC BY-SA 4.0 or public domain, and the card always prints the credit.
// Photos fill the frame at their own proportions (Sharon, Dec 14 2026); the credit
// says when the edges are trimmed.
export type GuidePhoto = {
  file: string;
  width: number;
  height: number;
  alt: string;
  author: string;
  source: string;
  // Which part stays in view when the edges are trimmed (default: the centre).
  position?: string;
  licence: 'Unsplash' | 'CC BY 4.0' | 'CC BY-SA 4.0' | 'Public domain';
};

export const MUSEUM_PHOTOS = {
  "fort-york": { file: '/guides/museums/fort-york.jpg', width: 960, height: 510, alt: "Costumed performers in front of the brick barracks at Fort York", author: "Mhsheikholeslami", source: "https://commons.wikimedia.org/wiki/File:Fort_York_National_Historic_Site_of_Canada-Toronto-Ontario-_3677-20150803.jpg", licence: 'CC BY-SA 4.0' },
  "spadina-museum": { file: '/guides/museums/spadina-museum.jpg', width: 720, height: 480, alt: "Spadina House, the mansion that holds Spadina Museum", author: "Maksim Sokolov (Maxergon)", source: "https://commons.wikimedia.org/wiki/File:Spadina_House,_Toronto.jpg", licence: 'CC BY-SA 4.0' },
  "colborne-lodge": { file: '/guides/museums/colborne-lodge.jpg', width: 960, height: 540, alt: "Colborne Lodge among autumn trees in High Park", author: "Peter Broster", source: "https://commons.wikimedia.org/wiki/File:Colborne_Lodge_2.jpg", licence: 'CC BY-SA 4.0' },
  "mackenzie-house": { file: '/guides/museums/mackenzie-house.jpg', width: 720, height: 540, alt: "The printshop at Mackenzie House", author: "Ziko", source: "https://commons.wikimedia.org/wiki/File:201708_Mackenzie_House_12.jpg", licence: 'CC BY-SA 4.0' },
  "gibson-house": { file: '/guides/museums/gibson-house.jpg', width: 720, height: 540, alt: "Gibson House, a red brick farmhouse behind a picket fence", author: "Oaktree b", source: "https://commons.wikimedia.org/wiki/File:Gibon_House_view_from_front.jpg", licence: 'CC BY-SA 4.0' },
  "montgomerys-inn": { file: '/guides/museums/montgomerys-inn.jpg', width: 960, height: 553, alt: "Montgomery's Inn, a stone inn on Dundas Street West", author: "JosephIWMolto", source: "https://commons.wikimedia.org/wiki/File:EtobicokeIslingtonHistoricMontgomerysInn.JPG", licence: 'Public domain' },
  "scarborough-museum": { file: '/guides/museums/scarborough-museum.jpg', width: 720, height: 540, alt: "Cornell House, a white wooden farmhouse at Scarborough Museum", author: "Leventio", source: "https://commons.wikimedia.org/wiki/File:Cornell_House.jpg", licence: 'CC BY-SA 4.0' },
  "todmorden-mills": { file: '/guides/museums/todmorden-mills.jpg', width: 720, height: 540, alt: "A heritage cottage at Todmorden Mills", author: "Alaney2k", source: "https://commons.wikimedia.org/wiki/File:Todmorden_regency_2016.jpg", licence: 'CC BY-SA 4.0' },
  "power-plant": { file: '/guides/museums/power-plant.jpg', width: 720, height: 480, alt: "The Power Plant gallery and its brick smokestack", author: "Canmenwalker", source: "https://commons.wikimedia.org/wiki/File:The_Power_Plant_Toronto_2023.jpg", licence: 'CC BY 4.0' },
  "gardiner-museum": { file: '/guides/museums/gardiner-museum.jpg', width: 602, height: 720, position: '50% 45%', alt: "A painted Italian dish from the 1520s at the Gardiner Museum", author: "Julie Gerard", source: "https://commons.wikimedia.org/wiki/File:%22Dish_with_a_putto_(winged_infant)%22.pdf", licence: 'CC BY-SA 4.0' },
  "moca": { file: '/guides/museums/moca.jpg', width: 720, height: 540, alt: "The MOCA building on a sunny day", author: "Canmenwalker", source: "https://commons.wikimedia.org/wiki/File:Museum_of_Contemporary_Art_Toronto_2025.JPG", licence: 'CC BY 4.0' },
  "bata-shoe-museum": { file: '/guides/museums/bata-shoe-museum.jpg', width: 720, height: 540, alt: "The Bata Shoe Museum building on Bloor Street", author: "Canmenwalker", source: "https://commons.wikimedia.org/wiki/File:Bata_Shoes_Museum_2023.jpg", licence: 'CC BY 4.0' },
  "market-gallery": { file: '/guides/museums/market-gallery.jpg', width: 720, height: 540, alt: "St. Lawrence Market, home of the Market Gallery", author: "tommao wang", source: "https://unsplash.com/photos/M-U02i4nAzk", licence: 'Unsplash' },
  "university-college": { file: '/guides/museums/university-college.jpg', width: 720, height: 540, alt: "University College at the University of Toronto", author: "Jason Ng", source: "https://unsplash.com/photos/BPmvbX6BONo", licence: 'Unsplash' },
  "rom": { file: '/guides/museums/rom.jpg', width: 720, height: 540, alt: "The glass and metal Crystal at the Royal Ontario Museum", author: "Sophia Noelle", source: "https://unsplash.com/photos/ol6Mh11j3Jk", licence: 'Unsplash' },
  "ago": { file: '/guides/museums/ago.jpg', width: 720, height: 540, alt: "The wood and glass gallery inside the Art Gallery of Ontario", author: "Donna Lay", source: "https://unsplash.com/photos/aZyj04Pl-Mo", licence: 'Unsplash' },
  "aga-khan-museum": { file: '/guides/museums/aga-khan-museum.jpg', width: 720, height: 540, alt: "The white stone Aga Khan Museum beside a reflecting pool", author: "Ray Gao", source: "https://unsplash.com/photos/fvgCeVE4DiQ", licence: 'Unsplash' },
} satisfies Record<string, GuidePhoto>;

export const BIRTHDAY_PHOTOS = {
  "cake": { file: '/guides/birthday/cake.jpg', width: 720, height: 480, alt: "Slice of sprinkle cake on a plate", author: "Coco Tafoya", source: "https://unsplash.com/photos/hvsGmHIg2U4", licence: 'Unsplash' },
  "brownie": { file: '/guides/birthday/brownie.jpg', width: 720, height: 480, alt: "Stack of chocolate brownies", author: "iMattSmart", source: "https://unsplash.com/photos/bXZIlwRNpvE", licence: 'Unsplash' },
  "chocolate-fondant": { file: '/guides/birthday/chocolate-fondant.jpg', width: 720, height: 480, alt: "Chocolate fondant with berries", author: "Agatha Landau", source: "https://unsplash.com/photos/c7HWa_9qpmo", licence: 'Unsplash' },
  "pancakes": { file: '/guides/birthday/pancakes.jpg', width: 720, height: 480, alt: "Stack of pancakes with blueberries", author: "Calum Lewis", source: "https://unsplash.com/photos/8Nc_oQsc2qQ", licence: 'Unsplash' },
  "bagels": { file: '/guides/birthday/bagels.jpg', width: 720, height: 480, alt: "Bagels with different toppings", author: "Vicky Ng", source: "https://unsplash.com/photos/lIQRPsA43tw", licence: 'Unsplash' },
  "cinnamon-buns": { file: '/guides/birthday/cinnamon-buns.jpg', width: 720, height: 480, alt: "Cinnamon bun with icing", author: "Rexi Pratama", source: "https://unsplash.com/photos/qm7hrKF6lq0", licence: 'Unsplash' },
  "churros": { file: '/guides/birthday/churros.jpg', width: 720, height: 480, alt: "Churros on a plate", author: "Félix Girault", source: "https://unsplash.com/photos/F_eguwdnmNo", licence: 'Unsplash' },
  "berry-smoothie": { file: '/guides/birthday/berry-smoothie.jpg', width: 720, height: 480, alt: "Berry smoothie in a glass", author: "Denis", source: "https://unsplash.com/photos/hsTwPUzFegQ", licence: 'Unsplash' },
  "frozen-yogurt": { file: '/guides/birthday/frozen-yogurt.jpg', width: 720, height: 480, alt: "Cup of frozen yogurt with strawberries", author: "David Trinks", source: "https://unsplash.com/photos/p9D4LTQnbvY", licence: 'Unsplash' },
  "slush-drinks": { file: '/guides/birthday/slush-drinks.jpg', width: 720, height: 480, alt: "Three colourful slush drinks", author: "joe boshra", source: "https://unsplash.com/photos/okYPWVn9wGk", licence: 'Unsplash' },
  "lattice-pie": { file: '/guides/birthday/lattice-pie.jpg', width: 720, height: 480, alt: "Pie with a lattice crust", author: "Danil Aksenov", source: "https://unsplash.com/photos/bkXzABDt08Q", licence: 'Unsplash' },
  "pasta": { file: '/guides/birthday/pasta.jpg', width: 720, height: 480, alt: "Bowl of penne in tomato sauce", author: "Orkun Orcan", source: "https://unsplash.com/photos/w0GyGNyGo6Y", licence: 'Unsplash' },
  "cheesecake": { file: '/guides/birthday/cheesecake.jpg', width: 720, height: 480, alt: "Slice of cheesecake with berries", author: "Kofi Okyere", source: "https://unsplash.com/photos/xx1USWIvIFc", licence: 'Unsplash' },
  "chocolate-cake-ice-cream": { file: '/guides/birthday/chocolate-cake-ice-cream.jpg', width: 720, height: 480, alt: "Warm chocolate cake with ice cream", author: "American Heritage Chocolate", source: "https://unsplash.com/photos/8lPKzLSWNgM", licence: 'Unsplash' },
  "soft-pretzel": { file: '/guides/birthday/soft-pretzel.jpg', width: 720, height: 480, alt: "Soft pretzel with salt on a wooden table", author: "Daniel Schludi", source: "https://unsplash.com/photos/l5lCxvZfwcQ", licence: 'Unsplash' },
  "makeup-brush": { file: '/guides/birthday/makeup-brush.jpg', width: 720, height: 480, alt: "Makeup brush on coral powder", author: "Denisa Rama", source: "https://unsplash.com/photos/BuPHrr4rbR0", licence: 'Unsplash' },
  "iced-coffee": { file: '/guides/birthday/iced-coffee.jpg', width: 720, height: 480, alt: "Iced coffee in a glass", author: "Demi DeHerrera", source: "https://unsplash.com/photos/L-sm1B4L1Ns", licence: 'Unsplash' },
  "donuts": { file: '/guides/birthday/donuts.jpg', width: 720, height: 480, alt: "Box of assorted donuts", author: "Annie Spratt", source: "https://unsplash.com/photos/EACvtuV2k2E", licence: 'Unsplash' },
  "mango-smoothie": { file: '/guides/birthday/mango-smoothie.jpg', width: 720, height: 480, alt: "Mango smoothie beside fresh mangoes", author: "Julia Zyablova", source: "https://unsplash.com/photos/KlVIYmGVRQ8", licence: 'Unsplash' },
  "croissants": { file: '/guides/birthday/croissants.jpg', width: 720, height: 480, alt: "Fresh croissants", author: "Conor Brown", source: "https://unsplash.com/photos/sqkXyyj4WdE", licence: 'Unsplash' },
  "cream-jar": { file: '/guides/birthday/cream-jar.jpg', width: 720, height: 480, alt: "Open jar of white cream on a rock", author: "Eveling Salazar", source: "https://unsplash.com/photos/VRnf9ErHwUE", licence: 'Unsplash' },
  "breakfast": { file: '/guides/birthday/breakfast.jpg', width: 720, height: 480, alt: "Eggs, bacon, potatoes and toast", author: "Luke Tokaryk", source: "https://unsplash.com/photos/VANvc2u1eic", licence: 'Unsplash' },
  "custard-tarts": { file: '/guides/birthday/custard-tarts.jpg', width: 720, height: 480, alt: "Portuguese custard tarts", author: "Benjamin Chambon", source: "https://unsplash.com/photos/JAPQ-xs9zOc", licence: 'Unsplash' },
  "cherry-pie": { file: '/guides/birthday/cherry-pie.jpg', width: 720, height: 480, alt: "Slice of cherry pie on a plate", author: "Diliara Garifullina", source: "https://unsplash.com/photos/ftrv8LiVZso", licence: 'Unsplash' },
  "shared-table": { file: '/guides/birthday/shared-table.jpg', width: 720, height: 480, alt: "Table full of shared Chinese dishes", author: "Junliang Deng", source: "https://unsplash.com/photos/Yg8S0pACCoU", licence: 'Unsplash' },
  "truffles": { file: '/guides/birthday/truffles.jpg', width: 720, height: 480, alt: "Chocolate truffles dusted with cocoa", author: "Nico Wijaya", source: "https://unsplash.com/photos/Oq2hMv3kchU", licence: 'Unsplash' },
  "salad-lunch": { file: '/guides/birthday/salad-lunch.jpg', width: 720, height: 480, alt: "Plated lunch with a green salad", author: "Vinn Koonyosying", source: "https://unsplash.com/photos/Ul4sgxQMmHU", licence: 'Unsplash' },
} satisfies Record<string, GuidePhoto>;
