import apiClient from '../lib/api-client';

export interface FeedFilters {
  page?: number;
  page_size?: number;
  status?: string;
  user_id?: string;
  tags?: string;
  search_query?: string;
  order_by?: 'feed_score' | 'created_at' | 'memory_date';
  order_direction?: 'asc' | 'desc';
}

export const feedService = {
  async getFeed(filters: FeedFilters = {}) {
    const response = await apiClient.get('/feed', { params: filters });
    return response.data;
  },

  async createReaction(memoryId: string, emoji: string) {
    const response = await apiClient.post(`/feed/memories/${memoryId}/reactions`, {
      emoji,
    });
    return response.data;
  },

  async deleteReaction(memoryId: string, reactionId: string) {
    await apiClient.delete(`/feed/memories/${memoryId}/reactions/${reactionId}`);
  },

  async createComment(memoryId: string, content: string, parentCommentId?: string) {
    const response = await apiClient.post(`/feed/memories/${memoryId}/comments`, {
      content,
      parent_comment_id: parentCommentId,
    });
    return response.data;
  },
  
  async getComments(memoryId: string) {
    const response = await apiClient.get(`/feed/memories/${memoryId}/comments`);
    return response.data;
  }
};
