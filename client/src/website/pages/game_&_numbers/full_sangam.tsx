import Full_sangam_number from "../../utils/full_sangam_number";

const Full_sangam: React.FC = () => {
  

  const getAnk = (pana: string) =>
    pana.split('').reduce((sum, digit) => sum + parseInt(digit), 0) % 10;

  return (
    <section className="mt-6">
      <h2 className="font-semibold text-lg mb-4">Full Sangam Numbers</h2>

      {/* Open Ank */}
      <div className="mb-6">
        <h3 className="font-medium text-base mb-2">Open Ank</h3>
        <ul className="flex flex-wrap gap-3 pr-1">
          {Full_sangam_number.map((pana, idx) => (
            <li
              key={`open-${idx}`}
              className="w-12 h-12 flex flex-col items-center justify-center border-2 border-emerald-500 text-gray-700 rounded-md text-xs font-medium select-none"
            >
              <div>{pana}</div>
              <div className="text-[10px] text-gray-500">{getAnk(pana)}</div>
            </li>
          ))}
        </ul>
      </div>

      {/* Close Ank */}
      <div>
        <h3 className="font-medium text-base mb-2">Close Ank</h3>
        <ul className="flex flex-wrap gap-3 pr-1">
          {Full_sangam_number.map((pana, idx) => (
            <li
              key={`close-${idx}`}
              className="w-12 h-12 flex flex-col items-center justify-center border-2 border-emerald-500 text-gray-700 rounded-md text-xs font-medium select-none"
            >
              <div>{pana}</div>
              <div className="text-[10px] text-gray-500">{getAnk(pana)}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Full_sangam;
