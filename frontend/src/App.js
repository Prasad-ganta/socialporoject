import React, { useState } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Box } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Feed from './pages/Feed';
import Login from './pages/Login';
import Signup from './pages/Signup';
import './App.css';

const theme = createTheme({
  palette: {
    primary: { main: '#6C63FF' },
    secondary: { main: '#FF6584' },
    background: { default: '#F0F2F7', paper: '#FFFFFF' },
    text: { primary: '#1A1A2E', secondary: '#6B7280' },
  },
  typography: {
    fontFamily: '"Nunito", "Segoe UI", sans-serif',
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', borderRadius: 10, fontWeight: 600 },
        containedPrimary: {
          background: 'linear-gradient(135deg, #6C63FF 0%, #8B5CF6 100%)',
          boxShadow: '0 4px 14px rgba(108,99,255,0.3)',
          '&:hover': { boxShadow: '0 6px 20px rgba(108,99,255,0.4)' }
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            '&.Mui-focused fieldset': { borderColor: '#6C63FF' }
          }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 16, border: '1px solid #E5E7EB' }
      }
    }
  }
});

function AppContent() {
  const { isLoggedIn } = useAuth();
  const [page, setPage] = useState('login');

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Navbar />
      {isLoggedIn ? (
        <Feed />
      ) : page === 'login' ? (
        <Login onSwitch={() => setPage('signup')} />
      ) : (
        <Signup onSwitch={() => setPage('login')} />
      )}
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
