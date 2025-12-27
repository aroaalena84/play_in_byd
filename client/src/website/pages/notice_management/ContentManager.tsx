import { useState, useEffect } from "react";
import AxiosHandle from "../../utils/axiosHandle";
import { useNavigate } from "react-router-dom";

type TabType = "Videos" | "Withdraw rules" | "Game rules" | "Deposit rules" | "Home rules";

interface ContentData {
  videos: string;
  gameRules: string;
  withdrawRules: string;
  depositRules: string;
  homeRules: string;
}

const ContentManager: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [activeTab, setActiveTab] = useState<TabType>("Videos");
  const [contentData, setContentData] = useState<ContentData>({
    videos: "",
    gameRules: "",
    withdrawRules: "",
    depositRules: "",
    homeRules: ""
  });
  const [loading, setLoading] = useState<boolean>(false);

  const jwtToken = document.cookie
    .split('; ')
    .find(row => row.startsWith('unique_jwt_token='))
    ?.split('=')[1] || "";

  // Fetch content using GET
  const fetchContent = async () => {
    try {
      setLoading(true);

      const response = await axiosHandle.get(
        "admin/get_content_game_rules",
        "ContentManager",
        "9-3"
      );

      if (response?.success) {
        const content = response.content?.[0] || {};
        setContentData({
          videos: content.videos || "",
          gameRules: content.gameRules || "",
          withdrawRules: content.withdrawRules || "",
          depositRules: content.depositRules || "",
          homeRules: content.homeRules || ""
        });
      } else {
        // Reset to empty if no content found
        setContentData({
          videos: "",
          gameRules: "",
          withdrawRules: "",
          depositRules: "",
          homeRules: ""
        });
      }

    } catch (error) {
      console.error("Error fetching content:", error);
      setContentData({
        videos: "",
        gameRules: "",
        withdrawRules: "",
        depositRules: "",
        homeRules: ""
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const updateContent = (field: keyof ContentData, value: string) => {
    setContentData(prev => ({ ...prev, [field]: value }));
  };

  // Update content using POST
  const handleUpdate = async () => {
    try {
      setLoading(true);

      const payload = {
        app_key: "SgRTXsywVmWteEBLlYWecwgbDiHwlh",
        env_type: "Prod",
        unique_jwt_token: jwtToken,
        videos: contentData.videos,
        gameRules: contentData.gameRules,
        withdrawRules: contentData.withdrawRules,
        depositRules: contentData.depositRules,
        homeRules: contentData.homeRules,
        accessing : "9-3"
      };

      const resp = await axiosHandle.post(
        "admin/update_content_game_rule",
        payload,
        "ContentManager"
      );

      if (resp?.success) {
        alert(`${activeTab} content updated successfully!`);
        fetchContent(); // refresh content after update
      } else {
        alert("Failed to update content");
      }
    } catch (error) {
      console.error("Error updating content:", error);
      // alert("Error updating content");
    } finally {
      setLoading(false);
    }
  };

  const renderVideosTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-md font-medium text-gray-700">Video Link</h3>
        <button
          type="button"
          onClick={fetchContent}
          className="bg-gray-500 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh Content"}
        </button>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">
          Enter video URLs (one per line):
        </label>
        <textarea
          rows={3}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm font-mono disabled:opacity-50"
          value={contentData.videos}
          onChange={(e) => updateContent("videos", e.target.value)}
          placeholder="Enter YouTube video link..."
          disabled={loading}
        />
        <p className="text-xs text-gray-500">
          Enter one video URL per line. Spaces and line breaks will be preserved.
        </p>
      </div>
    </div>
  );

  const renderRulesTab = (ruleType: keyof Omit<ContentData, "videos">) => {
    const titleMap = {
      gameRules: "Game Rules",
      withdrawRules: "Withdraw Rules",
      depositRules: "Deposit Rules",
      homeRules: "Home Rules"
    };

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-md font-medium text-gray-700">{titleMap[ruleType]}</h3>
          <button
            type="button"
            onClick={fetchContent}
            className="bg-gray-500 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Content"}
          </button>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Rules Text:</label>
          <textarea
            rows={12}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm disabled:opacity-50"
            value={contentData[ruleType]}
            onChange={(e) => updateContent(ruleType, e.target.value)}
            placeholder={`Enter ${titleMap[ruleType].toLowerCase()}...`}
            disabled={loading}
          />
          <p className="text-xs text-gray-500">
            Spaces and line breaks will be preserved.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm mt-6">
      <div className="p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Update Content</h2>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <h4 className="text-sm font-semibold text-yellow-800 text-center">
            Text editor is in development
          </h4>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b mb-6 overflow-x-auto">
          {(["Videos", "Withdraw rules", "Game rules", "Deposit rules", "Home rules"] as TabType[]).map(
            (tab) => (
              <button
                key={tab}
                className={`px-4 py-2 text-sm font-medium whitespace-nowrap ${
                  activeTab === tab
                    ? "border-b-2 border-blue-500 text-blue-600"
                    : "text-gray-600 hover:text-gray-800"
                }`}
                onClick={() => setActiveTab(tab)}
                disabled={loading}
              >
                {tab}
              </button>
            )
          )}
        </div>

        {/* Content Area - REMOVED DUPLICATE */}
        <div className="mb-6">
          {activeTab === "Videos" && renderVideosTab()}
          {activeTab === "Game rules" && renderRulesTab("gameRules")}
          {activeTab === "Withdraw rules" && renderRulesTab("withdrawRules")}
          {activeTab === "Deposit rules" && renderRulesTab("depositRules")}
          {activeTab === "Home rules" && renderRulesTab("homeRules")}
        </div>

        {/* Update Button */}
        <div className="flex justify-end">
          <button
            onClick={handleUpdate}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Content"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContentManager;