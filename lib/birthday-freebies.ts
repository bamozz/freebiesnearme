import type { BIRTHDAY_PHOTOS } from '@/lib/guide-photos';

// Offers for /toronto/birthday-freebies (SEO brief P7), read on each brand's
// own website on the lastChecked date. A recheck (every 3 months) is an edit to
// this file only: the page's "Last updated" line and the sitemap date read
// BIRTHDAY_LAST_CHECKED and never change by themselves.
export const BIRTHDAY_LAST_CHECKED = '2026-12-14';

export type BirthdayOffer = { brand: string; url: string; gift: string; how: string; photo: keyof typeof BIRTHDAY_PHOTOS };

export const NO_SIGN_UP: BirthdayOffer[] = [
  { brand: "East Side Mario's", url: "https://www.eastsidemarios.com/en/faq.html", gift: "A slice of funfetti cake with ice cream", how: "Celebrate your birthday at the restaurant. Dine in only.", photo: "cake" },
  { brand: "Moxies", url: "https://moxies.com/faq/", gift: "A complimentary treat", how: "Tell your server it's your birthday.", photo: "brownie" },
  { brand: "Chop Steakhouse & Bar", url: "https://chop.ca/contact", gift: "A complimentary dessert", how: "Tell your server it's your birthday.", photo: "chocolate-fondant" },
  { brand: "Sunset Grill", url: "https://www.sunsetgrill.ca/faq", gift: "A dessert pancake", how: "Tell your server it's your birthday.", photo: "pancakes" },
];

export const FREE_SIGN_UP: BirthdayOffer[] = [
  { brand: "Kettlemans Bagel", url: "https://www.kettlemansbagels.ca/faq/", gift: "6 bagels", how: "Join the app at least 14 days before. Valid for 2 days from your birthday.", photo: "bagels" },
  { brand: "COBS Bread", url: "https://www.cobsbread.com/pages/rewards", gift: "A cinnamon bun, plus a scone on your half birthday", how: "Join COBS Club. Valid for 14 days after your birthday.", photo: "cinnamon-buns" },
  { brand: "BarBurrito", url: "https://www.barburrito.ca/vip-new/", gift: "A Churro + Dip or an Oreo Churro", how: "Save your birth date in the app.", photo: "churros" },
  { brand: "Jugo Juice", url: "https://rewards.jugojuice.com/", gift: "A large smoothie", how: "Join Jugo Juice Rewards.", photo: "berry-smoothie" },
  { brand: "Menchie's", url: "https://www.menchies.com/mysmileage", gift: "$5 of frozen yogurt", how: "Register for My Smileage.", photo: "frozen-yogurt" },
  { brand: "7-Eleven", url: "https://www.7-eleven.ca/7rewards", gift: "A Slurpee during your birthday month", how: "Join 7REWARDS.", photo: "slush-drinks" },
  { brand: "Harvey's", url: "https://www.harveys.ca/en/sign-up.html", gift: "A pie", how: "Join the Burger Boss Club by email.", photo: "lattice-pie" },
  { brand: "East Side Mario's", url: "https://www.eastsidemarios.com/en/faq.html", gift: "A dinner pasta", how: "Sign up by email at least a week before, then show the coupon. Dine in only.", photo: "pasta" },
  { brand: "Kelseys", url: "https://www.kelseys.ca/en/faq.html", gift: "A dessert", how: "Join the Road Tripper Club by email.", photo: "cheesecake" },
  { brand: "Boston Pizza", url: "https://bostonpizza.com/en/mybp.html", gift: "A dessert, dine in", how: "Join MyBP. It shows up 7 days before your birthday.", photo: "chocolate-cake-ice-cream" },
  { brand: "Left Field Brewery", url: "https://www.leftfieldbrewery.ca/pages/fan-club", gift: "A $10 reward for beer, food or merch", how: "Join the Fan Club before your birthday. Use it up to 7 days before or after. Ages 19 and over.", photo: "soft-pretzel" },
  { brand: "Sephora", url: "https://newsroom.sephora.com/sephora-unwraps-another-year-of-beauty-with-its-2026-beauty-insider-birthday-gift-offerings/", gift: "A beauty gift set", how: "Join Beauty Insider. Free in store; online needs a $25 purchase.", photo: "makeup-brush" },
];

