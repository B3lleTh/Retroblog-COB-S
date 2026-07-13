const GATEWAY_URL = "http://localhost:3000";

const BlogAPI = {
  async _request(path, options = {}) {
    const res = await Auth.fetchWithAuth(GATEWAY_URL + path, options);

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok) {
      const error = new Error(data?.error || "Server error");
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  },

  getMyBlogs() {
    return this._request("/blog", { method: "GET" });
  },

  createBlog({ title, description = "", cover_url = "", tags = [] }) {
    return this._request("/blog", {
      method: "POST",
      body: JSON.stringify({ title, description, cover_url, tags }),
    });
  },

  updateBlog(id, payload) {
    return this._request(`/blog/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  deleteBlog(id) {
    return this._request(`/blog/${id}`, { method: "DELETE" });
  },

  // Layout (contenido del editor)
  getLayout(blogId) {
    return this._request(`/blog/layouts/${blogId}`, { method: "GET" });
  },

  updateLayout(blogId, contentHtml) {
    return this._request(`/blog/layouts/${blogId}`, {
      method: "PUT",  // confirmado: PUT, no PATCH
      body: JSON.stringify({ content_html: contentHtml }),
    });
  },
};