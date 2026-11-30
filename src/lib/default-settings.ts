export type PaymentMethodKey = 'cash_on_delivery' | 'cash_on_pickup' | 'bank_transfer' | 'easypaisa' | 'jazzcash' | 'card';

export interface StoreSettings {
  site_name: string;
  slogan: string;
  hero_headline: string;
  hero_subtext: string;
  primary_button_label: string;
  secondary_button_label: string;
  about_text: string;
  story_intro: string;
  footer_text: string;
  announcement: string;
  contact_phone: string;
  contact_email: string;
  contact_address: string;
  whatsapp_number: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
  google_maps_url: string;
  opening_hours: Record<string, string>;
  delivery_info: string;
  pickup_enabled: boolean;
  scheduled_pickup_enabled: boolean;
  currency: string;
  tax_rate: number;
  payment_methods: Record<PaymentMethodKey, boolean>;
  online_payment_note: string;
  estimated_prep_minutes: number;
}

export const DEFAULT_HOURS: Record<string, string> = {
  Monday: 'To be confirmed',
  Tuesday: 'To be confirmed',
  Wednesday: 'To be confirmed',
  Thursday: 'To be confirmed',
  Friday: 'To be confirmed',
  Saturday: 'To be confirmed',
  Sunday: 'To be confirmed',
};

export const DEFAULT_SETTINGS: StoreSettings = {
  site_name: 'MAKAI WAKAI',
  slogan: 'ONE CORN. ENDLESS FLAVORS. UNLIMITED HAPPINESS.',
  hero_headline: "NOT JUST CORN.\nIT'S A WHOLE MOOD!",
  hero_subtext:
    'Get ready for a delicious adventure packed with creamy goodness, cheesy happiness, spicy flavors, and unforgettable bites.',
  primary_button_label: "LET'S EAT!",
  secondary_button_label: 'EXPLORE OUR FLAVORS',
  about_text:
    'Welcome to our corn-er of happiness. Makai Wakai turns humble corn into a playground of flavors, combining cheese, chicken, sauces and spices into bites with real personality.',
  story_intro: 'It all started with a little corn and a big idea.',
  footer_text:
    'A playful corn-food experience built around six unforgettable flavor personalities.',
  announcement:
    'Online ordering is open for delivery. Follow @makai_wakai for 20% off your next order.',
  contact_phone: '',
  contact_email: '',
  contact_address: '',
  whatsapp_number: '',
  instagram_url: '',
  facebook_url: '',
  tiktok_url: '',
  google_maps_url: '',
  opening_hours: DEFAULT_HOURS,
  delivery_info: '',
  pickup_enabled: false,
  scheduled_pickup_enabled: false,
  currency: 'PKR',
  tax_rate: 0,
  payment_methods: {
    cash_on_delivery: true,
    cash_on_pickup: false,
    bank_transfer: false,
    easypaisa: false,
    jazzcash: false,
    card: false,
  },
  online_payment_note:
    'Online payments stay disabled until real gateway or account details are configured by the business.',
  estimated_prep_minutes: 0,
};
