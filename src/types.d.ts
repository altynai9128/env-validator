export interface EnvVar {
    name: string;
    files: string[];
    hasDefault: boolean;
    defaultValue?: string;
    typeHint?: string;
    optional?: boolean;
    description?: string;
}
export interface EnvDocConfig {
    optional?: Record<string, boolean>;
    descriptions?: Record<string, string>;
    types?: Record<string, string>;
}
export interface ScanResult {
    variables: Map<string, EnvVar>;
    totalFiles: number;
    scannedFiles: string[];
}
//# sourceMappingURL=types.d.ts.map