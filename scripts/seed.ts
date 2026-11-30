import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getDb, initSchema } from '../src/lib/db';
import { DEFAULT_SETTINGS, setSetting } from '../src/lib/settings';

async function main(): Promise<void> {
  await initSchema();
  const db = getDb();

  const upsert = async (table: string, column: string, data: Record<string, unknown>) => {
    const keys = Object.keys(data);
    const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})
      ON CONFLICT(${column}) DO UPDATE SET ${keys.filter((k) => k !== column).map((k) => `${k}=excluded.${k}`).join(', ')}`;
    await db.prepare(sql).run(...keys.map((k) => data[k]));
  };

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.prepare(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    ).run(key, JSON.stringify(value));
  }

  // Verified from the supplied brand artwork and the official @makai_wakai Instagram profile.
  const verifiedSettings: Record<string, unknown> = {
    hero_subtext: 'Freshly made flavoured corn, loaded with your favourite flavours. Fresh • Tasty • Delicious.',
    about_text:
      'Makai Wakai serves freshly made flavoured corn, loaded with your favourite flavours. Fresh • Tasty • Delicious.',
    story_intro: 'Freshly made flavoured corn, loaded with your favourite flavours.',
    footer_text: 'Fresh • Tasty • Delicious.',
    announcement:
      'Online ordering is open for delivery. Follow @makai_wakai for 20% off your next order.',
    contact_address: 'MPCHS E-11/2',
    instagram_url: 'https://www.instagram.com/makai_wakai/?hl=en',
    delivery_info: 'Delivery is available.',
    estimated_prep_minutes: 0,
  };
  for (const [key, value] of Object.entries(verifiedSettings)) await setSetting(key, value);

  // One city-wide zone with no city filter, so any delivery address can order.
  const localZone = await db
    .prepare('SELECT id FROM delivery_zones WHERE name = ? ORDER BY id LIMIT 1')
    .get('City-wide');
  if (!localZone) {
    await db
      .prepare(
        `INSERT INTO delivery_zones (name, city, area_pattern, fee_pkr, min_order_pkr, estimated_minutes, is_active)
         VALUES (?, NULL, NULL, ?, ?, ?, 1)`,
      )
      .run('City-wide', 0, 0, 30);
  }

  const categories = [
    ['corn-specials', 'Corn Specials', 'Corn-forward creations', 1],
    ['chicken-corn', 'Chicken Corn', 'Chicken and corn combinations', 2],
    ['cheese-specials', 'Cheese Specials', 'Cheese-lovers picks', 3],
    ['combos', 'Combos', 'Shared and family bundles', 4],
    ['drinks', 'Drinks', 'Drinks', 5],
    ['sides', 'Sides', 'Sides', 6],
    ['extras', 'Extras', 'Add-ons', 7],
  ] as const;
  for (const [slug, name, description, sort] of categories) {
    await upsert('categories', 'slug', { slug, name, description, sort_order: sort, is_active: 1 });
  }

  const flavors = [
    {
      slug: 'cheezilla',
      name: 'CHEEZILLA',
      tagline: 'The ultimate cheese lover',
      description:
        'Big cheesy energy. A delicious experience for everyone who believes there is no such thing as too much cheese.',
      mood_key: 'cheesy',
      colors: { primary: '#FFB800', secondary: '#FFE15A', accent: '#FF8A00', bg: '#FFF6D8' },
      image: '/flavors/cheezilla.jpg',
      sort_order: 1,
    },
    {
      slug: 'bbq-blaze',
      name: 'BBQ BLAZE',
      tagline: 'Smoky, bold and adventurous',
      description: 'Smoky BBQ vibes with a bold personality. Made for those who love powerful flavors.',
      mood_key: 'smoky',
      colors: { primary: '#9A3412', secondary: '#EA580C', accent: '#7C2D12', bg: '#FFF0E6' },
      image: '/flavors/bbq-blaze.jpg',
      sort_order: 2,
    },
    {
      slug: 'creamora',
      name: 'CREAMORA',
      tagline: 'Smooth, creamy and comforting',
      description: 'Meet your creamy comfort obsession. Smooth, rich, and wonderfully satisfying.',
      mood_key: 'creamy',
      colors: { primary: '#E8D7A1', secondary: '#FFF8E8', accent: '#D9B86A', bg: '#FFFAEF' },
      image: '/flavors/creamora.jpg',
      sort_order: 3,
    },
    {
      slug: 'chicken-inferno',
      name: 'CHICKEN INFERNO',
      tagline: 'Spicy, fiery and fearless',
      description: 'Turn up the heat with a fiery chicken-inspired flavor experience.',
      mood_key: 'spicy',
      colors: { primary: '#DC2626', secondary: '#F97316', accent: '#991B1B', bg: '#FFF0EE' },
      image: '/flavors/chicken-inferno.jpg',
      sort_order: 4,
    },
    {
      slug: 'sweet-n-sour',
      name: 'SWEET N SOUR',
      tagline: 'Fun, tangy and unpredictable',
      description: 'A playful combination of sweet and tangy vibes that keeps every bite interesting.',
      mood_key: 'sweet-tangy',
      colors: { primary: '#F97316', secondary: '#FACC15', accent: '#EA580C', bg: '#FFF7E0' },
      image: '/flavors/sweet-n-sour.jpg',
      sort_order: 5,
    },
    {
      slug: 'corn-delight',
      name: 'CORN DELIGHT',
      tagline: 'Sweet, buttery and classic',
      description: 'Pure corn joy with a buttery, lightly sweet finish. Simple, comforting and impossible to stop snacking on.',
      mood_key: 'classic',
      colors: { primary: '#F6C453', secondary: '#FFE9A8', accent: '#E5A93B', bg: '#FFFAEA' },
      image: '/flavors/corn-delight.jpg',
      sort_order: 6,
    },
  ];
  for (const flavor of flavors) {
    const { colors, ...flavorData } = flavor;
    await upsert('flavors', 'slug', {
      ...flavorData,
      colors_json: JSON.stringify(colors),
      is_active: 1,
    });
  }

  // Test prices for local ordering. Replace these with business-confirmed prices before going live.
  const products = [
    { slug: 'cheezilla', name: 'Cheezilla', flavor: 'cheezilla', category: 'cheese-specials', image: '/flavors/cheezilla.jpg', short: 'The ultimate cheese lover.', best: 1, price: 349 },
    { slug: 'bbq-blaze', name: 'BBQ Blaze', flavor: 'bbq-blaze', category: 'corn-specials', image: '/flavors/bbq-blaze.jpg', short: 'Smoky, bold and adventurous.', best: 1, price: 379 },
    { slug: 'creamora', name: 'Creamora', flavor: 'creamora', category: 'corn-specials', image: '/flavors/creamora.jpg', short: 'Smooth, creamy and comforting.', best: 1, price: 329 },
    { slug: 'chicken-inferno', name: 'Chicken Inferno', flavor: 'chicken-inferno', category: 'chicken-corn', image: '/flavors/chicken-inferno.jpg', short: 'Spicy, fiery and fearless.', best: 1, price: 429 },
    { slug: 'sweet-n-sour', name: 'Sweet N Sour', flavor: 'sweet-n-sour', category: 'corn-specials', image: '/flavors/sweet-n-sour.jpg', short: 'Fun, tangy and unpredictable.', best: 0, price: 359 },
    { slug: 'corn-delight', name: 'Corn Delight', flavor: 'corn-delight', category: 'corn-specials', image: '/flavors/corn-delight.jpg', short: 'Sweet, buttery and classic.', best: 0, price: 329 },
  ] as const;

  for (const product of products) {
    const flavorId = (await db.prepare('SELECT id FROM flavors WHERE slug = ?').get<{ id: number }>(product.flavor))!.id;
    const categoryId = (await db.prepare('SELECT id FROM categories WHERE slug = ?').get<{ id: number }>(product.category))!.id;
    const existing = await db.prepare('SELECT id FROM products WHERE slug = ?').get<{ id: number }>(product.slug);
    const description = `${product.short} Freshly made, with the flavor personality you love.`;
    const sortOrder = flavors.findIndex((f) => f.slug === product.flavor) + 1;

    let productId: number;
    if (!existing) {
      const result = await db
        .prepare(
          `INSERT INTO products (slug, name, flavor_id, category_id, short_description, description, image, gallery_json, price_pkr, is_available, is_bestseller, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        )
        .run(
          product.slug,
          product.name,
          flavorId,
          categoryId,
          product.short,
          description,
          product.image,
          JSON.stringify(product.image ? [product.image] : []),
          product.price,
          product.best,
          sortOrder,
        );
      productId = Number(result.lastInsertRowid);
    } else {
      productId = existing.id;
      await db.prepare(
        `UPDATE products SET short_description = ?, description = ?, image = ?, gallery_json = ?, price_pkr = ?, is_available = 1, is_bestseller = ?, sort_order = ?, updated_at = datetime('now') WHERE id = ?`,
      ).run(
        product.short,
        description,
        product.image,
        JSON.stringify(product.image ? [product.image] : []),
        product.price,
        product.best,
        sortOrder,
        productId,
      );
    }

    const variantUpdated = await db
      .prepare('UPDATE product_variants SET price_delta_pkr = 0, is_available = 1 WHERE product_id = ? AND name = ?')
      .run(productId, 'Standard');
    if (variantUpdated.changes === 0) {
      await db.prepare('INSERT INTO product_variants (product_id, name, price_delta_pkr, sku, is_available) VALUES (?, ?, 0, ?, 1)').run(
        productId,
        'Standard',
        `STANDARD-${product.slug.toUpperCase()}`,
      );
    }
  }

  // Platform FAQs state only behavior that the site actually implements.
  const faqs = [
    {
      question: 'Do I need an account to order?',
      answer: 'No. Guest checkout is available. An account is optional and lets you save addresses, favorites and view your order history.',
      category: 'Ordering',
      sort_order: 1,
    },
    {
      question: 'How do I track my order?',
      answer: 'After you place an order, use the order number and the phone number from checkout on the Track Order page. Statuses are updated by the business from the admin dashboard.',
      category: 'Ordering',
      sort_order: 2,
    },
    {
      question: 'Why is a product showing “Price to be set”?',
      answer: 'The business has not entered a price for that product yet. Priced items can be ordered; the final total is recalculated at checkout.',
      category: 'Pricing',
      sort_order: 3,
    },
    {
      question: 'Which payment methods are available?',
      answer: 'Available methods are shown at checkout. Online card payment stays disabled unless the business has configured a real payment gateway.',
      category: 'Payment',
      sort_order: 4,
    },
    {
      question: 'How do reviews work?',
      answer: 'Reviews can only be submitted by signed-in customers who received the product in a delivered order. Submitted reviews appear after admin approval.',
      category: 'Reviews',
      sort_order: 5,
    },
    {
      question: 'How do I contact the business?',
      answer:
        'Use the Contact page to send a message saved in the admin inbox, or message @makai_wakai on Instagram. The published address is MPCHS E-11/2.',
      category: 'Support',
      sort_order: 6,
    },
    {
      question: 'Is there a discount for following on Instagram?',
      answer:
        'The official Makai Wakai discount graphic says: “Follow to get 20% discount on your next order.” Use code FOLLOW20 at checkout.',
      category: 'Offers',
      sort_order: 7,
    },
  ];
  for (const faq of faqs) {
    const updated = await db
      .prepare('UPDATE faqs SET answer = ?, category = ?, sort_order = ?, is_published = 1 WHERE question = ?')
      .run(faq.answer, faq.category, faq.sort_order, faq.question);
    if (updated.changes === 0) {
      await db.prepare('INSERT INTO faqs (question, answer, category, sort_order, is_published) VALUES (?, ?, ?, ?, 1)').run(
        faq.question,
        faq.answer,
        faq.category,
        faq.sort_order,
      );
    }
  }

  await db.prepare(
    `INSERT INTO coupons (code, description, type, value, min_order, usage_limit, starts_at, expires_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?)
     ON CONFLICT(code) DO UPDATE SET
       description = excluded.description,
       type = excluded.type,
       value = excluded.value,
       min_order = excluded.min_order,
       usage_limit = excluded.usage_limit,
       starts_at = NULL,
       expires_at = NULL,
       is_active = excluded.is_active`,
  ).run('FOLLOW20', 'Follow to get 20% discount on your next order.', 'percent', 20, 0, null, 1);

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const existingAdmin = await db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  if (!existingAdmin) {
    const email = adminEmail || 'admin@localhost.invalid';
    const password = adminPassword || crypto.randomBytes(12).toString('base64url');
    const hash = bcrypt.hashSync(password, 12);
    await db.prepare("INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, NULL, ?, 'admin')").run(
      'Makai Wakai Owner',
      email,
      hash,
    );
    if (!adminPassword) {
      console.log('\n⚠️  No ADMIN_PASSWORD was supplied. A random admin password was generated:');
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${password}`);
      console.log('   Save it now, then set ADMIN_EMAIL / ADMIN_PASSWORD in .env.local and run db:reset.\n');
    }
  }

  console.log('Seed complete. Local SQLite is ready; run npm run db:sync to mirror data to Supabase.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
