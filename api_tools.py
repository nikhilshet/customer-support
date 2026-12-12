"""
HTTP client helpers for the Customer Support API (agent / script use).

Set API_BASE_URL to your deployed URL, e.g. https://your-app.up.railway.app

Requires: pip install requests
"""

from __future__ import annotations

import os
from typing import Any, Optional

import requests

baseUrl = os.getenv("API_BASE_URL", "http://localhost:3000").rstrip("/")

_TIMEOUT = 30


def tool(fn):  # noqa: ANN001 — simple marker for agent frameworks
    """Decorator: expose function name + docstring as a callable tool."""
    fn.__tool__ = True  # type: ignore[attr-defined]
    return fn


@tool
def getHealth():
    """Returns the API health / hello message from the root endpoint."""
    try:
        response = requests.get(f"{baseUrl}/", timeout=_TIMEOUT)
        response.raise_for_status()
        return response.text
    except Exception:
        return {"error": "error"}


@tool
def getOrders(customer_id: int):
    """Returns all orders for a customer."""
    try:
        response = requests.get(
            f"{baseUrl}/orders",
            params={"customerId": customer_id},
            timeout=_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def getOrderByNumber(customer_id: int, order_number: str):
    """Returns a single order by its customer-facing order number."""
    try:
        response = requests.get(
            f"{baseUrl}/orders/{order_number}",
            params={"customerId": customer_id},
            timeout=_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def createOrder(customer_id: int, product_id: int, quantity: int):
    """Creates a new order for a customer and product quantity."""
    try:
        response = requests.post(
            f"{baseUrl}/orders",
            json={
                "customerId": customer_id,
                "productId": product_id,
                "quantity": quantity,
            },
            timeout=_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def cancelOrder(order_id: int):
    """Cancels an order if its status allows cancellation."""
    try:
        response = requests.patch(
            f"{baseUrl}/orders/{order_id}/cancel",
            timeout=_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def returnOrder(order_id: int):
    """Marks an order as returned (shipped or delivered orders only)."""
    try:
        response = requests.patch(
            f"{baseUrl}/orders/{order_id}/return",
            timeout=_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def getProducts():
    """Returns the catalog of all products."""
    try:
        response = requests.get(f"{baseUrl}/products", timeout=_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def getProductById(product_id: int):
    """Returns a single product by its id."""
    try:
        response = requests.get(f"{baseUrl}/products/{product_id}", timeout=_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def createProduct(
    name: str,
    price: float,
    sku: str,
    description: Optional[str] = None,
):
    """Creates a new product in the catalog."""
    try:
        body: dict[str, Any] = {"name": name, "price": price, "sku": sku}
        if description is not None:
            body["description"] = description
        response = requests.post(f"{baseUrl}/products", json=body, timeout=_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def getTickets(customer_id: Optional[int] = None):
    """Returns support tickets, optionally filtered by customer id."""
    try:
        params = {"customerId": customer_id} if customer_id is not None else None
        response = requests.get(f"{baseUrl}/tickets", params=params, timeout=_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def getTicketById(ticket_id: int):
    """Returns a single support ticket by id."""
    try:
        response = requests.get(f"{baseUrl}/tickets/{ticket_id}", timeout=_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def createTicket(
    customer_id: int,
    subject: str,
    description: str,
    order_id: Optional[int] = None,
    priority: Optional[str] = None,
):
    """Creates a new customer support ticket."""
    try:
        body: dict[str, Any] = {
            "customerId": customer_id,
            "subject": subject,
            "description": description,
        }
        if order_id is not None:
            body["orderId"] = order_id
        if priority is not None:
            body["priority"] = priority
        response = requests.post(f"{baseUrl}/tickets", json=body, timeout=_TIMEOUT)
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


@tool
def updateTicket(
    ticket_id: int,
    status: Optional[str] = None,
    priority: Optional[str] = None,
):
    """Updates ticket status and/or priority."""
    try:
        body: dict[str, str] = {}
        if status is not None:
            body["status"] = status
        if priority is not None:
            body["priority"] = priority
        response = requests.patch(
            f"{baseUrl}/tickets/{ticket_id}",
            json=body,
            timeout=_TIMEOUT,
        )
        response.raise_for_status()
        return response.json()
    except Exception:
        return {"error": "error"}


# Register all @tool functions for agent runners
TOOLS = [
    getHealth,
    getOrders,
    getOrderByNumber,
    createOrder,
    cancelOrder,
    returnOrder,
    getProducts,
    getProductById,
    createProduct,
    getTickets,
    getTicketById,
    createTicket,
    updateTicket,
]