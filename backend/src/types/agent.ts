export interface Agent<I, O> {
  execute(input: I): Promise<O>;
}

export interface OrchestratorResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
