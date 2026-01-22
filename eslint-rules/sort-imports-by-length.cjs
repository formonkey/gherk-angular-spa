// Carga el JS compilado y exporta la regla correctamente para CommonJS
const mod = require('./dist/sort-imports-by-length.js');
module.exports = mod && mod.default ? mod.default : mod;
