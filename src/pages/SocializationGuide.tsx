import { useUser } from "@/contexts/UserContext";
import {
  useGuideAccount,
  AccountContext,
} from "@/features/socialization/useGuideAccount";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SocializationPhotos from "@/components/SocializationPhotos";
import { Postures } from "@/features/socialization/Postures";
import { reach } from "@/features/socialization/scroll";
import { Practice } from "@/features/socialization/Practice";
import { Diary } from "@/features/socialization/Diary";
import { prefix, readEntries } from "@/features/socialization/log";
import { openPractice, type ExerciseId } from "@/features/socialization/field";
import ReadMore from "@/features/socialization/ReadMore";
import "@/styles/socialization-photos.css";

export default function SocializationGuide() {
  const { loading, user } = useUser();
  if (loading) return <p role="status">Avataan opasta…</p>;
  const owner = user && !user.is_anonymous ? user.id : "";
  return <Guide key={owner} owner={owner} />;
}
function Guide({ owner }: { owner: string }) {
  const account = useGuideAccount(owner);
  const { hash, search } = useLocation();
  const navigate = useNavigate();
  const [pose, setPose] = useState(0);
  const [session, setSession] = useState(() => openPractice("passerby"));
  const [log, setLog] = useState(readEntries);
  const [filter, setFilter] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(hash === "#merkinnat");
  const refresh = useCallback(() => setLog(readEntries()), []);
  const names = account ? [] : [...new Set(log.rows.map((row) => row.name))];
  const rows = account
    ? account.log.rows.map((r) => ({ ...r, name: account.label }))
    : log.rows;
  useEffect(() => {
    function changed(e: StorageEvent) {
      if (!e.key || e.key.startsWith(prefix)) refresh();
    }
    window.addEventListener("storage", changed);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);
  useLayoutEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    if (!document.getElementById(id)?.closest(".so-guide")) return;
    if (id === "merkinnat") setExpanded(true);
    const frame = requestAnimationFrame(() => reach(id));
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  function start(id: ExerciseId, name = "", easy = false) {
    setSession(openPractice(id, name, easy || pose !== 0));
    requestAnimationFrame(() => reach("harjoitus"));
  }
  return (
    <AccountContext.Provider value={account}>
      <article
        className="so-guide"
        id="alku"
        tabIndex={-1}
        onClick={(e) => {
          const a = (e.target as Element).closest("a");
          const href = a?.getAttribute("href");
          if (
            !href?.startsWith("#") ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey
          )
            return;
          if (href === "#merkinnat") setExpanded(true);
          e.preventDefault();
          if (href === hash) requestAnimationFrame(() => reach(href.slice(1)));
          else navigate({ search, hash: href }, { preventScrollReset: true });
        }}
      >
        <Postures
          pose={pose}
          onPose={(next) => {
            setPose(next);
            if (next !== 0)
              setSession((s) =>
                s.feedback === null ? { ...s, easy: true } : s,
              );
          }}
        />
        <div className="socialization-intro">
          <Practice
            pose={pose}
            names={names}
            session={session}
            onChange={setSession}
            onSave={(name) => {
              refresh();
              setFilter(account ? null : name);
              setExpanded(true);
            }}
          />
          <Diary
            key={account?.dog?.id ?? "no-dog"}
            {...log}
            rows={rows}
            local={log.rows}
            names={names}
            refresh={refresh}
            start={start}
            open={expanded}
            onOpen={() => setExpanded((v) => !v)}
            current={filter}
            filter={setFilter}
          />
          <SocializationPhotos practice={(id) => start(id)} />
        </div>
        <ReadMore />
      </article>
    </AccountContext.Provider>
  );
}
