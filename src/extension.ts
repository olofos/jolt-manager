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

const joltLogOutput = [
    "2025-08-23 22:39:41.377694 [VERBOSE] Jolt version: 0.9.395",
    "2025-08-23 22:39:41.377864 [VERBOSE] Jolt command: jolt list",
    "2025-08-23 22:39:41.377913 [VERBOSE] Jolt host: localhost",
    "2025-08-23 22:39:41.377950 [VERBOSE] Jolt install path: /usr/bin/jolt",
    "2025-08-23 22:39:41.377984 [VERBOSE] Jolt workdir: /home/user/jolt-test",
    "2025-08-23 22:39:41.379020 [VERBOSE] Loaded: /home/user/jolt-test/file1.jolt",
    "2025-08-23 22:39:41.379220 [VERBOSE] Loaded: /home/user/jolt-test/file2.jolt",
    "2025-08-23 22:39:41.379484 [VERBOSE] Jolt cache path: /home/user/.cache/jolt",
    "2025-08-23 22:39:41.379648 [  DEBUG] New cache lock file: 1afc7494-8c5b-4a8c-ae57-5c996200ea05",
    "2025-08-23 22:39:41.380313 [VERBOSE] Cache size is 1.0 KiB (max 1024.0 MiB, 4 artifacts, 0 in use)",
].join("\n");

export function activate(context: vscode.ExtensionContext) {
    const joltTreeProvider = JoltTreeBuilder.parse(joltListOutput);
    vscode.window.registerTreeDataProvider("joltExplorerView", joltTreeProvider);
    vscode.commands.registerCommand("joltExplorer.refreshEntry", () => {
        const builder = new JoltTreeBuilder();
        const input = joltListOutput.split("\n");
        [...input.slice(0, 2), ...input.slice(4)].slice().forEach((element) => {
            builder.insert(element);
        });
        joltTreeProvider.refresh(builder.build());
    });
    vscode.commands.registerCommand("joltExplorer.item.build", () => {});
    vscode.commands.registerCommand("joltExplorer.item.buildWithParameters", () => {});
    vscode.commands.registerCommand("joltExplorer.item.inspect", () => {});
}

function parseJoltLog(input: string): string[] {
    const re = new RegExp("[-.:0-9 ]* \\[VERBOSE\\] Loaded: (.*)");
    return input.split("\n").reduce((list: string[], element) => {
        const match = re.exec(element);
        return match ? [...list, match[1]] : list;
    }, []);
}

export function deactivate() {}
