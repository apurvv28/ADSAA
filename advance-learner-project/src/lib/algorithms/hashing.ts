export type CollisionTechnique = "chaining" | "linear" | "quadratic" | "double";

export interface HashSlot {
  index: number;
  values: number[]; // Array of values (1 max for open addressing, multiple for chaining)
  state: "default" | "active" | "found" | "deleted";
}

export interface HashingStep {
  table: HashSlot[];
  activeCodeLine: number;
  explanation: string;
  hashCalc?: string; // e.g., "h(42) = 42 % 10 = 2"
}

export class HashingSimulator {
  private tableSize: number;
  private technique: CollisionTechnique;
  private table: HashSlot[] = [];
  private steps: HashingStep[] = [];

  constructor(technique: CollisionTechnique, tableSize: number = 10) {
    this.technique = technique;
    this.tableSize = tableSize;
  }

  public getSteps(): HashingStep[] {
    return this.steps;
  }

  private initTable() {
    this.table = Array.from({ length: this.tableSize }, (_, i) => ({
      index: i,
      values: [],
      state: "default",
    }));
    this.steps = [];
  }

  private cloneTable(): HashSlot[] {
    return this.table.map(slot => ({
      ...slot,
      values: [...slot.values],
    }));
  }

  private takeSnapshot(codeLine: number, explanation: string, hashCalc?: string, activeIndices: number[] = [], foundIndices: number[] = [], deletedIndices: number[] = []) {
    const tableCopy = this.cloneTable();
    
    // reset all to default first, then apply highlights
    tableCopy.forEach(slot => {
      if (activeIndices.includes(slot.index)) slot.state = "active";
      else if (foundIndices.includes(slot.index)) slot.state = "found";
      else if (deletedIndices.includes(slot.index)) slot.state = "deleted";
      else slot.state = "default";
    });

    this.steps.push({
      table: tableCopy,
      activeCodeLine: codeLine,
      explanation,
      hashCalc,
    });
  }

  private h1(key: number): number {
    return key % this.tableSize;
  }

  private h2(key: number): number {
    return 7 - (key % 7); // Prime based double hashing
  }

  public runOperations(ops: { type: "insert" | "search" | "delete", value: number }[]) {
    this.initTable();
    this.takeSnapshot(0, `Initialized empty hash table of size ${this.tableSize} using ${this.technique}.`);

    for (const op of ops) {
      if (op.type === "insert") this.insert(op.value);
      else if (op.type === "search") this.search(op.value);
      else if (op.type === "delete") this.delete(op.value);
    }
  }

  private insert(key: number) {
    const idx = this.h1(key);
    this.takeSnapshot(1, `Inserting ${key}. Calculate hash: ${key} % ${this.tableSize} = ${idx}`, `h(${key}) = ${idx}`, [idx]);

    if (this.technique === "chaining") {
      this.table[idx].values.push(key);
      this.takeSnapshot(2, `Inserted ${key} into chain at index ${idx}.`, `h(${key}) = ${idx}`, [], [idx]);
      return;
    }

    // Open Addressing
    let currIdx = idx;
    let i = 0;
    while (this.table[currIdx].values.length > 0 && this.table[currIdx].values[0] !== -1) { // -1 as deleted marker
      this.takeSnapshot(3, `Collision at index ${currIdx}! Resolving using ${this.technique}.`, `i = ${i}`, [currIdx]);
      i++;
      if (i >= this.tableSize) {
        this.takeSnapshot(4, `Hash table is full! Cannot insert ${key}.`);
        return;
      }

      if (this.technique === "linear") {
        currIdx = (idx + i) % this.tableSize;
      } else if (this.technique === "quadratic") {
        currIdx = (idx + i * i) % this.tableSize;
      } else if (this.technique === "double") {
        currIdx = (idx + i * this.h2(key)) % this.tableSize;
      }
      this.takeSnapshot(5, `Probe ${i}: Checking index ${currIdx}.`, `probe = ${currIdx}`, [currIdx]);
    }

    // Found empty or deleted slot
    this.table[currIdx].values = [key];
    this.takeSnapshot(6, `Inserted ${key} at empty index ${currIdx}.`, undefined, [], [currIdx]);
  }

  private search(key: number) {
    const idx = this.h1(key);
    this.takeSnapshot(1, `Searching for ${key}. Calculate hash: ${key} % ${this.tableSize} = ${idx}`, `h(${key}) = ${idx}`, [idx]);

    if (this.technique === "chaining") {
      const found = this.table[idx].values.includes(key);
      if (found) {
        this.takeSnapshot(2, `Found ${key} in chain at index ${idx}.`, undefined, [], [idx]);
      } else {
        this.takeSnapshot(3, `${key} not found in chain at index ${idx}.`, undefined, [idx]);
      }
      return;
    }

    // Open Addressing
    let currIdx = idx;
    let i = 0;
    while (this.table[currIdx].values.length > 0) {
      if (this.table[currIdx].values[0] === key) {
        this.takeSnapshot(4, `Found ${key} at index ${currIdx}.`, `i = ${i}`, [], [currIdx]);
        return;
      }
      this.takeSnapshot(5, `Mismatch at index ${currIdx}. Continuing probe.`, `i = ${i}`, [currIdx]);
      i++;
      if (i >= this.tableSize) break;
      
      if (this.technique === "linear") {
        currIdx = (idx + i) % this.tableSize;
      } else if (this.technique === "quadratic") {
        currIdx = (idx + i * i) % this.tableSize;
      } else if (this.technique === "double") {
        currIdx = (idx + i * this.h2(key)) % this.tableSize;
      }
    }
    
    this.takeSnapshot(6, `Reached empty slot or full cycle. ${key} not found.`);
  }

  private delete(key: number) {
    const idx = this.h1(key);
    this.takeSnapshot(1, `Deleting ${key}. Calculate hash: ${key} % ${this.tableSize} = ${idx}`, `h(${key}) = ${idx}`, [idx]);

    if (this.technique === "chaining") {
      const vIdx = this.table[idx].values.indexOf(key);
      if (vIdx !== -1) {
        this.table[idx].values.splice(vIdx, 1);
        this.takeSnapshot(2, `Deleted ${key} from chain at index ${idx}.`, undefined, [], [], [idx]);
      } else {
        this.takeSnapshot(3, `${key} not found to delete.`);
      }
      return;
    }

    // Open Addressing
    let currIdx = idx;
    let i = 0;
    while (this.table[currIdx].values.length > 0) {
      if (this.table[currIdx].values[0] === key) {
        this.table[currIdx].values = [-1]; // Mark as deleted (tombstone)
        this.takeSnapshot(4, `Deleted ${key} at index ${currIdx}. Marked with tombstone (-1).`, undefined, [], [], [currIdx]);
        return;
      }
      i++;
      if (i >= this.tableSize) break;
      
      if (this.technique === "linear") {
        currIdx = (idx + i) % this.tableSize;
      } else if (this.technique === "quadratic") {
        currIdx = (idx + i * i) % this.tableSize;
      } else if (this.technique === "double") {
        currIdx = (idx + i * this.h2(key)) % this.tableSize;
      }
      this.takeSnapshot(5, `Probe ${i}: Checking index ${currIdx}.`, `probe = ${currIdx}`, [currIdx]);
    }

    this.takeSnapshot(6, `${key} not found to delete.`);
  }
}
