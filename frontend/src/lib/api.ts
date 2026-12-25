const API_URL = '/api';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'PARENT' | 'ADMIN';
  xp: number;
  level: number;
}

// Token helpers
export function setToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('sp_token', token);
  }
}

export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('sp_token');
  }
  return null;
}

export function removeToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_user');
  }
}

export function setUser(user: UserSession) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('sp_user', JSON.stringify(user));
  }
}

export function getUser(): UserSession | null {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem('sp_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
  }
  return null;
}

// Generic Fetch Wrapper
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as any),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Authentication API
export const authAPI = {
  register: async (data: any) => {
    const res = await fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setToken(res.token);
    setUser(res.user);
    return res;
  },
  login: async (data: any) => {
    const res = await fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setToken(res.token);
    setUser(res.user);
    return res;
  },
  logout: () => {
    removeToken();
  },
  forgotPassword: async (email: string) => {
    return fetchAPI('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },
  verifyOtp: async (email: string, otp: string) => {
    return fetchAPI('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  }
};

// Student API
export const studentAPI = {
  getProfile: async () => fetchAPI('/student/profile'),
  getSkills: async () => fetchAPI('/student/skills'),
  getCareers: async () => fetchAPI('/student/careers'),
  getRoadmap: async () => fetchAPI('/student/roadmap'),
  updateRoadmapNode: async (itemId: string, completed: boolean) => {
    return fetchAPI('/student/update-roadmap', {
      method: 'POST',
      body: JSON.stringify({ itemId, completed }),
    });
  },
  getAchievements: async () => fetchAPI('/student/achievements'),
  getAssessmentQuestions: async () => fetchAPI('/assessments/questions'),
  getLatestAssessment: async () => fetchAPI('/assessments/latest'),
  getAssessmentHistory: async () => fetchAPI('/assessments/history'),
  saveAssessmentDraft: async (data: any) => {
    return fetchAPI('/assessments/save', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  submitAssessment: async (data: any) => {
    return fetchAPI('/assessments/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  downloadReportUrl: (studentId?: string) => {
    const token = getToken();
    const query = studentId ? `?studentId=${studentId}&token=${token || ''}` : `?token=${token || ''}`;
    return `${API_URL}/ai/report/download${query}`;
  },
  downloadReportFile: async (studentId?: string, filename?: string) => {
    const token = getToken();
    const query = studentId ? `?studentId=${studentId}&token=${token || ''}` : `?token=${token || ''}`;
    const url = `${API_URL}/ai/report/download${query}`;
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`Report download failed (Status ${res.status})`);
    }

    const blob = await res.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename || 'SkillPath_Career_Report.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  }
};

// Teacher API
export const teacherAPI = {
  getStudents: async () => fetchAPI('/teacher/students'),
  getAnalytics: async () => fetchAPI('/teacher/analytics'),
  downloadStudentReportUrl: (studentId: string) => {
    const token = getToken();
    return `${API_URL}/teacher/report/${studentId}?token=${token || ''}`;
  },
  downloadStudentReportFile: async (studentId: string, studentName?: string) => {
    const token = getToken();
    const url = `${API_URL}/teacher/report/${studentId}?token=${token || ''}`;
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error(`Student report download failed (Status ${res.status})`);
    }

    const blob = await res.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = studentName ? `SkillPath_Report_${studentName.replace(/\s+/g, '_')}.pdf` : `SkillPath_Report_${studentId}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  }
};

// Parent API
export const parentAPI = {
  getChildProgress: async () => fetchAPI('/parent/child-progress'),
};

// Admin API
export const adminAPI = {
  getUsers: async () => fetchAPI('/admin/users'),
  updateUserRole: async (userId: string, role: string) => {
    return fetchAPI(`/admin/users/${userId}/role`, {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
  },
  getAnalytics: async () => fetchAPI('/admin/analytics'),
};

// AI Engine API
export const aiAPI = {
  sendMessage: async (message: string) => {
    return fetchAPI('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },
  analyzeSkillGap: async (careerName: string) => {
    return fetchAPI('/ai/skill-gap', {
      method: 'POST',
      body: JSON.stringify({ careerName }),
    });
  }
};
