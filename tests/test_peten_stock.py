import io
import runpy
import unittest
from pathlib import Path
from xml.sax.saxutils import escape

api = runpy.run_path(str(Path(__file__).resolve().parents[1] / "api/peten-food-offers.py"))
now = 1_800_000_000


def snapshot(sku, status, target=None, sale="", tracked_sku=None):
    if target is None:
        target = f"https://www.petenkoiratarvike.com/tuote/{api['PATHS'][sku]}?pid={sku}"
    link = escape(f"https://pin.petenkoiratarvike.com/t/t?cupa_sku={tracked_sku or sku}&url={target}")
    body = f"""<rss><channel><item><id>{sku}</id><link>{link}</link>
    <availability>{status}</availability><price>50.00 EUR</price>
    <sale_price>{sale}</sale_price></item></channel></rss>"""
    stock = {}
    offers = api["sale_candidates"](io.BytesIO(body.encode()), now, stock)
    return stock, offers


class Stock(unittest.TestCase):
    def test_inventory_is_independent_of_promotions(self):
        for sku in ("214106", "207783"):
            self.assertEqual(snapshot(sku, "in_stock"), ({sku: True}, {}))
            self.assertEqual(snapshot(sku, "out_of_stock", sale="19.50 EUR"), ({sku: False}, {}))
            self.assertEqual(snapshot(sku, "preorder"), ({}, {}))
            self.assertEqual(snapshot(sku, "in_stock", tracked_sku="139342"), ({}, {}))

    def test_multipack_requires_its_own_exact_url(self):
        sku = "1393421393424"
        url = "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-puppy-48x85g-1393421393424"
        self.assertEqual(snapshot(sku, "in_stock", url, "46.44 EUR"),
                         ({sku: True}, {sku: (url, 4644, now + 3600)}))
        self.assertEqual(snapshot(sku, "in_stock", url + "?pid=139342", "46.44 EUR"), ({}, {}))
        self.assertEqual(snapshot("139342", "in_stock", url, "46.44 EUR"), ({}, {}))
