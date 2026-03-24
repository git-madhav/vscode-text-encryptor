import * as vscode from 'vscode';
import { EncryptionService } from '../services/encryptionService';
import { FileService } from '../services/fileService';
import { PasswordService } from '../services/passwordService';

export async function encryptAsNewFile(document?: vscode.TextDocument | any) {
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

        // Get password from user
        const password = await passwordService.getPassword(true);

        // Get file content
        const plainText = targetDoc.getText();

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
            return; // User cancelled
        }

        // Encrypt content
        const encrypted = encryptionService.encrypt(plainText, password);

        // Write encrypted file
        await fileService.writeFile(saveUri.fsPath, encrypted.iv);

        vscode.window.showInformationMessage(`File encrypted successfully: ${saveUri.fsPath}`);
    } catch (error) {
        vscode.window.showErrorMessage(`Encryption failed: ${error}`);
    }
}
