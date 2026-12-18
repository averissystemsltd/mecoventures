import sharp from 'sharp';

// Uploaded photos have immutable UUID names. Cache the rendered response on
// the host so a second visitor does not need another Storage request.
export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  const name = (await params).path.join('/');
  if (
    !/^(?:migrated\/)?\d{4}\/\d{2}\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.(?:jpe?g|png|webp|avif)$/i.test(
      name
    )
  ) {
    return new Response(null, { status: 404 });
  }
  const url = new URL(
    '/storage/v1/object/public/media/' + name,
    process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const original = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!original.ok) {
    if (original.status === 400 || original.status === 404)
      return new Response(null, { status: 404 });
    throw new Error('Public image unavailable');
  }
  const content = await original.arrayBuffer();
  const result = await sharp(content, { limitInputPixels: 50000000 })
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  return new Response(new Uint8Array(result), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
