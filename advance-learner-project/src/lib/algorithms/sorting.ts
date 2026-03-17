export type SortBarState = "default" | "active" | "pivot" | "sorted";

export type SortStep = {
  values: number[];
  states: SortBarState[];
  activeCodeLine: number;
  explanation: string;
};

const buildStates = (
  length: number,
  active: number[] = [],
  pivot: number[] = [],
  sorted: number[] = []
): SortBarState[] => {
  const result: SortBarState[] = Array.from({ length }, () => "default");

  for (const idx of active) {
    if (idx >= 0 && idx < length) result[idx] = "active";
  }
  for (const idx of pivot) {
    if (idx >= 0 && idx < length) result[idx] = "pivot";
  }
  for (const idx of sorted) {
    if (idx >= 0 && idx < length) result[idx] = "sorted";
  }

  return result;
};

const clampInput = (values: number[]): number[] => values.slice(0, 20);

export const QUICK_SORT_CODE = [
  "quickSort(arr, low, high)",
  "  if low < high",
  "    p = partition(arr, low, high)",
  "    quickSort(arr, low, p - 1)",
  "    quickSort(arr, p + 1, high)",
  "",
  "partition(arr, low, high)",
  "  pivot = arr[high]",
  "  i = low - 1",
  "  for j = low to high - 1",
  "    if arr[j] <= pivot",
  "      i++; swap(arr[i], arr[j])",
  "  swap(arr[i + 1], arr[high])",
  "  return i + 1",
];

export const MERGE_SORT_CODE = [
  "mergeSort(arr, left, right)",
  "  if left >= right: return",
  "  mid = (left + right) / 2",
  "  mergeSort(arr, left, mid)",
  "  mergeSort(arr, mid + 1, right)",
  "  merge(arr, left, mid, right)",
  "",
  "merge(arr, left, mid, right)",
  "  temp = []",
  "  compare from both halves, push smaller",
  "  copy leftovers",
  "  write temp back to arr[left..right]",
];

export function generateQuickSortSteps(inputValues: number[]): SortStep[] {
  const arr = clampInput(inputValues).slice();
  const steps: SortStep[] = [];
  const sortedIndices = new Set<number>();

  const addStep = (
    explanation: string,
    activeCodeLine: number,
    active: number[] = [],
    pivot: number[] = []
  ) => {
    steps.push({
      values: [...arr],
      states: buildStates(arr.length, active, pivot, [...sortedIndices]),
      activeCodeLine,
      explanation,
    });
  };

  const partition = (low: number, high: number): number => {
    const pivotValue = arr[high];
    addStep(`Choose pivot ${pivotValue} at index ${high}.`, 8, [], [high]);

    let i = low - 1;

    for (let j = low; j < high; j += 1) {
      addStep(`Compare ${arr[j]} with pivot ${pivotValue}.`, 10, [j], [high]);
      if (arr[j] <= pivotValue) {
        i += 1;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        addStep(
          `Swap indices ${i} and ${j} because ${arr[i]} is <= pivot.`,
          12,
          [i, j],
          [high]
        );
      }
    }

    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    addStep(`Place pivot at its final position ${i + 1}.`, 13, [i + 1], [i + 1]);
    return i + 1;
  };

  const quickSort = (low: number, high: number) => {
    if (low > high) return;

    addStep(`Process subarray [${low}, ${high}].`, 1, [low, high]);

    if (low === high) {
      sortedIndices.add(low);
      addStep(`Single element at index ${low} is already sorted.`, 2, [low]);
      return;
    }

    if (low < high) {
      const p = partition(low, high);
      sortedIndices.add(p);
      addStep(`Pivot index ${p} is now fixed in sorted order.`, 3, [p], [p]);
      quickSort(low, p - 1);
      quickSort(p + 1, high);
    }
  };

  if (arr.length === 0) {
    return [
      {
        values: [],
        states: [],
        activeCodeLine: 1,
        explanation: "Provide input values to start visualization.",
      },
    ];
  }

  addStep("Start Quick Sort.", 1);
  quickSort(0, arr.length - 1);
  for (let i = 0; i < arr.length; i += 1) sortedIndices.add(i);
  addStep("Quick Sort completed.", 5);

  return steps;
}

export function generateMergeSortSteps(inputValues: number[]): SortStep[] {
  const arr = clampInput(inputValues).slice();
  const steps: SortStep[] = [];

  const addStep = (
    explanation: string,
    activeCodeLine: number,
    active: number[] = [],
    sorted: number[] = []
  ) => {
    steps.push({
      values: [...arr],
      states: buildStates(arr.length, active, [], sorted),
      activeCodeLine,
      explanation,
    });
  };

  const merge = (left: number, mid: number, right: number) => {
    addStep(`Merge ranges [${left}, ${mid}] and [${mid + 1}, ${right}].`, 8, [
      left,
      right,
    ]);

    const leftPart = arr.slice(left, mid + 1);
    const rightPart = arr.slice(mid + 1, right + 1);

    let i = 0;
    let j = 0;
    let k = left;

    while (i < leftPart.length && j < rightPart.length) {
      addStep(
        `Compare ${leftPart[i]} and ${rightPart[j]}, write smaller into index ${k}.`,
        10,
        [k]
      );

      if (leftPart[i] <= rightPart[j]) {
        arr[k] = leftPart[i];
        i += 1;
      } else {
        arr[k] = rightPart[j];
        j += 1;
      }
      k += 1;
    }

    while (i < leftPart.length) {
      arr[k] = leftPart[i];
      addStep(`Copy leftover ${leftPart[i]} to index ${k}.`, 11, [k]);
      i += 1;
      k += 1;
    }

    while (j < rightPart.length) {
      arr[k] = rightPart[j];
      addStep(`Copy leftover ${rightPart[j]} to index ${k}.`, 11, [k]);
      j += 1;
      k += 1;
    }

    addStep(`Merged segment [${left}, ${right}] is now sorted.`, 12, [],
      Array.from({ length: right - left + 1 }, (_, idx) => left + idx)
    );
  };

  const mergeSort = (left: number, right: number) => {
    addStep(`mergeSort(${left}, ${right}) called.`, 1, [left, right]);
    if (left >= right) {
      addStep(`Base case reached at index ${left}.`, 2, [left], [left]);
      return;
    }

    const mid = Math.floor((left + right) / 2);
    addStep(`Split at mid = ${mid}.`, 3, [mid]);

    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  };

  if (arr.length === 0) {
    return [
      {
        values: [],
        states: [],
        activeCodeLine: 1,
        explanation: "Provide input values to start visualization.",
      },
    ];
  }

  mergeSort(0, arr.length - 1);
  addStep("Merge Sort completed.", 6, [],
    Array.from({ length: arr.length }, (_, idx) => idx)
  );

  return steps;
}
