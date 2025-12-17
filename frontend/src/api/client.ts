const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:4000/api"
).replace(/\/$/, "");

type Params = Record<string, string | number | undefined>;

type ApiRequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  params?: Params;
};

export type AuthResponse = {
  token: string;
  user: {
    id: number;
    username: string;
  };
};

export type Book = {
  id: number;
  title: string;
  author: string;
  description: string | null;
};

export type PaginatedBooks = {
  data: Book[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type BookmarkListResponse = {
  data: Book[];
};

const buildUrl = (path: string, params?: Params) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const searchParams = new URLSearchParams();

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && `${value}`.length > 0) {
        searchParams.set(key, String(value));
      }
    });
  }

  const queryString = searchParams.toString();
  return `${API_BASE_URL}${normalizedPath}${
    queryString ? `?${queryString}` : ""
  }`;
};

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json().catch(() => ({}))) as T & {
    message?: string;
  };

  if (!response.ok) {
    const message =
      (data as { message?: string })?.message || "Something went wrong";
    const error = new Error(message) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  return data;
};

export const apiRequest = async <T>(
  path: string,
  { method = "GET", body, token, params }: ApiRequestOptions = {}
): Promise<T> => {
  const url = path.startsWith("http") ? path : buildUrl(path, params);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    // Set Authorization
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  return handleResponse<T>(response);
};

export const authApi = {
  signup: (payload: { username: string; password: string }) =>
    apiRequest<AuthResponse>("/auth/signup", { method: "POST", body: payload }),
  signin: (payload: { username: string; password: string }) =>
    apiRequest<AuthResponse>("/auth/signin", { method: "POST", body: payload }),
};

export const bookApi = {
  search: ({
    query,
    page,
    limit,
  }: {
    query: string;
    page: number;
    limit: number;
  }) =>
    apiRequest<PaginatedBooks>("/books", { params: { query, page, limit } }),
};

export const bookmarkApi = {
  list: (token: string | null) =>
    apiRequest<BookmarkListResponse>("/bookmarks", { token }),
  add: (bookId: number, token: string | null) =>
    apiRequest<{ message: string; book: Book }>("/bookmarks", {
      method: "POST",
      token,
      body: { bookId },
    }),
  remove: (bookId: number, token: string | null) =>
    apiRequest<void>(`/bookmarks/${bookId}`, {
      method: "DELETE",
      token,
    }),
};
