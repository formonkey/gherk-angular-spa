const fs = require('fs');
const path = require('path');
const packageJson = require('../package.json');

const version = packageJson.version;
const versionContent = `export const APP_VERSION = '${version}';\n`;

const versionFilePath = path.join(__dirname, '../src/app/bootstrap/version.ts');

fs.writeFileSync(versionFilePath, versionContent);
console.log(`Version ${version} written to ${versionFilePath}`);
