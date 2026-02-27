// import { useState, useEffect } from 'react';
// import { useParams } from 'react-router-dom';
// import { Layout } from '../components/Layout';
// import { api } from '../lib/api';
// import { Plus, ChevronDown, ChevronRight } from 'lucide-react';

// export const BoardDetail = () => {
//   const { id } = useParams();
//   const [board, setBoard] = useState<any>(null);
//   const [epics, setEpics] = useState<any[]>([]);
//   const [selectedEpic, setSelectedEpic] = useState<number | null>(null);
//   const [sprints, setSprints] = useState<any[]>([]);
//   const [selectedSprint, setSelectedSprint] = useState<number | null>(null);
//   const [tasks, setTasks] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     loadBoard();
//     loadEpics();
//   }, [id]);

//   useEffect(() => {
//     if (selectedEpic) {
//       loadSprints(selectedEpic);
//     }
//   }, [selectedEpic]);

//   useEffect(() => {
//     if (selectedSprint) {
//       loadTasks(selectedSprint);
//     }
//   }, [selectedSprint]);

//   const loadBoard = async () => {
//     try {
//       const data = await api.boards.getById(Number(id));
//       setBoard(data.board);
//     } catch (error) {
//       console.error('Failed to load board:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const loadEpics = async () => {
//     try {
//       const data = await api.epics.getByBoard(Number(id));
//       setEpics(data.epics || []);
//       if (data.epics?.length > 0) {
//         setSelectedEpic(data.epics[0].id);
//       }
//     } catch (error) {
//       console.error('Failed to load epics:', error);
//     }
//   };

//   const loadSprints = async (epicId: number) => {
//     try {
//       const data = await api.sprints.getByEpic(epicId);
//       setSprints(data.sprints || []);
//       if (data.sprints?.length > 0) {
//         setSelectedSprint(data.sprints[0].id);
//       }
//     } catch (error) {
//       console.error('Failed to load sprints:', error);
//     }
//   };

//   const loadTasks = async (sprintId: number) => {
//     try {
//       const data = await api.tasks.getBySprint(sprintId);
//       setTasks(data.tasks || []);
//     } catch (error) {
//       console.error('Failed to load tasks:', error);
//     }
//   };

//   const currentSprint = sprints.find((s) => s.id === selectedSprint);
//   const statusColumns = currentSprint?.status || ['To Do', 'In Progress', 'Done'];

//   const getTasksByStatus = (status: string) => {
//     return tasks.filter((task) => task.status === status);
//   };

//   const getPriorityColor = (priority: string) => {
//     switch (priority) {
//       case 'High':
//         return 'bg-red-100 text-red-800';
//       case 'Medium':
//         return 'bg-yellow-100 text-yellow-800';
//       case 'Low':
//         return 'bg-green-100 text-green-800';
//       default:
//         return 'bg-gray-100 text-gray-800';
//     }
//   };

//   if (loading) {
//     return (
//       <Layout>
//         <div className="flex items-center justify-center h-64">
//           <div className="text-gray-500">Loading...</div>
//         </div>
//       </Layout>
//     );
//   }

//   return (
//     <Layout>
//       <div className="mb-6">
//         <h1 className="text-3xl font-bold text-gray-900">{board?.title}</h1>
//         {board?.description && <p className="text-gray-600 mt-1">{board.description}</p>}
//       </div>

