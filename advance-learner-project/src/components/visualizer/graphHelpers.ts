export type GraphAlgorithm =
  | "dijkstra"
  | "bellman-ford"
  | "floyd-warshall"
  | "astar"
  | "prim"
  | "kruskal"
  | "bfs"
  | "dfs";

export interface GraphNodeData {
  id: string;
  x: number;
  y: number;
  z: number;
  hVal?: number; // Heuristic value used mainly for A*
}

export interface GraphEdgeData {
  u: string;
  v: string;
  w: number;
}

export interface GraphVisualStep {
  explanation: string;
  activeCodeLine: number;
  data: {
    highlightNodes: string[]; // Nodes being actively processed
    highlightEdges: string[]; // Format "u-v"
    visitedNodes: string[]; // Fully explored/processed nodes
    distances?: Record<string, number | string>; // Shortest paths
    previous?: Record<string, string | null>; // Parent pointers
    queue?: string[]; // Priority Queue / Queue / Stack elements
    matrix?: (number | string)[][]; // 2D DP Table for Floyd-Warshall
    mstEdges?: string[]; // Edges accepted into the MST
    nodeList?: string[]; // Helper context for Floyd-Warshall matrix mapping
  };
}

export interface GraphDataset {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  directed: boolean;
  startNode: string;
  targetNode?: string; // Optional target for algorithms that search for an end node
}

// ---------------------------------------------------------
// 1. DIJKSTRA'S ALGORITHM
// ---------------------------------------------------------

export const DIJKSTRA_CODE = [
  "void dijkstra(vector<vector<pair<int,int>>>& adj, int start) {",
  "    int n = adj.size();",
  "    vector<int> dist(n, INT_MAX);",
  "    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;",
  "    dist[start] = 0;",
  "    pq.push({0, start});",
  "",
  "    while(!pq.empty()) {",
  "        int d = pq.top().first;",
  "        int u = pq.top().second;",
  "        pq.pop();",
  "",
  "        if(d > dist[u]) continue;",
  "",
  "        for(auto& edge : adj[u]) {",
  "            int v = edge.first;",
  "            int weight = edge.second;",
  "            if(dist[u] + weight < dist[v]) {",
  "                dist[v] = dist[u] + weight;",
  "                pq.push({dist[v], v});",
  "            }",
  "        }",
  "    }",
  "}"
];

