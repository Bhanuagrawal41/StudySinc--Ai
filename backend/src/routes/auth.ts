import crypto from 'crypto';
import { Router, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/user';
import { getJwtSecret, requireAuth, type AuthRequest } from '../middleware/auth';

const router = Router();

const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const authSchema = z.object({
  email: z.string().trim().email('Valid email is required').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

function setAuthCookie(res: Response, userId: string) {
  const token = jwt.sign({ userId }, getJwtSecret(), { expiresIn: '7d' });
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/',
  });
}

function clearAuthCookie(res: Response) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

function getFrontendUrl() {
  const raw = process.env.FRONTEND_URL || 'http://localhost:5173';
  return raw.split(',')[0].trim().replace(/\/+$/, '');
}

router.post('/signup', async (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  const email = parsed.data.email.toLowerCase();
  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await User.create({ email, passwordHash });

    setAuthCookie(res, String(user._id));
    return res.status(201).json({ user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error('Signup error:', (err as Error).message);
    return res.status(500).json({ error: 'Failed to create account' });
  }
});

router.post('/login', async (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  const email = parsed.data.email.toLowerCase();
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!user.passwordHash) {
      return res.status(401).json({ error: 'This account uses Google Sign-In. Please continue with Google.' });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    setAuthCookie(res, String(user._id));
    return res.json({ user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error('Login error:', (err as Error).message);
    return res.status(500).json({ error: 'Failed to log in' });
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ success: true });
});

router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.userId).select('_id email');
    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Authentication required' });
    }
    return res.json({ user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error('Auth me error:', (err as Error).message);
    return res.status(500).json({ error: 'Failed to load current user' });
  }
});

// Start Google OAuth 2.0 sign-in flow
router.get('/google', (_req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const frontendUrl = getFrontendUrl();

  if (!clientId || !clientSecret) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google sign-in is not configured on the server yet.')}`);
  }

  const state = crypto.randomBytes(16).toString('hex');
  res.cookie('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000,
    path: '/',
  });

  const redirectUri = `${frontendUrl}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// Handle Google OAuth 2.0 callback
router.get('/google/callback', async (req, res) => {
  const frontendUrl = getFrontendUrl();
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const expectedState = req.cookies?.oauth_state;

  res.clearCookie('oauth_state', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  if (!code || !state || !expectedState || state !== expectedState) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google sign-in failed or expired. Please try again.')}`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google sign-in is not configured.')}`);
  }

  try {
    const redirectUri = `${frontendUrl}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      throw new Error(`Token exchange failed (${tokenRes.status})`);
    }
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      throw new Error('Missing access_token from Google');
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!userRes.ok) {
      throw new Error(`Userinfo failed (${userRes.status})`);
    }
    const profile = (await userRes.json()) as { sub?: string; email?: string; email_verified?: boolean };

    if (!profile.sub || !profile.email || !profile.email_verified) {
      return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google account email is not verified.')}`);
    }

    const email = profile.email.toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: profile.sub }, { email }] });
    if (!user) {
      user = await User.create({ email, googleId: profile.sub });
    } else if (!user.googleId) {
      user.googleId = profile.sub;
      await user.save();
    }

    setAuthCookie(res, String(user._id));
    return res.redirect(`${frontendUrl}/`);
  } catch (err) {
    console.error('Google OAuth callback error:', (err as Error).message);
    return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google sign-in failed. Please try again.')}`);
  }
});

export default router;
