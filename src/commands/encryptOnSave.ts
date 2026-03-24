import * as vscode from 'vscode';
import { EncryptionService } from '../services/encryptionService';
import { FileService } from '../services/fileService';
import { PasswordService } from '../services/passwordService';
import { getDecryptedDocumentInfo, clearDecryptedDocumentInfo } from './decryptFile';

export async function encryptOnSave(document?: vscode.TextDocument | any): Promise<void> {
    try {
        const fileService = new FileService();
        const passwordService = new PasswordService();
        const encryptionService = new EncryptionService();

        // If document is not provided, get from active editor
        let targetDoc = document;
        if (!targetDoc || !targetDoc.getText) {
            const activeEditor = vscode.window.activeTextEditor;
            if (!activeEditor) {
                vscode.window.showErrorMessage('No active text editor found');
                return;
            }
            targetDoc = activeEditor.document;
        }

        // Check if this is a decrypted file
        const decryptedInfo = getDecryptedDocumentInfo(targetDoc.uri.toString());
        
        let password: string;
        let saveFilePath: string;

        if (decryptedInfo) {
            // This is a file that was decrypted - ask for password to verify it matches
            const enteredPassword = await passwordService.getPassword(false);
            
            // Verify password matches the original
            if (enteredPassword !== decryptedInfo.password) {
                const action = await vscode.window.showErrorMessage(
                    'Password does not match the original. What would you like to do?',
                    'Save As New File',
                    'Try Again',
                    'Cancel'
                );

                if (action === 'Try Again') {
                    // Recursively try again with the same document
                    return encryptOnSave(targetDoc);
                }

                if (action === 'Save As New File') {
                    // Clear the cached decrypted info since we're saving as new
                    clearDecryptedDocumentInfo(targetDoc.uri.toString());
                    return encryptAsNewFile(targetDoc);
                }

                // Cancel - clear the cached info
                clearDecryptedDocumentInfo(targetDoc.uri.toString());
                return;
            }

            password = enteredPassword;
            saveFilePath = decryptedInfo.encFilePath;

            // Confirm with user they want to save to original file
            const confirmSave = await vscode.window.showInformationMessage(
                `Save encrypted changes to ${decryptedInfo.encFilePath.split('\\').pop()}?`,
                'Yes',
                'Save As New File',
                'Cancel'
            );

            if (confirmSave === 'Cancel' || !confirmSave) {
                // Clear the cached info if user cancels
                clearDecryptedDocumentInfo(targetDoc.uri.toString());
                return;
            }

            if (confirmSave === 'Save As New File') {
                clearDecryptedDocumentInfo(targetDoc.uri.toString());
                return encryptAsNewFile(targetDoc);
            }
        } else {
            // This is a new file - prompt for password and location
            password = await passwordService.getPassword(true);

            // Show save dialog
            const saveUri = await vscode.window.showSaveDialog({
                defaultUri: vscode.Uri.file(fileService.changeExtension(targetDoc.uri.fsPath, '.enc')),
                filters: {
                    'Encrypted Files': ['enc'],
                    'All Files': ['*']
                },
                title: 'Save encrypted file'
            });

            if (!saveUri) {
                return; // User cancelled
            }

            saveFilePath = saveUri.fsPath;
        }

        // Get file content
        const plainText = targetDoc.getText();

        // Encrypt content
        const encrypted = encryptionService.encrypt(plainText, password);

        // Write encrypted file
        await fileService.writeFile(saveFilePath, encrypted.iv);

        vscode.window.showInformationMessage(`File encrypted successfully: ${saveFilePath}`);
    } catch (error) {
        vscode.window.showErrorMessage(`Encryption failed: ${error}`);
    }
}

async function encryptAsNewFile(targetDoc: vscode.TextDocument): Promise<void> {
    try {
        const fileService = new FileService();
        const passwordService = new PasswordService();
        const encryptionService = new EncryptionService();

        // Get new password
        const password = await passwordService.getPassword(true);

        // Show save dialog
        const saveUri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file(fileService.changeExtension(targetDoc.uri.fsPath, '.enc')),
            filters: {
                'Encrypted Files': ['enc'],
                'All Files': ['*']
            },
            title: 'Save encrypted file as'
        });

        if (!saveUri) {
            return;
        }

        // Get file content
        const plainText = targetDoc.getText();

        // Encrypt content
        const encrypted = encryptionService.encrypt(plainText, password);

        // Write encrypted file
        await fileService.writeFile(saveUri.fsPath, encrypted.iv);

        vscode.window.showInformationMessage(`File encrypted successfully: ${saveUri.fsPath}`);
    } catch (error) {
        vscode.window.showErrorMessage(`Encryption failed: ${error}`);
    }
}