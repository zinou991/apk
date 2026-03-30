declare module "sql.js" {
  export interface QueryExecResult {
    columns: string[];
    values: any[][];
  }

  export interface Database {
    run(sql: string, params?: any[]): void;
    exec(sql: string): QueryExecResult[];
    export(): Uint8Array;
  }

  export default function initSqlJs(config?: any): Promise<{ Database: new (data?: Uint8Array) => Database }>;
}
