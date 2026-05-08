import { topNFromStream } from '../src/hooks/useNotifications';
import { Notification } from '../src/types/notification';

describe('Priority Hook Tests', () => {
  it('correctly sorts by priority and limits to k', () => {
    const notifs: Notification[] = [
      { ID: '1', Type: 'Event', Message: '', Timestamp: '2026-04-22T17:50:00Z' },
      { ID: '2', Type: 'Placement', Message: '', Timestamp: '2026-04-22T17:50:00Z' },
      { ID: '3', Type: 'Result', Message: '', Timestamp: '2026-04-22T17:51:00Z' },
      { ID: '4', Type: 'Placement', Message: '', Timestamp: '2026-04-22T17:52:00Z' }
    ];

    const result = topNFromStream(notifs, 3);
    const ids = result.map(r => r.ID);
    
    // Weight: Placement (3) > Result (2) > Event (1)
    // 4 is newer than 2.
    // Order: 4, 2, 3. Event (1) is evicted because k=3.
    expect(ids).toEqual(['4', '2', '3']);
  });

  it('filters by type', () => {
    const notifs: Notification[] = [
      { ID: '1', Type: 'Event', Message: '', Timestamp: '2026-04-22T17:50:00Z' },
      { ID: '2', Type: 'Placement', Message: '', Timestamp: '2026-04-22T17:50:00Z' },
    ];
    const result = topNFromStream(notifs, 10, 'Event');
    expect(result.length).toBe(1);
    expect(result[0].ID).toBe('1');
  });

  it('filters by unread only', () => {
    const notifs: Notification[] = [
      { ID: '1', Type: 'Event', Message: '', Timestamp: '2026-04-22T17:50:00Z' },
      { ID: '2', Type: 'Placement', Message: '', Timestamp: '2026-04-22T17:50:00Z' },
    ];
    const viewed = new Set(['2']);
    const result = topNFromStream(notifs, 10, undefined, true, viewed);
    expect(result.length).toBe(1);
    expect(result[0].ID).toBe('1');
  });
});
