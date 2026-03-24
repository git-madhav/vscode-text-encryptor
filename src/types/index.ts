export interface EncryptedFile {
    fileName: string;
    content: string;
    encryptionMethod: string;
}

export interface PlainText {
    content: string;
}

export interface EncryptedData {
    iv: string;
    encryptedText: string;
    authTag: string;
}

export interface PasswordManager {
    getPassword(): Promise<string>;
    setPassword(password: string): Promise<void>;
}