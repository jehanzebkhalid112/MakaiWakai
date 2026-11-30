import { z } from 'zod';

export { z };

const email = z.string().trim().min(5).max(120).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address');
const phone = z.string().trim().min(7).max(20).regex(/^[0-9+\-\s()]+$/, 'Enter a valid phone number');

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone: phone.optional().or(z.literal('')),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({ email, password: z.string().min(1) });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({ token: z.string().min(10), password: z.string().min(8).max(100) });

export const cartItemSchema = z.object({
  productId: z.number().int().positive(),
  variantId: z.number().int().positive().nullable().optional(),
  optionValueIds: z.array(z.number().int().positive()).optional(),
  quantity: z.number().int().min(1).max(30),
  instructions: z.string().max(500).optional(),
  customLabel: z.string().trim().max(120).optional(),
  spice: z.string().trim().max(60).optional(),
});

export const checkoutSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(40),
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    phone,
    email,
  }),
  orderType: z.enum(['delivery', 'pickup']),
  address: z.object({
    city: z.string().trim().max(80).default(''),
    area: z.string().trim().max(120).default(''),
    street: z.string().trim().max(200).default(''),
    house: z.string().trim().max(80).default(''),
    instructions: z.string().trim().max(300).optional(),
  }).default({ city: '', area: '', street: '', house: '' }),
  pickupAt: z.string().max(50).optional(),
  paymentMethod: z.enum(['cash_on_delivery', 'cash_on_pickup', 'bank_transfer', 'easypaisa', 'jazzcash', 'card']),
  couponCode: z.string().trim().max(30).optional(),
  notes: z.string().trim().max(500).optional(),
  idempotencyKey: z.string().trim().min(8).max(100),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone: phone.optional().or(z.literal('')),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(2000),
});

export const newsletterSchema = z.object({
  email,
  consent: z.literal(true),
});

export const reviewSchema = z.object({
  productId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(10).max(1000),
});

export const trackSchema = z.object({
  orderNumber: z.string().trim().min(5).max(40),
  phone,
});

export const addressSchema = z.object({
  label: z.string().trim().max(40).default('Home'),
  fullName: z.string().trim().min(2).max(80),
  phone,
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(80),
  area: z.string().trim().max(120).optional(),
  postalCode: z.string().trim().max(20).optional(),
  isDefault: z.boolean().optional(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  flavorId: z.number().int().positive().nullable().optional(),
  categoryId: z.number().int().positive().nullable().optional(),
  shortDescription: z.string().max(300).optional(),
  description: z.string().max(3000).optional(),
  image: z.string().max(500).optional(),
  gallery: z.array(z.string().max(500)).optional(),
  price: z.number().min(0).nullable(),
  compareAt: z.number().min(0).nullable().optional(),
  isAvailable: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  trackInventory: z.boolean().optional(),
  stockQty: z.number().int().min(0).optional(),
  spiceLevel: z.string().max(60).optional(),
  ingredients: z.string().max(1000).optional(),
  allergens: z.string().max(1000).optional(),
  nutrition: z.string().max(1000).optional(),
  sortOrder: z.number().int().optional(),
});

export const flavorSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  tagline: z.string().max(160).optional(),
  description: z.string().max(2000).optional(),
  moodKey: z.string().max(40),
  image: z.string().max(500).optional(),
  colors: z.record(z.string(), z.string()).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const dateInput = z.string().trim().refine(
  (value) => !value || !Number.isNaN(new Date(value).getTime()),
  'Enter a valid date and time',
);

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(30).regex(/^[A-Z0-9_-]+$/),
  description: z.string().max(300).optional(),
  type: z.enum(['percent', 'fixed']),
  value: z.number().positive(),
  minOrder: z.number().min(0).optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
  startsAt: dateInput.optional(),
  expiresAt: dateInput.optional(),
  isActive: z.boolean().optional(),
});

export const zoneSchema = z.object({
  name: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
  areaPattern: z.string().trim().max(120).optional(),
  fee: z.number().min(0),
  minOrder: z.number().min(0).optional(),
  estimatedMinutes: z.number().int().positive().optional(),
  isActive: z.boolean().optional(),
});

export const faqSchema = z.object({
  question: z.string().trim().min(5).max(200),
  answer: z.string().trim().min(5).max(3000),
  category: z.string().trim().max(60).optional(),
  sortOrder: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});
