import { getDb } from './db';
import { DEFAULT_HOURS, DEFAULT_SETTINGS, type StoreSettings } from './default-settings';

export { DEFAULT_SETTINGS, DEFAULT_HOURS } from './default-settings';
export type { StoreSettings, PaymentMethodKey } from './default-settings';

export async function getSettings(): Promise<StoreSettings> {
  const rows = await getDb()
    .prepare('SELECT key, value FROM settings')
    .all<{ key: string; value: string }>();
  const stored = rows.reduce<Record<string, unknown>>((acc, row) => {
    try {
      acc[row.key] = JSON.parse(row.value);
    } catch {
      acc[row.key] = row.value;
    }
    return acc;
  }, {});

  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    opening_hours: { ...DEFAULT_HOURS, ...((stored.opening_hours as object) ?? {}) },
    payment_methods: { ...DEFAULT_SETTINGS.payment_methods, ...((stored.payment_methods as object) ?? {}) },
  } as StoreSettings;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await getDb()
    .prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    )
    .run(key, JSON.stringify(value));
}

export async function publicSettings(): Promise<Partial<StoreSettings>> {
  const s = await getSettings();
  return {
    site_name: s.site_name,
    slogan: s.slogan,
    announcement: s.announcement,
    contact_phone: s.contact_phone,
    contact_email: s.contact_email,
    contact_address: s.contact_address,
    whatsapp_number: s.whatsapp_number,
    instagram_url: s.instagram_url,
    facebook_url: s.facebook_url,
    tiktok_url: s.tiktok_url,
    google_maps_url: s.google_maps_url,
    opening_hours: s.opening_hours,
    delivery_info: s.delivery_info,
    pickup_enabled: s.pickup_enabled,
    scheduled_pickup_enabled: s.scheduled_pickup_enabled,
    currency: s.currency,
    estimated_prep_minutes: s.estimated_prep_minutes,
    payment_methods: s.payment_methods,
    online_payment_note: s.online_payment_note,
  };
}
