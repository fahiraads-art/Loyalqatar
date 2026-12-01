export interface CategorySeed {
  id: string;
  en: string;
  ar: string;
}

export interface ZoneSeed {
  id: string;
  en: string;
  ar: string;
  fee: number;
  eta: number;
}

export interface StoreSeed {
  id: string;
  categoryId: string;
  en: string;
  ar: string;
  rating: number;
  eta: number;
}

export interface ProductSeed {
  id: string;
  storeId: string;
  en: string;
  ar: string;
  price: number;
}

export interface DriverSeed {
  id: string;
  name: string;
  vehicle: "bike" | "car";
  zoneId: string | null;
  offline: boolean;
}

export const RIDE_MS = 30_000;
export const DEMO_STEP_MS = 7_000;
export const PROMO_CODE = "LOYAL10";
export const PROMO_RATE = 0.1;
export const PROMO_CAP_QAR = 20;

export const SEED_CATEGORIES: CategorySeed[] = [
  { id: "food", en: "Restaurants", ar: "مطاعم" },
  { id: "grocery", en: "Grocery", ar: "بقالة" },
  { id: "pharmacy", en: "Pharmacy", ar: "صيدلية" },
  { id: "flowers", en: "Flowers", ar: "ورد" },
  { id: "electronics", en: "Electronics", ar: "إلكترونيات" },
  { id: "gifts", en: "Gifts", ar: "هدايا" },
  { id: "pets", en: "Pet care", ar: "مستلزمات الحيوانات" },
];

export const SEED_ZONES: ZoneSeed[] = [
  { id: "westbay", en: "West Bay", ar: "الخليج الغربي", fee: 7, eta: 30 },
  { id: "pearl", en: "The Pearl", ar: "اللؤلؤة", fee: 8, eta: 35 },
  { id: "lusail", en: "Lusail", ar: "لوسيل", fee: 10, eta: 40 },
  { id: "sadd", en: "Al Sadd", ar: "السد", fee: 6, eta: 25 },
  { id: "msheireb", en: "Msheireb", ar: "مشيرب", fee: 6, eta: 25 },
  { id: "wakra", en: "Al Wakra", ar: "الوكرة", fee: 12, eta: 50 },
  { id: "oldairport", en: "Old Airport", ar: "المطار القديم", fee: 8, eta: 30 },
  { id: "rayyan", en: "Al Rayyan", ar: "الريان", fee: 10, eta: 40 },
];

export const SEED_STORES: StoreSeed[] = [
  { id: "s1", categoryId: "food", en: "Al Sultan Kitchen", ar: "مطبخ السلطان", rating: 4.6, eta: 30 },
  { id: "s2", categoryId: "food", en: "Karak Corner", ar: "ركن الكرك", rating: 4.5, eta: 20 },
  { id: "s3", categoryId: "grocery", en: "Qatar Fresh Market", ar: "سوق قطر الطازج", rating: 4.7, eta: 35 },
  { id: "s4", categoryId: "pharmacy", en: "Bayt Pharmacy", ar: "صيدلية بيت", rating: 4.8, eta: 25 },
  { id: "s5", categoryId: "flowers", en: "Zahra Flowers", ar: "زهرة للورد", rating: 4.6, eta: 40 },
  { id: "s6", categoryId: "electronics", en: "Tech Corner", ar: "ركن التقنية", rating: 4.4, eta: 45 },
  { id: "s7", categoryId: "gifts", en: "Gift Souq", ar: "سوق الهدايا", rating: 4.5, eta: 40 },
  { id: "s8", categoryId: "pets", en: "Paws Doha", ar: "باوز الدوحة", rating: 4.7, eta: 35 },
];

export const SEED_PRODUCTS: ProductSeed[] = [
  { id: "p1", storeId: "s1", en: "Chicken Machboos", ar: "مجبوس دجاج", price: 28 },
  { id: "p2", storeId: "s1", en: "Lamb Harees", ar: "هريس لحم", price: 24 },
  { id: "p3", storeId: "s1", en: "Mixed Grill Platter", ar: "مشاوي مشكلة", price: 62 },
  { id: "p4", storeId: "s2", en: "Karak Chai", ar: "شاي كرك", price: 3 },
  { id: "p5", storeId: "s2", en: "Cheese Paratha", ar: "باراتا بالجبن", price: 8 },
  { id: "p6", storeId: "s2", en: "Chapati Roll", ar: "رول شباتي", price: 12 },
  { id: "p7", storeId: "s3", en: "Fresh Milk, 1 L", ar: "حليب طازج، 1 لتر", price: 7.5 },
  { id: "p8", storeId: "s3", en: "Khalas Dates, 1 kg", ar: "تمر خلاص، 1 كجم", price: 35 },
  { id: "p9", storeId: "s3", en: "Basmati Rice, 5 kg", ar: "أرز بسمتي، 5 كجم", price: 38 },
  { id: "p10", storeId: "s3", en: "Eggs, tray of 12", ar: "بيض، 12 حبة", price: 14 },
  { id: "p11", storeId: "s4", en: "Vitamin D3 Tablets", ar: "أقراص فيتامين د3", price: 29 },
  { id: "p12", storeId: "s4", en: "Hand Sanitizer, 250 ml", ar: "معقم أيدي، 250 مل", price: 12 },
  { id: "p13", storeId: "s4", en: "Sunscreen SPF 50", ar: "واقي شمس SPF 50", price: 45 },
  { id: "p14", storeId: "s5", en: "Red Roses, 12 stems", ar: "ورد جوري، 12 ساق", price: 120 },
  { id: "p15", storeId: "s5", en: "Mixed Seasonal Bouquet", ar: "باقة موسمية", price: 150 },
  { id: "p16", storeId: "s6", en: "USB-C Cable, 1 m", ar: "كابل USB-C، 1 متر", price: 25 },
  { id: "p17", storeId: "s6", en: "Wireless Earbuds", ar: "سماعات لاسلكية", price: 189 },
  { id: "p18", storeId: "s6", en: "Power Bank, 10,000 mAh", ar: "شاحن متنقل، 10000 مللي أمبير", price: 99 },
  { id: "p19", storeId: "s7", en: "Oud Gift Set", ar: "طقم هدية عود", price: 220 },
  { id: "p20", storeId: "s7", en: "Gift Wrapping", ar: "تغليف هدايا", price: 15 },
  { id: "p21", storeId: "s8", en: "Dry Cat Food, 2 kg", ar: "طعام جاف للقطط، 2 كجم", price: 58 },
  { id: "p22", storeId: "s8", en: "Dog Chew Toy", ar: "لعبة مضغ للكلاب", price: 22 },
];

export const SEED_DRIVERS: DriverSeed[] = [
  { id: "d1", name: "Ahmed K.", vehicle: "bike", zoneId: "westbay", offline: false },
  { id: "d2", name: "Rahul M.", vehicle: "bike", zoneId: "msheireb", offline: false },
  { id: "d3", name: "Faisal A.", vehicle: "car", zoneId: "lusail", offline: false },
  { id: "d4", name: "Sajid P.", vehicle: "bike", zoneId: "sadd", offline: false },
  { id: "d5", name: "Nabeel T.", vehicle: "car", zoneId: "pearl", offline: true },
  { id: "d6", name: "Yusuf H.", vehicle: "bike", zoneId: "oldairport", offline: false },
];
