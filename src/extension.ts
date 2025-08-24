// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
    // Use the console to output diagnostic information (console.log) and errors (console.error)
    // This line of code will only be executed once when your extension is activated
    console.log('Congratulations, your extension "jolt-manager" is now active!');

    vscode.window.registerTreeDataProvider("joltExplorerView", new JoltTreeDataProvider());
}

const data = [
    "aaa",
    "aaa/bbb/c1",
    "aaa/bbb/c2",
    "aaa/bbb/c3",
    "aaa/ccc/d",
    "xxx/bbb",
    "xxx/bbb/ccc",
    "xxx/yyy/zzz",
    "www/yyy/zzz",
    "www/yyy/vvv",
];

function parseJoltTasks(input: string[]): JoltTreeItem[] {
    const root = new JoltTreeItem("/", "/", []);
    for (const item of input) {
        console.log(item);
        root.insertChild(item, item);
    }
    console.log(root);
    return root.children || [];
}

class JoltTreeDataProvider implements vscode.TreeDataProvider<JoltTreeItem> {
    onDidChangeTreeData?: vscode.Event<JoltTreeItem | null | undefined> | undefined;

    data: JoltTreeItem[];

    constructor() {
        this.data = parseJoltTasks(data) || [];
    }

    getTreeItem(element: JoltTreeItem): vscode.TreeItem | Thenable<vscode.TreeItem> {
        return element;
    }

    getChildren(element?: JoltTreeItem | undefined): vscode.ProviderResult<JoltTreeItem[]> {
        if (element === undefined) {
            return this.data;
        }
        return element.children;
    }
}

class JoltTreeItem extends vscode.TreeItem {
    children: JoltTreeItem[] | undefined;

    constructor(label: string, path: string, children: JoltTreeItem[]) {
        super(
            label,
            label.endsWith("/") ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.None
        );
        this.children = children;
        this.tooltip = path;
    }

    insertChild(element: string, path: string) {
        const index = element.indexOf("/");
        const childLabel = index === -1 ? element : element.substring(0, index + 1);
        let childIndex = this.children?.findIndex((item) => item.label === childLabel);
        if (childIndex === undefined || childIndex === -1) {
            this.children?.push(new JoltTreeItem(childLabel, path, []));
            childIndex = (this.children?.length || 1) - 1;
        }
        const child = this.children?.[childIndex];
        if (index > 0) {
            child?.insertChild(element.substring(index + 1), path);
        }
    }
}

// This method is called when your extension is deactivated
export function deactivate() {}
