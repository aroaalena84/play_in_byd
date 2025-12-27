import Half_sangam_number from "../../utils/half_sangam_number";

const Half_sangam: React.FC = () => {
  return (
    <section className="mt-6">
      {/* Heading */}
      <h2 className="font-semibold text-lg mb-4">Half Sangam Numbers</h2>

      {/* Open Ank */}
      <div className="mb-4">
        <h3 className="font-medium text-base mb-2">Open Ank</h3>
        <ul className="flex flex-wrap gap-4">
          {Half_sangam_number.openAnk.map((num) => (
            <li
              key={num}
              className="w-10 h-10 flex items-center justify-center border-2
                         border-emerald-500 text-gray-700 rounded-md
                         text-sm font-semibold select-none"
            >
              {num}
            </li>
          ))}
        </ul>
      </div>

      {/* Close Ank */}
      <div>
        <h3 className="font-medium text-base mb-2">Close Ank</h3>
        <ul className="flex flex-wrap gap-4">
          {Half_sangam_number.closeAnk.map((num) => (
            <li
              key={num}
              className="w-12 h-12 flex items-center justify-center border-2
                         border-emerald-500 text-gray-700 rounded-md
                         text-sm font-medium select-none"
            >
              {num}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Half_sangam;
