import { NodeState, VisualizerStep, EdgeState } from "@/store/useVisualizerStore";

export type HeapType = "min" | "max" | "fibonacci";

class HeapNode {
  value: number;
  id: string;
  x: number = 0;
  y: number = 0;
  
  // For Fibonacci Heap
  degree: number = 0;
  parent: HeapNode | null = null;
  child: HeapNode | null = null;
  left: HeapNode | null = null;
  right: HeapNode | null = null;
  mark: boolean = false;

  constructor(value: number) {
    this.value = value;
    this.id = `node-${value}-${Math.random().toString(36).substr(2, 9)}`;
    this.left = this;
    this.right = this;
  }
}

export class HeapSimulator {
  private values: { value: number; id: string }[] = [];
  private steps: VisualizerStep[] = [];
  private type: HeapType;
  
  // For Fibonacci Heap
  private minNode: HeapNode | null = null;
  private nodeMap: Map<number, HeapNode> = new Map();

  private readonly VERTICAL_SPACING = 2;
  private readonly START_Y = 5;

  constructor(type: HeapType) {
    this.type = type;
  }

  public getSteps(): VisualizerStep[] {
    return this.steps;
  }

  public insertSequence(values: number[]) {
    this.steps = [];
    if (this.type === "fibonacci") {
      this.minNode = null;
      this.nodeMap.clear();
      for (const v of values) {
        this.takeFibSnapshot(`-- Inserting ${v} into Fibonacci Heap --`);
        this.fibInsert(v);
        this.takeFibSnapshot(`Inserted ${v}.`);
      }
    } else {
      this.values = [];
      for (const val of values) {
        this.takeBinarySnapshot(-1, `── Inserting ${val} into ${this.type} heap ──`);
        this.binaryInsert(val);
      }
    }
  }
  
  public extract() {
    this.steps = [];
    if (this.type === "fibonacci") {
      if (!this.minNode) {
        this.takeFibSnapshot("Heap is empty!");
        return;
      }
      this.takeFibSnapshot(`-- Extracting min ${this.minNode.value} --`);
      this.fibExtractMin();
      this.takeFibSnapshot("Extraction complete.");
    } else {
      if (this.values.length === 0) {
        this.takeBinarySnapshot(-1, "Heap is empty!");
        return;
      }
      this.takeBinarySnapshot(-1, `-- Extracting root ${this.values[0].value} --`);
      this.binaryExtract();
    }
  }

  // ============== BINARY HEAP (MIN/MAX) ==============

  private compare(a: number, b: number): boolean {
    return this.type === "min" ? a < b : a > b;
  }

  private binaryInsert(value: number) {
    const id = `node-${value}-${Math.random().toString(36).substr(2, 9)}`;
    this.values.push({ value, id });
    let idx = this.values.length - 1;
    
    this.takeBinarySnapshot(
      3, 
      `Added ${value} at the end of the heap.`,
      [id],
      { [id]: "inserted" }
    );

    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2);
      this.takeBinarySnapshot(
        5,
        `Comparing ${this.values[idx].value} with parent ${this.values[parentIdx].value}`,
        [this.values[idx].id, this.values[parentIdx].id],
        { [this.values[idx].id]: "highlighted", [this.values[parentIdx].id]: "highlighted" }
      );

