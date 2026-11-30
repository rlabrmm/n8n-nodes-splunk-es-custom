'use strict';

// Copy static assets that TypeScript does not emit into the build output.
const { cpSync, existsSync, mkdirSync, readdirSync, statSync } = require('node:fs');
const { join, relative, dirname } = require('node:path');

const root = join(__dirname, '..');

function copyAssets(source, target) {
	if (!existsSync(source)) return;

	mkdirSync(target, { recursive: true });

	for (const entry of readdirSync(source)) {
		const sourcePath = join(source, entry);
		const targetPath = join(target, entry);

		if (statSync(sourcePath).isDirectory()) {
			copyAssets(sourcePath, targetPath);
		} else if (entry.endsWith('.svg')) {
			mkdirSync(dirname(targetPath), { recursive: true });
			cpSync(sourcePath, targetPath);
			console.log(`copied ${relative(root, sourcePath)}`);
		}
	}
}

copyAssets(join(root, 'nodes'), join(root, 'dist', 'nodes'));
