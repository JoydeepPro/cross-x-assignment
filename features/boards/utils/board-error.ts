export function formatBoardError(message: string): string {
  if (
    message.includes("Could not find the table") &&
    message.includes("boards")
  ) {
    return "Database tables are not set up yet. Run the schema migration in your Supabase SQL Editor (see docs/DATABASE.md), then click Try again.";
  }

  return message;
}
