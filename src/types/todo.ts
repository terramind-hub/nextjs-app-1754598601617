/**
 * Todo type definitions for the todo application
 * Defines the core data structures and related types
 */

/**
 * Core Todo interface representing a single todo item
 */
export interface Todo {
  /** Unique identifier for the todo item */
  id: string;
  /** The text content of the todo */
  text: string;
  /** Whether the todo is completed or not */
  completed: boolean;
  /** Timestamp when the todo was created */
  createdAt: Date;
  /** Optional timestamp when the todo was completed */
  completedAt?: Date;
  /** Optional priority level for the todo */
  priority?: TodoPriority;
  /** Optional category or tag for the todo */
  category?: string;
}

/**
 * Priority levels for todos
 */
export type TodoPriority = 'low' | 'medium' | 'high';

/**
 * Filter options for displaying todos
 */
export type TodoFilter = 'all' | 'active' | 'completed';

/**
 * Sort options for todo list
 */
export type TodoSort = 'created' | 'alphabetical' | 'priority' | 'completed';

/**
 * Todo statistics interface
 */
export interface TodoStats {
  /** Total number of todos */
  total: number;
  /** Number of completed todos */
  completed: number;
  /** Number of active (incomplete) todos */
  active: number;
  /** Completion percentage (0-100) */
  completionPercentage: number;
}

/**
 * Todo form data interface for creating/editing todos
 */
export interface TodoFormData {
  /** The text content of the todo */
  text: string;
  /** Optional priority level */
  priority?: TodoPriority;
  /** Optional category */
  category?: string;
}

/**
 * Todo validation result interface
 */
export interface TodoValidationResult {
  /** Whether the todo data is valid */
  isValid: boolean;
  /** Array of validation error messages */
  errors: string[];
}

/**
 * Todo action types for state management
 */
export type TodoAction =
  | { type: 'ADD_TODO'; payload: Todo }
  | { type: 'TOGGLE_TODO'; payload: string }
  | { type: 'DELETE_TODO'; payload: string }
  | { type: 'UPDATE_TODO'; payload: { id: string; updates: Partial<Todo> } }
  | { type: 'CLEAR_COMPLETED' }
  | { type: 'SET_TODOS'; payload: Todo[] }
  | { type: 'SET_FILTER'; payload: TodoFilter }
  | { type: 'SET_SORT'; payload: TodoSort };

/**
 * Todo state interface for state management
 */
export interface TodoState {
  /** Array of all todos */
  todos: Todo[];
  /** Current filter applied */
  filter: TodoFilter;
  /** Current sort order */
  sort: TodoSort;
  /** Whether data is being loaded */
  loading: boolean;
  /** Any error message */
  error: string | null;
}

/**
 * Todo hooks return type
 */
export interface UseTodosReturn {
  /** Array of todos (filtered and sorted) */
  todos: Todo[];
  /** Todo statistics */
  stats: TodoStats;
  /** Current filter */
  filter: TodoFilter;
  /** Current sort order */
  sort: TodoSort;
  /** Loading state */
  loading: boolean;
  /** Error state */
  error: string | null;
  /** Add a new todo */
  addTodo: (todoData: TodoFormData) => void;
  /** Toggle todo completion status */
  toggleTodo: (id: string) => void;
  /** Delete a todo */
  deleteTodo: (id: string) => void;
  /** Update a todo */
  updateTodo: (id: string, updates: Partial<Todo>) => void;
  /** Clear all completed todos */
  clearCompleted: () => void;
  /** Set filter */
  setFilter: (filter: TodoFilter) => void;
  /** Set sort order */
  setSort: (sort: TodoSort) => void;
}

/**
 * Local storage keys for persisting todo data
 */
export const TODO_STORAGE_KEYS = {
  TODOS: 'todos',
  FILTER: 'todoFilter',
  SORT: 'todoSort',
} as const;

/**
 * Default todo values
 */
export const TODO_DEFAULTS = {
  PRIORITY: 'medium' as TodoPriority,
  FILTER: 'all' as TodoFilter,
  SORT: 'created' as TodoSort,
} as const;

/**
 * Todo validation constraints
 */
export const TODO_CONSTRAINTS = {
  MIN_TEXT_LENGTH: 1,
  MAX_TEXT_LENGTH: 500,
  MAX_CATEGORY_LENGTH: 50,
} as const;