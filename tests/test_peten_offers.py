import io
import runpy
import unittest
from pathlib import Path
from xml.sax.saxutils import escape

api = runpy.run_path(str(Path(__file__).resolve().parents[1] / "api/peten-food-offers.py"))
now = 1_800_000_000
sku = "155927"
dest = f"https://www.petenkoiratarvike.com/tuote/{api['PATHS'][sku]}?pid={sku}"


def candidates(stock="in_stock", sale="20.79 EUR", link=dest, end=""):
    track = escape(f"https://pin.petenkoiratarvike.com/t/t?cupa_sku={sku}&url={link}")
    body = f"""<rss xmlns:g="http://base.google.com/ns/1.0"><channel><item><g:id>{sku}</g:id>
    <link>{track}</link><g:availability>{stock}</g:availability><g:price>25.99 EUR</g:price>
    <g:sale_price>{sale}</g:sale_price><g:sale_price_effective_date>{end}</g:sale_price_effective_date>
    </item></channel></rss>"""
    return api["sale_candidates"](io.BytesIO(body.encode()), now)


class Prices(unittest.TestCase):
    def test_exact_available_active_package_only(self):
        self.assertIn(sku, candidates())
        self.assertFalse(candidates(stock="out_of_stock"))
        self.assertFalse(candidates(sale="25.99 EUR"))
        self.assertFalse(candidates(link=dest.replace(sku, "155928")))
        self.assertFalse(candidates(end="2025-01-01T00:00:00Z/2025-01-31T23:59:59Z"))
        self.assertFalse(candidates(end="invalid"))

    def test_matches_selected_pack_price_and_stock(self):
        html = '''<script type="application/ld+json">{"@type":"Product","sku":"155927","offers":{
        "availability":"https://schema.org/InStock","priceCurrency":"EUR"}}</script>
        <div>Tuotenumero: 155927</div><div data-ecom-section="product-details">
        <h3 data-testid="current-price">20.79 €</h3><s data-testid="list-price">25.99 €</s>
        <span>5.20 € / kg</span><p>Alin hinta viimeisen 30 päivän aikana: 20.79 €</p></div>
        <div data-ecom-section="add-to-cart-actions">'''
        parse = api["read_price"]
        self.assertEqual(parse(html, sku, 2079, now), {"price":2079,"perKg":520,"lowest30":2079,"validUntil":now})
        self.assertIsNone(parse(html, "155928", 2079, now))
        self.assertIsNone(parse(html, sku, 2059, now))
        self.assertIsNone(parse(html.replace("InStock","OutOfStock"), sku, 2079, now))
        self.assertIsNone(parse(html.replace("current-price","other-price"), sku, 2079, now))

if __name__ == "__main__":
    unittest.main()
