import { OverlayPanel } from "primereact/overlaypanel";
import { useRef } from "react";

export default function Overlay({
  trigger,
  setInputValue,
  inputValue,
  onSubmit,
}: {
  trigger: React.ReactNode;
  inputValue: number;
  setInputValue: React.Dispatch<React.SetStateAction<number>>;
  onSubmit: (value: number) => void;
}) {
  const overPan = useRef<OverlayPanel>(null);
  const timeoutRef = useRef<number | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setInputValue(Number(value));
    }, 1000);
  };

  return (
    <>
      <span
        onClick={(e) => overPan.current?.toggle(e)}
        style={{ cursor: "pointer" }}
      >
        {trigger}
      </span>
      <OverlayPanel className="bg-white p-4 border-1 rounded" ref={overPan}>
        <div className="flex flex-col space-y-1">
          <input
            className="bg-teal-50 px-2 py-1 outline-1 rounded"
            type="number"
            onChange={handleChange}
            placeholder="Select rows..."
          />
          <button
            className="cursor-pointer bg-teal-300 hover:bg-teal-500 active:bg-teal-300 px-2 py-1 rounded font-bold"
            onClick={() => onSubmit(inputValue)}
          >
            Submit
          </button>
        </div>
      </OverlayPanel>
    </>
  );
}
