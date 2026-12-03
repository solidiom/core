---
contentSchemaVersion: 1
title: Basic tree
description: Tree component with hierarchical items and expandable branches.
keywords: [tree, hierarchical, expandable, branches, primitive]
locale: es
maturity: draft
product: Tree
productLayer: component
status: draft
package: "@solidiom/tree"
section: examples
exampleId: tree-component-basic
source:
  path: apps/site/src/components/TreeExample.tsx
  export: TreeExample
  language: tsx
  runnable: true
translationSourceHash: "d82e9fd09670cd05214853e07d4a06535a235606493fde549f71892edc2b43eb"
translationStatus: "human-reviewed"
translationReviewedBy: "solidiom-team"
translationReviewedAt: "2026-08-18"
---

El componente Tree muestra una lista jerárquica de elementos con ramas expandibles.

```tsx
import * as Tree from "@solidiom/tree"

;<Tree.Root>
  <Tree.Item id="folder">
    <Tree.ItemIndicator>📁</Tree.ItemIndicator>
    Folder
    <Tree.Branch>
      <Tree.Item id="file">
        <Tree.ItemIndicator>📄</Tree.ItemIndicator>
        File.txt
      </Tree.Item>
    </Tree.Branch>
  </Tree.Item>
</Tree.Root>
```