export function generateDijkstraSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges, startNode } = data;
  
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  nodes.forEach(n => {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  });
  
  dist[startNode] = 0;
  
  // priority queue implementation (min heap by distance)
  // Store pairs of [distance, nodeId]
  const pq: [number, string][] = [[0, startNode]];
  const visited: Set<string> = new Set();
  
  steps.push({
    explanation: `Initialize distances to INFINITY and start node ${startNode} to 0. Add ${startNode} to Priority Queue.`,
    activeCodeLine: 4,
    data: {
      highlightNodes: [startNode],
      highlightEdges: [],
      visitedNodes: [],
      distances: { ...dist },
      previous: { ...prev },
      queue: pq.map(x => `(${x[0]}, ${x[1]})`)
    }
  });

  while (pq.length > 0) {
    // Sort to simulate priority queue
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    
    steps.push({
      explanation: `Pop closest node ${u} (dist ${d}) from Priority Queue.`,
      activeCodeLine: 10,
      data: {
        highlightNodes: [u],
        highlightEdges: [],
        visitedNodes: Array.from(visited),
        distances: { ...dist },
        previous: { ...prev },
        queue: pq.map(x => `(${x[0]}, ${x[1]})`)
      }
    });

    if (d > dist[u]) {
      steps.push({
        explanation: `Skipping ${u} as a better path was already found.`,
        activeCodeLine: 12,
        data: { highlightNodes: [u], highlightEdges: [], visitedNodes: Array.from(visited), distances: { ...dist }, previous: { ...prev }, queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
      });
      continue;
    }
    
    visited.add(u);

    // Get outgoing neighbors
    const outgoing = edges.filter(e => e.u === u || (!data.directed && e.v === u));
    
    for (const edge of outgoing) {
      const v = edge.u === u ? edge.v : edge.u;
      const weight = edge.w;
      
      steps.push({
        explanation: `Check edge ${u} -> ${v} with weight ${weight}.`,
        activeCodeLine: 14,
        data: {
          highlightNodes: [u, v],
          highlightEdges: [`${edge.u}-${edge.v}`],
          visitedNodes: Array.from(visited),
          distances: { ...dist },
          previous: { ...prev },
          queue: pq.map(x => `(${x[0]}, ${x[1]})`)
        }
      });
      
      if (dist[u] + weight < dist[v]) {
        dist[v] = dist[u] + weight;
        prev[v] = u;
        pq.push([dist[v], v]);
        
        steps.push({
          explanation: `Found shorter path to ${v}. Update distance to ${dist[v]} and push to Priority Queue.`,
          activeCodeLine: 17,
          data: {
            highlightNodes: [u, v],
            highlightEdges: [`${edge.u}-${edge.v}`],
            visitedNodes: Array.from(visited),
            distances: { ...dist },
            previous: { ...prev },
            queue: pq.map(x => `(${x[0]}, ${x[1]})`)
          }
        });
      } else {
        steps.push({
          explanation: `Current path to ${v} (${dist[v]}) is better. No update needed.`,
          activeCodeLine: 16,
          data: {
            highlightNodes: [v],
            highlightEdges: [`${edge.u}-${edge.v}`],
            visitedNodes: Array.from(visited),
            distances: { ...dist },
            previous: { ...prev },
            queue: pq.map(x => `(${x[0]}, ${x[1]})`)
          }
        });
      }
    }
  }
  
  steps.push({
    explanation: "Priority Queue is empty. Dijkstra's Algorithm is complete.",
    activeCodeLine: 21,
    data: {
      highlightNodes: [],
      highlightEdges: [],
      visitedNodes: Array.from(visited),
      distances: { ...dist },
      previous: { ...prev },
      queue: []
    }
  });

  // If a target was specified, reconstruct and highlight the shortest path
  if (data.targetNode && prev[data.targetNode] !== undefined) {
    const path: string[] = [];
    const pathEdges: string[] = [];
    let cur: string | null = data.targetNode;
    while (cur !== null) {
      path.unshift(cur);
      const p: string | null = (prev as Record<string, string | null>)[cur] ?? null;
      if (p !== null) {
        // Find the edge that connects p -> cur
        const edge = data.edges.find(
          e => (e.u === p && e.v === cur) || (!data.directed && e.u === cur && e.v === p)
        );
        if (edge) pathEdges.push(`${edge.u}-${edge.v}`);
      }
      cur = p;
    }
    const totalDist = dist[data.targetNode];
    steps.push({
      explanation: `Shortest path from ${data.startNode} to ${data.targetNode}: ${path.join(' → ')} (Total cost: ${totalDist === Infinity ? '∞' : totalDist})`,
      activeCodeLine: 21,
      data: {
        highlightNodes: path,
        highlightEdges: pathEdges,
        visitedNodes: Array.from(visited),
        distances: { ...dist },
        previous: { ...prev },
        queue: []
      }
    });
  }

  return steps;
}

// ---------------------------------------------------------
// 2. BELLMAN FORD ALGORITHM
// ---------------------------------------------------------

export const BELLMAN_FORD_CODE = [
  "void bellmanFord(int n, vector<vector<int>>& edges, int start) {",
  "    vector<int> dist(n, INT_MAX);",
  "    dist[start] = 0;",
  "",
  "    for(int i = 0; i < n - 1; i++) {",
  "        for(auto& edge : edges) {",
  "            int u = edge[0], v = edge[1], weight = edge[2];",
  "            if(dist[u] != INT_MAX && dist[u] + weight < dist[v]) {",
  "                dist[v] = dist[u] + weight;",
  "            }",
  "        }",
  "    }",
  "",
  "    // Detect negative cycle",
  "    for(auto& edge : edges) {",
  "        int u = edge[0], v = edge[1], weight = edge[2];",
  "        if(dist[u] != INT_MAX && dist[u] + weight < dist[v]) {",
  "            cout << \"Graph contains negative weight cycle!\" << endl;",
  "        }",
  "    }",
  "}"
];

