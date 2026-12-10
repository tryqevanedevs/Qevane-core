export type JSONValue = null | boolean | number | string | JSONValue[] | {[key:string]: JSONValue};
export function canonical(value: JSONValue): string;
export function digest(value: JSONValue): string;
export interface BlockObservation {number:number; timestamp:number; date:string; hash:string; stateRoot:string; receiptsRoot:string; transactionCount:number; gasUsed:number; gasLimit:number}
export function normalizeBlock(block: Record<string,unknown>): BlockObservation;
