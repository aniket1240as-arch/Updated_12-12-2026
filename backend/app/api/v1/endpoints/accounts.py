import time
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from ....repositories import get_repository
from ....core.deps import require_permissions
from ....models.common import ApiResponse
from ....models.transactions import (
    AccountsPaymentItem, AccountsPaymentCreate
)

router = APIRouter(prefix="/accounts", tags=["Accounts & Payments"])
payments_repo = get_repository("accounts_payments")

@router.get("/payments", response_model=ApiResponse[List[AccountsPaymentItem]], dependencies=[Depends(require_permissions("ACCOUNTDASHBOARDS_ACCESS", "CFODASHBOARDS_ACCESS", "ACCOUNTS_EXPORT_EXPENSES_ACCESS", "ACCOUNTS_EXPORT_INVOICE_RECEIVABLE_ACCESS", "ACCOUNTS_EXPORT_ADVANCE_PAYMENT_PI_ACCESS", "ACCOUNTS_EXPORT_PURCHASE_PAYABLE_ACCESS", "ACCOUNTS_EXPORT_ADVANCE_PAYMENT_PO_ACCESS", "ACCOUNTS_EXPORT_TRUCKING_PAYMENT_ACCESS", "ACCOUNTS_EXPORT_CONTAINER_PAYMENT_ACCESS", "ACCOUNTS_EXPORT_ALL_PAYMENT_ACCESS", "EXPORTPIEXPENSES_ACCESS", "ACCOUNTPAYABLES_ACCESS", "ACCOUNTRECEIVABLES_ACCESS"))])
def get_payments(
    type: Optional[str] = None,
    direction: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None
):
    filters = {}
    if type and type != "ALL":
        filters["type"] = type
    if direction and direction != "ALL":
        filters["direction"] = direction
    if status and status != "ALL":
        filters["status"] = status

    records = payments_repo.get_all(filters=filters if filters else None, limit=500)
    result = []
    for r in records:
        if search:
            s = search.lower()
            if (s not in (r.get("payment_no") or "").lower() and
                s not in (r.get("party_name") or "").lower() and
                s not in (r.get("reference_no") or "").lower() and
                s not in (r.get("bank_name") or "").lower()):
                continue
        result.append(AccountsPaymentItem(**r))
    return ApiResponse(data=result)

@router.post("/payments", response_model=ApiResponse[AccountsPaymentItem], status_code=201, dependencies=[Depends(require_permissions("EXPENSES_CREATE", "EXPENSES_ACCOUNT_APPROVE", "EXPORTPOADVANCEPAYMENTS_PAYMENT_CREATE", "EXPORTPITRUCKINGPAYMENTS_PAYMENT_CREATE", "EXPORTCONTAINERPAYMENTS_PAYMENT_CREATE", "EXPORTPIEXPENSES_CREATE", "PAYMENTPAYEES_CREATE", "ACCOUNTS_EXPORT_ALL_PAYMENT_ACCESS"))])
def create_payment(payment_in: AccountsPaymentCreate):
    ts = int(time.time() * 1000) % 100000
    pfx_map = {
        "EXPORT_EXPENSE": "EXP-PAY",
        "IMPORT_EXPENSE": "IMP-PAY",
        "INVOICE_RECEIVABLE": "REC-PAY",
        "ADVANCE_PI": "ADV-PI",
        "PURCHASE_PAYABLE": "PUR-PAY",
        "ADVANCE_PO": "ADV-PO",
        "TRUCKING_PAYMENT": "TRK-PAY",
        "CONTAINER_PAYMENT": "CNT-PAY"
    }
    pfx = pfx_map.get(payment_in.type, "PAY")
    payment_no = f"{pfx}-2026-{ts:05d}"
    item_id = f"PAY-{ts}"

    data = payment_in.model_dump()
    data.update({
        "id": item_id,
        "payment_no": payment_no,
    })
    created = payments_repo.create(data)
    return ApiResponse(data=AccountsPaymentItem(**created), message="Payment record created successfully")

@router.patch("/payments/{payment_id}/status", response_model=ApiResponse[AccountsPaymentItem], dependencies=[Depends(require_permissions("EXPENSES_ACCOUNT_APPROVE", "EXPENSES_ADMIN_APPROVE", "EXPORTPOADVANCEPAYMENTS_ACCOUNT_APPROVE", "EXPORTPITRUCKINGPAYMENTS_ACCOUNT_APPROVE", "EXPORTCONTAINERPAYMENTS_ACCOUNT_APPROVE", "EXPORTPIEXPENSES_CONFIRM_ACCESS", "ACCOUNTS_EXPORT_ALL_PAYMENT_ACCESS"))])
def update_payment_status(payment_id: str, status: str = Query(...)):
    existing = payments_repo.get_by_id(payment_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Payment record not found")
    updated = payments_repo.update(payment_id, {"status": status})
    return ApiResponse(data=AccountsPaymentItem(**updated), message=f"Payment status changed to {status}")