export function generateBellmanFordSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges: rawEdges, startNode, directed } = data;
  
  // For undirected, we treat each edge as two directed edges
  const edgeList = directed ? rawEdges : [
    ...rawEdges, 
    ...rawEdges.map(e => ({ u: e.v, v: e.u, w: e.w }))
  ];
  
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  nodes.forEach(n => {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  });
  
  dist[startNode] = 0;
  
  steps.push({
    explanation: `Initialize distances to INFINITY and start node ${startNode} to 0.`,
    activeCodeLine: 2,
    data: { highlightNodes: [startNode], highlightEdges: [], visitedNodes: [], distances: { ...dist }, previous: { ...prev } }
  });

  const n = nodes.length;
  
  for (let i = 0; i < n - 1; i++) {
    steps.push({
      explanation: `Relaxation Pass ${i + 1} of ${n - 1}.`,
      activeCodeLine: 4,
      data: { highlightNodes: [], highlightEdges: [], visitedNodes: [], distances: { ...dist }, previous: { ...prev } }
    });

    for (const edge of edgeList) {
      const u = edge.u;
      const v = edge.v;
      const weight = edge.w;
      
      const visualEdgeStr = directed ? `${u}-${v}` : rawEdges.find(re => (re.u===u && re.v===v) || (re.u===v && re.v===u)) ? rawEdges.find(re => (re.u===u && re.v===v) || (re.u===v && re.v===u))!.u + "-" + rawEdges.find(re => (re.u===u && re.v===v) || (re.u===v && re.v===u))!.v : `${u}-${v}`;
      
      steps.push({
        explanation: `Checking edge ${u} -> ${v} (${weight}). Current dist[${u}] = ${dist[u] === Infinity ? 'INF' : dist[u]}`,
        activeCodeLine: 6,
        data: { highlightNodes: [u, v], highlightEdges: [visualEdgeStr], visitedNodes: [], distances: { ...dist }, previous: { ...prev } }
      });
      
      if (dist[u] !== Infinity && dist[u] + weight < dist[v]) {
        dist[v] = dist[u] + weight;
        prev[v] = u;
        steps.push({
          explanation: `Relaxed edge! Shortest path to ${v} updated to ${dist[v]}.`,
          activeCodeLine: 8,
          data: { highlightNodes: [u, v], highlightEdges: [visualEdgeStr], visitedNodes: [], distances: { ...dist }, previous: { ...prev } }
        });
      }
    }
  }

  // Negative cycle check
  steps.push({
    explanation: "Checking for negative weight cycles.",
    activeCodeLine: 13,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: [], distances: { ...dist }, previous: { ...prev } }
  });

  for (const edge of edgeList) {
    const u = edge.u;
    const v = edge.v;
    const weight = edge.w;
    if (dist[u] !== Infinity && dist[u] + weight < dist[v]) {
      const visualEdgeStr = directed ? `${u}-${v}` : rawEdges.find(re => (re.u===u && re.v===v) || (re.u===v && re.v===u)) ? rawEdges.find(re => (re.u===u && re.v===v) || (re.u===v && re.v===u))!.u + "-" + rawEdges.find(re => (re.u===u && re.v===v) || (re.u===v && re.v===u))!.v : `${u}-${v}`;
      steps.push({
        explanation: `Negative cycle detected on edge ${u} -> ${v}!`,
        activeCodeLine: 16,
        data: { highlightNodes: [u, v], highlightEdges: [visualEdgeStr], visitedNodes: [], distances: { ...dist }, previous: { ...prev } }
      });
      return steps;
    }
  }

  steps.push({
    explanation: "No negative cycles detected. Bellman Ford is complete.",
    activeCodeLine: 19,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: nodes.map(n => n.id), distances: { ...dist }, previous: { ...prev } }
  });

  // If a target node was specified, reconstruct and highlight shortest path
  if (data.targetNode && prev[data.targetNode] !== undefined) {
    const path: string[] = [];
    const pathEdges: string[] = [];
    let cur: string | null = data.targetNode;
    while (cur !== null) {
      path.unshift(cur);
      const p: string | null = (prev as Record<string, string | null>)[cur] ?? null;
      if (p !== null) {
        const edge = rawEdges.find(
          e => (e.u === p && e.v === cur) || (!directed && e.u === cur && e.v === p)
        );
        if (edge) pathEdges.push(`${edge.u}-${edge.v}`);
      }
      cur = p;
    }
    const totalDist = dist[data.targetNode];
    steps.push({
      explanation: `Shortest path from ${data.startNode} to ${data.targetNode}: ${path.join(' → ')} (Total cost: ${totalDist === Infinity ? '∞' : totalDist})`,
      activeCodeLine: 19,
      data: {
        highlightNodes: path,
        highlightEdges: pathEdges,
        visitedNodes: nodes.map(n => n.id),
        distances: { ...dist },
        previous: { ...prev }
      }
    });
  }

  return steps;
}

// ---------------------------------------------------------
// 3. FLOYD WARSHALL
// ---------------------------------------------------------

export const FLOYD_WARSHALL_CODE = [
  "void floydWarshall(int V, vector<vector<int>>& graph) {",
  "    vector<vector<int>> dist = graph;",
  "    for(int k = 0; k < V; k++) {",
  "        for(int i = 0; i < V; i++) {",
  "            for(int j = 0; j < V; j++) {",
  "                if(dist[i][k] != INT_MAX && dist[k][j] != INT_MAX",
  "                   && dist[i][k] + dist[k][j] < dist[i][j]) {",
  "                    dist[i][j] = dist[i][k] + dist[k][j];",
  "                }",
  "            }",
  "        }",
  "    }",
  "}"
];

