import { useEffect, useState, useMemo } from 'react';
import { Container, Typography, Box, CircularProgress, Alert } from '@mui/material';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from '../components/NotificationList';
import { PriorityControls } from '../components/PriorityControls';

export default function PriorityPage() {
  const { viewedIDs, error, loading, refresh, markAsViewed, getTopN } = useNotifications();
  
  const [n, setN] = useState(10);
  const [typeFilter, setTypeFilter] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const topNotifications = useMemo(() => {
    return getTopN(n, typeFilter, unreadOnly);
  }, [n, typeFilter, unreadOnly, getTopN]);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
        Priority Inbox
      </Typography>

      <PriorityControls
        n={n}
        setN={setN}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        unreadOnly={unreadOnly}
        setUnreadOnly={setUnreadOnly}
      />

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <NotificationList 
          notifications={topNotifications} 
          viewedIDs={viewedIDs} 
          onMarkViewed={markAsViewed} 
        />
      )}
    </Container>
  );
}
