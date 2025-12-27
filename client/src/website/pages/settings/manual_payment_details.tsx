import React, { useState, useEffect } from "react";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";
import { X, Upload, Trash2, Plus, Loader } from "lucide-react";

interface PaymentDetail {
  _id: string;
  qrCodeData: string;
  qr_image: string;
  qr_title: string;
  upi_id: string;
  description: string;
  // bankDetails?: string;
  createdAt: string;
}

const Manual_payment_details: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [data, setData] = useState<PaymentDetail[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newDetail, setNewDetail] = useState<Partial<PaymentDetail>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [addLoading, setAddLoading] = useState(false);

  // Fetch payment details on component mount
  useEffect(() => {
    fetchPaymentDetails();
  }, []);

  const fetchPaymentDetails = async () => {
    try {
      setIsLoading(true);
      const response = await axiosHandle.get(
        'admin/qrcode-images-list-grid-data',
        'ManualPaymentDetails',
        '8-3'
      );

      if (response && response.success) {
        setData(response.data);
      }
    } catch (err: any) {
      console.log("Error fetching payment details", err);
      if (err.response?.status === 401) {
        setUploadError("Authentication failed. Please login again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // const handleDelete = async (id: string) => {
  //   if (!window.confirm("Are you sure you want to delete this payment detail?")) {
  //     return;
  //   }

  //   try {
  //     setDeleteLoading(id);
  //     const response = await axiosHandle.delete(
  //       'admin/delete-qrcode-image',
  //       'DeletePaymentDetail',
  //       { id },
  //       '8-3'
  //     );

  //     if (response && response.success) {
  //       fetchPaymentDetails();
  //       setUploadError(null);
  //     } else {
  //       setUploadError(response?.message || "Failed to delete payment detail");
  //     }
  //   } catch (err: any) {
  //     console.log("Error deleting payment detail", err);

  //     if (err.response?.status === 401) {
  //       setUploadError("Authentication failed. Please login again.");
  //     } else if (err.response?.data?.message) {
  //       setUploadError(err.response.data.message);
  //     } else {
  //       setUploadError("Failed to delete payment detail. Please try again.");
  //     }
  //   } finally {
  //     setDeleteLoading(null);
  //   }
  // };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this payment detail?")) {
      return;
    }

    try {
      setDeleteLoading(id);
      setUploadError(null);

      // Send imageDB_id instead of id
      const response = await axiosHandle.delete(
        'admin/delete-qrcode-image',
        'DeletePaymentDetail',
        { imageDB_id: id }, // Changed from 'id' to 'imageDB_id'
        '8-3'
      );

      if (response && response.success) {
        // Remove from local state for immediate UI update
        setData(prevData => prevData.filter(item => item._id !== id));
        setUploadError(null);

        // Optional: Show success message
        console.log("Payment detail deleted successfully");
      } else {
        setUploadError(response?.msg || "Failed to delete payment detail");
      }
    } catch (err: any) {
      console.log("Error deleting payment detail", err);

      if (err.response?.status === 401) {
        setUploadError("Authentication failed. Please login again.");
      } else if (err.response?.data?.msg) {
        setUploadError(err.response.data.msg);
      } else {
        setUploadError("Failed to delete payment detail. Please try again.");
      }
    } finally {
      setDeleteLoading(null);
    }
  };



  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (!file.type.startsWith('image/')) {
        setUploadError("Please select an image file");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setUploadError("File size must be less than 5MB");
        return;
      }

      setSelectedFile(file);
      setUploadError(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setNewDetail((prev) => ({ ...prev, qrCodeData: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddDetail = async () => {
    if (!selectedFile) {
      setUploadError("Please upload a QR code image.");
      return;
    }

    try {
      setAddLoading(true);
      setUploadError(null);

      const token = document.cookie.split('; ').find(row => row.startsWith('unique_jwt_token='))?.split('=')[1];

      const formData = new FormData();
      formData.append('qrCode', selectedFile);
      formData.append('qr_title', newDetail?.qr_title || '');
      formData.append('upi_id', newDetail?.upi_id || '');
      formData.append('description', newDetail?.description || '');
      // formData.append('accessing', '8-3');

      if (token) {
        formData.append('unique_jwt_token', token);
      }

      const response = await axiosHandle.post(
        // 'admin/add-qrcode-image',
        `admin/add-qrcode-image?accessing=${"8-3"}`,
        formData,
        'AddManualPayment'
      );

      if (response && response.success) {
        fetchPaymentDetails();
        setNewDetail({});
        setSelectedFile(null);
        setShowModal(false);
      } else {
        setUploadError(response?.message || "Failed to add payment details");
      }
    } catch (err: any) {
      console.log("Error in adding manual payment details", err);

      if (err.response?.status === 401) {
        if (err.response.data?.page_not_allowed_error_msg) {
          setUploadError("You don't have permission to access this menu. Please contact administrator.");
        } else {
          setUploadError("Authentication failed. Please login again.");
        }
      } else {
        setUploadError("Failed to add payment details. Please try again.");
      }
    } finally {
      setAddLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setNewDetail({});
    setSelectedFile(null);
    setUploadError(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Manual Payment Details</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors"
        >
          <Plus size={18} />
          Add Payment Details
        </button>
      </div>

      {uploadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {uploadError}
        </div>
      )}

      {data.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-300 rounded-lg">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No payment details</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by adding a new payment method.</p>
          <div className="mt-6">
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus size={16} className="mr-2" />
              Add Payment Details
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl shadow-md border border-gray-200 bg-white">
          <table className="min-w-full text-sm text-left">
            <thead>
              <tr className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                <th className="px-6 py-3 text-center font-semibold uppercase">ID</th>
                <th className="px-6 py-3 text-center font-semibold uppercase">QR Code</th>
                <th className="px-6 py-3 text-center font-semibold uppercase">QR Title</th>
                <th className="px-6 py-3 text-center font-semibold uppercase">UPI ID</th>
                <th className="px-6 py-3 text-center font-semibold uppercase">Bank Details</th>
                <th className="px-6 py-3 text-center font-semibold uppercase">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 bg-white">
              {data.map((row, index) => (
                <tr
                  key={row._id}
                  className="hover:bg-gray-50 transition duration-150 ease-in-out"
                >
                  {/* ID */}
                  <td className="px-6 py-4 text-center font-medium text-gray-700">
                    {index + 1}
                  </td>

                  {/* QR Code */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <div className="p-2 bg-gray-100 rounded-lg shadow-sm inline-block">
                        <img
                          src={row.qr_image}
                          alt="QR Code"
                          className="w-16 h-16 object-contain rounded-md"
                        />
                      </div>
                    </div>
                  </td>

                  {/* QR title */}
                  <td className="px-6 py-4 text-center text-gray-600">
                    {row?.qr_title || "-"}
                  </td>
                  {/* UPI ID */}
                  <td className="px-6 py-4 text-center text-gray-600">
                    {row?.upi_id || "-"}
                  </td>

                  {/* Bank Details */}
                  <td className="px-6 py-4 text-center text-gray-600">
                    {row?.description || "-"}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleDelete(row._id)}
                      disabled={deleteLoading === row._id}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 hover:bg-red-600 hover:text-white 
                                rounded-lg shadow-sm transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deleteLoading === row._id ? (
                        <Loader size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Fixed Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none bg-black/50 bg-opacity-50">
          <div className="relative w-full max-w-md mx-auto my-6">
            <div className="relative bg-white rounded-lg shadow-lg">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 rounded-t">
                <h3 className="text-lg font-semibold text-gray-900">Add Payment Detail</h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                {uploadError && (
                  <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">
                    {uploadError}
                  </div>
                )}

                {/* QR Code Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    QR Code Image *
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      {newDetail.qrCodeData ? (
                        <div className="flex flex-col items-center">
                          <img
                            src={newDetail.qrCodeData}
                            alt="Preview"
                            className="mx-auto h-32 w-32 object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setNewDetail(prev => ({ ...prev, qrCodeData: undefined }));
                              setSelectedFile(null);
                            }}
                            className="mt-2 text-sm text-red-600"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex text-sm text-gray-600 justify-center">
                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                              <div className="flex flex-col items-center">
                                <Upload className="w-8 h-8 mb-2" />
                                <span>Upload QR Code Image</span>
                              </div>
                              <input
                                id="file-upload"
                                name="file-upload"
                                type="file"
                                className="sr-only"
                                accept="image/*"
                                onChange={handleFileUpload}
                              />
                            </label>
                          </div>
                          <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* QR Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    QR Title
                  </label>
                  <input
                    type="text"
                    value={newDetail?.qr_title || ""}
                    onChange={(e) => setNewDetail(prev => ({ ...prev, qr_title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter UPI ID"
                  />
                </div>

                {/* UPI ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    value={newDetail.upi_id || ""}
                    onChange={(e) => setNewDetail(prev => ({ ...prev, upi_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter UPI ID"
                  />
                </div>

                {/* Bank Details */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    description
                  </label>
                  <textarea
                    value={newDetail?.description || ""}
                    onChange={(e) => setNewDetail(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter bank details"
                    rows={3}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end p-6 border-t border-gray-200 rounded-b">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 mr-3"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddDetail}
                  disabled={addLoading || !selectedFile}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {addLoading ? (
                    <>
                      <Loader size={16} className="animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    'Save'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Manual_payment_details;