import React from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { atom, useAtom } from 'jotai';

const queryClient = new QueryClient();

const fetchTodos = async () => {
  const res = await fetch('https://dummyjson.com/todos');
  return res.json();
};

const columnsAtom = atom([
  { id: 'todo', title: 'To Do', todoIds: [] },
  { id: 'inprogress', title: 'In Progress', todoIds: [] },
  { id: 'done', title: 'Done', todoIds: [] },
]);

function KanbanBoard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });
  const [columns, setColumns] = useAtom(columnsAtom);

  React.useEffect(() => {
    if (data && columns[0].todoIds.length === 0) {
      const todoIds = data.todos.map((todo) => todo.id);
      setColumns([
        { ...columns[0], todoIds },
        columns[1],
        columns[2],
      ]);
    }
  }, [data, setColumns, columns]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading todos</div>;

  const getTodoById = (id) => data.todos.find((todo) => todo.id === id);

  const moveTodo = (todoId, fromColIdx, toColIdx) => {
    const newColumns = columns.map((col, idx) => {
      if (idx === fromColIdx) {
        return { ...col, todoIds: col.todoIds.filter((id) => id !== todoId) };
      }
      if (idx === toColIdx) {
        return { ...col, todoIds: [...col.todoIds, todoId] };
      }
      return col;
    });
    setColumns(newColumns);
  };

  return (
    <div style={{ display: 'flex', gap: '24px', padding: '24px' }}>
      {columns.map((col, colIdx) => (
        <div key={col.id} style={{ minWidth: '300px', background: '#f4f4f4', borderRadius: '8px', padding: '16px' }}>
          <h2>{col.title}</h2>
          {col.todoIds.map((todoId) => {
            const todo = getTodoById(todoId);
            return (
              <div key={todo.id} style={{ background: '#fff', margin: '8px 0', padding: '12px', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
                <div>{todo.todo}</div>
                <div style={{ fontSize: '12px', color: '#888' }}>User: {todo.userId}</div>
                <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                  {columns.map((_, targetIdx) =>
                    targetIdx !== colIdx ? (
                      <button key={targetIdx} onClick={() => moveTodo(todo.id, colIdx, targetIdx)}>
                        Move to {columns[targetIdx].title}
                      </button>
                    ) : null
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <KanbanBoard />
    </QueryClientProvider>
  );
}

export default App;
