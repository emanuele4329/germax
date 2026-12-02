const readMethods = new Set(['GET', 'HEAD', 'OPTIONS']);

function matchesOrigin(request, source) {
  try {
    return new URL(source).origin === new URL(`${request.protocol}://${request.get('host')}`).origin;
  } catch {
    return false;
  }
}

export function protectApiWrites(req, res, next) {
  if (readMethods.has(req.method)) return next();

  const fetchSite = req.get('Sec-Fetch-Site');
  const source = req.get('Origin') || req.get('Referer');
  if ((fetchSite && fetchSite !== 'same-origin') || (source && !matchesOrigin(req, source))) {
    return res.status(403).json({error: 'Essa ação deve ser realizada no próprio site da GERMAX.'});
  }

  // The site uses JSON for writes, including requests without a body.
  // Requiring this media type also blocks ordinary cross-origin form submissions.
  if (!/^application\/json(?:\s*;|\s*$)/i.test(req.get('Content-Type') || '')) {
    return res.status(415).json({error: 'Envie os dados em JSON.'});
  }
  next();
}
