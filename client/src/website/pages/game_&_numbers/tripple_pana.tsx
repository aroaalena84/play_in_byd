import Tripple_pana_numbers from "../../utils/tripple_pana_number";

const Tripple_pana: React.FC = () => {
  const tripplePanaNumbers = Tripple_pana_numbers()

  return (
    <section className="mt-6">
      {/* Heading */}
      <h2 className="font-semibold text-lg mb-3">Tripple Pana Numbers</h2>

      {/* White rounded container */}
      <div className="bg-white rounded-2xl shadow p-6">
        <ul className="flex flex-wrap gap-8">
          {tripplePanaNumbers.map((num) => (
            <li
              key={num}
              className="w-14 h-14 flex items-center justify-center border-2
                         border-emerald-500 text-gray-700 rounded-md
                         text-base font-medium select-none"
            >
              {num}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Tripple_pana;
