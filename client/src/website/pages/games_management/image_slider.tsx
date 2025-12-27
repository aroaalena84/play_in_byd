import React, { useState, useEffect, useMemo } from "react";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import { X, Upload, Plus, Trash2, Loader, Search, ChevronUp, ChevronDown } from "lucide-react";
import Swal from "sweetalert2";
import Success_top_right_message from "../../utils/success_top_right_message";
const baseUrl = import.meta.env.VITE_SERVER_URL;

interface SliderItem {
  _id: string;
  id: number;
  filename: string;
  redirect_url: string;
  slider_image: string;
  status: number;
  display_order?: number;
  insert_date?: string;
  createdAt?: string;
  updatedAt?: string;
}

const ImageSliderTable: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);


  const [sliderItems, setSliderItems] = useState<SliderItem[]>([]);
  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] = useState<keyof SliderItem>("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [newItem, setNewItem] = useState<Partial<SliderItem>>({
    redirect_url: "",
    status: 1,
    display_order: 0
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [totalRecords, setTotalRecords] = useState(0);

  // Function to construct the full image URL
  const getImageUrl = (filename: string) => {
    return `${baseUrl}uploads/slider-images/${filename}`;
  };

  // Fetch slider items
  useEffect(() => {
    fetchSliderItems();
  }, [page, pageSize, search, sortColumn, sortOrder]);

  const fetchSliderItems = async () => {
    try {
      setIsLoading(true);

      // Using GET method instead of POST
      const response = await axiosHandle.get(
        'admin/get-slider-images',
        'SliderImages',
        '8-11'
      );

      console.log('Slider images response:', response);

      if (response && response.success) {
        // Transform the data to match our interface
        const transformedData = response.data.map((item: any, index: number) => ({
          ...item,
          id: index + 1,
          // Ensure we have the filename for image URL construction
          filename: item.filename || item.slider_image || ""
        }));

        setSliderItems(transformedData);
        setTotalRecords(transformedData.length);
      }

    } catch (err: any) {
      console.error("Error fetching slider items", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirm = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this slider image?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (!confirm.isConfirmed) {
      return;
    }

    try {
      setActionLoading(`delete-${id}`);
      const response = await axiosHandle.post(
        'admin/delete-slider-image',
        { imageDB_id: id, accessing: '8-11' },
        'DeleteSliderImage',
        'slider_images'
      );

      if (response && response.success) {
        fetchSliderItems(); // Refresh the list
        Success_top_right_message(response.msg || "Image deleted successfully!");
      } else {
        alert("Failed to delete image: " + (response?.msg || "Unknown error"));
      }
    } catch (err: any) {
      console.error("Error deleting slider image", err);
      alert("Error deleting image: " + (err.response?.data?.msg || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const toggleStatus = async (id: string, currentStatus: number) => {
    try {
      setActionLoading(`status-${id}`);
      const response = await axiosHandle.post(
        'admin/block-data-function',
        {
          userDB_id: id,
          collectionName: 'SliderImage',
          document_fieldName: 'status',
          accessing: '8-11'
        },
        'UpdateSliderStatus',
        'slider_images'
      );

      if (response && response.success) {
        // Update local state without refetching
        setSliderItems(prev => prev.map(item =>
          item._id === id ? { ...item, status: currentStatus === 1 ? 0 : 1 } : item
        ));
        Success_top_right_message("Status updated successfully!");
      } else {
        alert("Failed to update status: " + (response?.msg || "Unknown error"));
      }
    } catch (err: any) {
      console.error("Error updating slider status", err);
      alert("Error updating status: " + (err.response?.data?.msg || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Reset errors
      setErrors({ ...errors, file: "" });

      if (!file.type.startsWith('image/')) {
        setErrors({ ...errors, file: "Please select an image file (JPEG, PNG, GIF)" });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, file: "File size must be less than 5MB" });
        return;
      }

      setSelectedFile(file);

      // Preview image
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem(prev => ({ ...prev, slider_image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedFile) newErrors.file = "Image is required";
    if (!newItem.redirect_url) newErrors.redirect_url = "Redirect URL is required";
    if (!newItem.display_order && newItem.display_order !== 0) {
      newErrors.display_order = "Display order is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddItem = async () => {
    if (!validateForm()) return;

    try {
      setActionLoading("create");

      const formData = new FormData();

      if (selectedFile) {
        formData.append("sliderImage", selectedFile);
      }

      if (newItem.redirect_url) {
        formData.append("redirect_url", newItem.redirect_url);
      }

      if (typeof newItem.status !== "undefined") {
        formData.append("status", newItem.status.toString());
      }

      if (typeof newItem.display_order !== "undefined") {
        formData.append("display_order", newItem.display_order.toString());
      }

      // formData.append('accessing', '8-11');
      
      // console.log("🚀 ~ handleAddItem ~ formData:", formData)
         console.log("FormData contents:");
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }     
      const response = await axiosHandle.post(
        `admin/add-slider-image?accessing=${"8-11"}`,
        formData,
        "AddSliderImage",
        // '8-11'
      );

      console.log("Upload response:", response);

      if (response && response.success) {
        // Refresh the list and close modal
        fetchSliderItems();
        handleCloseModal();
        Success_top_right_message(response.msg || "Image uploaded successfully!");
      } else {
        alert("Failed to upload image: " + (response?.msg || "Unknown error"));
      }

    } catch (error: any) {
      console.error("Error uploading slider image:", error);
      alert("Error uploading image: " + (error.response?.data?.msg || error.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setNewItem({ redirect_url: "", status: 1, display_order: 0 });
    setSelectedFile(null);
    setErrors({});
  };

  // Filter + Sort
  const filteredData = useMemo(() => {
    let data = [...sliderItems];

    if (search) {
      data = data.filter(
        (item) =>
          item.id.toString().includes(search.toLowerCase()) ||
          item.redirect_url.toLowerCase().includes(search.toLowerCase()) ||
          item.filename?.toLowerCase().includes(search.toLowerCase()) ||
          (item.display_order && item.display_order.toString().includes(search.toLowerCase()))
      );
    }

    data.sort((a, b) => {
      const valA = a[sortColumn] || "";
      const valB = b[sortColumn] || "";

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return data;
  }, [search, sortColumn, sortOrder, sliderItems]);

  // Pagination
  const totalPages = Math.ceil(totalRecords / pageSize);
  const paginatedData = filteredData.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (col: keyof SliderItem) => {
    if (sortColumn === col) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(col);
      setSortOrder("asc");
    }
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="bg-white shadow rounded-lg p-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Image Slider</h2>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center gap-2"
          >
            <Plus size={16} />
            Add Image
          </button>
        </div>

        {/* Controls */}
        <div className="flex justify-between mb-3 text-sm">
          <div className="flex items-center">
            Show
            <select
              className="mx-2 border rounded px-2 py-1"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={20}>20</option>
            </select>
            entries
          </div>
          <div className="flex items-center">
            <Search size={16} className="text-gray-400 mr-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search..."
              className="border rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b bg-gray-100 text-left">
                <th
                  className="px-4 py-2 cursor-pointer hover:bg-gray-200"
                  onClick={() => handleSort("id")}
                >
                  <div className="flex items-center">
                    ID
                    {sortColumn === "id" ? (
                      sortOrder === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    ) : null}
                  </div>
                </th>
                <th className="px-4 py-2">Image</th>
                <th
                  className="px-4 py-2 cursor-pointer hover:bg-gray-200"
                  onClick={() => handleSort("redirect_url")}
                >
                  <div className="flex items-center">
                    Redirect URL
                    {sortColumn === "redirect_url" ? (
                      sortOrder === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    ) : null}
                  </div>
                </th>
                <th
                  className="px-4 py-2 cursor-pointer hover:bg-gray-200"
                  onClick={() => handleSort("display_order")}
                >
                  <div className="flex items-center">
                    Display Order
                    {sortColumn === "display_order" ? (
                      sortOrder === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    ) : null}
                  </div>
                </th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((item) => (
                  <tr key={item._id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-2">{item.id}</td>
                    <td className="px-4 py-2">
                      <img
                        src={getImageUrl(item.filename)}
                        alt="slider"
                        className="w-24 h-12 object-cover rounded"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <a
                        href={item.redirect_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline truncate max-w-xs block"
                      >
                        {item.redirect_url}
                      </a>
                    </td>
                    <td className="px-4 py-2">
                      {item.display_order || 'N/A'}
                    </td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${item.status === 1
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                        }`}>
                        {item.status === 1 ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-2 flex gap-2">
                      <button
                        onClick={() => toggleStatus(item._id, item.status)}
                        disabled={actionLoading === `status-${item._id}`}
                        className={`px-2 py-1 rounded text-xs text-white transition ${item.status === 1
                          ? "bg-red-500 hover:bg-red-600"
                          : "bg-green-600 hover:bg-green-700"
                          } disabled:opacity-50`}
                      >
                        {actionLoading === `status-${item._id}` ? (
                          <Loader size={12} className="animate-spin" />
                        ) : item.status === 1 ? "Inactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        disabled={actionLoading === `delete-${item._id}`}
                        className="text-red-500 hover:text-red-700 disabled:opacity-50 px-2 py-1"
                      >
                        {actionLoading === `delete-${item._id}` ? (
                          <Loader size={12} className="animate-spin" />
                        ) : (
                          <Trash2 size={12} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-4 py-2 text-center" colSpan={6}>
                    No slider images found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-3 text-sm">
          <span>
            Showing {(page - 1) * pageSize + 1} to{" "}
            {Math.min(page * pageSize, totalRecords)} of {totalRecords} entries
          </span>

          {totalPages > 1 && (
            <div className="flex space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
              >
                Previous
              </button>
              <span className="px-3 py-1">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>


      {/* Add Image Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none bg-black/50 bg-opacity-50">
          <div className="relative w-full max-w-md mx-auto my-6">
            <div className="relative bg-white rounded-lg shadow-lg">
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-gray-200 rounded-t">
                <h3 className="text-xl font-semibold text-gray-900">
                  Add Slider Image
                </h3>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-500 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                {Object.values(errors).map((error, index) => (
                  <div key={index} className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image *
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-3 text-gray-400" />
                        <p className="text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    {newItem.slider_image && (
                      <div className="text-sm text-gray-600">
                        <img
                          src={newItem.slider_image}
                          alt="Preview"
                          className="w-16 h-16 object-cover rounded"
                        />
                        <p className="text-xs mt-1">{selectedFile?.name}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Redirect URL *
                  </label>
                  <input
                    type="url"
                    value={newItem.redirect_url || ""}
                    onChange={(e) => setNewItem({ ...newItem, redirect_url: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Display Order *
                  </label>
                  <input
                    type="number"
                    value={newItem.display_order || ""}
                    onChange={(e) => setNewItem({ ...newItem, display_order: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter display order"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={newItem.status || 1}
                    onChange={(e) => setNewItem({ ...newItem, status: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={1}>Active</option>
                    <option value={0}>Inactive</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end p-6 border-t border-gray-200 rounded-b space-x-3">
                <button
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddItem}
                  disabled={actionLoading === "create"}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 flex items-center"
                >
                  {actionLoading === "create" ? (
                    <Loader size={16} className="animate-spin mr-2" />
                  ) : null}
                  Add Image
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageSliderTable;