// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import { JoltTreeBuilder } from "./JoltTreeBuilder";

const joltListOutput = [
    "aaa",
    "aaa/bbb/c1",
    "aaa/bbb/c2/d2",
    "aaa/bbb/c3",
    "aaa/ccc/d/e",
    "xxx/bbb",
    "xxx/bbb/ccc",
    "xxx/yyy/zzz",
    "www/yyy/zzz",
    "www/yyy/vvv",
].join("\n");

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
    // Use the console to output diagnostic information (console.log) and errors (console.error)
    // This line of code will only be executed once when your extension is activated
    console.log('Congratulations, your extension "jolt-manager" is now active!');

    vscode.window.registerTreeDataProvider("joltExplorerView", JoltTreeBuilder.parse(joltListOutput));
}

// This method is called when your extension is deactivated
export function deactivate() {}
