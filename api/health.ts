interface VercelResponseLike {
  statusCode?: number;
  status?: (code: number) => VercelResponseLike;
  json?: (payload: unknown) => void;
  setHeader?: (name: string, value: string) => void;
  end?: (chunk?: string) => void;
}

export default function handler(_req: unknown, res: VercelResponseLike): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(200).json?.({ status: 'ok', studio: 'Guru Nanak Arts Jakhal' });
    return;
  }
  res.statusCode = 200;
  if (typeof res.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
  }
  if (typeof res.end === 'function') {
    res.end(JSON.stringify({ status: 'ok', studio: 'Guru Nanak Arts Jakhal' }));
  }
}
