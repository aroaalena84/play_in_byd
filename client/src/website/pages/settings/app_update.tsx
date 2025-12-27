import React, { useState, useEffect } from "react";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import { X, Upload, Plus, Trash2, ToggleLeft, ToggleRight, Edit3 } from "lucide-react";

const baseUrl = ' http://localhost:5763';


interface Update {
  _id?: string;
  id: number;
  apk: string;
  version: string;
  changeLog: string;
  updateMessage: string;
  status: "Live" | "Not Live";
  file?: File | null;
  fileName?: string;
}

const App_update: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [updates, setUpdates] = useState<Update[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<Update | null>(null);
  const [newUpdate, setNewUpdate] = useState<Partial<Update>>({
    version: "",
    changeLog: "",
    updateMessage: "",
    status: "Not Live",
    file: null,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  console.log(`(((((((()))))) ~ app_update.tsx:39 ~ App_update ~ actionLoading:`, actionLoading);

  // Fetch app updates on mount
  useEffect(() => {
    fetchAppUpdates();
  }, []);

  const fetchAppUpdates = async () => {
    try {
      setIsLoading(true);
      const response = await axiosHandle.get(
        "admin/get-app-updates",
        "AppUpdates",
        "8-2"
      );

      if (response && response.success) {
        const transformedData = response.data.map((item: any, index: number) => ({
          id: index + 1,
          _id: item._id,
          version: item.version,
          changeLog: item.change_logs,
          updateMessage: item.content,
          status: item.status === 1 ? "Live" : "Not Live",
          apk: item.app_link,
          fileName: item.app_link.split("/").pop(),
        }));
        setUpdates(transformedData);
      }
    } catch (err) {
      console.error("Error fetching app updates", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this update?")) return;

    try {
      setActionLoading(`delete-${id}`);
      const updateToDelete = updates.find((u) => u.id === id);
      if (!updateToDelete?._id) return;

      const response = await axiosHandle.post(
        "admin/delete-app-update",
        { updateId: updateToDelete._id,
          accessing : "8-2"
         },
        "DeleteAppUpdate",
        "app_updates"
      );

      if (response?.success) {
        fetchAppUpdates();
      }
    } catch (err) {
      console.error("Error deleting app update", err);
    } finally {
      setActionLoading(null);
    }
  };

  const toggleStatus = async (id: number, currentStatus: "Live" | "Not Live") => {
    try {
      setActionLoading(`status-${id}`);
      const updateToToggle = updates.find((u) => u.id === id);
      if (!updateToToggle?._id) return;

      const response = await axiosHandle.post(
        "admin/toggle-app-update-status",
        {
          updateId: updateToToggle._id,
          status: currentStatus === "Live" ? 0 : 1,
          accessing : "8-2"
        },
        "ToggleAppUpdateStatus",
        "app_updates"
      );

      if (response?.success) {
        fetchAppUpdates();
      }
    } catch (err) {
      console.error("Error toggling app update status", err);
    } finally {
      setActionLoading(null);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!newUpdate.version) newErrors.version = "Version is required";
    if (!newUpdate.changeLog) newErrors.changeLog = "Change log is required";
    if (!newUpdate.updateMessage) newErrors.updateMessage = "Update message is required";
    if (!newUpdate.file && !editingUpdate) newErrors.file = "APK file is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewUpdate({ ...newUpdate, file: e.target.files[0] });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setActionLoading(editingUpdate ? `edit-${editingUpdate.id}` : "create");

      const formData = new FormData();
      formData.append("version", newUpdate.version || "");
      formData.append("change_logs", newUpdate.changeLog || "");
      formData.append("content", newUpdate.updateMessage || "");
      formData.append("status", newUpdate.status === "Live" ? "1" : "0");
      // formData.append('accessing', '8-2');
      if (newUpdate.file) formData.append("apkFile", newUpdate.file);
      if (editingUpdate?._id) formData.append("id", editingUpdate._id);

      const response = await axiosHandle.post(
        editingUpdate ? "admin/update-app-update" : `admin/create-app-update?accessing=${"8-2"}`,
        formData,
        editingUpdate ? "UpdateAppUpdate" : "CreateAppUpdate",
        "app_updates"
      );

      if (response?.success) {
        fetchAppUpdates();
        handleCloseModal();
      }
    } catch (err) {
      console.error("Error saving app update", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleEdit = (update: Update) => {
    setEditingUpdate(update);
    setNewUpdate({
      version: update.version,
      changeLog: update.changeLog,
      updateMessage: update.updateMessage,
      status: update.status,
      file: null,
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUpdate(null);
    setNewUpdate({
      version: "",
      changeLog: "",
      updateMessage: "",
      status: "Not Live",
      file: null,
    });
    setErrors({});
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mx-auto">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">App Updates</h2>
          <p className="text-gray-600 mt-1">Manage your application versions and updates</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors"
        >
          <Plus size={18} />
          New Update
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">APK</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Version</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Change Log</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Update Message</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {updates.map((update) => (
              <tr key={update.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium">{update.id}</td>
                <td className="px-6 py-4 text-sm">
                    {update.apk ? (
                        <a
                        href={`${baseUrl}${update.apk}`}
                        download
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
                        >
                        Download APK
                        </a>
                    ) : (
                        <span className="text-gray-400 italic">No file</span>
                    )}
                </td>
                <td className="px-6 py-4 text-sm font-medium">v{update.version}</td>
                <td className="px-6 py-4 text-sm">{update.changeLog}</td>
                <td className="px-6 py-4 text-sm italic">{update.updateMessage}</td>
                <td className="px-6 py-4 text-sm">
                  <button
                    onClick={() => toggleStatus(update.id, update.status)}
                    className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
                      update.status === "Live"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {update.status === "Live" ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                    {update.status}
                  </button>
                </td>
                <td className="px-6 py-4 text-sm space-x-2">
                  <button onClick={() => handleEdit(update)} className="text-blue-600 hover:text-blue-900">
                    <Edit3 size={16} />
                  </button>
                  <button onClick={() => handleDelete(update.id)} className="text-red-600 hover:text-red-900">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* EMPTY STATE */}
      {updates.length === 0 && (
        <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg mt-4">
          <div className="text-gray-400 mb-4">
            <Upload size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-medium">No app updates yet</h3>
          <p className="text-gray-500 mt-1">Get started by adding your first app update.</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Add Your First Update
          </button>
        </div>
      )}

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50  bg-opacity-80">
          <div className="relative w-full max-w-2xl mx-auto my-6">
            <div className="bg-white rounded-lg shadow-lg">
              {/* Header */}
              <div className="flex justify-between p-5 border-b">
                <h3 className="text-xl font-semibold">
                  {editingUpdate ? "Edit App Update" : "New App Update"}
                </h3>
                <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-500">
                  <X size={24} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Version Number *</label>
                    <input
                      type="text"
                      value={newUpdate.version || ""}
                      onChange={(e) => setNewUpdate({ ...newUpdate, version: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-md ${
                        errors.version ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., 1.0.0"
                    />
                    {errors.version && <p className="text-red-500 text-xs">{errors.version}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={newUpdate.status || "Not Live"}
                      onChange={(e) =>
                        setNewUpdate({ ...newUpdate, status: e.target.value as "Live" | "Not Live" })
                      }
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="Not Live">Not Live</option>
                      <option value="Live">Live</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Change Log *</label>
                  <textarea
                    value={newUpdate.changeLog || ""}
                    onChange={(e) => setNewUpdate({ ...newUpdate, changeLog: e.target.value })}
                    rows={3}
                    className={`w-full px-3 py-2 border rounded-md ${
                      errors.changeLog ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="What's new in this update..."
                  />
                  {errors.changeLog && <p className="text-red-500 text-xs">{errors.changeLog}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Update Message *</label>
                  <input
                    type="text"
                    value={newUpdate.updateMessage || ""}
                    onChange={(e) => setNewUpdate({ ...newUpdate, updateMessage: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-md ${
                      errors.updateMessage ? "border-red-500" : "border-gray-300"
                    }`}
                    placeholder="Short message shown to users"
                  />
                  {errors.updateMessage && (
                    <p className="text-red-500 text-xs">{errors.updateMessage}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    APK File {!editingUpdate && "*"}
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:border-gray-400">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-3 text-gray-400" />
                        <p className="text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag/drop
                        </p>
                        <p className="text-xs text-gray-500">APK files only</p>
                      </div>
                      <input type="file" accept=".apk" onChange={handleFileChange} className="hidden" />
                    </label>
                    {newUpdate.file && (
                      <div className="text-sm">
                        <p>Selected: {newUpdate.file.name}</p>
                        <p className="text-xs">{(newUpdate.file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    )}
                  </div>
                  {errors.file && <p className="text-red-500 text-xs">{errors.file}</p>}
                  {editingUpdate && !newUpdate.file && (
                    <p className="text-gray-500 text-xs">Current file will be kept if no new file selected</p>
                  )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 text-sm bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    {editingUpdate ? "Update" : "Create"} App Update
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App_update;
