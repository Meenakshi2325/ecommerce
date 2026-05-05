import axios from 'axios'

const BASE = 'https://dummyjson.com'

const api = axios.create({ baseURL: BASE })

export const fetchProducts = async ({ limit = 20, skip = 0, category = '', search = '' } = {}) => {
  if (search) {
    const res = await api.get(`/products/search?q=${encodeURIComponent(search)}&limit=${limit}&skip=${skip}`)
    return res.data
  }
  if (category) {
    const res = await api.get(`/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`)
    return res.data
  }
  const res = await api.get(`/products?limit=${limit}&skip=${skip}`)
  return res.data
}

export const fetchProduct = async (id) => {
  const res = await api.get(`/products/${id}`)
  return res.data
}

export const fetchCategories = async () => {
  const res = await api.get('/products/categories')
  // dummyjson returns array of objects {slug, name, url}
  return res.data
}

export const fetchRelated = async (category, excludeId, limit = 4) => {
  const res = await api.get(`/products/category/${encodeURIComponent(category)}?limit=${limit + 1}`)
  return res.data.products.filter((p) => p.id !== excludeId).slice(0, limit)
}
