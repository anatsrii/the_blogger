import { create } from 'zustand'
import api from '../api'

export const usePostsStore = create((set, get) => ({
  posts: [],
  currentPost: null,
  tags: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  },

  // Fetch all posts (admin)
  fetchPosts: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get('/blogs/admin/all', { params })
      set({
        posts: response.data.posts,
        pagination: response.data.pagination,
        isLoading: false
      })
      return response.data
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch posts',
        isLoading: false
      })
      throw error
    }
  },

  // Fetch single post
  fetchPost: async (id) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.get(`/blogs/${id}`)
      set({ currentPost: response.data.post, isLoading: false })
      return response.data.post
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch post',
        isLoading: false
      })
      throw error
    }
  },

  // Create post
  createPost: async (postData) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.post('/blogs', postData)
      set({ isLoading: false })
      return response.data
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to create post',
        isLoading: false
      })
      throw error
    }
  },

  // Update post
  updatePost: async (id, postData) => {
    set({ isLoading: true, error: null })
    try {
      const response = await api.put(`/blogs/${id}`, postData)
      set({ currentPost: response.data, isLoading: false })
      return response.data
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to update post',
        isLoading: false
      })
      throw error
    }
  },

  // Delete post
  deletePost: async (id) => {
    set({ isLoading: true, error: null })
    try {
      await api.delete(`/blogs/${id}`)
      set((state) => ({
        posts: state.posts.filter(p => p._id !== id),
        isLoading: false
      }))
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to delete post',
        isLoading: false
      })
      throw error
    }
  },

  // Toggle publish status
  togglePublish: async (id) => {
    try {
      const response = await api.post(`/blogs/${id}/publish`)
      set((state) => ({
        posts: state.posts.map(p => 
          p._id === id ? { ...p, published: response.data.published, publishedAt: response.data.publishedAt } : p
        )
      }))
      return response.data
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to toggle publish' })
      throw error
    }
  },

  // Fetch tags
  fetchTags: async () => {
    try {
      const response = await api.get('/blogs/tags')
      set({ tags: response.data })
      return response.data
    } catch (error) {
      console.error('Failed to fetch tags:', error)
      return []
    }
  },

  // Clear current post
  clearCurrentPost: () => set({ currentPost: null }),

  // Clear error
  clearError: () => set({ error: null })
}))
