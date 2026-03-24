# vscode-text-encryptor

## Overview
vscode-text-encryptor is a Visual Studio Code extension that allows users to encrypt text files upon saving and decrypt them for editing. This extension ensures that sensitive information can be securely stored while still being easily accessible for editing within the VS Code interface.

## Features
- Automatically encrypts text files when saved.
- Decrypts encrypted files for viewing and editing.
- Utilizes strong encryption algorithms to ensure data confidentiality.
- Simple and intuitive commands for encrypting and decrypting files.

## Installation
1. Clone the repository:
   ```
   git clone https://github.com/yourusername/vscode-text-encryptor.git
   ```
2. Navigate to the project directory:
   ```
   cd vscode-text-encryptor
   ```
3. Install the dependencies:
   ```
   npm install
   ```
4. Open the project in Visual Studio Code:
   ```
   code .
   ```

## Usage
- To encrypt a file, simply save it. The extension will automatically handle the encryption process and save the encrypted content to a specified file.
- To decrypt an encrypted file, use the command palette (Ctrl+Shift+P) and select the "Decrypt File" command. This will open the encrypted file and display the plain text for editing.

## Encryption Method
The extension uses AES (Advanced Encryption Standard) for encrypting and decrypting text. This ensures that the data remains secure and confidential.

## Contributing
Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.