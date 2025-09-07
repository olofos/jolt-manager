// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";
import { JoltTreeBuilder } from "./JoltTreeBuilder";
import * as cp from "child_process";
import { JoltTreeDataProvider } from "./JoltTreeDataProvider";

const JOLT = "uvx -p3.10 -q  --with setuptools jolt";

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

const joltInspectOutput = [
    "  test",
    "",
    "  Parameters",
    "    boolean_no_default   [\u001b[2mtrue\u001b[0m, \u001b[2mfalse\u001b[0m]",
    "    boolean_with_default   [\u001b[1mtrue\u001b[0m, \u001b[2mfalse\u001b[0m]",
    "    int               ",
    "    int_with_default   [default: \u001b[1m3\u001b[0m]",
    "    list              A list parameter",
    "    list_default      A list parameter [default: \u001b[1m['a', 'b', 'c']\u001b[0m]",
    "    list_values       A list parameter [\u001b[2ma\u001b[0m, \u001b[2mb\u001b[0m, \u001b[2mc\u001b[0m]",
    "    list_values_default   A list parameter [\u001b[2ma\u001b[0m, \u001b[1mb\u001b[0m, \u001b[1mc\u001b[0m]",
    "    param_help        Help message.",
    "    param_help_default   Help message. [default: \u001b[1mabc\u001b[0m]",
    "    param_help_values   Help message. [\u001b[2ma\u001b[0m, \u001b[2mb\u001b[0m, \u001b[2mc\u001b[0m]",
    "    param_help_values_default   Help message. [\u001b[1ma\u001b[0m, \u001b[2mb\u001b[0m, \u001b[2mc\u001b[0m]",
    "    param_no_help     ",
    "    param_no_help_default   [default: \u001b[1mabc\u001b[0m]",
    "    param_no_help_values   [\u001b[2ma\u001b[0m, \u001b[2mb\u001b[0m, \u001b[2mc\u001b[0m]",
    "    param_no_help_values_default   [\u001b[1ma\u001b[0m, \u001b[2mb\u001b[0m, \u001b[2mc\u001b[0m]",
    "",
    "  Definition",
    "    File              first_example.jolt (43)",
    "",
    "  Requirements",
    "    Unavailable (parameters must be set)",
    "",
].join("\n");

class Jolt {
    jolt: string = JOLT;
    cwd: string | undefined = vscode.workspace.workspaceFolders?.[0].uri.fsPath;

    run(cmd: string, callback: (error: any, stdout: string, stderr: string) => void) {
        return cp.exec(`${this.jolt} ${cmd}`, { cwd: this.cwd }, callback);
    }
}

export function activate(context: vscode.ExtensionContext) {
    const jolt = new Jolt();
    const joltTreeProvider = new JoltTreeDataProvider([]);
    vscode.window.registerTreeDataProvider("joltExplorerView", joltTreeProvider);
    vscode.commands.registerCommand("joltExplorer.refreshList", () => {
        console.warn('Running jolt list');
        jolt.run("list", (error: any, stdout: string, stderr: string) => {
            if (error) {
                console.error(`exec error: ${error}`);
                return;
            }
            console.warn(`stderr: ${stderr}`);
            console.log(`stdout: ${stdout}`);

            const builder = new JoltTreeBuilder();
            const input = stdout.split("\n");
            input.slice().forEach((element) => {
                if(element.trim() === "") {
                    return;
                }
                builder.insert(element.trim());
            });
            joltTreeProvider.refresh(builder.build());
        });
    });

    vscode.commands.registerCommand("joltExplorer.item.build", (arg) => {
        joltTreeProvider.clearStatus();
        joltTreeProvider.startBuild(arg.id);
        jolt.run(`build '${arg.id}'`, (error: any, stdout: string, stderr: string) => {
            if (error) {
                console.error(`exec error: ${error}`);
                joltTreeProvider.failBuild(arg.id);
                vscode.window.showErrorMessage(`jolt build '${arg.id}'`, { detail: `${error}`, modal: true });
                return;
            }
            console.warn(`stderr: ${stderr}`);
            console.warn(`stdout: ${stdout}`);
            joltTreeProvider.passBuild(arg.id);
            
            vscode.window.showInformationMessage(`jolt build '${arg.id}'`, { detail: stdout, modal: true });
        });
    });
    vscode.commands.registerCommand("joltExplorer.item.buildWithParameters", (arg) => {
        vscode.window.showInputBox({ title: `Parameters for jolt build '${arg.id}'` }).then((parameters) => {
            vscode.window.showInformationMessage(`jolt build '${arg.id}':${parameters}`);
        });
    });
    vscode.commands.registerCommand("joltExplorer.item.inspect", (arg) => {
        jolt.run(`inspect ${arg.id}`, (error: any, stdout: string, stderr: string) => {
            if (error) {
                console.error(`exec error: ${error}`);
                return;
            }
            console.warn(`stderr: ${stderr}`);
            console.warn(`stdout: ${stdout}`);
            vscode.window.showInformationMessage(`jolt inspect ${arg.id}`, { detail: stdout, modal: true });
        });
    });

    vscode.commands.executeCommand("joltExplorer.refreshList");

    // parseJoltInspect(joltInspectOutput);
}

function parseJoltInspect(input: string) {
    const lines = input.split("\n");
    const parametersIndex = lines.findIndex((line) => line === "  Parameters");
    for (let i = parametersIndex + 1; i < lines.length; i++) {
        const line = lines[i];
        if (line === "") {
            break;
        }

        const re = /^    ([A-[A-Za-z0-9_]+) +(.*)(\[.*\])?$/;
        const match = re.exec(line);
        const name = match?.[1];
        if (match?.[2]?.endsWith("]")) {
            const description = match[2];
            let bracketCount = 0;
            let defaultDescription = "";
            for (let j = description.length - 1; j >= 0; j--) {
                if (description[j] === "[") {
                    if (j === 0 || description[j - 1] !== "\u001b") {
                        bracketCount++;
                    }
                } else if (description[j] === "]") {
                    bracketCount--;
                }
                if (bracketCount === 0) {
                    defaultDescription = description.slice(j);
                    break;
                }
            }
            console.log(`"${name}" "${defaultDescription}" ${JSON.stringify(defaultDescription)}`);
        } else {
            console.log(name);
        }
    }
}

export function deactivate() {}
