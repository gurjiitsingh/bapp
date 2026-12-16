
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Users,
  Wallet,
  Loader2,
} from "lucide-react";

import { Input } from "@/components/ui/input";

import { WholeCustomerType } from "@/lib/types/WholeSaleCustomerType";



import CustomerAccountView from "./CustomerAccountView";
import { getCustomerAccountData } from "./getCustomerAccountData";
import { DistributionRoute } from "@/app/(universal)/action/distribution/sale-route/getRoutes";

type Props = {
  customers: WholeCustomerType[];
  routes: DistributionRoute[];
  initialRouteId?: string;
};

export default function CustomerLedgerWorkspace({
  customers,
  routes,
  initialRouteId = "ALL",
}: Props) {

  const [search, setSearch] = useState("");
const [selectedRouteId, setSelectedRouteId] = useState(initialRouteId);
  // ALL, NO_ROUTE, or actual route ID
 


  const [selectedCustomer, setSelectedCustomer] =
    useState<WholeCustomerType | null>(null);

  const [account, setAccount] = useState<any>(null);

  const [transactions, setTransactions] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  // Prevent older requests from replacing newer selections.
  const requestId = useRef(0);

  // =====================================================
  // SEARCH FILTER
  // =====================================================

  // =====================================================
  // SEARCH + ROUTE FILTER
  // =====================================================

  const filteredCustomers = useMemo(() => {

    const query = search.toLowerCase().trim();

    let result = customers;

    // ROUTE FILTER
    if (selectedRouteId === "NO_ROUTE") {

      result = result.filter(
        (item) => !item.routeId
      );

    } else if (selectedRouteId !== "ALL") {

      result = result.filter(
        (item) => item.routeId === selectedRouteId
      );

    }

    // SEARCH FILTER
    if (!query) return result;

    return result.filter((item) => {

      return (
        item.companyName?.toLowerCase().includes(query) ||
        item.contactPerson?.toLowerCase().includes(query) ||
        item.phone?.toLowerCase().includes(query) ||
        item.city?.toLowerCase().includes(query)
      );

    });

  }, [customers, search, selectedRouteId]);

  // =====================================================
  // SELECT CUSTOMER AND LOAD ACCOUNT
  // =====================================================

  async function handleSelectCustomer(
    customer: WholeCustomerType
  ) {
    if (!customer.id) return;

    const currentRequest = ++requestId.current;

    setSelectedCustomer(customer);

    setAccount(null);
    setTransactions([]);

    setLoading(true);

    try {
      // Call server action.
      // Firebase Admin executes only on the server.

      const result = await getCustomerAccountData(
        customer.id
      );

      // Ignore outdated requests.
      if (currentRequest !== requestId.current) return;

      if (!result.success) {
        setAccount(null);
        setTransactions([]);
        return;
      }

      setAccount(result.account);

      setTransactions(result.transactions || []);

    } catch (error) {
      console.error(
        "Customer account loading error:",
        error
      );

      if (currentRequest === requestId.current) {
        setAccount(null);
        setTransactions([]);
      }

    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }

  // =====================================================
  // CLEANUP
  // =====================================================

  useEffect(() => {
    return () => {
      requestId.current++;
    };
  }, []);

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-5 items-start">

      {/* =========================================
          LEFT COLUMN - CUSTOMER LIST
      ========================================= */}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

        {/* HEADER */}

        <div className="p-4 border-b border-gray-100 bg-slate-50">

          <div className="flex items-center justify-between mb-3">

            <div>
              <h2 className="font-bold text-gray-800">
                Customers
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                Select an account
              </p>
            </div>

            <div className="h-9 w-9 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700">
              <Users size={19} />
            </div>

          </div>

             {/* ROUTE FILTER */}

          <div className="mt-3">

            <label className="text-xs font-semibold text-gray-600 mb-1.5 block">
              Filter by Distribution Route
            </label>

            <select
              value={selectedRouteId}
              onChange={(e) => setSelectedRouteId(e.target.value)}
              className="
      w-full
      h-10
      mb-3
      rounded-xl
      border
      border-gray-200
      bg-white
      px-3
      text-sm
      text-gray-700
      outline-none
      focus:border-blue-400
      focus:ring-2
      focus:ring-blue-100
    "
            >

              <option value="ALL">
                All Customers
              </option>

              <option value="NO_ROUTE">
                No Route - Customer Pickup
              </option>

              {routes.map((route) => (

                <option
                  key={route.id}
                  value={route.id}
                >
                  {route.routeCode} - {route.routeName}
                  {route.status === "INACTIVE" ? " (Inactive)" : ""}
                </option>

              ))}

            </select>

          </div>

          {/* SEARCH */}

          <div className="relative">

            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer..."
              className="pl-9 h-10 rounded-xl bg-white"
            />

          </div>


       


          {/* CUSTOMER COUNT */}

          <div className="flex items-center justify-between mt-3">

            <p className="text-xs text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-800">
                {filteredCustomers.length}
              </span>{" "}
              of {customers.length} customers
            </p>

            {(selectedRouteId !== "ALL" || search) && (

              <button
                type="button"
                onClick={() => {
                  setSelectedRouteId("ALL");
                  setSearch("");
                }}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                Clear
              </button>

            )}

          </div>

          

        </div>

        {/* CUSTOMER LIST */}

        <div className="max-h-[calc(100vh-260px)] min-h-[300px] overflow-y-auto">

          {filteredCustomers.length > 0 ? (

            filteredCustomers.map((customer) => {

              const isSelected =
                selectedCustomer?.id === customer.id;

              return (

                <button
                  key={customer.id}
                  type="button"
                  onClick={() =>
                    handleSelectCustomer(customer)
                  }
                  disabled={loading && isSelected}
                  className={`w-full text-left p-3 border-b border-gray-100 transition-all
                    ${isSelected
                      ? "bg-blue-50 border-l-4 border-l-blue-600"
                      : "hover:bg-slate-50 border-l-4 border-l-transparent"
                    }`}
                >

                  <div className="flex items-center gap-3">

                    {/* AVATAR */}

                    <div
                      className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center font-bold text-sm
                        ${isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-600"
                        }`}
                    >
                      {(
                        customer.companyName ||
                        customer.contactPerson ||
                        "C"
                      )
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    {/* CUSTOMER DETAILS */}

                    <div className="min-w-0 flex-1">

                      <p
                        className={`text-sm font-semibold truncate ${isSelected
                            ? "text-blue-800"
                            : "text-gray-800"
                          }`}
                      >
                        {customer.companyName ||
                          customer.contactPerson ||
                          "Unnamed Customer"}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {customer.phone || "No phone number"}
                      </p>

                    </div>

                    {/* SELECTED INDICATOR */}

                    {isSelected && (
                      <Wallet
                        size={17}
                        className="text-blue-600 shrink-0"
                      />
                    )}

                  </div>

                </button>

              );

            })

          ) : (

            <div className="p-10 text-center">

              <Search
                className="mx-auto text-gray-300 mb-3"
                size={28}
              />

              <p className="text-sm font-medium text-gray-600">
                No customers found
              </p>

            </div>

          )}

        </div>

      </div>

      {/* =========================================
          RIGHT COLUMN - CUSTOMER ACCOUNT
      ========================================= */}

      <div className="min-w-0">

        {/* NO CUSTOMER SELECTED */}

        {!selectedCustomer ? (

          <div className="min-h-[450px] bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center p-8">

            <div className="h-20 w-20 rounded-2xl bg-blue-50 flex items-center justify-center mb-5">
              <Wallet
                size={36}
                className="text-blue-600"
              />
            </div>

            <h2 className="text-lg font-bold text-gray-800">
              Select a Customer
            </h2>

            <p className="text-sm text-gray-500 mt-2 max-w-sm">
              Choose a customer from the left panel to
              view their account, outstanding balance
              and transaction history.
            </p>

          </div>

        ) : loading ? (

          /* LOADING */

          <div className="min-h-[450px] bg-white rounded-2xl border border-gray-200 flex flex-col items-center justify-center">

            <Loader2
              size={35}
              className="animate-spin text-blue-600"
            />

            <p className="mt-4 text-sm font-medium text-gray-600">
              Loading customer account...
            </p>

            <p className="text-xs text-gray-400 mt-1">
              {selectedCustomer.companyName ||
                selectedCustomer.contactPerson}
            </p>

          </div>

        ) : account ? (

          /* CUSTOMER ACCOUNT VIEW */

          <CustomerAccountView
            account={account}
            customerId={selectedCustomer.id}
            initialTransactions={transactions}
          />

        ) : (

          /* ACCOUNT NOT AVAILABLE */

          <div className="min-h-[300px] bg-white rounded-2xl border border-gray-200 flex flex-col items-center justify-center p-8 text-center">

            <Wallet
              size={35}
              className="text-gray-300 mb-3"
            />

            <h3 className="font-semibold text-gray-700">
              Account not available
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Could not load the account for this customer.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}
