import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL || 'https://zidcnigvdbefnnycocvk.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseKey) {
    console.error("❌ ERROR: SUPABASE_ANON_KEY is missing from your .env file!");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Endpoint: Checks if an email exists in your system before password input
app.get('/api/auth/check-user', async (req, res) => {
    const email = req.query.email;
    if (!email) return res.status(400).json({ message: 'Email parameter required.' });

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: 'a-dummy-incorrect-password-check-string'
        });

        if (error && error.message === 'Invalid login credentials') {
            return res.status(200).json({ exists: true });
        }

        return res.status(404).json({ exists: false, message: 'User not registered.' });
    } catch (err) {
        return res.status(500).json({ message: 'Internal lookup engine error.' });
    }
});

// Google OAuth Initiation Endpoint
app.get('/api/auth/google', async (req, res) => {
    try {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: 'http://localhost:5000/api/auth/callback',
            },
        });
        if (error) throw error;
        res.status(200).json({ url: data.url });
    } catch (err) {
        res.status(500).json({ message: 'Failed to initialize Google pathway.', error: err.message });
    }
});

// The Smart Auth Callback Router
app.get('/api/auth/callback', async (req, res) => {
    const code = req.query.code;
    if (!code) return res.redirect('http://127.0.0.1:5500/frontend/login.html?error=missing_code');

    try {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;

        const session = data.session;
        const user = data.user;

        if (session && user) {
            const isBrandNewAccount = user.created_at === user.last_sign_in_at;
            if (isBrandNewAccount) {
                const tempClient = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
                await tempClient.auth.signOut();
                return res.redirect(`http://127.0.0.1:5500/frontend/signup.html?status=new_user_attempt&email=${encodeURIComponent(user.email)}`);
            } else {
                return res.redirect(`http://127.0.0.1:5500/frontend/dashboard.html#access_token=${session.access_token}&email=${encodeURIComponent(user.email)}`);
            }
        }
        res.redirect('http://127.0.0.1:5500/frontend/login.html');
    } catch (err) {
        res.redirect('http://127.0.0.1:5500/frontend/signup.html?status=new_user_attempt');
    }
});

// Email/Password Login Endpoint
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return res.status(400).json({ message: error.message });
        res.status(200).json({ token: data.session.access_token, user: data.user });
    } catch (err) {
        res.status(500).json({ message: 'Server communication error.' });
    }
});

// Email/Password Signup Endpoint with Auto-Session Passback
app.post('/api/auth/signup', async (req, res) => {
    const { email, password, name } = req.body;
    try {
        const { data, error } = await supabase.auth.signUp({ 
            email, 
            password,
            options: {
                data: { full_name: name || '' }
            }
        });
        if (error) return res.status(400).json({ message: error.message });
        
        // If email confirmation is disabled, Supabase returns a live session instantly
        if (data.session) {
            return res.status(201).json({ 
                message: 'Registration successful!', 
                token: data.session.access_token,
                user: data.user 
            });
        }
        
        res.status(201).json({ message: 'Registration initial link processed successfully.' });
    } catch (err) {
        res.status(500).json({ message: 'Server communication error.' });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running securely on http://localhost:${PORT}`);
});