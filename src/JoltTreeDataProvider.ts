import * as vscode from "vscode";

export class JoltTreeDataProvider implements vscode.TreeDataProvider<JoltTreeItem> {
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

export class JoltTreeItem extends vscode.TreeItem {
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
