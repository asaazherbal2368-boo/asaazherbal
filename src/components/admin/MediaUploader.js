"use client";
import { useRef, useState } from "react";

// Uploads a file straight from the browser to the website's Google Drive folder.
// Returns the URL the site uses to show it: /api/media/<driveFileId>
export async function uploadToDrive(file, onProgress) {
  const res = await fetch("/api/drive/upload-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, mimeType: file.type, size: file.size }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Upload failed");

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", json.uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const { id } = JSON.parse(xhr.responseText);
          resolve(`/api/media/${id}`);
        } catch {
          reject(new Error("Upload finished but Google did not return the file id"));
        }
      } else reject(new Error(`Google Drive upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

export default function MediaUploader({ accept, multiple = false, onUploaded, label = "Upload" }) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  async function onChange(e) {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    setError("");
    for (const f of files) {
      try {
        setProgress(0);
        const url = await uploadToDrive(f, setProgress);
        onUploaded(url, f);
      } catch (err) {
        setError(err.message);
        break;
      }
    }
    setProgress(null);
  }

  return (
    <div className="grid gap-1">
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} onChange={onChange} className="hidden" />
      <button type="button" onClick={() => inputRef.current?.click()} disabled={progress !== null} className="btn-ghost w-fit px-4 py-2 text-sm text-leaf-800">
        {progress !== null ? `Uploading… ${progress}%` : label}
      </button>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
