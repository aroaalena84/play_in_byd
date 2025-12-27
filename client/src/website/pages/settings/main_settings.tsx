import React, { useEffect, useState } from "react";
import AxiosHandle from '../../utils/axiosHandle';
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

interface Settings {
  homescreen_text: string;
  min_deposite: number;
  max_deposite: number;
  min_withdrawal: number;
  max_withdrawal: number;
  // per_day_withdrawal: number;
  withdrawLimit: number;
  welcome_bonus: number;
  refer_reward_status: number;
  refer_self_reward: number;
  refer_new_user_reward: number;
  min_bid_amount: number;
  max_bid_amount: number;
  starline_enable: number;
  delhi_enable: number;
  share_link: string;
  withdraw_video_link: string;
  archive_history_days: number;
  app_maintainence_msg: string;
  maintainence_msg_status: number;
  marquee: string;
  withdraw_open_time: string;
  withdraw_close_time: string;
  min_transfer: number;
  max_transfer: number;
  agent_refer_bonus: number;
  user_refer_bonus: number;
  global_batting_status: number;
  withdrawLimitChangeRemark?: string;
  userManualPaymentMode: number;
  userPgPaymentMode: number;
  autoWithdrawalStatus: number;
  autoWithdrawPgType: number;
  autoWithdrawalMinAmount: number;
  autoWithdrawalMaxAmount: number;
}

// Default values for initial state
const defaultSettings: Settings = {
  homescreen_text: "THIS IS A DEMO APP, DO NOT DEPOSIT ANY MONEY",
  min_deposite: 10,
  max_deposite: 2000,
  min_withdrawal: 10,
  max_withdrawal: 2000,
  // per_day_withdrawal: 0,
  withdrawLimit: 4,
  welcome_bonus: 20,
  refer_reward_status: 1,
  refer_self_reward: 8,
  refer_new_user_reward: 10,
  min_bid_amount: 10,
  max_bid_amount: 50000,
  starline_enable: 1,
  delhi_enable: 1,
  share_link: "https://google.com",
  withdraw_video_link: "-",
  archive_history_days: 30,
  app_maintainence_msg: "We are working on this page, please try again after",
  maintainence_msg_status: 0,
  marquee: "Welcome on AL786 !",
  withdraw_open_time: "12:30",
  withdraw_close_time: "03:30",
  min_transfer: 50,
  max_transfer: 10000,
  agent_refer_bonus: 10,
  user_refer_bonus: 2,
  global_batting_status: 0,
  withdrawLimitChangeRemark: "Initial setup",
  userManualPaymentMode: 0,
  userPgPaymentMode: 0,
  autoWithdrawalStatus: 0,
  autoWithdrawPgType: 7,
  autoWithdrawalMinAmount: 0,
  autoWithdrawalMaxAmount: 10
};

