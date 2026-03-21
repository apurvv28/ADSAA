const fs = require('fs');
const file = 'src/components/visualizer/GraphVisualizer.tsx';
let content = fs.readFileSync(file, 'utf8');

const target = `        {/* 3D Scene */}
        <div className="flex-1 cursor-move">
          <Engine3D>
            {/* Render Edges */}
            {data?.edges.map((e, i) => {
                const uNode = data.nodes.find(n => n.id === e.u);
                const vNode = data.nodes.find(n => n.id === e.v);
                if (!uNode || !vNode) return null;
                
                const eId1 = \`\${e.u}-\${e.v}\`;
                const eId2 = \`\${e.v}-\${e.u}\`;
                
                let isHighlighted = false;
                let isMST = false;
                
                if (currentStep) {
                  isHighlighted = currentStep.data.highlightEdges.includes(eId1) || currentStep.data.highlightEdges.includes(eId2);
                  isMST = currentStep.data.mstEdges?.includes(eId1) || currentStep.data.mstEdges?.includes(eId2) || false;
                }
                
                let edgeColor = "black";
                if (isHighlighted) edgeColor = "#FFE500";
                else if (isMST) edgeColor = "#00CC66";
                else if (currentStep?.data.visitedNodes?.includes(e.u) && currentStep?.data.visitedNodes?.includes(e.v)) edgeColor = "#cccccc";

                return (
                  <Edge3D 
                    key={\`\${e.u}-\${e.v}-\${i}\`}
                    start={[uNode.x, uNode.y, uNode.z]}
                    end={[vNode.x, vNode.y, vNode.z]}
                    label={e.w !== 1 ? e.w.toString() : ""}
                    directed={data.directed}
                    color={edgeColor}
                  />
                )
            })}
            
            {/* Render Nodes */}
            {data?.nodes.map(n => {
              let isHighlighted = false;
              let isVisited = false;
              let distanceLabel = "";

              if (currentStep) {
                isHighlighted = currentStep.data.highlightNodes.includes(n.id);
                isVisited = currentStep.data.visitedNodes?.includes(n.id) || false;
                
                const dist = currentStep.data.distances?.[n.id];
                if (dist !== undefined) {
                   distanceLabel = dist === Infinity || dist === '∞' ? '∞' : dist.toString();
                }
              }

              let color = isHighlighted ? "#FFE500" : (isVisited ? "#00CC66" : "#ffffff");

              return (
                <Node3D
                  key={n.id}
                  position={[n.x, n.y, n.z]}
                  label={distanceLabel ? \`\${n.id} (\${distanceLabel})\` : n.id}
                  color={color}
                  isTarget={false}
                />
              )
            })}
          </Engine3D>
        </div>`;

const replacement = `        {/* 3D Scene */}
        <div className="flex-1 cursor-move absolute inset-0 pt-20">
          <Canvas camera={{ position: [0, 0, 18], fov: 45 }} gl={{ antialias: true, alpha: true }} style={{ background: "#FFFEF0" }}>
            <Suspense fallback={null}>
              <ambientLight intensity={1.2} />
              <directionalLight position={[5, 10, 5]} intensity={0.8} />

              <group position={[0, -8, -1]}>
                <gridHelper args={[40, 20, "#000000", "#E0E0D0"]} rotation={[Math.PI / 2, 0, 0]} />
              </group>

              {/* Render Edges */}
              {data?.edges.map((e, i) => {
                  const uNode = data.nodes.find(n => n.id === e.u);
                  const vNode = data.nodes.find(n => n.id === e.v);
                  if (!uNode || !vNode) return null;
                  
                  const eId1 = \`\${e.u}-\${e.v}\`;
                  const eId2 = \`\${e.v}-\${e.u}\`;
                  
                  let isHighlighted = false;
                  let isMST = false;
                  
                  if (currentStep) {
                    isHighlighted = currentStep.data.highlightEdges.includes(eId1) || currentStep.data.highlightEdges.includes(eId2);
                    isMST = currentStep.data.mstEdges?.includes(eId1) || currentStep.data.mstEdges?.includes(eId2) || false;
                  }
                  
                  let edgeColor = "black";
                  if (isHighlighted) edgeColor = "#FFE500";
                  else if (isMST) edgeColor = "#00CC66";
                  else if (currentStep?.data.visitedNodes?.includes(e.u) && currentStep?.data.visitedNodes?.includes(e.v)) edgeColor = "#cccccc";

                  return (
                    <GraphEdge3D 
                      key={\`\${e.u}-\${e.v}-\${i}\`}
                      start={[uNode.x, uNode.y, uNode.z]}
                      end={[vNode.x, vNode.y, vNode.z]}
                      label={e.w !== 1 ? e.w.toString() : ""}
                      directed={data.directed}
                      color={edgeColor}
                    />
                  )
              })}
              
              {/* Render Nodes */}
              {data?.nodes.map(n => {
                let isHighlighted = false;
                let isVisited = false;
                let distanceLabel = "";

                if (currentStep) {
                  isHighlighted = currentStep.data.highlightNodes.includes(n.id);
                  isVisited = currentStep.data.visitedNodes?.includes(n.id) || false;
                  
                  const dist = currentStep.data.distances?.[n.id];
                  if (dist !== undefined) {
                     distanceLabel = dist === Infinity || dist === '∞' ? '∞' : dist.toString();
                  }
                }

                let color = isHighlighted ? "#FFE500" : (isVisited ? "#00CC66" : "#ffffff");

                return (
                  <GraphNode3D
                    key={n.id}
                    id={n.id}
                    position={[n.x, n.y, n.z]}
                    label={distanceLabel ? \`\${n.id}\\n(\${distanceLabel})\` : n.id}
                    color={color}
                  />
                )
              })}

              <OrbitControls enableRotate={false} enablePan enableZoom minDistance={4} maxDistance={35} />
            </Suspense>
          </Canvas>
        </div>`;

if (content.indexOf(target) === -1) {
  console.log("TARGET NOT FOUND");
} else {
  content = content.replace(target, replacement);
  fs.writeFileSync(file, content);
  console.log("SUCCESS");
}
