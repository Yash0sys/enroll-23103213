import fs from 'fs';
import path from 'path';

const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

const logFile = path.join(logsDir, `run_${new Date().toISOString().replace(/[:.]/g, '-')}.log`);

export const logger = {
    info: (message: string, ...meta: any[]) => {
        const line = `[INFO] ${new Date().toISOString()} - ${message} ${meta.length ? JSON.stringify(meta) : ''}`;
        console.error(line);
        fs.appendFileSync(logFile, line + '\n');
    },
    error: (message: string, ...meta: any[]) => {
        const line = `[ERROR] ${new Date().toISOString()} - ${message} ${meta.length ? JSON.stringify(meta) : ''}`;
        console.error(line);
        fs.appendFileSync(logFile, line + '\n');
    },
    debug: (message: string, ...meta: any[]) => {
        const line = `[DEBUG] ${new Date().toISOString()} - ${message} ${meta.length ? JSON.stringify(meta) : ''}`;
        console.debug(line);
        fs.appendFileSync(logFile, line + '\n');
    }
};
