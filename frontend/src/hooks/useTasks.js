import { useState, useCallback } from 'react';
import { taskService } from '../services/task.service';
import toast from 'react-hot-toast';

export const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchTasks = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await taskService.getAll(params);
      setTasks(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await taskService.getStats();
      setStats(data.data.stats);
    } catch {
      // non-critical
    }
  }, []);

  const createTask = useCallback(async (taskData) => {
    const { data } = await taskService.create(taskData);
    toast.success('Task created');
    return data.data.task;
  }, []);

  const updateTask = useCallback(async (id, taskData) => {
    const { data } = await taskService.update(id, taskData);
    toast.success('Task updated');
    return data.data.task;
  }, []);

  const deleteTask = useCallback(async (id) => {
    await taskService.delete(id);
    toast.success('Task deleted');
  }, []);

  return { tasks, pagination, stats, loading, fetchTasks, fetchStats, createTask, updateTask, deleteTask };
};