import { TextInput, Button, Stack, Group, Checkbox, Center, Loader, Alert } from '@mantine/core';
import { useState } from 'react';
import { notifications } from '@mantine/notifications';
import { useFetch } from '../../hooks/useFetch';
import type { Todo } from '../../types/todo';

export function Row() {
  const [inputValue, setInputValue] = useState('');

  const {
    items: todos,
    setItems: setTodos,
    loading,
    error,
  } = useFetch<Todo[]>({
    url: 'https://jsonplaceholder.typicode.com/todos?_limit=10',
    initialValue: [],
  });

  const handleAddTodo = async () => {
    if (!inputValue) return;

    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: inputValue,
          completed: false,
          userId: 1,
        }),
      });

      if (!res.ok) throw new Error('Не удалось создать задачку');

      const newTodo: Todo = await res.json();

      setTodos((prev) => [{ ...newTodo, localId: Date.now() }, ...prev]);
      setInputValue('');

      notifications.show({
        title: '✅ Успех',
        message: 'Задача добавлена',
        color: 'green',
        autoClose: 2000,
      });
    } catch (e) {
      notifications.show({
        title: '❌ Ошибка',
        message: 'Не удалось добавить задачу',
        color: 'red',
        autoClose: 3000,
      });
    }
  };

  const toggleCompleted = async (localId: number, apiId: number, currentCompleted: boolean) => {
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/todos/${apiId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentCompleted }),
      });

      if (!res.ok) throw new Error('Не удалось обновить');

      const updatedTodo: Todo = await res.json();

      setTodos((prev) =>
        prev.map((todo) =>
          todo.localId === localId ? { ...todo, completed: updatedTodo.completed } : todo,
        ),
      );

      notifications.show({
        title: updatedTodo.completed ? '✅ Выполнено' : '↩️ Отменено',
        message: updatedTodo.completed
          ? 'Задача отмечена как выполненная'
          : 'Задача возвращена в работу',
        color: updatedTodo.completed ? 'teal' : 'blue',
        autoClose: 1500,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const removeTodo = async (localId: number, apiId: number) => {
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/todos/${apiId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Не удалось удалить');

      setTodos((prev) => prev.filter((todo) => todo.localId !== localId));

      notifications.show({
        title: '🗑 Удалено',
        message: 'Задача удалена',
        color: 'gray',
        autoClose: 1500,
      });
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <Center>
        <Loader />
      </Center>
    );
  }

  if (error) {
    return (
      <Alert color="red" title="Ошибка">
        {error.message}
      </Alert>
    );
  }

  return (
    <Stack p="md" w={400} mx="auto">
      <TextInput
        value={inputValue}
        onChange={(event) => setInputValue(event.currentTarget.value)}
        placeholder="Add your task"
      />
      <Button onClick={handleAddTodo}>Add</Button>
      <div>
        {todos.map((todo) => (
          <Group key={todo.localId} gap="xs" mb="xs">
            <Checkbox
              checked={todo.completed}
              onChange={() => toggleCompleted(todo.localId, todo.id, todo.completed)}
              label={
                <span style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
                  {todo.title}
                </span>
              }
            />
            <Button
              size="compact-xs"
              variant="subtle"
              color="gray"
              onClick={() => removeTodo(todo.localId, todo.id)}
            >
              X
            </Button>
          </Group>
        ))}
      </div>
    </Stack>
  );
}
