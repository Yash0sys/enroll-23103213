import { useEffect, useState } from 'react';
import { Container, Typography, Box, Button, CircularProgress, Alert } from '@mui/material';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from '../components/NotificationList';

export default function Home() {
  const { allNotifications, viewedIDs, error, loading, refresh, markAsViewed, markAllAsViewed } = useNotifications();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          All Notifications
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
          <Button variant="contained" onClick={markAllAsViewed} disabled={allNotifications.length === 0}>
            Mark all viewed
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <NotificationList 
          notifications={allNotifications} 
          viewedIDs={viewedIDs} 
          onMarkViewed={markAsViewed} 
        />
      )}
    </Container>
  );
}
