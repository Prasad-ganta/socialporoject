import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Box, Avatar, Button,
  Menu, MenuItem, IconButton, Divider
} from '@mui/material';
import { KeyboardArrowDown, Logout, Public as PublicIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isLoggedIn } = useAuth();
  const [anchor, setAnchor] = useState(null);

  const initials = user?.username?.slice(0, 2).toUpperCase();

  return (
    <AppBar position="sticky" className="navbar" elevation={0}>
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PublicIcon className="nav-logo-icon" />
          <Typography variant="h6" className="nav-brand">SocialPlanet</Typography>
        </Box>

        {isLoggedIn ? (
          <Box>
            <Button
              onClick={(e) => setAnchor(e.currentTarget)}
              className="nav-user-btn"
              endIcon={<KeyboardArrowDown />}
              startIcon={
                <Avatar className="nav-avatar" sx={{ width: 28, height: 28, fontSize: 11 }}>
                  {initials}
                </Avatar>
              }
            >
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
                {user.username}
              </Typography>
            </Button>
            <Menu
              anchorEl={anchor}
              open={Boolean(anchor)}
              onClose={() => setAnchor(null)}
              className="nav-menu"
              PaperProps={{ elevation: 3, sx: { minWidth: 160, borderRadius: 2, mt: 1 } }}
            >
              <MenuItem disabled sx={{ opacity: 1 }}>
                <Box>
                  <Typography variant="body2" fontWeight={600}>@{user.username}</Typography>
                  <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                </Box>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => { logout(); setAnchor(null); }} sx={{ color: 'error.main', gap: 1 }}>
                <Logout fontSize="small" />
                <Typography variant="body2">Logout</Typography>
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Typography variant="body2" className="nav-guest">Explore posts</Typography>
        )}
      </Toolbar>
    </AppBar>
  );
}
