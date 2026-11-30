import { NextRequest } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fail, ok, requireAdmin, isAdminResult } from '@/lib/api';

export const runtime = 'nodejs';

const ALLOWED = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return fail('Please choose an image file.');
  const ext = ALLOWED.get(file.type);
  if (!ext) return fail('Only JPG, PNG, WEBP and GIF images are allowed.');
  if (file.size > 5 * 1024 * 1024) return fail('Images must be smaller than 5 MB.');

  const name = `${crypto.randomBytes(10).toString('hex')}${ext}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, name), Buffer.from(await file.arrayBuffer()));
  return ok({ url: `/uploads/${name}` }, 201);
}
