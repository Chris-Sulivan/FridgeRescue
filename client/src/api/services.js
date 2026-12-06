// All backend calls live here. Pages and components never call fetch directly.
import { request } from './http'
import { normalizeFood, normalizeOption } from './normalize'

export const authApi = {
  login: (credentials) => request('/api/auth/login', { method: 'POST', body: credentials }),
  register: (details) => request('/api/auth/register', { method: 'POST', body: details }),
}

// The logged-in user's own profile. The server reads who you are from the token,
// so there is no user id in these calls and nobody can edit another account.
export const profileApi = {
  async get() {
    return (await request('/api/auth/me')).user
  },
  async update(values) {
    return (await request('/api/auth/me', { method: 'PUT', body: { name: values.name } })).user
  },
  async savePreferences(values) {
    const body = {
      dietary: values.dietary,
      cooking: values.cooking,
      favoriteCategories: values.favoriteCategories,
    }
    return (await request('/api/auth/me/preferences', { method: 'PUT', body })).user
  },
  async saveNotifications(values) {
    const body = { expirationReminders: values.expirationReminders }
    return (await request('/api/auth/me/notifications', { method: 'PUT', body })).user
  },
  // Deletes the account and all its food. The password is checked again on the server.
  async deleteAccount(password) {
    await request('/api/auth/me', { method: 'DELETE', body: { password } })
  },
  async changePassword(values) {
    const body = { currentPassword: values.currentPassword, newPassword: values.newPassword }
    await request('/api/auth/me/password', { method: 'PUT', body })
  },
}

// Default categories/units have userId null. Custom ones belong to one user.
const visibleTo = (userId) => (option) => !option.userId || option.userId === userId

export const lookupApi = {
  async categories(userId) {
    const docs = await request('/api/categories')
    return docs.map(normalizeOption).filter(visibleTo(userId))
  },
  async units(userId) {
    const docs = await request('/api/units')
    return docs.map(normalizeOption).filter(visibleTo(userId))
  },
}

// Form values -> request body. category and unit are sent as IDs.
function toBody(values, userId) {
  const body = {
    name: values.name,
    category: values.categoryId,
    quantity: Number(values.quantity),
    unit: values.unitId,
    expirationDate: values.expirationDate,
  }
  if (values.shelf !== '' && values.shelf != null) body.shelf = Number(values.shelf)
  if (userId) body.userId = userId
  return body
}

export const foodApi = {
  async list(userId) {
    const docs = await request('/api/fooditems')
    // TEMPORARY: the API does not filter by user yet, so keep only this user's items.
    // Remove this filter once GET /api/fooditems is scoped to the logged-in user on the server.
    return docs.filter((doc) => String(doc.userId) === String(userId)).map(normalizeFood)
  },
  async get(id) {
    return normalizeFood(await request(`/api/fooditems/${id}`))
  },
  async create(values, userId) {
    return normalizeFood(await request('/api/fooditems', { method: 'POST', body: toBody(values, userId) }))
  },
  async update(id, values) {
    return normalizeFood(await request(`/api/fooditems/${id}`, { method: 'PUT', body: toBody(values) }))
  },
  remove: (id) => request(`/api/fooditems/${id}`, { method: 'DELETE' }),
}