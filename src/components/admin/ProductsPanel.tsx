'use client';

import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import ImageUpload from './ImageUpload';
import { adminFetch, jsonHeaders } from './adminUtils';

interface Product {
  id: number;
  slug: string;
  name: string;
  flavor_id: number | null;
  category_id: number | null;
  short_description: string | null;
  description: string | null;
  image: string;
  gallery?: string[];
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
}

interface Variant { id?: number; name: string; priceDelta: string; sku: string; isAvailable: boolean }
interface OptionValue { id?: number; name: string; priceDelta: string; isAvailable: boolean }
interface OptionGroup { id?: number; name: string; isRequired: boolean; maxSelections: number; values: OptionValue[] }

interface ProductForm {
  id: number | null;
  name: string;
  slug: string;
  flavorId: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string;
  price: string;
  compareAt: string;
  isAvailable: boolean;
  isBestseller: boolean;
  trackInventory: boolean;
  stockQty: string;
  spiceLevel: string;
  ingredients: string;
  allergens: string;
  nutrition: string;
  sortOrder: string;
}

const emptyForm: ProductForm = {
  id: null, name: '', slug: '', flavorId: '', categoryId: '', shortDescription: '', description: '', image: '',
  gallery: '', price: '', compareAt: '', isAvailable: true, isBestseller: false, trackInventory: false,
  stockQty: '0', spiceLevel: '', ingredients: '', allergens: '', nutrition: '', sortOrder: '0',
};

