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
exports.EnvValidator = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const dotenv = __importStar(require("dotenv"));
const types_1 = require("./types");
class EnvValidator {
    validate(scanResult, envPath = '.env') {
        const missing = [];
        const warnings = [];
        let envVars = {};
        if (fs.existsSync(envPath)) {
            envVars = dotenv.parse(fs.readFileSync(envPath));
        }
        for (const [name, envVar] of scanResult.variables) {
            if (!envVar.optional && !envVars[name]) {
                const locations = envVar.files.map(f => `${f}`).join(', ');
                missing.push(`${name} (required in: ${locations})`);
            }
            else if (envVar.optional && !envVars[name]) {
                warnings.push(`${name} (optional, not set, used in: ${envVar.files.join(', ')})`);
            }
        }
        return { missing, warnings };
    }
}
exports.EnvValidator = EnvValidator;
//# sourceMappingURL=validator.js.map