const fs = require('fs');

const msgPath = process.argv[2];
const msg = fs.readFileSync(msgPath, 'utf-8').trim();

const regex = /^(fix|feature|story):/;

if (!regex.test(msg)) {
    console.error('\x1b[31m%s\x1b[0m', 'ERROR: Commit message must start with "fix:", "feature:", or "story:".');
    console.error('Example: fix: resolve login issue');
    process.exit(1);
}
