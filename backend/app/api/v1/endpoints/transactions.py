import time
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from ....repositories import get_repository
from ....core.deps import require_permissions
from ....models.common import ApiResponse
from ....models.transactions import (
    TransactionsLedgerItem, TransactionsLedgerCreate
)

router = APIRouter(prefix="/transactions", tags=["Transactions & Ledgers"])
ledger_repo = get_repository("transactions_ledger")

@router.get("/ledger", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("PAYMENTLEDGERS_ACCESS", "PAYMENTLEDGEREMPLOYEES_ACCESS", "PAYMENTLEDGERVENDORS_ACCESS", "PAYMENTLEDGERBUYERS_ACCESS", "EXPENSES_ACCESS", "EXPENSEOFFICES_ACCESS", "PAYROLLSALARYPAYMENTS_ACCESS", "PAYROLLSALARYS_ACCESS", "ACCOUNTPAYABLES_ACCESS"))])
def get_ledger(
    ledger_type: Optional[str] = None,
    search: Optional[str] = None,
    status: Optional[str] = None,
    party_id: Optional[str] = None
):
    filters = {}
    if ledger_type and ledger_type != "ALL":
        filters["ledger_type"] = ledger_type
    if status and status != "ALL":
        filters["status"] = status
    if party_id:
        filters["party_id"] = party_id

    records = ledger_repo.get_all(filters=filters if filters else None, limit=500)
    result = []
    for r in records:
        if search:
            s = search.lower()
            if (s not in (r.get("entry_number") or "").lower() and
                s not in (r.get("party_name") or "").lower() and
                s not in (r.get("account_name") or "").lower() and
                s not in (r.get("reference_no") or "").lower()):
                continue
        result.append(TransactionsLedgerItem(**r))
    return ApiResponse(data=result)

@router.get("/employee-ledger", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("PAYMENTLEDGEREMPLOYEES_ACCESS", "PAYMENTLEDGERS_ACCESS"))])
def get_employee_ledger(search: Optional[str] = None):
    return get_ledger(ledger_type="EMPLOYEE", search=search)

@router.get("/vendor-ledger", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("PAYMENTLEDGERVENDORS_ACCESS", "PAYMENTLEDGERS_ACCESS"))])
def get_vendor_ledger(search: Optional[str] = None):
    return get_ledger(ledger_type="VENDOR", search=search)

@router.get("/buyer-ledger", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("PAYMENTLEDGERBUYERS_ACCESS", "PAYMENTLEDGERS_ACCESS"))])
def get_buyer_ledger(search: Optional[str] = None):
    return get_ledger(ledger_type="BUYER", search=search)

@router.get("/supplier-ledger", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("PAYMENTLEDGERVENDORS_ACCESS", "ACCOUNTPAYABLES_ACCESS", "PAYMENTLEDGERS_ACCESS"))])
def get_supplier_ledger(search: Optional[str] = None):
    return get_ledger(ledger_type="SUPPLIER", search=search)

@router.get("/employee-expense", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("EXPENSES_ACCESS", "PAYMENTLEDGEREMPLOYEES_ACCESS", "PAYMENTLEDGERS_ACCESS"))])
def get_employee_expense(search: Optional[str] = None):
    return get_ledger(ledger_type="EMPLOYEE_EXPENSE", search=search)

@router.get("/office-expense", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("EXPENSEOFFICES_ACCESS", "PAYMENTLEDGERS_ACCESS"))])
def get_office_expense(search: Optional[str] = None):
    return get_ledger(ledger_type="OFFICE_EXPENSE", search=search)

@router.get("/salary-payment", response_model=ApiResponse[List[TransactionsLedgerItem]], dependencies=[Depends(require_permissions("PAYROLLSALARYPAYMENTS_ACCESS", "PAYROLLSALARYS_ACCESS", "PAYMENTLEDGERS_ACCESS"))])
def get_salary_payment(search: Optional[str] = None):
    return get_ledger(ledger_type="SALARY_PAYMENT", search=search)

@router.post("/ledger", response_model=ApiResponse[TransactionsLedgerItem], status_code=201, dependencies=[Depends(require_permissions("EXPENSES_CREATE", "EXPENSEOFFICES_CREATE", "PAYMENTTRANSFERFUNDS_CREATE", "PAYMENTWITHDRAWS_CREATE", "PAYMENTCASHDEPOSITS_CREATE", "PAYMENTLEDGERS_ACCESS"))])
def create_ledger_entry(entry_in: TransactionsLedgerCreate):
    ts = int(time.time() * 1000) % 100000
    prefix_map = {
        "GENERAL": "JV",
        "EMPLOYEE": "EMP-TX",
        "VENDOR": "VND-TX",
        "BUYER": "BYR-TX",
        "SUPPLIER": "SUP-TX",
        "EMPLOYEE_EXPENSE": "EXP-EMP",
        "OFFICE_EXPENSE": "EXP-OFF",
        "SALARY_PAYMENT": "SAL-PAY"
    }
    pfx = prefix_map.get(entry_in.ledger_type, "TX")
    entry_number = f"{pfx}-2026-{ts:05d}"
    item_id = f"TX-{ts}"

    balance = entry_in.debit - entry_in.credit

    data = entry_in.model_dump()
    data.update({
        "id": item_id,
        "entry_number": entry_number,
        "balance": balance,
        "status": "POSTED"
    })
    created = ledger_repo.create(data)
    return ApiResponse(data=TransactionsLedgerItem(**created), message="Transaction ledger entry posted successfully")

@router.patch("/ledger/{entry_id}/status", response_model=ApiResponse[TransactionsLedgerItem], dependencies=[Depends(require_permissions("EXPENSES_ACCOUNT_APPROVE", "EXPENSES_ADMIN_APPROVE", "EXPENSEOFFICES_ACCOUNT_APPROVE", "EXPENSEOFFICES_ADMIN_APPROVE", "PAYMENTLEDGERS_ACCESS"))])
def update_ledger_status(entry_id: str, status: str = Query(...)):
    existing = ledger_repo.get_by_id(entry_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Transaction entry not found")
    updated = ledger_repo.update(entry_id, {"status": status})
    return ApiResponse(data=TransactionsLedgerItem(**updated), message=f"Status set to {status}")
