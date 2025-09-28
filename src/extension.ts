import { XMLBuilder } from "fast-xml-parser";
import * as vscode from "vscode";

let intervalId: NodeJS.Timeout | undefined;

interface Problem extends Omit<vscode.Diagnostic, "range"> {
	resource: string;
	range: {
		start: {
			line: number;
			character: number;
		};
		end: {
			line: number;
			character: number;
		};
	};
}

export function activate(context: vscode.ExtensionContext) {
	const disposable = vscode.commands.registerCommand(
		"problems-as-file.export",
		async () => {
			await exportProblems(true);
		},
	);

	context.subscriptions.push(disposable);

	// Initial setup
	setupInterval();

	// Listen for configuration changes
	context.subscriptions.push(
		vscode.workspace.onDidChangeConfiguration((e) => {
			if (e.affectsConfiguration("problems-as-file")) {
				setupInterval();
			}
		}),
	);
}

function setupInterval() {
	if (intervalId) {
		clearInterval(intervalId);
		intervalId = undefined;
	}

	const config = vscode.workspace.getConfiguration("problems-as-file");
	const enabled = config.get<boolean>("interval.enabled");
	const seconds = config.get<number>("interval.seconds");

	if (enabled && seconds) {
		intervalId = setInterval(() => exportProblems(false), seconds * 1000);
	}
}

async function exportProblems(showNotification: boolean = false) {
	try {
		const config = vscode.workspace.getConfiguration("problems-as-file");
		const format = config.get<string>("output.format") || "json";
		const fileName =
			config.get<string>("output.fileName") || "project-problems";

		const allDiagnostics = vscode.languages.getDiagnostics();
		const problemsArray: Problem[] = [];

		for (const [uri, diagnostics] of allDiagnostics) {
			for (const diagnostic of diagnostics) {
				const { range, ...rest } = diagnostic;
				problemsArray.push({
					resource: uri.fsPath,
					...rest,
					range: {
						start: {
							line: range.start.line,
							character: range.start.character,
						},
						end: {
							line: range.end.line,
							character: range.end.character,
						},
					},
				});
			}
		}

		const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
		if (!workspaceFolder) {
			if (showNotification) {
				vscode.window.showErrorMessage("No workspace folder found");
			}
			return;
		}

		let outputContent = "";
		let fileExtension = "";

		switch (format) {
			case "xml": {
				const builder = new XMLBuilder({
					arrayNodeName: "problems",
					format: true,
				});
				outputContent = builder.build({
					problem: problemsArray,
				});
				fileExtension = "xml";
				break;
			}
			default: // json
				outputContent = JSON.stringify(problemsArray, null, 2);
				fileExtension = "json";
				break;
		}

		const outputFileName = `${fileName}.${fileExtension}`;
		const outputFilePath = vscode.Uri.joinPath(
			workspaceFolder.uri,
			outputFileName,
		);
		await vscode.workspace.fs.writeFile(
			outputFilePath,
			Buffer.from(outputContent, "utf8"),
		);

		if (showNotification) {
			vscode.window.showInformationMessage(
				`Exported ${problemsArray.length} problems to ${outputFileName}`,
			);
		}
	} catch (error) {
		const err = error as Error;
		if (showNotification) {
			vscode.window.showErrorMessage(
				`Failed to export problems: ${err.message}`,
			);
		}
	}
}

export function deactivate() {
	if (intervalId) {
		clearInterval(intervalId);
	}
}
