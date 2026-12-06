import { getDb } from './db';

export interface Flavor {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  mood_key: string;
  colors: Record<string, string>;
  image: string;
  is_active: number;
  sort_order: number;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image: string | null;
  is_active: number;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  flavor_id: number | null;
  category_id: number | null;
  short_description: string | null;
  description: string | null;
  image: string;
  gallery: string[];
  price_pkr: number | null;
  compare_at_pkr: number | null;
  is_available: number;
  is_bestseller: number;
  track_inventory: number;
  stock_qty: number;
  spice_level: string | null;
  ingredients: string | null;
  allergens: string | null;
  nutrition: string | null;
  sort_order: number;
  flavor_name?: string;
  category_name?: string;
  flavor_slug?: string;
  colors?: Record<string, string>;
}

export interface Variant {
  id: number;
  product_id: number;
  name: string;
  price_delta_pkr: number;
  sku: string | null;
  is_available: number;
}

export interface OptionValue {
  id: number;
  group_id: number;
  name: string;
  price_delta_pkr: number;
  is_available: number;
}

export interface OptionGroup {
  id: number;
  product_id: number;
  name: string;
  is_required: number;
  max_selections: number;
  values: OptionValue[];
}

type FlavorRow = Omit<Flavor, 'colors'> & { colors_json: string };
type ProductRow = Omit<Product, 'gallery' | 'colors'> & { gallery_json: string; colors_json?: string };

function hydrateFlavor(row: FlavorRow): Flavor {
  const { colors_json, ...rest } = row;
  let colors: Record<string, string> = {};
  try {
    colors = JSON.parse(colors_json || '{}');
  } catch {}
  return { ...rest, colors };
}

function hydrateProduct(row: ProductRow): Product {
  const { gallery_json, colors_json, ...rest } = row;
  let gallery: string[] = [];
  try {
    gallery = JSON.parse(gallery_json || '[]');
  } catch {}
  let colors: Record<string, string> | undefined;
  if (colors_json) {
    try {
      colors = JSON.parse(colors_json);
    } catch {}
  }
  return { ...rest, gallery, colors };
}

const PRODUCT_SELECT = `
  SELECT p.*, f.name AS flavor_name, f.slug AS flavor_slug, f.colors_json AS colors_json,
         c.name AS category_name
  FROM products p
  LEFT JOIN flavors f ON f.id = p.flavor_id
  LEFT JOIN categories c ON c.id = p.category_id
`;

export async function getFlavors(activeOnly = true): Promise<Flavor[]> {
  const rows = await getDb()
    .prepare(`SELECT * FROM flavors ${activeOnly ? 'WHERE is_active = 1' : ''} ORDER BY sort_order, id`)
    .all<FlavorRow>();
  return rows.map(hydrateFlavor);
}

export async function getFlavorBySlug(slug: string): Promise<Flavor | undefined> {
  const row = await getDb().prepare('SELECT * FROM flavors WHERE slug = ?').get<FlavorRow>(slug);
  return row ? hydrateFlavor(row) : undefined;
}

export async function getCategories(activeOnly = true): Promise<Category[]> {
  return getDb()
    .prepare(`SELECT * FROM categories ${activeOnly ? 'WHERE is_active = 1' : ''} ORDER BY sort_order, id`)
    .all<Category>();
}

export interface ProductFilters {
  search?: string;
  category?: string;
  flavor?: string;
  minPrice?: number;
  maxPrice?: number;
  bestseller?: boolean;
  available?: boolean;
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'name';
}

export async function listProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (filters.search) {
    where.push('(p.name LIKE ? OR p.short_description LIKE ? OR f.name LIKE ?)');
    const term = `%${filters.search}%`;
    params.push(term, term, term);
  }
  if (filters.category) {
    where.push('c.slug = ?');
    params.push(filters.category);
  }
  if (filters.flavor) {
    where.push('f.slug = ?');
    params.push(filters.flavor);
  }
  if (typeof filters.minPrice === 'number') {
    where.push('p.price_pkr >= ?');
    params.push(filters.minPrice);
  }
  if (typeof filters.maxPrice === 'number') {
    where.push('p.price_pkr <= ?');
    params.push(filters.maxPrice);
  }
  if (filters.bestseller) where.push('p.is_bestseller = 1');
  if (filters.available) where.push('p.is_available = 1');

  const order =
    filters.sort === 'price_asc'
      ? 'p.price_pkr ASC'
      : filters.sort === 'price_desc'
        ? 'p.price_pkr DESC'
        : filters.sort === 'name'
          ? 'p.name ASC'
          : 'p.sort_order, p.id';

  const rows = await getDb()
    .prepare(`${PRODUCT_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${order}`)
    .all<ProductRow>(...params);
  return rows.map(hydrateProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const row = await getDb().prepare(`${PRODUCT_SELECT} WHERE p.slug = ?`).get<ProductRow>(slug);
  return row ? hydrateProduct(row) : undefined;
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const row = await getDb().prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get<ProductRow>(id);
  return row ? hydrateProduct(row) : undefined;
}

export async function getVariants(productId: number, availableOnly = true): Promise<Variant[]> {
  return getDb()
    .prepare(
      `SELECT * FROM product_variants WHERE product_id = ? ${availableOnly ? 'AND is_available = 1' : ''} ORDER BY sort_order, id`,
    )
    .all<Variant>(productId);
}

export async function getOptionGroups(productId: number): Promise<OptionGroup[]> {
  const groups = await getDb()
    .prepare('SELECT id, product_id, name, is_required, max_selections FROM option_groups WHERE product_id = ? ORDER BY sort_order, id')
    .all<Omit<OptionGroup, 'values'>>(productId);
  return Promise.all(groups.map(async (group) => ({
    ...group,
    values: await getDb()
      .prepare('SELECT id, group_id, name, price_delta_pkr, is_available FROM option_values WHERE group_id = ? AND is_available = 1 ORDER BY sort_order, id')
      .all<OptionValue>(group.id),
  })));
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const rows = await getDb()
    .prepare(
      `${PRODUCT_SELECT} WHERE p.id != ? AND (p.flavor_id = ? OR p.category_id = ?) ORDER BY p.sort_order LIMIT ?`,
    )
    .all<ProductRow>(product.id, product.flavor_id, product.category_id, limit);
  return rows.map(hydrateProduct);
}
