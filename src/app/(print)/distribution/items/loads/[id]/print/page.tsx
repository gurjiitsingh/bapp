
 

import { getVehicleLoadsByTrip } from "@/app/(universal)/action/production/distribution/vehicleLoad/getVehicleLoadsByTripAndVehicle";
  import AutoPrint from "./AutoPrint";
import "./print.css";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

function formatDate(value: any) {
  if (!value) return "-";

  const date = value?.toDate
    ? value.toDate()
    : new Date(value);

  if (isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-IN");
}

export default async function Page({ params }: Props) {
  const { id } = await params;

  const report = await getVehicleLoadsByTrip(id);
console.log("log--------------------------", report)
const sortedItems = [...(report?.items ?? [])].sort((a, b) => {
  const orderA = Number(a.sortOrder ?? 0);
  const orderB = Number(b.sortOrder ?? 0);

  // Products with sortOrder come first
  if (orderA !== 0 && orderB === 0) return -1;
  if (orderB !== 0 && orderA === 0) return 1;

  // Both have sortOrder
  if (orderA !== 0 && orderB !== 0) {
    return orderA - orderB;
  }

  // Both have no sortOrder: alphabetical
  return (a.productName ?? "").localeCompare(
    b.productName ?? "",
    undefined,
    { sensitivity: "base" }
  );
});
 

  if (!report) {
    return (
      <div className="p-6">
        No vehicle loads found for this trip.
      </div>
    );
  }

  return (
    <div className="print-page">
      <AutoPrint />

      <div className="report">

        {/* HEADER */}
        <div className="header w-full">
          <div className="w-full flex justify-between">

            <div>
              <h1>Vehicle Trip Load Report</h1>

              <p className="meta-line">
                <strong>Trip ID:</strong> {report.tripId}
              </p>

              <p className="meta-line">
                <strong>Total Loads:</strong> {report.totalLoads}
              </p>

              <p className="meta-line">
                <strong>Load Dates:</strong>{" "}
                {report.loads.length > 0
                  ? `${formatDate(
                      report.loads[0].createdAt
                    )} - ${formatDate(
                      report.loads[report.loads.length - 1].createdAt
                    )}`
                  : "-"}
              </p>
            </div>

            <div className="info-row">

              <div>
                <span className="label">Vehicle:</span>
                <span className="value">
                  {report.vehicleName}
                </span>
              </div>

              <div>
                <span className="value">
                  {report.responsiblePerson || "-"}
                </span>
              </div>

              <div>
                <span className="value">
                  {report.locationCode || "-"}
                </span>
              </div>

            </div>
          </div>
        </div>

        {/* LOAD NUMBERS */}
        <div className="mb-3">
          <strong>Included Load Numbers:</strong>{" "}
          {report.loads.map((load) => load.loadId).join(", ")}
        </div>

        {/* CONSOLIDATED PRODUCT TABLE */}
      {/* CONSOLIDATED PRODUCT TABLE */}
{/* CONSOLIDATED PRODUCT TABLE - TWO COLUMNS */}

{(() => {
  const half = Math.ceil(sortedItems.length / 2);

  return (
    <table className="report-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Product</th>
          <th className="text-right">Qty</th>

          <th>#</th>
          <th>Product</th>
          <th className="text-right">Qty</th>
        </tr>
      </thead>

      <tbody>
        {Array.from({ length: half }).map((_, index) => {
          const leftItem = sortedItems[index];
          const rightItem = sortedItems[index + half];

          return (
            <tr key={index}>
              {/* Left column */}
              <td>{leftItem ? index + 1 : ""}</td>
              <td>{leftItem?.productName || ""}</td>
              <td className="text-right">
                {leftItem?.quantity ?? ""}
              </td>

              {/* Right column */}
              <td>{rightItem ? index + half + 1 : ""}</td>
              <td>{rightItem?.productName || ""}</td>
              <td className="text-right">
                {rightItem?.quantity ?? ""}
              </td>
            </tr>
          );
        })}
      </tbody>

      <tfoot>
        <tr>
          <td colSpan={2}>
            <strong>Total</strong>
          </td>

          <td className="text-right">
            <strong>{report.totalQuantity}</strong>
          </td>

          <td colSpan={3}></td>
        </tr>
      </tfoot>
    </table>
  );
})()}

        {/* REMARKS */}
        {report.remarks.length > 0 && (
          <div className="remarks">
            <div className="remarks-title">
              Remarks
            </div>

            {report.remarks.map((remark, index) => (
              <p key={index}>{remark}</p>
            ))}
          </div>
        )}

        {/* SIGNATURES */}
        <div className="signature-row">

          <div className="signature-box">
            <div className="line" />
            <div className="label">Prepared By</div>
          </div>

          <div className="signature-box">
            <div className="line" />
            <div className="label">Vehicle Incharge</div>
          </div>

          <div className="signature-box">
            <div className="line" />
            <div className="label">Manager</div>
          </div>

        </div>

      </div>
    </div>
  );
}
