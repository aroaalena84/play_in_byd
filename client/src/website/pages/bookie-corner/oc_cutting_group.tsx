import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AxiosHandle from "../../utils/axiosHandle";

// Define interface for game data structure
interface Game {
  _id: string;
  game_name: string;
  open_time: string;
  close_time: string;
  status: number;
  gameDB_id: string;
  market_status: number;
}

const Oc_cutting_group: React.FC = () => {
  const navigate = useNavigate();
  const axiosHandle = new AxiosHandle(navigate);

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [game, setGame] = useState("all");
  const [gameList, setGameList] = useState<Game[]>([]);
  const [session, setSession] = useState("Open");
  const [gameType, setGameType] = useState("All");
  const [percent, setPercent] = useState("Optional");
  const [showAllBids, setShowAllBids] = useState(false); // false: only bids >0; true: all digits (add zeros)
  const [filteredSections, setFilteredSections] = useState<string[]>([]);
  const [sectionData, setSectionData] = useState<Record<string, any[]>>({});
  const [rawGroupedData, setRawGroupedData] = useState<any[]>([]); // Store raw API for reprocessing
  const [overallSummary, setOverallSummary] = useState({
    totalAmount: 0,
    totalBids: 0,
    winningAmount: 0,
    totalProfit: 0,
  });
  const [loading, setLoading] = useState(false);
  
  // New state for popup
  const [showBidsPopup, setShowBidsPopup] = useState(false);
  const [selectedBids, setSelectedBids] = useState<any[]>([]);
  const [selectedDigit, setSelectedDigit] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [loadingBids, setLoadingBids] = useState(false);

  // Parse time function
  const parseTime = (timeStr: string): number => {
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
    if (!match) return 0;
    let hour = parseInt(match[1]);
    const minute = parseInt(match[2]);
    const period = match[3];
    if (period === 'PM' && hour !== 12) {
      hour += 12;
    } else if (period === 'AM' && hour === 12) {
      hour = 0;
    }
    return hour * 60 + minute;
  };

  // Utility functions (moved up for better order)
  const getDisplayName = (panaType: string) => {
    const nameMap: Record<string, string> = {
      "Single Digit": "Single Digit",
      "Jodi Digit": "Jodi Digit",
      "Single Pana": "Single Pana", 
      "Double Pana": "Double Pana",
      "Triple Pana": "Triple Pana",
      "Half Sangam": "Half Sangam",
      "Full Sangam": "Full Sangam"
    };
    return nameMap[panaType] || panaType;
  };

  const sectionOrder = [
    "Single Digit",
    "Jodi Digit", 
    "Single Pana",
    "Double Pana",
    "Triple Pana",
    "Half Sangam",
    "Full Sangam"
  ];

  const generateAllDigitsForSection = (sectionType: string) => {
    switch (sectionType) {
      case "Single Digit":
        return Array.from({ length: 10 }, (_, i) => i.toString());
      
      case "Jodi Digit":
        return Array.from({ length: 100 }, (_, i) => i.toString().padStart(2, '0'));
      
      case "Single Pana":
        const singlePanaDigits: string[] = [];
        for (let i = 0; i <= 9; i++) {
          for (let j = 0; j <= 9; j++) {
            for (let k = 0; k <= 9; k++) {
              if (i !== j && i !== k && j !== k) {
                singlePanaDigits.push(`${i}${j}${k}`);
              }
            }
          }
        }
        return singlePanaDigits;
      
      case "Double Pana":
        const doublePanaDigits: string[] = [];
        for (let i = 0; i <= 9; i++) {
          for (let j = 0; j <= 9; j++) {
            if (i !== j) {
              doublePanaDigits.push(`${i}${i}${j}`);
              doublePanaDigits.push(`${i}${j}${i}`);
              doublePanaDigits.push(`${j}${i}${i}`);
            }
          }
        }
        return doublePanaDigits;
      
      case "Triple Pana":
        return Array.from({ length: 10 }, (_, i) => i.toString().repeat(3));
      
      case "Half Sangam":
      case "Full Sangam":
        return [];
      
      default:
        return [];
    }
  };

  const getGamesNames = async () => {
    try {
      const response = await axiosHandle.post('admin/game-name-list-grid-data', {accessing:"5-1" },
        'game names');

      if (response && response.success) {
        // Frontend sorting by open_time (ascending), then by game_name (ascending)
        const sortedData = [...response.data].sort((a: Game, b: Game) => {
          const timeA = parseTime(a.open_time);
          const timeB = parseTime(b.open_time);
          if (timeA === timeB) {
            return a.game_name.localeCompare(b.game_name); // Secondary sort by name asc
          }
          const dir = 1; // Ascending
          return dir * (timeA - timeB);
        });
        console.log("🚀 ~ getGamesNames ~ sortedData:", sortedData)
        setGameList(sortedData);
      }
    } catch (err) {
      console.log("error in getGamesNames", err);
    }
  };

  // Function to format currency
  const formatCurrency = (amount: number) => {
    return `${amount.toFixed(2)}`;
  };

  // Reprocess data based on showAllBids (no refetch)
  // const reprocessData = () => {
  //   if (!rawGroupedData || rawGroupedData.length === 0) {
  //     setFilteredSections([]);
  //     setSectionData({});
  //     return;
  //   }

  //   const newSectionData: Record<string, any[]> = {};
  //   const availableSections: string[] = [];

  //   rawGroupedData.forEach((group: any) => {
  //     const sectionName = getDisplayName(group._id);
  //     availableSections.push(sectionName);

  //     const sectionTotalAmount = group.totalPoints || 0;

  //     let allPossibleDigits: string[] = [];

  //     if (!showAllBids) {
  //       // Only digits with bids > 0
  //       allPossibleDigits = group.digits
  //         .filter((item: any) => item.bids > 0)
  //         .map((item: any) => {
  //           let displayDigit = item.digit;
  //           if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
  //             displayDigit = `${item.digit}-${item.closedigits}`;
  //           }
  //           return displayDigit;
  //         });
  //     } else {
  //       // All possible digits
  //       allPossibleDigits = generateAllDigitsForSection(group._id);
  //     }

  //     const existingDigitsMap = new Map();
  //     group.digits.forEach((item: any) => {
  //       let displayDigit = item.digit;
  //       if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
  //         displayDigit = `${item.digit}-${item.closedigits}`;
  //       }
  //       existingDigitsMap.set(displayDigit, item);
  //     });

  //     // Build data
  //     if (allPossibleDigits.length > 0) {
  //       newSectionData[sectionName] = allPossibleDigits.map(digit => {
  //         const existingData = existingDigitsMap.get(digit);

  //         let profit = 0;
  //         let loss = 0;

  //         if (existingData && existingData.bids > 0) {
  //           // Normal profit/loss for digits with bids
  //           profit = Math.max(0, sectionTotalAmount - existingData.winning_points);
  //           loss = Math.max(0, existingData.winning_points - sectionTotalAmount);
  //         } else {
  //           // Digit with 0 bids → profit = total section amount
  //           profit = sectionTotalAmount;
  //           loss = 0;
  //         }

  //         if (existingData) {
  //           return {
  //             digit,
  //             bids: existingData.bids || 0,
  //             amount: existingData.points || 0,
  //             winning: existingData.winning_points || 0,
  //             profit,
  //             loss,
  //             status: existingData.status,
  //             pay_status: existingData.pay_status,
  //             pana: existingData.pana,
  //             session: existingData.session
  //           };
  //         } else {
  //           return {
  //             digit,
  //             bids: 0,
  //             amount: 0,
  //             winning: 0,
  //             profit,
  //             loss,
  //             status: 0,
  //             pay_status: 0,
  //             pana: group._id,
  //             session: session
  //           };
  //         }
  //       });
  //     } else {
  //       // Sangam: use API digits only
  //       newSectionData[sectionName] = group.digits
  //         .filter((item: any) => !showAllBids || item.bids > 0)
  //         .map((item: any) => {
  //           let displayDigit = item.digit;
  //           if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
  //             displayDigit = `${item.digit}`;
  //           }

  //           let profit = 0;
  //           let loss = 0;
  //           if (item.bids > 0) {
  //             profit = Math.max(0, sectionTotalAmount - item.winning_points);
  //             loss = Math.max(0, item.winning_points - sectionTotalAmount);
  //           } else {
  //             profit = sectionTotalAmount;
  //           }

  //           return {
  //             digit: displayDigit,
  //             bids: item.bids || 0,
  //             amount: item.points || 0,
  //             winning: item.winning_points || 0,
  //             profit,
  //             loss,
  //             status: item.status,
  //             pay_status: item.pay_status,
  //             pana: item.pana,
  //             session: item.session
  //           };
  //         });
  //     }
  //   });

  //   const sortedSections = availableSections.sort((a, b) => {
  //     const indexA = sectionOrder.indexOf(a);
  //     const indexB = sectionOrder.indexOf(b);
  //     return indexA - indexB;
  //   });

  //   setFilteredSections(sortedSections);
  //   setSectionData(newSectionData);
  // };

  // Reprocess data based on showAllBids (no refetch)
// const reprocessData = () => {
//   if (!rawGroupedData || rawGroupedData.length === 0) {
//     setFilteredSections([]);
//     setSectionData({});
//     return;
//   }

//   const newSectionData: Record<string, any[]> = {};
//   const availableSections: string[] = [];

//   rawGroupedData.forEach((group: any) => {
//     const sectionName = getDisplayName(group._id);
//     availableSections.push(sectionName);

//     // Use ACTUAL data from API for section summaries
//     const sectionTotalAmount = group.totalPoints || 0;
//     const sectionTotalWinning = group.totalWinningPoints || 0; // This is ACTUAL winning amount from API
//     const sectionTotalProfit = group.totalProfit || 0; // This is ACTUAL profit/loss from API

//     let allPossibleDigits: string[] = [];

//     if (!showAllBids) {
//       // Only digits with bids > 0
//       allPossibleDigits = group.digits
//         .filter((item: any) => item.bids > 0)
//         .map((item: any) => {
//           let displayDigit = item.digit;
//           if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
//             displayDigit = `${item.digit}-${item.closedigits}`;
//           }
//           return displayDigit;
//         });
//     } else {
//       // All possible digits
//       allPossibleDigits = generateAllDigitsForSection(group._id);
//     }

//     const existingDigitsMap = new Map();
//     group.digits.forEach((item: any) => {
//       let displayDigit = item.digit;
//       if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
//         displayDigit = `${item.digit}-${item.closedigits}`;
//       }
//       existingDigitsMap.set(displayDigit, item);
//     });

//     // Build data
//     if (allPossibleDigits.length > 0) {
//       newSectionData[sectionName] = allPossibleDigits.map(digit => {
//         const existingData = existingDigitsMap.get(digit);

//         let profit = 0;
//         let loss = 0;

//         if (existingData && existingData.bids > 0) {
//           // Use ACTUAL profit/loss from API for digits with bids
//           if (existingData.resultType === "loss") {
//             loss = Math.abs(existingData.actualProfitLoss); // Use actual loss from API
//             profit = 0;
//           } else {
//             profit = existingData.actualProfitLoss; // Use actual profit from API
//             loss = 0;
//           }
//         } else {
//           // Digit with 0 bids → profit = total section amount
//           profit = sectionTotalAmount;
//           loss = 0;
//         }

//         if (existingData) {
//           return {
//             digit,
//             bids: existingData.bids || 0,
//             amount: existingData.points || 0,
//             winning: existingData.winning_points || 0, // This is POTENTIAL winning for table display
//             profit,
//             loss,
//             status: existingData.status,
//             pay_status: existingData.pay_status,
//             pana: existingData.pana,
//             session: existingData.session,
//             // Store actual data for section summary
//             actualWinning: existingData.wonBidsCount > 0 ? existingData.winning_points : 0, // Only if won
//             actualProfitLoss: existingData.actualProfitLoss || 0
//           };
//         } else {
//           return {
//             digit,
//             bids: 0,
//             amount: 0,
//             winning: 0,
//             profit,
//             loss,
//             status: 0,
//             pay_status: 0,
//             pana: group._id,
//             session: session,
//             actualWinning: 0,
//             actualProfitLoss: profit
//           };
//         }
//       });
//     } else {
//       // Sangam: use API digits only
//       newSectionData[sectionName] = group.digits
//         .filter((item: any) => !showAllBids || item.bids > 0)
//         .map((item: any) => {
//           let displayDigit = item.digit;
//           if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
//             displayDigit = `${item.digit}`;
//           }

//           let profit = 0;
//           let loss = 0;
          
//           // Use ACTUAL profit/loss from API
//           if (item.resultType === "loss") {
//             loss = Math.abs(item.actualProfitLoss); // Use actual loss from API
//             profit = 0;
//           } else {
//             profit = item.actualProfitLoss; // Use actual profit from API
//             loss = 0;
//           }

//           return {
//             digit: displayDigit,
//             bids: item.bids || 0,
//             amount: item.points || 0,
//             winning: item.winning_points || 0, // POTENTIAL winning for table
//             profit,
//             loss,
//             status: item.status,
//             pay_status: item.pay_status,
//             pana: item.pana,
//             session: item.session,
//             // Store actual data for section summary
//             actualWinning: item.wonBidsCount > 0 ? item.winning_points : 0, // Only if won
//             actualProfitLoss: item.actualProfitLoss || 0
//           };
//         });
//     }

//     // Store section summary data
//     newSectionData[`${sectionName}_summary`] = [{
//       totalBids: group.totalBids || 0,
//       totalAmount: sectionTotalAmount,
//       totalWinning: sectionTotalWinning, // ACTUAL winning from API
//       totalProfit: sectionTotalProfit // ACTUAL profit/loss from API
//     }];
//   });

//   const sortedSections = availableSections.sort((a, b) => {
//     const indexA = sectionOrder.indexOf(a);
//     const indexB = sectionOrder.indexOf(b);
//     return indexA - indexB;
//   });

//   setFilteredSections(sortedSections);
//   setSectionData(newSectionData);
// };


// Reprocess data based on showAllBids (no refetch)
const reprocessData = () => {
  if (!rawGroupedData || rawGroupedData.length === 0) {
    setFilteredSections([]);
    setSectionData({});
    return;
  }

  const newSectionData: Record<string, any[]> = {};
  const availableSections: string[] = [];

  rawGroupedData.forEach((group: any) => {
    const sectionName = getDisplayName(group._id);
    availableSections.push(sectionName);

    // Use ACTUAL data from API for section summaries
    const sectionTotalAmount = group.totalPoints || 0;
    const sectionTotalWinning = group.totalWinningPoints || 0; // This is ACTUAL winning amount from API
    // const sectionTotalProfit = group.totalProfit || 0; // This is ACTUAL profit/loss from API

    let allPossibleDigits: string[] = [];

    if (!showAllBids) {
      // Only digits with bids > 0
      allPossibleDigits = group.digits
        .filter((item: any) => item.bids > 0)
        .map((item: any) => {
          let displayDigit = item.digit;
          if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
            displayDigit = `${item.digit}-${item.closedigits}`;
          }
          return displayDigit;
        });
    } else {
      // All possible digits
      allPossibleDigits = generateAllDigitsForSection(group._id);
    }

    const existingDigitsMap = new Map();
    group.digits.forEach((item: any) => {
      let displayDigit = item.digit;
      if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
        displayDigit = `${item.digit}-${item.closedigits}`;
      }
      existingDigitsMap.set(displayDigit, item);
    });

    // Build data
    if (allPossibleDigits.length > 0) {
      newSectionData[sectionName] = allPossibleDigits.map(digit => {
        const existingData = existingDigitsMap.get(digit);

        let profit = 0;
        let loss = 0;

        if (existingData && existingData.bids > 0) {
          // For table rows: Show POTENTIAL outcome if this digit wins
          // If this digit wins → Loss = winning_points - points
          // If this digit loses → Profit = points
          // Since we don't know which digit will win, show potential loss if this digit wins
          loss = Math.max(0, existingData.winning_points - existingData.points);
          profit = 0; // If we're showing potential loss, profit should be 0
          
          // But if we want to show both possibilities, we could do:
          // profit = existingData.points; // Potential profit if this digit loses
          // loss = existingData.winning_points - existingData.points; // Potential loss if this digit wins
        } else {
          // Digit with 0 bids → profit = total section amount (potential profit)
          profit = sectionTotalAmount;
          loss = 0;
        }

        if (existingData) {
          return {
            digit,
            bids: existingData.bids || 0,
            amount: existingData.points || 0,
            winning: existingData.winning_points || 0, // This is POTENTIAL winning for table display
            profit,
            loss,
            status: existingData.status,
            pay_status: existingData.pay_status,
            pana: existingData.pana,
            session: existingData.session,
            // Store actual data for section summary
            actualWinning: existingData.wonBidsCount > 0 ? existingData.winning_points : 0, // Only if won
            actualProfitLoss: existingData.actualProfitLoss || 0
          };
        } else {
          return {
            digit,
            bids: 0,
            amount: 0,
            winning: 0,
            profit,
            loss,
            status: 0,
            pay_status: 0,
            pana: group._id,
            session: session,
            actualWinning: 0,
            actualProfitLoss: profit
          };
        }
      });
    } else {
      // Sangam: use API digits only
      newSectionData[sectionName] = group.digits
        .filter((item: any) => !showAllBids || item.bids > 0)
        .map((item: any) => {
          let displayDigit = item.digit;
          if ((group._id === "Half Sangam" || group._id === "Full Sangam") && item.closedigits) {
            displayDigit = `${item.digit}`;
          }

          let profit = 0;
          let loss = 0;
          
          // For table rows: Show POTENTIAL outcome if this digit wins
          if (item.bids > 0) {
            loss = Math.max(0, item.winning_points - item.points); // Potential loss if this digit wins
            profit = 0;
          } else {
            profit = sectionTotalAmount; // Potential profit if no bids
            loss = 0;
          }

          return {
            digit: displayDigit,
            bids: item.bids || 0,
            amount: item.points || 0,
            winning: item.winning_points || 0, // POTENTIAL winning for table
            profit,
            loss,
            status: item.status,
            pay_status: item.pay_status,
            pana: item.pana,
            session: item.session,
            // Store actual data for section summary
            actualWinning: item.wonBidsCount > 0 ? item.winning_points : 0, // Only if won
            actualProfitLoss: item.actualProfitLoss || 0
          };
        });
    }

    // Store section summary data
    newSectionData[`${sectionName}_summary`] = [{
      totalBids: group.totalBids || 0,
      totalAmount: sectionTotalAmount,
      totalWinning: sectionTotalWinning, // ACTUAL winning from API
      totalProfit: sectionTotalAmount - sectionTotalWinning           // ACTUAL profit/loss from API
    }];
  });

  const sortedSections = availableSections.sort((a, b) => {
    const indexA = sectionOrder.indexOf(a);
    const indexB = sectionOrder.indexOf(b);
    return indexA - indexB;
  });

  setFilteredSections(sortedSections);
  setSectionData(newSectionData);
};


  // Copy data functions (respect toggle)
  const copyAllData = () => {
    const allData = filteredSections.flatMap(section => {
      const secData = sectionData[section] || [];
      return showAllBids ? secData : secData.filter(row => row.bids > 0);
    });
    const text = allData.map(row => 
      `${row.digit}\t${row.bids}\t${formatCurrency(row.amount)}\t${formatCurrency(row.winning)}\t${formatCurrency(row.profit)}\t${formatCurrency(row.loss)}`
    ).join('\n');
    
    const header = "Digit\tTotal Bids\tTotal Amount\tWinning Amount\tProfit\tLoss";
    navigator.clipboard.writeText(header + '\n' + text);
    alert("All data copied to clipboard!");
  };

  const copySectionData = (section: string) => {
    const data = sectionData[section] || [];
    const filteredData = showAllBids ? data : data.filter(row => row.bids > 0);
    const text = filteredData.map(row => 
      `${row.digit}\t${row.bids}\t${formatCurrency(row.amount)}\t${formatCurrency(row.winning)}\t${formatCurrency(row.profit)}\t${formatCurrency(row.loss)}`
    ).join('\n');
    
    const header = "Digit\tTotal Bids\tTotal Amount\tWinning Amount\tProfit\tLoss";
    navigator.clipboard.writeText(header + '\n' + text);
    alert(`${section} data copied to clipboard!`);
  };

  // Function to fetch bid details
  const fetchBidDetails = async (digit: string, section: string) => {
    try {
      setLoadingBids(true);
      setSelectedDigit(digit);
      setSelectedSection(section);
      
      const payload = {
        date,
        game,
        session,
        gameType: section,
        digit: digit,
        percent,
        accessing: "5-1"
      };
      
      const resp = await axiosHandle.post('admin/bookie/bid-details', payload, 'bid_details');
      
      if (resp && resp.success) {
        setSelectedBids(resp.data.bids || []);
        setShowBidsPopup(true);
      } else {
        alert("No bid details found");
      }
    } catch (err) {
      console.log("error fetching bid details", err);
      alert("Error fetching bid details");
    } finally {
      setLoadingBids(false);
    }
  };

  // Calculate section summary
  // const calculateSectionSummary = (data: any[]) => {
  //   return data.reduce(
  //     (acc, row) => {
  //       const hasBids = row.bids > 0;

  //       // If digit has bids, calculate normally
  //       if (hasBids) {
  //         acc.totalBids += row.bids;
  //         acc.totalAmount += row.amount;
  //         acc.totalWinning += row.winning;
  //         acc.totalProfit += (row.amount - row.winning);
  //       } else {
  //         // If no bids, admin keeps the would-be winning amount
  //         acc.totalProfit += row.winning; // add as profit
  //       }

  //       return acc;
  //     },
  //     { totalBids: 0, totalAmount: 0, totalWinning: 0, totalProfit: 0 }
  //   );
  // };

  // Calculate section summary - use ACTUAL data from API
