const fs = require('fs');
['src/components/visualizer/graphHelpers.ts', 'src/components/visualizer/GraphVisualizer.tsx', 'src/components/visualizer/GraphSetupForms.tsx'].forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/\\`/g, '`').replace(/\\\${/g, '${');
  fs.writeFileSync(f, content);
});
