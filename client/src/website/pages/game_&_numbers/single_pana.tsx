import Single_pana_numbers from '../../utils/single_pana_number';

const Single_pana: React.FC = () => {
  return (
    <section className="mt-6">
      <h2 className="font-semibold text-lg mb-3">Single Pana Numbers</h2>

      <div className="bg-white rounded-2xl shadow p-6 space-y-6">
        {Object.entries(Single_pana_numbers).map(([ank, values]) => (
          <div key={ank}>
            <div className="flex items-center mb-3 space-x-4">
              <span className="font-semibold text-md">Single Ank</span>
              <span className="w-8 h-8 flex items-center justify-center border-2 border-red-300 bg-red-100 text-red-700 rounded-md font-bold">
                {ank}
              </span>
            </div>
            <ul className="flex flex-wrap gap-4">
              {values.map((num, idx) => (
                <li
                  key={idx}
                  className="w-12 h-12 flex items-center justify-center border-2 border-emerald-500 text-gray-700 rounded-md text-sm font-medium"
                >
                  {num}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Single_pana;
