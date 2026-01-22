const { execSync } = require('child_process');

try {
    const lastCommitMsg = execSync('git log -1 --pretty=%B').toString().trim();
    console.log('Last commit message:', lastCommitMsg);

    let versionType = null;

    if (lastCommitMsg.startsWith('fix:')) {
        versionType = 'patch';
    } else if (lastCommitMsg.startsWith('feature:')) {
        versionType = 'minor';
    } else if (lastCommitMsg.startsWith('story:')) {
        versionType = 'major';
    }

    if (versionType) {
        console.log(`Detected '${versionType}' bump from commit message.`);
        // Using --force to ignore dirty state if any (though post-commit should be clean)
        // Actually, npm version needs to be run carefully.
        // We strictly use 'npm version' which triggers the 'version' script in package.json
        try {
            execSync(`npm version ${versionType} -m "chore: release %s"`, { stdio: 'inherit' });
        } catch (e) {
            console.error('Failed to bump version. Is the directory clean?');
        }
    } else {
        console.log('No version bump required.');
    }
} catch (error) {
    console.error('Error in post-commit bump:', error);
}
