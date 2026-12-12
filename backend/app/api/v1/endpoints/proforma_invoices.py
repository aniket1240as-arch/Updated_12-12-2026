import time
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from ....repositories import get_repository
from ....core.deps import require_permissions
from ....models.common import ApiResponse
from ....models.proforma_invoice import (
    ProformaInvoiceCreate, ProformaInvoiceUpdate, ProformaInvoiceResponse,
    ProformaInvoiceItemCreate, ProformaInvoiceItemResponse
)

router = APIRouter(prefix="/proforma-invoices", tags=["Proforma Invoices"])
pi_repo = get_repository("proforma_invoices")
pi_items_repo = get_repository("proforma_invoice_items")

@router.get("", response_model=ApiResponse[List[ProformaInvoiceResponse]], dependencies=[Depends(require_permissions("EXPORTPIS_ACCESS", "EXPORTPIS_CONFIRM_ACCESS", "EXPORTPIPURCHASES_ACCESS", "SALESORDERS_ACCESS"))])
def get_proforma_invoices(
    status: Optional[str] = None,
    buyer_id: Optional[str] = None,
    search: Optional[str] = None
):
    filters = {}
    if status and status != "ALL":
        filters["status"] = status
    if buyer_id:
        filters["buyer_id"] = buyer_id

    pis = pi_repo.get_all(filters=filters if filters else None, limit=300)
    result = []
    for pi in pis:
        if search:
            s = search.lower()
            if (s not in (pi.get("pi_no") or "").lower() and
                s not in (pi.get("buyer_name") or "").lower() and
                s not in (pi.get("sales_person") or "").lower()):
                continue

        items = pi_items_repo.get_all(filters={"pi_id": pi["id"]}, limit=100)
        pi_data = ProformaInvoiceResponse(
            **pi,
            items=[ProformaInvoiceItemResponse(**i) for i in items]
        )
        result.append(pi_data)
    return ApiResponse(data=result)

@router.get("/{pi_id}", response_model=ApiResponse[ProformaInvoiceResponse], dependencies=[Depends(require_permissions("EXPORTPIS_ACCESS", "EXPORTPIS_CONFIRM_ACCESS", "EXPORTPIPURCHASES_ACCESS", "SALESORDERS_ACCESS"))])
def get_proforma_invoice(pi_id: str):
    pi = pi_repo.get_by_id(pi_id)
    if not pi:
        # Search by pi_no
        all_pis = pi_repo.get_all(filters={"pi_no": pi_id}, limit=1)
        if all_pis:
            pi = all_pis[0]
        else:
            raise HTTPException(status_code=404, detail=f"Proforma Invoice {pi_id} not found")

    items = pi_items_repo.get_all(filters={"pi_id": pi["id"]}, limit=100)
    return ApiResponse(data=ProformaInvoiceResponse(
        **pi,
        items=[ProformaInvoiceItemResponse(**i) for i in items]
    ))

@router.post("", response_model=ApiResponse[ProformaInvoiceResponse], status_code=201, dependencies=[Depends(require_permissions("EXPORTPIS_CREATE"))])
def create_proforma_invoice(pi_in: ProformaInvoiceCreate):
    ts = int(time.time() * 1000) % 100000
    pi_id = f"PI-{ts}"
    pi_no = pi_in.pi_no or f"EXP/IV/ES/2026-{ts % 1000:03d}"

    # Calculate item totals
    grand_total_usd = 0.0
    item_records = []
    for idx, item in enumerate(pi_in.items):
        item_amount = item.amount_usd or (item.quantity * item.rate_usd)
        grand_total_usd += item_amount
        item_id = f"PII-{ts}-{idx + 1}"
        item_records.append({
            "id": item_id,
            "pi_id": pi_id,
            "product_id": item.product_id,
            "product_name": item.product_name,
            "unit": item.unit,
            "pcs_bundle": item.pcs_bundle,
            "quantity": item.quantity,
            "total_qty_str": item.total_qty_str or f"{item.quantity:.2f} {item.unit}",
            "rate_usd": item.rate_usd,
            "amount_usd": round(item_amount, 2),
            "remarks": item.remarks,
        })

    rate = pi_in.exchange_rate or 26244.07
    grand_total_vnd = round(grand_total_usd * rate, 2)
    to_be_paid = grand_total_usd - (pi_in.advance_amount or 0.0)

    pi_data = pi_in.model_dump(exclude={"items"})
    pi_data.update({
        "id": pi_id,
        "pi_no": pi_no,
        "grand_total_usd": round(grand_total_usd, 2),
        "grand_total_vnd": grand_total_vnd,
        "to_be_paid": round(to_be_paid, 2),
    })

    created_pi = pi_repo.create(pi_data)
    created_items = []
    for rec in item_records:
        created_items.append(pi_items_repo.create(rec))

    return ApiResponse(
        data=ProformaInvoiceResponse(
            **created_pi,
            items=[ProformaInvoiceItemResponse(**i) for i in created_items]
        ),
        message="Proforma Invoice generated successfully"
    )

