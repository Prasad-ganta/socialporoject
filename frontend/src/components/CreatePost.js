import React, { useState, useRef } from 'react';
import {
  Box, Card, CardContent, TextField, Button, Avatar,
  Typography, IconButton, CircularProgress, Collapse
} from '@mui/material';
import { Image as ImageIcon, Close as CloseIcon, Send as SendIcon } from '@mui/icons-material';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CreatePost({ onPostCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setPreview('');
    fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!text.trim() && !image) {
      setError('Add some text or an image');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      if (text.trim()) formData.append('text', text.trim());
      if (image) formData.append('image', image);

      // Post to backend
      const { data } = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Clear input and notify parent to prepend the new post
      setText('');
      removeImage();
      onPostCreated(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U';

  return (
    <Card className="create-post-card" elevation={0}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Avatar className="post-avatar" sx={{ width: 40, height: 40, fontSize: 14 }}>
            {initials}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth multiline rows={2}
              placeholder={`What's on your mind, ${user?.username}?`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              variant="outlined"
              className="post-input"
              sx={{ mb: preview ? 1.5 : 0 }}
            />

            <Collapse in={!!preview}>
              <Box className="image-preview-wrap">
                <img src={preview} alt="preview" className="image-preview" />
                <IconButton className="remove-img-btn" size="small" onClick={removeImage}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </Collapse>

            {error && (
              <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
                {error}
              </Typography>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
              <Box>
                <input
                  type="file" accept="image/*" ref={fileRef}
                  style={{ display: 'none' }} onChange={handleImage}
                />
                <IconButton
                  onClick={() => fileRef.current.click()}
                  className="attach-btn" size="small"
                  title="Add image"
                >
                  <ImageIcon />
                </IconButton>
              </Box>
              <Button
                variant="contained" size="small"
                className="post-submit-btn"
                onClick={handleSubmit}
                disabled={loading || (!text.trim() && !image)}
                endIcon={loading ? <CircularProgress size={14} color="inherit" /> : <SendIcon />}
              >
                Post
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
