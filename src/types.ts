export interface EnvVarFile {
  path: string;
  line: number;
  lineContent: string;
}

export interface EnvVar {
  name: string;
  files: EnvVarFile[];  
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