export default function ProductsPanel() {
  const [products, setProducts] = useState<Product[]>([]);
  const [flavors, setFlavors] = useState<{ id: number; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [variants, setVariants] = useState<Variant[]>([{ name: 'Standard', priceDelta: '0', sku: '', isAvailable: true }]);
  const [groups, setGroups] = useState<OptionGroup[]>([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [productData, flavorData, categoryData] = await Promise.all([
        adminFetch<Product[]>('/api/products'),
        adminFetch<{ id: number; name: string }[]>('/api/flavors'),
        adminFetch<{ id: number; name: string }[]>('/api/categories'),
      ]);
      setProducts(productData);
      setFlavors(flavorData);
      setCategories(categoryData);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load products.'); }
  };

  useEffect(() => { void load(); }, []);

  const edit = async (product: Product) => {
    setError('');
    try {
      const detail = await adminFetch<{
        variants: { id: number; name: string; price_delta_pkr: number; sku: string | null; is_available: number }[];
        optionGroups: { id: number; name: string; is_required: number; max_selections: number; values: { id: number; name: string; price_delta_pkr: number; is_available: number }[] }[];
      }>(`/api/products?slug=${encodeURIComponent(product.slug)}`);
      setForm({
        id: product.id,
        name: product.name,
        slug: product.slug,
        flavorId: product.flavor_id ? String(product.flavor_id) : '',
        categoryId: product.category_id ? String(product.category_id) : '',
        shortDescription: product.short_description || '',
        description: product.description || '',
        image: product.image || '',
        gallery: (product.gallery || []).join('\n'),
        price: product.price_pkr === null ? '' : String(product.price_pkr),
        compareAt: product.compare_at_pkr === null ? '' : String(product.compare_at_pkr),
        isAvailable: Boolean(product.is_available),
        isBestseller: Boolean(product.is_bestseller),
        trackInventory: Boolean(product.track_inventory),
        stockQty: String(product.stock_qty ?? 0),
        spiceLevel: product.spice_level || '',
        ingredients: product.ingredients || '',
        allergens: product.allergens || '',
        nutrition: product.nutrition || '',
        sortOrder: String(product.sort_order ?? 0),
      });
      setVariants(detail.variants.map((item) => ({ id: item.id, name: item.name, priceDelta: String(item.price_delta_pkr), sku: item.sku || '', isAvailable: Boolean(item.is_available) })));
      setGroups(detail.optionGroups.map((group) => ({
        id: group.id, name: group.name, isRequired: Boolean(group.is_required), maxSelections: group.max_selections,
        values: group.values.map((value) => ({ id: value.id, name: value.name, priceDelta: String(value.price_delta_pkr), isAvailable: Boolean(value.is_available) })),
      })));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load product details.'); }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    setError('');
    setSaving(true);
    const body = {
      name: form.name,
      slug: form.slug,
      flavorId: form.flavorId ? Number(form.flavorId) : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      shortDescription: form.shortDescription,
      description: form.description,
      image: form.image,
      gallery: form.gallery.split('\n').map((line) => line.trim()).filter(Boolean),
      price: form.price === '' ? null : Number(form.price),
      compareAt: form.compareAt === '' ? null : Number(form.compareAt),
      isAvailable: form.isAvailable,
      isBestseller: form.isBestseller,
      trackInventory: form.trackInventory,
      stockQty: Number(form.stockQty || 0),
      spiceLevel: form.spiceLevel,
      ingredients: form.ingredients,
      allergens: form.allergens,
      nutrition: form.nutrition,
      sortOrder: Number(form.sortOrder || 0),
      variants: variants.filter((item) => item.name.trim()).map((item) => ({
        ...(item.id ? { id: item.id } : {}),
        name: item.name,
        priceDelta: Number(item.priceDelta || 0),
        sku: item.sku,
        isAvailable: item.isAvailable,
      })),
      optionGroups: groups.filter((group) => group.name.trim()).map((group) => ({
        ...(group.id ? { id: group.id } : {}),
        name: group.name,
        isRequired: group.isRequired,
        maxSelections: Number(group.maxSelections || 1),
        values: group.values.filter((value) => value.name.trim()).map((value) => ({
          ...(value.id ? { id: value.id } : {}),
          name: value.name,
          priceDelta: Number(value.priceDelta || 0),
          isAvailable: value.isAvailable,
        })),
      })),
    };
    try {
      if (form.id) await adminFetch(`/api/products/${form.id}`, { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify(body) });
      else await adminFetch('/api/products', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(body) });
      setNotice(form.id ? 'Product updated.' : 'Product created. Add variants and options when you edit it.');
      setForm(emptyForm);
      setVariants([{ name: 'Standard', priceDelta: '0', sku: '', isAvailable: true }]);
      setGroups([]);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save product.'); }
    finally { setSaving(false); }
  };

  const remove = async (product: Product) => {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    try {
      await adminFetch(`/api/products/${product.id}`, { method: 'DELETE' });
      if (form.id === product.id) { setForm(emptyForm); setGroups([]); }
      await load();
      setNotice('Product deleted.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not delete product.'); }
  };

  const set = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}

      <form onSubmit={save} className="space-y-5 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-2xl font-bold">{form.id ? `Edit ${form.name}` : 'Add a product'}</h3>
          {form.id && <button type="button" onClick={() => { setForm(emptyForm); setVariants([{ name: 'Standard', priceDelta: '0', sku: '', isAvailable: true }]); setGroups([]); }} className="btn-outline btn-small">Cancel edit</button>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label><span className="label">Name *</span><input required value={form.name} onChange={(event) => set('name', event.target.value)} className="field" /></label>
          <label><span className="label">Slug *</span><input required pattern="[a-z0-9-]+" value={form.slug} onChange={(event) => set('slug', event.target.value)} className="field" /></label>
          <label><span className="label">Price (PKR)</span><input type="number" min="0" step="1" value={form.price} onChange={(event) => set('price', event.target.value)} placeholder="Leave blank = unset" className="field" /></label>
          <label><span className="label">Compare-at price</span><input type="number" min="0" step="1" value={form.compareAt} onChange={(event) => set('compareAt', event.target.value)} className="field" /></label>
          <label><span className="label">Flavor</span><select value={form.flavorId} onChange={(event) => set('flavorId', event.target.value)} className="field"><option value="">None</option>{flavors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label><span className="label">Category</span><select value={form.categoryId} onChange={(event) => set('categoryId', event.target.value)} className="field"><option value="">None</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label><span className="label">Stock quantity</span><input type="number" min="0" value={form.stockQty} onChange={(event) => set('stockQty', event.target.value)} className="field" /></label>
          <label><span className="label">Sort order</span><input type="number" value={form.sortOrder} onChange={(event) => set('sortOrder', event.target.value)} className="field" /></label>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <label><span className="label">Short description</span><input value={form.shortDescription} onChange={(event) => set('shortDescription', event.target.value)} className="field" /></label>
          <label><span className="label">Spice level</span><input value={form.spiceLevel} onChange={(event) => set('spiceLevel', event.target.value)} placeholder="e.g. Mild, Hot" className="field" /></label>
          <label className="lg:col-span-2"><span className="label">Description</span><textarea rows={3} value={form.description} onChange={(event) => set('description', event.target.value)} className="field" /></label>
          <label><span className="label">Ingredients</span><textarea rows={2} value={form.ingredients} onChange={(event) => set('ingredients', event.target.value)} className="field" /></label>
          <label><span className="label">Allergens</span><textarea rows={2} value={form.allergens} onChange={(event) => set('allergens', event.target.value)} className="field" /></label>
          <label className="lg:col-span-2"><span className="label">Nutrition</span><textarea rows={2} value={form.nutrition} onChange={(event) => set('nutrition', event.target.value)} className="field" /></label>
        </div>

        <ImageUpload value={form.image} onChange={(url) => set('image', url)} />
        <label className="block"><span className="label">Gallery images (one path per line)</span><textarea rows={3} value={form.gallery} onChange={(event) => set('gallery', event.target.value)} className="field" /></label>

        <div className="flex flex-wrap gap-4 text-sm font-semibold">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isAvailable} onChange={(event) => set('isAvailable', event.target.checked)} /> Available for ordering</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isBestseller} onChange={(event) => set('isBestseller', event.target.checked)} /> Bestseller</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.trackInventory} onChange={(event) => set('trackInventory', event.target.checked)} /> Track inventory</label>
        </div>

        <fieldset className="rounded-2xl border-2 border-chocolate/20 p-4">
          <legend className="label">Sizes / variants</legend>
          <div className="space-y-2">
            {variants.map((variant, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[1fr_100px_1fr_auto_auto]">
                <input value={variant.name} onChange={(event) => setVariants((current) => current.map((item, i) => i === index ? { ...item, name: event.target.value } : item))} placeholder="Name" className="field" />
                <input type="number" value={variant.priceDelta} onChange={(event) => setVariants((current) => current.map((item, i) => i === index ? { ...item, priceDelta: event.target.value } : item))} placeholder="+ price" className="field" />
                <input value={variant.sku} onChange={(event) => setVariants((current) => current.map((item, i) => i === index ? { ...item, sku: event.target.value } : item))} placeholder="SKU" className="field" />
                <label className="flex items-center gap-1 text-xs font-bold"><input type="checkbox" checked={variant.isAvailable} onChange={(event) => setVariants((current) => current.map((item, i) => i === index ? { ...item, isAvailable: event.target.checked } : item))} /> Active</label>
                <button type="button" onClick={() => setVariants((current) => current.filter((_, i) => i !== index))} aria-label="Remove variant" className="p-2 text-flame"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setVariants((current) => [...current, { name: '', priceDelta: '0', sku: '', isAvailable: true }])} className="btn-outline btn-small mt-3"><Plus size={15} /> Add variant</button>
          <p className="mt-2 text-[11px] text-chocolate/55">Saving replaces the variant list. Existing carts using old variant IDs should be cleared.</p>
        </fieldset>

        <fieldset className="rounded-2xl border-2 border-chocolate/20 p-4">
          <legend className="label">Option groups</legend>
          <div className="space-y-4">
            {groups.map((group, groupIndex) => (
              <div key={groupIndex} className="rounded-xl bg-cream/50 p-3">
                <div className="grid gap-2 sm:grid-cols-[1fr_80px_90px_auto]">
                  <input value={group.name} onChange={(event) => setGroups((current) => current.map((item, i) => i === groupIndex ? { ...item, name: event.target.value } : item))} placeholder="Group name" className="field" />
                  <input type="number" min="1" max="10" value={group.maxSelections} onChange={(event) => setGroups((current) => current.map((item, i) => i === groupIndex ? { ...item, maxSelections: Number(event.target.value) } : item))} className="field" />
                  <label className="flex items-center gap-1 text-xs font-bold"><input type="checkbox" checked={group.isRequired} onChange={(event) => setGroups((current) => current.map((item, i) => i === groupIndex ? { ...item, isRequired: event.target.checked } : item))} /> Required</label>
                  <button type="button" onClick={() => setGroups((current) => current.filter((_, i) => i !== groupIndex))} aria-label="Remove group" className="p-2 text-flame"><Trash2 size={16} /></button>
                </div>
                <div className="mt-2 space-y-2">
                  {group.values.map((value, valueIndex) => (
                    <div key={valueIndex} className="grid gap-2 sm:grid-cols-[1fr_100px_auto_auto]">
                      <input value={value.name} onChange={(event) => setGroups((current) => current.map((g, i) => i === groupIndex ? { ...g, values: g.values.map((v, j) => j === valueIndex ? { ...v, name: event.target.value } : v) } : g))} placeholder="Option value" className="field" />
                      <input type="number" value={value.priceDelta} onChange={(event) => setGroups((current) => current.map((g, i) => i === groupIndex ? { ...g, values: g.values.map((v, j) => j === valueIndex ? { ...v, priceDelta: event.target.value } : v) } : g))} placeholder="+ price" className="field" />
                      <label className="flex items-center gap-1 text-xs font-bold"><input type="checkbox" checked={value.isAvailable} onChange={(event) => setGroups((current) => current.map((g, i) => i === groupIndex ? { ...g, values: g.values.map((v, j) => j === valueIndex ? { ...v, isAvailable: event.target.checked } : v) } : g))} /> Active</label>
                      <button type="button" onClick={() => setGroups((current) => current.map((g, i) => i === groupIndex ? { ...g, values: g.values.filter((_, j) => j !== valueIndex) } : g))} aria-label="Remove value" className="p-2 text-flame"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => setGroups((current) => current.map((g, i) => i === groupIndex ? { ...g, values: [...g.values, { name: '', priceDelta: '0', isAvailable: true }] } : g))} className="btn-outline btn-small mt-2"><Plus size={14} /> Add value</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setGroups((current) => [...current, { name: '', isRequired: false, maxSelections: 1, values: [] }])} className="btn-outline btn-small mt-3"><Plus size={15} /> Add option group</button>
        </fieldset>

        <button type="submit" disabled={saving} className="btn-primary w-full justify-center disabled:opacity-50">{saving ? 'Saving...' : form.id ? 'Update product' : 'Create product'}</button>
      </form>

      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Products ({products.length})</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table w-full min-w-[720px]">
            <thead><tr><th>Product</th><th>Flavor</th><th>Price</th><th>Available</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="font-semibold">{product.name}<span className="block text-xs text-chocolate/50">{product.slug}</span></td>
                  <td>{product.flavor_name || '—'}</td>
                  <td>{product.price_pkr === null ? <span className="font-bold text-flame">Not set</span> : product.price_pkr}</td>
                  <td>{product.is_available ? 'Yes' : 'No'}</td>
                  <td>{product.track_inventory ? product.stock_qty : 'Not tracked'}</td>
                  <td><div className="flex gap-2"><button type="button" onClick={() => edit(product)} className="btn-outline btn-small"><Pencil size={14} /> Edit</button><button type="button" onClick={() => remove(product)} className="btn-small border-2 border-flame text-flame"><Trash2 size={14} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
