import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';

// 1. Initialize environment variables and express app
dotenv.config(); 
const app = express();
const PORT = process.env.PORT || 5000;

// 2. Setup Middleware
app.use(cors());
app.use(express.json());

// 3. Connect to Supabase Engine
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY; 
const supabase = createClient(supabaseUrl, supabaseKey);

console.log("⚡ Connected securely to Supabase PostgreSQL Cloud Engine");

// 4. Clean Email/Password Authentication Route
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if the user already exists in your custom table
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle(); 

    if (user) {
      // User exists -> Verify password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid email or password.' });
      }

      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
      return res.json({ token, user: { id: user.id, email: user.email }, message: 'Logged in successfully!' });
    }

    // User DOES NOT exist -> Auto-save credentials for signup
    console.log(`New credentials detected. Auto-saving ${email} to Supabase...`);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const insertPayload = { 
      email: email, 
      password: hashedPassword 
    };

    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([insertPayload])
      .select()
      .single();

    if (insertError) {
      console.error("❌ Auto-save failed in Supabase:", insertError);
      return res.status(500).json({ message: `Database Error: ${insertError.message}` });
    }

    const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return res.status(201).json({ 
      token, 
      user: { id: newUser.id, email: newUser.email }, 
      message: 'Credentials saved and logged in!' 
    });

  } catch (error) {
    console.error("Authentication system error:", error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// 5. Start Server Engine
app.listen(PORT, () => {
  console.log(`🚀 Clean Auth Server running on http://localhost:${PORT}`);
});