import * as crypto from 'crypto';
import { EncryptedData } from '../types/index';

export class EncryptionService {
    private algorithm = 'aes-256-gcm';

    /**
     * Encrypts plain text using AES-256-GCM (strong encryption)
     */
    public encrypt(plainText: string, password: string): EncryptedData {
        try {
            // Derive key from password using PBKDF2
            const salt = crypto.randomBytes(32);
            const key = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');

            // Generate IV and encrypt
            const iv = crypto.randomBytes(16);
            const cipher = crypto.createCipheriv(this.algorithm, key, iv);

            let encryptedText = cipher.update(plainText, 'utf8', 'hex');
            encryptedText += cipher.final('hex');

            const authTag = (cipher as any).getAuthTag();

            // Combine salt, IV, authTag, and encrypted text
            const combined = salt.toString('hex') + ':' + iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encryptedText;

            return {
                iv: combined,
                encryptedText: '',
                authTag: ''
            };
        } catch (error) {
            throw new Error(`Encryption failed: ${error}`);
        }
    }

    /**
     * Decrypts encrypted text using AES-256-GCM
     */
    public decrypt(encryptedData: string, password: string): string {
        try {
            // Parse the combined data
            const parts = encryptedData.split(':');
            if (parts.length !== 4) {
                throw new Error('Invalid encrypted data format');
            }

            const salt = Buffer.from(parts[0], 'hex');
            const iv = Buffer.from(parts[1], 'hex');
            const authTag = Buffer.from(parts[2], 'hex');
            const encryptedText = parts[3];

            // Derive key using same password and salt
            const key = crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');

            // Decrypt
            const decipher = crypto.createDecipheriv(this.algorithm, key, iv);
            (decipher as any).setAuthTag(authTag);

            let decryptedText = decipher.update(encryptedText, 'hex', 'utf8');
            decryptedText += decipher.final('utf8');

            return decryptedText;
        } catch (error) {
            throw new Error(`Decryption failed: ${error}`);
        }
    }
}