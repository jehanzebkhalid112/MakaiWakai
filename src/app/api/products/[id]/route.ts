import { NextRequest } from 'next/server';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { productSchema, z } from '@/lib/validation';

export const runtime = 'nodejs';

type Ctx = { params: Promise<{ id: string }> };

const variantSchema = z.object({
  id: z.number().int().optional(),
  name: z.string().min(1).max(80),
  priceDelta: z.number().default(0),
  sku: z.string().max(80).optional(),
  isAvailable: z.boolean().optional(),
});

const optionGroupSchema = z.object({
  id: z.number().int().optional(),
  name: z.string().min(1).max(80),
  isRequired: z.boolean().optional(),
  maxSelections: z.number().int().min(1).max(10).default(1),
  values: z.array(z.object({
    id: z.number().int().optional(),
    name: z.string().min(1).max(80),
    priceDelta: z.number().default(0),
    isAvailable: z.boolean().optional(),
  })).default([]),
});

export async function GET(_request: NextRequest, { params }: Ctx) {
  const id = parseId((await params).id);
  if (!id) return fail('Invalid product.');
  const product = await getDb().prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!product) return fail('Product not found.', 404);
  return ok(product);
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid product.');

  const raw = await request.json().catch(() => ({}));
  const parsed = productSchema.partial().safeParse(raw);
  if (!parsed.success) return fail('Please check the product details.', 400, parsed.error.flatten());

  const existing = await getDb().prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) return fail('Product not found.', 404);

  const variantsResult = Array.isArray(raw.variants) ? z.array(variantSchema).safeParse(raw.variants) : null;
  if (variantsResult && !variantsResult.success) return fail('Please check the size options.', 400, variantsResult.error.flatten());
  const groupsResult = Array.isArray(raw.optionGroups) ? z.array(optionGroupSchema).safeParse(raw.optionGroups) : null;
  if (groupsResult && !groupsResult.success) return fail('Please check the option groups.', 400, groupsResult.error.flatten());

  const fieldMap: Record<string, string> = {
    name: 'name', slug: 'slug', flavorId: 'flavor_id', categoryId: 'category_id',
    shortDescription: 'short_description', description: 'description', image: 'image',
    price: 'price_pkr', compareAt: 'compare_at_pkr', isAvailable: 'is_available',
    isBestseller: 'is_bestseller', trackInventory: 'track_inventory', stockQty: 'stock_qty',
    spiceLevel: 'spice_level', ingredients: 'ingredients', allergens: 'allergens',
    nutrition: 'nutrition', sortOrder: 'sort_order',
  };
  const entries = Object.entries(parsed.data).filter(([key]) => key in fieldMap);

  try {
    const db = getDb();
    await db.transaction(async () => {
      if (entries.length > 0) {
        const sets = entries.map(([key]) => `${fieldMap[key]} = ?`);
        const values = entries.map(([key, value]) => (typeof value === 'boolean' ? (value ? 1 : 0) : value));
        await db.prepare(`UPDATE products SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`).run(...values, id);
      }
      if (raw.gallery !== undefined) {
        await db.prepare(`UPDATE products SET gallery_json = ?, updated_at = datetime('now') WHERE id = ?`).run(
          JSON.stringify(raw.gallery),
          id,
        );
      }

      if (variantsResult) {
        await db.prepare('DELETE FROM product_variants WHERE product_id = ?').run(id);
        const insertVariant = db.prepare(
          'INSERT INTO product_variants (product_id, name, price_delta_pkr, sku, is_available, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
        );
        for (const [index, variant] of variantsResult.data.entries()) {
          await insertVariant.run(
            id,
            variant.name,
            variant.priceDelta,
            variant.sku || null,
            variant.isAvailable === false ? 0 : 1,
            index,
          );
        }
      }

      if (groupsResult) {
        const groups = await db
          .prepare('SELECT id FROM option_groups WHERE product_id = ?')
          .all<{ id: number }>(id);
        const deleteValues = db.prepare('DELETE FROM option_values WHERE group_id = ?');
        for (const group of groups) await deleteValues.run(group.id);
        await db.prepare('DELETE FROM option_groups WHERE product_id = ?').run(id);

        const insertGroup = db.prepare(
          'INSERT INTO option_groups (product_id, name, is_required, max_selections, sort_order) VALUES (?, ?, ?, ?, ?)',
        );
        const insertValue = db.prepare(
          'INSERT INTO option_values (group_id, name, price_delta_pkr, is_available, sort_order) VALUES (?, ?, ?, ?, ?)',
        );
        for (const [index, group] of groupsResult.data.entries()) {
          const result = await insertGroup.run(id, group.name, group.isRequired ? 1 : 0, group.maxSelections, index);
          const groupId = Number(result.lastInsertRowid);
          for (const [valueIndex, value] of group.values.entries()) {
            await insertValue.run(
              groupId,
              value.name,
              value.priceDelta,
              value.isAvailable === false ? 0 : 1,
              valueIndex,
            );
          }
        }
      }
    })();
  } catch (error) {
    console.error('Product update failed:', error);
    return fail('This product could not be updated. Check that the slug is unique.', 400);
  }

  return ok({ updated: id });
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid product.');
  const result = await getDb().prepare('DELETE FROM products WHERE id = ?').run(id);
  if (result.changes === 0) return fail('Product not found.', 404);
  return ok({ deleted: id });
}
