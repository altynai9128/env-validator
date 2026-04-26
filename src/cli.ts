#!/usr/bin/env node
import { Command } from 'commander';
import { EnvScanner } from './scanner';
import { EnvGenerator } from './generator';
import { EnvValidator } from './validator';
import path from 'path';

const program = new Command();

program
  .name('env-validator')
  .description('Validate and document environment variables')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan codebase and generate .env.example')
  .option('-d, --dir <path>', 'Root directory to scan', '.')
  .option('-c, --config <path>', 'Path to .envdoc.json config')
  .option('-o, --output <path>', 'Output path for .env.example', '.env.example')
  .action(async (options) => {
    const scanner = new EnvScanner(options.config);
    const result = await scanner.scan(path.resolve(options.dir));
    const generator = new EnvGenerator();
    generator.generateEnvExample(result, options.output);
    console.log(`✅ Generated ${options.output} with ${result.variables.size} variables from ${result.totalFiles} files`);
  });

program
  .command('validate')
  .description('Validate .env file against discovered variables')
  .option('-d, --dir <path>', 'Root directory to scan', '.')
  .option('-c, --config <path>', 'Path to .envdoc.json config')
  .option('-e, --env <path>', 'Path to .env file', '.env')
  .action(async (options) => {
    const scanner = new EnvScanner(options.config);
    const result = await scanner.scan(path.resolve(options.dir));
    const validator = new EnvValidator();
    const { missing, warnings } = validator.validate(result, options.env);
    
    if (missing.length > 0) {
      console.error('❌ Missing required environment variables:');
      missing.forEach(m => {
        const locations = m.files.map(f => `  - ${f.path}:${f.line}`).join('\n');
        console.error(`${m.name}:\n${locations}`);
      });
      process.exit(1);
    }
    
    if (warnings.length > 0) {
      console.warn('⚠️  Optional variables not set:');
      warnings.forEach(w => console.warn(`   - ${w}`));
    }
    
    console.log('✅ All required environment variables are set');
  });

program
  .command('docs')
  .description('Generate Markdown documentation')
  .option('-d, --dir <path>', 'Root directory to scan', '.')
  .option('-c, --config <path>', 'Path to .envdoc.json config')
  .option('-o, --output <path>', 'Output path for documentation', 'ENV.md')
  .action(async (options) => {
    const scanner = new EnvScanner(options.config);
    const result = await scanner.scan(path.resolve(options.dir));
    const generator = new EnvGenerator();
    generator.generateMarkdown(result, options.output);
    console.log(`✅ Generated documentation at ${options.output}`);
  });

program.parse();