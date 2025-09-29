const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getAuthHeaders() {
    const token = localStorage.getItem('supabase.auth.token');
    const headers = {
      'Content-Type': 'application/json'
    };

    if (token && token.trim()) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));

      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After') || '60';
        throw new Error(`Rate limit exceeded. Retry after ${retryAfter} seconds.`);
      }

      throw new Error(error.error || error.message || 'API request failed');
    }
    return response.json();
  }

  async retryRequest(requestFn, maxRetries = 3, baseDelay = 1000) {
    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;

        if (error.message.includes('Rate limit exceeded')) {
          throw error;
        }

        if (error.message.includes('Unauthorized') || error.message.includes('Forbidden')) {
          throw error;
        }

        if (attempt === maxRetries) {
          throw error;
        }

        const delay = baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  async requestOtp(email, phone) {
    const response = await fetch(`${this.baseURL}/api/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, phone })
    });
    return this.handleResponse(response);
  }

  async verifyOtp(email, phone, token) {
    const response = await fetch(`${this.baseURL}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, phone, token })
    });
    return this.handleResponse(response);
  }

  async getCurrentUser() {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/auth/me`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async updateUserStatus(isOnline) {
    const response = await fetch(`${this.baseURL}/api/auth/status`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ isOnline })
    });
    return this.handleResponse(response);
  }

  async createRoom(roomData) {
    const response = await fetch(`${this.baseURL}/api/rooms/create`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(roomData)
    });
    return this.handleResponse(response);
  }

  async joinRoom(roomId) {
    const response = await fetch(`${this.baseURL}/api/rooms/join?roomId=${encodeURIComponent(roomId)}`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getRoom(roomId) {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/rooms/${encodeURIComponent(roomId)}`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async leaveRoom(roomId) {
    const response = await fetch(`${this.baseURL}/api/rooms/${encodeURIComponent(roomId)}/leave`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async register(userData, otp) {
    const formData = new FormData();

    Object.keys(userData).forEach(key => {
      if (userData[key] !== null && userData[key] !== undefined) {
        formData.append(key, userData[key]);
      }
    });

    formData.append('otp', otp);

    const response = await fetch(`${this.baseURL}/api/auth/register`, {
      method: 'POST',
      body: formData
    });
    return this.handleResponse(response);
  }

  async sendMessage(roomId, message) {
    const response = await fetch(`${this.baseURL}/api/rooms/${encodeURIComponent(roomId)}/message`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        content: message.trim(),
        messageType: 'text'
      })
    });
    return this.handleResponse(response);
  }

  async getRoomMessages(roomId) {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/rooms/${encodeURIComponent(roomId)}/messages`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async healthCheck() {
    const response = await fetch(`${this.baseURL}/actuator/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return this.handleResponse(response);
  }

  // Admin methods
  async getAdminStats() {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/admin/stats`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async getAllUsers() {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/admin/users`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async getAllRooms() {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/admin/rooms`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async banUser(userId) {
    const response = await fetch(`${this.baseURL}/api/admin/users/${userId}/ban`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async unbanUser(userId) {
    const response = await fetch(`${this.baseURL}/api/admin/users/${userId}/unban`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async deleteUser(userId) {
    const response = await fetch(`${this.baseURL}/api/admin/users/${userId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async closeRoom(roomId) {
    const response = await fetch(`${this.baseURL}/api/admin/rooms/${roomId}/close`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async deleteRoom(roomId) {
    const response = await fetch(`${this.baseURL}/api/admin/rooms/${roomId}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
}

export default new ApiService();
