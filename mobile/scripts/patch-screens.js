const fs = require('fs');
const path = require('path');

const filePath = path.join(
  __dirname,
  '../node_modules/react-native-screens/src/fabric/FullWindowOverlayNativeComponent.ts'
);

if (!fs.existsSync(filePath)) {
  console.log('patch-screens: file not found, skipping');
  process.exit(0);
}

let content = fs.readFileSync(filePath, 'utf8');

// Fix: replace "undefined" prop types with "boolean" so codegen can parse them
const patched = content.replace(
  /(\w+)\?\s*:\s*undefined\s*;/g,
  '// $1 removed by patch-screens'
).replace(
  /(\w+)\s*:\s*undefined\s*;/g,
  '// $1 removed by patch-screens'
);

if (content !== patched) {
  fs.writeFileSync(filePath, patched, 'utf8');
  console.log('patch-screens: patched FullWindowOverlayNativeComponent.ts');
} else {
  console.log('patch-screens: nothing to patch');
}
