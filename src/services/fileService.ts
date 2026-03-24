import * as fs from 'fs';
import * as path from 'path';

export class FileService {
    /**
     * Read file asynchronously
     */
    public async readFile(filePath: string): Promise<string> {
        return new Promise((resolve, reject) => {
            fs.readFile(filePath, 'utf8', (err, data) => {
                if (err) return reject(err);
                resolve(data);
            });
        });
    }

    /**
     * Write file asynchronously
     */
    public async writeFile(filePath: string, content: string): Promise<void> {
        return new Promise((resolve, reject) => {
            fs.writeFile(filePath, content, 'utf8', (err) => {
                if (err) return reject(err);
                resolve();
            });
        });
    }

    /**
     * Get file extension
     */
    public getExtension(filePath: string): string {
        return path.extname(filePath);
    }

    /**
     * Change file extension
     */
    public changeExtension(filePath: string, newExtension: string): string {
        const directory = path.dirname(filePath);
        const filename = path.basename(filePath, path.extname(filePath));
        return path.join(directory, filename + newExtension);
    }

    /**
     * Check if file exists
     */
    public fileExists(filePath: string): boolean {
        return fs.existsSync(filePath);
    }
}