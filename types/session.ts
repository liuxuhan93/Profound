export interface Session {
  id: string;
  url: string;
  summary: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSessionRequest {
  url: string;
}

export interface CreateSessionResponse {
  session: Session;
}

export interface ListSessionsResponse {
  sessions: Session[];
}

export interface GetSessionResponse {
  session: Session;
}
