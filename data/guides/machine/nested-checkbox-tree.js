registerGuide("nested-checkbox-tree", {
  id: "nested-checkbox-tree",
  track: "machine",
  order: 20,
  level: "Medium",
  title: "Nested Checkbox Tree (indeterminate parents)",
  concepts: ["react", "recursion", "trees", "forms", "accessibility", "machine coding"],
  build: {
    time: "45 min",
    needs: [
      "Parent controls all children",
      "Partly selected parents",
      "Any depth",
      "State is calculated, not stored twice"
    ]
  },
  goal: "You will be able to build a tree of checkboxes (like category filters or permissions) where checking a parent checks all its children, checking some children makes the parent show a dash (indeterminate), and the state stays consistent, using recursion, a set of checked leaf ids and derived parent states.",
  expects: "Interviewers focus on data modelling (store only leaf selections, derive parents), recursion for rendering and for computing states, setting the indeterminate property via a ref (it cannot be set in HTML), performance for large trees, and accessibility.",
  ask: [
    "Build a nested checkbox list where parents reflect their children.",
    "What do you store in state: every node's checked value or just the leaves?",
    "How do you show the indeterminate state in React?",
    "How does checking a parent affect its descendants?"
  ],
  words: [
    ["Tree", "Data where each node can have children, such as Electronics → Laptops → Gaming laptops."],
    ["Leaf", "A node with no children; the actual selectable items."],
    ["Recursion", "A function that calls itself for each child, natural for trees."],
    ["Indeterminate", "A third visual checkbox state (a dash) meaning 'some, but not all, children are selected'."],
    ["checkbox.indeterminate", "A DOM property set with JavaScript; there is no HTML attribute for it."],
    ["Derived state", "Parent checked/indeterminate computed from leaf selections, never stored separately."],
    ["Set of checked ids", "Storing selected leaf ids in a Set makes lookups fast and updates simple."],
    ["Cascade down", "Checking a parent selects all its descendant leaves; unchecking clears them."],
    ["Bubble up", "A parent's state reflects its descendants: all checked → checked, none → unchecked, some → indeterminate."],
    ["aria-checked=\"mixed\"", "The accessible equivalent of indeterminate for custom (non-native) checkboxes; native inputs expose it automatically."],
    ["Memoisation", "Caching computed descendant lists or states to keep large trees fast."],
    ["Tree view pattern", "For large expandable trees, the WAI tree pattern adds expand/collapse and arrow-key navigation."]
  ],
  like: [
    "Selecting folders on a computer",
    "When you tick a folder, every file inside is selected. If you then untick one file, the folder shows a partial mark because only some of its contents are selected. The folder's mark is never chosen on its own: it simply reflects its files.",
    [
      ["Leaf", "A file."],
      ["Parent", "A folder."],
      ["Indeterminate", "The partial mark on a folder."],
      ["Derived parent state", "The folder's mark reflecting its files."]
    ]
  ],
  flow: [
    "Store only checked leaf ids in a Set",
    "Helper: get all leaf ids under a node (recursive)",
    "Parent state: all leaves checked → checked; none → unchecked; else indeterminate",
    "Toggling a node: add or remove all its leaves",
    "Render recursively; set indeterminate via ref; label each checkbox"
  ],
  who: ["store leaves only", "recursive helpers", "derive parent state", "cascade on toggle", "indeterminate via ref"],
  read: "Store only the selected leaf ids. A node's state is derived: checked if all its leaves are selected, unchecked if none are, indeterminate otherwise. Toggling any node adds or removes all of its leaves. Render the tree recursively, set the indeterminate property through a ref, and label every checkbox.",
  explain: [
    "The cleanest model stores only what the user truly selects: the leaf items. Keep a Set of checked leaf ids. Do not store a checked flag on every node; parents would then need to be kept in sync with children in both directions, which is where bugs come from. Instead, derive each parent's state from its leaves on every render.",
    "Two recursive helpers do the work. `leafIds(node)` returns all leaf ids beneath a node (or the node itself if it is a leaf). A node's state is then: count how many of its leaf ids are in the Set; if all, checked; if none, unchecked; otherwise indeterminate. Toggling a node is also simple: if the node is fully checked, remove all its leaf ids from the Set; otherwise add them all. This single rule handles leaves, parents and the root, and automatically keeps everything consistent.",
    "For rendering, a recursive `TreeNode` component renders a checkbox and a nested list of children. The indeterminate look cannot be set with an HTML attribute; set `inputRef.current.indeterminate = state === 'mixed'` in an effect. Native checkboxes then expose the mixed state to screen readers. Each checkbox needs a label, and nested lists keep the structure clear. For big trees, memoise leaf lists per node, and consider the WAI tree view pattern with expand and collapse and arrow keys."
  ],
  steps: [
    [
      "Model the data",
      "Tree nodes `{ id, label, children? }`; state `const [checked, setChecked] = useState(new Set())` with leaf ids only.",
      "One source of truth."
    ],
    [
      "Leaf helper",
      "`function leafIds(node) { return node.children?.length ? node.children.flatMap(leafIds) : [node.id]; }`",
      "Recursion follows the shape of the tree."
    ],
    [
      "Derive state",
      "`function stateOf(node, checked) { const ids = leafIds(node); const n = ids.filter(id => checked.has(id)).length; return n === 0 ? 'unchecked' : n === ids.length ? 'checked' : 'mixed'; }`",
      "No parent flags to keep in sync."
    ],
    [
      "Toggle with cascade",
      "`function toggle(node) { setChecked(prev => { const next = new Set(prev); const ids = leafIds(node); const all = ids.every(id => prev.has(id)); ids.forEach(id => all ? next.delete(id) : next.add(id)); return next; }); }`",
      "Checking a parent selects its whole subtree; unchecking clears it."
    ],
    [
      "Render recursively with indeterminate",
      "`TreeNode` renders `<input type=\"checkbox\" checked={state === 'checked'} ref={ref} onChange={() => toggle(node)} />` and, in an effect, `ref.current.indeterminate = state === 'mixed'`; children render as a nested `<ul>`.",
      "The property must be set with JavaScript."
    ],
    [
      "Performance and accessibility",
      "Memoise leaf ids per node (a Map built once), wrap each checkbox in a label, and for very large trees add expand/collapse with the tree pattern.",
      "Large category trees can have thousands of nodes."
    ]
  ],
  detail: {
    gives: "A consistent tree where parents always reflect their children, toggling works at any level, and screen readers hear 'mixed' for partial selections.",
    not: "The indeterminate look is visual only; it does not submit a value. Submit the selected leaf ids."
  },
  tables: [
    {
      at: 3,
      title: "Parent state from leaves",
      head: ["Leaves checked", "Parent shows", "Clicking the parent"],
      rows: [
        ["None", "Unchecked", "Checks all leaves"],
        ["Some", "Indeterminate (dash)", "Checks all leaves"],
        ["All", "Checked", "Unchecks all leaves"]
      ],
      note: "Many designs check all from the indeterminate state; be consistent."
    }
  ],
  more: {
    3: {
      how: "Derive parent states and toggle with cascade, without React:",
      lang: "js",
      code: "const tree = { id: 'all', children: [\n  { id: 'laptops', children: [{ id: 'gaming' }, { id: 'ultrabook' }] },\n  { id: 'phones', children: [{ id: 'android' }, { id: 'iphone' }] },\n] };\nconst leafIds = (n) => (n.children ? n.children.flatMap(leafIds) : [n.id]);\nconst stateOf = (n, set) => { const ids = leafIds(n); const c = ids.filter((id) => set.has(id)).length; return c === 0 ? 'unchecked' : c === ids.length ? 'checked' : 'mixed'; };\nfunction toggle(n, set) { const next = new Set(set); const ids = leafIds(n); const all = ids.every((id) => set.has(id)); ids.forEach((id) => (all ? next.delete(id) : next.add(id))); return next; }\nlet checked = toggle(tree.children[0], new Set());          // check 'laptops'\nchecked = toggle({ id: 'android' }, checked);              // check one phone\nconsole.log('all:', stateOf(tree, checked), '| laptops:', stateOf(tree.children[0], checked), '| phones:', stateOf(tree.children[1], checked));",
      out: "all: mixed | laptops: checked | phones: mixed",
      see: "Only leaves are stored; every parent state is computed."
    }
  },
  staff: [
    "Once you're comfortable with the component, precompute a parent map and leaf lists once for large trees, and update counts incrementally if needed.",
    "Support 'select all matching' with search: filter visible nodes but apply toggles only to visible leaves, and explain this to users.",
    "Use virtualisation for trees with thousands of visible rows.",
    "For permissions, think about implicit inheritance on the server; the UI tree should match the backend's rules."
  ],
  deeper: {
    titles: [
      "Precomputed maps for large trees",
      "Select-all with search filters",
      "Virtualised trees",
      "Matching backend permission rules"
    ],
    next: ["accordion", "multi-step-form-wizard", "virtualisation"]
  },
  practice: {
    title: "Verify the states",
    after: 3,
    points: [
      ["Check a parent", "All descendants checked."],
      ["Uncheck one leaf", "Parent and ancestors become indeterminate."],
      ["Check the last leaf", "Parent becomes checked."]
    ]
  },
  senior: {
    layers: {
      title: "Checkbox tree bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Parents out of sync with children", "Storing checked flags on every node", "Store leaves only; derive parents"],
        ["No dash on partial parents", "indeterminate set as attribute", "Set the DOM property via ref"],
        ["Slow on large trees", "Recomputing leaf lists every render", "Memoise leaf lists per node"],
        ["Submitting parent ids too", "Mixed selection model", "Submit leaf ids (or a clear server contract)"],
        ["Unlabelled checkboxes", "Text not linked", "Wrap inputs in labels"]
      ],
      note: "Leaves are truth; parents are views."
    },
    groups: [
      [
        "Toggle rule",
        [
          ["Fully checked node", "Remove all its leaves."],
          ["Otherwise", "Add all its leaves."]
        ]
      ]
    ],
    measure: [
      "Render time on the largest tree; correctness tests for cascade and derived states."
    ],
    code: {
      lang: "js",
      src: "const leaves = ['a', 'b', 'c'];\nconst checked = new Set(['a']);\nconst c = leaves.filter((l) => checked.has(l)).length;\nconsole.log(c === 0 ? 'unchecked' : c === leaves.length ? 'checked' : 'mixed');",
      see: "`mixed`. One of three leaves selected gives an indeterminate parent."
    },
    add: "A strong answer stores only checked leaves, derives parent states recursively, toggles by adding or removing all leaves under a node, sets indeterminate via a ref, renders recursively with labels, and memoises for large trees."
  },
  sources: [
    ["MDN: HTMLInputElement indeterminate", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/indeterminate"],
    ["W3C WAI: Checkbox Pattern (mixed state)", "https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/"],
    ["W3C WAI: Tree View Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/treeview/"]
  ],
  code: `import { useEffect, useMemo, useRef, useState } from 'react';

const leafIds = (node) => (node.children?.length ? node.children.flatMap(leafIds) : [node.id]);

export function CheckboxTree({ tree, onChange }) {
  const [checked, setChecked] = useState(() => new Set());
  // Precompute leaf lists once per tree for speed
  const leaves = useMemo(() => {
    const map = new Map();
    const walk = (n) => { map.set(n.id, leafIds(n)); n.children?.forEach(walk); };
    walk(tree);
    return map;
  }, [tree]);

  function stateOf(node) {
    const ids = leaves.get(node.id);
    const count = ids.filter((id) => checked.has(id)).length;
    return count === 0 ? 'unchecked' : count === ids.length ? 'checked' : 'mixed';
  }

  function toggle(node) {
    const ids = leaves.get(node.id);
    const all = ids.every((id) => checked.has(id));
    const next = new Set(checked);
    ids.forEach((id) => (all ? next.delete(id) : next.add(id)));   // cascade down
    setChecked(next);
    onChange?.([...next]);                                         // submit leaf ids
  }

  return <ul className="tree"><TreeNode node={tree} stateOf={stateOf} toggle={toggle} /></ul>;
}

function TreeNode({ node, stateOf, toggle }) {
  const ref = useRef(null);
  const state = stateOf(node);
  useEffect(() => { if (ref.current) ref.current.indeterminate = state === 'mixed'; }, [state]);

  return (
    <li>
      <label>
        <input ref={ref} type="checkbox" checked={state === 'checked'} onChange={() => toggle(node)} />
        {node.label}
      </label>
      {node.children?.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} stateOf={stateOf} toggle={toggle} />
          ))}
        </ul>
      )}
    </li>
  );
}`,
  walk: [
    "`leafIds` recursively collects the leaves under any node; a Map caches them per node.",
    "State is a Set of checked leaf ids only.",
    "`stateOf` derives checked, unchecked or mixed from how many of a node's leaves are selected.",
    "`toggle` removes all of a node's leaves if it is fully checked, otherwise adds them all, which cascades to every descendant.",
    "`TreeNode` renders recursively; an effect sets the native indeterminate property, so screen readers announce 'mixed'.",
    "Each checkbox is wrapped in a label, and onChange reports the selected leaf ids."
  ],
  blocks: {
    main: ["jsx", "Recursive checkbox tree with derived parent states"],
    intro: "The whole logic without React:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Leaves stored, parents derived",
        src: "const tree = { id: 'all', children: [\n  { id: 'laptops', children: [{ id: 'gaming' }, { id: 'ultrabook' }] },\n  { id: 'phones', children: [{ id: 'android' }, { id: 'iphone' }] },\n] };\nconst leafIds = (n) => (n.children ? n.children.flatMap(leafIds) : [n.id]);\nconst stateOf = (n, set) => { const ids = leafIds(n); const c = ids.filter((id) => set.has(id)).length; return c === 0 ? 'unchecked' : c === ids.length ? 'checked' : 'mixed'; };\nfunction toggle(n, set) { const next = new Set(set); const ids = leafIds(n); const all = ids.every((id) => set.has(id)); ids.forEach((id) => (all ? next.delete(id) : next.add(id))); return next; }\nlet checked = toggle(tree.children[0], new Set());          // check 'laptops'\nchecked = toggle({ id: 'android' }, checked);              // check one phone\nconsole.log('all:', stateOf(tree, checked), '| laptops:', stateOf(tree.children[0], checked), '| phones:', stateOf(tree.children[1], checked));",
        out: "all: mixed | laptops: checked | phones: mixed",
        notes: [
          "The same toggle function works for leaves, parents and the root."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "laptops", label: "Laptop leaves checked (of 2)", min: 0, max: 2, value: 2 },
      { id: "phones", label: "Phone leaves checked (of 2)", min: 0, max: 2, value: 1 }
    ],
    run: v => {
      const s = (c, n) => (c === 0 ? 'unchecked' : c === n ? 'checked' : 'mixed');
      return `Laptops: <b>${s(v.laptops, 2)}</b> · Phones: <b>${s(v.phones, 2)}</b> · All: <b>${s(v.laptops + v.phones, 4)}</b>`;
    }
  },
  exercises: [
    [
      "What to store",
      "Should each parent node store its own checked boolean?",
      "Think about keeping things in sync.",
      "No. Store only selected leaf ids and derive parent states; storing parents creates two-way sync bugs."
    ],
    [
      "Indeterminate in React",
      "`<input type=\"checkbox\" indeterminate />` does nothing. Why, and how do you fix it?",
      "Attribute or property?",
      "indeterminate is a DOM property only. Set ref.current.indeterminate in an effect."
    ],
    [
      "Parent click",
      "A parent is indeterminate (some children checked). What should clicking it do?",
      "Pick a consistent rule.",
      "Commonly: check all its leaves (because it was not fully checked). Clicking again unchecks all."
    ]
  ],
  myths: [
    ["indeterminate is an HTML attribute.", "It is a JavaScript property only."],
    ["Each node needs its own state.", "Leaves are enough; parents are derived."],
    ["Indeterminate is a submitted value.", "It is visual; submit leaf selections."],
    ["Recursion is too slow for UI.", "It is fine; memoise for very large trees."],
    ["Custom checkboxes are easier.", "Native inputs give mixed state and keyboard support for free."]
  ],
  mistakes: [
    "Storing parent checked flags.",
    "Trying to set indeterminate as an attribute.",
    "Recomputing leaf lists repeatedly in large trees.",
    "Unlabelled checkboxes.",
    "Inconsistent rules for clicking indeterminate parents."
  ],
  say: "I store only what users truly select: a Set of checked leaf ids. A recursive leafIds helper returns all leaves under a node, cached per node in a Map. Each node's state is derived: if none of its leaves are selected it's unchecked, if all are it's checked, otherwise it's indeterminate. Toggling any node uses one rule: if it's fully checked, remove all its leaves, otherwise add them all, which cascades to descendants and automatically updates every ancestor's derived state. I render the tree with a recursive TreeNode, wrap each checkbox in a label, and set the native indeterminate property through a ref in an effect, because it isn't an HTML attribute; native checkboxes then report 'mixed' to screen readers. The form submits leaf ids, and very large trees get memoisation, virtualisation or the tree view pattern.",
  follow: [
    "Close with: leaves are the truth, parents are computed, indeterminate is a property.",
    ["How do you show counts like 'Laptops (3/5)'?", "Use the same leaf list and count how many are checked."],
    ["How would expand/collapse work?", "Keep a separate Set of expanded node ids; render children only when expanded, following the tree view pattern for keys."],
    ["What if the server wants parent ids?", "Convert on submit: include a parent id when all its leaves are selected, as agreed in the API contract."],
    ["How do you make it fast for 10,000 nodes?", "Precompute maps, update counts incrementally, virtualise visible rows."]
  ],
  check: [
    ["What does the indeterminate state mean?", "Some, but not all, of a node's leaves are selected."],
    ["How do you set it in React?", "Set ref.current.indeterminate in an effect."]
  ],
  quiz: [
    ["What should state store?", "Only the selected leaf ids."],
    ["What does clicking a fully checked parent do?", "Unchecks all its leaves."],
    ["What ARIA value corresponds to indeterminate?", "aria-checked=\"mixed\" (native inputs expose it automatically)."],
    ["Which technique renders nested levels?", "Recursion (a component rendering itself for children)."]
  ],
  keys: [
    "Store selected leaf ids in a Set.",
    "Derive parent state: checked, unchecked or mixed.",
    "Toggle adds or removes all leaves under a node.",
    "Render recursively; set indeterminate via ref; label everything."
  ],
  moreKeys: [
    "Memoise leaf lists for large trees.",
    "Submit leaf ids."
  ],
  rule: "Store the leaves, compute the branches.",
  portal: {
    good: [
      "State = Set of checked leaf ids; leafIds(node) recursive; parent state derived (none/all/some = unchecked/checked/mixed).",
      "Toggle: fully checked → remove all leaves, else add all; recursive TreeNode; ref.current.indeterminate in effect; labels."
    ],
    code: {
      lang: "js",
      tags: ["react", "recursion", "machine coding"],
      src: "const leafIds = (n) => (n.children?.length ? n.children.flatMap(leafIds) : [n.id]);"
    }
  }
});