export function generateFloydWarshallSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges, directed } = data;
  
  const V = nodes.length;
  const ids = nodes.map(n => n.id);
  
  // Map Infinity to '∞' for visual display
  const matrix: (number | string)[][] = Array.from({ length: V }, () => Array(V).fill('∞'));
  
  // init dist
  for (let i = 0; i < V; i++) matrix[i][i] = 0;
  
  edges.forEach(e => {
    const i = ids.indexOf(e.u);
    const j = ids.indexOf(e.v);
    matrix[i][j] = e.w;
    if (!directed) matrix[j][i] = e.w;
  });

  steps.push({
    explanation: "Initialize adjacency matrix representation of distances.",
    activeCodeLine: 2,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: [], nodeList: ids, matrix: JSON.parse(JSON.stringify(matrix)) }
  });

  for (let k = 0; k < V; k++) {
    steps.push({
      explanation: `Considering node ${ids[k]} as the intermediate node (k=${ids[k]}).`,
      activeCodeLine: 3,
      data: { highlightNodes: [ids[k]], highlightEdges: [], visitedNodes: [], nodeList: ids, matrix: JSON.parse(JSON.stringify(matrix)) }
    });
    
    for (let i = 0; i < V; i++) {
      for (let j = 0; j < V; j++) {
        // Skip self checks if we want to reduce step count, but keeping original logic
        const d_ik = matrix[i][k] === '∞' ? Infinity : matrix[i][k] as number;
        const d_kj = matrix[k][j] === '∞' ? Infinity : matrix[k][j] as number;
        const d_ij = matrix[i][j] === '∞' ? Infinity : matrix[i][j] as number;
        
        if (d_ik !== Infinity && d_kj !== Infinity && d_ik + d_kj < d_ij) {
          matrix[i][j] = d_ik + d_kj;
          
          steps.push({
            explanation: `Path ${ids[i]}→${ids[k]}→${ids[j]} (${d_ik} + ${d_kj} = ${matrix[i][j]}) is shorter than ${ids[i]}→${ids[j]} (${d_ij === Infinity ? '∞' : d_ij}). Updated!`,
            activeCodeLine: 7,
            data: { highlightNodes: [ids[i], ids[k], ids[j]], highlightEdges: [], visitedNodes: [], nodeList: ids, matrix: JSON.parse(JSON.stringify(matrix)) }
          });
        }
      }
    }
  }

  steps.push({
    explanation: "Floyd-Warshall algorithm completed. Result matrix holds all pairs shortest paths.",
    activeCodeLine: 11,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: ids, nodeList: ids, matrix: JSON.parse(JSON.stringify(matrix)) }
  });

  return steps;
}

// ---------------------------------------------------------
// 4. PRIM'S ALGORITHM
// ---------------------------------------------------------

export const PRIM_CODE = [
  "void primMST(vector<vector<pair<int,int>>>& adj, int start) {",
  "    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;",
  "    vector<bool> inMST(adj.size(), false);",
  "    vector<int> parent(adj.size(), -1);",
  "    pq.push({0, start});",
  "",
  "    while(!pq.empty()) {",
  "        int weight = pq.top().first;",
  "        int u = pq.top().second;",
  "        pq.pop();",
  "",
  "        if(inMST[u]) continue;",
  "        inMST[u] = true;",
  "",
  "        for(auto& edge : adj[u]) {",
  "            int v = edge.first;",
  "            int w = edge.second;",
  "            if(!inMST[v]) {",
  "                pq.push({w, v});",
  "                parent[v] = u; // Simplified for visualizer tracking",
  "            }",
  "        }",
  "    }",
  "}"
];

