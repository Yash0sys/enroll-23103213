import { getPriorityScore, TopKHeap, Notification } from '../src/fetchNotifications';

describe('Priority Inbox Logic', () => {
    test('test_weight_mapping', () => {
        expect(getPriorityScore({ Type: 'Placement' } as Notification)).toBe(3);
        expect(getPriorityScore({ Type: 'Result' } as Notification)).toBe(2);
        expect(getPriorityScore({ Type: 'Event' } as Notification)).toBe(1);
        expect(getPriorityScore({ Type: 'Unknown' } as Notification)).toBe(0);
    });

    test('test_streaming_updates', () => {
        const heap = new TopKHeap(3);
        
        const n1: Notification = { ID: '1', Type: 'Event', Message: '', Timestamp: '2026-04-22T17:50:00Z' };
        const n2: Notification = { ID: '2', Type: 'Placement', Message: '', Timestamp: '2026-04-22T17:50:00Z' };
        const n3: Notification = { ID: '3', Type: 'Result', Message: '', Timestamp: '2026-04-22T17:51:00Z' };
        const n4: Notification = { ID: '4', Type: 'Placement', Message: '', Timestamp: '2026-04-22T17:52:00Z' };
        
        heap.push(n1);
        heap.push(n2);
        heap.push(n3);

        let top = heap.getIDs();
        // n2 (Placement), n3 (Result), n1 (Event)
        expect(top).toEqual(['2', '3', '1']);

        // push n4 (Placement, newer than n2)
        heap.push(n4);
        top = heap.getIDs();
        // Since k=3, it should keep n4, n2, n3 (n1 gets evicted)
        expect(top).toEqual(['4', '2', '3']);
    });
});
