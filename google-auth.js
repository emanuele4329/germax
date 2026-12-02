import { createHash, randomBytes } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { rateLimit } from 'express-rate-limit';

const accountPage = '/conta.html';
const oauthLifetime = 10 * 60 * 1000;
const randomToken = () => randomBytes(32).toString('base64url');
const saveSession = req => new Promise((resolve, reject) => {
  req.session.save(error => error ? reject(error) : resolve());
});

export function installGoogleAuth(app, pool, { clientId, clientSecret, redirectUri, production }) {
  const callbackPath = '/api/auth/google/callback';
  const enabled = Boolean(clientId && clientSecret && redirectUri);
  if (!enabled) {
    app.get(['/api/auth/google', callbackPath], (req, res) => {
      res.redirect(accountPage + '?google=unavailable');
    });
    return false;
  }

  const callback = new URL(redirectUri);
  const localHttp = !production && callback.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(callback.hostname);
  if ((!localHttp && callback.protocol !== 'https:') || callback.pathname !== callbackPath ||
      callback.search || callback.hash || callback.username || callback.password) {
    throw new Error('Configure GOOGLE_REDIRECT_URI com a URL completa de retorno do Google.');
  }

  const client = new OAuth2Client(clientId, clientSecret, redirectUri);
  const startLimit = rateLimit({ windowMs: 60_000, limit: 10 });
  app.get('/api/auth/google', startLimit, async (req, res, next) => {
    if (req.session.user) return res.redirect(accountPage);
    const state = randomToken();
    const nonce = randomToken();
    const verifier = randomToken();
    req.session.googleAuth = { state, nonce, verifier, expiresAt: Date.now() + oauthLifetime };
    try {
      await saveSession(req);
      res.redirect(client.generateAuthUrl({
        scope: ['openid', 'email', 'profile'],
        access_type: 'online',
        prompt: 'select_account',
        state,
        nonce,
        code_challenge: createHash('sha256').update(verifier).digest('base64url'),
        code_challenge_method: 'S256',
      }));
    } catch (error) {
      next(error);
    }
  });

  app.get(callbackPath, async (req, res) => {
    if (req.session.user) return res.redirect(accountPage);
    const attempt = req.session.googleAuth;
    const { state, code, error } = req.query;
    if (!attempt || attempt.expiresAt <= Date.now() || state !== attempt.state) {
      return res.redirect(accountPage + '?google=retry');
    }

    try {
      delete req.session.googleAuth;
      await saveSession(req);
      if (error === 'access_denied') return res.redirect(accountPage + '?google=canceled');
      if (typeof code !== 'string' || !code) return res.redirect(accountPage + '?google=retry');

      const { tokens } = await client.getToken({ code, codeVerifier: attempt.verifier });
      const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: clientId });
      const profile = ticket.getPayload();
      if (profile?.nonce !== attempt.nonce || profile?.email_verified !== true ||
          typeof profile.sub !== 'string' || !profile.sub || !profile.email ||
          profile.email.length > 200) {
        return res.redirect(accountPage + '?google=retry');
      }

      const email = profile.email.toLowerCase();
      const name = (profile.name?.trim() || email.split('@')[0]).slice(0, 120);
      const findClient = async () => (await pool.query(
        "SELECT id, name, role FROM users WHERE google_sub = $1 AND role = 'client'",
        [profile.sub],
      )).rows[0];

      let user = await findClient();
      if (!user) {
        user = (await pool.query(
          `INSERT INTO users(name, email, google_sub, role)
           VALUES($1, $2, $3, 'client')
           ON CONFLICT DO NOTHING RETURNING id, name, role`,
          [name, email, profile.sub],
        )).rows[0] || await findClient();
      }
      if (!user) return res.redirect(accountPage + '?google=existing');

      await new Promise((resolve, reject) => {
        req.session.regenerate(err => err ? reject(err) : resolve());
      });
      req.session.user = user;
      await saveSession(req);
      res.redirect(accountPage);
    } catch {
      res.redirect(accountPage + '?google=retry');
    }
  });
  return true;
}