export function generatePrimSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges, startNode } = data;
  
  // Adj list since undirected
  const adj: Record<string, {v: string, w: number, eId: string}[]> = {};
  nodes.forEach(n => adj[n.id] = []);
  edges.forEach(e => {
    adj[e.u].push({v: e.v, w: e.w, eId: `${e.u}-${e.v}`});
    adj[e.v].push({v: e.u, w: e.w, eId: `${e.u}-${e.v}`});
  });

  // PQ stores [weight, nodeId, parentNode, edgeId]
  const pq: [number, string, string | null, string | null][] = [[0, startNode, null, null]];
  const inMST: Set<string> = new Set();
  const mstEdges: string[] = [];
  
  steps.push({
    explanation: `Initialize Prim's algorithm. Start from node ${startNode}.`,
    activeCodeLine: 4,
    data: { highlightNodes: [startNode], highlightEdges: [], visitedNodes: [], mstEdges: [], queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [cW, u, parentNode, eId] = pq.shift()!;
    
    if (inMST.has(u)) {
      steps.push({
        explanation: `Node ${u} is already in MST. Skipping edge ${parentNode}-${u}.`,
        activeCodeLine: 11,
        data: { highlightNodes: [u], highlightEdges: [], visitedNodes: Array.from(inMST), mstEdges: [...mstEdges], queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
      });
      continue;
    }
    
    inMST.add(u);
    if (eId) mstEdges.push(eId);
    
    steps.push({
      explanation: `Popped minimum weight edge (${cW}) to reach node ${u}. Added to MST.`,
      activeCodeLine: 12,
      data: { highlightNodes: [u], highlightEdges: eId ? [eId] : [], visitedNodes: Array.from(inMST), mstEdges: [...mstEdges], queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
    });
    
    for (const neighbor of adj[u]) {
      if (!inMST.has(neighbor.v)) {
        pq.push([neighbor.w, neighbor.v, u, neighbor.eId]);
        steps.push({
          explanation: `Exploring neighbor ${neighbor.v} over edge ${u}-${neighbor.v} (weight ${neighbor.w}). Pushed to PQ.`,
          activeCodeLine: 18,
          data: { highlightNodes: [u, neighbor.v], highlightEdges: [neighbor.eId], visitedNodes: Array.from(inMST), mstEdges: [...mstEdges], queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
        });
      }
    }
  }

  steps.push({
    explanation: "Prim's Algorithm completed. MST edges are fully identified.",
    activeCodeLine: 21,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: Array.from(inMST), mstEdges: [...mstEdges], queue: [] }
  });

  return steps;
}

// ---------------------------------------------------------
// 5. KRUSKAL'S ALGORITHM
// ---------------------------------------------------------

export const KRUSKAL_CODE = [
  "struct Edge { int u, v, w; };",
  "bool cmp(Edge a, Edge b) { return a.w < b.w; }",
  "",
  "int find(int i, vector<int>& parent) {",
  "    if(parent[i] == i) return i;",
  "    return parent[i] = find(parent[i], parent);",
  "}",
  "",
  "void kruskalMST(int V, vector<Edge>& edges) {",
  "    sort(edges.begin(), edges.end(), cmp);",
  "    vector<int> parent(V);",
  "    for(int i = 0; i < V; i++) parent[i] = i;",
  "",
  "    int mstWeight = 0;",
  "    for(auto& edge : edges) {",
  "        int rootU = find(edge.u, parent);",
  "        int rootV = find(edge.v, parent);",
  "        if(rootU != rootV) {",
  "            mstWeight += edge.w;",
  "            parent[rootU] = rootV; // Union",
  "        }",
  "    }",
  "}"
];

export function generateKruskalSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges } = data;
  
  // Sort edges
  const sortedEdges = [...edges].sort((a, b) => a.w - b.w);
  const mstEdges: string[] = [];
  
  // DSU
  const parent: Record<string, string> = {};
  nodes.forEach(n => parent[n.id] = n.id);
  
  const find = (i: string): string => {
    if (parent[i] === i) return i;
    return find(parent[i]);
  };
  
  steps.push({
    explanation: "Sorted all edges by weight in ascending order. Initialized Disjoint Set for all nodes.",
    activeCodeLine: 9,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: [], mstEdges: [], previous: { ...parent } }
  });

  for (const edge of sortedEdges) {
    const eId = `${edge.u}-${edge.v}`;
    steps.push({
      explanation: `Checking smallest available edge ${edge.u}-${edge.v} with weight ${edge.w}.`,
      activeCodeLine: 14,
      data: { highlightNodes: [edge.u, edge.v], highlightEdges: [eId], visitedNodes: [], mstEdges: [...mstEdges], previous: { ...parent } }
    });
    
    const rootU = find(edge.u);
    const rootV = find(edge.v);
    
    if (rootU !== rootV) {
      mstEdges.push(eId);
      parent[rootU] = rootV; // Union
      
      steps.push({
        explanation: `Roots of ${edge.u} and ${edge.v} are different (${rootU} != ${rootV}). Safe from cycles! Edge ${edge.u}-${edge.v} added to MST.`,
        activeCodeLine: 19,
        data: { highlightNodes: [edge.u, edge.v], highlightEdges: [eId], visitedNodes: [], mstEdges: [...mstEdges], previous: { ...parent } }
      });
    } else {
      steps.push({
        explanation: `Roots of ${edge.u} and ${edge.v} are the same (${rootU}). Adding this edge would create a cycle. Discard edge.`,
        activeCodeLine: 17,
        data: { highlightNodes: [edge.u, edge.v], highlightEdges: [eId], visitedNodes: [], mstEdges: [...mstEdges], previous: { ...parent } }
      });
    }
  }

  steps.push({
    explanation: "All edges processed. Kruskal's Algorithm is complete.",
    activeCodeLine: 21,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: nodes.map(n=>n.id), mstEdges: [...mstEdges], previous: { ...parent } }
  });

  return steps;
}

