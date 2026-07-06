export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    error?: string;
  }

  export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    message?: string;
  }

  export interface WishlistResponse<T> {
    success: boolean;
    data: {
      items: T[];
      count: number;
    };
    message?: string;
  }