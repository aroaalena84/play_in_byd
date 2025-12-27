import Jodi_digit_numbers from "../../utils/jodi_digit_number";

const digits = Jodi_digit_numbers()

const Jodi_digit: React.FC = () => {
  return (
    <section className="mt-6">
      {/* Heading */}
      <h2 className="font-semibold text-lg mb-3">Jodi Digit Numbers</h2>

      {/* White rounded container */}
      <div className="bg-white rounded-2xl shadow p-6">
        <ul className="flex flex-wrap gap-8">
          {digits.map((n) => (
            <li
              key={n}
              className="w-12 h-12 flex items-center justify-center border-2
                         border-emerald-500 text-gray-700 rounded-md
                         text-sm font-medium select-none"
            >
              {n}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Jodi_digit;
