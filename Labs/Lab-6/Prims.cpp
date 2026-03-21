#include <iostream>
#include <vector>
#include <climits>
using namespace std;

int main() {
    int n, m;
    cout << "Enter nodes and edges: ";
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n);
    cout << "Enter edges (u v weight):\n";
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    // Prim's Algorithm
    vector<bool> visited(n, false);
    vector<int> minCost(n, INT_MAX);
    int totalWeight = 0;
    minCost[0] = 0;
    for (int i = 0; i < n; i++) {
        int u = -1;
        for (int j = 0; j < n; j++) {
            if (!visited[j] && (u == -1 || minCost[j] < minCost[u])) {
                u = j;
            }
        }
        visited[u] = true;
        totalWeight += minCost[u];
        for (auto &edge : adj[u]) {
            int v = edge.first;
            int w = edge.second;
            if (!visited[v] && w < minCost[v]) {
                minCost[v] = w;
            }
        }
    }
    cout << "\nTotal MST Weight: " << totalWeight << endl;
    return 0;
}