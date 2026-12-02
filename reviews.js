import { createHmac, timingSafeEqual } from 'node:crypto';
import { rateLimit } from 'express-rate-limit';

export function installReviews(app, pool, {auth, admin, wrap, sessionSecret}) {
  const tokenFor = req => createHmac('sha256', sessionSecret)
    .update('germax:reviews:csrf:v1:')
    .update(req.sessionID)
    .digest('base64url');

  function verifyReviewWrite(req, res, next) {
    if (!req.is('application/json')) {
      return res.status(415).json({error: 'Envie os dados em JSON.'});
    }
    const supplied = req.get('X-CSRF-Token') || '';
    if (!/^[A-Za-z0-9_-]{43}$/.test(supplied) ||
        !timingSafeEqual(Buffer.from(supplied), Buffer.from(tokenFor(req)))) {
      return res.status(403).json({error: 'Não foi possível validar sua sessão. Tente novamente.'});
    }
    next();
  }

  app.get('/api/reviews/csrf', auth, (req, res) => res.json({token: tokenFor(req)}));

  app.get('/api/reviews', wrap(async (req, res) => {
    const sql = req.session.user?.role === 'admin'
      ? `SELECT r.id, r.rating, r.comment, r.approved, r.created_at, u.name
         FROM reviews r JOIN users u ON u.id=r.user_id ORDER BY r.id DESC`
      : `SELECT r.rating, r.comment, r.approved,
           to_char(r.created_at AT TIME ZONE 'America/Cuiaba', 'YYYY-MM-DD') AS created_at,
           split_part(trim(u.name), ' ', 1) AS name
         FROM reviews r JOIN users u ON u.id=r.user_id
         WHERE r.approved=true ORDER BY r.id DESC`;
    res.json((await pool.query(sql)).rows);
  }));

  function requireClient(req, res, next) {
    if (req.session.user.role !== 'client') {
      return res.status(403).json({error: 'Avaliações são exclusivas de clientes.'});
    }
    next();
  }

  const reviewLimit = rateLimit({
    windowMs: 10 * 60_000,
    limit: 5,
    keyGenerator: req => String(req.session.user.id),
    skipFailedRequests: true,
    message: {error: 'Você atingiu o limite de avaliações. Aguarde antes de enviar outra.'},
  });

  app.post('/api/reviews', auth, requireClient, verifyReviewWrite, reviewLimit, wrap(async (req, res) => {
    const {rating, comment, publicConsent} = req.body || {};
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 ||
        typeof comment !== 'string' || !comment.trim() || comment.length > 2000 ||
        publicConsent !== 'on') {
      return res.status(400).json({error: 'Informe nota, comentário e confirme a publicação.'});
    }
    await pool.query(
      'INSERT INTO reviews(user_id,rating,comment,approved) VALUES($1,$2,$3,false)',
      [req.session.user.id, rating, comment.trim()],
    );
    res.status(201).json({ok: true, published: false});
  }));

  app.patch('/api/reviews/:id', admin, verifyReviewWrite, wrap(async (req, res) => {
    const {id} = req.params;
    if (!/^[1-9][0-9]{0,9}$/.test(id) || Number(id) > 2147483647) {
      return res.status(400).json({error: 'Identificador de avaliação inválido.'});
    }
    const {approved} = req.body || {};
    if (typeof approved !== 'boolean') {
      return res.status(400).json({error: 'Informe se a avaliação deve ser publicada.'});
    }
    const result = await pool.query('UPDATE reviews SET approved=$1 WHERE id=$2', [approved, id]);
    if (!result.rowCount) return res.status(404).json({error: 'Avaliação não encontrada.'});
    res.json({ok: true});
  }));
}
