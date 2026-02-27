import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { CheckSquare, Clock, MessageSquare, Send, Trash2 } from 'lucide-react';

type Assignee = { id: number; name: string; email: string; picture?: string };

export const TaskDetailModal = ({
  taskId,
  onClose,
  onUpdated,
  assignees = [],
}: {
  taskId: number;
  onClose: () => void;
  onUpdated?: () => void;
  assignees?: Assignee[];
}) => {
  const { user, isAdmin } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [task, setTask] = useState<any>(null);
  const [availableStatus, setAvailableStatus] = useState<string[]>(['To Do', 'In Progress', 'Done']);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [storyPoints, setStoryPoints] = useState(0);
  const [hours, setHours] = useState(0);
  const [assigneeId, setAssigneeId] = useState<number | ''>('');

  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');

  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [subtaskHours, setSubtaskHours] = useState<number>(0);
  const [subtaskAssigneeId, setSubtaskAssigneeId] = useState<number | ''>('');

  const [worklogSubtask, setWorklogSubtask] = useState<any | null>(null);
  const [worklogsData, setWorklogsData] = useState<any | null>(null);
  const [workDate, setWorkDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [hoursWorked, setHoursWorked] = useState<number>(0.5);
  const [worklogError, setWorklogError] = useState<string | null>(null);

  const assigneeOptions = useMemo(() => assignees.filter((a) => !!a?.id), [assignees]);

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const taskData = await api.tasks.getById(taskId);
      const t = taskData?.task;
      setTask(t);

      const statuses = Array.isArray(taskData?.availableStatus) && taskData.availableStatus.length > 0
        ? taskData.availableStatus
        : ['To Do', 'In Progress', 'Done'];
      setAvailableStatus(statuses);

      setTitle(t?.title || '');
      setDescription(t?.description || '');
      setStatus(t?.status || statuses[0] || 'To Do');
      setPriority((t?.priority || 'Medium') as 'Low' | 'Medium' | 'High');
      setStoryPoints(Number(t?.storyPoints || 0));
      setHours(Number(t?.hours || 0));
      setAssigneeId(t?.assigneeId ?? '');

      const commentData = await api.comments.getByTask(taskId);
      setComments(commentData?.comments || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  const saveTask = async () => {
    setError(null);
    try {
      await api.tasks.update(taskId, {
        title,
        description: description.trim() ? description.trim() : null,
        status,
        priority,
        storyPoints: Number.isFinite(storyPoints) ? storyPoints : 0,
        hours: Number.isFinite(hours) ? hours : 0,
        assigneeId: assigneeId === '' ? null : assigneeId,
      });
      await loadData();
      onUpdated?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save task');
    }
  };

  const deleteTask = async () => {
    const ok = window.confirm('Delete this task? This cannot be undone.');
    if (!ok) return;
    setError(null);
    try {
      await api.tasks.delete(taskId);
      onUpdated?.();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete task');
    }
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskTitle.trim()) return;
    setError(null);
    try {
      await api.subtasks.create(taskId, {
        title: subtaskTitle.trim(),
        hours: subtaskHours || 0,
        assigneeId: subtaskAssigneeId === '' ? undefined : subtaskAssigneeId,
      });
      setSubtaskTitle('');
      setSubtaskHours(0);
      setSubtaskAssigneeId('');
      await loadData();
      onUpdated?.();
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : 'Failed to add subtask');
    }
  };

  const updateSubtask = async (subtaskId: number, patch: { status?: 'Active' | 'Done'; hours?: number }) => {
    setError(null);
    try {
      const current = task?.subtasks?.find((s: any) => s.id === subtaskId);
      if (!current) throw new Error('Subtask not found');
      await api.subtasks.update(subtaskId, {
        title: current.title,
        description: current.description ?? null,
        status: patch.status ?? current?.status ?? 'Active',
        hours: patch.hours ?? current?.hours ?? 0,
      });
      await loadData();
      onUpdated?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update subtask');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setError(null);
    try {
      await api.comments.create({ taskId, content: newComment.trim() });
      setNewComment('');
      const commentData = await api.comments.getByTask(taskId);
      setComments(commentData?.comments || []);
      onUpdated?.();
    } catch (e2) {
      setError(e2 instanceof Error ? e2.message : 'Failed to add comment');
    }
  };

  const deleteComment = async (commentId: number) => {
    setError(null);
    try {
      await api.comments.delete(commentId);
      const commentData = await api.comments.getByTask(taskId);
      setComments(commentData?.comments || []);
      onUpdated?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete comment');
    }
  };

  const openWorklogs = async (subtask: any) => {
    setWorklogSubtask(subtask);
    setWorklogError(null);
    setWorklogsData(null);
    try {
      const data = await api.worklogs.getBySubtask(subtask.id);
      setWorklogsData(data);
    } catch (e) {
      setWorklogError(e instanceof Error ? e.message : 'Failed to load work logs');
    }
  };

  const addWorklog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worklogSubtask) return;
    setWorklogError(null);
    try {
      await api.worklogs.create(worklogSubtask.id, { workDate, hoursWorked });
      const data = await api.worklogs.getBySubtask(worklogSubtask.id);
      setWorklogsData(data);
      onUpdated?.();
    } catch (e2) {
      setWorklogError(e2 instanceof Error ? e2.message : 'Failed to add work log');
    }
  };

  const deleteWorklog = async (worklogId: number) => {
    if (!worklogSubtask) return;
    setWorklogError(null);
    try {
      await api.worklogs.delete(worklogId);
      const data = await api.worklogs.getBySubtask(worklogSubtask.id);
      setWorklogsData(data);
      onUpdated?.();
    } catch (e) {
      setWorklogError(e instanceof Error ? e.message : 'Failed to delete work log');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl max-h-[92vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold truncate">{loading ? 'Loading…' : title || task?.title}</h2>
            {error && <div className="mt-2 text-sm text-red-600">{error}</div>}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={deleteTask}
              className="px-3 py-2 text-sm border rounded-lg hover:bg-gray-50 text-red-600 border-red-200"
            >
              <span className="inline-flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                Delete
              </span>
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl px-2">
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-slate-50 to-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Title</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full border rounded-lg p-2 text-sm bg-white"
                    placeholder="Task title"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full border rounded-lg p-2 text-sm bg-white"
                  >
                    {availableStatus.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                    className="w-full border rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Assignee</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full border rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="">Unassigned</option>
                    {assigneeOptions.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Story points</label>
                  <input
                    type="number"
                    min={0}
                    value={storyPoints}
                    onChange={(e) => setStoryPoints(Number(e.target.value))}
                    className="w-full border rounded-lg p-2 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Hours</label>
                  <input
                    type="number"
                    min={0}
                    step="0.25"
                    value={hours}
                    onChange={(e) => setHours(Number(e.target.value))}
                    className="w-full border rounded-lg p-2 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full border rounded-lg p-2 text-sm bg-white"
                  placeholder="Optional description"
                />
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={saveTask}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  Save changes
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <h3 className="font-bold flex items-center mb-4">
                <CheckSquare className="w-4 h-4 mr-2" /> Subtasks
              </h3>

              <form onSubmit={handleAddSubtask} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                <input
                  value={subtaskTitle}
                  onChange={(e) => setSubtaskTitle(e.target.value)}
                  placeholder="Subtask title…"
                  className="md:col-span-2 w-full border rounded-lg p-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  value={subtaskHours}
                  onChange={(e) => setSubtaskHours(Number(e.target.value))}
                  placeholder="Hours"
                  className="w-full border rounded-lg p-2 text-sm"
                />
                <select
                  value={subtaskAssigneeId}
                  onChange={(e) => setSubtaskAssigneeId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full border rounded-lg p-2 text-sm"
                >
                  <option value="">Auto-assign (me)</option>
                  {assigneeOptions.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <div className="md:col-span-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-black"
                  >
                    Add subtask
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {task?.subtasks?.map((st: any) => (
                  <div key={st.id} className="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg border">
                    <div className="min-w-0">
                      <div className={`text-sm font-medium ${st.status === 'Done' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {st.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                        <span className="truncate">
                          {st.assigneeName ? `Assignee: ${st.assigneeName}` : 'Unassigned'}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-2">
                          Est
                          <input
                            type="number"
                            min={0}
                            step="0.25"
                            value={Number(st.hours ?? 0)}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              setTask((prev: any) => {
                                if (!prev?.subtasks) return prev;
                                return {
                                  ...prev,
                                  subtasks: prev.subtasks.map((s: any) => (s.id === st.id ? { ...s, hours: v } : s)),
                                };
                              });
                            }}
                            onBlur={(e) => void updateSubtask(st.id, { hours: Number(e.target.value) })}
                            className="w-20 border rounded-md px-2 py-1 bg-white"
                          />
                          h
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={st.status}
                        onChange={(e) => void updateSubtask(st.id, { status: e.target.value as 'Active' | 'Done' })}
                        className="border rounded-lg p-2 text-sm bg-white"
                      >
                        <option value="Active">Active</option>
                        <option value="Done">Done</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void openWorklogs(st)}
                        className="px-3 py-2 border rounded-lg text-sm hover:bg-white"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Clock className="w-4 h-4" /> Logs
                        </span>
                      </button>
                    </div>
                  </div>
                ))}

                {(!task?.subtasks || task.subtasks.length === 0) && (
                  <div className="text-sm text-gray-500">No subtasks yet.</div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <h3 className="font-bold flex items-center mb-4">
                <MessageSquare className="w-4 h-4 mr-2" /> Comments
              </h3>

              <div className="space-y-3 mb-4 max-h-80 overflow-y-auto pr-1">
                {comments.map((c: any) => {
                  const canDelete = (user && c.userId === user.id) || isAdmin;
                  return (
                    <div key={c.id} className="flex items-start gap-2">
                      {c.userPicture ? (
                        <img src={c.userPicture} className="w-7 h-7 rounded-full" />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-gray-200" />
                      )}
                      <div className="flex-1 bg-gray-100 p-3 rounded-lg text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-xs text-gray-700">{c.userName || 'User'}</div>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => void deleteComment(c.id)}
                              className="text-gray-400 hover:text-red-600"
                              title="Delete comment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-gray-900 whitespace-pre-wrap">{c.content}</p>
                      </div>
                    </div>
                  );
                })}
                {comments.length === 0 && <div className="text-sm text-gray-500">No comments yet.</div>}
              </div>

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment…"
                  className="flex-1 border rounded-full px-3 py-2 text-sm"
                />
                <button type="submit" className="p-2 bg-blue-600 text-white rounded-full">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>

        {worklogSubtask && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70] p-4">
            <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-200 shadow-2xl">
              <div className="p-5 border-b flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-lg font-bold truncate">Work logs</div>
                  <div className="text-sm text-gray-600 truncate">{worklogSubtask.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWorklogSubtask(null);
                    setWorklogsData(null);
                    setWorklogError(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 text-xl px-2"
                >
                  ✕
                </button>
              </div>

              <div className="p-5 space-y-4">
                {worklogError && <div className="text-sm text-red-600">{worklogError}</div>}
                {worklogsData && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gray-50 border rounded-xl p-3">
                      <div className="text-xs font-semibold text-gray-500 uppercase">Estimate</div>
                      <div className="text-xl font-bold">{worklogsData.subtaskHours ?? 0}h</div>
                    </div>
                    <div className="bg-gray-50 border rounded-xl p-3">
                      <div className="text-xs font-semibold text-gray-500 uppercase">Logged</div>
                      <div className="text-xl font-bold">{worklogsData.totalLoggedHours ?? 0}h</div>
                    </div>
                    <div className="bg-gray-50 border rounded-xl p-3">
                      <div className="text-xs font-semibold text-gray-500 uppercase">Remaining</div>
                      <div className="text-xl font-bold">{worklogsData.remainingHours ?? 0}h</div>
                    </div>
                  </div>
                )}

                <form onSubmit={addWorklog} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Date</label>
                    <input
                      type="date"
                      value={workDate}
                      onChange={(e) => setWorkDate(e.target.value)}
                      className="w-full border rounded-lg p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Hours</label>
                    <input
                      type="number"
                      min={0.25}
                      step="0.25"
                      value={hoursWorked}
                      onChange={(e) => setHoursWorked(Number(e.target.value))}
                      className="w-full border rounded-lg p-2 text-sm"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                    >
                      Add log
                    </button>
                  </div>
                </form>

                <div className="max-h-72 overflow-y-auto border rounded-xl">
                  <div className="divide-y">
                    {(worklogsData?.worklogs || []).map((wl: any) => {
                      const canDelete = (user && wl.userId === user.id) || isAdmin;
                      return (
                        <div key={wl.id} className="p-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-medium">
                              {new Date(wl.workDate).toLocaleDateString()} • {wl.hoursWorked}h
                            </div>
                            <div className="text-xs text-gray-500">{wl.userName || wl.userEmail || ''}</div>
                          </div>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => void deleteWorklog(wl.id)}
                              className="text-gray-400 hover:text-red-600"
                              title="Delete work log"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    {(worklogsData?.worklogs || []).length === 0 && (
                      <div className="p-4 text-sm text-gray-500">No work logs yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};