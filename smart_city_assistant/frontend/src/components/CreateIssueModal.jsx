import React, { useState } from "react";
import axios from "../api/axios";

export default function CreateIssueModal({ onClose }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [imageBase64, setImageBase64] = useState(null);
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);

  //  Convert image to Base64 (with compression)
  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    // 1 MB size limit
    const maxSize = 1 * 1024 * 1024;
    if (file.size > maxSize) {
      alert("File too large! Please upload an image under 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const scale = Math.min(800 / img.width, 800 / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
        setImageBase64(compressedBase64);
      };
    };
    reader.readAsDataURL(file);
  }

  //  Detect user location
  function detectLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCoords([pos.coords.latitude, pos.coords.longitude]),
        () => alert("Unable to get location.")
      );
    } else {
      alert("Geolocation not supported on this device.");
    }
  }

  //  Submit complaint
  async function submit() {
    if (!title || !category || !description) {
      alert("Please fill all mandatory fields.");
      return;
    }

    setLoading(true);
    try {
      // Backend expects these keys: title, description, category, coordinates, imageBase64
      const res = await axios.post("/complaints", {
        title,
        description,
        category,
        coordinates: coords,
        imageBase64,
      });

      alert(` Created successfully! Ticket ID: ${res.data.complaint.ticketId}`);
      onClose();
    } catch (e) {
      console.error("Error creating complaint:", e);
      if (e.response?.status === 413)
        alert("Image too large. Please upload a smaller image (<1 MB).");
      else alert("Failed to create issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-11/12 md:w-2/3 rounded-lg p-6 shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Create Issue Report</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-black">
            ✕
          </button>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border p-2 rounded"
            >
              <option value="">Select issue category</option>
              <option value="pothole">Pothole</option>
              <option value="light">Streetlight</option>
              <option value="garbage">Garbage</option>
              <option value="water">Water Supply</option>
            </select>
          </div>

          <div>
            <label className="block text-sm">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border p-2 rounded"
              placeholder="Brief description"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-2 rounded"
              rows="3"
            />
          </div>

          <div>
            <label className="block text-sm">Photo (optional)</label>
            <input type="file" accept="image/*" onChange={handleFile} />
            {imageBase64 && (
              <img
                src={imageBase64}
                alt="preview"
                className="mt-2 h-24 object-cover rounded border"
              />
            )}
          </div>

          <div>
            <label className="block text-sm">Location</label>
            <div className="flex gap-2 items-center">
              <button
                onClick={detectLocation}
                className="px-3 py-2 bg-gray-100 rounded hover:bg-gray-200"
              >
                Use GPS
              </button>
              <div className="text-xs text-gray-500">
                {coords ? coords.join(", ") : "No location"}
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </div>
      </div>
    </div>
  );
}
