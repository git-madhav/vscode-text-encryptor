import * as vscode from 'vscode';

export class PasswordService {
    // Map file paths to their passwords for the current session
    private filePasswords: Map<string, string> = new Map();

    /**
     * Get password from user input (prompt dialog)
     */
    public async getPassword(isNewPassword: boolean = false): Promise<string> {
        const prompt = isNewPassword ? 'Enter encryption password (min 8 characters):' : 'Enter decryption password:';
        
        const password = await vscode.window.showInputBox({
            prompt,
            password: true,
            ignoreFocusOut: true,
            validateInput: (value) => {
                if (isNewPassword && value.length < 8) {
                    return 'Password must be at least 8 characters long';
                }
                if (value.length === 0) {
                    return 'Password cannot be empty';
                }
                return '';
            }
        });

        if (!password) {
            throw new Error('Password input cancelled');
        }

        return password;
    }

    /**
     * Store password for a specific file
     */
    public setPasswordForFile(filePath: string, password: string): void {
        this.filePasswords.set(filePath, password);
    }

    /**
     * Get stored password for a file
     */
    public getPasswordForFile(filePath: string): string | null {
        return this.filePasswords.get(filePath) || null;
    }

    /**
     * Check if password exists for file
     */
    public hasPasswordForFile(filePath: string): boolean {
        return this.filePasswords.has(filePath);
    }

    /**
     * Clear password for a specific file
     */
    public clearPasswordForFile(filePath: string): void {
        this.filePasswords.delete(filePath);
    }

    /**
     * Clear all stored passwords
     */
    public clearAllPasswords(): void {
        this.filePasswords.clear();
    }
}