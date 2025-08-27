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
        const data = this.root.children?.map((item) => item.build(item.label)) || [];
        return new JoltTreeDataProvider(data);
    }
}

class JoltTreeBuilderItem {
    label: string;
    children: JoltTreeBuilderItem[];
    constructor(label: string) {
        this.label = label;
        this.children = [];
    }

    #find_or_insert_child(label: string, path: string): JoltTreeBuilderItem {
        const child = this.children.find((item) => item.label === label);
        if (child) {
            return child;
        }

        this.children.push(new JoltTreeBuilderItem(label));
        return this.children[this.children.length - 1];
    }

    static #split_path(label: string): [string, string | undefined] {
        const index = label.indexOf("/");
        if (index === -1) {
            return [label, undefined];
        }
        return [label.substring(0, index + 1), label.substring(index + 1)];
    }

    static #trim_label(label: string): string {
        return label.endsWith("/") ? label.substring(0, label.length - 1) : label;
    }

    insert(label: string, path: string) {
        const [first, rest] = JoltTreeBuilderItem.#split_path(label);
        const child = this.#find_or_insert_child(first, path);
        if (rest) {
            child.insert(rest, path);
        }
    }

    build(path: string): JoltTreeItem {
        const children = this.children.map((item) => item.build(path + item.label));
        switch (children.length) {
            case 0:
                return new JoltTreeItem(this.label, path, []);
            case 1:
                return new JoltTreeItem(this.label + children[0].label, children[0].tooltip, children[0].children);
            default:
                return new JoltTreeItem(
                    JoltTreeBuilderItem.#trim_label(this.label),
                    JoltTreeBuilderItem.#trim_label(path),
                    children
                );
        }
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
    children: JoltTreeItem[];

    constructor(label: string, tooltip: string | vscode.MarkdownString | undefined, children: JoltTreeItem[]) {
        super(
            label,
            children.length > 0 ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None
        );
        this.children = children;
        this.tooltip = tooltip;
    }
}

// This method is called when your extension is deactivated
export function deactivate() {}
