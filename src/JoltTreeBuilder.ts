import { JoltTreeDataProvider, JoltTreeItem } from "./JoltTreeDataProvider";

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

    static parse(input: string): JoltTreeDataProvider {
        const builder = new JoltTreeBuilder();
        input.split("\n").forEach((element) => {
            builder.insert(element);
        });
        return builder.build();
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