const Main_settings: React.FC = () => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  // Fetch settings from API
  const fetchSettings = async () => {
    try {
      setFetchLoading(true);
      const resp = await axiosHandle.get('admin/getFixValue', 'get settings', '8-6');
      if (resp.success && resp.data) {
        // Merge API data with defaults to ensure all fields are present
        const mergedSettings = { ...defaultSettings, ...resp.data };
        setSettings(mergedSettings);
      } else {
        // Use defaults if API fails
        setSettings(defaultSettings);
      }
    } catch (err) {
      console.log("Error in getting settings", err);
      // Use defaults if fetch fails
      setSettings(defaultSettings);
    } finally {
      setFetchLoading(false);
    }
  };

  // Update settings
  const updateSettings = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      console.log("Updating settings with:", settings)

      // Prepare data for MongoDB with proper number conversions
      const updateData = {
        app_id: 1,
        homescreen_text: settings.homescreen_text || defaultSettings.homescreen_text,
        min_deposite: Number(settings.min_deposite) || defaultSettings.min_deposite,
        max_deposite: Number(settings.max_deposite) || defaultSettings.max_deposite,
        min_withdrawal: Number(settings.min_withdrawal) || defaultSettings.min_withdrawal,
        max_withdrawal: Number(settings.max_withdrawal) || defaultSettings.max_withdrawal,
        withdrawLimit: Number(settings.withdrawLimit) || defaultSettings.withdrawLimit,
        welcome_bonus: Number(settings.welcome_bonus) || defaultSettings.welcome_bonus,
        refer_reward_status: Number(settings.refer_reward_status) || defaultSettings.refer_reward_status,
        refer_self_reward: Number(settings.refer_self_reward) || defaultSettings.refer_self_reward,
        refer_new_user_reward: Number(settings.refer_new_user_reward) || defaultSettings.refer_new_user_reward,
        min_bid_amount: Number(settings.min_bid_amount) || defaultSettings.min_bid_amount,
        max_bid_amount: Number(settings.max_bid_amount) || defaultSettings.max_bid_amount,
        starline_enable: Number(settings.starline_enable) || defaultSettings.starline_enable,
        delhi_enable: Number(settings.delhi_enable) || defaultSettings.delhi_enable,
        share_link: settings.share_link || defaultSettings.share_link,
        withdraw_video_link: settings.withdraw_video_link || defaultSettings.withdraw_video_link,
        archive_history_days: Number(settings.archive_history_days) || defaultSettings.archive_history_days,
        app_maintainence_msg: settings.app_maintainence_msg || defaultSettings.app_maintainence_msg,
        maintainence_msg_status: Number(settings.maintainence_msg_status) || defaultSettings.maintainence_msg_status,
        marquee: settings.marquee || defaultSettings.marquee,
        withdraw_open_time: settings.withdraw_open_time || defaultSettings.withdraw_open_time,
        withdraw_close_time: settings.withdraw_close_time || defaultSettings.withdraw_close_time,
        min_transfer: Number(settings.min_transfer) || defaultSettings.min_transfer,
        max_transfer: Number(settings.max_transfer) || defaultSettings.max_transfer,
        agent_refer_bonus: Number(settings.agent_refer_bonus) || defaultSettings.agent_refer_bonus,
        user_refer_bonus: Number(settings.user_refer_bonus) || defaultSettings.user_refer_bonus,
        global_batting_status: Number(settings.global_batting_status) || defaultSettings.global_batting_status,
        withdrawLimitChangeRemark: settings.withdrawLimitChangeRemark || "Updated via admin panel",
        userManualPaymentMode: Number(settings?.userManualPaymentMode) || defaultSettings.userManualPaymentMode,
        userPgPaymentMode: Number(settings?.userPgPaymentMode) || defaultSettings.userPgPaymentMode,
        autoWithdrawalStatus: Number(settings?.autoWithdrawalStatus) || defaultSettings.autoWithdrawalStatus,
        autoWithdrawPgType: Number(settings?.autoWithdrawPgType) || defaultSettings.autoWithdrawPgType,
        autoWithdrawalMinAmount: Number(settings?.autoWithdrawalMinAmount) || defaultSettings.autoWithdrawalMinAmount,
        autoWithdrawalMaxAmount: Number(settings?.autoWithdrawalMaxAmount) || defaultSettings.autoWithdrawalMaxAmount,
        accessing: '8-6'
      };

      console.log("Sending data to API:", updateData);

      const resp = await axiosHandle.post('admin/add-admin-fix-values-with-maintainence', updateData, 'updating settings');

      if (resp.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Settings Updated successfully!",
          showConfirmButton: false,
          timer: 5000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.addEventListener("mouseenter", Swal.stopTimer);
            toast.addEventListener("mouseleave", Swal.resumeTimer);
          },
        });
        // Refresh settings after update
        fetchSettings();
      } else {
        throw new Error(resp.message || "Failed to update settings");
      }
    } catch (err: any) {
      console.log("Error in updating settings", err);

      // Show detailed error message
      const errorMessage = err?.response?.data?.message || err?.message || "Failed to update settings";
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  // const handleChange = (
  //   e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  // ) => {

  //   let { name, value, type } = e.target;

  //   console.log("🚀 ~ handleChange ~ e.target:", e.target.name)
  //   console.log("🚀 ~ handleChange ~ e.target:", e.target.value)
  //   console.log("🚀 ~ handleChange ~ e.target:", e.target.type)

  //   if (name === "autoWithdrawalMinAmount" && Number(value) < settings.min_withdrawal) {

  //     alert(`Auto withdraw min amount should be greater than min withdrawal amount: ${settings.min_withdrawal}`);
  //     // return;
  //     value = String(settings?.min_withdrawal)
  //   }

  //   if (name === "autoWithdrawalMaxAmount" && Number(value) > settings.max_withdrawal) {

  //     alert(`Auto withdraw max amount should be less than max withdrawal amount: ${settings.max_withdrawal}`);
  //     // return;
  //     value = String(settings?.max_withdrawal)
  //   }


  //   setSettings((prev) => ({
  //     ...prev,
  //     [name]: type === 'number' ? Number(value) : value
  //   }));
  //   console.log("🚀 ~ handleChange ~ settings:", settings)

  // };


  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    let { name, value, type } = e.target;

    console.log("🚀 ~ handleChange ~ name:", name);
    console.log("🚀 ~ handleChange ~ value:", value);
    console.log("🚀 ~ handleChange ~ type:", type);

    // Convert value to number for numeric fields
    // const numericValue = type === 'number' ? Number(value) : value;

    // Handle auto withdrawal validation
    // if (name === "autoWithdrawalMinAmount") {
    //     const numValue = Number(value);
    //     if (numValue < settings.min_withdrawal) {
    //         alert(`Auto withdraw min amount should be greater than or equal to min withdrawal amount: ${settings.min_withdrawal}`);
    //         value = String(settings.min_withdrawal);
    //     }
    // }

    // if (name === "autoWithdrawalMaxAmount") {
    //     const numValue = Number(value);
    //     if (numValue > settings.max_withdrawal) {
    //         alert(`Auto withdraw max amount should be less than or equal to max withdrawal amount: ${settings.max_withdrawal}`);
    //         value = String(settings.max_withdrawal);
    //     }
    // }

    // If min_withdrawal is changed, adjust autoWithdrawalMinAmount if needed
    if (name === "min_withdrawal") {
      const newMinWithdrawal = Number(value);
      if (settings.autoWithdrawalMinAmount < newMinWithdrawal) {
        // Update auto withdrawal min amount to match new min withdrawal
        setSettings(prev => ({
          ...prev,
          [name]: newMinWithdrawal,
          autoWithdrawalMinAmount: newMinWithdrawal // Keep as number, not string
        }));
        return;
      }
    }

    // If max_withdrawal is changed, adjust autoWithdrawalMaxAmount if needed
    if (name === "max_withdrawal") {
      const newMaxWithdrawal = Number(value);
      if (settings.autoWithdrawalMaxAmount > newMaxWithdrawal) {
        // Update auto withdrawal max amount to match new max withdrawal
        setSettings(prev => ({
          ...prev,
          [name]: newMaxWithdrawal,
          autoWithdrawalMaxAmount: newMaxWithdrawal // Keep as number, not string
        }));
        return;
      }
    }

    // Normal update for all other fields
    setSettings(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };


  useEffect(() => {
    fetchSettings();
  }, []);

  if (fetchLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded shadow mx-auto max-w-4xl">
      <h2 className="text-lg font-semibold mb-4">Main Settings ssd</h2>

      <form onSubmit={updateSettings}>
        <div className="space-y-6">
          {/* Homescreen Text */}
          <div>
            <label className="block mb-1 font-medium">Homescreen text</label>
            <input
              type="text"
              name="homescreen_text"
              value={settings.homescreen_text}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            />
          </div>

          {/* Marquee Text */}
          <div>
            <label className="block mb-1 font-medium">Marquee Text</label>
            <input
              type="text"
              name="marquee"
              value={settings.marquee}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            />
          </div>

          {/* App Maintenance Message */}
          <div>
            <label className="block mb-1 font-medium">App Maintenance Message</label>
            <input
              type="text"
              name="app_maintainence_msg"
              value={settings.app_maintainence_msg}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            />
          </div>

          {/* Maintenance Message Status */}
          <div>
            <label className="block mb-1 font-medium">Maintenance Message Status</label>
            <select
              name="maintainence_msg_status"
              value={settings.maintainence_msg_status}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            >
              <option value={1}>Enable</option>
              <option value={0}>Disable</option>
            </select>
          </div>

          {/* Global Batting Status */}
          <div>
            <label className="block mb-1 font-medium">Global Batting Status</label>
            <select
              name="global_batting_status"
              value={settings.global_batting_status}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            >
              <option value={1}>Enable</option>
              <option value={0}>Disable</option>
            </select>
          </div>

          {/* Deposit Limits */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Min deposit</label>
              <input
                type="number"
                name="min_deposite"
                value={settings.min_deposite}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Max deposit</label>
              <input
                type="number"
                name="max_deposite"
                value={settings.max_deposite}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>

          {/* Withdrawal Limits */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Min withdraw</label>
              <input
                type="number"
                name="min_withdrawal"
                value={settings.min_withdrawal}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Max withdraw</label>
              <input
                type="number"
                name="max_withdrawal"
                value={settings.max_withdrawal}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>


          {/* Auto withdraw request approved automatic when price is in range */}
          <div className="bg-blue-100 p-4 backdrop-blur-2xl">
            <label className="block mb-1 font-medium">Auto withdraw request status</label>
            <select
              name="autoWithdrawalStatus"
              value={settings.autoWithdrawalStatus}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            >
              <option value={1}>Enable</option>
              <option value={0}>Disable</option>
            </select>
            <br></br>
            <br></br>
            <label className="block mb-1 font-medium">Select Auto withdraw with PG</label>
            <select
              name="autoWithdrawPgType"
              value={settings.autoWithdrawPgType}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            >
              <option value={7}>Dollar Bazar</option>
              <option value={8}>Proton Pay</option>
            </select>
            <br></br>
            <br></br>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 font-medium">Min auto withdraw amount</label>
                <input
                  type="Number"
                  name="autoWithdrawalMinAmount"
                  value={settings.autoWithdrawalMinAmount}
                  onChange={handleChange}
                  className="border px-3 py-2 rounded w-full"
                  min={10}
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Max auto withdraw amount</label>
                <input
                  type="Number"
                  name="autoWithdrawalMaxAmount"
                  value={settings.autoWithdrawalMaxAmount}
                  onChange={handleChange}
                  className="border px-3 py-2 rounded w-full"
                />
              </div>
            </div>
          </div>




          {/* Limits for Per day Withdrawal */}
          {/* <div>
            <div>
              <label className="block mb-1 font-medium">Per Day limit</label>
              <input
                type="number"
                name="min_withdrawal"
                value={settings.per_day_withdrawal}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div> */}

          {/* Withdraw Time Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Withdraw Open Time (HH:MM)</label>
              <input
                type="Time"
                name="withdraw_open_time"
                value={settings.withdraw_open_time}
                onChange={handleChange}
                placeholder="Withdraw Open Time (HH:MM)"
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Withdraw Close Time (HH:MM)</label>
              <input
                type="Time"
                name="withdraw_close_time"
                value={settings.withdraw_close_time}
                onChange={handleChange}
                placeholder="Withdraw Close Time (HH:MM)"
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>

          {/* Transfer Limits */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Min transfer</label>
              <input
                type="number"
                name="min_transfer"
                value={settings.min_transfer}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Max transfer</label>
              <input
                type="number"
                name="max_transfer"
                value={settings.max_transfer}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>

          {/* Withdraw Limit and Welcome Bonus */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Withdraw limit</label>
              <input
                type="number"
                name="withdrawLimit"
                value={settings.withdrawLimit}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Welcome bonus</label>
              <input
                type="number"
                name="welcome_bonus"
                value={settings.welcome_bonus}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>

          {/* Referral Settings */}
          <div>
            <label className="block mb-1 font-medium">Refer reward</label>
            <select
              name="refer_reward_status"
              value={settings.refer_reward_status}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            >
              <option value={1}>Enable</option>
              <option value={0}>Disable</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block mb-1 font-medium">Refer self reward</label>
              <input
                type="number"
                name="refer_self_reward"
                value={settings.refer_self_reward}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Refer new user reward</label>
              <input
                type="number"
                name="refer_new_user_reward"
                value={settings.refer_new_user_reward}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">User refer bonus</label>
              <input
                type="number"
                name="user_refer_bonus"
                value={settings.user_refer_bonus}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Agent refer bonus</label>
              <input
                type="number"
                name="agent_refer_bonus"
                value={settings.agent_refer_bonus}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>

          {/* Bet Amount Limits */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Min single bet amount</label>
              <input
                type="number"
                name="min_bid_amount"
                value={settings.min_bid_amount}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium">Max single bet amount</label>
              <input
                type="number"
                name="max_bid_amount"
                value={settings.max_bid_amount}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              />
            </div>
          </div>

          {/* Game Enables */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">Starline enable</label>
              <select
                name="starline_enable"
                value={settings.starline_enable}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              >
                <option value={1}>Enable</option>
                <option value={0}>Disable</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 font-medium">Delhi enable</label>
              <select
                name="delhi_enable"
                value={settings.delhi_enable}
                onChange={handleChange}
                className="border px-3 py-2 rounded w-full"
              >
                <option value={1}>Enable</option>
                <option value={0}>Disable</option>
              </select>
            </div>
          </div>

          {/* Links */}
          <div>
            <label className="block mb-1 font-medium">Share link</label>
            <input
              type="text"
              name="share_link"
              value={settings.share_link}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Withdraw video link</label>
            <input
              type="text"
              name="withdraw_video_link"
              value={settings.withdraw_video_link}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            />
          </div>

          {/* Archive History Days */}
          <div>
            <label className="block mb-1 font-medium">Archive History Days</label>
            <input
              type="number"
              name="archive_history_days"
              value={settings.archive_history_days}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            />
          </div>


          <div>
            <label className="block mb-1 font-medium">Manual Payment Mode</label>
            <select
              name="userManualPaymentMode"
              value={settings?.userManualPaymentMode}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            >
              <option value={1}>Active</option>
              <option value={0}>Deactive</option>
            </select>
          </div>
          <div>
            <label className="block mb-1 font-medium">PG Payment Mode</label>
            <select
              name="userPgPaymentMode"
              value={settings?.userPgPaymentMode}
              onChange={handleChange}
              className="border px-3 py-2 rounded w-full"
            >
              <option value={1}>Active</option>
              <option value={0}>Deactive</option>
            </select>
          </div>




          {/* Submit Button */}
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Settings"}
          </button>
        </div>
      </form >
    </div >
  );
};

export default Main_settings;