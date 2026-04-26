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
exports.EnvScanner = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const glob_1 = require("glob");
const types_1 = require("./types");
class EnvScanner {
    config = {};
    constructor(configPath) {
        if (configPath && fs.existsSync(configPath)) {
            this.config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        }
    }
    async scan(rootDir) {
        const patterns = ['**/*.ts', '**/*.js', '**/*.tsx', '**/*.jsx', '**/*.py'];
        const ignore = ['**/node_modules/**', '**/dist/**', '**/build/**', '**/__pycache__/**'];
        const files = await (0, glob_1.glob)(patterns, { cwd: rootDir, ignore, absolute: true });
        const variables = new Map();
        for (const file of files) {
            const content = fs.readFileSync(file, 'utf-8');
            const relPath = path.relative(rootDir, file);
            // TypeScript/JavaScript: process.env.VAR, process.env['VAR'], import.meta.env.VAR
            const tsPatterns = [
                /process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g,
                /process\.env\['([A-Za-z_][A-Za-z0-9_]*)'\]/g,
                /process\.env\["([A-Za-z_][A-Za-z0-9_]*)"\]/g,
                /import\.meta\.env\.([A-Za-z_][A-Za-z0-9_]*)/g,
            ];
            // Python: os.environ.get('VAR'), os.environ['VAR']
            const pyPatterns = [
                /os\.environ\.get\(['"]([A-Za-z_][A-Za-z0-9_]*)['"]/g,
                /os\.environ\['([A-Za-z_][A-Za-z0-9_]*)'\]/g,
                /os\.environ\["([A-Za-z_][A-Za-z0-9_]*)"\]/g,
            ];
            const patterns = [...tsPatterns, ...pyPatterns];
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
                    }
                    else {
                        const existing = variables.get(varName);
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
exports.EnvScanner = EnvScanner;
//# sourceMappingURL=scanner.js.map