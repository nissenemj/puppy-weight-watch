import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  BookHeart,
  ScanSearch,
  MoveUpRight,
} from "lucide-react";
import { Choices, Sheet } from "./Elements";
import { reactions } from "./field";

const states = reactions.map((r) => r.label);
export function Postures({
  pose,
  onPose,
}: {
  pose: number;
  onPose: (pose: number) => void;
}) {
  const [detail, setDetail] = useState(false);
  const [cue, setCue] = useState(0);
  const data = reactions[pose];
  function pick(p: number) {
    setCue(0);
    onPose(p);
  }
  return (
    <>
      <nav className="so-back" aria-label="Oppaan oikopolut">
        <Link to="/guides">
          <ArrowLeft size={17} aria-hidden /> Takaisin oppaisiin
        </Link>
        <a href="#merkinnat">
          <BookHeart aria-hidden size={18} />
          Päiväkirja
        </a>
      </nav>
      <section className="so-intro" aria-labelledby="social-title">
        <h1 id="social-title">
          Pennun <em>sosiaalistaminen</em>
        </h1>
        <p>Katso, mitä pentu tekee. Valitse lähin asento.</p>
        <Choices
          label="Pennun asento"
          items={states}
          current={pose}
          onPick={pick}
          illustrated
        />
        <div className="so-response">
          <div aria-live="polite" aria-atomic="true">
            <h2>{data.title}</h2>
            <p>
              {data.signs} {data.now}
            </p>
          </div>
          <div className="so-read-actions">
            <Sheet
              title="Lue pennun eleitä"
              description="Yksi ele voi tarkoittaa monta asiaa. Katso koko kehoa, ympäristöä ja muutosta pennun tavalliseen olemukseen."
              open={detail}
              onOpenChange={setDetail}
              trigger={
                <button type="button" className="so-gold">
                  <ScanSearch size={19} aria-hidden /> Tutki eleitä
                </button>
              }
            >
              <Choices
                label="Katso asentoa"
                items={states}
                current={pose}
                onPick={pick}
              />
              <div className={"so-zoom so-drawing so-posture-" + pose}>
                {data.cues.map(([label, , x, y], i) => (
                  <button
                    type="button"
                    key={label}
                    style={{ left: x + "%", top: y + "%" }}
                    aria-label={"Tutki kohtaa " + label.toLocaleLowerCase("fi")}
                    aria-pressed={i === cue}
                    onClick={() => setCue(i)}
                  >
                    <span>{i + 1}</span>
                  </button>
                ))}
              </div>
              <div className="so-annotations">
                {data.cues.map(([label, info], i) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={i === cue}
                    onClick={() => setCue(i)}
                  >
                    <b>{i + 1}</b>
                    <span>
                      <strong>{label}</strong> {info}
                    </span>
                  </button>
                ))}
              </div>
              <p className="so-now" role="status">
                {data.now}
              </p>
              <small>
                Kuvitus on luotu tekoälyllä. Asennot ovat esimerkkejä.
              </small>
            </Sheet>
            <a href="#harjoitus">
              {pose === 0 ? "Harjoittele" : "Myöhemmäksi"}{" "}
              <ArrowDown size={17} aria-hidden />
            </a>
          </div>
        </div>
        <div className="so-index">
          <a href="#kohtaamisia-arjessa">
            Kuvatehtävät <MoveUpRight size={15} aria-hidden />
          </a>
          <a href="#opas">
            Kysymykset <MoveUpRight size={15} aria-hidden />
          </a>
          <a href="#paikalliset-resurssit">
            Pentukurssit <MoveUpRight size={15} aria-hidden />
          </a>
        </div>
      </section>
    </>
  );
}
