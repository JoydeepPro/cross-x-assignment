import { AppError } from "@/lib/api/errors";

export type TaskErrorCode =
  | "VALIDATION"
  | "NOT_FOUND"
  | "CREATE_FAILED"
  | "UPDATE_FAILED"
  | "DELETE_FAILED"
  | "FETCH_FAILED";

export class TaskError extends AppError {
  readonly taskCode: TaskErrorCode;

  constructor(taskCode: TaskErrorCode, message: string) {
    super(taskCode === "VALIDATION" ? "VALIDATION" : "UNKNOWN", message);
    this.name = "TaskError";
    this.taskCode = taskCode;
  }
}
