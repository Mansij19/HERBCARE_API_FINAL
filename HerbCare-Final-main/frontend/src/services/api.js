const API_BASE = ''; // Same origin

const getHeaders = (isFormData = false) => {
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};
export const api = {
  // Weather Endpoints
  getWeatherForecast: async (city) => {
    const res = await fetch(`${API_BASE}/api/weather/forecast?city=${encodeURIComponent(city)}`, {
      headers: getHeaders()
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Weather fetch failed');
    }
    return res.json();
  },

  // Disease Detection Endpoints
  classifyPlant: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/api/plant/classify?include_explanation=true`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Classification failed');
    }
    return res.json();
  },

  // Advisory Endpoints
  generateAdvisory: async (city, file = null) => {
    const formData = new FormData();
    formData.append('city', city);
    if (file) formData.append('file', file);
    const res = await fetch(`${API_BASE}/api/advisory/generate`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Advisory generation failed');
    }
    return res.json();
  },

  getDynamicAdvisory: async (plantName, city) => {
    const formData = new FormData();
    formData.append('plant_name', plantName);
    formData.append('city', city);
    const res = await fetch(`${API_BASE}/api/advisory/dynamic`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Dynamic advisory generation failed');
    }
    return res.json();
  },

  getSuitability: async (city, topN = 3) => {
    const res = await fetch(`${API_BASE}/api/advisory/suitability?city=${encodeURIComponent(city)}&top_n=${topN}`, {
      headers: getHeaders()
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Suitability fetch failed');
    }
    return res.json();
  },

  // Chatbot Endpoints
  chat: async (message, history = []) => {
    const res = await fetch(`${API_BASE}/api/chatbot/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message, history })
    });
    if (!res.ok) {
      throw new Error('Chatbot connection failed');
    }
    return res.json();
  },

  // Auth Endpoints
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Login failed');
    }
    return res.json();
  },

  register: async (fullName, email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: fullName, email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Registration failed');
    }
    return res.json();
  },

  verifyOtp: async (email, otp) => {
    const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'OTP verification failed');
    }
    return res.json();
  },

  resendOtp: async (email) => {
    const res = await fetch(`${API_BASE}/api/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to resend OTP');
    }
    return res.json();
  },

  getCurrentUser: async () => {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: getHeaders()
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Failed to fetch user');
    }
    return res.json();
  },

  // Analytics Endpoints
  getAnalyticsSummary: async () => {
    const res = await fetch(`${API_BASE}/api/analytics/predictions/summary`, {
      headers: getHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Analytics fetch failed');
    }
    return res.json();
  },

  getPredictionHistory: async (limit = 20) => {
    const res = await fetch(`${API_BASE}/api/plant/history?limit=${limit}`, {
      headers: getHeaders()
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'History fetch failed');
    }
    return res.json();
  }
};