// ---------------------------------------------------------
// 6. BFS (Breadth First Search)
// ---------------------------------------------------------

export const BFS_CODE = [
  "void bfs(vector<vector<int>>& adj, int start) {",
  "    vector<bool> visited(adj.size(), false);",
  "    queue<int> q;",
  "    visited[start] = true;",
  "    q.push(start);",
  "",
  "    while(!q.empty()) {",
  "        int u = q.front();",
  "        q.pop();",
  "        cout << u << \" \";",
  "",
  "        for(int v : adj[u]) {",
  "            if(!visited[v]) {",
  "                visited[v] = true;",
  "                q.push(v);",
  "            }",
  "        }",
  "    }",
  "}"
];

export function generateBFSSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges, startNode, directed } = data;
  
  const adj: Record<string, {v: string, eId: string}[]> = {};
  nodes.forEach(n => adj[n.id] = []);
  edges.forEach(e => {
    adj[e.u].push({v: e.v, eId: `${e.u}-${e.v}`});
    if (!directed) adj[e.v].push({v: e.u, eId: `${e.u}-${e.v}`});
  });

  const visited: Set<string> = new Set();
  const mstEdges: string[] = []; // Used to trace BFS tree
  const q: string[] = [startNode];
  visited.add(startNode);
  
  steps.push({
    explanation: `Start BFS from node ${startNode}. Push to queue and mark as visited.`,
    activeCodeLine: 4,
    data: { highlightNodes: [startNode], highlightEdges: [], visitedNodes: Array.from(visited), queue: [...q], mstEdges: [] }
  });

  while (q.length > 0) {
    const u = q.shift()!;
    steps.push({
      explanation: `Dequeue ${u}. Exploring neighbors.`,
      activeCodeLine: 8,
      data: { highlightNodes: [u], highlightEdges: [], visitedNodes: Array.from(visited), queue: [...q], mstEdges: [...mstEdges] }
    });
    
    for (const neighbor of adj[u]) {
      steps.push({
        explanation: `Checking neighbor ${neighbor.v} of ${u}.`,
        activeCodeLine: 12,
        data: { highlightNodes: [u, neighbor.v], highlightEdges: [neighbor.eId], visitedNodes: Array.from(visited), queue: [...q], mstEdges: [...mstEdges] }
      });
      
      if (!visited.has(neighbor.v)) {
        visited.add(neighbor.v);
        mstEdges.push(neighbor.eId);
        q.push(neighbor.v);
        
        steps.push({
          explanation: `Neighbor ${neighbor.v} is unvisited. Mark visited and push to queue.`,
          activeCodeLine: 14,
          data: { highlightNodes: [neighbor.v], highlightEdges: [neighbor.eId], visitedNodes: Array.from(visited), queue: [...q], mstEdges: [...mstEdges] }
        });
      } else {
        steps.push({
          explanation: `Neighbor ${neighbor.v} was already visited. Skip.`,
          activeCodeLine: 13,
          data: { highlightNodes: [neighbor.v], highlightEdges: [], visitedNodes: Array.from(visited), queue: [...q], mstEdges: [...mstEdges] }
        });
      }
    }
  }

  steps.push({
    explanation: "Queue is empty. BFS traversal is complete.",
    activeCodeLine: 18,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: Array.from(visited), queue: [], mstEdges: [...mstEdges] }
  });

  return steps;
}

// ---------------------------------------------------------
// 7. DFS (Depth First Search)
// ---------------------------------------------------------

export const DFS_CODE = [
  "void dfs(vector<vector<int>>& adj, int u, vector<bool>& visited) {",
  "    visited[u] = true;",
  "    cout << u << \" \";",
  "",
  "    for(int v : adj[u]) {",
  "        if(!visited[v]) {",
  "            dfs(adj, v, visited);",
  "        }",
  "    }",
  "}",
  "",
  "void startDFS(vector<vector<int>>& adj, int start) {",
  "    vector<bool> visited(adj.size(), false);",
  "    dfs(adj, start, visited);",
  "}"
];

