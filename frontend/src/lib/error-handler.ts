export function handleApiError(error: any): string {
  if (error.response) {
    // Server responded with error
    const status = error.response.status;
    const detail = error.response.data?.detail;

    switch (status) {
      case 400:
        return detail || 'Invalid request';
      case 401:
        return 'Authentication required';
      case 403:
        return detail || 'Permission denied';
      case 404:
        return detail || 'Resource not found';
      case 422:
        // Validation errors
        if (Array.isArray(detail)) {
          return detail.map((e: any) => e.msg).join(', ');
        }
        return detail || 'Validation error';
      case 500:
        return 'Server error. Please try again.';
      default:
        return detail || 'An error occurred';
    }
  } else if (error.request) {
    // Request made but no response
    return 'Network error. Please check your connection.';
  } else {
    // Error in request setup
    return 'Request error. Please try again.';
  }
}