@router.put("/{pi_id}", response_model=ApiResponse[ProformaInvoiceResponse], dependencies=[Depends(require_permissions("EXPORTPIS_EDIT"))])
def update_proforma_invoice(pi_id: str, updates: ProformaInvoiceUpdate):
    existing = pi_repo.get_by_id(pi_id)
    if not existing:
        raise HTTPException(status_code=404, detail=f"Proforma Invoice {pi_id} not found")

    up_data = updates.model_dump(exclude_unset=True, exclude={"items"})
    if updates.items is not None:
        # Recreate items
        old_items = pi_items_repo.get_all(filters={"pi_id": pi_id}, limit=200)
        for oi in old_items:
            pi_items_repo.delete(oi["id"])

        grand_total_usd = 0.0
        ts = int(time.time() * 1000) % 100000
        new_items = []
        for idx, item in enumerate(updates.items):
            item_amount = item.amount_usd or (item.quantity * item.rate_usd)
            grand_total_usd += item_amount
            rec = {
                "id": f"PII-{ts}-{idx + 1}",
                "pi_id": pi_id,
                "product_id": item.product_id,
                "product_name": item.product_name,
                "unit": item.unit,
                "pcs_bundle": item.pcs_bundle,
                "quantity": item.quantity,
                "total_qty_str": item.total_qty_str or f"{item.quantity:.2f} {item.unit}",
                "rate_usd": item.rate_usd,
                "amount_usd": round(item_amount, 2),
                "remarks": item.remarks,
            }
            new_items.append(pi_items_repo.create(rec))
        up_data["grand_total_usd"] = round(grand_total_usd, 2)
        rate = up_data.get("exchange_rate") or existing.get("exchange_rate") or 26244.07
        up_data["grand_total_vnd"] = round(grand_total_usd * rate, 2)
        adv = up_data.get("advance_amount", existing.get("advance_amount", 0.0))
        up_data["to_be_paid"] = round(grand_total_usd - adv, 2)

    updated = pi_repo.update(pi_id, up_data)
    items = pi_items_repo.get_all(filters={"pi_id": pi_id}, limit=100)
    return ApiResponse(
        data=ProformaInvoiceResponse(
            **updated,
            items=[ProformaInvoiceItemResponse(**i) for i in items]
        ),
        message="Proforma Invoice updated successfully"
    )

@router.patch("/{pi_id}/status", response_model=ApiResponse[ProformaInvoiceResponse], dependencies=[Depends(require_permissions("EXPORTPIS_CONFIRM_ACCESS", "EXPORTPIS_EDIT", "EXPORTSALESPIS_CLOSE_SHORT"))])
def update_pi_status(pi_id: str, status: str = Query(...)):
    existing = pi_repo.get_by_id(pi_id)
    if not existing:
        raise HTTPException(status_code=404, detail=f"Proforma Invoice {pi_id} not found")

    updated = pi_repo.update(pi_id, {"status": status})
    items = pi_items_repo.get_all(filters={"pi_id": pi_id}, limit=100)
    return ApiResponse(
        data=ProformaInvoiceResponse(
            **updated,
            items=[ProformaInvoiceItemResponse(**i) for i in items]
        ),
        message=f"Status transitioned to {status}"
    )

@router.delete("/{pi_id}", dependencies=[Depends(require_permissions("EXPORTPIS_DELETE"))])
def delete_proforma_invoice(pi_id: str):
    existing = pi_repo.get_by_id(pi_id)
    if not existing:
        raise HTTPException(status_code=404, detail=f"Proforma Invoice {pi_id} not found")
    items = pi_items_repo.get_all(filters={"pi_id": pi_id}, limit=100)
    for i in items:
        pi_items_repo.delete(i["id"])
    pi_repo.delete(pi_id)
    return ApiResponse(data={"deleted": True}, message=f"Proforma invoice {pi_id} deleted")
