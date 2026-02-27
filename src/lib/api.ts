// const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// const getAuthHeaders = () => {
//   const token = localStorage.getItem('token');
//   return {
//     'Content-Type': 'application/json',
//     ...(token && { Authorization: `Bearer ${token}` }),
//   };
// };

// const handleResponse = async (response: Response) => {
//   const data = await response.json();
//   if (!response.ok) {
//     throw new Error(data.error || 'Request failed');
//   }
//   return data;
// };

// export const api = {
//   auth: {
//     googleAuth: (code: string) =>
//       fetch(`${API_URL}/api/auth/google`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ code }),
//       }).then(handleResponse),
//     getMe: () =>
//       fetch(`${API_URL}/api/auth/me`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     logout: () =>
//       fetch(`${API_URL}/api/auth/logout`, {
//         method: 'POST',
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//   },
//   boards: {
//     getAll: () =>
//       fetch(`${API_URL}/api/boards`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     getById: (id: number) =>
//       fetch(`${API_URL}/api/boards/${id}`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     create: (data: { title: string; description?: string }) =>
//       fetch(`${API_URL}/api/boards`, {
//         method: 'POST',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     update: (id: number, data: { title: string; description?: string }) =>
//       fetch(`${API_URL}/api/boards/${id}`, {
//         method: 'PUT',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     delete: (id: number) =>
//       fetch(`${API_URL}/api/boards/${id}`, {
//         method: 'DELETE',
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//   },
//   epics: {
//     getByBoard: (boardId: number) =>
//       fetch(`${API_URL}/api/boards/${boardId}/epics`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     create: (boardId: number, data: { title: string; description?: string }) =>
//       fetch(`${API_URL}/api/boards/${boardId}/epics`, {
//         method: 'POST',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     update: (id: number, data: { title: string; description?: string }) =>
//       fetch(`${API_URL}/api/epics/${id}`, {
//         method: 'PUT',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     delete: (id: number) =>
//       fetch(`${API_URL}/api/epics/${id}`, {
//         method: 'DELETE',
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//   },
//   sprints: {
//     getByEpic: (epicId: number) =>
//       fetch(`${API_URL}/api/epics/${epicId}/sprints`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     getById: (id: number) =>
//       fetch(`${API_URL}/api/sprints/${id}`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     create: (epicId: number, data: any) =>
//       fetch(`${API_URL}/api/epics/${epicId}/sprints`, {
//         method: 'POST',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     update: (id: number, data: any) =>
//       fetch(`${API_URL}/api/sprints/${id}`, {
//         method: 'PUT',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     delete: (id: number) =>
//       fetch(`${API_URL}/api/sprints/${id}`, {
//         method: 'DELETE',
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//   },
//   tasks: {
//     getBySprint: (sprintId: number) =>
//       fetch(`${API_URL}/api/sprints/${sprintId}/tasks`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     getById: (id: number) =>
//       fetch(`${API_URL}/api/tasks/${id}`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     create: (sprintId: number, data: any) =>
//       fetch(`${API_URL}/api/sprints/${sprintId}/tasks`, {
//         method: 'POST',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     update: (id: number, data: any) =>
//       fetch(`${API_URL}/api/tasks/${id}`, {
//         method: 'PUT',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     delete: (id: number) =>
//       fetch(`${API_URL}/api/tasks/${id}`, {
//         method: 'DELETE',
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//   },
//   subtasks: {
//     getByTask: (taskId: number) =>
//       fetch(`${API_URL}/api/tasks/${taskId}/subtasks`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     create: (taskId: number, data: any) =>
//       fetch(`${API_URL}/api/tasks/${taskId}/subtasks`, {
//         method: 'POST',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     update: (id: number, data: any) =>
//       fetch(`${API_URL}/api/subtasks/${id}`, {
//         method: 'PUT',
//         headers: getAuthHeaders(),
//         body: JSON.stringify(data),
//       }).then(handleResponse),
//     delete: (id: number) =>
//       fetch(`${API_URL}/api/subtasks/${id}`, {
//         method: 'DELETE',
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//   },
//   timesheet: {
//     getMine: (params?: { startDate?: string; endDate?: string; boardId?: number }) => {
//       const query = new URLSearchParams(params as any).toString();
//       return fetch(`${API_URL}/api/timesheet${query ? `?${query}` : ''}`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse);
//     },
//   },
//   users: {
//     getAll: () =>
//       fetch(`${API_URL}/api/users`, {
//         headers: getAuthHeaders(),
//       }).then(handleResponse),
//     updateRole: (id: number, role: string) =>
//       fetch(`${API_URL}/api/users/${id}/role`, {
//         method: 'PUT',
//         headers: getAuthHeaders(),
//         body: JSON.stringify({ role }),
//       }).then(handleResponse),
//   },
// };
















const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response: Response) => {
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message =
      (data && (data.error || data.message)) ||
      `Request failed (${response.status} ${response.statusText})`;
    throw new Error(message);
  }

  return data;
};

