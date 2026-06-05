import React from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';

// Simple, reusable pagination component
export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  const prev = () => onPageChange(Math.max(1, page - 1));
  const next = () => onPageChange(Math.min(totalPages, page + 1));

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'center', mt: 2 }}>
      <IconButton size="small" onClick={prev} disabled={page === 1}>
        <ChevronLeft />
      </IconButton>
      {pages.map((p) => (
        <Button key={p} size="small" variant={p === page ? 'contained' : 'text'} onClick={() => onPageChange(p)}>
          {p}
        </Button>
      ))}
      <IconButton size="small" onClick={next} disabled={page === totalPages}>
        <ChevronRight />
      </IconButton>
    </Box>
  );
}
