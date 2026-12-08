// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {




    // The command has been defined in the package.json file
    // Now provide the implementation of the command with registerCommand
    // The commandId parameter must match the command field in package.json
    const disposable = vscode.commands.registerCommand('java-stack-trace-jump.goToFrame',
        async () => {
            // Wait for the user to paste a frame and press Enter.
            const frame = await vscode.window.showInputBox({
                prompt: 'Paste a Java stack trace frame'
            });

            // Exit quietly if the user cancels or submits blank text.
            if (!frame?.trim()) {
                return;
            }

            const match = frame.trim().match(/\(([^()/:\\]+\.java):([1-9]\d*)\)$/);

            if (!match) {
                vscode.window.showWarningMessage('Paste a Java frame with a filename and line number, such as (PaymentService.java:12).');

                return;
            };

            const fileName = match[1];

            const lineNumber = Number(match[2]);

            const javaFiles = await vscode.workspace.findFiles('**/*.java');


            const matches = javaFiles.filter(uri => uri.path.split('/').pop() === fileName);

            // Start with the first candidate and handle the missing-file case.
            let file = matches[0];
            if (!file) {
                vscode.window.showWarningMessage(`Could not find ${fileName} in the open workspace.`);
                return;
            }

            if (matches.length > 1) {
                const framePrefix = frame.trim().slice(0, match.index).trim().replace(/^at\s+/, '');
                const qualifiedMethod = framePrefix.slice(framePrefix.lastIndexOf('/') + 1);
                const packageName = qualifiedMethod.split('.').slice(0, -2).join('.');

                // Collect files whose declared package matches the stack frame.
                const packageMatches: vscode.Uri[] = [];
                for (const candidate of matches) {
                    // Open the document so we can read its package declaration.
                    const candidateDocument = await vscode.workspace.openTextDocument(candidate);

                    // Capture the text between the package keyword and the semicolon.
                    const declaredPackage = candidateDocument.getText().match(/^\s*package\s+([\w$.]+)\s*;/m)?.[1];


                    // Keep candidates whose package matches exactly.
                    if (declaredPackage === packageName) {
                        packageMatches.push(candidate);
                    }
                }

                // Jump automatically when exactly one candidate matches the package.
                const packageMatch = packageMatches[0];
                if (packageMatches.length === 1 && packageMatch) {
                    file = packageMatch;
                } else {
                    // Use package matches if available. Otherwise, show all filename matches.
                    const candidates = packageMatches.length > 0 ? packageMatches : matches;

                    const choice = await vscode.window.showQuickPick(
                        candidates.map(uri => ({ label: vscode.workspace.asRelativePath(uri, true), uri })),
                        { placeHolder: `Choose the correct ${fileName}` }
                    );

                    // Exit quietly if the user cancels the picker.
                    if (!choice) {
                        return;
                    }

                    // Use the file selected in the picker.
                    file = choice.uri;
                }
            }

            // Load the file and check whether it contains the requested line.

            const document = await vscode.workspace.openTextDocument(file);

            if (lineNumber > document.lineCount) {
                vscode.window.showWarningMessage(`${fileName} has no line ${lineNumber}`);
                return;
            }

            // Stack traces count from 1. VS Code counts from 0, so line 12 becomes index 11.
            const position = new vscode.Position(lineNumber - 1, 0);

            // Open the file with the cursor at the start of the requested line.
            await vscode.window.showTextDocument(document, {
                selection: new vscode.Range(position, position)
            })

        });

    context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
export function deactivate() { }
