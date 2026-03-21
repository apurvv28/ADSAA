const fs = require('fs');
let content = fs.readFileSync('src/components/visualizer/GraphComponents3D.tsx', 'utf8');
content = content.replace(/\\`/g, '`').replace(/\\\${/g, '${');
fs.writeFileSync('src/components/visualizer/GraphComponents3D.tsx', content);
