'use client';

import { useState, useEffect, useCallback } from 'react';
import { Todo, TodoFilter, TodoSort, UseTodosReturn, TODO_STORAGE_KEYS, TODO_DEFAULTS } from '@/types/todo';
import { generateId, validateTodoText, sanitizeInput, storage } from '@/lib/utils';

/**
 * Custom hook for managing todos with local storage persistence
 * Provides CRUD operations, filtering, sorting, and statistics
 */
export function useTodos(): UseTodosReturn {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<TodoFilter>(TODO_DEFAULTS.filter);
  const [sort, setSort] = useState<TodoSort>(TODO_DEFAULTS.sort);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load todos from localStorage on mount
  useEffect(() => {
    try {
      setIsLoading(true);
      const savedTodos = storage.get(TODO_STORAGE_KEYS.todos);
      const savedFilter = storage.get(TODO_STORAGE_KEYS.filter);
      const savedSort = storage.get(TODO_STORAGE_KEYS.sort);

      if (savedTodos) {
        setTodos(savedTodos);
      }
      if (savedFilter) {
        setFilter(savedFilter);
      }
      if (savedSort) {
        setSort(savedSort);
      }
    } catch (err) {
      setError('Failed to load todos from storage');
      console.error('Error loading todos:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    if (!isLoading) {
      try {
        storage.set(TODO_STORAGE_KEYS.todos, todos);
        setError(null);
      } catch (err) {
        setError('Failed to save todos to storage');
        console.error('Error saving todos:', err);
      }
    }
  }, [todos, isLoading]);

  // Save filter and sort preferences
  useEffect(() => {
    if (!isLoading) {
      storage.set(TODO_STORAGE_KEYS.filter, filter);
    }
  }, [filter, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.set(TODO_STORAGE_KEYS.sort, sort);
    }
  }, [sort, isLoading]);

  /**
   * Add a new todo
   */
  const addTodo = useCallback((text: string) => {
    try {
      const sanitizedText = sanitizeInput(text);
      const validation = validateTodoText(sanitizedText);
      
      if (!validation.isValid) {
        setError(validation.error || 'Invalid todo text');
        return false;
      }

      const newTodo: Todo = {
        id: generateId(),
        text: sanitizedText,
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        priority: 'medium'
      };

      setTodos(prev => [newTodo, ...prev]);
      setError(null);
      return true;
    } catch (err) {
      setError('Failed to add todo');
      console.error('Error adding todo:', err);
      return false;
    }
  }, []);

  /**
   * Toggle todo completion status
   */
  const toggleTodo = useCallback((id: string) => {
    try {
      setTodos(prev => prev.map(todo => 
        todo.id === id 
          ? { 
              ...todo, 
              completed: !todo.completed,
              updatedAt: new Date()
            }
          : todo
      ));
      setError(null);
    } catch (err) {
      setError('Failed to toggle todo');
      console.error('Error toggling todo:', err);
    }
  }, []);

  /**
   * Delete a todo
   */
  const deleteTodo = useCallback((id: string) => {
    try {
      setTodos(prev => prev.filter(todo => todo.id !== id));
      setError(null);
    } catch (err) {
      setError('Failed to delete todo');
      console.error('Error deleting todo:', err);
    }
  }, []);

  /**
   * Update todo text
   */
  const updateTodo = useCallback((id: string, text: string) => {
    try {
      const sanitizedText = sanitizeInput(text);
      const validation = validateTodoText(sanitizedText);
      
      if (!validation.isValid) {
        setError(validation.error || 'Invalid todo text');
        return false;
      }

      setTodos(prev => prev.map(todo => 
        todo.id === id 
          ? { 
              ...todo, 
              text: sanitizedText,
              updatedAt: new Date()
            }
          : todo
      ));
      setError(null);
      return true;
    } catch (err) {
      setError('Failed to update todo');
      console.error('Error updating todo:', err);
      return false;
    }
  }, []);

  /**
   * Clear all completed todos
   */
  const clearCompleted = useCallback(() => {
    try {
      setTodos(prev => prev.filter(todo => !todo.completed));
      setError(null);
    } catch (err) {
      setError('Failed to clear completed todos');
      console.error('Error clearing completed todos:', err);
    }
  }, []);

  /**
   * Clear all todos
   */
  const clearAll = useCallback(() => {
    try {
      setTodos([]);
      setError(null);
    } catch (err) {
      setError('Failed to clear all todos');
      console.error('Error clearing all todos:', err);
    }
  }, []);

  /**
   * Filter todos based on current filter
   */
  const getFilteredTodos = useCallback(() => {
    let filtered = [...todos];

    switch (filter) {
      case 'active':
        filtered = filtered.filter(todo => !todo.completed);
        break;
      case 'completed':
        filtered = filtered.filter(todo => todo.completed);
        break;
      case 'all':
      default:
        // No filtering needed
        break;
    }

    // Apply sorting
    switch (sort) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.text.localeCompare(b.text));
        break;
      case 'priority':
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        filtered.sort((a, b) => {
          const aPriority = priorityOrder[a.priority || 'medium'];
          const bPriority = priorityOrder[b.priority || 'medium'];
          return bPriority - aPriority;
        });
        break;
      default:
        // No sorting needed
        break;
    }

    return filtered;
  }, [todos, filter, sort]);

  /**
   * Get todo statistics
   */
  const getStats = useCallback(() => {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const active = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      active,
      completionRate
    };
  }, [todos]);

  // Memoized filtered todos
  const filteredTodos = getFilteredTodos();
  const stats = getStats();

  return {
    // State
    todos: filteredTodos,
    allTodos: todos,
    filter,
    sort,
    isLoading,
    error,
    stats,

    // Actions
    addTodo,
    toggleTodo,
    deleteTodo,
    updateTodo,
    clearCompleted,
    clearAll,
    setFilter,
    setSort,

    // Utilities
    getFilteredTodos,
    getStats
  };
}