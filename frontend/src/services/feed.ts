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

export interface MemoryFeedItem {
  id: string;
  title: string;
  description: string;
  memory_date: string;
  created_at: string;
  created_by: string;
  created_by_name: string;
  media_urls: string[];
  tags: string[];
  reactions_count: number;
  comments_count: number;
  feed_score: number;
  status: string;
}

export interface FeedResponse {
  items: MemoryFeedItem[];
  pagination: {
    page: number;
    page_size: number;
    total_pages: number;
  };
  total_count?: number;
  has_more: boolean;
}

export const feedService = {
  async getFeed(filters: FeedFilters = {}): Promise<FeedResponse> {
    const response = await apiClient.get('/feed', { params: filters });

    // Validate response structure
    if (!response.data.items || !Array.isArray(response.data.items)) {
      throw new Error('Invalid feed response structure: missing or invalid items array');
    }

    if (!response.data.pagination) {
      throw new Error('Invalid feed response structure: missing pagination metadata');
    }

    return {
      items: response.data.items,
      pagination: response.data.pagination,
      total_count: response.data.total_count,
      has_more: response.data.has_more || false,
    };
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
