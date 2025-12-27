import React, { useEffect, useState } from 'react';
import AxiosHandle from '../../utils/axiosHandle';
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";


interface GameSetting {
  game_name: string;
  status: Number;
}

const ManageGames: React.FC = () => {
  const [gameSettings, setGameSettings] = useState<GameSetting[]>([]);
  const navigate = useNavigate();

  const axiosHandle = new AxiosHandle(navigate)
  const getMiniGames = async () => {
    try {
      const resp = await axiosHandle.get('admin/get-mini-games-list', 'get mini games', '7')
      if (resp.success) {
        setGameSettings(resp?.gamesName)
        // console.log("games fetched successfully")
      }
    }
    catch (err) {
      console.log("err in getting games", err)
    }
  }

  const toggleGame = (idx: any) => {
    const game = gameSettings[idx]
    setGameSettings((prev) => {

      const updatedGames = [...prev]; // copy array
      game.status = game.status === 1 ? 0 : 1; // toggle between 1 and 0
      updatedGames[idx] = game; // replace it in the array
      return updatedGames; // return new array 
    });
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // console.log('Updated game settings:', gameSettings);

    try {
      const resp = await axiosHandle.post('admin/update-mini-game-settings', gameSettings, 'updating game settings')
      if (resp.success) {
        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Game Settings Updated successfully!",
          showConfirmButton: false,
          timer: 5000,
          timerProgressBar: true,
          didOpen: (toast) => {
            toast.addEventListener("mouseenter", Swal.stopTimer);
            toast.addEventListener("mouseleave", Swal.resumeTimer);
          },
        });
      }
    }
    catch (err) {
      console.log("err in getting games", err)
    }
  };


  useEffect(() => {
    getMiniGames()
  }, [])

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Games</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gameSettings.map((game, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <span className="text-sm font-medium text-gray-700">{game.game_name}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={game.status == 1 ? true : false}
                  onChange={() => toggleGame(idx)}
                  className="sr-only peer"
                />
                <div className={`w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer 
                  ${game.status ? 'peer-checked:bg-green-600' : ''} 
                  peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                  after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all`}
                />
              </label>
            </div>
          ))}
        </div>
        {/* Submit Button */}
        <div className="pt-6 border-t border-gray-200">
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Update Games
          </button>
        </div>
      </form>
    </div>
  );
};

export default ManageGames;