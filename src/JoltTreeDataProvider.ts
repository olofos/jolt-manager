import * as vscode from "vscode";
import * as path from 'path';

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

    clearStatus(): void {
        this.data.forEach((item) => item.clearStatus());
        this._onDidChangeTreeData.fire();
    }

    startBuild(id: string): void {
        this.data.forEach((item) => item.startBuild(id));
        this._onDidChangeTreeData.fire();
    }

    passBuild(id: string): void {
        this.data.forEach((item) => item.passBuild(id));
        this._onDidChangeTreeData.fire();
    }

    failBuild(id: string): void {
        this.data.forEach((item) => item.failBuild(id));
        this._onDidChangeTreeData.fire();
    }
}

const icons = {
    folder: new vscode.ThemeIcon('folder'),
    entry: new vscode.ThemeIcon('circle-outline'),
    building: new vscode.ThemeIcon('loading~spin'),
    build_passed: new vscode.ThemeIcon('pass'),
    build_failed: new vscode.ThemeIcon('close'),
};

export class JoltTreeItem extends vscode.TreeItem {
    
    children: JoltTreeItem[];

    constructor(label: string, id: string | undefined, children: JoltTreeItem[]) {
        super(
            label,
            children.length > 0 ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None
        );
        this.id = children.length > 0 ? id + "/" : id;
        this.children = children;
        this.tooltip = id;
        if (children.length === 0) {
            this.contextValue = "joltTreeItemLeaf";
            this.iconPath = icons.entry;
        } else {
            this.contextValue = "joltTreeItemNotLeaf";
            this.iconPath = icons.folder;
        }
    }

    clearStatus(): void {
        if(this.children.length === 0) {
            this.iconPath = icons.entry;
        } else {
            for(const child of this.children) {
                child.clearStatus();
            }
        }
    }

    setIcon(id: string, icon: vscode.ThemeIcon) {
        if(this.id === id) {
            this.iconPath = icon;
        } else {
            for(const child of this.children) {
                child.setIcon(id, icon);
            }
        }
    }

    startBuild(id: string): void {
        this.setIcon(id, icons.building);
    }

    passBuild(id: string): void {
        this.setIcon(id, icons.build_passed);
    }

    failBuild(id: string): void {
        this.setIcon(id, icons.build_failed);
    }
}
