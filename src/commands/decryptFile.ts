import * as vscode from 'vscode';
import { EncryptionService } from '../services/encryptionService';
import { FileService } from '../services/fileService';
import { PasswordService } from '../services/passwordService';

// Global map to track decrypted documents and their source encrypted files
const decryptedDocuments = new Map<string, { encFilePath: string; password: string }>();

export async function decryptFile(fileUri?: vscode.Uri) {
    try {
        const fileService = new FileService();
        const passwordService = new PasswordService();
        const encryptionService = new EncryptionService();

        let encryptedFilePath: string;

        // If file URI is provided (from Explorer context), use it directly
        if (fileUri) {
            encryptedFilePath = fileUri.fsPath;
        } else {
            // Otherwise, open file dialog
            const files = await vscode.window.showOpenDialog({
                canSelectFiles: true,
                canSelectFolders: false,
                filters: {
                    'Encrypted Files': ['enc'],
                    'All Files': ['*']
                },
                title: 'Select encrypted file'
            });

            if (!files || files.length === 0) {
                return;
            }

            encryptedFilePath = files[0].fsPath;
        }

        // Read encrypted file
        const encryptedContent = await fileService.readFile(encryptedFilePath);

        // Get password from user
        const password = await passwordService.getPassword(false);

        // Decrypt content
        const decryptedText = encryptionService.decrypt(encryptedContent, password);

        // Open decrypted content in new editor
        const document = await vscode.workspace.openTextDocument({
            language: 'plaintext',
            content: decryptedText
        });

        // Store the mapping of this document to its encrypted file and password
        decryptedDocuments.set(document.uri.toString(), {
            encFilePath: encryptedFilePath,
            password: password
        });

        // Store password for the encrypted file
        passwordService.setPasswordForFile(encryptedFilePath, password);

        await vscode.window.showTextDocument(document);

        vscode.window.showInformationMessage('File decrypted successfully');
    } catch (error) {
        vscode.window.showErrorMessage(`Decryption failed: ${error}`);
    }
}

export function getDecryptedDocumentInfo(docUri: string) {
    return decryptedDocuments.get(docUri);
}

export function clearDecryptedDocumentInfo(docUri: string) {
    decryptedDocuments.delete(docUri);
}