export const PAST_PURCHASE: BirthdayOffer[] = [
  { brand: "Starbucks", url: "https://www.starbucks.ca/terms/rewards", gift: "One drink or food item", how: "Join Starbucks Rewards at least 7 days before and make one purchase that earns Stars before your birthday each year. Green members can use it on their birthday only.", photo: "iced-coffee" },
  { brand: "Tim Hortons", url: "https://help.timhortons.ca/hc/en-ca/articles/33452510390427-What-is-a-birthday-offer", gift: "A free treat", how: "Add your birth date at least 7 days before and scan for Tims Rewards once in the last 12 months.", photo: "donuts" },
  { brand: "Booster Juice", url: "https://boosterjuice.com/en-ca/a/faq", gift: "A birthday reward", how: "Have a Booster Rewards account at least 7 days old and one purchase in the past year. Valid for 7 days.", photo: "mango-smoothie" },
  { brand: "Good Earth Coffeehouse", url: "https://goodearthcoffeehouse.com/rewards/", gift: "A medium specialty drink or a bakery item", how: "Join Good Earth Rewards and make one purchase in the 6 months before.", photo: "croissants" },
  { brand: "Kiehl's", url: "https://www.kiehls.ca/en/customer-service/rewards-terms-condition.html", gift: "A birthday gift", how: "Join My Kiehl's Rewards. Free in store if you bought something in the last 12 months.", photo: "cream-jar" },
];

export const WITH_PURCHASE: BirthdayOffer[] = [
  { brand: "Denny's", url: "https://www.dennys.ca/promotions/free-birthday-breakfast/", gift: "A Build Your Own Grand Slam breakfast", how: "Buy one beverage. Dine in on your birthday and show photo ID before you order. The Dundas location in Toronto does not take part.", photo: "breakfast" },
  { brand: "Nando's", url: "https://www.nandos.ca/faqs", gift: "A Naughty Nata", how: "Join PERi-Perks and spend at least $1 to use the reward.", photo: "custard-tarts" },
  { brand: "Jollibee", url: "https://www.jollibeefoods.com/rewards-terms", gift: "A pie", how: "Join Jollibee Rewards and order a qualifying item. Use it within 30 days of the email.", photo: "cherry-pie" },
  { brand: "Mandarin", url: "https://mandarinrestaurant.com/faqs/", gift: "A buffet lunch or dinner", how: "Sign up for the Mandarin Dish email coupon, bring photo ID and dine with 3 adults paying the buffet price.", photo: "shared-table" },
  { brand: "Lindt", url: "https://www.lindt.ca/en/eshop-offers/my-lindt-birthday-rewards", gift: "A 150 g LINDOR bag", how: "Join MyLindt and add your birthday at least a day before. Spend $20 in store or $35 online.", photo: "truffles" },
  { brand: "Elmwood Spa", url: "https://www.elmwoodspa.com/birthday", gift: "A 3 course lunch, Monday to Friday", how: "Sign up by email and book $180 or more of spa services in your birthday month.", photo: "salad-lunch" },
];

// One entry per brand: East Side Mario's has two offers on the page.
export function birthdayItemListJsonLd(): string {
  const offers = [...NO_SIGN_UP, ...FREE_SIGN_UP, ...PAST_PURCHASE, ...WITH_PURCHASE];
  const brands = offers.filter((o, i) => offers.findIndex((x) => x.brand === o.brand) === i);
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Birthday Freebies in Toronto',
    numberOfItems: brands.length,
    itemListElement: brands.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.brand, url: o.url })),
  }).replace(/</g, '\\u003c');
}
