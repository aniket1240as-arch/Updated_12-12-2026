from typing import Optional, List, Union
from datetime import datetime
from pydantic import BaseModel, Field

class TransactionsLedgerItem(BaseModel):
    id: str
    entry_number: str
    date: str
    ledger_type: str  # GENERAL, EMPLOYEE, VENDOR, BUYER, SUPPLIER, EMPLOYEE_EXPENSE, OFFICE_EXPENSE, SALARY_PAYMENT
    account_code: Optional[str] = None
    account_name: str
    party_id: Optional[str] = None
    party_name: Optional[str] = None
    reference_no: Optional[str] = None
    debit: float = 0.0
    credit: float = 0.0
    balance: float = 0.0
    currency: str = "USD"
    status: str = "POSTED"
    remarks: Optional[str] = None
    created_at: Optional[Union[datetime, str]] = None

class TransactionsLedgerCreate(BaseModel):
    date: str
    ledger_type: str
    account_code: Optional[str] = None
    account_name: str
    party_id: Optional[str] = None
    party_name: Optional[str] = None
    reference_no: Optional[str] = None
    debit: float = 0.0
    credit: float = 0.0
    currency: str = "USD"
    remarks: Optional[str] = None

class AccountsPaymentItem(BaseModel):
    id: str
    payment_no: str
    type: str  # IMPORT_EXPENSE, EXPORT_EXPENSE, INVOICE_RECEIVABLE, ADVANCE_PI, PURCHASE_PAYABLE, ADVANCE_PO, TRUCKING_PAYMENT, CONTAINER_PAYMENT
    direction: str  # INFLOW, OUTFLOW
    date: str
    party_name: str
    reference_no: Optional[str] = None
    amount: float = 0.0
    currency: str = "USD"
    exchange_rate: float = 1.0
    bank_name: Optional[str] = "MB BANK - VND"
    payment_mode: str = "WIRE_TRANSFER"
    status: str = "CONFIRMED"
    remarks: Optional[str] = None
    created_at: Optional[Union[datetime, str]] = None

class AccountsPaymentCreate(BaseModel):
    type: str
    direction: str
    date: str
    party_name: str
    reference_no: Optional[str] = None
    amount: float = 0.0
    currency: str = "USD"
    exchange_rate: float = 1.0
    bank_name: Optional[str] = "MB BANK - VND"
    payment_mode: str = "WIRE_TRANSFER"
    status: str = "CONFIRMED"
    remarks: Optional[str] = None