//       <div className="mb-6 flex space-x-4">
//         <div className="flex-1">
//           <label className="block text-sm font-medium text-gray-700 mb-2">Epic</label>
//           <select
//             value={selectedEpic || ''}
//             onChange={(e) => setSelectedEpic(Number(e.target.value))}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//           >
//             {epics.map((epic) => (
//               <option key={epic.id} value={epic.id}>
//                 {epic.title}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div className="flex-1">
//           <label className="block text-sm font-medium text-gray-700 mb-2">Sprint</label>
//           <select
//             value={selectedSprint || ''}
//             onChange={(e) => setSelectedSprint(Number(e.target.value))}
//             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//           >
//             {sprints.map((sprint) => (
//               <option key={sprint.id} value={sprint.id}>
//                 {sprint.title}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {epics.length === 0 ? (
//         <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
//           <h3 className="text-lg font-medium text-gray-900 mb-2">No epics yet</h3>
//           <p className="text-gray-600">Create your first epic to start organizing work</p>
//         </div>
//       ) : !selectedSprint ? (
//         <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
//           <h3 className="text-lg font-medium text-gray-900 mb-2">No sprints yet</h3>
//           <p className="text-gray-600">Create a sprint to start adding tasks</p>
//         </div>
//       ) : (
//         <div className="flex space-x-4 overflow-x-auto pb-4">
//           {statusColumns.map((status) => (
//             <div key={status} className="flex-shrink-0 w-80">
//               <div className="bg-gray-100 rounded-lg p-4">
//                 <div className="flex items-center justify-between mb-4">
//                   <h3 className="font-semibold text-gray-900">
//                     {status} ({getTasksByStatus(status).length})
//                   </h3>
//                 </div>
//                 <div className="space-y-3">
//                   {getTasksByStatus(status).map((task) => (
//                     <div
//                       key={task.id}
//                       className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition cursor-pointer"
//                     >
//                       <h4 className="font-medium text-gray-900 mb-2">{task.title}</h4>
//                       {task.description && (
//                         <p className="text-sm text-gray-600 mb-3 line-clamp-2">
//                           {task.description}
//                         </p>
//                       )}
//                       <div className="flex items-center justify-between">
//                         <span
//                           className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}
//                         >
//                           {task.priority}
//                         </span>
//                         {task.storyPoints > 0 && (
//                           <span className="text-xs text-gray-500">{task.storyPoints} pts</span>
//                         )}
//                       </div>
//                       {task.assigneeName && (
//                         <div className="mt-2 flex items-center space-x-2">
//                           {task.assigneePicture && (
//                             <img
//                               src={task.assigneePicture}
//                               alt={task.assigneeName}
//                               className="w-6 h-6 rounded-full"
//                             />
//                           )}
//                           <span className="text-xs text-gray-600">{task.assigneeName}</span>
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </Layout>
//   );
// };

























































































import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { Plus, UserPlus } from 'lucide-react';

