import type { VercelRequestLike, VercelResponseLike } from './_lib/studioStore';

export default function handler(
  _req: VercelRequestLike,
  res: VercelResponseLike
): void {
  res.status(200).json({ status: 'ok', studio: 'Guru Nanak Arts Jakhal' });
}
