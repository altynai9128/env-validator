import { EnvScanner } from '../src/scanner';
import path from 'path';
import fs from 'fs';

describe('EnvScanner', () => {
  const fixturesDir = path.join(__dirname, 'fixtures');
  
  beforeAll(() => {
    // TypeScript fixture
    const tsFixtureDir = path.join(fixturesDir, 'typescript');
    if (!fs.existsSync(tsFixtureDir)) {
      fs.mkdirSync(tsFixtureDir, { recursive: true });
      fs.writeFileSync(path.join(tsFixtureDir, 'app.ts'), `
        const apiKey = process.env.API_KEY;
        const port = process.env.PORT || '3000';
        const nodeEnv = process.env['NODE_ENV'];
      `);
    }
    
    // Python fixture
    const pyFixtureDir = path.join(fixturesDir, 'python');
    if (!fs.existsSync(pyFixtureDir)) {
      fs.mkdirSync(pyFixtureDir, { recursive: true });
      fs.writeFileSync(path.join(pyFixtureDir, 'app.py'), `
import os
api_key = os.environ.get('API_KEY')
db_url = os.environ['DATABASE_URL']
      `);
    }
    
    // Monorepo fixture
    const monorepoDir = path.join(fixturesDir, 'monorepo');
    if (!fs.existsSync(monorepoDir)) {
      fs.mkdirSync(path.join(monorepoDir, 'packages/pkg1'), { recursive: true });
      fs.mkdirSync(path.join(monorepoDir, 'packages/pkg2'), { recursive: true });
      fs.writeFileSync(path.join(monorepoDir, 'packages/pkg1/index.ts'), 'process.env.SHARED_VAR;');
      fs.writeFileSync(path.join(monorepoDir, 'packages/pkg2/index.ts'), 'process.env.SHARED_VAR;');
    }
    
    // .envdoc.json config fixture
    const configPath = path.join(fixturesDir, '.envdoc.json');
    if (!fs.existsSync(configPath)) {
      fs.writeFileSync(configPath, JSON.stringify({
        optional: { 'OPTIONAL_VAR': true },
        descriptions: { 'API_KEY': 'The API key for the service' },
        types: { 'PORT': 'number' }
      }));
    }
  });
  
  test('scans TypeScript files for env vars', async () => {
    const scanner = new EnvScanner();
    const result = await scanner.scan(path.join(fixturesDir, 'typescript'));
    expect(result.variables.has('API_KEY')).toBe(true);
    expect(result.variables.has('PORT')).toBe(true);
    expect(result.variables.has('NODE_ENV')).toBe(true);
  });
  
  test('scans Python files for env vars', async () => {
    const scanner = new EnvScanner();
    const result = await scanner.scan(path.join(fixturesDir, 'python'));
    expect(result.variables.has('API_KEY')).toBe(true);
    expect(result.variables.has('DATABASE_URL')).toBe(true);
  });
  
  test('respects .envdoc.json config', async () => {
    const configPath = path.join(fixturesDir, '.envdoc.json');
    const scanner = new EnvScanner(configPath);
    const result = await scanner.scan(path.join(fixturesDir, 'typescript'));
    expect(result.variables.size).toBeGreaterThan(0);
  });
  
test('handles monorepo structure', async () => {
  const monorepoDir = path.join(fixturesDir, 'monorepo');
  
  const pkg1Dir = path.join(monorepoDir, 'packages/pkg1');
  const pkg2Dir = path.join(monorepoDir, 'packages/pkg2');
  if (!fs.existsSync(pkg1Dir)) fs.mkdirSync(pkg1Dir, { recursive: true });
  if (!fs.existsSync(pkg2Dir)) fs.mkdirSync(pkg2Dir, { recursive: true });
  fs.writeFileSync(path.join(pkg1Dir, 'index.ts'), 'process.env.SHARED_VAR;');
  fs.writeFileSync(path.join(pkg2Dir, 'index.ts'), 'process.env.SHARED_VAR;');
  
  const scanner = new EnvScanner();
  const result = await scanner.scan(monorepoDir);
  
  console.log('Monorepo dir:', monorepoDir);
  console.log('Variables found:', Array.from(result.variables.keys()));
  console.log('Files scanned:', result.scannedFiles);
  
  expect(result.variables.has('SHARED_VAR')).toBe(true);
  const files = result.variables.get('SHARED_VAR')?.files || [];
  expect(files.length).toBe(2);
});
});