      if (this.compare(this.values[idx].value, this.values[parentIdx].value)) {
        this.takeBinarySnapshot(
          6,
          `${this.values[idx].value} should bubble up. Swapping with ${this.values[parentIdx].value}.`,
          [this.values[idx].id, this.values[parentIdx].id],
          { [this.values[idx].id]: "swapping", [this.values[parentIdx].id]: "swapping" }
        );
        // Swap
        const temp = this.values[idx];
        this.values[idx] = this.values[parentIdx];
        this.values[parentIdx] = temp;
        idx = parentIdx;
      } else {
        this.takeBinarySnapshot(
          8,
          `${this.values[idx].value} satisfies heap property with parent.`,
          [this.values[idx].id],
          { [this.values[idx].id]: "default" }
        );
        break;
      }
    }
  }

  private binaryExtract() {
    const minMaxText = this.type === "min" ? "minimum" : "maximum";
    if (this.values.length === 1) {
      const last = this.values.pop();
      this.takeBinarySnapshot(1, `Extracted ${last!.value}, heap is now empty.`);
      return;
    }

    const unrootedId = this.values[0].id;
    const last = this.values.pop()!;
    this.values[0] = last;

    this.takeBinarySnapshot(
      4,
      `Removed root. Moved last element ${last.value} to root.`,
      [last.id],
      { [last.id]: "inserted" }
    );

    let idx = 0;
    while (true) {
      const leftIdx = 2 * idx + 1;
      const rightIdx = 2 * idx + 2;
      let targetIdx = idx;

      if (leftIdx < this.values.length) {
        this.takeBinarySnapshot(
          7,
          `Check left child ${this.values[leftIdx].value}`,
          [this.values[idx].id, this.values[leftIdx].id],
          { [this.values[idx].id]: "highlighted", [this.values[leftIdx].id]: "highlighted" }
        );
        if (this.compare(this.values[leftIdx].value, this.values[targetIdx].value)) {
          targetIdx = leftIdx;
        }
      }

      if (rightIdx < this.values.length) {
        this.takeBinarySnapshot(
          8,
          `Check right child ${this.values[rightIdx].value}`,
          [this.values[idx].id, this.values[rightIdx].id],
          { [this.values[idx].id]: "highlighted", [this.values[rightIdx].id]: "highlighted" }
        );
        if (this.compare(this.values[rightIdx].value, this.values[targetIdx].value)) {
          targetIdx = rightIdx;
        }
      }

      if (targetIdx !== idx) {
        this.takeBinarySnapshot(
          11,
          `Bubbling down: swapping ${this.values[idx].value} with ${this.values[targetIdx].value}`,
          [this.values[idx].id, this.values[targetIdx].id],
          { [this.values[idx].id]: "swapping", [this.values[targetIdx].id]: "swapping" }
        );
        const temp = this.values[idx];
        this.values[idx] = this.values[targetIdx];
        this.values[targetIdx] = temp;
        idx = targetIdx;
      } else {
        this.takeBinarySnapshot(13, `Heap property restored.`);
        break;
      }
    }
  }

  private takeBinarySnapshot(
    codeLine: number,
    explanation: string,
    highlighted: string[] = [],
    stateMap: Record<string, NodeState["state"]> = {}
  ) {
    const nodes: NodeState[] = [];
    const edges: EdgeState[] = [];
    
    // Compute positions for complete binary tree
    const updatePositions = (idx: number, x: number, y: number, offset: number) => {
      if (idx >= this.values.length) return;
      
      const item = this.values[idx];
      let state: NodeState["state"] = "default";
      if (highlighted.includes(item.id)) state = "highlighted";
      if (stateMap[item.id]) state = stateMap[item.id];

      nodes.push({
        id: item.id,
        value: item.value,
        x,
        y,
        state,
      });

      const left = 2 * idx + 1;
      const right = 2 * idx + 2;

      if (left < this.values.length) {
        edges.push({ from: item.id, to: this.values[left].id, state: "default" });
        updatePositions(left, x - offset, y - this.VERTICAL_SPACING, offset / 2);
      }
      if (right < this.values.length) {
        edges.push({ from: item.id, to: this.values[right].id, state: "default" });
        updatePositions(right, x + offset, y - this.VERTICAL_SPACING, offset / 2);
      }
    };

    updatePositions(0, 0, this.START_Y, 8);
    this.steps.push({ nodes, edges, activeCodeLine: codeLine, explanation });
  }

  // ============== FIBONACCI HEAP ==============

  private fibInsert(value: number) {
    const node = new HeapNode(value);
    this.nodeMap.set(value, node);

    if (this.minNode === null) {
      this.minNode = node;
    } else {
      this.fibAddNodeToRootList(node);
      if (node.value < this.minNode.value) {
        this.minNode = node;
      }
    }
  }

  private fibAddNodeToRootList(node: HeapNode) {
    if (!this.minNode) return;
    node.left = this.minNode;
    node.right = this.minNode.right;
    this.minNode.right!.left = node;
    this.minNode.right = node;
  }

  private fibExtractMin() {
    const z = this.minNode;
    if (z !== null) {
      if (z.child !== null) {
        // add children to root list
        let children: HeapNode[] = [];
        let curr = z.child;
        do {
          children.push(curr);
          curr = curr.right!;
        } while (curr !== z.child);

        for (const child of children) {
          this.fibAddNodeToRootList(child);
          child.parent = null;
        }
      }

      this.fibRemoveNodeFromRootList(z);
      
      if (z === z.right) {
        this.minNode = null;
      } else {
        this.minNode = z.right;
        this.takeFibSnapshot(`Consolidating trees...`);
        this.fibConsolidate();
      }
    }
  }

  private fibRemoveNodeFromRootList(node: HeapNode) {
    node.left!.right = node.right;
    node.right!.left = node.left;
  }

  private fibConsolidate() {
    const A: (HeapNode | null)[] = new Array(40).fill(null);
    let rootNodes: HeapNode[] = [];
    let curr = this.minNode;
    if (!curr) return;
    do {
      rootNodes.push(curr!);
      curr = curr!.right;
    } while (curr !== this.minNode);

    for (let w of rootNodes) {
      let x = w;
      let d = x.degree;
      while (A[d] !== null) {
        let y = A[d]!;
        if (x.value > y.value) {
          let temp = x;
          x = y;
          y = temp;
        }
        this.takeFibSnapshot(`Merging trees with root ${x.value} and ${y.value}`, [x.id, y.id], { [x.id]: "highlighted", [y.id]: "swapping" });
        this.fibLink(y, x);
        A[d] = null;
        d++;
      }
      A[d] = x;
    }

    this.minNode = null;
    for (let i = 0; i < A.length; i++) {
      if (A[i] !== null) {
        if (this.minNode === null) {
          this.minNode = A[i];
          this.minNode!.left = this.minNode;
          this.minNode!.right = this.minNode;
        } else {
          this.fibAddNodeToRootList(A[i]!);
          if (A[i]!.value < this.minNode.value) {
            this.minNode = A[i];
          }
        }
      }
    }
  }

  private fibLink(y: HeapNode, x: HeapNode) {
    this.fibRemoveNodeFromRootList(y);
    y.left = y;
    y.right = y;
    y.parent = x;
    
    if (x.child === null) {
      x.child = y;
    } else {
      y.left = x.child;
      y.right = x.child.right;
      x.child.right!.left = y;
      x.child.right = y;
    }
    x.degree++;
    y.mark = false;
  }

  private takeFibSnapshot(
    explanation: string,
    highlighted: string[] = [],
    stateMap: Record<string, NodeState["state"]> = {}
  ) {
    const nodes: NodeState[] = [];
    const edges: EdgeState[] = [];

    if (!this.minNode) {
      this.steps.push({ nodes, edges, activeCodeLine: -1, explanation });
      return;
    }

    // Traverse roots
    let curr = this.minNode;
    let rx = -10; // start X for roots
    const rootNodes: HeapNode[] = [];
    do {
      rootNodes.push(curr);
      curr = curr.right!;
    } while (curr !== this.minNode);

    const traverse = (node: HeapNode, x: number, y: number, offset: number) => {
      let state: NodeState["state"] = "default";
      if (highlighted.includes(node.id)) state = "highlighted";
      if (stateMap[node.id]) state = stateMap[node.id];
      if (node === this.minNode) state = "inserted"; // highlight min differently
      
      node.x = x;
      node.y = y;

      nodes.push({
        id: node.id,
        value: node.value,
        x,
        y,
        state
      });

      if (node.child) {
        let child = node.child;
        let cx = x - offset / 2;
        let cy = y - this.VERTICAL_SPACING;
        let cNodes: HeapNode[] = [];
        do {
          cNodes.push(child);
          child = child.right!;
        } while (child !== node.child);

        const cSpacing = offset / Math.max(1, cNodes.length);
        for (let i = 0; i < cNodes.length; i++) {
          edges.push({ from: node.id, to: cNodes[i].id, state: "default" });
          traverse(cNodes[i], cx + (i * cSpacing), cy, cSpacing);
        }
      }
    };

    const rSpacing = 20 / Math.max(1, rootNodes.length);
    for (let i = 0; i < rootNodes.length; i++) {
      if (i > 0) {
        edges.push({ from: rootNodes[i - 1].id, to: rootNodes[i].id, state: "relaxing", weight: 0 }); // Just visual for root list
      }
      traverse(rootNodes[i], rx + (i * rSpacing), this.START_Y, rSpacing);
    }
    if (rootNodes.length > 1) {
      edges.push({ from: rootNodes[rootNodes.length - 1].id, to: rootNodes[0].id, state: "relaxing", weight: 0 }); // Cycle
    }

    this.steps.push({ nodes, edges, activeCodeLine: -1, explanation });
  }
}