export const api = {
  auth: {
    googleAuth: (code: string) =>
      fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      }).then(handleResponse),
    getMe: () =>
      fetch(`${API_URL}/api/auth/me`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    logout: () =>
      fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(),
      }).then(handleResponse),
  },

  users: {
    getAll: () =>
      fetch(`${API_URL}/api/users`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    getById: (id: number) =>
      fetch(`${API_URL}/api/users/${id}`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    updateRole: (id: number, role: 'user' | 'admin') =>
      fetch(`${API_URL}/api/users/${id}/role`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role }),
      }).then(handleResponse),
  },

  boards: {
    getAll: () =>
      fetch(`${API_URL}/api/boards`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    getById: (id: number) =>
      fetch(`${API_URL}/api/boards/${id}`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    create: (data: { title: string; description?: string }) =>
      fetch(`${API_URL}/api/boards`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: number, data: { title: string; description?: string }) =>
      fetch(`${API_URL}/api/boards/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: number) =>
      fetch(`${API_URL}/api/boards/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }).then(handleResponse),
    addUser: (boardId: number, userId: number) =>
      fetch(`${API_URL}/api/boards/${boardId}/users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ userId }),
      }).then(handleResponse),
  },

  epics: {
    getByBoard: (boardId: number) =>
      fetch(`${API_URL}/api/boards/${boardId}/epics`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    getById: (id: number) =>
      fetch(`${API_URL}/api/epics/${id}`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    create: (boardId: number, data: { title: string; description?: string }) =>
      fetch(`${API_URL}/api/boards/${boardId}/epics`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: number, data: { title: string; description?: string }) =>
      fetch(`${API_URL}/api/epics/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: number) =>
      fetch(`${API_URL}/api/epics/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }).then(handleResponse),
  },

  sprints: {
    getByEpic: (epicId: number) =>
      fetch(`${API_URL}/api/epics/${epicId}/sprints`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    getById: (id: number) =>
      fetch(`${API_URL}/api/sprints/${id}`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    create: (epicId: number, data: unknown) =>
      fetch(`${API_URL}/api/epics/${epicId}/sprints`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: number, data: unknown) =>
      fetch(`${API_URL}/api/sprints/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: number) =>
      fetch(`${API_URL}/api/sprints/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }).then(handleResponse),
  },

  tasks: {
    getBySprint: (sprintId: number) =>
      fetch(`${API_URL}/api/sprints/${sprintId}/tasks`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    getById: (id: number) =>
      fetch(`${API_URL}/api/tasks/${id}`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    create: (sprintId: number, data: unknown) =>
      fetch(`${API_URL}/api/sprints/${sprintId}/tasks`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: number, data: unknown) =>
      fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: number) =>
      fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }).then(handleResponse),
  },

  subtasks: {
    getByTask: (taskId: number) =>
      fetch(`${API_URL}/api/tasks/${taskId}/subtasks`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    create: (taskId: number, data: unknown) =>
      fetch(`${API_URL}/api/tasks/${taskId}/subtasks`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: number, data: unknown) =>
      fetch(`${API_URL}/api/subtasks/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: number) =>
      fetch(`${API_URL}/api/subtasks/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }).then(handleResponse),
  },

  comments: {
    getByTask: (taskId: number) =>
      fetch(`${API_URL}/api/tasks/${taskId}/comments`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    getBySubtask: (subtaskId: number) =>
      fetch(`${API_URL}/api/subtasks/${subtaskId}/comments`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    create: (data: { taskId?: number; subtaskId?: number; content: string; fileName?: string; filePath?: string }) =>
      fetch(`${API_URL}/api/comments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: number) =>
      fetch(`${API_URL}/api/comments/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }).then(handleResponse),
  },

  worklogs: {
    getBySubtask: (subtaskId: number) =>
      fetch(`${API_URL}/api/subtasks/${subtaskId}/worklogs`, {
        headers: getAuthHeaders(),
      }).then(handleResponse),
    create: (subtaskId: number, data: { workDate: string; hoursWorked: number }) =>
      fetch(`${API_URL}/api/subtasks/${subtaskId}/worklogs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      }).then(handleResponse),
    createBulk: (subtaskId: number, workLogs: Array<{ workDate: string; hoursWorked: number }>) =>
      fetch(`${API_URL}/api/subtasks/${subtaskId}/worklogs/bulk`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ workLogs }),
      }).then(handleResponse),
    delete: (worklogId: number) =>
      fetch(`${API_URL}/api/worklogs/${worklogId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      }).then(handleResponse),
  },

  timesheet: {
    getMine: (params?: { startDate?: string; endDate?: string; boardId?: number }) => {
      const query = params ? new URLSearchParams(params as any).toString() : '';
      return fetch(`${API_URL}/api/timesheet${query ? `?${query}` : ''}`, {
        headers: getAuthHeaders(),
      }).then(handleResponse);
    },
    getByUser: (userId: number, params?: { startDate?: string; endDate?: string }) => {
      const query = params ? new URLSearchParams(params as any).toString() : '';
      return fetch(`${API_URL}/api/timesheet/user/${userId}${query ? `?${query}` : ''}`, {
        headers: getAuthHeaders(),
      }).then(handleResponse);
    },
  },
};