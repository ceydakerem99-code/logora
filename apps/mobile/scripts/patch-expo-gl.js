const fs = require('fs');
const path = require('path');

const header = path.join(__dirname, '../node_modules/expo-gl/common/EXGLNativeContext.h');
if (!fs.existsSync(header)) process.exit(0);

const contents = fs.readFileSync(header, 'utf8');
const patched = contents.replace('std::set<const std::string>', 'std::set<std::string>');
if (contents !== patched) {
  fs.writeFileSync(header, patched);
  console.log('patched expo-gl for newer Xcode (EXGLNativeContext.h)');
}
