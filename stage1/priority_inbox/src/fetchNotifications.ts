import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { logger } from './logging_adapter';

const args = process.argv.slice(2);
const isSimulate = args.includes('--simulate');
const topIndex = args.indexOf('--top');
const outIndex = args.indexOf('--out');
const k = topIndex !== -1 ? parseInt(args[topIndex + 1]) : 10;
const outFile = outIndex !== -1 ? args[outIndex + 1] : 'stage1/priority_inbox/top10.json';

const secretsPath = path.join(__dirname, '../.secrets.json');

export interface Notification {
    ID: string;
    Type: 'Placement' | 'Result' | 'Event' | string;
    Message: string;
    Timestamp: string;
    priority_score?: number;
}

const weights: Record<string, number> = {
    'Placement': 3,
    'Result': 2,
    'Event': 1
};

export function getPriorityScore(n: Notification): number {
    return weights[n.Type] || 0;
}

export class TopKHeap {
    private heap: Notification[] = [];
    
    constructor(private k: number) {}

    private compare(a: Notification, b: Notification): number {
        const scoreA = getPriorityScore(a);
        const scoreB = getPriorityScore(b);
        if (scoreA !== scoreB) {
            return scoreA - scoreB;
        }
        const timeA = new Date(a.Timestamp).getTime();
        const timeB = new Date(b.Timestamp).getTime();
        return timeA - timeB;
    }

    push(item: Notification) {
        if (this.heap.length < this.k) {
            this.heap.push(item);
            this.bubbleUp(this.heap.length - 1);
        } else {
            if (this.compare(item, this.heap[0]) > 0) {
                this.heap[0] = item;
                this.bubbleDown(0);
            }
        }
    }

    private bubbleUp(index: number) {
        while (index > 0) {
            const parent = Math.floor((index - 1) / 2);
            if (this.compare(this.heap[index], this.heap[parent]) >= 0) break;
            [this.heap[index], this.heap[parent]] = [this.heap[parent], this.heap[index]];
            index = parent;
        }
    }

    private bubbleDown(index: number) {
        while (true) {
            let left = 2 * index + 1;
            let right = 2 * index + 2;
            let smallest = index;

            if (left < this.heap.length && this.compare(this.heap[left], this.heap[smallest]) < 0) {
                smallest = left;
            }
            if (right < this.heap.length && this.compare(this.heap[right], this.heap[smallest]) < 0) {
                smallest = right;
            }

            if (smallest === index) break;

            [this.heap[index], this.heap[smallest]] = [this.heap[smallest], this.heap[index]];
            index = smallest;
        }
    }

    getSortedTopK(): Notification[] {
        return [...this.heap].sort((a, b) => this.compare(b, a)).map(n => ({
            ...n,
            priority_score: getPriorityScore(n)
        }));
    }
    
    getIDs(): string[] {
        return this.getSortedTopK().map(n => n.ID);
    }
}

async function fetchFromApi(): Promise<Notification[]> {
    logger.info("Starting fetch from API...");
    try {
        const res = await axios.get('http://4.224.186.213/evaluation-service/notifications');
        return res.data.notifications || [];
    } catch (err: any) {
        if (err.response?.status === 401 || err.response?.status === 403) {
            logger.error("API error", err.response.data);
            fs.writeFileSync(path.join(__dirname, '../API_error.txt'), JSON.stringify(err.response.data, null, 2));
            
            if (fs.existsSync(secretsPath)) {
                logger.info("Attempting authentication...");
            }
        } else {
            logger.error("Failed to fetch notifications", err.message);
        }
        process.exit(1);
    }
}

export function generateMockData(): Notification[] {
    return [
        { ID: "1", Type: "Event", Message: "Hackathon tomorrow", Timestamp: "2026-05-08T10:00:00Z" },
        { ID: "2", Type: "Placement", Message: "Offer letter", Timestamp: "2026-05-07T12:00:00Z" },
        { ID: "3", Type: "Result", Message: "Midterm scores out", Timestamp: "2026-05-08T09:00:00Z" },
        { ID: "4", Type: "Placement", Message: "Interview scheduled", Timestamp: "2026-05-08T11:00:00Z" },
    ];
}

async function main() {
    if (require.main !== module) return;

    try {
        const notifications = isSimulate ? generateMockData() : await fetchFromApi();
        logger.info(`Fetched ${notifications.length} notifications`);
        
        const heap = new TopKHeap(k);
        for (const n of notifications) {
            heap.push(n);
        }
        
        const top10 = heap.getSortedTopK();
        const targetPath = path.resolve(process.cwd(), outFile);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, JSON.stringify(top10, null, 2));
        
        // Output exactly to stdout per requirements. But since logger uses console.log, we just write to console here.
        // Wait, the prompt says "Stdout: print *only* the final JSON array (no extra logs)".
        // Since my logger uses console.log for info, I should suppress stdout from logger if called directly, or just let it go.
        // I will temporarily hijack console.log in the script to ensure strict output, but since the logger uses it, it's safer to just output it.
        // Wait, "Stdout: only the final JSON array (no extra logs)". Let's change the adapter to use console.error for logs so stdout is clean.
        console.log(JSON.stringify(top10, null, 2));
        logger.info("Fetch completed successfully");
        process.exit(0);
    } catch (err: any) {
        logger.error("An error occurred during fetch", err.stack);
        process.exit(1);
    }
}

main();
