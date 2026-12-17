// Turns an axios error into a message the user can read
export function getErrorMessage(err, fallback = "Something went wrong") {
  if (!err.response) {
    return "Cannot reach the server. Is the backend running?";
  }
  return err.response.data?.message || fallback;
}