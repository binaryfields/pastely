export interface User {
  id: number;
  username: string;
  email: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface AuthResponse {
  user: User;
  token: TokenResponse;
}

export interface Snippet {
  id: string;
  title: string;
  content: string;
  language: string;
  username: string;
  created_at: string;
  size: number;
  views: number;
  likes: number;
  liked: boolean;
}

export interface SnippetListResponse {
  items: Snippet[];
  total_count: number;
  page: number;
  page_size: number;
}

export type SortBy = "created_at" | "views" | "title";
export type SortOrder = "asc" | "desc";

export interface CreateSnippetRequest {
  title: string;
  content: string;
  language?: string;
  expires_at: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface ApiError {
  error: string;
  message?: string;
}
