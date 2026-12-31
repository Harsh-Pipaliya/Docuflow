let csrf;

export async function api(path, method = "GET", body) {
  const r = await fetch(path, {
    method,
    headers: {
      "X-CSRF-Token": csrf || "",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const type = r.headers.get("content-type") || "";
  if (!r.ok) {
    if (!type.includes("application/json")) {
      const err = new Error("API unavailable");
      err.status = r.status;
      err.nonJson = true;
      throw err;
    }
    const data = await r.json();
    const err = new Error(data.error?.message || "Request failed");
    err.status = r.status;
    throw err;
  }

  if (r.status === 204) return;
  if (!type.includes("application/json")) {
    const err = new Error("Unexpected response");
    err.nonJson = true;
    throw err;
  }
  const data = await r.json();
  if (data.csrf) csrf = data.csrf;
  return data;
}

export function upload(file, progress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("POST", "/api/documents");
    x.setRequestHeader("X-CSRF-Token", csrf || "");
    x.upload.onprogress = e => {
      if (e.lengthComputable) progress.value = e.loaded / e.total;
    };
    x.onload = () => {
      let data = null;
      try {
        data = x.responseText ? JSON.parse(x.responseText) : null;
      } catch {
        data = null;
      }
      if (x.status === 201 && data) {
        resolve(data);
        return;
      }
      const err = new Error(data?.error?.message || (x.status === 413 ? "File exceeds 10 MB" : "Upload failed"));
      err.status = x.status;
      reject(err);
    };
    x.onerror = () => reject(Error("Connection failed"));
    const data = new FormData();
    data.append("file", file);
    x.send(data);
  });
}