const calculateSectionSummary = (sectionName: string) => {
  const summaryData = sectionData[`${sectionName}_summary`];
  
  if (summaryData && summaryData.length > 0) {
    // Use ACTUAL data from API
    return {
      totalBids: summaryData[0].totalBids || 0,
      totalAmount: summaryData[0].totalAmount || 0,
      totalWinning: summaryData[0].totalWinning || 0, // ACTUAL winning amount
      totalProfit: summaryData[0].totalProfit || 0 // ACTUAL profit/loss
    };
  }

  // Fallback to calculation if no API summary data
  const data = sectionData[sectionName] || [];
  return data.reduce(
    (acc, row) => {
      acc.totalBids += row.bids;
      acc.totalAmount += row.amount;
      acc.totalWinning += row.actualWinning || 0; // Use actual winning
      acc.totalProfit += row.actualProfitLoss || 0; // Use actual profit/loss
      return acc;
    },
    { totalBids: 0, totalAmount: 0, totalWinning: 0, totalProfit: 0 }
  );
};

  // const handleSubmit = async () => {
  //   try {
  //     if (date && game && gameType && session || 1==1) {
  //     setLoading(true);
  //     const payload = { date, game, session, gameType, percent };
  //     const resp = await axiosHandle.post('admin/bookie/cutting-group-data', payload, 'oc_cutting_group');
      
  //     if (resp && resp.success) {
  //       const { groupedData, overallSummary: apiSummary } = resp.data;

  //       // Filter and sort digits
  //       const filterAllDigits = await groupedData.map((group: any) => {
  //         // Filter digits with bids > 0
  //         const filteredDigits = group.digits.filter((item: any) => item.bids > 0);
          
  //         // Sort digits by digit value (ascending order)
  //         const sortedDigits = filteredDigits.sort((a: any, b: any) => {
  //           return parseInt(a.digit) - parseInt(b.digit);
  //         });
          
  //         return {
  //           ...group,
  //           digits: sortedDigits
  //         };
  //       });
        
  //       console.log("🚀 ~ handleSubmit ~ filterAllDigits:", filterAllDigits)
        
  //       console.log("API Response:", resp.data);
        
  //       setOverallSummary({
  //         totalAmount: apiSummary.totalAmount || 0,
  //         totalBids: apiSummary.totalBids || 0,
  //         winningAmount: apiSummary.winningAmount || 0,
  //         totalProfit: apiSummary.totalProfit || 0
  //       });

  //       setRawGroupedData(filterAllDigits || []);
  //       reprocessData();
  //     } else {
  //       // Clear on failure
  //       setOverallSummary({ totalAmount: 0, totalBids: 0, winningAmount: 0, totalProfit: 0 });
  //       setRawGroupedData([]);
  //       reprocessData();
  //     }
  //   } else {
  //     alert("All fields are required");
  //   }
  //   } catch (err) {
  //     console.log("error in oc_cutting_group", err);
  //     alert("Error fetching data. Please try again.");
  //     // Clear on error
  //     setOverallSummary({ totalAmount: 0, totalBids: 0, winningAmount: 0, totalProfit: 0 });
  //     setRawGroupedData([]);
  //     reprocessData();
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // Toggle handler
 
  const handleSubmit = async () => {
  try {
    if (date && game && gameType && session || 1==1) {
      setLoading(true);
      const payload = { date, game, session, gameType, percent, accessing:"5-1" };
      const resp = await axiosHandle.post('admin/bookie/cutting-group-data', payload, 'oc_cutting_group');
      
      if (resp && resp.success) {
        const { groupedData, overallSummary: apiSummary } = resp.data;

        // Use the API data directly - no need to filter/sort since API handles it
        console.log("API Response:", resp.data);
        
        setOverallSummary({
          totalAmount: apiSummary?.totalAmount || 0,
          totalBids: apiSummary?.totalBids || 0,
          winningAmount: apiSummary?.winningAmount || 0,
          totalProfit: apiSummary?.totalAmount - apiSummary?.winningAmount || 0
        });

        // Use the groupedData directly from API
        setRawGroupedData(groupedData || []);
        reprocessData();
      } else {
        // Clear on failure
        setOverallSummary({ totalAmount: 0, totalBids: 0, winningAmount: 0, totalProfit: 0 });
        setRawGroupedData([]);
        reprocessData();
      }
    } else {
      alert("All fields are required");
    }
  } catch (err) {
    console.log("error in oc_cutting_group", err);
    alert("Error fetching data. Please try again.");
    // Clear on error
    setOverallSummary({ totalAmount: 0, totalBids: 0, winningAmount: 0, totalProfit: 0 });
    setRawGroupedData([]);
    reprocessData();
  } finally {
    setLoading(false);
  }
};
 
 
 
 
 
 
 
 
 
  const handleToggle = () => {
    setShowAllBids(prev => !prev);
  };

  // Bid Details Popup Component
  const BidDetailsPopup = () => {
    if (!showBidsPopup) return null;

    return (
      <div className="fixed inset-0 flex items-center backdrop-blur-[5px]  justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gray-800 text-white p-4 flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              Bid Details - {selectedDigit} ({selectedSection})
            </h2>
            <button
              onClick={() => setShowBidsPopup(false)}
              className="text-white hover:text-gray-300 text-2xl"
            >
              ×
            </button>
          </div>
          
          {/* Content */}
          <div className="p-4 max-h-[70vh] overflow-y-auto">
            {loadingBids ? (
              <div className="text-center py-8">
                <p>Loading bid details...</p>
              </div>
            ) : selectedBids.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold uppercase">Bid ID</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold uppercase">User</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold uppercase">Points</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold uppercase">Winning Points</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold uppercase">Pay Status</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {selectedBids.map((bid, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-700">{bid?.bid_tx_id}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{bid?.user_name || "N/A"}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(bid?.points || 0)}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(bid?.winning_points || 0)}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            bid?.status === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {bid?.status === 1 ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            bid?.pay_status === 1 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {bid?.pay_status === 1 ? 'Paid' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {/* {new Date (bid?.insert_date).toLocaleString()} */}
                          {/* // In your JSX/TSX */}
                          {new Date(bid?.insert_date).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric'
                          }) + ', ' + new Date(bid?.insert_date).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                              hour12: true
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No bid details found for this digit.</p>
              </div>
            )}
          </div>
          
          <div className="bg-gray-100 px-4 py-3 flex justify-end">
            <button
              onClick={() => setShowBidsPopup(false)}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Component for each section table
  // const SectionTable = ({ title, data }: { title: string; data: any[] }) => {
  //   const sectionSummary = calculateSectionSummary(data);
  //   console.log("🚀 ~ SectionTable ~ sectionSummary:", sectionSummary)
  //   const [rowsPerPage, setRowsPerPage] = useState(10);
  //   const [currentPage, setCurrentPage] = useState(1);
  //   const [searchTerm, setSearchTerm] = useState("");

  //   const filteredData = data.filter(row => 
  //     row.digit.toLowerCase().includes(searchTerm.toLowerCase()) || 
  //     row.amount.toString().toLowerCase().includes(searchTerm.toLowerCase())
  //   );
  //   const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  //   const paginatedData = filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);




  const SectionTable = ({ title, data }: { title: string; data: any[] }) => {
  console.log("🚀 ~ SectionTable ~ data:", data)
  // Use the new calculateSectionSummary that gets ACTUAL data from API
  const sectionSummary = calculateSectionSummary(title);
  
  console.log("🚀 ~ SectionTable ~ sectionSummary for", title, ":", sectionSummary);
  
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = data.filter(row => 
    row.digit.toLowerCase().includes(searchTerm.toLowerCase()) || 
    row.amount.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);






    const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setRowsPerPage(Number(e.target.value));
      setCurrentPage(1);
    };

    const handlePageChange = (page: number) => {
      setCurrentPage(page);
    };

    const handlePrevPage = () => {
      if (currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    };

    const handleNextPage = () => {
      if (currentPage < totalPages) {
        setCurrentPage(currentPage + 1);
      }
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
      setCurrentPage(1);
    };

    return (
    <div className="bg-white p-4 rounded shadow mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
        <div className="flex items-center gap-4 ml-auto">
          <button
            onClick={() => copySectionData(title)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm"
          >
            Copy {title}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-cyan-600 text-white p-4 rounded shadow">
          <p className="text-sm">Total Amount</p>
          <h3 className="text-xl font-bold">{formatCurrency(sectionSummary.totalAmount)}</h3>
          <p className="text-xs">(Total Bids - {sectionSummary.totalBids})</p>
        </div>
        <div className="bg-yellow-400 text-white p-4 rounded shadow">
          <p className="text-sm">Winning Amount</p>
          <h3 className="text-xl font-bold">{formatCurrency(sectionSummary.totalWinning)}</h3>
        </div>
        <div className={`p-4 rounded shadow text-white ${sectionSummary.totalProfit >= 0 ? 'bg-green-500' : 'bg-red-500'}`}>
          <p className="text-sm">Total Profit</p>
          <h3 className="text-xl font-bold">
            {formatCurrency(sectionSummary.totalProfit)}
          </h3>
        </div>
      </div>

        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-700">Show</label>
            <select
              value={rowsPerPage}
              onChange={handleRowsPerPageChange}
              className="border border-gray-300 px-2 py-1 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-sm text-gray-700">entries</span>
          </div>
          <div className="text-sm text-gray-700 flex items-center space-x-4">
            <div className="self-end">
              Showing {((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, filteredData.length)} of {filteredData.length} entries
            </div>
            <div>
              <input
                type="text"
                placeholder="Search digits..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="overflow-y-auto overflow-x-auto mb-4">
          <table className="min-w-full bg-white border border-gray-200 border-collapse">
            <thead className="bg-gray-800 text-white sticky top-0">
              <tr>
                <th className="px-4 py-3 text-center text-sm font-semibold uppercase border border-gray-300">Digit</th>
                <th className="px-4 py-3 text-center text-sm font-semibold uppercase border border-gray-300">Total Bids</th>
                <th className="px-4 py-3 text-center text-sm font-semibold uppercase border border-gray-300">Total Amount</th>
                <th className="px-4 py-3 text-center text-sm font-semibold uppercase border border-gray-300">Winning Amount</th>
                <th className="px-4 py-3 text-center text-sm font-semibold uppercase border border-gray-300">Profit</th>
                <th className="px-4 py-3 text-center text-sm font-semibold uppercase border border-gray-300">Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedData.map((row, index) => (
                <tr 
                  key={index} 
                  className={`hover:bg-gray-50 transition-colors ${
                    row.bids === 0 ? 'bg-gray-50 text-gray-400' : ''
                  }`}
                >
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 text-center border border-gray-300">{row?.digit}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 text-center border border-gray-300">
                    <div className="flex justify-center items-center">
                      {row.bids} 
                      {row.bids > 0 && (
                        <button
                          onClick={() => {
                            fetchBidDetails(row?.digit, title)
                          }}
                          className="ml-2 bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs"
                          disabled={loadingBids}
                        >
                          {loadingBids && selectedDigit === row?.digit ? "Loading..." : "View"}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 text-center border border-gray-300">
                    {row?.amount > 0 ? formatCurrency(row?.amount) : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 text-center border border-gray-300">
                    {row?.winning > 0 ? formatCurrency(row?.winning) : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-green-600 text-center border border-gray-300">
                    {row?.profit > 0 ? formatCurrency(row?.profit) : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-red-600 text-center border border-gray-300">
                    {row?.loss > 0 ? formatCurrency((sectionSummary.totalAmount - row?.winning)) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="overflow-x-auto">
            <div className="flex justify-between items-center min-w-max">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              >
                Previous
              </button>
              <div className="flex space-x-1 min-w-max">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 rounded flex-shrink-0 ${
                      currentPage === page
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-300 hover:bg-gray-400 text-gray-700'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Fetch games on component mount
  useEffect(() => {
    getGamesNames();
  }, []);

  // Reprocess on toggle or new raw data
  useEffect(() => {
    reprocessData();
  }, [showAllBids, rawGroupedData]);

  return (
    <div className="space-y-6">
      <BidDetailsPopup />
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-2">Game</label>
            <select
              value={game}
              onChange={(e) => setGame(e.target.value)}
              className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Games</option>
              {gameList.map((data) => (
                <option key={data._id} value={data._id}>
                  {data.game_name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-2">Session</label>
            <select
              value={session}
              onChange={(e) => setSession(e.target.value)}
              className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Open">Open</option>
              <option value="Close">Close</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-2">Game Type</label>
            <select
              value={gameType}
              onChange={(e) => setGameType(e.target.value)}
              className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All</option>
              <option value="Single Digit">Single Digit</option>
              <option value="Single Pana">Single Pana</option>
              <option value="Double Pana">Double Pana</option>
              <option value="Triple Pana">Triple Pana</option>
              <option value="Jodi Digit">Jodi Digit</option>
              <option value="Half Sangam">Half Sangam</option>
              <option value="Full Sangam">Full Sangam</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-2">Percent</label>
            <select
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
              className="border border-gray-300 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Optional">Optional</option>
              <option value="10">10%</option>
              <option value="20">20%</option>
              <option value="30">30%</option>
              <option value="40">40%</option>
              <option value="50">50%</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md w-full transition-colors disabled:bg-blue-300 disabled:cursor-not-allowed"
            >
              {loading ? "Loading..." : "Submit"}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Overall Summary</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={handleToggle}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded text-sm"
            >
              {!showAllBids ? "Show All Digits" : "Show Only Bids Digits"}
            </button>
            <button
              onClick={copyAllData}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded text-sm"
            >
              Copy All Data
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-cyan-600 text-white p-6 rounded-lg shadow">
            <p className="text-sm font-medium mb-2">Total Amount</p>
            <h3 className="text-2xl font-bold">{formatCurrency(overallSummary.totalAmount)}</h3>
            <p className="text-xs mt-1">(Total Bids - {overallSummary.totalBids})</p>
          </div>
          <div className="bg-yellow-400 text-white p-6 rounded-lg shadow">
            <p className="text-sm font-medium mb-2">Winning Amount</p>
            <h3 className="text-2xl font-bold">{formatCurrency(overallSummary.winningAmount)}</h3>
          </div>
          <div className={`p-6 rounded-lg shadow text-white ${overallSummary.totalProfit >= 0 ? 'bg-green-500' : 'bg-red-500'}`}>
            <p className="text-sm font-medium mb-2">Total Profit</p>
            <h3 className="text-2xl font-bold">{formatCurrency(overallSummary.totalProfit)}</h3>
          </div>
        </div>
      </div>

      {filteredSections.map((section) => (
        <SectionTable
          key={section}
          title={section}
          data={sectionData[section] || []}
        />
      ))}

      {filteredSections.length === 0 && !loading && (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="text-gray-500 text-lg">No data found for the selected filters</p>
          <p className="text-gray-400 text-sm mt-2">Please adjust your filters and try again</p>
        </div>
      )}
    </div>
  );
};

export default Oc_cutting_group;