import * as vscode from 'vscode';
import { encryptOnSave } from './commands/encryptOnSave';
import { decryptFile } from './commands/decryptFile';
import { encryptAsNewFile } from './commands/encryptAsNewFile';

export function activate(context: vscode.ExtensionContext) {
    let disposableEncrypt = vscode.commands.registerCommand('extension.encryptOnSave', encryptOnSave);
    let disposableDecrypt = vscode.commands.registerCommand('extension.decryptFile', decryptFile);
    let disposableEncryptAsNew = vscode.commands.registerCommand('extension.encryptAsNewFile', encryptAsNewFile);

    context.subscriptions.push(disposableEncrypt);
    context.subscriptions.push(disposableDecrypt);
    context.subscriptions.push(disposableEncryptAsNew);

    vscode.workspace.onDidSaveTextDocument((document) => {
        if (document.languageId === 'plaintext') {
            encryptOnSave(document);
        }
    });
}

export function deactivate() {}