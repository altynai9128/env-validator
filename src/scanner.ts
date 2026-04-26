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
      const lines = content.split('\n');
      
      const patterns = [
        { regex: /process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g, type: 'ts' },
        { regex: /process\.env\['([A-Za-z_][A-Za-z0-9_]*)'\]/g, type: 'ts' },
        { regex: /process\.env\["([A-Za-z_][A-Za-z0-9_]*)"\]/g, type: 'ts' },
        { regex: /import\.meta\.env\.([A-Za-z_][A-Za-z0-9_]*)/g, type: 'ts' },
        { regex: /os\.environ\.get\(['"]([A-Za-z_][A-Za-z0-9_]*)['"]/g, type: 'py' },
        { regex: /os\.environ\['([A-Za-z_][A-Za-z0-9_]*)'\]/g, type: 'py' },
        { regex: /os\.environ\["([A-Za-z_][A-Za-z0-9_]*)"\]/g, type: 'py' },
      ];
      
      for (const { regex } of patterns) {
        let match;
        while ((match = regex.exec(content)) !== null) {
          const varName = match[1];
          const lineNumber = content.substring(0, match.index).split('\n').length;
          const lineContent = lines[lineNumber - 1];
          
          let defaultValue: string | undefined = undefined;
          let typeHint: string | undefined = this.config.types?.[varName];
          
          const defaultMatch = lineContent.match(new RegExp(`${varName}\\s*\\|\\|\\s*['"]([^'"]*)['"]`));
          if (defaultMatch) {
            defaultValue = defaultMatch[1];
            if (!typeHint) typeHint = 'string';
          }
          
          const parseMatch = lineContent.match(/parseInt\(process\.env\.${varName}/);
          if (parseMatch && !typeHint) typeHint = 'number';
          
          if (!variables.has(varName)) {
            const optional = this.config.optional?.[varName] || false;
            const description = this.config.descriptions?.[varName];
            variables.set(varName, {
              name: varName,
              files: [{ path: relPath, line: lineNumber, lineContent }],
              hasDefault: !!defaultValue,
              defaultValue,
              typeHint: typeHint || 'string',
              optional,
              description,
            });
          } else {
            const existing = variables.get(varName)!;
            if (!existing.files.some(f => f.path === relPath && f.line === lineNumber)) {
              existing.files.push({ path: relPath, line: lineNumber, lineContent });
            }
            if (!existing.defaultValue && defaultValue) {
              existing.defaultValue = defaultValue;
              existing.hasDefault = true;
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