export const BoardDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState<any>(null);
  const [epics, setEpics] = useState<any[]>([]);
  const [selectedEpic, setSelectedEpic] = useState<number | null>(null);
  const [sprints, setSprints] = useState<any[]>([]);
  const [selectedSprint, setSelectedSprint] = useState<number | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [availableStatus, setAvailableStatus] = useState<string[]>(['To Do', 'In Progress', 'Done']);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showEpicModal, setShowEpicModal] = useState(false);
  const [showSprintModal, setShowSprintModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState<number | ''>('');
  const [taskStoryPoints, setTaskStoryPoints] = useState<number>(0);
  const [taskHours, setTaskHours] = useState<number>(0);
  const [taskPriority, setTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [taskStatus, setTaskStatus] = useState<string>('');
  const [draggingTaskId, setDraggingTaskId] = useState<number | null>(null);

  useEffect(() => {
    loadBoard();
    loadEpics();
    loadAllUsers();
  }, [id]);

  useEffect(() => {
    if (selectedEpic) loadSprints(selectedEpic);
  }, [selectedEpic]);

  useEffect(() => {
    if (selectedSprint) loadTasks(selectedSprint);
  }, [selectedSprint]);

  useEffect(() => {
    if (!showTaskModal) return;
    setTaskAssigneeId('');
    setTaskStoryPoints(0);
    setTaskHours(0);
    setTaskPriority('Medium');
    setTaskStatus(availableStatus[0] || 'To Do');
  }, [showTaskModal, availableStatus]);

  const loadBoard = async () => {
    try {
      const data = await api.boards.getById(Number(id));
      setBoard(data.board);
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  const loadAllUsers = async () => {
    try {
      const data = await api.users.getAll();
      setAllUsers(data.users || []);
    } catch (error) { console.error(error); }
  };

  const loadEpics = async () => {
    const data = await api.epics.getByBoard(Number(id));
    setEpics(data.epics || []);
    if (data.epics?.length > 0 && !selectedEpic) setSelectedEpic(data.epics[0].id);
  };

  const loadSprints = async (epicId: number) => {
    const data = await api.sprints.getByEpic(epicId);
    setSprints(data.sprints || []);
    if (data.sprints?.length > 0) setSelectedSprint(data.sprints[0].id);
    else setSelectedSprint(null);
  };

  const loadTasks = async (sprintId: number) => {
    const data = await api.tasks.getBySprint(sprintId);
    setTasks(data.tasks || []);
    if (Array.isArray(data.availableStatus) && data.availableStatus.length > 0) {
      setAvailableStatus(data.availableStatus);
    } else {
      setAvailableStatus(['To Do', 'In Progress', 'Done']);
    }
  };

  const handleMoveTask = async (taskId: number, newStatus: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic local update
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await api.tasks.update(taskId, { status: newStatus });
    } catch (error) {
      console.error('Failed to move task:', error);
      // reload from server on failure
      if (selectedSprint) loadTasks(Number(selectedSprint));
    }
  };

  const handleCreateEpic = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.epics.create(Number(id), { title: newTitle, description: newDesc });
    setNewTitle(''); setNewDesc(''); setShowEpicModal(false);
    loadEpics();
  };

  const handleCreateSprint = async (e: React.FormEvent) => {
    e.preventDefault();
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 14);
    await api.sprints.create(Number(selectedEpic), { 
      title: newTitle, description: newDesc, startTime: start.toISOString(), expiry: end.toISOString() 
    });
    setNewTitle(''); setNewDesc(''); setShowSprintModal(false);
    loadSprints(Number(selectedEpic));
  };

  const handleAddMember = async (userId: number) => {
    await api.boards.addUser(Number(id), userId);
    setShowMemberModal(false);
    loadBoard();
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.tasks.create(Number(selectedSprint), {
      title: newTitle,
      description: newDesc || undefined,
      assigneeId: taskAssigneeId === '' ? undefined : taskAssigneeId,
      storyPoints: taskStoryPoints || 0,
      hours: taskHours || 0,
      priority: taskPriority,
      status: taskStatus || undefined,
    });
    setNewTitle(''); setNewDesc(''); setShowTaskModal(false);
    loadTasks(Number(selectedSprint));
  };

  if (loading) return <Layout><div className="text-center py-10">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{board?.title}</h1>
          <div className="flex items-center space-x-2 mt-2">
            <div className="flex -space-x-2">
              {board?.allowedUsers?.map((u: any) => (
                <img key={u.id} src={u.picture} title={u.name} className="w-8 h-8 rounded-full border-2 border-white" />
              ))}
            </div>
            <button onClick={() => setShowMemberModal(true)} className="p-1 hover:bg-gray-200 rounded-full text-gray-600">
              <UserPlus className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="flex space-x-2">
          <button onClick={() => setShowEpicModal(true)} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center space-x-2">
            <Plus className="w-4 h-4" /> <span>New Epic</span>
          </button>
          {selectedEpic && (
            <button onClick={() => setShowSprintModal(true)} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 flex items-center space-x-2">
              <Plus className="w-4 h-4" /> <span>New Sprint</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Epic</label>
          <select value={selectedEpic || ''} onChange={(e) => setSelectedEpic(Number(e.target.value))} className="w-full border rounded-lg p-2">
            {epics.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Sprint</label>
          <select value={selectedSprint || ''} onChange={(e) => setSelectedSprint(Number(e.target.value))} className="w-full border rounded-lg p-2">
            {sprints.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        </div>
      </div>

      {selectedSprint ? (
        <div className="flex space-x-4 overflow-x-auto pb-4">
          {availableStatus.map((status, idx) => (
            <div
              key={status}
              className="w-80 flex-shrink-0 bg-gray-100 p-4 rounded-xl"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggingTaskId != null) {
                  void handleMoveTask(draggingTaskId, status);
                }
                setDraggingTaskId(null);
              }}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-700">
                  {status}{' '}
                  <span className="text-xs text-gray-500">
                    ({tasks.filter((t) => t.status === status).length})
                  </span>
                </h3>
                {idx === 0 && (
                  <button onClick={() => setShowTaskModal(true)} className="p-1 hover:bg-gray-200 rounded text-gray-500">
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="space-y-3">
                {tasks.filter(t => t.status === status).map(task => (
                  <button
                    key={task.id}
                    type="button"
                    draggable
                    onDragStart={() => setDraggingTaskId(task.id)}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="w-full text-left bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:border-blue-500 hover:shadow transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-medium text-gray-900">{task.title}</h4>
                      {task.priority && (
                        <span
                          className={`shrink-0 text-[11px] px-2 py-0.5 rounded-full ${
                            task.priority === 'High'
                              ? 'bg-red-100 text-red-800'
                              : task.priority === 'Low'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {task.priority}
                        </span>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {task.storyPoints > 0 && (
                          <span className="text-xs text-gray-500">{task.storyPoints} pts</span>
                        )}
                        {Number(task.hours) > 0 && (
                          <span className="text-xs text-gray-500">{Number(task.hours)}h</span>
                        )}
                      </div>
                      {task.assigneePicture && (
                        <img
                          src={task.assigneePicture}
                          title={task.assigneeName || ''}
                          className="w-7 h-7 rounded-full border border-white shadow-sm"
                        />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
          <p className="text-gray-400">No sprint selected. Create one to begin.</p>
        </div>
      )}

      {/* Generic Modal Component for Creation */}
      {(showEpicModal || showSprintModal || showTaskModal) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={showEpicModal ? handleCreateEpic : showSprintModal ? handleCreateSprint : handleCreateTask} className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">Create New {showEpicModal ? 'Epic' : showSprintModal ? 'Sprint' : 'Task'}</h2>
            <input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Title" className="w-full border rounded-lg p-2 mb-3" required />
            <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description" className="w-full border rounded-lg p-2 mb-4" />
            {showTaskModal && (
              <div className="space-y-3 mb-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Status</label>
                    <select
                      value={taskStatus}
                      onChange={(e) => setTaskStatus(e.target.value)}
                      className="w-full border rounded-lg p-2 text-sm"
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
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                      className="w-full border rounded-lg p-2 text-sm"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Story points</label>
                    <input
                      type="number"
                      min={0}
                      value={taskStoryPoints}
                      onChange={(e) => setTaskStoryPoints(Number(e.target.value))}
                      className="w-full border rounded-lg p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Hours</label>
                    <input
                      type="number"
                      min={0}
                      step="0.25"
                      value={taskHours}
                      onChange={(e) => setTaskHours(Number(e.target.value))}
                      className="w-full border rounded-lg p-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Assignee</label>
                  <select
                    value={taskAssigneeId}
                    onChange={(e) => setTaskAssigneeId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full border rounded-lg p-2 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {board?.allowedUsers?.map((u: any) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => {setShowEpicModal(false); setShowSprintModal(false); setShowTaskModal(false);}} className="px-4 py-2 text-gray-600">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Create</button>
            </div>
          </form>
        </div>
      )}

      {/* Member Selection Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">Add Member to Board</h2>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {allUsers.filter(u => !board?.allowedUsers?.some((au: any) => au.id === u.id)).map(user => (
                <button key={user.id} onClick={() => handleAddMember(user.id)} className="w-full flex items-center p-2 hover:bg-gray-50 rounded-lg text-left border">
                  <img src={user.picture} className="w-8 h-8 rounded-full mr-3" />
                  <div>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                </button>
              ))}
            </div>
            <button onClick={() => setShowMemberModal(false)} className="w-full mt-4 py-2 text-gray-500">Close</button>
          </div>
        </div>
      )}
    </Layout>
  );
};