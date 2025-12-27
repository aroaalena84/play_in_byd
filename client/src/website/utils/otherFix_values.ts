export const options = [
    { option: 10 },
    { option: 25 },
    { option: 50 },
    { option: 100 },
]

// First, update your menusData to include submenus
export const menusData = {
    '0': 'Dashboards',
    '1': 'Admin Management',
    '2': 'User Management',
    '3': 'System Reports',
    '4': 'Games Management',
    '5': 'Bookie Corner',
    '6': 'Report Management',
    '7': 'Wallet Management',
    '8': 'Settings',
    '9': 'Notice Management',
    '10': 'Main Starline',
    '11': 'Main Jackpot',
    '12': 'Withdraw Management'
}

// Add submenus mapping
export const subMenusData = {

    '3-1': 'Market Win/Bid',
    '3-2': 'Deposit Transactions',
    '3-3': 'Withdraw Transactions',

    // Games Management submenus
    '4-1': 'Game Name',
    '4-2': 'Manage Games',
    '4-3': 'Game Rates',
    '4-4': 'Game Result',
    '4-5': 'Result History',
    '4-6': 'Bid Revert',
    // '4-1': 'Game Name',
    // '4-2': 'Manage Games',
    // '4-3': 'Game Rates',
    // '4-4': 'Game Result',
    // '4-5': 'Result History',
    // '4-6': 'Bid Revert',

    // Bookie Corner submenus
    '5-1': 'OC Cutting Group',
    '5-2': 'OC Cutting',

    // Report Management submenus
    '6-1': 'Winning Prediction',
    '6-2': 'Bid History',
    '6-3': 'Bid Archive History',
    '6-4': 'Winning History',
    '6-5': 'Customer Sell Report',

    // Wallet Management submenus
    '7-1': 'View Wallet',
    '7-2': 'Edit Wallet',
    '7-3': 'Fund Report',
    '7-4': 'Deposit Requests',
    '7-5': 'Auto Add Points',
    '7-6': 'Bank Search',
    '7-7': 'Transactions Archive',

    // Settings submenus
    '8-1': 'Change Password',
    '8-2': 'App Update',
    '8-3': 'Manual Payment Mode',
    '8-4': 'Auto Result',
    '8-5': 'Landing Page',
    '8-6': 'Main Settings',
    '8-7': 'Withdraw Deposit Timings',
    '8-8': 'Contact Us Details',
    '8-9': 'Chat Support',
    '8-10': 'Payment Gateway Settings',
    '8-11': 'Image Slider',

    // Notice Management submenus
    '9-1': 'Bell Notices',
    '9-2': 'Send Notification',
    '9-3': 'Manage Contents',

    // Main Starline submenus
    '10-1': 'Game Name(SL)',
    '10-2': 'Game Rates(SL)',
    '10-3': 'Bid History(SL)',
    '10-4': 'Upcoming Result',
    '10-5': 'Game Result(SL)',
    // '10-6': 'Sell Report',
    '10-6': 'Bookie Corner(SL)',
    '10-7': 'Winning Report',
    '10-8': 'Bid Revert(SL)',

    // Main Jackpot submenus,
    '11-1': 'Game Name(JP)',
    '11-2': 'Game Rates(JP)',
    '11-3': 'Bid History(JP)',
    '11-4': 'Game Result(JP)',
    '11-5': 'Result History',
    '11-6': 'Bookie Corner(JP)',
    // '11-6': 'Sell Report',
    '11-7': 'Bid Revert(JP)',
}


export const completeMenus: { [key: string]: string } = {
    '0': 'Dashboards',
    '1': 'Admin Management',
    '2': 'User Management',

    // System Reports submenus
    '3': 'System Reports',
    '3-1': 'Market Win/Bid',
    '3-2': 'Deposit Transactions',
    '3-3': 'Withdraw Transactions',

    // Games Management submenus
    '4': 'Games Management',
    '4-1': 'Game Name',
    '4-2': 'Manage Games',
    '4-3': 'Game Rates',
    '4-4': 'Game Result',
    '4-5': 'Result History',
    '4-6': 'Bid Revert',

    // Bookie Corner submenus
    '5': 'Bookie Corner',
    '5-1': 'OC Cutting Group',
    '5-2': 'OC Cutting',

    // Report Management submenus
    '6': 'Report Management',
    '6-1': 'Winning Prediction',
    '6-2': 'Bid History',
    '6-3': 'Bid Archive History',
    '6-4': 'Winning History',
    '6-5': 'Customer Sell Report',

    // Wallet Management submenus
    '7': 'Wallet Management',
    '7-1': 'View Wallet',
    '7-2': 'Edit Wallet',
    '7-3': 'Fund Report',
    '7-4': 'Deposit Requests',
    '7-5': 'Auto Add Points',
    '7-6': 'Bank Search',
    '7-7': 'Transactions Archive',

    // Settings submenus
    '8': 'Settings',
    '8-1': 'Change Password',
    '8-2': 'App Update',
    '8-3': 'Manual Payment Mode',
    '8-4': 'Auto Result',
    '8-5': 'Landing Page',
    '8-6': 'Main Settings',
    '8-7': 'Withdraw Deposit Timings',
    '8-8': 'Contact Us Details',
    '8-9': 'Chat Support',
    '8-10': 'Payment Gateway Settings',
    '8-11': 'Image Slider',

    // Notice Management submenus
    '9': 'Notice Management',
    '9-1': 'Bell Notices',
    '9-2': 'Send Notification',
    '9-3': 'Manage Contents',

    // Main Starline submenus
    '10': 'Main Starline(SL)',
    '10-1': 'Game Name(SL)',
    '10-2': 'Game Rates(SL)',
    '10-3': 'Bid History(SL)',
    '10-4': 'Upcoming Result',
    '10-5': 'Game Result(SL)',
    // '10-6': 'Sell Report',
    '10-6': 'Bookie Corner(SL)',
    '10-7': 'Winning Report',
    '10-8': 'Bid Revert',

    // Main Jackpot submenus
    '11': 'Main Jackpot(JP)',
    '11-1': 'Game Name(JP)',
    '11-2': 'Game Rates(JP)',
    '11-3': 'Bid History',
    '11-4': 'Game Result(JP)',
    '11-5': 'Result History(JP)',
    // '11-6': 'Sell Report',
    '11-6': 'Bookie Corner(JP)',
    '11-7': 'Bid Revert(JP)',

    '12': 'Withdraw Management',
}


export const gameTypes = ['Single Digit', 'Jodi Digit', "Group Jodi", "Red Bracket", 'Single Pana', 'Double Pana', 'Triple Pana', 'Half Sangam', 'Full Sangam']

export const gameTypes_for_starline = ['Single Digit', 'Single Pana', 'Double Pana', 'Triple Pana']

export const gameTypes_for_galidisswar = ["Group Jodi", "Red Bracket", 'Jodi Digit']