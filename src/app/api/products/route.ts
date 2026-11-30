import { NextRequest } from 'next/server';
import { fail, ok, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { getOptionGroups, getProductBySlug, getVariants, listProducts } from '@/lib/catalog';
import { productSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const slug = sp.get('slug');
  if (slug) {
    const product = await getProductBySlug(slug);
    if (!product) return fail('Product not found.', 404);
    return ok({
      ...product,
      variants: await getVariants(product.id),
      optionGroups: await getOptionGroups(product.id),
    });
  }

  const products = await listProducts({
    search: sp.get('q') || undefined,
    category: sp.get('category') || undefined,
    flavor: sp.get('flavor') || undefined,
    minPrice: sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined,
    maxPrice: sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined,
    bestseller: sp.get('bestseller') === 'true',
    available: sp.get('available') === 'true',
    sort: (sp.get('sort') as 'featured' | 'price_asc' | 'price_desc' | 'name') || 'featured',
  });
  return ok(products);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const parsed = productSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check the product details.', 400, parsed.error.flatten());

  const p = parsed.data;
  const exists = await getDb().prepare('SELECT id FROM products WHERE slug = ?').get(p.slug);
  if (exists) return fail('A product with this slug already exists.', 409);

  const result = await getDb()
    .prepare(
      `INSERT INTO products (slug, name, flavor_id, category_id, short_description, description, image, gallery_json,
       price_pkr, compare_at_pkr, is_available, is_bestseller, track_inventory, stock_qty, spice_level, ingredients,
       allergens, nutrition, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      p.slug,
      p.name,
      p.flavorId ?? null,
      p.categoryId ?? null,
      p.shortDescription || null,
      p.description || null,
      p.image || '',
      JSON.stringify(p.gallery || []),
      p.price,
      p.compareAt ?? null,
      p.isAvailable === false ? 0 : 1,
      p.isBestseller ? 1 : 0,
      p.trackInventory ? 1 : 0,
      p.stockQty ?? 0,
      p.spiceLevel || null,
      p.ingredients || null,
      p.allergens || null,
      p.nutrition || null,
      p.sortOrder ?? 0,
    );
  return ok({ id: Number(result.lastInsertRowid) }, 201);
}
