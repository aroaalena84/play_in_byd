import './App.css';
import { Route, BrowserRouter, Routes } from 'react-router-dom';
import Login from './website/pages/login';
import SideMenu from './website/components/sideMenu';
import Dashboard from './website/pages/dashboard.tsx';
import Starline_game_name from './website/pages/starline_management/starline_game_name';
import Starline_game_rates from './website/pages/starline_management/starline_game_rates';
import Starline_user_bid_history from './website/pages/starline_management/starline_user_bid_history';
import Starline_decleare_result from './website/pages/starline_management/starline_decleare_result';
// import Starline_game_result from './website/pages/starline_management/starline_game_result.tsx'; //pawan
// import Starline_result_history from './website/pages/starline_management/starline_result_history';
// import Starline_sell_report from './website/pages/starline_management/starline_sell_report';
import Startline_bookie_corner_data from './website/pages/starline_management/starline_bookie_corner_group.tsx';
import Starline_winning_report from './website/pages/starline_management/starline_winning_report';
import Starline_winning_prediction from './website/pages/starline_management/starline_winning_prediction';
import Galidisswar_game_name from './website/pages/main_jackpot/galidisswar_game_name.tsx';
import Galidisswar_game_rates from './website/pages/main_jackpot/galidisswar_game_rates.tsx';
import Galidisswar_user_bid_history from './website/pages/main_jackpot/galidisswar_user_bid_history.tsx';
import Galidisswar_decleare_result from './website/pages/main_jackpot/galidisswar_decleare_result.tsx';
import Galidisswar_result_history from './website/pages/main_jackpot/galidisswar_result_history.tsx';
// import Galidisswar_sell_report from './website/pages/main_jackpot/galidisswar_sell_report.tsx';
import Galidisswar_bookie_corner_group_data from './website/pages/main_jackpot/galidissawar_oc_cutting_group.tsx';
// import Galidisswar_winning_report from './website/pages/main_jackpot/galidisswar_winning_report.tsx';
// import Galidisswar_winning_prediction from './website/pages/main_jackpot/galidisswar_winning_prediction.tsx';
import User_bid_history from './website/pages/report_management/user_bid_history';
import User_bid_archive_history from './website/pages/report_management/user_bid_archive_history.tsx';
import Customer_sell_report from './website/pages/report_management/customer_sell_report';
import Winning_prediction from './website/pages/report_management/winning_prediction';
// import Withdraw_request_management from './website/pages/wallet_management/withdraw_request_management';
// import Add_fund_user_wallet_management from './website/pages/wallet_management/add_fund_user_wallet_management';
import Wallet_transactions_archive_history from './website/pages/wallet_management/wallet_transactions_archive_history.tsx';
import Bid_revert from './website/pages/wallet_management/bid_revert';
import User_management from './website/pages/user_management';
import Game_name from './website/pages/games_management/game_name';
import Game_rates from './website/pages/games_management/game_rates';
// import Notice_management from './website/pages/notice_management/notice_management';
import Sub_admin_management from './website/pages/sub_admin_management';
import Not_found_error from './website/components/not_found_error';
// import Send_notification from './website/pages/notice_management/send_notification';
import StarlineBidRevert from './website/pages/starline_management/starline_bid_revert';
import GalidisswarBidRevert from './website/pages/main_jackpot/galidisswar_bid_revert.tsx';
import Market_win_bid from './website/pages/system_reports/market_win_bid';
import DepositTransactions from './website/pages/system_reports/deposit_transactions';
import WithdrawTransactions from './website/pages/system_reports/withdraw_transactions';
import Game_result from './website/pages/games_management/game_result';
import ResultHistory from './website/pages/games_management/result_history';
import BidRevert from './website/pages/games_management/bid_revert';
import Oc_cutting from './website/pages/bookie-corner/oc_cutting';
import Oc_cutting_group from './website/pages/bookie-corner/oc_cutting_group';
import ChangePassword from './website/pages/settings/change_password';
import App_update from './website/pages/settings/app_update';
import Landing_page from './website/pages/settings/Landing_page';
import Auto_result from './website/pages/settings/auto_result';
import MainSettings from './website/pages/settings/main_settings';
import Manual_payemnt from './website/pages/settings/manual_payment_details';
import Withdraw_deposit_timing from './website/pages/settings/withdraw_deposit_timing';
import Contact_us_details from './website/pages/settings/contact_settings';
import Chat_support from './website/pages/settings/chat_suppot';
import Manage_games from './website/pages/games_management/manage_games';
import Image_slider from './website/pages/games_management/image_slider.tsx';
import Winning_history from './website/pages/report_management/winning_history.tsx';
import View_wallet from './website/pages/wallet_management/view_wallet';
import Bank_search from './website/pages/wallet_management/bank_search.tsx';
import EditWallet from './website/pages/wallet_management/edit_wallet.tsx';
import FundReport from './website/pages/wallet_management/fund_report.tsx';
import DepositRequests from './website/pages/wallet_management/deposit_request.tsx';
import AutoAddedPoints from './website/pages/wallet_management/auto-add.tsx';
import WithdrawRequests from './website/pages/withdraw-requests.tsx';
import BellNotifications from './website/pages/notice_management/BellNotices.tsx';
import SendNotification from './website/pages/notice_management/SendNotification.tsx';
import ContentManager from './website/pages/notice_management/ContentManager.tsx';
import UserProfile from './website/pages/UserProfile.tsx';
import GatewayLogs from './website/pages/GatewayLogs.tsx';
import PaymentGatewaySettings from './website/pages/settings/payment_gateway_settings.tsx';


