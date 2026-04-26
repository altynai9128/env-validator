import { ScanResult } from './types';
export declare class EnvScanner {
    private config;
    constructor(configPath?: string);
    scan(rootDir: string): Promise<ScanResult>;
}
//# sourceMappingURL=scanner.d.ts.map