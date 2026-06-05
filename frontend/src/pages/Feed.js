import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Container, Typography, CircularProgress,
  Alert, Button, Fade
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Feed() {
  const { isLoggedIn } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const perPage = 6;

  const fetchPosts = useCallback(async (pageToFetch = 1) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/posts', {
        params: { page: pageToFetch, limit: perPage },
      });
      const fetchedPosts = Array.isArray(data.posts)
        ? data.posts
        : Array.isArray(data)
          ? data
          : [];

      const fetchedTotalCount = data.totalCount ?? (Array.isArray(data) ? data.length : fetchedPosts.length);
      const fetchedTotalPages = data.totalPages ?? Math.max(1, Math.ceil(fetchedTotalCount / perPage));
      const fetchedPage = data.page ?? pageToFetch;

      setPosts(fetchedPosts);
      setTotalPages(fetchedTotalPages);
      setTotalCount(fetchedTotalCount);
      setPage(fetchedPage);
    } catch {
      setError('Failed to load posts. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [perPage]);

  useEffect(() => { fetchPosts(page); }, [fetchPosts, page]);

  const handlePostCreated = useCallback(() => {
    setPage(1);
    fetchPosts(1);
  }, [fetchPosts]);

  const handleDelete = (id) => {
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <Box className="feed-bg">
      <Container maxWidth="sm" sx={{ py: 3 }}>
        {/* Create post */}
        {isLoggedIn && (
          <Fade in timeout={400}>
            <Box sx={{ mb: 2 }}>
              <CreatePost onPostCreated={handlePostCreated} />
            </Box>
          </Fade>
        )}

        {/* Feed header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography className="feed-title">
            {isLoggedIn ? 'Your Feed' : 'Public Feed'}
          </Typography>
          <Button
            size="small" startIcon={<RefreshIcon />}
            onClick={() => fetchPosts(page)} className="refresh-btn"
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>

        {/* States */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress className="loader" />
          </Box>
        )}

        {!loading && error && (
          <Alert severity="error" sx={{ borderRadius: 2 }}
            action={<Button size="small" onClick={() => fetchPosts(page)}>Retry</Button>}>
            {error}
          </Alert>
        )}

        {!loading && !error && posts.length === 0 && (
          <Box className="empty-state">
            <Typography className="empty-icon">🌍</Typography>
            <Typography className="empty-title">No posts yet</Typography>
            <Typography className="empty-sub">
              {isLoggedIn ? 'Be the first to share something!' : 'Sign in and be the first to post!'}
            </Typography>
          </Box>
        )}

        {!loading && !error && posts.map((post, i) => (
          <Fade in timeout={300 + i * 60} key={post._id}>
            <Box sx={{ mb: 2 }}>
              <PostCard post={post} onDelete={handleDelete} />
            </Box>
          </Fade>
        ))}

        {!loading && !error && totalCount > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, flexWrap: 'wrap', gap: 1 }}>
            <Typography sx={{ color: '#6B7280', fontSize: 13 }}>
              Showing {posts.length} of {totalCount} posts
            </Typography>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </Box>
        )}
      </Container>
    </Box>
  );
}