export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/gateway/logs" element={<GatewayLogs />} />
        {/* for login only */}
        <Route path="/" element={<Login />} />

        {/* after login with sidemenu components */}
        <Route element={<SideMenu />}>

          {/* Sub Admin Management */}
          <Route path="/sub-admin-management" element={<Sub_admin_management />} />

          {/* User Management */}
          <Route path="/user-management" element={<User_management />} />

          {/* withdraw management */}
          <Route path="/withdraw-management" element={<WithdrawRequests />} />

          {/* System Report */}
          <Route path="/system-reports/market-win-and-bid-report" element={<Market_win_bid />} />
          <Route path="/system-reports/deposit-transactions" element={<DepositTransactions />} />
          <Route path="/system-reports/withdraw-transactions" element={<WithdrawTransactions />} />

          {/* Games Management */}
          <Route path="/games-management/game-name" element={<Game_name />} />
          <Route path="/games/manage-games" element={<Manage_games />} />
          <Route path="/games-management/game-rates" element={<Game_rates />} />
          <Route path="/games-management/game-result" element={<Game_result />} />
          <Route path="/games-management/result-history" element={<ResultHistory />} />
          <Route path="/games-management/bid-revert" element={<BidRevert />} />

          {/* Bookie Corner */}
          <Route path="/bookie-corner/oc-cutting" element={<Oc_cutting />} />
          <Route path="/bookie-corner/oc-cutting-group" element={<Oc_cutting_group />} />

          {/* Report Management */}
          <Route path="/report-management/winning-prediction" element={<Winning_prediction />} />
          <Route path="/report-management/bid-history" element={<User_bid_history />} />
          <Route path="/report-management/bid-archive-history" element={<User_bid_archive_history />} />
          <Route path="/report-management/winning-history" element={<Winning_history />} />
          <Route path="/report-management/customer-sell-report" element={<Customer_sell_report />} />

          {/* Wallet Management */}
          <Route path="/wallet-management/view-wallet" element={<View_wallet />} />
          <Route path="/wallet-management/bank-search" element={<Bank_search />} />
          <Route path="/wallet-management/edit-wallet" element={<EditWallet />} />
          <Route path="/wallet-management/fund-report" element={<FundReport />} />
          <Route path="/wallet-management/deposit-requests" element={<DepositRequests />} />
          <Route path="/wallet-management/auto-add-points" element={< AutoAddedPoints />} />
          {/* <Route path="/withdraw-request-management" element={<Withdraw_request_management />} />
          <Route path="/add-fund-user-wallet-management" element={<Add_fund_user_wallet_management />} /> */}
          <Route path="/wallet-management/wallet-transactions-archive-history" element={<Wallet_transactions_archive_history />} />
          <Route path="/bid-revert" element={<Bid_revert />} />

          {/* Settings */}
          <Route path="/settings/change-password" element={<ChangePassword />} />
          <Route path="/settings/app-update" element={<App_update />} />
          <Route path="/settings/auto-result" element={<Auto_result />} />
          <Route path="/settings/landing-page" element={<Landing_page />} />
          <Route path="/settings/main-settings" element={<MainSettings />} />
          <Route path="/settings/manual-payment-mode" element={<Manual_payemnt />} />
          <Route path="/settings/withdraw-deposit-timings" element={<Withdraw_deposit_timing />} />
          <Route path="/settings/contact-us-details" element={<Contact_us_details />} />
          <Route path="/settings/chat-support" element={<Chat_support />} />
          <Route path="/settings/manage-games" element={<Manage_games />} />
          <Route path="/settings/image-slider" element={<Image_slider />} />
          <Route path="/settings/payment-gateway-settings" element={<PaymentGatewaySettings />} />

          {/* Notice Management */}
          {/* <Route path="/notice-management" element={<Notice_management />} /> */}
          <Route path="/notice-management/bell-notification" element={<BellNotifications />} />
          <Route path="/notice-management/send-notification" element={< SendNotification />} />
          <Route path="notice-management/manage-contents" element={<ContentManager />} />
          {/* <Route path="/send-notification" element={<Send_notification />} /> */}

          {/* Main Starline Management */}
          <Route path="/dashboard" element={<Dashboard />} />
          {/* <Route path="/starline-game-name" element={<Starline_game_name />} /> */}
          <Route path="/main-starline/game-name" element={<Starline_game_name />} />
          {/* <Route path="/starline-game-rates" element={<Starline_game_rates />} /> */}
          <Route path="/main-starline/game-rates" element={<Starline_game_rates />} />
          {/* <Route path="/starline-user-bid-history" element={<Starline_user_bid_history />} /> */}
          <Route path="/main-starline/bid-history" element={<Starline_user_bid_history />} />
          {/* <Route path="/starline-decleare-result" element={<Starline_decleare_result />} /> */}
          <Route path="/main-starline/game-result" element={<Starline_decleare_result />} />
          {/* <Route path="/starline-result-history" element={<Starline_result_history />} /> */}
          {/* <Route path="/main-starline/game-result" element={<Starline_result_history />} /> */}
          {/* <Route path="/starline-sell-report" element={<Starline_sell_report />} /> */}
          {/* <Route path="/main-starline/sell-report" element={<Starline_sell_report />} /> */}
          {/* <Route path="/starline-winning-report" element={<Starline_winning_report />} /> */}
          <Route path="/main-starline/winning-report" element={<Starline_winning_report />} />
          {/* <Route path="/starline-winning-prediction" element={<Starline_winning_prediction />} /> */}
          <Route path="/main-starline/upcoming-result" element={<Starline_winning_prediction />} />
          {/* <Route path="/starline-bid-revert" element={<StarlineBidRevert />} /> */}
          <Route path="/main-starline/bid-revert" element={<StarlineBidRevert />} />


          <Route path="/main-starline/bookie-corner-data" element={ <Startline_bookie_corner_data /> } />

          {/* Main Jackpot Management */}
          {/* <Route path="/galidisswar-game-name" element={<Galidisswar_game_name />} /> */}
          <Route path="/main-jackpot/game-name" element={<Galidisswar_game_name />} />
          {/* <Route path="/galidisswar-game-rates" element={<Galidisswar_game_rates />} /> */}
          <Route path="/main-jackpot/game-rates" element={<Galidisswar_game_rates />} />
          {/* <Route path="/galidisswar-user-bid-history" element={<Galidisswar_user_bid_history />} /> */}
          <Route path="/main-jackpot/bid-history" element={<Galidisswar_user_bid_history />} />
          {/* <Route path="/galidisswar-decleare-result" element={<Galidisswar_decleare_result />} /> */}
          <Route path="/main-jackpot/game-result" element={<Galidisswar_decleare_result />} />
          {/* <Route path="/galidisswar-result-history" element={<Galidisswar_result_history />} /> */}
          <Route path="/main-jackpot/result-history" element={<Galidisswar_result_history />} />
          {/* <Route path="/galidisswar-sell-report" element={<Galidisswar_sell_report />} /> */}
          {/* <Route path="/main-jackpot/sell-report" element={<Galidisswar_sell_report />} /> */}
          <Route path="/main-jackpot/bookie-corner-group-data" element={<Galidisswar_bookie_corner_group_data />} />
          {/* <Route path="/galidisswar-winning-report" element={<Galidisswar_winning_report />} />
          <Route path="/galidisswar-winning-prediction" element={<Galidisswar_winning_prediction />} />
          */}
          <Route path="/main-jackpot/bid-revert" element={<GalidisswarBidRevert />} />

          {/* view user */}
          <Route path="/dashboard/view-user/:id" element={<UserProfile />} />

          {/* 404 error page */}
          <Route path="/404" element={<Not_found_error />} />
        </Route>
        
      </Routes>
    </BrowserRouter >
  );
}