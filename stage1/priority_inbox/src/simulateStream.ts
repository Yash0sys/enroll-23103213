import fs from 'fs';
import path from 'path';
import { logger } from './logging_adapter';
import { TopKHeap, Notification, generateMockData } from './fetchNotifications';

function simulate() {
    logger.info("Starting simulation of streaming updates...");
    
    const heap = new TopKHeap(10);
    const initialData = generateMockData();
    
    // Initial fetch
    for (const n of initialData) {
        heap.push(n);
    }
    
    let previousIDs = heap.getIDs();
    fs.writeFileSync(path.join(__dirname, '../top10_snapshot_0.json'), JSON.stringify(heap.getSortedTopK(), null, 2));
    logger.info("Initial fetch completed", { previousIDs });

    const batches = [
        [
            { ID: "5", Type: "Placement", Message: "Final round", Timestamp: "2026-05-08T12:00:00Z" }
        ],
        [
            { ID: "6", Type: "Event", Message: "Seminar", Timestamp: "2026-05-08T13:00:00Z" },
            { ID: "7", Type: "Result", Message: "Quiz scores", Timestamp: "2026-05-08T14:00:00Z" }
        ],
        [
            { ID: "8", Type: "Placement", Message: "Offer accepted", Timestamp: "2026-05-08T15:00:00Z" }
        ]
    ];

    batches.forEach((batch, i) => {
        logger.info(`Applying batch ${i + 1}`);
        for (const n of batch) {
            heap.push(n as Notification);
        }
        
        const newIDs = heap.getIDs();
        logger.info(`Top 10 changes after batch ${i + 1}`, { previousIDs, newIDs });
        previousIDs = newIDs;
        
        fs.writeFileSync(path.join(__dirname, `../top10_snapshot_${i + 1}.json`), JSON.stringify(heap.getSortedTopK(), null, 2));
    });

    logger.info("Simulation completed.");
}

simulate();
