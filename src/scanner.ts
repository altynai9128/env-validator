import fs from 'fs';
import path from 'path';
import { glob } from 'glob';
import type { EnvVar, ScanResult, EnvDocConfig } from './types';

export class EnvScanner {
  private config: EnvDocConfig = {};

  constructor(configPath?: string) {
    if (configPath && fs.existsSync(configPath)) {
      this.config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    }
  }

  async scan(rootDir: string): Promise<ScanResult> {
    const patterns = ['**/*.ts', '**/*.js', '**/*.tsx', '**/*.jsx', '**/*.py'];
    const ignore = ['**/node_modules/**', '**/dist/**', '**/build/**', '**/__pycache__/**', '**/coverage/**'];
    
    const files = await glob(patterns, { cwd: rootDir, ignore, absolute: true });
    const variables = new Map<string, EnvVar>();

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      const relPath = path.relative(rootDir, file);
      
      // Более точные регулярки для TypeScript/JavaScript
      const patterns = [
        /process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g,
        /process\.env\['([A-Za-z_][A-Za-z0-9_]*)'\]/g,
        /process\.env\["([A-Za-z_][A-Za-z0-9_]*)"\]/g,
        /import\.meta\.env\.([A-Za-z_][A-Za-z0-9_]*)/g,
        /import\.meta\.env\['([A-Za-z_][A-Za-z0-9_]*)'\]/g,
        /import\.meta\.env\["([A-Za-z_][A-Za-z0-9_]*)"\]/g,
        // Python
        /os\.environ\.get\(['"]([A-Za-z_][A-Za-z0-9_]*)['"]/g,
        /os\.environ\['([A-Za-z_][A-Za-z0-9_]*)'\]/g,
        /os\.environ\["([A-Za-z_][A-Za-z0-9_]*)"\]/g,
        /environ\.get\(['"]([A-Za-z_][A-Za-z0-9_]*)['"]/g,
      ];
      
      for (const regex of patterns) {
        let match;
        while ((match = regex.exec(content)) !== null) {
          const varName = match[1];
          if (!variables.has(varName)) {
            const optional = this.config.optional?.[varName] || false;
            const description = this.config.descriptions?.[varName];
            const typeHint = this.config.types?.[varName];
            variables.set(varName, {
              name: varName,
              files: [relPath],
              hasDefault: false,
              optional,
              description,
              typeHint,
            });
          } else {
            const existing = variables.get(varName)!;
            if (!existing.files.includes(relPath)) {
              existing.files.push(relPath);
            }
          }
        }
      }
    }
    
    return {
      variables,
      totalFiles: files.length,
      scannedFiles: files,
    };
  }
}