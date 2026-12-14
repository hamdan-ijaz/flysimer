import { api } from './client.js'

export const CountriesApi = {
  list: () => api.get('/countries'),
  get: (code) => api.get(`/countries/${code}`),
  packages: (code, params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return api.get(`/countries/${code}/packages${qs ? `?${qs}` : ''}`)
  },
}

export const RegionsApi = {
  list: () => api.get('/regions'),
  packages: (slug) => api.get(`/regions/${slug}/packages`),
}

export const PackagesApi = {
  byType: (type) => api.get(`/packages/type/${type}`),
  get: (id) => api.get(`/packages/${id}`),
}

export const PlansApi = {
  homepageTabs: (tab = 'popular') => api.get(`/plans?tab=${tab}`),
}

export const BlogApi = {
  list: () => api.get('/blog'),
  get: (slug) => api.get(`/blog/${slug}`),
}

export const PagesApi = {
  get: (slug) => api.get(`/pages/${slug}`),
}

export const ContactApi = {
  submit: (data) => api.post('/contact', data),
}

export const AuthApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verifyOtp: (data) => api.post('/auth/verify-otp', data),
  resendOtp: (data) => api.post('/auth/resend-otp', data),
  google: (credential) => api.post('/auth/google', { credential }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
}

export const CheckoutApi = {
  submit: (data) => api.post('/checkout', data),
}

export const OrdersApi = {
  get: (orderNumber, email) => api.get(`/orders/${orderNumber}?email=${encodeURIComponent(email)}`),
}

export const AdminAuthApi = {
  login: (data) => api.post('/admin/auth/login', data),
  verify2fa: (data) => api.post('/admin/auth/verify-2fa', data),
  setup2fa: () => api.post('/admin/auth/2fa/setup'),
  confirm2fa: (code) => api.post('/admin/auth/2fa/confirm', { code }),
  disable2fa: (password) => api.post('/admin/auth/2fa/disable', { password }),
}

export const AdminApi = {
  dashboard: () => api.get('/admin/dashboard'),

  blogList: () => api.get('/admin/blog'),
  blogGet: (id) => api.get(`/admin/blog/${id}`),
  blogCreate: (formData) => api.postForm('/admin/blog', formData, false),
  blogUpdate: (id, formData) => api.postForm(`/admin/blog/${id}`, formData, true),
  blogDelete: (id) => api.delete(`/admin/blog/${id}`),
  blogCategories: () => api.get('/admin/blog/categories'),

  pagesList: () => api.get('/admin/pages'),
  pagesUpdate: (id, data) => api.put(`/admin/pages/${id}`, data),

  messagesList: (page = 1) => api.get(`/admin/messages?page=${page}`),
  messageGet: (id) => api.get(`/admin/messages/${id}`),
  messageDelete: (id) => api.delete(`/admin/messages/${id}`),

  ordersList: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return api.get(`/admin/orders${qs ? `?${qs}` : ''}`)
  },
  orderGet: (id) => api.get(`/admin/orders/${id}`),

  countriesList: () => api.get('/admin/countries'),
  countryGet: (id) => api.get(`/admin/countries/${id}`),
  countryCreate: (data) => api.post('/admin/countries', data),
  countryUpdate: (id, data) => api.put(`/admin/countries/${id}`, data),

  packagesList: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return api.get(`/admin/packages${qs ? `?${qs}` : ''}`)
  },
  packageGet: (id) => api.get(`/admin/packages/${id}`),
  packageUpdate: (id, data) => api.put(`/admin/packages/${id}`, data),

  usersList: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return api.get(`/admin/users${qs ? `?${qs}` : ''}`)
  },
  userGet: (id) => api.get(`/admin/users/${id}`),

  webhooksList: (page = 1) => api.get(`/admin/webhooks?page=${page}`),
  webhookGet: (id) => api.get(`/admin/webhooks/${id}`),

  walletGet: () => api.get('/admin/wallet'),

  syncPackages: () => api.post('/cron/sync-packages', {}),
  syncRegionalPackages: () => api.post('/cron/sync-regional-packages', {}),
  discoverCountries: () => api.post('/cron/discover-countries', {}),
  checkWallet: () => api.post('/cron/check-wallet', {}),
}
