"""Public prices for the exact food packages linked by Pentulaskuri."""
import json
import os
import re
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from decimal import Decimal
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from urllib.request import Request, urlopen

PATHS = json.loads((Path(__file__).resolve().parents[1] / "src/features/affiliate/petenFoodPaths.json").read_text())
NAMESPACE = "{http://base.google.com/ns/1.0}"
TTL = 3600
USER_AGENT = "Pentulaskuri/1.0 (+https://www.pentulaskuri.com)"
EURO = r"(\d+(?:[.,]\d{1,2})?)\s*(?:€|EUR)"


def cents(value):
    match = re.fullmatch(EURO, value.strip())
    return int(Decimal(match[1].replace(",", ".")) * 100) if match else None


def sale_candidates(stream, now, stock=None):
    found = {}
    for _, item in ET.iterparse(stream, events=("end",)):
        if item.tag != "item":
            continue
        def field(name):
            return (item.findtext(NAMESPACE + name) or item.findtext(name) or "").strip()
        sku = field("id")
        if sku not in PATHS:
            item.clear()
            continue
        url = f"https://www.petenkoiratarvike.com/tuote/{PATHS[sku]}"
        if sku != "1393421393424":
            url += f"?pid={sku}"
        tracked = parse_qs(urlsplit(field("link")).query)
        if tracked.get("cupa_sku") != [sku] or tracked.get("url") != [url]:
            item.clear()
            continue
        availability = field("availability")
        if stock is not None and availability in ("in_stock", "out_of_stock"):
            stock[sku] = availability == "in_stock"
        if availability == "in_stock":
            normal, sale = cents(field("price")), cents(field("sale_price"))
            until = now + TTL
            window = field("sale_price_effective_date")
            if window:
                try:
                    start, end = [datetime.fromisoformat(x.replace("Z", "+00:00")) for x in window.split("/")]
                    until = min(until, int(end.timestamp())) if start.tzinfo and end.tzinfo and start.timestamp() <= now else 0
                except (ValueError, OverflowError):
                    until = 0
            if normal and sale and 0 < sale < normal and until > now:
                found[sku] = (url, sale, until)
        item.clear()
    return found


def read_price(html, sku, sale, until):
    # The shop renders the selected pack's price panel before its add-to-cart actions.
    # Variant suggestions and JSON-LD elsewhere on the page may show a different price.
    if not re.search(r"Tuotenumero:\s*" + re.escape(sku) + r"\s*<", html):
        return None
    prefix, boundary, _ = html.partition('data-ecom-section="add-to-cart-actions"')
    if not boundary:
        return None
    panel = prefix[prefix.rfind('data-ecom-section="product-details"'):]
    prices = re.findall(r'data-testid="current-price"[^>]*>\s*([^<>]+)<', panel)
    if len(prices) != 1 or cents(prices[0]) != sale:
        return None
    # Require the publicly purchasable variant, rather than a members-only or subscription price.
    for block in re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S):
        doc = json.loads(block)
        if not isinstance(doc, dict):
            continue
        variants = doc.get("hasVariant", []) if doc.get("@type") == "ProductGroup" else [doc]
        in_stock = any(str(v.get("sku")) == sku and isinstance(v.get("offers"), dict)
                       and v["offers"].get("availability") == "https://schema.org/InStock"
                       and v["offers"].get("priceCurrency") == "EUR" for v in variants)
        if in_stock:
            break
    else:
        return None
    region = panel[panel.index('data-testid="current-price"'):]
    if not re.search(r'data-testid="list-price"', region):
        return None
    lowest = re.search(r"Alin hinta viimeisen 30 päivän aikana:\s*(" + EURO + ")", region, re.I)
    unit = re.search(r"(" + EURO + r")\s*/\s*kg", region)
    return {"price": sale, "lowest30": cents(lowest[1]) if lowest else None,
            "perKg": cents(unit[1]) if unit else None, "validUntil": until}


def verified_offer(pair):
    sku, (url, sale, until) = pair
    try:
        with urlopen(Request(url, headers={"User-Agent": USER_AGENT}), timeout=7) as response:
            if response.geturl() != url:
                return sku, None
            html = response.read(3_000_001)
            if len(html) > 3_000_000:
                return sku, None
            return sku, read_price(html.decode(), sku, sale, until)
    except (OSError, ValueError, TimeoutError):
        return sku, None


def snapshot():
    now = int(time.time())
    feed_url = os.environ["PETEN_PRODUCT_FEED_URL"]
    if urlsplit(feed_url).hostname != "secure.adtraction.com" or not feed_url.startswith("https://"):
        raise ValueError("Invalid feed host")
    stock = {}
    with urlopen(Request(feed_url, headers={"User-Agent": USER_AGENT}), timeout=12) as response:
        candidates = sale_candidates(response, now, stock)
    with ThreadPoolExecutor(max_workers=6) as pool:
        offers = {sku: offer for sku, offer in pool.map(verified_offer, candidates.items()) if offer}
    return {"checkedAt": now, "stock": stock, "offers": offers}


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            result = snapshot()
        except (OSError, ValueError, KeyError, ET.ParseError):
            result = None
        self.send_response(200 if result is not None else 503)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "public, max-age=0, must-revalidate")
        self.send_header("Vercel-CDN-Cache-Control", "public, s-maxage=3600" if result is not None else "public, s-maxage=60")
        self.end_headers()
        self.wfile.write(json.dumps(result or {"offers": {}}).encode())
