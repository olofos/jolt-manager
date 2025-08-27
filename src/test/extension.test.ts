import * as assert from "assert";

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from "vscode";
import * as joltExplorer from "../extension";
import * as JoltTreeBuilder from "../JoltTreeBuilder";

suite("Extension Test Suite", () => {
    vscode.window.showInformationMessage("Start all tests.");

    test("Sample test", () => {
        assert.strictEqual(-1, [1, 2, 3].indexOf(5));
        assert.strictEqual(-1, [1, 2, 3].indexOf(0));
    });

    test("Test JoltTreeBuilder", () => {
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
        const builder = new JoltTreeBuilder.JoltTreeBuilder();
        data.forEach((element) => {
            builder.insert(element);
        });
        const tree = builder.build();
        assert.strictEqual(tree.data.length, 4);
    });
});
