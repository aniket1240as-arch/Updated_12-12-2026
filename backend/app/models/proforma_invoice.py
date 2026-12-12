from typing import Optional, List, Union
from datetime import datetime
from pydantic import BaseModel, Field

class ProformaInvoiceItemBase(BaseModel):
    product_id: Optional[str] = None
    product_name: str
    unit: str = "MT"
    pcs_bundle: float = 1.0
    quantity: float = 0.0
    total_qty_str: Optional[str] = None
    rate_usd: float = 0.0
    amount_usd: float = 0.0
    remarks: Optional[str] = None

class ProformaInvoiceItemCreate(ProformaInvoiceItemBase):
    pass

class ProformaInvoiceItemResponse(ProformaInvoiceItemBase):
    id: str
    pi_id: str
    created_at: Optional[Union[datetime, str]] = None

class ProformaInvoiceBase(BaseModel):
    pi_no: Optional[str] = None
    date: str
    buyer_id: Optional[str] = None
    buyer_name: str
    buyer_address: Optional[str] = None
    buyer_email: Optional[str] = None
    buyer_phone: Optional[str] = None
    exporter_name: str = "INDIA VIETNAM INTERNATIONAL COMPANY LIMITED"
    exporter_address: Optional[str] = "2ND FLOOR, NO4B.T1 LANDMARK BUILDING, XUAN TAO, BAC TU LIEM, HA NOI CITY VIETNAM. ZIP CODES - 100,000"
    tax_code: Optional[str] = "0105841680"
    bank_name: str = "MB BANK - VND"
    bank_account_name: Optional[str] = "IV INTERNATIONAL COMPANY"
    bank_account_number: Optional[str] = "22010370036880"
    sales_person: Optional[str] = None
    country_origin: str = "VIETNAM"
    country_destination: str = "INDIA"
    final_destination: Optional[str] = "INDIA"
    port_of_loading: Optional[str] = "HAI PHONG PORT"
    port_of_discharge: Optional[str] = "KOLKATA PORT"
    container_type: str = "FCL"
    container_20ft: int = 0
    container_40ft: int = 1
    terms: str = "CIF (COST, INSURANCE, FREIGHT)"
    variation_percent: str = "+-10"
    shipment_from: Optional[str] = None
    shipment_to: Optional[str] = None
    notify_party: Optional[str] = "SAME AS CONSIGNEE"
    notify_text: Optional[str] = "SAME AS CONSIGNEE"
    document_list: Optional[str] = "COMMERCIAL INVOICE, PACKING LIST, BILL OF LADING"
    delivery_terms: Optional[str] = None
    payment_terms: Optional[str] = "100% TTR AGAINST SCAN OF ORIGINAL DOCUMENTS"
    terms_conditions: Optional[str] = None
    remarks: Optional[str] = None
    advance_type: str = "FLAT"
    advance_amount: float = 0.0
    to_be_paid: float = 0.0
    exchange_rate: float = 26244.07
    grand_total_usd: float = 0.0
    grand_total_vnd: float = 0.0
    status: str = "DRAFT"

class ProformaInvoiceCreate(ProformaInvoiceBase):
    items: List[ProformaInvoiceItemCreate] = []

class ProformaInvoiceUpdate(BaseModel):
    date: Optional[str] = None
    buyer_id: Optional[str] = None
    buyer_name: Optional[str] = None
    buyer_address: Optional[str] = None
    buyer_email: Optional[str] = None
    buyer_phone: Optional[str] = None
    exporter_name: Optional[str] = None
    exporter_address: Optional[str] = None
    tax_code: Optional[str] = None
    bank_name: Optional[str] = None
    bank_account_name: Optional[str] = None
    bank_account_number: Optional[str] = None
    sales_person: Optional[str] = None
    country_origin: Optional[str] = None
    country_destination: Optional[str] = None
    final_destination: Optional[str] = None
    port_of_loading: Optional[str] = None
    port_of_discharge: Optional[str] = None
    container_type: Optional[str] = None
    container_20ft: Optional[int] = None
    container_40ft: Optional[int] = None
    terms: Optional[str] = None
    variation_percent: Optional[str] = None
    shipment_from: Optional[str] = None
    shipment_to: Optional[str] = None
    notify_party: Optional[str] = None
    notify_text: Optional[str] = None
    document_list: Optional[str] = None
    delivery_terms: Optional[str] = None
    payment_terms: Optional[str] = None
    terms_conditions: Optional[str] = None
    remarks: Optional[str] = None
    advance_type: Optional[str] = None
    advance_amount: Optional[float] = None
    to_be_paid: Optional[float] = None
    exchange_rate: Optional[float] = None
    grand_total_usd: Optional[float] = None
    grand_total_vnd: Optional[float] = None
    status: Optional[str] = None
    items: Optional[List[ProformaInvoiceItemCreate]] = None

class ProformaInvoiceResponse(ProformaInvoiceBase):
    id: str
    pi_no: str
    created_at: Optional[Union[datetime, str]] = None
    updated_at: Optional[Union[datetime, str]] = None
    items: List[ProformaInvoiceItemResponse] = []
