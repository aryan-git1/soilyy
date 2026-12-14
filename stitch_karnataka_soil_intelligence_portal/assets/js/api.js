(function () {
  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.name = "ApiError";
      this.status = status;
    }
  }

  async function request(path, options) {
    const response = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: {
        Accept: "application/json",
        ...(options && options.body ? { "Content-Type": "application/json" } : {}),
        ...(options && options.headers ? options.headers : {})
      }
    });

    if (response.status === 204) {
      return null;
    }
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new ApiError("The server returned an unexpected response.", response.status);
    }
    const payload = await response.json();
    if (!response.ok) {
      const message = typeof payload.detail === "string"
        ? payload.detail
        : "The request could not be completed.";
      throw new ApiError(message, response.status);
    }
    return payload;
  }

  window.KsiApi = Object.freeze({
    get(path) {
      return request(path, { method: "GET" });
    },
    post(path, body) {
      return request(path, { method: "POST", body: JSON.stringify(body) });
    },
    delete(path) {
      return request(path, { method: "DELETE" });
    },
    ApiError
  });
})();
