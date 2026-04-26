import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import type { ScanResult } from './types';

export class EnvValidator {
  validate(scanResult: ScanResult, envPath: string = '.env'): { missing: Array<{ name: string; files: Array<{ path: string; line: number }> }>; warnings: string[] } {
    const missing: Array<{ name: string; files: Array<{ path: string; line: number }> }> = [];
    const warnings: string[] = [];
    
    let envVars: Record<string, string> = {};
    if (fs.existsSync(envPath)) {
      envVars = dotenv.parse(fs.readFileSync(envPath));
    }
    
    for (const [name, envVar] of scanResult.variables) {
      if (!envVar.optional && !envVars[name]) {
        missing.push({
          name,
          files: envVar.files.map(f => ({ path: f.path, line: f.line }))
        });
      } else if (envVar.optional && !envVars[name]) {
        const locations = envVar.files.map(f => `${f.path}:${f.line}`).join(', ');
        warnings.push(`${name} (optional, not set, used in: ${locations})`);
      }
    }
    
    return { missing, warnings };
  }
}