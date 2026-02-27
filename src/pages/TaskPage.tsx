import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, CheckSquare, Clock, MessageSquare, Send, Trash2 } from 'lucide-react';

type Assignee = { id: number; name: string; email: string; picture?: string };

export const TaskPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const taskId = Number(id);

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

  const [assignees, setAssignees] = useState<Assignee[]>([]);
  const assigneeOptions = useMemo(() => assignees.filter((a) => !!a?.id), [assignees]);

  const [breadcrumb, setBreadcrumb] = useState<{
    board?: { id: number; title: string };
    epic?: { id: number; title: string };
    sprint?: { id: number; title: string };
  }>({});

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  const loadData = async () => {
    if (!taskId) return;
    setLoading(true);
    setError(null);
    try {
      const taskRes = await api.tasks.getById(taskId);
      const t = taskRes?.task;
      setTask(t);

      const statuses =
        Array.isArray(taskRes?.availableStatus) && taskRes.availableStatus.length > 0
          ? taskRes.availableStatus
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

      const usersRes = await api.users.getAll();
      setAssignees(usersRes?.users || []);

      // Build hierarchy breadcrumb: sprint -> epic -> board
      if (t?.sprintId) {
        const sprintRes = await api.sprints.getById(t.sprintId);
        const sprint = sprintRes?.sprint;
        if (sprint?.epicId) {
          const epicRes = await api.epics.getById(sprint.epicId);
          const epic = epicRes?.epic;
          if (epic?.boardId) {
            const boardRes = await api.boards.getById(epic.boardId);
            const board = boardRes?.board;
            setBreadcrumb({
              board: board && { id: board.id, title: board.title },
              epic: epic && { id: epic.id, title: epic.title },
              sprint: sprint && { id: sprint.id, title: sprint.title },
            });
          } else {
            setBreadcrumb((prev) => ({
              ...prev,
              epic: epic && { id: epic.id, title: epic.title },
              sprint: sprint && { id: sprint.id, title: sprint.title },
            }));
          }
        }
      }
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
      // Go back to board if we know it
      if (breadcrumb.board) {
        navigate(`/boards/${breadcrumb.board.id}`);
      } else {
        navigate(-1);
      }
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
    } catch (e) {
      setWorklogError(e instanceof Error ? e.message : 'Failed to delete work log');
    }
  };

  const canView = !!user;

  if (!canView) {
    return null;
  }

  return (
    <Layout>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div className="text-xs text-gray-500">
              {breadcrumb.board && (
                <>
                  <Link to={`/boards/${breadcrumb.board.id}`} className="hover:underline">
                    {breadcrumb.board.title}
                  </Link>
                  {breadcrumb.epic && (
                    <>
                      {' '}
                      / <span>{breadcrumb.epic.title}</span>
                    </>
                  )}
                  {breadcrumb.sprint && (
                    <>
                      {' '}
                      / <span>{breadcrumb.sprint.title}</span>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={deleteTask}
            className="px-3 py-2 text-sm border rounded-lg hover:bg-gray-50 text-red-600 border-red-200"
          >
            <span className="inline-flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Delete task
            </span>
          </button>
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-slate-50 to-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-1">
                    Task
                  </p>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-2xl font-bold text-gray-900 bg-transparent border-none p-0 outline-none"
                    placeholder={loading ? 'Loading…' : 'Task title'}
                  />
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="border rounded-lg px-3 py-1.5 text-xs font-medium bg-white"
                  >
                    {availableStatus.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                    className="border rounded-lg px-3 py-1.5 text-xs bg-white"
                  >
                    <option value="Low">Low priority</option>
                    <option value="Medium">Medium priority</option>
                    <option value="High">High priority</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Assignee
                  </label>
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
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Story points
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={storyPoints}
                    onChange={(e) => setStoryPoints(Number(e.target.value))}
                    className="w-full border rounded-lg p-2 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                    Estimate (hours)
                  </label>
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

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full border rounded-lg p-3 text-sm bg-white"
                  placeholder="Describe the work to be done, acceptance criteria, links, etc."
                />
              </div>

              <div className="mt-4 flex justify-between items-center">
                <span className="text-xs text-gray-500">
                  Task ID: {taskId} {breadcrumb.sprint && `• Sprint: ${breadcrumb.sprint.title}`}
                </span>
                <button
                  type="button"
                  onClick={saveTask}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  Save changes
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="font-semibold flex items-center mb-4 text-gray-900">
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
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-lg border"
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          st.status === 'Done' ? 'line-through text-gray-400' : 'text-gray-900'
                        }`}
                      >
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
                                  subtasks: prev.subtasks.map((s: any) =>
                                    s.id === st.id ? { ...s, hours: v } : s,
                                  ),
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
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="font-semibold flex items-center mb-4 text-gray-900">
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
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={workDate}
                      onChange={(e) => setWorkDate(e.target.value)}
                      className="w-full border rounded-lg p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
                      Hours
                    </label>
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
    </Layout>
  );
}

