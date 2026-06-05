import React, { useState } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Alert, CircularProgress, Link, InputAdornment, IconButton
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Signup({ onSwitch }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', form);
      login(data.token, data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="auth-container">
      <Box className="auth-brand">
        <Typography className="brand-logo">🌐</Typography>
        <Typography className="brand-name">SocialPlanet</Typography>
        <Typography className="brand-tagline">Join the community</Typography>
      </Box>

      <Card className="auth-card" elevation={0}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" className="auth-title">Create account</Typography>
          <Typography variant="body2" className="auth-subtitle">Start sharing today</Typography>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth label="Username" name="username"
              value={form.username} onChange={handleChange}
              required margin="normal" variant="outlined"
              className="auth-field"
            />
            <TextField
              fullWidth label="Email" name="email" type="email"
              value={form.email} onChange={handleChange}
              required margin="normal" variant="outlined"
              className="auth-field"
            />
            <TextField
              fullWidth label="Password" name="password"
              type={showPw ? 'text' : 'password'}
              value={form.password} onChange={handleChange}
              required margin="normal" variant="outlined"
              className="auth-field"
              helperText="Min. 6 characters"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPw(!showPw)} edge="end" size="small">
                        {showPw ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />
            <Button
              type="submit" fullWidth variant="contained"
              className="auth-btn" disabled={loading}
              sx={{ mt: 2, mb: 2 }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
            </Button>
          </form>

          <Typography variant="body2" align="center" sx={{ color: 'text.secondary' }}>
            Already have an account?{' '}
            <Link component="button" onClick={onSwitch} className="auth-link" underline="hover">
              Sign in
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
