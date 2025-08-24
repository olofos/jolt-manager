// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from "vscode";

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
    // Use the console to output diagnostic information (console.log) and errors (console.error)
    // This line of code will only be executed once when your extension is activated
    console.log('Congratulations, your extension "jolt-manager" is now active!');

    vscode.window.registerTreeDataProvider("joltExplorerView", parseJoltTasks(data));
}

const data = [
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
];

function parseJoltTasks(input: string[]): JoltTreeDataProvider {
    const builder = new JoltTreeBuilder();
    data.forEach((element) => {
        console.log(element);
        builder.insert(element);
    });
    console.log(builder);
    const result = builder.build();
    console.log(result);

    return result;
}

export class JoltTreeBuilder {
    root: JoltTreeBuilderItem;
    constructor() {
        this.root = new JoltTreeBuilderItem("");
    }

    insert(element: string) {
        this.root.insert(element, element);
    }

    build(): JoltTreeDataProvider {
        const data = this.root.children?.map((item) => item.build()) || [];
        return new JoltTreeDataProvider(data);
    }
}

class JoltTreeBuilderItem {
    label: string;
    path: string | undefined;
    children: JoltTreeBuilderItem[];
    constructor(label: string) {
        this.label = label;
        this.path = undefined;
        this.children = [];
    }

    insert(element: string, path: string) {
        const index = element.indexOf("/");
        const childLabel = index === -1 ? element : element.substring(0, index + 1);
        let childIndex = this.children.findIndex((item) => item.label === childLabel);
        if (childIndex === -1) {
            this.children.push(new JoltTreeBuilderItem(childLabel));
            childIndex = (this.children.length || 1) - 1;
        }
        const child = this.children[childIndex];
        if (index > 0) {
            child.insert(element.substring(index + 1), path);
        } else {
            child.path = path;
        }
    }

    build(): JoltTreeItem {
        const children = this.children.map((item) => item.build());
        if (children.length === 1 && children[0].path) {
            console.log(`${this.label} + ${children[0].label} = ${this.label + children[0].label}`);
            return new JoltTreeItem(this.label + children[0].label, children[0].path, []);
        }
        return new JoltTreeItem(
            this.label.endsWith("/") ? this.label.substring(0, this.label.length - 1) : this.label,
            this.path || "",
            children
        );
    }
}

class JoltTreeDataProvider implements vscode.TreeDataProvider<JoltTreeItem> {
    onDidChangeTreeData?: vscode.Event<JoltTreeItem | null | undefined> | undefined;

    data: JoltTreeItem[];

    constructor(data: JoltTreeItem[]) {
        this.data = data;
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
    path: string;

    constructor(label: string, path: string, children: JoltTreeItem[]) {
        super(
            label,
            children.length > 0 ? vscode.TreeItemCollapsibleState.Expanded : vscode.TreeItemCollapsibleState.None
        );
        this.children = children;
        this.path = path;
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
