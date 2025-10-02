import { Column } from "primereact/column";
import { DataTable, type DataTableValueArray } from "primereact/datatable";
import { InputSwitch } from "primereact/inputswitch";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import "primeicons/primeicons.css";
import Overlay from "./OverlayPanel";

export default function Datatable() {
  const [data, setData] = useState([]);
  const [rowClick, setRowClick] = useState(false);
  const [totalRecords, setTotalRecords] = useState(1000);
  const [loading, setLoading] = useState(false);
  const [selectedData, setSelectedData] = useState<DataTableValueArray>([]);
  const [params, setParams] = useState({
    first: 0,
    rows: 12,
    page: 0,
  });
  const [inputValue, setInputValue] = useState(0);
  const toast = useRef<Toast>(null)

  useEffect(() => {
    fetchData();
  }, [params]);

  const handleSelectedRows = async (inputValue: number) => {
    
    let rowsToSelect = inputValue;
    let page = 0;
    const selected: DataTableValueArray = [];

    if (rowsToSelect <= 0) {
      toast.current?.show({
        severity: "warn",
        summary: "Invalid Input",
        detail: "Please enter a number greater than 0",
        life: 3000,
      });
    } else {
      toast.current?.show({
        severity: "success",
        summary: "Selection Done",
        detail: `${inputValue} rows selected successfully!`,
        life: 3000,
      });

      while (rowsToSelect > 0) {
        setLoading(true);

        const res = await fetch(
          `https://api.artic.edu/api/v1/artworks?page=${page + 1}`
        );
        const resData = await res.json();
        const rowData = resData.data;

        const toSelect = Math.min(rowsToSelect, rowData.length);
        selected.push(...rowData.slice(0, toSelect));

        rowsToSelect -= toSelect;
        page += 1;
        if (rowData.length === 0) break;
      }
      setSelectedData(selected);
      setLoading(false);
    }
    
  };

  const fetchData = async () => {
    setLoading(true);
    const data = await fetch(
      `https://api.artic.edu/api/v1/artworks?page=${params.page + 1}`
    );
    const resData = await data.json();
    setData(resData.data);
    setTotalRecords(resData.pagination.total);
    setLoading(false);
  };

  const titleHeader = (
    <Overlay
      setInputValue={setInputValue}
      onSubmit={handleSelectedRows}
      inputValue={inputValue}
      trigger={
        <span className="flex items-center cursor-pointer text-gray-800 font-medium">
          <i className="pi pi-chevron-down mr-2 text-gray-500" />
          Title
        </span>
      }
    />
  );

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <Toast ref={toast} className="!w-full max-w-sm p-4" />
      <div className="flex items-center mb-6 space-x-4">
        <span className="font-semibold text-gray-700">Row Selection:</span>
        <InputSwitch
          checked={rowClick}
          onChange={(e) => setRowClick(e.value)}
        />
      </div>

      <div className="bg-white shadow-lg rounded-xl p-4 border border-gray-100 overflow-hidden">
        <DataTable
          paginator
          onPage={(e) =>
            setParams({ first: e.first, rows: e.rows, page: e.page ?? 0 })
          }
          lazy
          first={params.first}
          rows={params.rows}
          totalRecords={totalRecords}
          tableStyle={{ minWidth: "50rem" }}
          loading={loading}
          selectionMode="checkbox"
          selection={selectedData}
          value={data}
          rowHover={true}
          onSelectionChange={(e) => setSelectedData(e.value)}
        >
          {rowClick && (
            <Column
              selectionMode="multiple"
              headerStyle={{ width: "3rem" }}
            ></Column>
          )}
          <Column field="title" header={titleHeader}></Column>
          <Column field="place_of_origin" header="Origin"></Column>
          <Column field="artist_display" header="Artist"></Column>
          <Column field="inscriptions" header="Inscriptions"></Column>
          <Column field="date_start" header="Start Date"></Column>
          <Column field="date_end" header="End Date"></Column>
        </DataTable>
      </div>
    </div>
  );
}
