// HTTP interceptor to automatically add tokens and handle refresh

export const createAuthenticatedFetch = () => {
  return async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem("access_token");

    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
      ...(token && { Authorization: `JWT ${token}` }),
    };

    let response = await fetch(url, {
      ...options,
      headers,
    });

    // If token is expired, try to refresh
    if (response.status === 401 && token) {
      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) throw new Error("No refresh token");

        const refreshResponse = await fetch("/auth/jwt/refresh/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh: refreshToken }),
        });

        if (refreshResponse.ok) {
          const tokens = await refreshResponse.json();
          localStorage.setItem("access_token", tokens.access);
          localStorage.setItem("refresh_token", tokens.refresh);

          // Retry original request with new token
          response = await fetch(url, {
            ...options,
            headers: {
              ...headers,
              Authorization: `JWT ${tokens.access}`,
            },
          });
        }
      } catch (error) {
        // Refresh failed, redirect to login
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
      }
    }

    return response;
  };
};
