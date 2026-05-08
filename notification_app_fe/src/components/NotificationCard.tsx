import { Card, CardContent, Typography, Badge, Button, Box, Chip } from '@mui/material';
import dayjs from 'dayjs';
import { Notification } from '../types/notification';

interface Props {
  notification: Notification;
  isNew: boolean;
  onMarkViewed: (id: string) => void;
}

const colorMap: Record<string, 'primary' | 'secondary' | 'info' | 'default'> = {
  Placement: 'primary',
  Result: 'secondary',
  Event: 'info'
};

export function NotificationCard({ notification, isNew, onMarkViewed }: Props) {
  return (
    <Card variant="outlined" sx={{ mb: 2, bgcolor: isNew ? 'background.paper' : '#f5f5f5' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Badge color="error" variant="dot" invisible={!isNew}>
              <Chip 
                label={notification.Type} 
                color={colorMap[notification.Type] || 'default'} 
                size="small" 
              />
            </Badge>
          </Box>
          <Typography variant="caption" color="text.secondary">
            {dayjs(notification.Timestamp).format('MMM D, YYYY h:mm A')}
          </Typography>
        </Box>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {notification.Message}
        </Typography>
        {isNew && (
          <Button size="small" variant="text" onClick={() => onMarkViewed(notification.ID)}>
            Mark as viewed
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
