import React, { useState } from 'react';
import {
  Card, CardContent, CardMedia, CardActions, Avatar, Box,
  Typography, IconButton, TextField, Button, Collapse,
  Divider, Tooltip
} from '@mui/material';
import {
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  ModeComment as CommentIcon,
  Delete as DeleteIcon,
  Send as SendIcon
} from '@mui/icons-material';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const API_BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function PostCard({ post: initialPost, onDelete }) {
  const { user, isLoggedIn } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commenting, setCommenting] = useState(false);

  const isLiked = user && post.likes.includes(user.username);
  const isOwner = user && post.username === user.username;
  // Derived flags above; keep state updates local to this component for clarity.

  const handleLike = async () => {
    if (!isLoggedIn) return;
    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      setPost((p) => ({ ...p, likes: data.likes }));
    } catch {}
  };

  const handleComment = async () => {
    if (!commentText.trim() || !isLoggedIn) return;
    setCommenting(true);
    try {
      const { data } = await api.post(`/posts/${post._id}/comment`, { text: commentText.trim() });
      setPost((p) => ({ ...p, comments: data.comments }));
      setCommentText('');
    } catch {}
    setCommenting(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete(post._id);
    } catch {}
  };

  const initials = post.username?.slice(0, 2).toUpperCase();
  const imageUrl = post.imageUrl ? `${API_BASE}${post.imageUrl}` : null;

  return (
    <Card className="post-card" elevation={0}>
      <CardContent sx={{ pb: 1 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar className="post-avatar" sx={{ width: 40, height: 40, fontSize: 14 }}>
              {initials}
            </Avatar>
            <Box>
              <Typography className="post-username">@{post.username}</Typography>
              <Typography className="post-time">{timeAgo(post.createdAt)}</Typography>
            </Box>
          </Box>
          {isOwner && (
            <Tooltip title="Delete post">
              <IconButton size="small" onClick={handleDelete} className="delete-btn">
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        {/* Text */}
        {post.text && (
          <Typography className="post-text" sx={{ mb: imageUrl ? 1.5 : 0 }}>
            {post.text}
          </Typography>
        )}
      </CardContent>

      {/* Image */}
      {imageUrl && (
        <CardMedia
          component="img"
          image={imageUrl}
          alt="post"
          className="post-image"
        />
      )}

      <CardActions sx={{ px: 2, py: 1 }}>
        {/* Like */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            size="small"
            onClick={handleLike}
            className={isLiked ? 'like-btn liked' : 'like-btn'}
            disabled={!isLoggedIn}
          >
            {isLiked ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
          </IconButton>
          <Typography className="action-count">{post.likes.length}</Typography>
        </Box>

        {/* Comment toggle */}
        <Box sx={{ display: 'flex', alignItems: 'center', ml: 1 }}>
          <IconButton
            size="small"
            onClick={() => setShowComments(!showComments)}
            className="comment-btn"
          >
            <CommentIcon fontSize="small" />
          </IconButton>
          <Typography className="action-count">{post.comments.length}</Typography>
        </Box>
      </CardActions>

      {/* Likes summary */}
      {post.likes.length > 0 && (
        <Box sx={{ px: 2, pb: 0.5 }}>
          <Typography className="likes-text">
            Liked by {post.likes.slice(0, 2).join(', ')}
            {post.likes.length > 2 && ` and ${post.likes.length - 2} others`}
          </Typography>
        </Box>
      )}

      {/* Comments section */}
      <Collapse in={showComments}>
        <Divider sx={{ mx: 2 }} />
        <Box sx={{ px: 2, pt: 1.5, pb: 1 }}>
          {post.comments.length === 0 && (
            <Typography className="no-comments">No comments yet. Be the first!</Typography>
          )}
          {post.comments.map((c) => (
            <Box key={c._id} className="comment-item">
              <Typography component="span" className="comment-author">@{c.username}</Typography>
              <Typography component="span" className="comment-text"> {c.text}</Typography>
            </Box>
          ))}

          {isLoggedIn && (
            <Box sx={{ display: 'flex', gap: 1, mt: 1.5, alignItems: 'center' }}>
              <Avatar className="comment-avatar" sx={{ width: 28, height: 28, fontSize: 11 }}>
                {user?.username?.slice(0, 2).toUpperCase()}
              </Avatar>
              <TextField
                fullWidth size="small" placeholder="Add a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleComment(); } }}
                className="comment-input"
                variant="outlined"
              />
              <Button
                size="small" variant="contained"
                className="comment-send-btn"
                onClick={handleComment}
                disabled={!commentText.trim() || commenting}
                sx={{ minWidth: 0, p: '6px' }}
              >
                <SendIcon fontSize="small" />
              </Button>
            </Box>
          )}
        </Box>
      </Collapse>
    </Card>
  );
}
