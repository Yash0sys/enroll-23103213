import { Box, Typography } from '@mui/material';
import { NotificationCard } from './NotificationCard';
import { Notification } from '../types/notification';

interface Props {
  notifications: Notification[];
  viewedIDs: Set<string>;
  onMarkViewed: (id: string) => void;
}

export function NotificationList({ notifications, viewedIDs, onMarkViewed }: Props) {
  if (notifications.length === 0) {
    return <Typography color="text.secondary">No notifications found.</Typography>;
  }

  return (
    <Box>
      {notifications.map(n => (
        <NotificationCard
          key={n.ID}
          notification={n}
          isNew={!viewedIDs.has(n.ID)}
          onMarkViewed={onMarkViewed}
        />
      ))}
    </Box>
  );
}
