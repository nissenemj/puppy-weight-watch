import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  PawPrint,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { motion, useReducedMotion } from "framer-motion";
import site from "@/data/sitePages.json";
import { PUPPY_DOG_FOODS } from "@/data/puppyDogFoods";
import { foodRecalls } from "@/data/foodRecalls";
import { getFeedProduct } from "@/features/affiliate/feedProducts";
import { FoodRecallNotice } from "@/components/FoodRecallNotice";
import { trackGrowth } from "@/utils/ga4";
import "./food-tools.css";

function lines(name: string) {
  const result = [""];
  for (const word of name.split(" ")) {
    const row = result.length - 1;
    const next = (result[row] + " " + word).trim();
    if (next.length > 29 && result[row]) result.push(word);
    else result[row] = next;
  }
  return result;
}

// Self-contained artwork and local QR encoding. No external link shortener or image service.
function PrintCard({ name, href }: { name: string; href: string }) {
  const art = useRef<SVGSVGElement>(null);
  const [notice, setNotice] = useState("");
  const [manual, setManual] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const title = lines(name || "Pennun oma ruoka");
  const y = 418 + title.length * 52;
  const height = y + 416;
  async function download() {
    if (!art.current || !href) return;
    setBusy(true);
    try {
      const img = new Image();
      const svg = new XMLSerializer().serializeToString(art.current);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1800;
      canvas.height = height * 2;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error();
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const link = document.createElement("a");
      link.download = "Pentulaskuri-ruokakortti.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      trackGrowth("breeder_card_download");
      setNotice(
        "Kuva on valmis. Tarkista lataukset tai tallenna avautuva kuva.",
      );
    } catch {
      setNotice("Kuvan luonti ei onnistunut. Voit jakaa linkin.");
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      setManual(false);
      setNotice("Linkki kopioitu. Liitä se pentukodin viestiin.");
      trackGrowth("breeder_link_copy");
    } catch {
      setManual(true);
      setNotice("Valitse linkki ja kopioi se käsin.");
    }
  }
  return (
    <div className="pc-print">
      <svg
        ref={art}
        xmlns="http://www.w3.org/2000/svg"
        width={900}
        height={height}
        viewBox={`0 0 900 ${height}`}
        role="img"
        aria-label={
          name
            ? "Pentukodin ruokakortti, " + name
            : "Ruokakortin esikatselu ilman tuotevalintaa"
        }
        fontFamily="Arial, sans-serif"
        fill="#133c31"
      >
        <rect width="900" height={height} fill="#fff9eb" />
        <path d="M0 0H900V317H0Z" fill="#103b31" />
        <circle cx="727" cy="127" r="72" fill="#f3bd76" />
        <path
          d="M0 310Q300 203 424 245T727 190T900 166V317H0Z"
          fill="#5a8471"
        />
        <path
          d="M0 256Q205 223 373 280T705 238T900 228V317H0Z"
          fill="#245745"
        />
        <path
          d="M739 178Q644 195 695 225T554 317H489Q732 250 678 224T739 178"
          fill="#ffdeb4"
        />
        {[586, 635, 779, 836, 878].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x} ${[219, 206, 254, 253, 237][i]}) scale(${[0.8, 0.52, 0.9, 1.26, 0.68][i]})`}
            d="M0 -140L-28 -73H-16L-40 -22H-5V1H5V-22H40L16 -73H28Z"
            fill="#092c26"
          />
        ))}
        <g transform="translate(48,40)" color="#f4cf97">
          <PawPrint size={44} strokeWidth={1.7} />
        </g>
        <text x="109" y="76" fontSize="37" fontWeight="bold" fill="#fff9eb">
          Pentulaskuri
        </text>
        <text
          x="48"
          y="182"
          fontFamily="Georgia, serif"
          fontSize="74"
          fill="#fff9eb"
        >
          Kotona yhdessä.
        </text>
        <text
          x="48"
          y="383"
          fill="#873f27"
          fontSize="27"
          letterSpacing="3"
          fontWeight="bold"
        >
          PENNUN RUOKA
        </text>
        {title.map((line, i) => (
          <text
            key={i}
            x="48"
            y={446 + i * 52}
            fontFamily="Georgia, serif"
            fontSize="46"
          >
            {line}
          </text>
        ))}
        <path d={`M48 ${y + 22}h804`} stroke="#859a8e" strokeWidth="2" />
        <g transform={`translate(48,${y + 62})`}>
          {href ? (
            <QRCodeSVG
                title={"Avaa ruokalaskuri, " + name}
              value={href}
              size={254}
              level="M"
              marginSize={4}
              fgColor="#082f26"
            />
          ) : (
            <rect width="254" height="254" rx="8" fill="#e1e8da" />
          )}
          <text x="292" y="55" fontFamily="Georgia, serif" fontSize="44">
            {href ? "Avaa ruokalaskuri" : "Valitse ensin ruoka"}
          </text>
          <text x="292" y="113" fontSize="32">
            {href ? "Lue koodi kameralla." : "Saat jaettavan QR-koodin."}
          </text>
          <text x="292" y="157" fontSize="32">
            Tarkista tuote ja annos
          </text>
          <text x="292" y="201" fontSize="32">
            omasta pakkauksesta.
          </text>
          <text x="0" y="310" fontWeight="bold" fontSize="32">
            pentulaskuri.com/calculator
          </text>
        </g>
      </svg>
      {href && (
        <>
          <div className="pc-actions">
            <button type="button" onClick={download} disabled={busy}>
              <Download size={19} aria-hidden />
              {busy ? "Valmistellaan…" : "Lataa kuva"}
            </button>
            <button type="button" onClick={copy}>
              {copied ? (
                <motion.span
                  initial={false}
                  animate={{ scale: reduce ? 1 : [0.8, 1] }}
                  transition={{ duration: 0.16 }}
                >
                  <Check size={19} aria-hidden />
                </motion.span>
              ) : (
                <Copy size={19} aria-hidden />
              )}
              Kopioi linkki
            </button>
          </div>
          <p role="status">{notice}</p>
          {manual && (
            <input
              readOnly
              aria-label="Jaettava linkki"
              onFocus={(e) => e.currentTarget.select()}
              value={href}
            />
          )}
          <a
            className="site-link"
            href={href.split("&")[0]}
            target="_blank"
            rel="noopener noreferrer"
          >
            Tarkista linkki uudessa välilehdessä{" "}
            <ArrowUpRight size={17} aria-hidden />
          </a>
        </>
      )}
    </div>
  );
}

export default function BreederCard({ initial }: { initial: string | null }) {
  const [selected, setSelected] = useState(
    () => PUPPY_DOG_FOODS.find((f) => f.id === initial)?.id ?? "",
  );
  const food = PUPPY_DOG_FOODS.find((f) => f.id === selected);
  const product = getFeedProduct(selected)?.url;
  const blocked = foodRecalls[selected] || (product && foodRecalls[product]);
  const href =
    food && !blocked
      ? site.origin +
        "/calculator?" +
        new URLSearchParams({
          ruoka: food.id,
          utm_source: "kasvattaja",
        }).toString()
      : "";
  return (
    <section className="pc-builder" aria-labelledby="pc-title">
      <div className="pc-setup">
        <Link className="site-link" to="/calculator">
          <ArrowLeft size={17} aria-hidden /> Ruokalaskuriin
        </Link>
        <h1 id="pc-title">Ruokakortti pentukotiin</h1>
        <p>
          Valitse pentueen ruoka. Uusi omistaja avaa QR-koodilla saman ruoan
          laskurissa ja valitsee oman pentunsa iän ja painoluokan.
        </p>
        <label>
          Pentueen ruoka
          <select
            value={selected}
            onChange={(event) => {
              setSelected(event.target.value);
              if (event.target.value) trackGrowth("breeder_card_select");
            }}
          >
            <option value="">Valitse tuote pakkauksesta</option>
            {PUPPY_DOG_FOODS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        {food && <FoodRecallNotice foodId={selected} productUrl={product} />}
        {food && !blocked && (
          <p>
            <strong>{food.name}</strong>
          </p>
        )}
        <p>
          Ilmainen kuva ja linkki. Korttiin ei tule pennun tietoja tai valmista
          annosta. Tulosta kuva mukaan pentukansioon tai lähetä linkki
          perheelle.
        </p>
      </div>
      <PrintCard
        key={selected}
        href={href}
        name={href ? (food?.name ?? "") : ""}
      />
      <section className="pc-pilot" aria-labelledby="pc-pilot-title">
        <h2 id="pc-pilot-title">Haluaisitko oman pentuepaketin?</h2>
        <p>
          Suunnittelemme tulostettavaa vihkoa, johon tulisivat kennelin oma
          kansi, ruokakortti, kasvattajan arjen ohjeet ja kahden ensimmäisen
          viikon punnituspohja.
        </p>
        <p>
          Hintaehdotus on 49 € pentueelta. Voit kertoa kiinnostuksestasi
          sitoumuksetta. Kyseessä on kysely, eikä siitä synny tilausta tai
          maksua.
        </p>
        <Link
          className="site-link"
          to="/contact?aihe=pentuepaketti"
          onClick={() => trackGrowth("breeder_pilot_open")}
        >
          Kerro, mitä tarvitsisit <ArrowUpRight size={18} aria-hidden />
        </Link>
      </section>
    </section>
  );
}
