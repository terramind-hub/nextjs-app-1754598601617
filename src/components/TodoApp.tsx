'use client';

import { useState } from 'react';
import { Plus, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { TodoItem } from './TodoItem';
import { useTodos } from '@/hooks/useTodos';

export function TodoApp() {
  const { todos, addTodo, toggleTodo, deleteTodo } = useTodos();
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) {
      setError('Please enter a todo item');
      return;
    }

    if (inputValue.trim().length > 100) {
      setError('Todo item must be less than 100 characters');
      return;
    }

    addTodo(inputValue.trim());
    setInputValue('');
    setError('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    if (error) setError('');
  };

  const completedCount = todos.filter(todo => todo.completed).length;
  const totalCount = todos.length;

  return (
    <div className="todo-container">
      <div className="todo-header">
        <h1 className="todo-title">Todo App</h1>
        <p className="todo-subtitle">
          Stay organized and get things done
        </p>
        
        {totalCount > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {completedCount} of {totalCount} completed
            </span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="todo-form">
        <div className="flex gap-2">
          <div className="flex-1">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              placeholder="What needs to be done?"
              className={`todo-input ${error ? 'border-red-500 focus:border-red-500' : ''}`}
              maxLength={100}
            />
            {error && (
              <p className="text-red-500 text-sm mt-1">{error}</p>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
            disabled={!inputValue.trim()}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Todo
          </button>
        </div>
      </form>

      <div className="todo-list">
        {todos.length === 0 ? (
          <div className="text-center py-12">
            <Circle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              No todos yet
            </h3>
            <p className="text-sm text-muted-foreground">
              Add your first todo item above to get started
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
              />
            ))}
          </div>
        )}
      </div>

      {todos.length > 0 && (
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Total: {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
            <span className="text-muted-foreground">
              Remaining: {totalCount - completedCount}
            </span>
          </div>
          
          {totalCount > 0 && (
            <div className="mt-2">
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${(completedCount / totalCount) * 100}%`
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}