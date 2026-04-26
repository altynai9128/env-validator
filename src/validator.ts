import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import type { ScanResult } from './types';

export class EnvValidator {
  validate(scanResult: ScanResult, envPath: string = '.env'): { missing: string[]; warnings: string[] } {
    const missing: string[] = [];
    const warnings: string[] = [];
    
    let envVars: Record<string, string> = {};
    if (fs.existsSync(envPath)) {
      envVars = dotenv.parse(fs.readFileSync(envPath));
    }
    
    for (const [name, envVar] of scanResult.variables) {
      if (!envVar.optional && !envVars[name]) {
        const locations = envVar.files.map(f => `${f}`).join(', ');
        missing.push(`${name} (required in: ${locations})`);
      } else if (envVar.optional && !envVars[name]) {
        warnings.push(`${name} (optional, not set, used in: ${envVar.files.join(', ')})`);
      }
    }
    
    return { missing, warnings };
  }
}