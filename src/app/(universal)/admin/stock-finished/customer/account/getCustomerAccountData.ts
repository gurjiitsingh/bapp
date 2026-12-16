
"use server";

import { getCustomerAccount } from "@/app/(universal)/action/stock-finished/customer/getCutomerAccount";
import { getCustomerLedgerByLimit } from "@/app/(universal)/action/stock-finished/customer/reports/getCustomerLedgerByLimit";
import "server-only";

 

export async function getCustomerAccountData(customerId: string) {
  try {
    const [account, ledger] = await Promise.all([
      getCustomerAccount(customerId),

      getCustomerLedgerByLimit({
        customerId,
      }),
    ]);

    return {
      success: true,
      account,
      transactions: ledger?.transactions || [],
    };
  } catch (error) {
    console.error("Customer account loading error:", error);

    return {
      success: false,
      account: null,
      transactions: [],
    };
  }
}
