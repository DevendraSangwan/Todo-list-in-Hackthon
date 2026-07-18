import { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem('todos');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse todos from localStorage', e);
    }
    return [];
  });

  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const editInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingId]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const newTodo = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };
    setTodos(prev => [newTodo, ...prev]);
    setInputValue('');
  };

  const toggleTodo = (id) => {
    setTodos(prev =>
      prev.map(todo => todo.id === id ? { ...todo, completed: !todo.completed } : todo)
    );
  };

  const deleteTodo = (id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
  };

  const saveEdit = (id) => {
    if (!editValue.trim()) {
      deleteTodo(id);
    } else {
      setTodos(prev =>
        prev.map(todo => todo.id === id ? { ...todo, text: editValue.trim() } : todo)
      );
    }
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'Active') return !todo.completed;
    if (filter === 'Completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter(t => !t.completed).length;

  return (
    <div className="app-container">
      <div className="todo-card">
        <header className="header">
          <h1 className="title">My Tasks</h1>
          <p className="subtitle">
            {activeCount === 0
              ? "All done! You're amazing ✨"
              : `You have ${activeCount} task${activeCount === 1 ? '' : 's'} left today 💖`}
          </p>
        </header>

        <form className="input-section" onSubmit={handleAdd}>
          <input
            type="text"
            className="add-input"
            placeholder="What's on your mind?..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button type="submit" className="btn btn-add" disabled={!inputValue.trim()}>
            Add
          </button>
        </form>

        {todos.length > 0 && (
          <div className="filters">
            {['All', 'Active', 'Completed'].map(f => (
              <button
                key={f}
                className={`btn filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        )}

        <ul className="todo-list">
          {todos.length === 0 ? (
            <div className="empty-state">
              Your list is empty.<br />Time to dream up something new!
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="empty-state">
              No tasks here.<br />Try a different filter!
            </div>
          ) : (
            filteredTodos.map(todo => (
              <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <div
                  className={`checkbox-container ${todo.completed ? 'checked' : ''}`}
                  onClick={() => toggleTodo(todo.id)}
                  role="checkbox"
                  aria-checked={todo.completed}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleTodo(todo.id);
                    }
                  }}
                />

                {editingId === todo.id ? (
                  <div className="edit-form">
                    <input
                      ref={editInputRef}
                      type="text"
                      className="edit-input"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(todo.id);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                    />
                    <button className="btn btn-save" onClick={() => saveEdit(todo.id)}>Save</button>
                    <button className="btn btn-cancel" onClick={cancelEdit}>X</button>
                  </div>
                ) : (
                  <>
                    <span
                      className={`todo-text ${todo.completed ? 'completed' : ''}`}
                      onClick={() => !todo.completed && startEdit(todo)}
                    >
                      {todo.text}
                    </span>
                    <div className="todo-actions">
                      <button className="btn btn-icon btn-edit" onClick={() => startEdit(todo)} title="Edit">✎</button>
                      <button className="btn btn-icon btn-delete" onClick={() => deleteTodo(todo.id)} title="Delete">×</button>
                    </div>
                  </>
                )}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

export default App;