export function generateDFSSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges, startNode, directed } = data;
  
  const adj: Record<string, {v: string, eId: string}[]> = {};
  nodes.forEach(n => adj[n.id] = []);
  edges.forEach(e => {
    adj[e.u].push({v: e.v, eId: `${e.u}-${e.v}`});
    if (!directed) adj[e.v].push({v: e.u, eId: `${e.u}-${e.v}`});
  });

  const visited: Set<string> = new Set();
  const mstEdges: string[] = []; // Tracing DFS tree
  const stack: string[] = []; // Explicitly displaying the call stack

  steps.push({
    explanation: `Initiate DFS from start node ${startNode}.`,
    activeCodeLine: 13,
    data: { highlightNodes: [startNode], highlightEdges: [], visitedNodes: [], queue: [], mstEdges: [] }
  });

  function dfs(u: string, parentEId: string | null) {
    visited.add(u);
    stack.push(u);
    
    if (parentEId) mstEdges.push(parentEId);

    steps.push({
      explanation: `Enter dfs(${u}). Mark ${u} as visited.`,
      activeCodeLine: 2,
      data: { highlightNodes: [u], highlightEdges: parentEId ? [parentEId] : [], visitedNodes: Array.from(visited), queue: [...stack], mstEdges: [...mstEdges] }
    });

    for (const neighbor of adj[u]) {
      steps.push({
        explanation: `Checking neighbor ${neighbor.v} of ${u}.`,
        activeCodeLine: 5,
        data: { highlightNodes: [u, neighbor.v], highlightEdges: [neighbor.eId], visitedNodes: Array.from(visited), queue: [...stack], mstEdges: [...mstEdges] }
      });

      if (!visited.has(neighbor.v)) {
        steps.push({
          explanation: `${neighbor.v} is unvisited. Making recursive DFS call.`,
          activeCodeLine: 6,
          data: { highlightNodes: [neighbor.v], highlightEdges: [neighbor.eId], visitedNodes: Array.from(visited), queue: [...stack], mstEdges: [...mstEdges] }
        });
        dfs(neighbor.v, neighbor.eId);
        
        steps.push({
          explanation: `Returned from dfs(${neighbor.v}) to parent ${u}.`,
          activeCodeLine: 8,
          data: { highlightNodes: [u], highlightEdges: [], visitedNodes: Array.from(visited), queue: [...stack], mstEdges: [...mstEdges] }
        });
      } else {
        steps.push({
          explanation: `${neighbor.v} is already visited. Skip.`,
          activeCodeLine: 5,
          data: { highlightNodes: [neighbor.v], highlightEdges: [], visitedNodes: Array.from(visited), queue: [...stack], mstEdges: [...mstEdges] }
        });
      }
    }
    
    const popped = stack.pop();
    steps.push({
      explanation: `Finished exploring all neighbors of ${u}. Return.`,
      activeCodeLine: 9,
      data: { highlightNodes: [], highlightEdges: [], visitedNodes: Array.from(visited), queue: [...stack], mstEdges: [...mstEdges] }
    });
  }

  dfs(startNode, null);

  steps.push({
    explanation: "DFS completed successfully.",
    activeCodeLine: 14,
    data: { highlightNodes: [], highlightEdges: [], visitedNodes: Array.from(visited), queue: [], mstEdges: [...mstEdges] }
  });

  return steps;
}

// ---------------------------------------------------------
// 8. A* SEARCH ALGORITHM
// ---------------------------------------------------------

export const ASTAR_CODE = [
  "void astar(vector<vector<pair<int,int>>>& adj, vector<int>& h, int start, int goal) {",
  "    vector<int> g(adj.size(), INT_MAX);",
  "    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;",
  "    g[start] = 0;",
  "    pq.push({h[start], start}); // Push {f-score, u}",
  "",
  "    while(!pq.empty()) {",
  "        int f = pq.top().first;",
  "        int u = pq.top().second;",
  "        pq.pop();",
  "",
  "        if(u == goal) break; // Reached goal",
  "",
  "        for(auto& edge : adj[u]) {",
  "            int v = edge.first, w = edge.second;",
  "            int tentative_g = g[u] + w;",
  "            if(tentative_g < g[v]) {",
  "                g[v] = tentative_g;",
  "                pq.push({g[v] + h[v], v});",
  "            }",
  "        }",
  "    }",
  "}"
];

