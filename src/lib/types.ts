export type BlockId = string;

export type NoteBlock = {
  id: BlockId;
  type: 'note';
  content: string;
  /** Optional persisted size from auto-grow (px). */
  width?: number;
  height?: number;
};

export type ArrayBlock = {
  id: BlockId;
  type: 'array';
  values: string[];
};

export type MatrixBlock = {
  id: BlockId;
  type: 'matrix';
  rows: string[][];
};

/** Full-width horizontal guide across the board canvas. */
export type SpineBlock = {
  id: BlockId;
  type: 'spine';
};

/** Vertical stack (LIFO) — top of stack is values[0]. */
export type StackBlock = {
  id: BlockId;
  type: 'stack';
  values: string[];
};

/** Horizontal queue (FIFO) — front is values[0]. */
export type QueueBlock = {
  id: BlockId;
  type: 'queue';
  values: string[];
};

/** Singly-linked list chain of nodes. */
export type LinkedListBlock = {
  id: BlockId;
  type: 'linkedlist';
  values: string[];
};

/** Freeform code snippet block. */
export type CodeBlock = {
  id: BlockId;
  type: 'code';
  content: string;
  language?: string;
};

/** Binary tree stored in level-order; empty string = null node. */
export type TreeBlock = {
  id: BlockId;
  type: 'tree';
  values: string[];
};

export type Block =
  | NoteBlock
  | ArrayBlock
  | MatrixBlock
  | SpineBlock
  | StackBlock
  | QueueBlock
  | LinkedListBlock
  | CodeBlock
  | TreeBlock;
