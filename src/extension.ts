// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "java-stack-trace-jump" is now active!');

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

		if(!match){
			vscode.window.showWarningMessage('Paste a Java frame with a filename and line number, such as (PaymentService.java:12).');
		
		return;
		};

		const fileName = match[1];

		const lineNumber = Number(match[2]);

		const javaFiles = await vscode.workspace.findFiles('**/*.java');

		console.log('Workspace folders:', vscode.workspace.workspaceFolders?.map(folder => folder.uri.fsPath));
	    console.log('Java files found:', javaFiles.map(file => file.fsPath));
		const matches = javaFiles.filter(uri => uri.path.split('/').pop() === fileName);

		// Get the first candidate so we can check whether any file was found.
		const file = matches[0];
		if(!file){
			vscode.window.showWarningMessage(`Could not find ${fileName} in the open workspace.`);
			return;
		}
		// If there are duplicates, wait for the package-matching step before choosing.
		if(matches.length > 1){
			vscode.window.showWarningMessage(`Found multiple files names ${fileName}.`);
			return;
		}

		// Load the file and check whether it contains the requested line.

		const document = await vscode.workspace.openTextDocument(file);
		if(lineNumber > document.lineCount){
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
export function deactivate() {}
