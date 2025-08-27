import * as vscode from "vscode";

export class JoltTreeDataProvider implements vscode.TreeDataProvider<JoltTreeItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<JoltTreeItem | undefined | null | void> = new vscode.EventEmitter<
        JoltTreeItem | undefined | null | void
    >();
    readonly onDidChangeTreeData: vscode.Event<JoltTreeItem | undefined | null | void> =
        this._onDidChangeTreeData.event;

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

    refresh(data: JoltTreeItem[]): void {
        this.data = data;
        this._onDidChangeTreeData.fire();
    }
}

export class JoltTreeItem extends vscode.TreeItem {
    children: JoltTreeItem[];

    constructor(label: string, tooltip: string | vscode.MarkdownString | undefined, children: JoltTreeItem[]) {
        super(
            label,
            children.length > 0 ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None
        );
        this.id = children.length > 0 ? label + "/" : label;
        this.children = children;
        this.tooltip = tooltip;
        this.contextValue = children.length === 0 ? "joltTreeItemLeaf" : "joltTreeItemNotLeaf";
    }
}
