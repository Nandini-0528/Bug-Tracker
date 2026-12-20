const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

/**
 * Custom error class preserving HTTP status and field-level validation details.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = null, errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      'Unable to reach the BugTrack backend server. Make sure Node/Express is running on port 5000.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        code: payload?.code || null,
        errors: payload?.errors || null,
      }
    );
  }

  return payload;
}

export const bugApi = {
  /**
   * Checks API server and MongoDB connection health.
   * Note: /api/health returns 503 JSON when MongoDB is disconnected, so we parse it directly.
   */
  async getHealth() {
    try {
      const response = await fetch(`${API_BASE}/health`);
      const data = await response.json().catch(() => null);
      if (!data) {
        return {
          reachable: false,
          status: 'unreachable',
          database: { state: 'unknown', isConnected: false },
        };
      }
      return {
        reachable: true,
        ...data,
      };
    } catch {
      return {
        reachable: false,
        status: 'offline',
        database: { state: 'unreachable', isConnected: false },
      };
    }
  },

  /**
   * Fetches all bugs matching optional search/filter/sort params.
   */
  async getBugs(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    const res = await request(`/bugs${qs ? `?${qs}` : ''}`);
    return res.data || [];
  },

  /**
   * Fetches aggregated dashboard statistics from MongoDB.
   */
  async getStats() {
    const res = await request('/bugs/stats');
    return res.data;
  },

  /**
   * Creates a new bug report.
   */
  async createBug(bugData) {
    const res = await request('/bugs', {
      method: 'POST',
      body: JSON.stringify(bugData),
    });
    return res;
  },

  /**
   * Updates an existing bug report.
   */
  async updateBug(id, bugData) {
    const res = await request(`/bugs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(bugData),
    });
    return res;
  },

  /**
   * Quickly changes only a bug's status.
   */
  async updateStatus(id, status) {
    const res = await request(`/bugs/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res;
  },

  /**
   * Permanently deletes a bug report.
   */
  async deleteBug(id) {
    const res = await request(`/bugs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res;
  },
};