// Provide some heuristic mapping if provided, or simply 0 fallback
export function generateAStarSteps(data: GraphDataset): GraphVisualStep[] {
  const steps: GraphVisualStep[] = [];
  const { nodes, edges, startNode, targetNode } = data;
  
  if (!targetNode) throw new Error("A* needs a target goal node");

  const g: Record<string, number> = {};
  const f: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const h: Record<string, number> = {};
  
  nodes.forEach(n => {
    g[n.id] = Infinity;
    f[n.id] = Infinity;
    prev[n.id] = null;
    h[n.id] = n.hVal ?? 0;
  });
  
  g[startNode] = 0;
  f[startNode] = h[startNode];
  
  // priority queue [fScore, nodeId]
  const pq: [number, string][] = [[f[startNode], startNode]];
  const visited: Set<string> = new Set();
  
  steps.push({
    explanation: `Initialize A* Search. Setting gCost[${startNode}]=0, fCost[${startNode}]=${f[startNode]}.`,
    activeCodeLine: 4,
    data: { highlightNodes: [startNode], highlightEdges: [], visitedNodes: [], distances: { ...g }, previous: { ...prev }, queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [currF, u] = pq.shift()!;
    
    steps.push({
      explanation: `Pop node ${u} with minimum fCost ${currF} from Priority Queue.`,
      activeCodeLine: 9,
      data: { highlightNodes: [u], highlightEdges: [], visitedNodes: Array.from(visited), distances: { ...g }, previous: { ...prev }, queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
    });

    if (u === targetNode) {
      visited.add(u);
      steps.push({
        explanation: `Goal node ${u} reached! A* search terminates early.`,
        activeCodeLine: 11,
        data: { highlightNodes: [u], highlightEdges: [], visitedNodes: Array.from(visited), distances: { ...g }, previous: { ...prev }, queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
      });
      break;
    }
    
    visited.add(u);
    
    const outgoing = edges.filter(e => e.u === u || (!data.directed && e.v === u));

    for (const edge of outgoing) {
      const v = edge.u === u ? edge.v : edge.u;
      if (visited.has(v)) continue;

      const weight = edge.w;
      const tentativeG = g[u] + weight;
      
      steps.push({
        explanation: `Check neighbor ${v}. Tentative gCost = g[${u}] + ${weight} = ${tentativeG}.`,
        activeCodeLine: 15,
        data: { highlightNodes: [u, v], highlightEdges: [`${edge.u}-${edge.v}`], visitedNodes: Array.from(visited), distances: { ...g }, previous: { ...prev }, queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
      });

      if (tentativeG < g[v]) {
        prev[v] = u;
        g[v] = tentativeG;
        f[v] = g[v] + h[v];
        pq.push([f[v], v]);
        
        steps.push({
          explanation: `Better path to ${v} found! Updated gCost=${g[v]}, fCost=${f[v]}. Push to PQ.`,
          activeCodeLine: 18,
          data: { highlightNodes: [u, v], highlightEdges: [`${edge.u}-${edge.v}`], visitedNodes: Array.from(visited), distances: { ...g }, previous: { ...prev }, queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
        });
      } else {
        steps.push({
          explanation: `Current path to ${v} has gCost ${g[v]} which is better than tentative gCost ${tentativeG}. No update needed.`,
          activeCodeLine: 16,
          data: { highlightNodes: [v], highlightEdges: [`${edge.u}-${edge.v}`], visitedNodes: Array.from(visited), distances: { ...g }, previous: { ...prev }, queue: pq.map(x => `(${x[0]}, ${x[1]})`) }
        });
      }
    }
  }

  // Reconstruct and highlight the shortest path if goal was reached
  if (visited.has(targetNode) && prev[targetNode] !== undefined) {
    const path: string[] = [];
    const pathEdges: string[] = [];
    let cur: string | null = targetNode;
    while (cur !== null) {
      path.unshift(cur);
      const p: string | null = (prev as Record<string, string | null>)[cur] ?? null;
      if (p !== null) {
        const edge = edges.find(
          e => (e.u === p && e.v === cur) || (!data.directed && e.u === cur && e.v === p)
        );
        if (edge) pathEdges.push(`${edge.u}-${edge.v}`);
      }
      cur = p;
    }
    const totalDist = g[targetNode];
    steps.push({
      explanation: `Shortest path from ${data.startNode} to ${data.targetNode}: ${path.join(' → ')} (Total cost: ${totalDist === Infinity ? '∞' : totalDist})`,
      activeCodeLine: 11,
      data: {
        highlightNodes: path,
        highlightEdges: pathEdges,
        visitedNodes: Array.from(visited),
        distances: { ...g },
        previous: { ...prev },
        queue: []
      }
    });
  }

  return steps;
}
