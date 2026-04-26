#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const scanner_1 = require("./scanner");
const generator_1 = require("./generator");
const validator_1 = require("./validator");
const path = __importStar(require("path"));
const program = new commander_1.Command();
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
    const scanner = new scanner_1.EnvScanner(options.config);
    const result = await scanner.scan(path.resolve(options.dir));
    const generator = new generator_1.EnvGenerator();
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
    const scanner = new scanner_1.EnvScanner(options.config);
    const result = await scanner.scan(path.resolve(options.dir));
    const validator = new validator_1.EnvValidator();
    const { missing, warnings } = validator.validate(result, options.env);
    if (missing.length > 0) {
        console.error('❌ Missing required environment variables:');
        missing.forEach(m => console.error(`   - ${m}`));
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
    const scanner = new scanner_1.EnvScanner(options.config);
    const result = await scanner.scan(path.resolve(options.dir));
    const generator = new generator_1.EnvGenerator();
    generator.generateMarkdown(result, options.output);
    console.log(`✅ Generated documentation at ${options.output}`);
});
program.parse();
//# sourceMappingURL=cli.js.map